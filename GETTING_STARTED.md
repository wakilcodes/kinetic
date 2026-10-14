# 🚀 Getting Started with KineTic

Welcome to **KineTic (GLOBUS INTELLIGENCE)** — a high-density, professional financial and geopolitical intelligence terminal inspired by the compact workflow of Forex Factory, built with an India-first macroeconomic core.

---

## ⚡ Quick Start (Under 2 Minutes)

### 1. Prerequisites
Ensure you have **Node.js (v18 or higher)** installed on your machine.
Check by opening your terminal / command prompt and running:
```bash
node -v
npm -v
```

---

### 2. Installation

Clone or extract the repository, then navigate to the project directory:
```bash
cd kinetic
```

Install dependencies for both the frontend and backend:

**Option A (Root helper):**
```bash
npm install
```

**Option B (Manual):**
```bash
# Install Server dependencies
cd server
npm install

# Install Client dependencies
cd ../client
npm install
```

> **Windows PowerShell Tip:**
> If you encounter `npm.ps1 cannot be loaded because running scripts is disabled`, simply use `npm.cmd` instead of `npm`, e.g., `npm.cmd install` or `npm.cmd run dev`.

---

### 3. Run the Application

You will run two lightweight processes (Backend on port `5000`, Frontend on port `5173`):

#### Terminal 1 — Start the Backend Server:
```bash
cd server
npm run dev
```
*Backend runs on: `http://localhost:5000` (Health Check: `http://localhost:5000/api/health`)*

#### Terminal 2 — Start the Web Terminal (Frontend):
```bash
cd client
npm run dev
```
*Frontend runs on: **`http://localhost:5173`***

Now open **`http://localhost:5173`** in your browser!

---

## 🧭 Navigating the Terminal

The terminal features 11 dedicated, interactive pages:

| Section | Route | Description |
| :--- | :--- | :--- |
| **Dashboard** | `/` | Complete multi-panel overview (Macro Cockpit, Today's Calendar, Breaking News, Chart, Scanner) |
| **News Wire** | `/news` | Fast financial wire categorized by Central Banks, Geopolitics, India Policy, Commodities, etc. |
| **Economic Calendar** | `/calendar` | Forex Factory-inspired dense table with impact badges, Actual/Forecast/Previous variances, and release countdowns |
| **Markets & Scanner** | `/markets` | Multi-asset scanner with TradingView Lightweight Charts (Candlesticks/Line) & Bid/Ask spreads |
| **Geopolitics** | `/geopolitics` | Intelligence dossiers with Verified Facts vs Rumors, and Transmission Channels to India |
| **India Economy** | `/india-economy` | Deep dive into RBI Repo Rate, CPI/WPI Inflation, Sovereign Yields, and Forex Reserves |
| **Companies & Earnings** | `/companies` | Indian bluechips (Reliance, Tata Motors, HDFC Bank, Infosys, TCS, ICICI Bank) |
| **Market Impact AI** | `/impact-intelligence` | 11-point structured AI impact engine with Bullish/Bearish/Neutral scenario matrices |
| **Watchlist** | `/watchlist` | Manage your pinned assets with live interactive chart preview |
| **Alerts** | `/alerts` | Price threshold triggers, calendar event reminders, and keyword news monitors |
| **Settings** | `/settings` | Toggle Light/Dark themes, switch timezones (default: `Asia/Kolkata`), and inspect data adapters |

---

## ⚙️ Environment Configuration (Optional)

The application includes verified, realistic institutional data out of the box in **DEMO MODE**.

To connect external live APIs, copy `server/.env.example` to `server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
DATA_MODE=DEMO

# Optional: Google Gemini API Key for live AI Market Impact generation
GEMINI_API_KEY=your_gemini_api_key_here
```

*Note: If no Gemini API key is provided, KineTic automatically uses its built-in Institutional Algorithmic Reasoner.*

---

## 🛠️ Troubleshooting

- **Port 5000 or 5173 already in use**:
  You can change the `PORT` in `server/.env` or run Vite on a different port: `npm run dev -- --port 5174`.
- **Timezone display**:
  Click the clock in the top-right header to switch between `Asia/Kolkata (IST)`, `UTC`, `New York`, `London`, `Tokyo`, or `Sydney`.
