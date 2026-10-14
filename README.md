# KineTic — GLOBUS INTELLIGENCE Financial & Geopolitical Terminal

> An original, high-density, professional financial intelligence terminal inspired by the information-dense workflow of Forex Factory, built with an India-first macroeconomic core.

---

## Architecture Overview

```
kinetic/
├── client/                     # Frontend (React 18, Vite, Lucide Icons, Lightweight Charts)
│   ├── src/
│   │   ├── components/         # EconomicCalendarTable, NewsWireTable, InteractiveChart, MarketScannerTable, etc.
│   │   ├── context/            # TerminalContext (Theme, Timezone, Live Socket, Watchlist, Alerts)
│   │   ├── layouts/            # MainLayout (Header with live clocks & market sessions, SubNav, TickerTape)
│   │   ├── pages/              # 11 Dedicated Terminal Pages
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── NewsPage.jsx
│   │   │   ├── CalendarPage.jsx
│   │   │   ├── MarketsPage.jsx
│   │   │   ├── GeopoliticsPage.jsx
│   │   │   ├── IndiaEconomyPage.jsx
│   │   │   ├── CompaniesPage.jsx
│   │   │   ├── ImpactIntelligencePage.jsx
│   │   │   ├── WatchlistPage.jsx
│   │   │   ├── AlertsPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   ├── services/           # api.js & mockData.js (Graceful live/demo fallback)
│   │   ├── styles/             # tokens.css & global.css (Forex Factory density & tokens)
│   │   └── utils/              # dateUtils.js (DST-aware market sessions & timezones)
│   └── package.json
│
├── server/                     # Backend (Node.js, Express, Socket.IO, Zod, RSS-Parser)
│   ├── src/
│   │   ├── middleware/         # rateLimiter.js, errorHandler.js
│   │   ├── providers/          # calendarProvider.js, marketProvider.js, newsProvider.js, aiProvider.js
│   │   ├── routes/             # health, calendar, news, markets, geopolitics, ai
│   │   ├── sockets/            # socketManager.js (Real-time gateway & rooms)
│   │   ├── utils/              # validator.js (Zod schemas), cache.js (TTL memory cache)
│   │   └── index.js            # Express & HTTP server boot
│   └── package.json
│
└── package.json                # Workspaces root
```

---

## Key Features

1. **Information-Dense Forex Factory Layout**
   - High data density: 11–14px typography, tight row heights, tabular monospace numbers.
   - Distinctive Impact Badges: High (Red), Medium (Orange), Low (Yellow).
   - Date-grouped calendar with color-coded Actual vs Forecast variances (Green for better, Red for worse).
   - Countdown timer to next releases and expandable drawer with historical readings and official source orgs.

2. **India-First Macroeconomic Cockpit**
   - Default timezone: `Asia/Kolkata` (IST), switchable to UTC, New York, London, Tokyo, Sydney.
   - Comprehensive tracking of RBI Repo rate, CPI & WPI Inflation, Gross GST collections, Sovereign 10Y Yields, and Forex Reserves ($704.88B).
   - Transmission channel mapping showing how Middle East maritime crises or energy prices hit Indian CAD and USD/INR.

3. **Multi-Asset Market Scanner & Lightweight Charts**
   - NIFTY 50, SENSEX, BANK NIFTY, USD/INR, EUR/USD, GBP/USD, USD/JPY, Gold, Silver, Brent Crude Oil, and Indian bluechips (Tata Motors, Reliance, HDFC Bank, Infosys).
   - Interactive TradingView Lightweight Charts with Candlestick and Line modes, 1D/5D/1M/6M/1Y ranges.

4. **11-Point AI Market Impact Engine**
   - Server-side synthesis module breaking down any headline or event into 11 structured analytical points with confidence scores and scenario matrices (Bullish, Bearish, Neutral).

5. **Genuine Real-Time Socket.IO Streaming**
   - WebSocket connection with auto-reconnection and connection pills.
   - Strict message schema with data provenance (`isDelayed`, `isDemo`, `source`).

---

## Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm

### 1. Start Backend Server
```bash
cd server
npm.cmd run dev
```
The server will boot on `http://localhost:5000`.
Health Check: `http://localhost:5000/api/health`

### 2. Start Frontend Terminal
In a separate terminal:
```bash
cd client
npm.cmd run dev
```
Open `http://localhost:5173` in your browser.

---

## Data Providers & Environment Configuration

Copy `server/.env.example` to `server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
DATA_MODE=DEMO
GEMINI_API_KEY=your_optional_gemini_key_here
```
- In `DEMO` mode, the terminal runs with verified institutional sample datasets.
- With `GEMINI_API_KEY` configured, the Market Impact Engine runs live calls to Google Gemini.
