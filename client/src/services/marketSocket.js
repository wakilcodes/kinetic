/**
 * Real-time Market Socket Service for KineTic
 * Connects to the backend WebSocket/Socket.IO server and streams normalized market updates.
 */

class MarketSocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Set();
    this.snapshotListeners = new Set();
    this.statusListeners = new Set();
    this.status = 'connecting'; // 'connected' | 'connecting' | 'disconnected'
    this.lastUpdates = new Map();
  }

  setSocket(socket) {
    if (this.socket === socket) return;
    this.socket = socket;
    this.setupListeners();
  }

  setupListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      this.status = 'connected';
      this.notifyStatus('connected');
    });

    this.socket.on('disconnect', () => {
      this.status = 'disconnected';
      this.notifyStatus('disconnected');
    });

    this.socket.on('connect_error', () => {
      this.status = 'disconnected';
      this.notifyStatus('disconnected');
    });

    // Primary standardized market:update event
    this.socket.on('market:update', (payload) => {
      if (!payload || !payload.data) return;
      const data = payload.data;
      this.lastUpdates.set(data.symbol, data);
      this.notifyListeners(data);
    });

    // Initial snapshot of all instruments
    this.socket.on('market:snapshot', (snapshotList) => {
      if (Array.isArray(snapshotList)) {
        snapshotList.forEach(item => this.lastUpdates.set(item.symbol, item));
        for (const cb of this.snapshotListeners) {
          try { cb(snapshotList); } catch { /* ignore */ }
        }
      }
    });

    // Backwards-compatible fallback listeners
    this.socket.on('market.update', (raw) => {
      if (!raw || !raw.symbol) return;
      const normalized = {
        symbol: raw.symbol,
        name: raw.name || raw.symbol,
        price: raw.value ?? raw.last ?? null,
        change: raw.change ?? null,
        changePercent: raw.changePercent ?? null,
        currency: raw.currency || 'USD',
        timestamp: raw.timestamp || Date.now(),
        sourceStatus: raw.source || (raw.isRealTime ? 'live' : 'demo')
      };
      this.lastUpdates.set(raw.symbol, normalized);
      this.notifyListeners(normalized);
    });
  }

  onUpdate(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  onSnapshot(callback) {
    this.snapshotListeners.add(callback);
    return () => this.snapshotListeners.delete(callback);
  }

  onStatusChange(callback) {
    this.statusListeners.add(callback);
    callback(this.status);
    return () => this.statusListeners.delete(callback);
  }

  notifyListeners(data) {
    for (const cb of this.listeners) {
      try { cb(data); } catch { /* ignore */ }
    }
  }

  notifyStatus(status) {
    for (const cb of this.statusListeners) {
      try { cb(status); } catch { /* ignore */ }
    }
  }

  getLatest(symbol) {
    return this.lastUpdates.get(symbol) || null;
  }
}

export const marketSocketService = new MarketSocketService();
