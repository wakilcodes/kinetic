import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import {
  Star,
  Search,
  ArrowUpDown,
  BarChart2
} from 'lucide-react';

const CATEGORIES = ['ALL', 'Indices', 'Forex', 'Commodities', 'Equities'];

export default function MarketScannerTable({ onSelectSymbol, selectedSymbol, limit }) {
  const { marketQuotes, watchlist, toggleWatchlist } = useTerminal();
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('symbol');
  const [sortDirection, setSortDirection] = useState('asc');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  let filtered = marketQuotes.filter(item => {
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
    }
    return true;
  });

  filtered.sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (typeof aVal === 'string') {
      return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
  });

  if (limit) {
    filtered = filtered.slice(0, limit);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Category Pills & Search Bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        borderBottom: '1px solid var(--border-divider)',
        paddingBottom: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                fontSize: '11px',
                padding: '3px 10px',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: selectedCategory === cat ? '#000000' : 'transparent',
                color: selectedCategory === cat ? '#ffffff' : 'var(--text-muted)',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={12} style={{ position: 'absolute', left: '8px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search security or ticker..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '26px', width: '180px', fontSize: '11px' }}
          />
        </div>
      </div>

      {/* Bloomberg Table */}
      <div style={{
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        overflowX: 'auto',
        backgroundColor: 'var(--bg-surface)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', whiteSpace: 'nowrap' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-surface-alt)', borderBottom: '2px solid #000000', textAlign: 'left' }}>
              <th style={{ width: '30px', padding: '8px 10px', textAlign: 'center' }}>★</th>
              <th onClick={() => handleSort('symbol')} style={{ padding: '8px 10px', cursor: 'pointer', fontWeight: 800 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <span>Symbol</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th style={{ padding: '8px 10px', fontWeight: 700 }}>Name & Exchange</th>
              <th onClick={() => handleSort('price')} style={{ padding: '8px 10px', textAlign: 'right', cursor: 'pointer', fontWeight: 800 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '3px' }}>
                  <span>Price</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th style={{ padding: '8px 10px', textAlign: 'right' }}>Bid</th>
              <th style={{ padding: '8px 10px', textAlign: 'right' }}>Ask</th>
              <th onClick={() => handleSort('change')} style={{ padding: '8px 10px', textAlign: 'right', cursor: 'pointer', fontWeight: 800 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '3px' }}>
                  <span>Change</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th onClick={() => handleSort('changePercent')} style={{ padding: '8px 10px', textAlign: 'right', cursor: 'pointer', fontWeight: 800 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '3px' }}>
                  <span>% Change</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th style={{ padding: '8px 10px', textAlign: 'right' }}>Day High</th>
              <th style={{ padding: '8px 10px', textAlign: 'right' }}>Day Low</th>
              <th style={{ padding: '8px 10px', textAlign: 'center' }}>Mode</th>
              <th style={{ width: '30px', padding: '8px 10px', textAlign: 'center' }}>Chart</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => {
              const isWatch = watchlist.includes(item.symbol);
              const isSelected = selectedSymbol === item.symbol;
              const isUp = item.change >= 0;
              const precision = item.category === 'Forex' ? 4 : 2;

              return (
                <tr
                  key={item.symbol}
                  onClick={() => onSelectSymbol && onSelectSymbol(item.symbol)}
                  style={{
                    borderBottom: '1px solid var(--border-divider)',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? 'var(--bg-surface-alt)' : 'transparent'
                  }}
                >
                  <td style={{ textAlign: 'center', padding: '8px 10px' }} onClick={(e) => { e.stopPropagation(); toggleWatchlist(item.symbol); }}>
                    <Star
                      size={12}
                      fill={isWatch ? '#eab308' : 'none'}
                      color={isWatch ? '#eab308' : 'var(--text-muted)'}
                    />
                  </td>

                  <td style={{ padding: '8px 10px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {item.symbol}
                  </td>

                  <td style={{ padding: '8px 10px', color: 'var(--text-secondary)' }}>
                    <span>{item.name}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: '6px' }}>({item.exchange})</span>
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    {item.price.toLocaleString(undefined, { minimumFractionDigits: precision, maximumFractionDigits: precision })}
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'right', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {item.bid ? item.bid.toFixed(precision) : '--'}
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'right', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {item.ask ? item.ask.toFixed(precision) : '--'}
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'var(--font-mono)', color: isUp ? 'var(--color-green)' : 'var(--color-red)' }}>
                    {isUp ? '+' : ''}{item.change.toFixed(precision)}
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-mono)', color: isUp ? 'var(--color-green)' : 'var(--color-red)' }}>
                    {isUp ? '▲' : '▼'} {Math.abs(item.changePercent).toFixed(2)}%
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'right', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {item.high?.toFixed(precision) || '--'}
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'right', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {item.low?.toFixed(precision) || '--'}
                  </td>

                  <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                    <span style={{
                      fontSize: '9px',
                      padding: '2px 5px',
                      borderRadius: '2px',
                      fontWeight: 700,
                      backgroundColor: item.isDemo ? '#f3e8ff' : '#e6f4ea',
                      color: item.isDemo ? '#7e22ce' : '#055d28'
                    }}>
                      {item.isDemo ? 'VERIFIED' : 'LIVE'}
                    </span>
                  </td>

                  <td style={{ textAlign: 'center', padding: '8px 10px' }}>
                    <BarChart2 size={13} color="#0055aa" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
