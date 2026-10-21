import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import Header from '../components/Header.jsx';
import TickerTape from '../components/TickerTape.jsx';
import { useTerminal } from '../context/TerminalContext.jsx';
import { Globe, ShieldCheck, ArrowUp } from 'lucide-react';

export default function MainLayout() {
  const { timeZone } = useTerminal();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--bg-app)' }}>
      {/* Bloomberg Black Header & Navigation */}
      <Header />

      {/* Live Market Ribbon */}
      <TickerTape />

      {/* Main Page Content */}
      <main style={{
        flex: 1,
        maxWidth: '1360px',
        width: '100%',
        margin: '0 auto',
        padding: '24px 20px 48px 20px',
        boxSizing: 'border-box'
      }}>
        <Outlet />
      </main>

      {/* Bloomberg Signature Footer */}
      <footer style={{
        backgroundColor: '#000000',
        color: '#999999',
        borderTop: '1px solid #222222',
        padding: '36px 24px 24px 24px',
        fontSize: '12px'
      }}>
        <div style={{
          maxWidth: '1360px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}>
          {/* Top Footer Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            borderBottom: '1px solid #222222',
            paddingBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: '24px',
                fontWeight: 900,
                color: '#ffffff',
                letterSpacing: '-1px'
              }}>
                Bloomberg
              </span>
              <span style={{ color: '#666666', fontSize: '11px' }}>
                KineTic Real-Time Financial Intelligence Engine &copy; 2026
              </span>
            </div>

            <button
              onClick={scrollToTop}
              style={{
                background: 'transparent',
                border: '1px solid #333333',
                color: '#ffffff',
                padding: '6px 12px',
                borderRadius: '4px',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Back to Top</span>
              <ArrowUp size={12} />
            </button>
          </div>

          {/* Footer Links Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '20px',
            color: '#cccccc',
            fontSize: '12px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '11px', textTransform: 'uppercase' }}>News</span>
              <NavLink to="/markets" style={{ color: '#999999', textDecoration: 'none' }}>Markets & Forex</NavLink>
              <NavLink to="/geopolitics" style={{ color: '#999999', textDecoration: 'none' }}>Politics & Trade</NavLink>
              <NavLink to="/calendar" style={{ color: '#999999', textDecoration: 'none' }}>Economic Calendar</NavLink>
              <NavLink to="/companies" style={{ color: '#999999', textDecoration: 'none' }}>Earnings & Filings</NavLink>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '11px', textTransform: 'uppercase' }}>Data & Tools</span>
              <NavLink to="/markets" style={{ color: '#999999', textDecoration: 'none' }}>Bloomberg Scanner</NavLink>
              <NavLink to="/watchlist" style={{ color: '#999999', textDecoration: 'none' }}>Bloomberg Watchlist</NavLink>
              <NavLink to="/impact-intelligence" style={{ color: '#999999', textDecoration: 'none' }}>AI Impact Intelligence</NavLink>
              <NavLink to="/alerts" style={{ color: '#999999', textDecoration: 'none' }}>Terminal Alerts</NavLink>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '11px', textTransform: 'uppercase' }}>Products</span>
              <span style={{ color: '#999999' }}>Bloomberg Terminal</span>
              <span style={{ color: '#999999' }}>Bloomberg Anywhere</span>
              <span style={{ color: '#999999' }}>Bloomberg Tradebook</span>
              <span style={{ color: '#999999' }}>Bloomberg Live TV</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '11px', textTransform: 'uppercase' }}>Legal & Compliance</span>
              <span style={{ color: '#666666', fontSize: '11px' }}>Terms of Service &bull; Privacy Policy</span>
              <span style={{ color: '#666666', fontSize: '11px' }}>Trademarks &bull; Careers</span>
              <span style={{ color: '#666666', fontSize: '11px' }}>Made in New York & Mumbai</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
