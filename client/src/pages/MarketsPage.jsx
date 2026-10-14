import React, { useState } from 'react';
import MarketScannerTable from '../components/MarketScannerTable.jsx';
import InteractiveChart from '../components/InteractiveChart.jsx';
import { TrendingUp, BarChart2, Globe, ShieldCheck } from 'lucide-react';
import { useTerminal } from '../context/TerminalContext.jsx';

export default function MarketsPage() {
  const [selectedSymbol, setSelectedSymbol] = useState('NIFTY50');
  const { dataMode } = useTerminal();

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
          <TrendingUp size={16} style={{ color: 'var(--color-green)' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              MARKET SCANNER & WORKSTATION
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Multi-Asset Scanner: Indian Equities, Global Currencies, Commodities & Sovereign Yields
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
          <span className={`badge ${dataMode === 'LIVE' ? 'badge-realtime' : 'badge-demo'}`}>
            {dataMode === 'LIVE' ? 'LIVE DATA STREAM' : 'DEMO MODE (VERIFIED SAMPLE)'}
          </span>
        </div>
      </div>

      {/* Top Chart Section */}
      <div style={{ minHeight: '340px' }}>
        <InteractiveChart symbol={selectedSymbol} />
      </div>

      {/* Full Scanner Table */}
      <div className="panel-card">
        <div className="panel-header">
          <span>INSTRUMENT SCANNER & BID/ASK DEPTH</span>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            Click any row to load into charting terminal
          </span>
        </div>
        <div className="panel-content" style={{ padding: '6px' }}>
          <MarketScannerTable
            selectedSymbol={selectedSymbol}
            onSelectSymbol={(sym) => setSelectedSymbol(sym)}
          />
        </div>
      </div>
    </div>
  );
}
