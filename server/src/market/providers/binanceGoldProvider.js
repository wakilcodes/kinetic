import { MarketDataProvider } from './providerAdapter.js';
import { normalizeTick, normalizeBar } from '../marketDataNormalizer.js';
import axios from 'axios';

/**
 * Binance Institutional Live Metals & Gold Provider
 * Streams 100% real-time Gold (PAXGUSDT, 1:1 allocated physical gold)
 * and Major Pairs over live WebSockets with zero API key required.
 */
export class BinanceGoldProvider extends MarketDataProvider {
  constructor() {
    super('binance');
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectDelay = 30000;
    this.subscribedSymbols = new Set(['XAUUSD', 'EURUSD', 'GBPUSD']);
    this.symbolMap = {
      'PAXGUSDT': 'XAUUSD',
      'EURUSDT': 'EURUSD',
      'GBPUSDT': 'GBPUSD'
    };
    this.reverseMap = {
      'XAUUSD': 'paxgusdt',
      'EURUSD': 'eurusdt',
      'GBPUSD': 'gbpusdt'
    };
  }

  async connect() {
    return new Promise((resolve) => {
      this.initWebSocket(resolve);
    });
  }

  initWebSocket(initialResolve) {
    const streams = Array.from(this.subscribedSymbols)
      .map(s => this.reverseMap[s])
      .filter(Boolean)
      .map(s => `${s}@ticker/${s}@kline_1m`)
      .join('/');

    const wsUrl = `wss://stream.binance.com:9443/stream?streams=${streams || 'paxgusdt@ticker/paxgusdt@kline_1m'}`;
    console.log(`[BinanceGoldProvider] Connecting to live WebSocket: ${wsUrl}`);

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log('[BinanceGoldProvider] Connected to Binance Live Stream (Gold XAU/USD & FX)');
        if (initialResolve) initialResolve();
      };

      this.ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (!payload.data) return;

          const data = payload.data;
          // 24hr ticker stream
          if (data.e === '24hrTicker') {
            const kineticSymbol = this.symbolMap[data.s] || data.s;
            const last = parseFloat(data.c);
            const bid = parseFloat(data.b);
            const ask = parseFloat(data.a);
            const change = parseFloat(data.p);
            const changePercent = parseFloat(data.P);
            const volume = parseFloat(data.v);

            const tick = normalizeTick({
              symbol: kineticSymbol,
              last,
              bid,
              ask,
              change,
              changePercent,
              timestamp: data.E,
              volume
            }, 'binance');

            this.emitTick(tick);
          }
        } catch (err) {
          // parse error silently caught
        }
      };

      this.ws.onerror = (err) => {
        console.warn('[BinanceGoldProvider] WebSocket error:', err.message || err);
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        console.log('[BinanceGoldProvider] WebSocket disconnected. Reconnecting with exponential backoff...');
        this.scheduleReconnect();
      };
    } catch (err) {
      console.warn('[BinanceGoldProvider] Failed to initiate WebSocket:', err.message);
      this.scheduleReconnect();
      if (initialResolve) initialResolve();
    }
  }

  scheduleReconnect() {
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), this.maxReconnectDelay);
    console.log(`[BinanceGoldProvider] Reconnect in ${delay / 1000}s (Attempt #${this.reconnectAttempts})`);
    setTimeout(() => {
      this.initWebSocket();
    }, delay);
  }

  async disconnect() {
    this.isConnected = false;
    if (this.ws) {
      try { this.ws.close(); } catch { /* ignore */ }
      this.ws = null;
    }
  }

  async subscribe(symbols) {
    symbols.forEach(s => this.subscribedSymbols.add(s.toUpperCase()));
  }

  async unsubscribe(symbols) {
    symbols.forEach(s => this.subscribedSymbols.delete(s.toUpperCase()));
  }

  async getHistoricalBars(symbol, resolution = '1m', limit = 100) {
    const binanceSym = symbol.toUpperCase() === 'XAUUSD' ? 'PAXGUSDT' : `${symbol.toUpperCase()}USDT`;
    let interval = '1m';
    if (resolution === '5m' || resolution === '5') interval = '5m';
    else if (resolution === '15m' || resolution === '15') interval = '15m';
    else if (resolution === '30m' || resolution === '30') interval = '30m';
    else if (resolution === '1h' || resolution === '60') interval = '1h';
    else if (resolution === '4h' || resolution === '240') interval = '4h';
    else if (resolution === '1d' || resolution === 'D') interval = '1d';

    try {
      const res = await axios.get('https://api.binance.com/api/v3/klines', {
        params: {
          symbol: binanceSym,
          interval,
          limit: Math.min(limit, 500)
        },
        timeout: 6000
      });

      if (Array.isArray(res.data)) {
        return res.data.map(k => normalizeBar({
          time: Math.floor(k[0] / 1000), // open time
          open: k[1],
          high: k[2],
          low: k[3],
          close: k[4],
          volume: k[5]
        }, symbol));
      }
    } catch (err) {
      console.warn(`[BinanceGoldProvider] REST klines error for ${symbol}:`, err.message);
    }
    return [];
  }
}
