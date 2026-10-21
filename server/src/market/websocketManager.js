import { marketDataService } from './marketDataService.js';
import { getSymbolInfo } from './symbols.js';

/**
 * WebSocket Manager for Market Data Streaming
 * Manages client symbol subscriptions and dispatches real-time normalized ticks
 * and active candle bar updates.
 */
export function setupMarketWebSocket(io) {
  // Listen to MarketDataService ticks and broadcast to symbol rooms
  marketDataService.onTick((tick) => {
    // 1. Broadcast to specific symbol room
    io.to(`symbol:${tick.symbol}`).emit('market.tick', tick);

    // 2. Broadcast to global ticker feed
    io.emit('market.update', {
      symbol: tick.symbol,
      value: tick.last,
      bid: tick.bid,
      ask: tick.ask,
      change: tick.change,
      changePercent: tick.changePercent,
      timestamp: tick.timestamp,
      isRealTime: tick.isRealTime,
      source: tick.source
    });

    // 3. Broadcast standardized market:update event for Live Market Indices Ticker
    const symInfo = getSymbolInfo(tick.symbol);
    io.emit('market:update', {
      type: 'market:update',
      data: {
        symbol: tick.symbol,
        name: tick.displayName || symInfo?.name || tick.symbol,
        price: tick.last ?? null,
        change: tick.change ?? null,
        changePercent: tick.changePercent ?? null,
        currency: symInfo?.quoteCurrency || 'USD',
        timestamp: tick.timestamp || Date.now(),
        sourceStatus: tick.source || (tick.isRealTime ? 'live' : 'demo')
      }
    });
  });

  // Listen to active candle bar updates and broadcast to chart subscribers
  marketDataService.onBar((symbol, resolution, bar, isClosed) => {
    io.to(`symbol:${symbol}`).emit('market.bar', {
      symbol,
      resolution,
      bar,
      isClosed
    });
  });

  io.on('connection', (socket) => {
    const clientSubscriptions = new Set();

    // Send complete initial snapshot of all active ticker quotes to newly connected socket
    const allQuotes = marketDataService.getAllQuotes();
    socket.emit('market:snapshot', allQuotes.map(q => {
      const symInfo = getSymbolInfo(q.symbol);
      return {
        symbol: q.symbol,
        name: q.displayName || symInfo?.name || q.symbol,
        price: q.last ?? null,
        change: q.change ?? null,
        changePercent: q.changePercent ?? null,
        currency: symInfo?.quoteCurrency || 'USD',
        timestamp: q.timestamp || Date.now(),
        sourceStatus: q.source || (q.isRealTime ? 'live' : 'demo')
      };
    }));

    socket.on('market.subscribe', (data) => {
      const symbol = typeof data === 'string' ? data : data?.symbol;
      if (!symbol) return;
      const upper = symbol.toUpperCase();

      socket.join(`symbol:${upper}`);
      clientSubscriptions.add(upper);
      marketDataService.subscribeSymbol(upper);

      // Immediately send latest cached quote
      const currentQuote = marketDataService.getQuote(upper);
      if (currentQuote) {
        socket.emit('market.tick', currentQuote);
      }
    });

    socket.on('market.unsubscribe', (data) => {
      const symbol = typeof data === 'string' ? data : data?.symbol;
      if (!symbol) return;
      const upper = symbol.toUpperCase();

      socket.leave(`symbol:${upper}`);
      if (clientSubscriptions.has(upper)) {
        clientSubscriptions.delete(upper);
        marketDataService.unsubscribeSymbol(upper);
      }
    });

    socket.on('disconnect', () => {
      // Clean up all subscriptions for this socket
      for (const sym of clientSubscriptions) {
        marketDataService.unsubscribeSymbol(sym);
      }
      clientSubscriptions.clear();
    });
  });

  console.log('[WebSocketManager] Market WebSocket Manager registered');
}
