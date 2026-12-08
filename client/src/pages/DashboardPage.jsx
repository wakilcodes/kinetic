import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import InteractiveChart from '../components/InteractiveChart.jsx';
import EconomicCalendarTable from '../components/EconomicCalendarTable.jsx';
import { useNavigate } from 'react-router-dom';

const FALLBACK_LOGO = 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/BSE_logo.svg/330px-BSE_logo.svg.png';

function isLogoImg(item) {
  if (item?.imageType === 'logo') return true;
  const src = (item?.imageUrl || item?.image || '').toLowerCase();
  return src.includes('.svg') || src.includes('s2/favicons') || src.includes('bse_logo');
}

function StoryImage({ item, height, aspectRatio = '16/10' }) {
  const src = item?.imageUrl || item?.image || FALLBACK_LOGO;
  const isLogo = isLogoImg(item);

  return (
    <div style={{
      width: '100%',
      height: height || 'auto',
      aspectRatio: height ? 'auto' : aspectRatio,
      overflow: 'hidden',
      borderRadius: '2px',
      backgroundColor: isLogo ? '#f8fafc' : '#e5e5e5',
      border: isLogo ? '1px solid var(--border-subtle)' : 'none',
      padding: isLogo ? '18px' : '0',
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <img
        src={src}
        alt={item?.title || 'Financial News'}
        loading="lazy"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = FALLBACK_LOGO;
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: isLogo ? 'contain' : 'cover',
          objectPosition: 'center top',
          transition: 'transform 0.3s ease'
        }}
      />
    </div>
  );
}

export default function DashboardPage() {
  const { newsFeed } = useTerminal();
  const navigate = useNavigate();

  const [activeSubTab, setActiveSubTab] = useState('All Stories');
  const [selectedChartSymbol] = useState('XAUUSD');

  const subLinks = ['All Stories', 'Banking', 'Company Earnings', 'Markets', 'Politics', 'Commodities'];

  // Filter live newsFeed by sub-tab if selected
  const matchingNews = newsFeed.filter(n => {
    if (activeSubTab === 'All Stories') return true;
    const needle = activeSubTab.toLowerCase();
    const hay = `${n.category || ''} ${n.title || ''} ${n.summary || ''}`.toLowerCase();
    if (needle === 'banking') return hay.includes('bank') || hay.includes('rbi') || hay.includes('fed');
    if (needle === 'politics') return hay.includes('geopolitic') || hay.includes('government') || hay.includes('policy') || hay.includes('tariff');
    if (needle === 'markets') return hay.includes('stock') || hay.includes('market') || hay.includes('nifty') || hay.includes('sensex');
    return hay.includes(needle);
  });

  const feedPool = matchingNews.length >= 6 ? matchingNews : newsFeed;

  const featureCards = feedPool.slice(0, 2);
  const heroStory = feedPool[2] || feedPool[0];
  const secondaryHighlight = feedPool[3] || feedPool[1];
  const secondaryTextList = feedPool.slice(4, 6);
  const gridStories = feedPool.slice(6, 12).length >= 3 ? feedPool.slice(6, 12) : feedPool.slice(0, 6);

  const openStory = (story) => {
    if (story?.url && story.url.startsWith('http') && story.url !== '#') {
      window.open(story.url, '_blank', 'noopener,noreferrer');
    } else {
      navigate('/news');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* 1. Header Category Section Title */}
      <div>
        <h1 className="terminal-section-title">Top Stories &amp; Markets</h1>
        <div className="terminal-subnav-links">
          {subLinks.map(link => (
            <span
              key={link}
              onClick={() => setActiveSubTab(link)}
              className={`terminal-subnav-link ${activeSubTab === link ? 'active' : ''}`}
            >
              {link}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Main Terminal Editorial Layout: Left Lead Grid + Right Sidebar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        {/* Left Editorial Stream */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
          {/* Top Two Feature Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '24px',
            borderBottom: '1px solid var(--border-divider)',
            paddingBottom: '28px'
          }}>
            {featureCards.map(card => (
              <div
                key={card.id}
                onClick={() => openStory(card)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
                <StoryImage item={card} />
                <div className="terminal-photo-credit">
                  {card.imageCredit || card.publisher} &bull; {card.category}
                </div>
                <h3 className="terminal-headline-card">
                  {card.title}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                  {card.summary?.slice(0, 140)}{card.summary?.length > 140 ? '...' : ''}
                </p>
              </div>
            ))}
          </div>

          {/* Hero Story + Secondary Stack */}
          {heroStory && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
              gap: '28px',
              borderBottom: '1px solid var(--border-divider)',
              paddingBottom: '28px'
            }}>
              {/* Main Lead */}
              <div
                onClick={() => openStory(heroStory)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
                <StoryImage item={heroStory} />
                <div className="terminal-photo-credit">
                  {heroStory.imageCredit || heroStory.publisher}
                </div>
                <h2 className="terminal-headline-hero">
                  {heroStory.title}
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {heroStory.summary}
                </p>
              </div>

              {/* Secondary Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {secondaryHighlight && (
                  <div onClick={() => openStory(secondaryHighlight)} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <StoryImage item={secondaryHighlight} height="150px" />
                    <div className="terminal-photo-credit">
                      {secondaryHighlight.imageCredit || secondaryHighlight.publisher}
                    </div>
                    <h4 className="terminal-headline-card">
                      {secondaryHighlight.title}
                    </h4>
                  </div>
                )}

                {secondaryTextList.map(item => (
                  <div
                    key={item.id}
                    style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '12px', cursor: 'pointer' }}
                    onClick={() => openStory(item)}
                  >
                    <div style={{ fontSize: '10px', fontWeight: 700, color: '#0055aa', marginBottom: '3px', textTransform: 'uppercase' }}>
                      {item.publisher}
                    </div>
                    <h4 className="terminal-headline-card" style={{ fontSize: '15px' }}>
                      {item.title}
                    </h4>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. 6-Grid Story Cards */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Top Intelligence &amp; Global Headlines
              </span>
              <button
                onClick={() => navigate('/news')}
                style={{ fontSize: '11px', fontWeight: 700, color: '#0055aa', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                All Financial Wire Stories &rarr;
              </button>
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
                  onClick={() => openStory(story)}
                  style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  <StoryImage item={story} />
                  <div className="terminal-photo-credit">
                    {story.imageCredit || story.publisher}
                  </div>
                  <h4 className="terminal-headline-card" style={{ fontSize: '14px' }}>
                    {story.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Corporate Focus & Sovereign Policy Highlights */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px', borderBottom: '1px solid var(--border-divider)', paddingBottom: '28px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Central Bank &amp; Sovereign Policy
              </div>
              <div onClick={() => navigate('/india-economy')} style={{ cursor: 'pointer' }}>
                <StoryImage
                  item={{
                    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Shaktikanta_Das%2C_IAS_%28cropped%29.jpg/330px-Shaktikanta_Das%2C_IAS_%28cropped%29.jpg',
                    imageType: 'photo',
                    title: 'Reserve Bank Policy Stance'
                  }}
                  height="160px"
                />
                <div className="terminal-photo-credit" style={{ marginTop: '6px' }}>Reserve Bank of India / Wikimedia Commons</div>
                <h3 className="terminal-headline-card" style={{ marginTop: '4px' }}>
                  RBI MPC Balances Growth Momentum Against Food Inflation Dynamics
                </h3>
                <div className="terminal-byline" style={{ marginTop: '4px' }}>
                  KineTic Sovereign Macro Desk
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                  Industrial &amp; Corporate Filings
                </span>
                <span style={{ fontSize: '11px', color: '#0055aa', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/companies')}>
                  Corporate Intelligence &rarr;
                </span>
              </div>
              <div onClick={() => navigate('/companies')} style={{ cursor: 'pointer' }}>
                <StoryImage
                  item={{
                    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Tata_Steel_at_Night.jpg/500px-Tata_Steel_at_Night.jpg',
                    imageType: 'photo',
                    title: 'Tata Steel Facility'
                  }}
                  height="160px"
                />
                <div className="terminal-photo-credit" style={{ marginTop: '6px' }}>Tata Steel Works / Wikimedia Commons</div>
                <h3 className="terminal-headline-card" style={{ marginTop: '4px' }}>
                  Indian Industrials Scale Capex Across Steel, Auto EV &amp; Telecom 5G Networks
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.35 }}>
                  Quarterly disclosures highlight capacity expansion at Tata Steel Kalinganagar alongside Reliance Jio ARPU gains.
                </p>
              </div>
            </div>
          </div>

          {/* 5. Live Market Chart Workstation Integration */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
              <span style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-primary)' }}>
                KineTic Real-Time Charting &amp; Analytics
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

          {/* 6. Upcoming Economic Calendar Summary */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
              <span style={{ fontSize: '15px', fontWeight: 900, color: 'var(--text-primary)' }}>
                Upcoming Economic Indicators &amp; Releases
              </span>
              <button
                onClick={() => navigate('/calendar')}
                style={{ fontSize: '11px', fontWeight: 700, color: '#0055aa', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                View Full Economic Calendar &rarr;
              </button>
            </div>
            <EconomicCalendarTable limit={6} hideFilters={true} />
          </div>
        </div>

        {/* Right Intelligence Sidebar Column */}
        <IntelligenceSidebar />
      </div>
    </div>
  );
}
