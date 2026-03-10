import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const BRAVE_API_KEY = process.env.BRAVE_API_KEY;

app.use(express.static('public'));

let priceCache = { data: null, ts: 0 };
let newsCache = { data: null, ts: 0 };

const PRICE_TTL_MS = 60 * 1000;
const NEWS_TTL_MS = 5 * 60 * 1000;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/price/btc', async (_req, res) => {
  try {
    const now = Date.now();
    if (priceCache.data && now - priceCache.ts < PRICE_TTL_MS) {
      return res.json({ ...priceCache.data, cached: true });
    }

    const url =
      'https://api.coingecko.com/api/v3/coins/bitcoin?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false';

    const response = await fetch(url, { headers: { accept: 'application/json' } });
    if (!response.ok) throw new Error(`CoinGecko error: ${response.status}`);

    const json = await response.json();
    const data = {
      priceUsd: json.market_data.current_price.usd,
      change24h: json.market_data.price_change_percentage_24h,
      updatedAt: new Date().toISOString(),
      source: 'CoinGecko'
    };

    priceCache = { data, ts: now };
    res.json({ ...data, cached: false });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch BTC price', details: error.message });
  }
});

app.get('/api/news/crypto', async (_req, res) => {
  try {
    if (!BRAVE_API_KEY) {
      return res.status(500).json({
        error: 'BRAVE_API_KEY missing. Add it to .env to enable crypto news.'
      });
    }

    const now = Date.now();
    if (newsCache.data && now - newsCache.ts < NEWS_TTL_MS) {
      return res.json({ ...newsCache.data, cached: true });
    }

    const params = new URLSearchParams({
      q: 'latest crypto market news bitcoin ethereum',
      count: '10',
      freshness: 'pd',
      search_lang: 'en',
      country: 'US'
    });

    const response = await fetch(`https://api.search.brave.com/res/v1/web/search?${params}`, {
      headers: {
        Accept: 'application/json',
        'X-Subscription-Token': BRAVE_API_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`Brave API error: ${response.status}`);
    }

    const json = await response.json();
    const items = (json.web?.results || []).slice(0, 8).map((item) => ({
      title: item.title,
      url: item.url,
      source: item.profile?.name || item.meta_url?.hostname || 'Unknown',
      publishedAt: item.age || item.page_age || 'recent',
      snippet: item.description || ''
    }));

    const data = {
      items,
      updatedAt: new Date().toISOString(),
      source: 'Brave Search'
    };

    newsCache = { data, ts: now };
    res.json({ ...data, cached: false });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch crypto news', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Crypto Dashboard running at http://localhost:${PORT}`);
});
