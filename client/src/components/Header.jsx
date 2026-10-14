import React, { useState, useEffect } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { TIMEZONES, formatInTimezone, getMarketSessions } from '../utils/dateUtils.js';
import {
  Activity,
  Sun,
  Moon,
  Clock,
  Globe,
  Radio,
  RefreshCw,
  SlidersHorizontal,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

export default function Header() {
  const {
    theme,
    toggleTheme,
    timeZone,
    setTimeZone,
    connectionStatus,
    dataMode,
    lastUpdated,
    refreshAllData
  } = useTerminal();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [sessions, setSessions] = useState(getMarketSessions());
  const [showTzMenu, setShowTzMenu] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Live second clock ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setSessions(getMarketSessions());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshAllData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const activeTzLabel = TIMEZONES.find(tz => tz.id === timeZone)?.label || timeZone;

  return (
    <header style={{
      backgroundColor: 'var(--bg-header)',
      color: 'var(--bg-header-text)',
      borderBottom: '1px solid var(--border-strong)',
      padding: '4px 10px',
      fontSize: 'var(--font-size-xs)',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    }}>
      {/* Top Strip: Brand, Clock, Sessions, System Badges */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        {/* Brand & Terminal Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)',
            color: '#fff',
            fontWeight: 800,
            padding: '2px 6px',
            borderRadius: '2px',
            fontSize: '11px',
            letterSpacing: '0.8px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <Activity size={13} />
            <span>KineTic</span>
          </div>
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.8px',
            color: '#94a3b8',
            textTransform: 'uppercase'
          }}>
            GLOBUS INTELLIGENCE
          </span>
          <span style={{
            fontSize: '10px',
            background: 'rgba(255,255,255,0.08)',
            padding: '1px 5px',
            borderRadius: '2px',
            color: '#cbd5e1'
          }}>
            v1.0 Institutional
          </span>
        </div>

        {/* Global Market Sessions Indicators */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(0,0,0,0.25)',
          padding: '2px 6px',
          borderRadius: '3px',
          border: '1px solid rgba(255,255,255,0.08)'
        }}>
          <span style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Sessions:</span>
          {sessions.map(s => (
            <div
              key={s.id}
              title={`${s.city} (${s.hoursUtc}) - ${s.isOpen ? 'OPEN' : 'CLOSED'}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '10px',
                padding: '1px 4px',
                borderRadius: '2px',
                backgroundColor: s.isOpen ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                color: s.isOpen ? '#4ade80' : '#64748b',
                fontWeight: s.isOpen ? 700 : 500
              }}
            >
              <span style={{
                width: '5px',
                height: '5px',
                borderRadius: '50%',
                backgroundColor: s.isOpen ? '#22c55e' : '#475569'
              }} />
              <span>{s.city.split(' ')[0]}</span>
            </div>
          ))}
        </div>

        {/* Live Clock & Timezone Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowTzMenu(!showTzMenu)}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#f8fafc',
                padding: '2px 6px',
                fontSize: '11px',
                cursor: 'pointer'
              }}
              title="Click to change timezone"
            >
              <Clock size={12} style={{ color: '#38bdf8' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {formatInTimezone(currentTime, timeZone, 'time')}
              </span>
              <span style={{ color: '#94a3b8', fontSize: '10px' }}>
                ({timeZone === 'Asia/Kolkata' ? 'IST' : timeZone})
              </span>
              <ChevronDown size={11} />
            </button>

            {showTzMenu && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '4px',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-strong)',
                borderRadius: '3px',
                boxShadow: 'var(--shadow-card)',
                zIndex: 1000,
                minWidth: '220px',
                padding: '4px 0'
              }}>
                <div style={{
                  padding: '4px 8px',
                  fontSize: '10px',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  borderBottom: '1px solid var(--border-subtle)'
                }}>
                  SELECT TERMINAL TIMEZONE
                </div>
                {TIMEZONES.map(tz => (
                  <div
                    key={tz.id}
                    onClick={() => {
                      setTimeZone(tz.id);
                      setShowTzMenu(false);
                    }}
                    style={{
                      padding: '4px 8px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: timeZone === tz.id ? 'var(--bg-table-selected)' : 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      if (timeZone !== tz.id) e.currentTarget.style.backgroundColor = 'var(--bg-table-hover)';
                    }}
                    onMouseLeave={(e) => {
                      if (timeZone !== tz.id) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <span>{tz.label}</span>
                    {timeZone === tz.id && <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>✓</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Connection & Data Mode Status */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '10px',
            padding: '2px 6px',
            borderRadius: '2px',
            backgroundColor: connectionStatus === 'connected' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(234, 179, 8, 0.15)',
            border: `1px solid ${connectionStatus === 'connected' ? 'rgba(34, 197, 94, 0.4)' : 'rgba(234, 179, 8, 0.4)'}`,
            color: connectionStatus === 'connected' ? '#4ade80' : '#facc15'
          }}>
            <Radio size={11} className={connectionStatus === 'connected' ? '' : 'pulse'} />
            <span style={{ fontWeight: 700 }}>
              {connectionStatus === 'connected' ? 'FEED: LIVE WS' : 'FEED: VERIFIED DEMO'}
            </span>
          </div>

          {/* Refresh Action */}
          <button
            onClick={handleRefresh}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#f8fafc',
              padding: '2px 5px'
            }}
            title="Refresh market and calendar feeds"
          >
            <RefreshCw size={11} className={isRefreshing ? 'spin' : ''} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#f8fafc',
              padding: '2px 6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
          >
            {theme === 'light' ? <Moon size={12} /> : <Sun size={12} />}
            <span style={{ fontSize: '10px' }}>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
