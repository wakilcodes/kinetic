import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import healthRoutes from './routes/health.routes.js';
import calendarRoutes from './routes/calendar.routes.js';
import newsRoutes from './routes/news.routes.js';
import marketsRoutes from './routes/markets.routes.js';
import geopoliticsRoutes from './routes/geopolitics.routes.js';
import aiRoutes from './routes/ai.routes.js';
import authRoutes from './routes/auth.routes.js';

import { initSocketServer } from './sockets/socketManager.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const corsOptions = {
  origin: (origin, callback) => {
    // Allow local development, configured origins, or any Vercel/Render preview
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1') || origin === CLIENT_ORIGIN || origin.endsWith('.vercel.app') || origin.endsWith('.onrender.com')) {
      callback(null, true);
    } else {
      callback(null, true); // Permissive for production deployment
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
};

// Global Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(rateLimiter({ windowMs: 60000, max: 250 }));

// Health Check
app.use('/api/health', healthRoutes);

// Core Terminal API Endpoints
app.use('/api/calendar', calendarRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/markets', marketsRoutes);
app.use('/api/geopolitics', geopoliticsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/auth', authRoutes);

// Static client build serving for unified all-in-one deployment
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

import { setupMarketWebSocket } from './market/websocketManager.js';
import { marketDataService } from './market/marketDataService.js';

// Initialize Real-time Socket.IO Gateway
const io = initSocketServer(server, corsOptions);
setupMarketWebSocket(io);
marketDataService.initialize().catch(err => {
  console.error('[MarketDataService] Initialization error:', err);
});

// Centralized Error Handling
app.use(errorHandler);

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` KineTic Financial Terminal Server`);
  console.log(` Port: ${PORT} | Mode: ${process.env.MARKET_DATA_MODE || process.env.DATA_MODE || 'DEMO'}`);
  console.log(` REST API: http://localhost:${PORT}/api/health`);
  console.log(` Market Symbols: http://localhost:${PORT}/api/markets/symbols`);
  console.log(` Socket.IO: http://localhost:${PORT}/socket.io`);
  console.log(`=======================================================`);
});

export { app, server };
