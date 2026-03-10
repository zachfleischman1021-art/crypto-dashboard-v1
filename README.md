# Crypto Dashboard v1

Simple local app for:
- BTC price (USD)
- latest crypto news headlines

## 1) Prerequisites
- macOS with Node.js installed (Node 18+ recommended)
- Brave Search API key

## 2) Setup
From Terminal:

```bash
cd /Users/zachfleischman/.openclaw/workspace/crypto-dashboard-v1
npm install
cp .env.example .env
```

Open `.env` and set your real Brave key:

```bash
BRAVE_API_KEY=YOUR_REAL_KEY
PORT=3000
```

## 3) Run
```bash
npm start
```

Open in browser:

```text
http://localhost:3000
```

## 4) What you should see
- BTC card with live USD price + 24h change
- News section with latest crypto headlines
- Refresh button

## Notes
- BTC data source: CoinGecko
- News source: Brave Search API
- Price refresh: every 60s
- News refresh: every 5m
- Server caches results briefly to reduce API calls
