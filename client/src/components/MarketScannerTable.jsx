import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone } from '../utils/dateUtils.js';
import {
  Star,
  Search,
  ArrowUpDown,
  TrendingUp,
  TrendingDown,
  BarChart2,
  Bell,
  Sparkles
} from 'lucide-react';

const CATEGORIES = ['ALL', 'Indices', 'Forex', 'Commodities', 'Equities'];

export default function MarketScannerTable({ onSelectSymbol, selectedSymbol, limit }) {
  const { marketQuotes, watchlist, toggleWatchlist, timeZone, addAlert } = useTerminal();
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
      const matchSym = item.symbol.toLowerCase().includes(q);
      const matchName = item.name.toLowerCase().includes(q);
      if (!matchSym && !matchName) return false;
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {/* Category Tabs & Search Bar */}
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '5px 8px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '6px',
        fontSize: 'var(--font-size-xs)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                fontSize: '11px',
                padding: '2px 7px',
                backgroundColor: selectedCategory === cat ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: selectedCategory === cat ? '#ffffff' : 'var(--text-secondary)',
                borderColor: selectedCategory === cat ? 'var(--accent-primary)' : 'var(--border-subtle)',
                fontWeight: selectedCategory === cat ? 700 : 400
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={11} style={{ position: 'absolute', left: '6px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search instrument..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              paddingLeft: '20px',
              width: '160px',
              fontSize: '11px'
            }}
          />
        </div>
      </div>

      {/* Dense Scanner Table */}
      <div className="dense-table-wrapper">
        <table className="dense-table">
          <thead>
            <tr>
              <th style={{ width: '28px', textAlign: 'center' }}>★</th>
              <th onClick={() => handleSort('symbol')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <span>Symbol</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th>Name & Exchange</th>
              <th className="number" onClick={() => handleSort('price')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '2px' }}>
                  <span>Price</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th className="number">Bid</th>
              <th className="number">Ask</th>
              <th className="number" onClick={() => handleSort('change')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '2px' }}>
                  <span>Chg</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th className="number" onClick={() => handleSort('changePercent')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '2px' }}>
                  <span>% Chg</span>
                  <ArrowUpDown size={10} />
                </div>
              </th>
              <th className="number">High</th>
              <th className="number">Low</th>
              <th className="number">Prev Close</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ width: '40px', textAlign: 'center' }}>Action</th>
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
                  className={isSelected ? 'selected' : ''}
                  onClick={() => onSelectSymbol && onSelectSymbol(item.symbol)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Watchlist Star */}
                  <td style={{ textAlign: 'center' }} onClick={(e) => { e.stopPropagation(); toggleWatchlist(item.symbol); }}>
                    <Star
                      size={11}
                      fill={isWatch ? '#eab308' : 'none'}
                      color={isWatch ? '#eab308' : 'var(--text-muted)'}
                      style={{ cursor: 'pointer' }}
                    />
                  </td>

                  {/* Symbol */}
                  <td>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {item.symbol}
                    </span>
                  </td>

                  {/* Name & Exchange */}
                  <td>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {item.name}
                    </span>
                    <span style={{
                      fontSize: '9px',
                      marginLeft: '5px',
                      color: 'var(--text-muted)',
                      backgroundColor: 'var(--bg-table-header)',
                      padding: '1px 3px',
                      borderRadius: '2px'
                    }}>
                      {item.exchange}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="number" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {item.price.toLocaleString(undefined, { minimumFractionDigits: precision, maximumFractionDigits: precision })}
                  </td>

                  {/* Bid */}
                  <td className="number" style={{ color: 'var(--text-muted)' }}>
                    {item.bid ? item.bid.toFixed(precision) : '--'}
                  </td>

                  {/* Ask */}
                  <td className="number" style={{ color: 'var(--text-muted)' }}>
                    {item.ask ? item.ask.toFixed(precision) : '--'}
                  </td>

                  {/* Change */}
                  <td className="number" style={{ color: isUp ? 'var(--color-green)' : 'var(--color-red)' }}>
                    {isUp ? '+' : ''}{item.change.toFixed(precision)}
                  </td>

                  {/* % Change */}
                  <td className="number" style={{
                    color: isUp ? 'var(--color-green)' : 'var(--color-red)',
                    fontWeight: 700
                  }}>
                    {isUp ? '+' : ''}{item.changePercent.toFixed(2)}%
                  </td>

                  {/* High */}
                  <td className="number" style={{ color: 'var(--text-muted)' }}>
                    {item.high?.toFixed(precision) || '--'}
                  </td>

                  {/* Low */}
                  <td className="number" style={{ color: 'var(--text-muted)' }}>
                    {item.low?.toFixed(precision) || '--'}
                  </td>

                  {/* Prev Close */}
                  <td className="number" style={{ color: 'var(--text-muted)' }}>
                    {item.prevClose?.toFixed(precision) || '--'}
                  </td>

                  {/* Status Badge */}
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge ${item.isDemo ? 'badge-demo' : item.isDelayed ? 'badge-delayed' : 'badge-realtime'}`}>
                      {item.isDemo ? 'DEMO' : item.isDelayed ? 'DELAYED' : 'REALTIME'}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onSelectSymbol && onSelectSymbol(item.symbol)}
                      style={{ border: 'none', background: 'transparent', padding: '1px', cursor: 'pointer' }}
                      title="Load Chart"
                    >
                      <BarChart2 size={12} color="var(--accent-primary)" />
                    </button>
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
