import React, { useState } from 'react';
import MarketScannerTable from '../components/MarketScannerTable.jsx';
import InteractiveChart from '../components/InteractiveChart.jsx';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { useTerminal } from '../context/TerminalContext.jsx';

export default function MarketsPage() {
  const [selectedSymbol, setSelectedSymbol] = useState('XAUUSD');
  const [activeSub, setActiveSub] = useState('Stocks');
  const { dataMode } = useTerminal();

  const subLinks = ['Stocks', 'Futures', 'Rates & Bonds', 'Currencies', 'Commodities', 'Sectors', 'Energy'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Title */}
      <div>
        <h1 className="bloomberg-section-title">Markets</h1>
        <div className="bloomberg-subnav-links">
          {subLinks.map(link => (
            <span
              key={link}
              onClick={() => setActiveSub(link)}
              className={`bloomberg-subnav-link ${activeSub === link ? 'active' : ''}`}
            >
              {link}
            </span>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Chart Terminal */}
          <div style={{ minHeight: '360px', border: '1px solid var(--border-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
            <InteractiveChart symbol={selectedSymbol} />
          </div>

          {/* Scanner Table */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Securities Scanner & Order Depth
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Click row to load symbol into chart
              </span>
            </div>
            <MarketScannerTable
              selectedSymbol={selectedSymbol}
              onSelectSymbol={(sym) => setSelectedSymbol(sym)}
            />
          </div>
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
