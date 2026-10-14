import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { TIMEZONES } from '../utils/dateUtils.js';
import { Settings, Moon, Sun, Clock, Database, ShieldCheck, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const {
    theme,
    toggleTheme,
    timeZone,
    setTimeZone,
    connectionStatus,
    dataMode,
    refreshAllData
  } = useTerminal();

  const [resetNotice, setResetNotice] = useState(false);

  const handleResetDefaults = () => {
    localStorage.removeItem('kinetic_watchlist');
    localStorage.removeItem('kinetic_bookmarks');
    localStorage.removeItem('kinetic_alerts');
    setResetNotice(true);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '6px',
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '6px 10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={16} style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              TERMINAL CONFIGURATION & PROVIDERS
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Display preferences, local timezone, data adapters & persistence
            </p>
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '8px'
      }}>
        {/* Visual & Regional Preferences */}
        <div className="panel-card">
          <div className="panel-header">
            <span>VISUAL & REGIONAL PREFERENCES</span>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '11px' }}>
            {/* Theme Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Terminal Interface Theme</strong>
                <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                  Forex Factory daylight high-density vs institutional charcoal dark
                </div>
              </div>
              <button
                onClick={toggleTheme}
                style={{
                  fontSize: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 8px'
                }}
              >
                {theme === 'light' ? <Moon size={12} /> : <Sun size={12} />}
                <span>{theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}</span>
              </button>
            </div>

            {/* Timezone Preference */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid var(--border-divider)', paddingTop: '8px' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Default Terminal Timezone</strong>
              <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                Used across all economic calendars, news wire timestamps, and session tickers
              </div>
              <select
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                style={{ fontSize: '11px', padding: '4px 6px', marginTop: '2px' }}
              >
                {TIMEZONES.map(tz => (
                  <option key={tz.id} value={tz.id}>{tz.label}</option>
                ))}
              </select>
            </div>

            {/* Reset Defaults */}
            <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '8px' }}>
              <button
                onClick={handleResetDefaults}
                style={{
                  color: 'var(--color-red)',
                  borderColor: 'var(--color-red)',
                  fontSize: '11px',
                  padding: '3px 8px'
                }}
              >
                Reset Watchlist, Bookmarks & Custom Alerts
              </button>
              {resetNotice && (
                <span style={{ marginLeft: '8px', color: 'var(--color-green)', fontWeight: 700 }}>
                  Resetting and refreshing...
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Data Architecture & Provider Adapters */}
        <div className="panel-card">
          <div className="panel-header">
            <span>DATA ARCHITECTURE & INGESTION STATUS</span>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px' }}>
            <div style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '2px',
              padding: '6px 8px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700 }}>Socket.IO Real-Time Gateway</span>
                <span className={`badge ${connectionStatus === 'connected' ? 'badge-realtime' : 'badge-delayed'}`}>
                  {connectionStatus === 'connected' ? 'CONNECTED' : 'STANDBY / DEMO'}
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: '10px' }}>
                Endpoint: <code>http://localhost:5000/socket.io</code>
              </p>
            </div>

            <div style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '2px',
              padding: '6px 8px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700 }}>Data Provenance Standard</span>
                <span className="badge badge-demo">{dataMode}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: '10px', lineHeight: 1.3 }}>
                KineTic never fabricates or randomly alters price ticks. When live external upstream feeds are offline, structured verified institutional samples are clearly attributed.
              </p>
            </div>

            <div style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '2px',
              padding: '6px 8px'
            }}>
              <span style={{ fontWeight: 700 }}>Server-Side Provider Adapters</span>
              <ul style={{ paddingLeft: '16px', margin: '4px 0 0', fontSize: '10px', color: 'var(--text-secondary)' }}>
                <li>News Provider: RSS feeds (RBI, PIB India, Yahoo Finance)</li>
                <li>Macro Calendar Provider: MoSPI, US BLS, Eurostat Schemas</li>
                <li>Financial Provider: Interbank Spot & Index Adapters</li>
                <li>AI Impact Provider: Google Gemini / Algorithmic Fallback Engine</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
