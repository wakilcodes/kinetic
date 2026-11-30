# KineTic Financial & Geopolitical Intelligence Terminal
## Setup Guide for New Laptop

This guide explains how to set up and run this project on your new laptop in just a few minutes.

---

### Prerequisites
Make sure your new laptop has:
1. **Node.js** (v18.0.0 or higher recommended, LTS): [https://nodejs.org](https://nodejs.org)
2. **Git** (optional, recommended): [https://git-scm.com](https://git-scm.com)
3. A code editor such as **VS Code**

---

### Step 1: Extract the Project
Extract the zip file to your preferred folder (for example `C:\Projects\kinetic` or `~/Projects/kinetic`).

---

### Step 2: Install Dependencies

Open your terminal (PowerShell, Command Prompt, or bash) in the project folder:

#### 1. Install Root Dependencies (if applicable):
```bash
npm install
```

#### 2. Install Server Dependencies:
```bash
cd server
npm install
```

#### 3. Install Client (Frontend) Dependencies:
```bash
cd ../client
npm install
```

---

### Step 3: Environment Configuration
Check `server/.env`. By default it is already configured with:
```env
PORT=5000
NODE_ENV=development
MARKET_DATA_MODE=demo
MARKET_DATA_PROVIDER=binance
TWELVE_DATA_API_KEY=
CLIENT_ORIGIN=http://localhost:5173
```
- If you have a free Twelve Data API key, you can add it to `TWELVE_DATA_API_KEY=your_key_here`.
- In demo/binance mode, it streams real-time micro-ticks and live PAXGUSDT gold data automatically out of the box without any keys needed!

---

### Step 4: Run the Application

You will run two terminal windows:

#### Terminal 1 — Backend Server:
```bash
cd server
npm run dev
# or: node src/index.js
```
The server will start at: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

#### Terminal 2 — Frontend Dev Server:
```bash
cd client
npm run dev
```
The client will start at: `http://localhost:5173` (or `http://127.0.0.1:5173`)

Open `http://localhost:5173` in your browser.

---

### Step 5 (Optional): Syncing with GitHub

If you prefer to push your latest changes to GitHub from this laptop first:
```bash
cd C:\Users\aryan\Project-Kinetic-the-Global-insight-terminal\kinetic
git push origin main
```
Then on your new laptop, you can simply clone:
```bash
git clone https://github.com/wakilcodes/kinetic.git
```
And follow Steps 2–4!
