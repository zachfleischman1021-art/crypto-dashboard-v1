const btcPriceEl = document.getElementById('btcPrice');
const btcChangeEl = document.getElementById('btcChange');
const btcMetaEl = document.getElementById('btcMeta');
const ethPriceEl = document.getElementById('ethPrice');
const ethChangeEl = document.getElementById('ethChange');
const solPriceEl = document.getElementById('solPrice');
const solChangeEl = document.getElementById('solChange');
const fngValueEl = document.getElementById('fngValue');
const fngClassEl = document.getElementById('fngClass');
const fngMetaEl = document.getElementById('fngMeta');
const fngFillEl = document.getElementById('fngFill');
const fngMarkerEl = document.getElementById('fngMarker');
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

function setPerf(el, value) {
  const sign = value >= 0 ? '+' : '';
  el.textContent = `${sign}${value.toFixed(2)}%`;
  el.className = value >= 0 ? 'up' : 'down';
}

function fngColor(value) {
  if (value < 25) return '#ff5d5d';
  if (value < 45) return '#ff9c42';
  if (value < 55) return '#f5d24c';
  if (value < 75) return '#8adf61';
  return '#35d07f';
}

async function loadPrice() {
  const res = await fetch('/api/price/btc');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Price fetch failed');

  btcPriceEl.textContent = fmtMoney(data.priceUsd);
  ethPriceEl.textContent = fmtMoney(data.ethUsd);
  solPriceEl.textContent = fmtMoney(data.solUsd);

  setPerf(btcChangeEl, data.change24h);
  setPerf(ethChangeEl, data.ethChange24h);
  setPerf(solChangeEl, data.solChange24h);

  btcMetaEl.textContent = `Source: ${data.source} • Updated: ${fmtTime(data.updatedAt)}${data.cached ? ' • cached' : ''}`;
}

async function loadFearGreed() {
  const res = await fetch('/api/fear-greed');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Fear & Greed fetch failed');

  const value = Math.max(0, Math.min(100, Number(data.value)));
  const color = fngColor(value);

  fngValueEl.textContent = `${value}`;
  fngValueEl.style.color = color;
  fngClassEl.textContent = data.classification;
  fngClassEl.style.color = color;

  fngFillEl.style.width = `${value}%`;
  fngFillEl.style.background = color;
  fngMarkerEl.style.left = `${value}%`;

  fngMetaEl.textContent = `Source: ${data.source} • Market timestamp: ${fmtTime(data.timestamp)}${data.cached ? ' • cached' : ''}`;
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
    await Promise.all([loadPrice(), loadFearGreed(), loadNews()]);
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
setInterval(loadFearGreed, 5 * 60 * 1000);
setInterval(loadNews, 5 * 60 * 1000);
