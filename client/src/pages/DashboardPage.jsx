import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import BloombergSidebar from '../components/BloombergSidebar.jsx';
import InteractiveChart from '../components/InteractiveChart.jsx';
import EconomicCalendarTable from '../components/EconomicCalendarTable.jsx';
import MarketScannerTable from '../components/MarketScannerTable.jsx';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Calendar,
  Layers
} from 'lucide-react';

export default function DashboardPage() {
  const { marketQuotes, calendarEvents, dataMode } = useTerminal();
  const navigate = useNavigate();

  const [activeSubTab, setActiveSubTab] = useState('Banking');
  const [selectedChartSymbol, setSelectedChartSymbol] = useState('NIFTY50');

  const subLinks = ['Banking', 'Private Markets', 'Investing', 'Corporate Finance', 'Real Estate Markets', 'Wealth'];

  // Stories matching Screenshot 2, 3, 4, 5
  const heroStory = {
    title: 'United CEO Scott Kirby Says US National Wealth Tax Seems Fair',
    kicker: 'POLITICS & TAXATION',
    credit: 'Michael Nagle/Bloomberg',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
    summary: 'Airlines chief executive indicates targeted wealth brackets could assist fiscal consolidation without chilling entrepreneurial capital expenditure in commercial aerospace.'
  };

  const featureCards = [
    {
      id: 'f1',
      title: 'Chicago Seeks to Borrow for Police Settlements, Revive Head Tax',
      credit: 'Christopher Dilts/Bloomberg',
      image: 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?auto=format&fit=crop&w=800&q=80',
      category: 'MUNICIPAL FINANCE'
    },
    {
      id: 'f2',
      title: 'New UBS Investment Bankers See Smaller Pay Gain on Promotion',
      credit: 'Pascal Mora/Bloomberg',
      image: 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=800&q=80',
      category: 'GLOBAL BANKING'
    }
  ];

  const gridStories = [
    {
      id: 'g1',
      title: 'Italy Is Looking Into Whether Russian Agents Helped Fuel Riots',
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'g2',
      title: 'Kremlin Says China Preparing for Possible Putin-Trump-Xi Meeting',
      image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'g3',
      title: 'US Fuel Sellers Warn on Price as Regulator Weighs Pipeline Shift',
      image: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'g4',
      title: 'RBI Monetary Policy: Shaktikanta Das Signals Food Volatility Caution',
      image: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'g5',
      title: 'Quebec Separatist Government to Pick Marceau as Finance Minister',
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'g6',
      title: 'Merz Urges Trump to Invite South Africa to G-20 Summit in Miami',
      image: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=600&q=80'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* 1. Header Category Section Title (Screenshot 3) */}
      <div>
        <h1 className="bloomberg-section-title">Finance</h1>
        <div className="bloomberg-subnav-links">
          {subLinks.map(link => (
            <span
              key={link}
              onClick={() => setActiveSubTab(link)}
              className={`bloomberg-subnav-link ${activeSubTab === link ? 'active' : ''}`}
            >
              {link}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Main Bloomberg Editorial Layout: Left Lead Grid + Right Sidebar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        {/* Left Editorial Stream */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
          {/* Top Two Feature Cards (Screenshot 3) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px',
            borderBottom: '1px solid var(--border-divider)',
            paddingBottom: '28px'
          }}>
            {featureCards.map(card => (
              <div
                key={card.id}
                onClick={() => navigate('/news')}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
                <div style={{ width: '100%', aspectRatio: '16/10', overflow: 'hidden', borderRadius: '2px', backgroundColor: '#e5e5e5' }}>
                  <img
                    src={card.image}
                    alt={card.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1.0)'}
                  />
                </div>
                <div className="bloomberg-photo-credit">{card.credit}</div>
                <h3 className="bloomberg-headline-card">
                  {card.title}
                </h3>
              </div>
            ))}
          </div>

          {/* Hero Story + Secondary Stack (Screenshot 2) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
            gap: '28px',
            borderBottom: '1px solid var(--border-divider)',
            paddingBottom: '28px'
          }}>
            {/* Main Lead */}
            <div
              onClick={() => navigate('/news')}
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              <div style={{ width: '100%', aspectRatio: '16/10', overflow: 'hidden', borderRadius: '2px', backgroundColor: '#e5e5e5' }}>
                <img
                  src={heroStory.image}
                  alt={heroStory.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div className="bloomberg-photo-credit">{heroStory.credit}</div>
              <h2 className="bloomberg-headline-hero">
                {heroStory.title}
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {heroStory.summary}
              </p>
            </div>

            {/* Secondary Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div onClick={() => navigate('/news')} style={{ cursor: 'pointer' }}>
                <div style={{ width: '100%', height: '140px', overflow: 'hidden', borderRadius: '2px', marginBottom: '6px' }}>
                  <img
                    src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
                    alt="Oil Reserves"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <h4 className="bloomberg-headline-card">
                  US to Tap Heating Oil Reserve as Prices Soar Before Election
                </h4>
              </div>

              <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '12px', cursor: 'pointer' }} onClick={() => navigate('/news')}>
                <h4 className="bloomberg-headline-card" style={{ fontSize: '15px' }}>
                  NYC Politician Lander Detained by Israel During Olive Harvest
                </h4>
              </div>

              <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '12px', cursor: 'pointer' }} onClick={() => navigate('/news')}>
                <h4 className="bloomberg-headline-card" style={{ fontSize: '15px' }}>
                  Why French Protests Are So Hard to Contain
                </h4>
              </div>
            </div>
          </div>

          {/* 3. 6-Grid Story Cards (Screenshot 5) */}
          <div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.5px' }}>
              Top Intelligence & Global Headlines
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '20px',
              borderBottom: '1px solid var(--border-divider)',
              paddingBottom: '28px'
            }}>
              {gridStories.map(story => (
                <div
                  key={story.id}
                  onClick={() => navigate('/news')}
                  style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  <div style={{ width: '100%', aspectRatio: '16/10', overflow: 'hidden', borderRadius: '2px' }}>
                    <img
                      src={story.image}
                      alt={story.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <h4 className="bloomberg-headline-card" style={{ fontSize: '14px' }}>
                    {story.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Bloomberg Opinion & Billionaires Sections (Screenshot 4) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px', borderBottom: '1px solid var(--border-divider)', paddingBottom: '28px' }}>
            {/* Opinion */}
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Bloomberg Opinion
              </div>
              <div onClick={() => navigate('/news')} style={{ cursor: 'pointer' }}>
                <div style={{ width: '100%', height: '150px', overflow: 'hidden', borderRadius: '2px', marginBottom: '8px' }}>
                  <img
                    src="https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=600&q=80"
                    alt="Opinion"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <h3 className="bloomberg-headline-card">
                  Fossil Fuels Are Winning the Battle for Easy Money
                </h3>
                <div className="bloomberg-byline" style={{ marginTop: '4px' }}>
                  By David Fickling, Columnist
                </div>
              </div>
            </div>

            {/* Billionaires */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                  Billionaires
                </span>
                <span style={{ fontSize: '11px', color: '#0055aa', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/companies')}>
                  View the Bloomberg Billionaires Index &rarr;
                </span>
              </div>
              <div onClick={() => navigate('/companies')} style={{ cursor: 'pointer' }}>
                <div style={{ width: '100%', height: '150px', overflow: 'hidden', borderRadius: '2px', marginBottom: '8px' }}>
                  <img
                    src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80"
                    alt="Billionaire"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <h3 className="bloomberg-headline-card">
                  Canada's Hockey-Playing Garbage Billionaire Lures Suitors for His Empire
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.35 }}>
                  Patrick Dovigi's skill courting financiers and blue-collar waste haulers alike has suitors lining up to take GFL private.
                </p>
              </div>
            </div>
          </div>

          {/* 5. Live Market Chart Workstation Integration */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
              <span style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-primary)' }}>
                Bloomberg Real-Time Charting & Analytics
              </span>
              <button
                onClick={() => navigate('/markets')}
                style={{ fontSize: '11px', fontWeight: 700, color: '#0055aa', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                Open Full Terminal Scanner &rarr;
              </button>
            </div>
            <div style={{ minHeight: '340px' }}>
              <InteractiveChart symbol={selectedChartSymbol} />
            </div>
          </div>

          {/* 6. Today's Economic Calendar Summary */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
              <span style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-primary)' }}>
                Global Economic Indicators & Releases
              </span>
              <button
                onClick={() => navigate('/calendar')}
                style={{ fontSize: '11px', fontWeight: 700, color: '#0055aa', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                View Full Economic Calendar &rarr;
              </button>
            </div>
            <EconomicCalendarTable limit={5} hideFilters={true} />
          </div>
        </div>

        {/* Right Bloomberg Sidebar Column (Matches Screenshots 2, 3, 4, 5) */}
        <BloombergSidebar />
      </div>
    </div>
  );
}
