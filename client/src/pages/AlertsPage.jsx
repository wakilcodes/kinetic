import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { Bell, Plus, Trash2, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export default function AlertsPage() {
  const { alerts, addAlert, removeAlert, marketQuotes } = useTerminal();

  // New alert form states
  const [alertType, setAlertType] = useState('price'); // 'price' | 'news'
  const [symbol, setSymbol] = useState('USDINR');
  const [condition, setCondition] = useState('above');
  const [targetValue, setTargetValue] = useState('84.20');
  const [keyword, setKeyword] = useState('Crude');

  const handleCreateAlert = (e) => {
    e.preventDefault();
    if (alertType === 'price') {
      addAlert({
        type: 'price',
        symbol,
        condition,
        value: parseFloat(targetValue) || 0
      });
    } else {
      addAlert({
        type: 'news',
        keyword
      });
    }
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
          <Bell size={16} style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              TERMINAL ALERTS & EVENT REMINDERS
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Real-time threshold triggers, economic release countdowns, and keyword monitors
            </p>
          </div>
        </div>

        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          <span>{alerts.length} active triggers</span>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '8px',
        alignItems: 'start'
      }}>
        {/* Create Alert Panel */}
        <div className="panel-card">
          <div className="panel-header">
            <span>CONFIGURE NEW REAL-TIME ALERT</span>
          </div>
          <form onSubmit={handleCreateAlert} className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                onClick={() => setAlertType('price')}
                style={{
                  flex: 1,
                  fontSize: '11px',
                  backgroundColor: alertType === 'price' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: alertType === 'price' ? '#ffffff' : 'var(--text-secondary)'
                }}
              >
                Price Threshold
              </button>
              <button
                type="button"
                onClick={() => setAlertType('news')}
                style={{
                  flex: 1,
                  fontSize: '11px',
                  backgroundColor: alertType === 'news' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: alertType === 'news' ? '#ffffff' : 'var(--text-secondary)'
                }}
              >
                News Keyword
              </button>
            </div>

            {alertType === 'price' ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>INSTRUMENT</label>
                  <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
                    {marketQuotes.map(m => (
                      <option key={m.symbol} value={m.symbol}>{m.symbol} — {m.name}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>TRIGGER IF</label>
                    <select value={condition} onChange={(e) => setCondition(e.target.value)}>
                      <option value="above">Crosses Above (&gt;=)</option>
                      <option value="below">Crosses Below (&lt;=)</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>PRICE TARGET</label>
                    <input
                      type="number"
                      step="any"
                      value={targetValue}
                      onChange={(e) => setTargetValue(e.target.value)}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>KEYWORD OR PHRASE</label>
                <input
                  type="text"
                  placeholder="e.g. Sanctions, Crude, RBI, Repo"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            )}

            <button
              type="submit"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: '#ffffff',
                border: 'none',
                padding: '5px',
                fontWeight: 700,
                marginTop: '4px',
                justifyContent: 'center'
              }}
            >
              <Plus size={12} /> Set Alert Trigger
            </button>
          </form>
        </div>

        {/* Active Alerts List */}
        <div className="panel-card" style={{ gridColumn: 'span 2' }}>
          <div className="panel-header">
            <span>ACTIVE ALERTS & NOTIFICATION LISTENERS</span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{alerts.length} Rules Active</span>
          </div>
          <div className="panel-content" style={{ padding: '6px' }}>
            {alerts.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                No active alerts. Add a price threshold or click the bell on any Economic Calendar release.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {alerts.map(al => (
                  <div
                    key={al.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 8px',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '2px',
                      fontSize: '11px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="badge badge-realtime" style={{ textTransform: 'uppercase' }}>
                        {al.type}
                      </span>
                      {al.type === 'price' && (
                        <span>
                          <strong>{al.symbol}</strong> triggers when price is <strong>{al.condition}</strong> {al.value}
                        </span>
                      )}
                      {al.type === 'calendar' && (
                        <span>
                          Reminder set for: <strong>{al.title}</strong> ({al.currency})
                        </span>
                      )}
                      {al.type === 'news' && (
                        <span>
                          Wire monitor: Matches keyword <strong>"{al.keyword}"</strong>
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                        {new Date(al.createdAt).toLocaleTimeString()}
                      </span>
                      <button
                        onClick={() => removeAlert(al.id)}
                        style={{ border: 'none', background: 'transparent', color: 'var(--color-red)', padding: '2px' }}
                        title="Delete alert"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
