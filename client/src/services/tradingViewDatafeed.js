/**
 * TradingView Datafeed Implementation
 * Implements the official JS API Datafeed interface for TradingView Advanced & Lightweight Charts.
 * Connects to our backend REST history endpoints and real-time WebSocket market streams.
 */

const CONFIGURATION_DATA = {
  supported_resolutions: ['1', '5', '15', '30', '60', '240', '1D', '1W'],
  symbols_types: [
    { name: 'All', value: '' },
    { name: 'Commodities', value: 'commodity' },
    { name: 'Forex', value: 'forex' },
    { name: 'Indices', value: 'index' }
  ],
  exchanges: [
    { value: 'Spot Precious Metals', name: 'Spot Metals', desc: 'Global Spot Bullion' },
    { value: 'Interbank FX', name: 'Interbank FX', desc: 'Global Foreign Exchange' },
    { value: 'NSE India', name: 'NSE', desc: 'National Stock Exchange of India' }
  ]
};

class TradingViewDatafeed {
  constructor(socket) {
    this.socket = socket;
    this.subscribers = new Map(); // subscriberUID -> { symbol, resolution, callback }
    this.activeBars = new Map(); // symbol -> last known active bar
    this.setupSocketListeners();
  }

  setSocket(socket) {
    this.socket = socket;
    this.setupSocketListeners();
  }

  setupSocketListeners() {
    if (!this.socket) return;

    // Re-subscribe all active symbols when socket connects or reconnects
    this.socket.off('connect', this.handleConnect);
    this.handleConnect = () => {
      for (const [uid, sub] of this.subscribers.entries()) {
        this.socket.emit('market.subscribe', { symbol: sub.symbol });
      }
    };
    this.socket.on('connect', this.handleConnect);

    // Listen to real-time candle bar updates from backend
    this.socket.off('market.bar', this.handleBarUpdate);
    this.handleBarUpdate = (data) => {
      if (!data || !data.symbol || !data.bar) return;
      const sym = data.symbol.toUpperCase();

      this.activeBars.set(sym, data.bar);

      // Notify all active chart subscribers for this symbol
      for (const [uid, sub] of this.subscribers.entries()) {
        if (sub.symbol.toUpperCase() === sym) {
          try {
            sub.callback(data.bar);
          } catch (err) {
            console.warn('[TradingViewDatafeed] Realtime bar callback error:', err);
          }
        }
      }
    };
    this.socket.on('market.bar', this.handleBarUpdate);

    // Also update current bar on raw price ticks for sub-second precision
    this.socket.off('market.tick', this.handleTickUpdate);
    this.handleTickUpdate = (tick) => {
      if (!tick || !tick.symbol) return;
      const sym = tick.symbol.toUpperCase();

      for (const [uid, sub] of this.subscribers.entries()) {
        if (sub.symbol.toUpperCase() === sym) {
          const currentBar = this.activeBars.get(sym);
          const nowSec = Math.floor((tick.timestamp || Date.now()) / 1000);
          const bucketTime = Math.floor(nowSec / 60) * 60; // 1m bucket

          let updatedBar;
          if (!currentBar || currentBar.time !== bucketTime) {
            updatedBar = {
              time: bucketTime,
              open: tick.last,
              high: tick.last,
              low: tick.last,
              close: tick.last,
              volume: tick.volume || 1
            };
          } else {
            updatedBar = {
              time: bucketTime,
              open: currentBar.open,
              high: Math.max(currentBar.high, tick.last),
              low: Math.min(currentBar.low, tick.last),
              close: tick.last,
              volume: (currentBar.volume || 0) + (tick.volume || 1)
            };
          }

          this.activeBars.set(sym, updatedBar);
          try {
            sub.callback(updatedBar);
          } catch (err) {
            // ignore
          }
        }
      }
    };
    this.socket.on('market.tick', this.handleTickUpdate);
  }

  onReady(callback) {
    setTimeout(() => callback(CONFIGURATION_DATA), 0);
  }

  async searchSymbols(userInput, exchange, symbolType, onResultReadyCallback) {
    try {
      const res = await fetch('/api/markets/symbols');
      const symbols = await res.json();
      const filtered = symbols.filter(s => {
        const matchesQuery = !userInput || s.symbol.toLowerCase().includes(userInput.toLowerCase()) || s.name.toLowerCase().includes(userInput.toLowerCase());
        const matchesType = !symbolType || s.assetType === symbolType;
        return matchesQuery && matchesType;
      }).map(s => ({
        symbol: s.symbol,
        full_name: s.name,
        description: `${s.name} (${s.exchange})`,
        exchange: s.exchange,
        ticker: s.symbol,
        type: s.assetType
      }));
      onResultReadyCallback(filtered);
    } catch (err) {
      onResultReadyCallback([]);
    }
  }

  async resolveSymbol(symbolName, onSymbolResolvedCallback, onResolveErrorCallback) {
    try {
      const ALIASES = {
        GOLD: 'XAUUSD',
        GOLDMCX: 'XAUUSD',
        SILVER: 'XAGUSD',
        CRUDE: 'BRENT',
        OIL: 'BRENT',
        USOIL: 'BRENT',
        NIFTY: 'NIFTY50',
        BSE: 'SENSEX'
      };
      const cleaned = (symbolName || 'XAUUSD').toUpperCase().replace('/', '').replace('_', '').replace(' ', '');
      const sym = ALIASES[cleaned] || cleaned;
      const res = await fetch(`/api/markets/symbols`);
      const symbols = await res.json();
      const match = symbols.find(s => s.symbol === sym) || {
        symbol: sym,
        name: sym,
        precision: 2,
        assetType: 'forex',
        exchange: 'Global'
      };

      const symbolInfo = {
        ticker: match.symbol,
        name: match.symbol,
        description: match.name,
        type: match.assetType,
        session: '24x7',
        timezone: 'Etc/UTC',
        exchange: match.exchange,
        minmov: 1,
        pricescale: match.precision === 4 ? 10000 : 100,
        has_intraday: true,
        has_no_volume: match.assetType === 'forex',
        supported_resolutions: CONFIGURATION_DATA.supported_resolutions,
        volume_precision: 2,
        data_status: 'streaming'
      };

      setTimeout(() => onSymbolResolvedCallback(symbolInfo), 0);
    } catch (err) {
      onResolveErrorCallback('Symbol resolve error');
    }
  }

  async getBars(symbolInfo, resolution, periodParams, onHistoryCallback, onErrorCallback) {
    const { from, to, countBack } = periodParams;
    const sym = symbolInfo.name || symbolInfo.ticker;

    // Map TradingView resolution to standard string
    let resStr = '1m';
    if (resolution === '1') resStr = '1m';
    else if (resolution === '5') resStr = '5m';
    else if (resolution === '15') resStr = '15m';
    else if (resolution === '30') resStr = '30m';
    else if (resolution === '60') resStr = '1h';
    else if (resolution === '240') resStr = '4h';
    else if (resolution === '1D' || resolution === 'D') resStr = '1d';

    try {
      const limit = Math.min(countBack || 150, 300);
      const res = await fetch(`/api/markets/history?symbol=${sym}&resolution=${resStr}&limit=${limit}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const bars = await res.json();

      if (!bars || bars.length === 0) {
        onHistoryCallback([], { noData: true });
        return;
      }

      onHistoryCallback(bars, { noData: false });
    } catch (err) {
      console.warn(`[TradingViewDatafeed] Failed to fetch history for ${sym}:`, err.message);
      onErrorCallback(err.message);
    }
  }

  subscribeBars(symbolInfo, resolution, onRealtimeCallback, subscriberUID, onResetCacheNeededCallback) {
    const sym = symbolInfo.name || symbolInfo.ticker;
    this.subscribers.set(subscriberUID, {
      symbol: sym,
      resolution,
      callback: onRealtimeCallback
    });

    // Notify backend WebSocket to start streaming ticks for this symbol
    if (this.socket && this.socket.connected) {
      this.socket.emit('market.subscribe', { symbol: sym });
    }
  }

  unsubscribeBars(subscriberUID) {
    const sub = this.subscribers.get(subscriberUID);
    if (sub) {
      if (this.socket && this.socket.connected) {
        this.socket.emit('market.unsubscribe', { symbol: sub.symbol });
      }
      this.subscribers.delete(subscriberUID);
    }
  }
}

export { TradingViewDatafeed };
