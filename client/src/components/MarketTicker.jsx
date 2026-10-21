import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTerminal } from '../context/TerminalContext.jsx';
import { marketSocketService } from '../services/marketSocket.js';
import { ChevronRight } from 'lucide-react';
import './MarketTicker.css';

// Initial verified default data with institutional metadata
const DEFAULT_TICKER_INSTRUMENTS = [
  {
    symbol: 'NIFTY50',
    name: 'NIFTY 50',
    price: 24850.50,
    change: 125.30,
    changePercent: 0.51,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'SENSEX',
    name: 'SENSEX',
    price: 81973.02,
    change: 492.15,
    changePercent: 0.60,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'BANKNIFTY',
    name: 'NIFTY Bank',
    price: 51820.40,
    change: -110.25,
    changePercent: -0.21,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'NIFTYMIDCAP100',
    name: 'NIFTY Midcap 100',
    price: 58940.15,
    change: 215.40,
    changePercent: 0.37,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'NIFTYSMALLCAP100',
    name: 'NIFTY Smallcap 100',
    price: 18487.30,
    change: -448.45,
    changePercent: -2.37,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'INDIAVIX',
    name: 'India VIX',
    price: 15.68,
    change: 0.90,
    changePercent: 6.11,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'BSE200',
    name: 'BSE 200',
    price: 10605.84,
    change: -78.77,
    changePercent: -0.74,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'USDINR',
    name: 'USD/INR',
    price: 84.07,
    change: 0.02,
    changePercent: 0.02,
    currency: 'INR',
    sourceStatus: 'demo'
  },
  {
    symbol: 'XAUUSD',
    name: 'Gold (Spot XAU)',
    price: 2735.40,
    change: 14.20,
    changePercent: 0.52,
    currency: 'USD',
    sourceStatus: 'demo'
  },
  {
    symbol: 'XAGUSD',
    name: 'Silver (Spot XAG)',
    price: 32.45,
    change: -0.18,
    changePercent: -0.55,
    currency: 'USD',
    sourceStatus: 'demo'
  },
  {
    symbol: 'BRENT',
    name: 'Brent Crude Oil',
    price: 74.20,
    change: -0.85,
    changePercent: -1.13,
    currency: 'USD',
    sourceStatus: 'demo'
  },
  {
    symbol: 'SPX',
    name: 'S&P 500',
    price: 5864.67,
    change: 23.40,
    changePercent: 0.40,
    currency: 'USD',
    sourceStatus: 'demo'
  }
];

// Helper to format prices with Indian or international digit grouping
function formatPrice(val, currency = 'USD') {
  if (val === null || val === undefined || isNaN(val)) return '—';
  const num = Number(val);
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const decimals = num < 10 && num > -10 && num !== Math.floor(num) ? 4 : 2;
  return num.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals
  });
}

// Helper to format signed change numbers
function formatSignedChange(val, currency = 'USD') {
  if (val === null || val === undefined || isNaN(val)) return '—';
  const num = Number(val);
  const sign = num > 0 ? '+' : '';
  const formatted = formatPrice(Math.abs(num), currency);
  return `${sign}${num < 0 ? '-' : ''}${formatted}`;
}

export default function MarketTicker({ speed = '48s' }) {
  const navigate = useNavigate();
  const { socket, connectionStatus } = useTerminal();

  const [instruments, setInstruments] = useState(DEFAULT_TICKER_INSTRUMENTS);
  const [flashStates, setFlashStates] = useState({}); // symbol -> 'up' | 'down'
  const flashTimers = useRef({});

  // Initialize socket listener
  useEffect(() => {
    if (socket) {
      marketSocketService.setSocket(socket);
    }

    // Listen to real-time market:update events
    const unsubUpdate = marketSocketService.onUpdate((incoming) => {
      if (!incoming || !incoming.symbol) return;
      const sym = incoming.symbol.toUpperCase();

      setInstruments((prevList) => {
        const index = prevList.findIndex((item) => item.symbol.toUpperCase() === sym);
        if (index === -1) return prevList;

        const oldItem = prevList[index];
        const newPrice = incoming.price ?? oldItem.price;

        // Determine flash color
        if (newPrice !== oldItem.price && oldItem.price !== null) {
          const dir = newPrice > oldItem.price ? 'up' : 'down';
          setFlashStates((prev) => ({ ...prev, [sym]: dir }));

          if (flashTimers.current[sym]) clearTimeout(flashTimers.current[sym]);
          flashTimers.current[sym] = setTimeout(() => {
            setFlashStates((prev) => {
              const updated = { ...prev };
              delete updated[sym];
              return updated;
            });
          }, 700);
        }

        const updatedList = [...prevList];
        updatedList[index] = {
          ...oldItem,
          price: newPrice,
          change: incoming.change !== null && incoming.change !== undefined ? incoming.change : oldItem.change,
          changePercent: incoming.changePercent !== null && incoming.changePercent !== undefined ? incoming.changePercent : oldItem.changePercent,
          sourceStatus: incoming.sourceStatus || oldItem.sourceStatus,
          timestamp: incoming.timestamp || Date.now()
        };
        return updatedList;
      });
    });

    // Handle initial snapshot from backend
    const unsubSnapshot = marketSocketService.onSnapshot((snapshotList) => {
      setInstruments((prevList) => {
        const next = [...prevList];
        for (const snap of snapshotList) {
          const idx = next.findIndex((item) => item.symbol.toUpperCase() === snap.symbol.toUpperCase());
          if (idx !== -1) {
            next[idx] = {
              ...next[idx],
              price: snap.price ?? next[idx].price,
              change: snap.change ?? next[idx].change,
              changePercent: snap.changePercent ?? next[idx].changePercent,
              sourceStatus: snap.sourceStatus || next[idx].sourceStatus
            };
          }
        }
        return next;
      });
    });

    return () => {
      unsubUpdate();
      unsubSnapshot();
      Object.values(flashTimers.current).forEach(clearTimeout);
    };
  }, [socket]);

  // Overall feed status
  const isConnected = connectionStatus === 'connected';
  const statusType = !isConnected ? 'disconnected' : 'demo'; // demo mode active
  const statusLabel = !isConnected ? 'OFFLINE' : 'DEMO';

  const handleItemClick = (symbol) => {
    navigate('/markets', { state: { selectedSymbol: symbol } });
  };

  const renderTickerList = (keyPrefix) => (
    <>
      {instruments.map((inst) => {
        const changeNum = Number(inst.change || 0);
        const percentNum = Number(inst.changePercent || 0);
        const isPositive = changeNum > 0;
        const isNegative = changeNum < 0;
        const flashClass = flashStates[inst.symbol] === 'up' ? 'flash-up' : flashStates[inst.symbol] === 'down' ? 'flash-down' : '';

        return (
          <div
            key={`${keyPrefix}-${inst.symbol}`}
            className={`ticker-item ${flashClass}`}
            onClick={() => handleItemClick(inst.symbol)}
            title={`Click to load ${inst.name} in Terminal`}
          >
            {/* Instrument Name */}
            <span className="ticker-name">{inst.name}</span>

            {/* Price */}
            <span className="ticker-price">{formatPrice(inst.price, inst.currency)}</span>

            {/* Change & Arrow */}
            <span
              className={`ticker-change ${
                isPositive ? 'positive' : isNegative ? 'negative' : 'neutral'
              }`}
            >
              <span>{formatSignedChange(inst.change, inst.currency)}</span>
              <span>({isPositive ? '+' : ''}{percentNum.toFixed(2)}%)</span>
              <span className="ticker-arrow">
                {isPositive ? '↑' : isNegative ? '↓' : '—'}
              </span>
            </span>
          </div>
        );
      })}
    </>
  );

  return (
    <div className="market-ticker-container" style={{ '--ticker-speed': speed }}>
      {/* 1. Feed Status Pill */}
      <div
        className="ticker-status-pill"
        title={isConnected ? 'Live WebSocket connection active' : 'Offline / Reconnecting'}
      >
        <span className={`ticker-status-dot ${statusType}`} />
        <span style={{ color: isConnected ? '#e2e8f0' : '#ef4444' }}>{statusLabel}</span>
      </div>

      {/* 2. Seamless Horizontally Scrolling Viewport */}
      <div className="ticker-scroll-viewport">
        <div className="ticker-track">
          {/* Sequence A */}
          {renderTickerList('seq-a')}
          {/* Sequence B (Identical duplicate for seamless continuous loop) */}
          {renderTickerList('seq-b')}
        </div>
      </div>

      {/* 3. Right Action: "View Market Dashboard >" */}
      <div
        className="ticker-dashboard-action"
        onClick={() => navigate('/markets')}
        title="Open full interactive markets dashboard"
      >
        <span className="ticker-dashboard-text">View Market Dashboard</span>
        <ChevronRight size={14} className="chevron" />
      </div>
    </div>
  );
}
