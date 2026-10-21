import { SYMBOLS, getSymbolInfo, getAllSymbols } from './symbols.js';
import { MockDataProvider } from './providers/mockDataProvider.js';
import { BinanceGoldProvider } from './providers/binanceGoldProvider.js';
import { TwelveDataProvider } from './providers/twelveDataProvider.js';
import { normalizeTick, normalizeBar } from './marketDataNormalizer.js';

class MarketDataService {
  constructor() {
    this.provider = null;
    this.latestQuotes = new Map();
    this.activeBars = new Map(); // key: `${symbol}:${resolution}` -> { time, open, high, low, close, volume }
    this.historicalBarsCache = new Map(); // key: `${symbol}:${resolution}` -> array of bars
    this.subscribers = new Map(); // symbol -> count
    this.tickListeners = [];
    this.barListeners = [];
    this.mode = process.env.MARKET_DATA_MODE || 'demo'; // 'live' | 'demo'
  }

  async initialize() {
    console.log(`[MarketDataService] Initializing in ${this.mode.toUpperCase()} mode...`);

    // Provider selection
    const preferredProvider = process.env.MARKET_DATA_PROVIDER || 'auto';

    if (this.mode === 'live') {
      if (preferredProvider === 'twelvedata' && (process.env.TWELVE_DATA_API_KEY || process.env.MARKET_DATA_API_KEY)) {
        this.provider = new TwelveDataProvider();
      } else {
        // High-performance institutional live Gold & FX provider
        this.provider = new BinanceGoldProvider();
      }
    } else {
      // High-Fidelity realistic simulation engine
      this.provider = new MockDataProvider();
    }

    // Seed initial quotes from configuration
    for (const conf of getAllSymbols()) {
      const initialTick = normalizeTick({
        symbol: conf.symbol,
        last: conf.defaultPrice,
        bid: conf.defaultPrice - conf.tickSize,
        ask: conf.defaultPrice + conf.tickSize,
        change: 0,
        changePercent: 0,
        timestamp: Date.now()
      }, this.mode);
      this.latestQuotes.set(conf.symbol, initialTick);
    }

    // Handle provider incoming ticks
    this.provider.onTick((tick) => {
      this.processIncomingTick(tick);
    });

    await this.provider.connect();
    console.log(`[MarketDataService] Active Provider: ${this.provider.name.toUpperCase()}`);
  }

  processIncomingTick(tick) {
    if (!tick || !tick.symbol) return;

    // 1. Update latest quote cache
    const existing = this.latestQuotes.get(tick.symbol);
    const updated = {
      ...existing,
      ...tick,
      timestamp: tick.timestamp || Date.now()
    };
    this.latestQuotes.set(tick.symbol, updated);

    // 2. Aggregate into active 1m candle
    this.aggregateTickToBar(tick.symbol, '1m', tick.last, tick.volume || 1, tick.timestamp);

    // 3. Notify tick listeners (e.g. WebSocket manager)
    for (const listener of this.tickListeners) {
      try { listener(updated); } catch { /* ignore */ }
    }
  }

  aggregateTickToBar(symbol, resolution, price, volume, timestamp) {
    const key = `${symbol}:${resolution}`;
    const nowSec = Math.floor((timestamp || Date.now()) / 1000);
    const bucketSec = 60; // 1m resolution
    const bucketTime = Math.floor(nowSec / bucketSec) * bucketSec;

    let activeBar = this.activeBars.get(key);

    if (!activeBar || activeBar.time !== bucketTime) {
      // Finalize previous bar if exists
      if (activeBar) {
        this.commitBarToHistory(symbol, resolution, { ...activeBar });
        this.notifyBarListeners(symbol, resolution, { ...activeBar }, true);
      }

      // Start new active bar
      activeBar = {
        time: bucketTime,
        open: price,
        high: price,
        low: price,
        close: price,
        volume: volume || 1
      };
      this.activeBars.set(key, activeBar);
    } else {
      // Update running active bar
      activeBar.high = Math.max(activeBar.high, price);
      activeBar.low = Math.min(activeBar.low, price);
      activeBar.close = price;
      activeBar.volume += (volume || 1);
    }

    // Broadcast active realtime bar update (does NOT close the bar)
    this.notifyBarListeners(symbol, resolution, { ...activeBar }, false);
  }

  commitBarToHistory(symbol, resolution, bar) {
    const key = `${symbol}:${resolution}`;
    let list = this.historicalBarsCache.get(key) || [];
    list.push(bar);
    if (list.length > 500) {
      list = list.slice(list.length - 500);
    }
    this.historicalBarsCache.set(key, list);
  }

  notifyBarListeners(symbol, resolution, bar, isClosed) {
    for (const listener of this.barListeners) {
      try { listener(symbol, resolution, bar, isClosed); } catch { /* ignore */ }
    }
  }

  onTick(callback) {
    this.tickListeners.push(callback);
  }

  onBar(callback) {
    this.barListeners.push(callback);
  }

  getQuote(symbol) {
    return this.latestQuotes.get(symbol.toUpperCase()) || null;
  }

  getAllQuotes() {
    return Array.from(this.latestQuotes.values());
  }

  async getHistoricalBars(symbol, resolution = '1m', limit = 120) {
    const key = `${symbol.toUpperCase()}:${resolution}`;
    // Check if provider has live historical bars
    let bars = [];
    if (this.provider && typeof this.provider.getHistoricalBars === 'function') {
      bars = await this.provider.getHistoricalBars(symbol, resolution, limit);
    }

    // Fallback to cache or synthetic generator if provider bars are empty
    if (!bars || bars.length === 0) {
      const cached = this.historicalBarsCache.get(key);
      if (cached && cached.length > 0) {
        bars = cached;
      } else {
        const mockFallback = new MockDataProvider();
        bars = await mockFallback.getHistoricalBars(symbol, resolution, limit);
      }
    }

    // Append active running bar if present
    const active = this.activeBars.get(key);
    if (active && bars.length > 0) {
      const last = bars[bars.length - 1];
      if (last.time === active.time) {
        bars[bars.length - 1] = active;
      } else if (active.time > last.time) {
        bars.push(active);
      }
    }

    return bars;
  }

  subscribeSymbol(symbol) {
    const s = symbol.toUpperCase();
    const count = (this.subscribers.get(s) || 0) + 1;
    this.subscribers.set(s, count);
    if (count === 1 && this.provider) {
      this.provider.subscribe([s]);
    }
  }

  unsubscribeSymbol(symbol) {
    const s = symbol.toUpperCase();
    const count = (this.subscribers.get(s) || 0) - 1;
    if (count <= 0) {
      this.subscribers.delete(s);
      if (this.provider) {
        this.provider.unsubscribe([s]);
      }
    } else {
      this.subscribers.set(s, count);
    }
  }
}

export const marketDataService = new MarketDataService();
