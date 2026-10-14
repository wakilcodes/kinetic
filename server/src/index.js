import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

import healthRoutes from './routes/health.routes.js';
import calendarRoutes from './routes/calendar.routes.js';
import newsRoutes from './routes/news.routes.js';
import marketsRoutes from './routes/markets.routes.js';
import geopoliticsRoutes from './routes/geopolitics.routes.js';
import aiRoutes from './routes/ai.routes.js';

import { initSocketServer } from './sockets/socketManager.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const corsOptions = {
  origin: [CLIENT_ORIGIN, 'http://127.0.0.1:5173', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
};

// Global Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(rateLimiter({ windowMs: 60000, max: 200 }));

// Health Check
app.use('/api/health', healthRoutes);

// Core Terminal API Endpoints
app.use('/api/calendar', calendarRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/markets', marketsRoutes);
app.use('/api/geopolitics', geopoliticsRoutes);
app.use('/api/ai', aiRoutes);

// Initialize Real-time Socket.IO Gateway
initSocketServer(server, corsOptions);

// Centralized Error Handling
app.use(errorHandler);

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` KineTic GLOBUS INTELLIGENCE Core Server`);
  console.log(` Port: ${PORT} | Mode: ${process.env.DATA_MODE || 'DEMO'}`);
  console.log(` REST API: http://localhost:${PORT}/api/health`);
  console.log(` Socket.IO: http://localhost:${PORT}/socket.io`);
  console.log(`=======================================================`);
});

export { app, server };
