import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useTerminal } from '../context/TerminalContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatInTimezone } from '../utils/dateUtils.js';
import KineTicLogo from './KineTicLogo.jsx';
import MarketTicker from './MarketTicker.jsx';
import {
  Search,
  ChevronDown,
  Tv,
  Plus,
  Radio,
  Clock,
  Moon,
  Sun,
  X,
  ExternalLink,
  LogOut,
  User as UserIcon,
  Settings as SettingsIcon
} from 'lucide-react';

export default function Header() {
  const {
    theme,
    toggleTheme,
    timeZone,
    setTimeZone,
    connectionStatus,
    dataMode,
    marketQuotes
  } = useTerminal();

  const { user, isAuthenticated, openAuthModal, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const [marketsMenuOpen, setMarketsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [edition, setEdition] = useState('Asia Edition');
  const [showEditionMenu, setShowEditionMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const megaMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Keep live time ticking
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close mega menu on route change
  useEffect(() => {
    setMarketsMenuOpen(false);
  }, [location.pathname]);

  // Handle outside click for mega menu
  useEffect(() => {
    function handleClickOutside(event) {
      if (megaMenuRef.current && !megaMenuRef.current.contains(event.target)) {
        setMarketsMenuOpen(false);
      }
    }
    if (marketsMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [marketsMenuOpen]);

  // Top securities list matching Screenshot 1
  const topSecurities = [
    { symbol: 'S&P 500', price: '7,742.21', changePercent: 0.38, up: true },
    { symbol: 'Nasdaq', price: '26,686.44', changePercent: 0.99, up: true },
    { symbol: 'FTSE 100', price: '10,747.11', changePercent: 0.13, up: true },
    { symbol: 'Dow Jones', price: '52,619.39', changePercent: 0.24, up: true },
    { symbol: 'Russell 2000', price: '2,784.07', changePercent: 0.38, up: true },
    { symbol: 'Nikkei 225', price: '64,621.24', changePercent: 0.85, up: true },
    { symbol: 'Hang Seng', price: '23,651.87', changePercent: -0.90, up: false },
    { symbol: 'DAX', price: '25,619.21', changePercent: 1.24, up: true },
    { symbol: 'Crude Oil', price: '97.69', changePercent: -0.13, up: false },
    { symbol: 'Gold', price: '4,146.80', changePercent: 0.10, up: true },
    { symbol: 'EUR/USD', price: '1.12', changePercent: -0.11, up: false },
    { symbol: 'GBP/USD', price: '1.34', changePercent: 0.10, up: true },
    // India benchmarks
    { symbol: 'NIFTY 50', price: '25,127.95', changePercent: 0.57, up: true },
    { symbol: 'USD/INR', price: '84.06', changePercent: 0.05, up: true }
  ];

  return (
    <header style={{
      backgroundColor: 'var(--bg-header)',
      color: 'var(--bg-header-text)',
      position: 'relative',
      zIndex: 100
    }}>
      {/* 1. Top Utility Bar (Screenshot 1 top line) */}
      <div style={{
        borderBottom: '1px solid var(--border-header)',
        padding: '5px 24px',
        fontSize: '11px',
        color: '#999999',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
            <span>KineTic Global & Intelligence Products</span>
            <ChevronDown size={10} />
          </div>
          <span style={{ color: '#444444' }}>|</span>
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('/settings')}>
            KineTic Terminal Demo Request
          </span>
          <span style={{ color: '#444444' }}>|</span>
          <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', color: '#ffb703' }}>
            <span>🖥️ KineTic Anywhere Remote Login</span>
          </div>
          <span style={{ color: '#444444' }}>|</span>
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('/settings')}>
            KineTic Customer Support
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Real-time streaming status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px' }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: connectionStatus === 'connected' ? '#22c55e' : '#f59e0b'
            }} />
            <span style={{ color: '#cccccc' }}>
              {connectionStatus === 'connected' ? 'STREAM: LIVE' : 'STREAM: REALTIME DEMO'}
            </span>
          </div>

          {/* Timezone & Clock */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#cccccc', fontFamily: 'var(--font-mono)' }}>
            <Clock size={11} />
            <span>{formatInTimezone(currentTime, timeZone, 'time')}</span>
            <span style={{ fontSize: '10px', color: '#888888' }}>
              ({timeZone === 'Asia/Kolkata' ? 'IST' : timeZone})
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Logo & Actions Bar */}
      <div style={{
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <NavLink
            to="/"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center'
            }}
            title="KineTic Financial Terminal"
          >
            <KineTicLogo height={32} variant="white" />
          </NavLink>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', position: 'relative' }}>
          {isAuthenticated && user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#1f2937',
                  color: '#ffffff',
                  border: '1px solid #374151',
                  borderRadius: '20px',
                  padding: '4px 12px 4px 6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 700
                }}
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    backgroundColor: '#0055aa',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 800
                  }}>
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <span>{user.name}</span>
                <ChevronDown size={12} />
              </button>

              {userMenuOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 6px)',
                  backgroundColor: '#ffffff',
                  color: '#111827',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.18)',
                  minWidth: '210px',
                  zIndex: 9999,
                  overflow: 'hidden'
                }}>
                  <div style={{ padding: '10px 12px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#f8fafc' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800 }}>{user.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{user.email}</div>
                  </div>
                  <div
                    onClick={() => { setUserMenuOpen(false); navigate('/settings'); }}
                    style={{ padding: '9px 12px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <SettingsIcon size={13} />
                    <span>Account & Settings</span>
                  </div>
                  <div
                    onClick={async () => {
                      setUserMenuOpen(false);
                      await logout();
                    }}
                    style={{
                      padding: '9px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#dc2626',
                      borderTop: '1px solid #e5e7eb',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <LogOut size={13} />
                    <span>Sign Out</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <span
                onClick={() => openAuthModal('login')}
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                Sign In
              </span>

              <button
                className="btn-subscribe"
                onClick={() => openAuthModal('signup')}
              >
                Sign Up
              </button>
            </>
          )}

          <button
            onClick={() => setSearchOpen(!searchOpen)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Search KineTic"
          >
            <Search size={18} />
          </button>
        </div>
      </div>

      {/* Live Market Indices Ticker (LiveMint inspired) */}
      <MarketTicker />

      {/* 3. Primary Terminal Navigation Bar */}
      <nav style={{
        borderTop: '1px solid var(--border-header)',
        borderBottom: '1px solid var(--border-header)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '13px',
        overflowX: 'auto',
        whiteSpace: 'nowrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {/* Live TV */}
          <NavLink
            to="/news"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 12px',
              color: '#ffffff',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            <span className="live-dot" />
            <span>Live TV</span>
          </NavLink>

          {/* Markets with Mega Menu Trigger */}
          <div
            style={{ position: 'relative' }}
            ref={megaMenuRef}
          >
            <button
              onClick={() => setMarketsMenuOpen(!marketsMenuOpen)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                fontWeight: 700,
                padding: '10px 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
                borderBottom: marketsMenuOpen || location.pathname === '/markets' ? '2px solid #ffffff' : '2px solid transparent'
              }}
            >
              <span>Markets</span>
              <ChevronDown size={12} style={{ transform: marketsMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
            </button>

            {/* MEGA MENU DROPDOWN (Matches Screenshot 1 Exactly!) */}
            {marketsMenuOpen && (
              <div style={{
                position: 'fixed',
                left: 0,
                right: 0,
                top: '90px',
                backgroundColor: 'var(--bg-mega-menu)',
                color: '#ffffff',
                borderBottom: '1px solid #333333',
                boxShadow: 'var(--shadow-mega)',
                padding: '24px 32px 30px 32px',
                zIndex: 9999,
                display: 'grid',
                gridTemplateColumns: '160px 160px 1fr 240px',
                gap: '32px',
                alignItems: 'start'
              }}>
                {/* Column 1: News */}
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#888888', marginBottom: '12px' }}>
                    News
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                    <span onClick={() => { navigate('/news'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Deals</span>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Fixed Income</span>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>ETFs</span>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>FX</span>
                    <span onClick={() => { navigate('/calendar'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#38bdf8', fontWeight: 600 }}>Economic Calendar</span>
                    <span onClick={() => { navigate('/companies'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Private Markets</span>
                  </div>
                </div>

                {/* Column 2: Data */}
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#888888', marginBottom: '12px' }}>
                    Data
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Stocks</span>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Futures</span>
                    <span onClick={() => { navigate('/india-economy'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Rates & Bonds</span>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Currencies</span>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Commodities</span>
                    <span onClick={() => { navigate('/companies'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Sectors</span>
                    <span onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }} style={{ cursor: 'pointer', color: '#e5e5e5' }}>Energy</span>
                  </div>
                </div>

                {/* Column 3: Top Securities Cards Grid (Screenshot 1) */}
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#888888', marginBottom: '12px' }}>
                    Top Securities
                  </div>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                    gap: '10px'
                  }}>
                    {topSecurities.map((sec) => (
                      <div
                        key={sec.symbol}
                        onClick={() => { navigate('/markets'); setMarketsMenuOpen(false); }}
                        style={{
                          backgroundColor: '#1f1f1f',
                          borderRadius: '4px',
                          padding: '8px 10px',
                          cursor: 'pointer',
                          transition: 'background-color 0.15s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#292929'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1f1f1f'}
                      >
                        <div style={{ fontSize: '11px', color: '#cccccc', fontWeight: 600 }}>{sec.symbol}</div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff', margin: '2px 0', fontFamily: 'var(--font-mono)' }}>
                          {sec.price}
                        </div>
                        <div style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: sec.up ? '#22c55e' : '#ef4444',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px'
                        }}>
                          <span>{sec.up ? '▲' : '▼'}</span>
                          <span>{Math.abs(sec.changePercent)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Column 4: Track Watchlist Promo (Screenshot 1) */}
                <div style={{
                  borderLeft: '1px solid #292929',
                  paddingLeft: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  height: '100%'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff', lineHeight: 1.4, marginBottom: '14px' }}>
                    Track your portfolio from anywhere with a KineTic Watchlist
                  </div>
                  <button
                    onClick={() => { navigate('/watchlist'); setMarketsMenuOpen(false); }}
                    style={{
                      backgroundColor: '#ffffff',
                      color: '#000000',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '8px 14px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      width: 'fit-content'
                    }}
                  >
                    <Plus size={14} />
                    <span>Create Watchlist</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary Navigation Links */}
          <NavLink
            to="/"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Finance
          </NavLink>

          <NavLink
            to="/calendar"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Economics
          </NavLink>

          <NavLink
            to="/companies"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Industries
          </NavLink>

          <NavLink
            to="/impact-intelligence"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Tech & AI
          </NavLink>

          <NavLink
            to="/geopolitics"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Politics
          </NavLink>

          <NavLink
            to="/india-economy"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Businessweek
          </NavLink>

          <NavLink
            to="/news"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Opinion
          </NavLink>

          <NavLink
            to="/watchlist"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Watchlist
          </NavLink>

          <NavLink
            to="/alerts"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Alerts
          </NavLink>

          <NavLink
            to="/settings"
            style={({ isActive }) => ({
              padding: '10px 12px',
              color: isActive ? '#ffffff' : '#cccccc',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: isActive ? '2px solid #ffffff' : '2px solid transparent'
            })}
          >
            Settings
          </NavLink>
        </div>

        {/* Edition Selector on Right */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowEditionMenu(!showEditionMenu)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '8px 0'
            }}
          >
            <span>{edition}</span>
            <ChevronDown size={11} />
          </button>

          {showEditionMenu && (
            <div style={{
              position: 'absolute',
              right: 0,
              top: '100%',
              backgroundColor: '#1f1f1f',
              border: '1px solid #333333',
              borderRadius: '4px',
              minWidth: '150px',
              zIndex: 1000,
              boxShadow: 'var(--shadow-mega)'
            }}>
              {['Asia Edition', 'US Edition', 'Europe Edition', 'Middle East', 'India Edition'].map(ed => (
                <div
                  key={ed}
                  onClick={() => {
                    setEdition(ed);
                    setShowEditionMenu(false);
                    if (ed === 'India Edition') setTimeZone('Asia/Kolkata');
                    if (ed === 'US Edition') setTimeZone('America/New_York');
                    if (ed === 'Europe Edition') setTimeZone('Europe/London');
                  }}
                  style={{
                    padding: '8px 12px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    color: edition === ed ? '#38bdf8' : '#ffffff',
                    fontWeight: edition === ed ? 700 : 400
                  }}
                >
                  {ed}
                </div>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Global Search Bar (Toggleable) */}
      {searchOpen && (
        <div style={{
          backgroundColor: '#111111',
          borderBottom: '1px solid #333333',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <Search size={16} color="#888888" />
          <input
            type="text"
            placeholder="Search KineTic news, markets, companies, tickers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                navigate(`/news?q=${encodeURIComponent(searchQuery)}`);
                setSearchOpen(false);
              }
            }}
            autoFocus
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              color: '#ffffff',
              fontSize: '14px',
              outline: 'none'
            }}
          />
          <button
            onClick={() => setSearchOpen(false)}
            style={{ background: 'transparent', border: 'none', color: '#888888', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </header>
  );
}
