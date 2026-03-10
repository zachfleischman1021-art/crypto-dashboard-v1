const btcPriceEl = document.getElementById('btcPrice');
const btcChangeEl = document.getElementById('btcChange');
const btcMetaEl = document.getElementById('btcMeta');
const newsListEl = document.getElementById('newsList');
const newsMetaEl = document.getElementById('newsMeta');
const refreshBtn = document.getElementById('refreshBtn');

function fmtMoney(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(n);
}

function fmtTime(iso) {
  return new Date(iso).toLocaleString();
}

async function loadPrice() {
  const res = await fetch('/api/price/btc');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Price fetch failed');

  btcPriceEl.textContent = fmtMoney(data.priceUsd);
  const sign = data.change24h >= 0 ? '+' : '';
  btcChangeEl.textContent = `${sign}${data.change24h.toFixed(2)}%`;
  btcChangeEl.className = data.change24h >= 0 ? 'up' : 'down';
  btcMetaEl.textContent = `Source: ${data.source} • Updated: ${fmtTime(data.updatedAt)}${data.cached ? ' • cached' : ''}`;
}

async function loadNews() {
  const res = await fetch('/api/news/crypto');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'News fetch failed');

  if (!data.items.length) {
    newsListEl.innerHTML = '<li>No recent news found.</li>';
  } else {
    newsListEl.innerHTML = data.items
      .map(
        (item) => `
          <li>
            <a href="${item.url}" target="_blank" rel="noreferrer">${item.title}</a>
            <div class="snippet">${item.snippet || ''}</div>
            <div class="meta">${item.source} • ${item.publishedAt}</div>
          </li>
        `
      )
      .join('');
  }

  newsMetaEl.textContent = `Source: ${data.source} • Updated: ${fmtTime(data.updatedAt)}${data.cached ? ' • cached' : ''}`;
}

async function refreshAll() {
  try {
    refreshBtn.disabled = true;
    refreshBtn.textContent = 'Refreshing...';
    await Promise.all([loadPrice(), loadNews()]);
  } catch (err) {
    newsListEl.innerHTML = `<li>${err.message}</li>`;
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = 'Refresh';
  }
}

refreshBtn.addEventListener('click', refreshAll);

refreshAll();
setInterval(loadPrice, 60 * 1000);
setInterval(loadNews, 5 * 60 * 1000);
