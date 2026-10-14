import React from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { TrendingUp, TrendingDown, Star } from 'lucide-react';

export default function TickerTape() {
  const { marketQuotes, watchlist, toggleWatchlist } = useTerminal();

  // Highlight key benchmark assets
  const prioritySymbols = ['NIFTY50', 'SENSEX', 'USDINR', 'EURUSD', 'GBPUSD', 'BRENT', 'GOLD_MCX', 'SILVER'];
  const tickerItems = marketQuotes.filter(item => prioritySymbols.includes(item.symbol));

  return (
    <div style={{
      backgroundColor: 'var(--bg-surface-alt)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '3px 8px',
      overflowX: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontSize: 'var(--font-size-xs)',
      whiteSpace: 'nowrap'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        color: 'var(--text-muted)',
        fontWeight: 700,
        fontSize: '10px',
        textTransform: 'uppercase',
        borderRight: '1px solid var(--border-subtle)',
        paddingRight: '8px'
      }}>
        <span>TICKER</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {tickerItems.map(item => {
          const isUp = item.change >= 0;
          const isWatch = watchlist.includes(item.symbol);

          return (
            <div
              key={item.symbol}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '2px 4px',
                borderRadius: '2px',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                userSelect: 'none'
              }}
            >
              <button
                onClick={() => toggleWatchlist(item.symbol)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  cursor: 'pointer',
                  color: isWatch ? '#eab308' : 'var(--text-muted)'
                }}
                title={isWatch ? 'Remove from Watchlist' : 'Add to Watchlist'}
              >
                <Star size={10} fill={isWatch ? '#eab308' : 'none'} />
              </button>

              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {item.symbol}
              </span>

              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {item.price.toLocaleString(undefined, {
                  minimumFractionDigits: item.category === 'Forex' ? 4 : 2,
                  maximumFractionDigits: item.category === 'Forex' ? 4 : 2
                })}
              </span>

              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '2px',
                  color: isUp ? 'var(--color-green)' : 'var(--color-red)'
                }}
              >
                {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {isUp ? '+' : ''}{item.changePercent.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
