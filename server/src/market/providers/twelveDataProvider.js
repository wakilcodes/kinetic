import { MarketDataProvider } from './providerAdapter.js';
import { normalizeTick, normalizeBar } from '../marketDataNormalizer.js';
import { getSymbolInfo } from '../symbols.js';
import axios from 'axios';

/**
 * Twelve Data Commercial Provider Adapter
 * Connects to Twelve Data REST and WebSocket API for real-time Gold, Silver, and Forex.
 */
export class TwelveDataProvider extends MarketDataProvider {
  constructor() {
    super('twelvedata');
    this.apiKey = process.env.TWELVE_DATA_API_KEY || process.env.MARKET_DATA_API_KEY || '';
    this.ws = null;
    this.reconnectAttempts = 0;
    this.subscribedSymbols = new Set(['XAUUSD', 'XAGUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'USDINR']);
  }

  async connect() {
    if (!this.apiKey) {
      console.warn('[TwelveDataProvider] No API key found (TWELVE_DATA_API_KEY). Running in standby.');
      return;
    }

    try {
      const wsUrl = `wss://ws.twelvedata.com/v1/quotes/price?apikey=${this.apiKey}`;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log('[TwelveDataProvider] Connected to Twelve Data Live WebSocket');
        this.sendSubscriptions();
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.event === 'price' && msg.symbol) {
            const sym = msg.symbol.replace('/', '').toUpperCase();
            const tick = normalizeTick({
              symbol: sym,
              last: msg.price,
              timestamp: msg.timestamp * 1000 || Date.now()
            }, 'twelvedata');

            this.emitTick(tick);
          }
        } catch (err) {
          // ignore
        }
      };

      this.ws.onerror = (err) => {
        console.warn('[TwelveDataProvider] WebSocket error:', err.message || err);
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.scheduleReconnect();
      };
    } catch (err) {
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    setTimeout(() => this.connect(), delay);
  }

  sendSubscriptions() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const symbolsList = Array.from(this.subscribedSymbols)
        .map(s => {
          const conf = getSymbolInfo(s);
          return conf?.providerSymbols?.twelvedata || s;
        })
        .join(',');

      this.ws.send(JSON.stringify({
        action: 'subscribe',
        params: { symbols: symbolsList }
      }));
    }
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
    this.sendSubscriptions();
  }

  async unsubscribe(symbols) {
    symbols.forEach(s => this.subscribedSymbols.delete(s.toUpperCase()));
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const symbolsList = symbols.map(s => {
        const conf = getSymbolInfo(s);
        return conf?.providerSymbols?.twelvedata || s;
      }).join(',');

      this.ws.send(JSON.stringify({
        action: 'unsubscribe',
        params: { symbols: symbolsList }
      }));
    }
  }

  async getHistoricalBars(symbol, resolution = '1m', limit = 100) {
    const conf = getSymbolInfo(symbol);
    const providerSym = conf?.providerSymbols?.twelvedata || symbol;
    let interval = '1min';
    if (resolution === '5m' || resolution === '5') interval = '5min';
    else if (resolution === '15m' || resolution === '15') interval = '15min';
    else if (resolution === '30m' || resolution === '30') interval = '30min';
    else if (resolution === '1h' || resolution === '60') interval = '1h';
    else if (resolution === '4h' || resolution === '240') interval = '4h';
    else if (resolution === '1d' || resolution === 'D') interval = '1day';

    try {
      const res = await axios.get('https://api.twelvedata.com/time_series', {
        params: {
          symbol: providerSym,
          interval,
          outputsize: Math.min(limit, 500),
          apikey: this.apiKey
        },
        timeout: 6000
      });

      if (res.data && Array.isArray(res.data.values)) {
        return res.data.values.reverse().map(v => normalizeBar({
          datetime: v.datetime,
          open: v.open,
          high: v.high,
          low: v.low,
          close: v.close,
          volume: v.volume
        }, symbol));
      }
    } catch (err) {
      console.warn(`[TwelveDataProvider] REST error for ${symbol}:`, err.message);
    }
    return [];
  }
}
