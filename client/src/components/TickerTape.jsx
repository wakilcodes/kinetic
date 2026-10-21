import React from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function TickerTape() {
  const { marketQuotes } = useTerminal();
  const navigate = useNavigate();

  // Primary global securities
  const defaultTickers = [
    { symbol: 'S&P 500', price: '7,742.21', change: '+29.40', changePercent: 0.38, up: true },
    { symbol: 'Nasdaq', price: '26,686.44', change: '+261.50', changePercent: 0.99, up: true },
    { symbol: 'FTSE 100', price: '10,747.11', change: '+13.90', changePercent: 0.13, up: true },
    { symbol: 'Dow Jones', price: '52,619.39', change: '+126.30', changePercent: 0.24, up: true },
    { symbol: 'Nikkei 225', price: '64,621.24', change: '+544.10', changePercent: 0.85, up: true },
    { symbol: 'Hang Seng', price: '23,651.87', change: '-214.80', changePercent: -0.90, up: false },
    { symbol: 'DAX', price: '25,619.21', change: '+314.50', changePercent: 1.24, up: true },
    { symbol: 'Crude Oil', price: '97.69', change: '-0.13', changePercent: -0.13, up: false },
    { symbol: 'Gold', price: '4,146.80', change: '+4.10', changePercent: 0.10, up: true },
    { symbol: 'NIFTY 50', price: '25,127.95', change: '+142.30', changePercent: 0.57, up: true },
    { symbol: 'USD/INR', price: '84.06', change: '+0.04', changePercent: 0.05, up: true },
    { symbol: 'EUR/USD', price: '1.12', change: '-0.001', changePercent: -0.11, up: false }
  ];

  return (
    <div style={{
      backgroundColor: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '6px 24px',
      overflowX: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      fontSize: '12px',
      whiteSpace: 'nowrap'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        color: '#666666',
        fontWeight: 800,
        fontSize: '11px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        borderRight: '1px solid var(--border-subtle)',
        paddingRight: '12px'
      }}>
        <span>MARKETS</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
        {defaultTickers.map((item) => (
          <div
            key={item.symbol}
            onClick={() => navigate('/markets')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
              {item.symbol}
            </span>

            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
              {item.price}
            </span>

            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
                color: item.up ? 'var(--color-green)' : 'var(--color-red)'
              }}
            >
              <span>{item.up ? '▲' : '▼'}</span>
              <span>{Math.abs(item.changePercent)}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
