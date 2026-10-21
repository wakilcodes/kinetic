import { Server } from 'socket.io';
import { formatMarketUpdateMessage, getMarketInstruments } from '../providers/marketProvider.js';
import { startNewsPoller } from '../providers/newsProvider.js';

let ioInstance = null;

export function initSocketServer(httpServer, corsOptions) {
  const io = new Server(httpServer, {
    cors: corsOptions,
    transports: ['websocket', 'polling']
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id} (Total: ${io.engine.clientsCount})`);

    // Send initial handshake status
    socket.emit('connection.status', {
      connected: true,
      timestamp: new Date().toISOString(),
      mode: process.env.DATA_MODE || 'DEMO'
    });

    // Client can subscribe to specific instrument tickers
    socket.on('subscribe.symbol', (symbol) => {
      socket.join(`symbol:${symbol}`);
    });

    socket.on('unsubscribe.symbol', (symbol) => {
      socket.leave(`symbol:${symbol}`);
    });

    socket.on('disconnect', (reason) => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id} Reason: ${reason}`);
    });
  });

  // Heartbeat broadcast to keep streaming connections active
  // In demo mode, periodically broadcast verified market snapshot updates with timestamp
  setInterval(async () => {
    if (io.engine.clientsCount > 0) {
      try {
        const instruments = await getMarketInstruments();
        // Pick one instrument to update timestamp to simulate heartbeat streaming without fake prices
        const randomItem = instruments[Math.floor(Math.random() * instruments.length)];
        const update = formatMarketUpdateMessage({
          ...randomItem,
          updatedAt: new Date().toISOString()
        });

        if (update) {
          io.emit('market.update', update);
        }
      } catch (err) {
        // silently catch
      }
    }
  }, 10000);

  // Real-time news streaming poller
  startNewsPoller((newArticle) => {
    console.log(`[Socket.IO] Broadcasting newly published news story: ${newArticle.title}`);
    io.emit('news.new', newArticle);
  });

  ioInstance = io;
  return io;
}

export function getIO() {
  return ioInstance;
}

export function broadcastMarketUpdate(update) {
  if (ioInstance) {
    ioInstance.emit('market.update', update);
  }
}

export function broadcastNewsItem(newsItem) {
  if (ioInstance) {
    ioInstance.emit('news.new', newsItem);
  }
}

export function broadcastCalendarUpdate(calendarEvent) {
  if (ioInstance) {
    ioInstance.emit('calendar.update', calendarEvent);
  }
}
