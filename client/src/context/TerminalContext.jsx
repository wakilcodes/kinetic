import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import {
  MOCK_ECONOMIC_CALENDAR,
  MOCK_MARKET_INSTRUMENTS,
  MOCK_NEWS_FEED,
  MOCK_GEOPOLITICS
} from '../services/mockData.js';
import { fetchCalendarEvents, fetchMarketInstruments, fetchNewsFeed, checkServerHealth } from '../services/api.js';

const TerminalContext = createContext(null);

export function TerminalProvider({ children }) {
  // Theme state: permanently locked to Light mode
  const [theme] = useState('light');

  // Timezone state (default Asia/Kolkata as requested)
  const [timeZone, setTimeZone] = useState(() => {
    return localStorage.getItem('kinetic_timezone') || 'Asia/Kolkata';
  });

  // Connection & Data Mode
  const [connectionStatus, setConnectionStatus] = useState('demo'); // 'connected' | 'connecting' | 'demo'
  const [dataMode, setDataMode] = useState('DEMO'); // 'LIVE' | 'DEMO'
  const [lastUpdated, setLastUpdated] = useState(new Date().toISOString());

  // Watchlist & Bookmarks
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('kinetic_watchlist');
      return saved ? JSON.parse(saved) : ['NIFTY50', 'USDINR', 'BRENT', 'GOLD_MCX', 'RELIANCE'];
    } catch {
      return ['NIFTY50', 'USDINR', 'BRENT', 'GOLD_MCX', 'RELIANCE'];
    }
  });

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem('kinetic_bookmarks');
      return saved ? JSON.parse(saved) : ['news-002'];
    } catch {
      return ['news-002'];
    }
  });

  // Alerts
  const [alerts, setAlerts] = useState(() => {
    try {
      const saved = localStorage.getItem('kinetic_alerts');
      return saved ? JSON.parse(saved) : [
        { id: 'al-1', type: 'price', symbol: 'USDINR', condition: 'above', value: 84.10, triggered: false, createdAt: new Date().toISOString() },
        { id: 'al-2', type: 'calendar', eventId: 'cal-in-002', title: 'India CPI Inflation YoY', minutesBefore: 15, triggered: false, createdAt: new Date().toISOString() }
      ];
    } catch {
      return [];
    }
  });

  const [alertHistory, setAlertHistory] = useState([]);

  // Data collections
  const [marketQuotes, setMarketQuotes] = useState(MOCK_MARKET_INSTRUMENTS);
  const [calendarEvents, setCalendarEvents] = useState(MOCK_ECONOMIC_CALENDAR);
  const [calendarLastSynced, setCalendarLastSynced] = useState(new Date().toISOString());
  const [newsFeed, setNewsFeed] = useState(MOCK_NEWS_FEED);
  const [activeSocket, setActiveSocket] = useState(null);

  // Apply light theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('kinetic_theme', 'light');
  }, []);

  // Persist timezone
  useEffect(() => {
    localStorage.setItem('kinetic_timezone', timeZone);
  }, [timeZone]);

  // Persist watchlist
  useEffect(() => {
    localStorage.setItem('kinetic_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Persist bookmarks
  useEffect(() => {
    localStorage.setItem('kinetic_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Persist alerts
  useEffect(() => {
    localStorage.setItem('kinetic_alerts', JSON.stringify(alerts));
  }, [alerts]);

  const toggleTheme = useCallback(() => {
    // Dark mode is disabled per institutional requirements; always light theme
  }, []);

  const toggleWatchlist = useCallback((symbol) => {
    setWatchlist(prev => {
      if (prev.includes(symbol)) {
        return prev.filter(s => s !== symbol);
      } else {
        return [...prev, symbol];
      }
    });
  }, []);

  const isWatchlisted = useCallback((symbol) => {
    return watchlist.includes(symbol);
  }, [watchlist]);

  const toggleBookmark = useCallback((newsId) => {
    setBookmarks(prev => {
      if (prev.includes(newsId)) {
        return prev.filter(id => id !== newsId);
      } else {
        return [...prev, newsId];
      }
    });
  }, []);

  const isBookmarked = useCallback((newsId) => {
    return bookmarks.includes(newsId);
  }, [bookmarks]);

  const addAlert = useCallback((alertConfig) => {
    const newAlert = {
      id: `al-${Date.now()}`,
      ...alertConfig,
      triggered: false,
      createdAt: new Date().toISOString()
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  const removeAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  // Fetch initial data
  const refreshCalendar = useCallback(async (forceRefresh = false) => {
    const calRes = await fetchCalendarEvents(forceRefresh ? { refresh: 'true' } : {});
    if (calRes.data) {
      setCalendarEvents(calRes.data);
      setCalendarLastSynced(new Date().toISOString());
    }
    return calRes;
  }, []);

  const refreshAllData = useCallback(async () => {
    const [calRes, mktRes, newsRes] = await Promise.all([
      fetchCalendarEvents({ refresh: 'true' }),
      fetchMarketInstruments(),
      fetchNewsFeed('all')
    ]);

    if (calRes.data) {
      setCalendarEvents(calRes.data);
      setCalendarLastSynced(new Date().toISOString());
    }
    if (mktRes.data) setMarketQuotes(mktRes.data);
    if (newsRes.data) setNewsFeed(newsRes.data);
    setLastUpdated(new Date().toISOString());

    if (calRes.isLive || mktRes.isLive) {
      setDataMode('LIVE');
    }
  }, []);

  useEffect(() => {
    refreshAllData();
    // Auto-refresh calendar & news every 60 seconds so upcoming events and countdowns stay live
    const autoSyncTimer = setInterval(() => {
      refreshCalendar(false);
    }, 60000);
    return () => clearInterval(autoSyncTimer);
  }, [refreshAllData, refreshCalendar]);

  // Check health and initialize Socket.IO
  useEffect(() => {
    let socketInstance = null;

    async function initSocket() {
      const health = await checkServerHealth();
      if (health.ok) {
        setConnectionStatus('connecting');
        socketInstance = io(window.location.origin, {
          transports: ['websocket', 'polling'],
          reconnectionAttempts: 5,
          timeout: 5000
        });

        socketInstance.on('connect', () => {
          setConnectionStatus('connected');
          setDataMode('LIVE');
          setActiveSocket(socketInstance);
        });

        socketInstance.on('disconnect', () => {
          setConnectionStatus('demo');
        });

        socketInstance.on('market.tick', (tick) => {
          if (!tick || !tick.symbol) return;
          setMarketQuotes(prev => {
            const sym = tick.symbol.toUpperCase();
            const exists = prev.find(item => item.symbol === sym || (sym === 'XAUUSD' && item.symbol === 'GOLD') || (sym === 'XAGUSD' && item.symbol === 'SILVER'));
            if (exists) {
              return prev.map(item => {
                if (item.symbol === sym || (sym === 'XAUUSD' && item.symbol === 'GOLD') || (sym === 'XAGUSD' && item.symbol === 'SILVER')) {
                  return {
                    ...item,
                    price: tick.last ?? item.price,
                    bid: tick.bid ?? item.bid,
                    ask: tick.ask ?? item.ask,
                    change: tick.change ?? item.change,
                    changePercent: tick.changePercent ?? item.changePercent,
                    high: tick.high ?? item.high,
                    low: tick.low ?? item.low,
                    updatedAt: new Date(tick.timestamp || Date.now()).toISOString(),
                    isDelayed: !tick.isRealTime
                  };
                }
                return item;
              });
            } else {
              return [...prev, {
                symbol: sym,
                name: tick.displayName || sym,
                category: tick.assetType === 'forex' ? 'Forex' : 'Commodities',
                price: tick.last,
                bid: tick.bid,
                ask: tick.ask,
                change: tick.change || 0,
                changePercent: tick.changePercent || 0,
                updatedAt: new Date(tick.timestamp || Date.now()).toISOString(),
                isDelayed: !tick.isRealTime
              }];
            }
          });
          setLastUpdated(new Date().toISOString());
        });

        socketInstance.on('market.update', (update) => {
          if (!update || !update.symbol) return;
          setMarketQuotes(prev => {
            return prev.map(item => {
              if (item.symbol === update.symbol || (update.symbol === 'XAUUSD' && item.symbol === 'GOLD') || (update.symbol === 'XAGUSD' && item.symbol === 'SILVER')) {
                return {
                  ...item,
                  price: update.value ?? item.price,
                  bid: update.bid ?? item.bid,
                  ask: update.ask ?? item.ask,
                  change: update.change ?? item.change,
                  changePercent: update.changePercent ?? item.changePercent,
                  updatedAt: update.timestamp ? new Date(update.timestamp).toISOString() : new Date().toISOString(),
                  isDelayed: !update.isRealTime
                };
              }
              return item;
            });
          });
          setLastUpdated(new Date().toISOString());
        });

        socketInstance.on('news.new', (newArticle) => {
          setNewsFeed(prev => [newArticle, ...prev.filter(n => n.id !== newArticle.id)]);
        });

        socketInstance.on('calendar.update', (updatedEvent) => {
          setCalendarEvents(prev => prev.map(e => e.id === updatedEvent.id ? { ...e, ...updatedEvent } : e));
          setCalendarLastSynced(new Date().toISOString());
        });

        socketInstance.on('calendar.refresh', (payload) => {
          if (payload?.events && Array.isArray(payload.events)) {
            setCalendarEvents(payload.events);
            setCalendarLastSynced(payload.updatedAt || new Date().toISOString());
          }
        });
      } else {
        setConnectionStatus('demo');
        setDataMode('DEMO');
      }
    }

    initSocket();

    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, []);

  const value = {
    theme,
    toggleTheme,
    timeZone,
    setTimeZone,
    connectionStatus,
    dataMode,
    lastUpdated,
    watchlist,
    toggleWatchlist,
    isWatchlisted,
    bookmarks,
    toggleBookmark,
    isBookmarked,
    alerts,
    addAlert,
    removeAlert,
    alertHistory,
    marketQuotes,
    calendarEvents,
    calendarLastSynced,
    refreshCalendar,
    newsFeed,
    refreshAllData,
    socket: activeSocket
  };

  return (
    <TerminalContext.Provider value={value}>
      {children}
    </TerminalContext.Provider>
  );
}

export function useTerminal() {
  const ctx = useContext(TerminalContext);
  if (!ctx) {
    throw new Error('useTerminal must be used within a TerminalProvider');
  }
  return ctx;
}
