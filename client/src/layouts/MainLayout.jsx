import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header.jsx';
import SubNav from '../components/SubNav.jsx';
import TickerTape from '../components/TickerTape.jsx';
import { useTerminal } from '../context/TerminalContext.jsx';
import { ShieldCheck, HardDrive, Wifi, Database } from 'lucide-react';

export default function MainLayout() {
  const { connectionStatus, dataMode, timeZone, lastUpdated } = useTerminal();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <SubNav />
      <TickerTape />

      <main style={{
        flex: 1,
        padding: '8px 10px',
        maxWidth: '1800px',
        width: '100%',
        margin: '0 auto',
        boxSizing: 'border-box'
      }}>
        <Outlet />
      </main>

      {/* Terminal Footer */}
      <footer style={{
        backgroundColor: 'var(--bg-header)',
        color: '#94a3b8',
        borderTop: '1px solid var(--border-strong)',
        padding: '3px 10px',
        fontSize: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '6px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Database size={11} style={{ color: '#38bdf8' }} />
            <span>KineTic Core Engine</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: connectionStatus === 'connected' ? '#22c55e' : '#f59e0b'
            }} />
            <span>Mode: {dataMode === 'LIVE' ? 'REALTIME STREAMING' : 'VERIFIED INSTITUTIONAL DEMO'}</span>
          </div>

          <div>
            <span>Default TZ: <strong style={{ color: '#cbd5e1' }}>{timeZone}</strong></span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span>Forex Factory Inspired High-Density Trader Workflow</span>
          <span>Last Ingest: {new Date(lastUpdated).toLocaleTimeString()}</span>
          <span style={{ color: '#64748b' }}>Globus Intelligence &copy; 2026</span>
        </div>
      </footer>
    </div>
  );
}
