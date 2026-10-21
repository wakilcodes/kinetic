# 🚀 Deployment Guide: Deploying KineTic (Bloomberg Edition)

This guide walks you through deploying your Bloomberg financial terminal to the web for free, so anyone with an internet connection can access it.

---

## 🌟 Recommended Deployment Options

| Platform | Best For | Cost | Setup Time |
| :--- | :--- | :--- | :--- |
| **Option 1: Render (All-in-One)** | Single URL for both Frontend & Real-time WebSockets | **100% Free** | ~3 mins |
| **Option 2: Vercel + Render** | High-performance CDN for Frontend + Dedicated Backend | **100% Free** | ~4 mins |
| **Option 3: Railway** | High speed, instant setup | Free trial | ~2 mins |

---

## ⚡ Option 1: Deploy Everything on Render (Recommended)

Because the Express server in `server/src/index.js` automatically builds and serves the frontend from `client/dist`, you can deploy the **entire terminal (Frontend + Backend + Real-time WebSockets)** as a single service on [Render.com](https://render.com).

### Step-by-Step Instructions:

1. **Push your latest changes to GitHub**:
   ```bash
   git add .
   git commit -m "feat: Bloomberg UI redesign and deployment config"
   git push origin main
   ```

2. **Log into Render**:
   - Go to [dashboard.render.com](https://dashboard.render.com/) and sign in with your GitHub account.

3. **Create a New Web Service**:
   - Click **New +** > **Web Service**.
   - Select your GitHub repository: `Project-Kinetic-the-Global-insight-terminal` (or `kinetic`).
   - Configure the following settings:
     - **Name**: `kinetic-bloomberg-terminal`
     - **Region**: Closest to you (e.g., Singapore, Frankfurt, or Oregon)
     - **Runtime**: `Node`
     - **Build Command**:
       ```bash
       npm install && cd client && npm install && npm run build && cd ../server && npm install
       ```
     - **Start Command**:
       ```bash
       cd server && npm start
       ```
     - **Instance Type**: `Free`

4. **Environment Variables**:
   Click **Advanced** > **Add Environment Variable**:
   - `NODE_ENV`: `production`
   - `PORT`: `10000`
   - `DATA_MODE`: `LIVE`
   - *(Optional)* `GEMINI_API_KEY`: *(your Google Gemini key for AI analysis)*

5. **Click "Deploy Web Service"**:
   - In 2–3 minutes, Render will build the Vite client and start the server.
   - You will get a live public URL like:
     **`https://kinetic-bloomberg-terminal.onrender.com`**

---

## ⚡ Option 2: Deploy Frontend on Vercel

If you prefer Vercel for the frontend:

1. Push your repository to GitHub.
2. Go to [vercel.com](https://vercel.com) and log in with GitHub.
3. Click **Add New Project** and import your repository.
4. Set **Root Directory** to `client`.
5. Build settings will auto-detect:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Click **Deploy**!
7. Your frontend will be live on `https://your-project.vercel.app`.

---

## 🛠️ Verification Checklist After Deployment

- [ ] Open your live URL.
- [ ] Confirm the **Bloomberg** black header, Live TV badge, and ticker ribbon are visible.
- [ ] Click **Markets ▾** to test the interactive mega-menu and top securities cards.
- [ ] Navigate to **Finance**, **Politics**, and **Economic Calendar** to verify real-time feeds.
- [ ] Check the right sidebar: Test newsletter sign-up, Bloomberg TV video carousel, and Money Stuff podcast audio scrubber.
