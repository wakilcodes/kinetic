/**
 * Abstract Base Class for Market Data Providers
 * All specific providers (Twelve Data, Finnhub, Binance Gold, Mock) inherit from this adapter.
 */
export class MarketDataProvider {
  constructor(name) {
    this.name = name;
    this.isConnected = false;
    this.tickCallbacks = [];
  }

  async connect() {
    throw new Error('connect() must be implemented by provider');
  }

  async disconnect() {
    throw new Error('disconnect() must be implemented by provider');
  }

  async subscribe(symbols) {
    throw new Error('subscribe() must be implemented by provider');
  }

  async unsubscribe(symbols) {
    throw new Error('unsubscribe() must be implemented by provider');
  }

  async getHistoricalBars(symbol, resolution = '1m', limit = 100) {
    throw new Error('getHistoricalBars() must be implemented by provider');
  }

  onTick(callback) {
    if (typeof callback === 'function') {
      this.tickCallbacks.push(callback);
    }
  }

  emitTick(normalizedTick) {
    for (const cb of this.tickCallbacks) {
      try {
        cb(normalizedTick);
      } catch (err) {
        console.error(`[${this.name}] Tick callback error:`, err);
      }
    }
  }
}
