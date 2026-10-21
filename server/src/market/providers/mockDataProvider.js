import { MarketDataProvider } from './providerAdapter.js';
import { SYMBOLS, getSymbolInfo } from '../symbols.js';
import { normalizeTick, normalizeBar } from '../marketDataNormalizer.js';

/**
 * High-Fidelity Simulation Provider for DEMO Mode
 * Generates continuous live micro-ticks and realistic historical OHLC bars
 * for Gold, Silver, Forex, and Indices without external API dependencies.
 */
export class MockDataProvider extends MarketDataProvider {
  constructor() {
    super('demo');
    this.subscribedSymbols = new Set([
      'NIFTY50', 'SENSEX', 'BANKNIFTY', 'NIFTYMIDCAP100', 'NIFTYSMALLCAP100',
      'INDIAVIX', 'BSE200', 'USDINR', 'XAUUSD', 'XAGUSD', 'BRENT', 'SPX',
      'EURUSD', 'GBPUSD', 'USDJPY'
    ]);
    this.timer = null;
    this.currentPrices = {};

    // Initialize base prices
    for (const [key, conf] of Object.entries(SYMBOLS)) {
      this.currentPrices[key] = conf.defaultPrice;
    }
  }

  async connect() {
    this.isConnected = true;
    console.log('[MockDataProvider] Connected in High-Fidelity DEMO mode');

    // Start micro-tick streaming engine (fires every 1200ms)
    this.timer = setInterval(() => {
      this.generateLiveTick();
    }, 1200);
  }

  async disconnect() {
    this.isConnected = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    console.log('[MockDataProvider] Disconnected');
  }

  async subscribe(symbols) {
    symbols.forEach(s => this.subscribedSymbols.add(s.toUpperCase()));
  }

  async unsubscribe(symbols) {
    symbols.forEach(s => this.subscribedSymbols.delete(s.toUpperCase()));
  }

  generateLiveTick() {
    if (this.subscribedSymbols.size === 0) return;

    // Pick 1 to 3 random subscribed symbols to tick
    const syms = Array.from(this.subscribedSymbols);
    const count = Math.min(syms.length, Math.floor(Math.random() * 2) + 1);

    for (let i = 0; i < count; i++) {
      const sym = syms[Math.floor(Math.random() * syms.length)];
      const conf = getSymbolInfo(sym);
      if (!conf) continue;

      const base = this.currentPrices[sym] || conf.defaultPrice;
      const volatility = base * (conf.assetType === 'forex' ? 0.0003 : 0.0008);
      const delta = (Math.random() - 0.49) * volatility;
      const newPrice = parseFloat((base + delta).toFixed(conf.precision));
      this.currentPrices[sym] = newPrice;

      const halfSpread = (conf.tickSize || 0.01) * 1.5;
      const bid = parseFloat((newPrice - halfSpread).toFixed(conf.precision));
      const ask = parseFloat((newPrice + halfSpread).toFixed(conf.precision));

      const change = parseFloat((newPrice - conf.defaultPrice).toFixed(conf.precision));
      const changePercent = parseFloat(((change / conf.defaultPrice) * 100).toFixed(2));

      const tick = normalizeTick({
        symbol: sym,
        last: newPrice,
        bid,
        ask,
        change,
        changePercent,
        timestamp: Date.now(),
        volume: Math.floor(Math.random() * 50) + 1
      }, 'demo');

      this.emitTick(tick);
    }
  }

  async getHistoricalBars(symbol, resolution = '1m', limit = 120) {
    const conf = getSymbolInfo(symbol);
    if (!conf) return [];

    const basePrice = this.currentPrices[symbol] || conf.defaultPrice;
    const bars = [];
    const now = Math.floor(Date.now() / 1000);

    // Resolution in seconds
    let resSec = 60;
    if (resolution === '5m' || resolution === '5') resSec = 300;
    else if (resolution === '15m' || resolution === '15') resSec = 900;
    else if (resolution === '30m' || resolution === '30') resSec = 1800;
    else if (resolution === '1h' || resolution === '60') resSec = 3600;
    else if (resolution === '4h' || resolution === '240') resSec = 14400;
    else if (resolution === '1d' || resolution === 'D') resSec = 86400;

    let current = basePrice * 0.985;
    const volatility = basePrice * (conf.assetType === 'forex' ? 0.0008 : 0.002);

    for (let i = limit; i >= 0; i--) {
      const barTime = now - (i * resSec);
      const open = current;
      const change = (Math.random() - 0.485) * volatility;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * volatility * 0.6;
      const low = Math.min(open, close) - Math.random() * volatility * 0.6;
      const volume = Math.floor(Math.random() * 500) + 50;

      bars.push(normalizeBar({
        time: barTime,
        open,
        high,
        low,
        close,
        volume
      }, symbol));

      current = close;
    }

    // Anchor last bar to current live price
    if (bars.length > 0) {
      bars[bars.length - 1].close = basePrice;
    }

    return bars;
  }
}
