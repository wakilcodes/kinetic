import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import InteractiveChart from '../components/InteractiveChart.jsx';
import { Star, Trash2, TrendingUp, TrendingDown, BarChart2, Plus } from 'lucide-react';

export default function WatchlistPage() {
  const { watchlist, toggleWatchlist, marketQuotes } = useTerminal();
  const [selectedSymbol, setSelectedSymbol] = useState(watchlist[0] || 'NIFTY50');

  const watchlistedItems = marketQuotes.filter(item => watchlist.includes(item.symbol));
  const availableToAdd = marketQuotes.filter(item => !watchlist.includes(item.symbol));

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
          <Star size={16} fill="#eab308" color="#eab308" />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              PORTFOLIO & ASSET WATCHLIST
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Pinned instruments across Indices, FX, Commodities & Indian Equities
            </p>
          </div>
        </div>

        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          <span>{watchlist.length} pinned instruments (Saved locally)</span>
        </div>
      </div>

      {/* Chart for currently selected watchlisted asset */}
      {watchlistedItems.length > 0 && (
        <div style={{ minHeight: '320px' }}>
          <InteractiveChart symbol={selectedSymbol} />
        </div>
      )}

      {/* Watchlist Table */}
      <div className="panel-card">
        <div className="panel-header">
          <span>WATCHLISTED INSTRUMENTS</span>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            Click row to view chart &bull; Star icon to unpin
          </span>
        </div>
        <div className="panel-content" style={{ padding: '6px' }}>
          {watchlistedItems.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
              Your watchlist is currently empty. Star instruments from the Market Scanner or add from below.
            </div>
          ) : (
            <div className="dense-table-wrapper">
              <table className="dense-table">
                <thead>
                  <tr>
                    <th style={{ width: '30px', textAlign: 'center' }}>★</th>
                    <th>Symbol</th>
                    <th>Name</th>
                    <th>Exchange</th>
                    <th className="number">Price</th>
                    <th className="number">Change</th>
                    <th className="number">% Chg</th>
                    <th className="number">Day High</th>
                    <th className="number">Day Low</th>
                    <th style={{ width: '60px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {watchlistedItems.map(item => {
                    const isUp = item.change >= 0;
                    const precision = item.category === 'Forex' ? 4 : 2;
                    const isSelected = selectedSymbol === item.symbol;

                    return (
                      <tr
                        key={item.symbol}
                        className={isSelected ? 'selected' : ''}
                        onClick={() => setSelectedSymbol(item.symbol)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td style={{ textAlign: 'center' }} onClick={(e) => { e.stopPropagation(); toggleWatchlist(item.symbol); }}>
                          <Star size={11} fill="#eab308" color="#eab308" />
                        </td>
                        <td style={{ fontWeight: 700 }}>{item.symbol}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{item.name}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{item.exchange}</td>
                        <td className="number" style={{ fontWeight: 700 }}>
                          {item.price.toLocaleString(undefined, { minimumFractionDigits: precision })}
                        </td>
                        <td className="number" style={{ color: isUp ? 'var(--color-green)' : 'var(--color-red)' }}>
                          {isUp ? '+' : ''}{item.change.toFixed(precision)}
                        </td>
                        <td className="number" style={{ fontWeight: 700, color: isUp ? 'var(--color-green)' : 'var(--color-red)' }}>
                          {isUp ? '+' : ''}{item.changePercent.toFixed(2)}%
                        </td>
                        <td className="number" style={{ color: 'var(--text-muted)' }}>{item.high?.toFixed(precision)}</td>
                        <td className="number" style={{ color: 'var(--text-muted)' }}>{item.low?.toFixed(precision)}</td>
                        <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => toggleWatchlist(item.symbol)}
                            style={{ border: 'none', background: 'transparent', padding: '1px', color: 'var(--color-red)' }}
                            title="Remove from Watchlist"
                          >
                            <Trash2 size={11} />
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
      </div>

      {/* Quick Add Available Assets */}
      {availableToAdd.length > 0 && (
        <div className="panel-card">
          <div className="panel-header">
            <span>QUICK ADD INSTRUMENTS TO WATCHLIST</span>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '6px' }}>
            {availableToAdd.map(item => (
              <button
                key={item.symbol}
                onClick={() => toggleWatchlist(item.symbol)}
                style={{
                  fontSize: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: 'var(--bg-surface)',
                  padding: '3px 8px'
                }}
              >
                <Plus size={11} style={{ color: 'var(--color-green)' }} />
                <strong>{item.symbol}</strong>
                <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>({item.exchange})</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
