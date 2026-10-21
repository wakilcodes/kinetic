import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import InteractiveChart from '../components/InteractiveChart.jsx';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { Star, Trash2, Plus, TrendingUp, TrendingDown } from 'lucide-react';

export default function WatchlistPage() {
  const { watchlist, toggleWatchlist, marketQuotes } = useTerminal();
  const [selectedSymbol, setSelectedSymbol] = useState(watchlist[0] || 'NIFTY50');

  const watchlistedItems = marketQuotes.filter(item => watchlist.includes(item.symbol));
  const availableToAdd = marketQuotes.filter(item => !watchlist.includes(item.symbol));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 className="bloomberg-section-title">Institutional Watchlist</h1>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Track real-time portfolio performance, price targets, and currency valuation
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {watchlistedItems.length > 0 && (
            <div style={{ minHeight: '340px', border: '1px solid var(--border-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
              <InteractiveChart symbol={selectedSymbol} />
            </div>
          )}

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Pinned Securities ({watchlistedItems.length})
              </span>
            </div>

            {watchlistedItems.length === 0 ? (
              <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-subtle)' }}>
                Your watchlist is currently empty. Add securities from below.
              </div>
            ) : (
              <div style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                overflow: 'hidden',
                backgroundColor: 'var(--bg-surface)'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #000000', backgroundColor: 'var(--bg-surface-alt)', textAlign: 'left' }}>
                      <th style={{ padding: '8px 12px', width: '30px' }}>★</th>
                      <th style={{ padding: '8px 12px' }}>Symbol</th>
                      <th style={{ padding: '8px 12px' }}>Name</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Price</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Change</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>% Change</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {watchlistedItems.map(item => {
                      const isUp = item.change >= 0;
                      return (
                        <tr
                          key={item.symbol}
                          onClick={() => setSelectedSymbol(item.symbol)}
                          style={{
                            borderBottom: '1px solid var(--border-divider)',
                            cursor: 'pointer',
                            backgroundColor: selectedSymbol === item.symbol ? 'var(--bg-surface-alt)' : 'transparent'
                          }}
                        >
                          <td style={{ padding: '8px 12px', textAlign: 'center' }} onClick={(e) => { e.stopPropagation(); toggleWatchlist(item.symbol); }}>
                            <Star size={13} fill="#eab308" color="#eab308" />
                          </td>
                          <td style={{ padding: '8px 12px', fontWeight: 800 }}>{item.symbol}</td>
                          <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>{item.name}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                            {item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', color: isUp ? 'var(--color-green)' : 'var(--color-red)' }}>
                            {isUp ? '+' : ''}{item.change.toFixed(2)}
                          </td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-mono)', color: isUp ? 'var(--color-green)' : 'var(--color-red)' }}>
                            {isUp ? '▲' : '▼'} {Math.abs(item.changePercent).toFixed(2)}%
                          </td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => toggleWatchlist(item.symbol)}
                              style={{ background: 'transparent', border: 'none', color: '#d00000', cursor: 'pointer' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {availableToAdd.length > 0 && (
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Quick Add Securities
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {availableToAdd.map(item => (
                  <button
                    key={item.symbol}
                    onClick={() => toggleWatchlist(item.symbol)}
                    style={{
                      fontSize: '11px',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Plus size={11} color="#00873c" />
                    <strong>{item.symbol}</strong>
                    <span style={{ color: 'var(--text-muted)' }}>({item.exchange})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
