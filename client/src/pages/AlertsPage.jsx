import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { Bell, Plus, Trash2 } from 'lucide-react';

export default function AlertsPage() {
  const { alerts, addAlert, removeAlert, marketQuotes } = useTerminal();

  const [alertType, setAlertType] = useState('price');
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 className="bloomberg-section-title">Terminal Alerts</h1>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Real-time price threshold triggers, news keyword monitors, and release countdowns
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Configure Alert Form */}
          <div style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '20px',
            backgroundColor: 'var(--bg-surface)'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>
              Create New Real-Time Alert
            </h3>

            <form onSubmit={handleCreateAlert} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setAlertType('price')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '16px',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: alertType === 'price' ? '#000000' : 'transparent',
                    color: alertType === 'price' ? '#ffffff' : 'var(--text-muted)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Price Threshold
                </button>
                <button
                  type="button"
                  onClick={() => setAlertType('news')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '16px',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: alertType === 'news' ? '#000000' : 'transparent',
                    color: alertType === 'news' ? '#ffffff' : 'var(--text-muted)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  News Keyword
                </button>
              </div>

              {alertType === 'price' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)' }}>SECURITY</label>
                    <select value={symbol} onChange={(e) => setSymbol(e.target.value)} style={{ width: '100%', marginTop: '4px' }}>
                      {marketQuotes.map(m => (
                        <option key={m.symbol} value={m.symbol}>{m.symbol} ({m.name})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)' }}>CONDITION</label>
                    <select value={condition} onChange={(e) => setCondition(e.target.value)} style={{ width: '100%', marginTop: '4px' }}>
                      <option value="above">Above (&gt;=)</option>
                      <option value="below">Below (&lt;=)</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)' }}>TARGET</label>
                    <input
                      type="number"
                      step="any"
                      value={targetValue}
                      onChange={(e) => setTargetValue(e.target.value)}
                      style={{ width: '100%', marginTop: '4px' }}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)' }}>KEYWORD OR PHRASE</label>
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="e.g. Sanctions, Crude, RBI"
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn-pill-black"
                style={{ width: 'fit-content', marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <Plus size={13} />
                <span>Save Alert Rule</span>
              </button>
            </form>
          </div>

          {/* Active Alerts */}
          <div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Active Notification Triggers ({alerts.length})
            </div>

            {alerts.length === 0 ? (
              <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-subtle)' }}>
                No active alerts set. Add price thresholds or release reminders.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {alerts.map(al => (
                  <div
                    key={al.id}
                    style={{
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      padding: '12px 16px',
                      backgroundColor: 'var(--bg-surface)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#000000', color: '#ffffff', padding: '2px 6px', borderRadius: '2px', textTransform: 'uppercase' }}>
                        {al.type}
                      </span>
                      {al.type === 'price' && (
                        <span style={{ fontSize: '13px' }}>
                          <strong>{al.symbol}</strong> when price is <strong>{al.condition}</strong> {al.value}
                        </span>
                      )}
                      {al.type === 'calendar' && (
                        <span style={{ fontSize: '13px' }}>
                          Release Reminder: <strong>{al.title}</strong>
                        </span>
                      )}
                      {al.type === 'news' && (
                        <span style={{ fontSize: '13px' }}>
                          Keyword monitor: <strong>"{al.keyword}"</strong>
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => removeAlert(al.id)}
                      style={{ background: 'transparent', border: 'none', color: '#d00000', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
