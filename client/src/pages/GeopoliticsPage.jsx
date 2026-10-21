import React, { useState } from 'react';
import { MOCK_GEOPOLITICS } from '../services/mockData.js';
import BloombergSidebar from '../components/BloombergSidebar.jsx';
import {
  Globe2,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  TrendingDown,
  TrendingUp,
  Minus,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function GeopoliticsPage() {
  const [events] = useState(MOCK_GEOPOLITICS);
  const [selectedEvent, setSelectedEvent] = useState(MOCK_GEOPOLITICS[0]);
  const [activeRegion, setActiveRegion] = useState('All');
  const navigate = useNavigate();

  const politicsSubLinks = ['US', 'UK', 'Americas', 'Europe', 'Asia', 'Middle East', "Trump's Trade War"];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* 1. Bloomberg Big Section Header (Screenshot 2) */}
      <div>
        <h1 className="bloomberg-section-title">Politics</h1>
        <div className="bloomberg-subnav-links">
          {politicsSubLinks.map(link => (
            <span
              key={link}
              onClick={() => setActiveRegion(link)}
              className={`bloomberg-subnav-link ${activeRegion === link ? 'active' : ''}`}
            >
              {link}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Main Grid: Left Editorial & Dossier + Right Sidebar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Hero Story (Screenshot 2) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
            gap: '24px',
            borderBottom: '1px solid var(--border-divider)',
            paddingBottom: '28px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ width: '100%', aspectRatio: '16/10', overflow: 'hidden', borderRadius: '2px' }}>
                <img
                  src="https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1000&q=80"
                  alt="United CEO Scott Kirby"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div className="bloomberg-photo-credit">Michael Nagle/Bloomberg</div>
              <h2 className="bloomberg-headline-hero">
                United CEO Scott Kirby Says US National Wealth Tax Seems Fair
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Airlines chief executive indicates targeted wealth brackets could assist fiscal consolidation without chilling entrepreneurial capital expenditure in commercial aerospace.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ width: '100%', height: '140px', overflow: 'hidden', borderRadius: '2px', marginBottom: '6px' }}>
                  <img
                    src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
                    alt="Heating Oil"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <h4 className="bloomberg-headline-card">
                  US to Tap Heating Oil Reserve as Prices Soar Before Election
                </h4>
              </div>

              <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '12px' }}>
                <h4 className="bloomberg-headline-card" style={{ fontSize: '15px' }}>
                  NYC Politician Lander Detained by Israel During Olive Harvest
                </h4>
              </div>

              <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '12px' }}>
                <h4 className="bloomberg-headline-card" style={{ fontSize: '15px' }}>
                  Why French Protests Are So Hard to Contain
                </h4>
              </div>
            </div>
          </div>

          {/* 3. Deep-Dive Geopolitical Intelligence Theatres */}
          <div>
            <div style={{ fontSize: '16px', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '16px' }}>
              Strategic Geopolitical Intelligence & Transmission Channels
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px' }}>
              {/* Theatres List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {events.map(ev => {
                  const isSelected = selectedEvent.id === ev.id;
                  return (
                    <div
                      key={ev.id}
                      onClick={() => setSelectedEvent(ev)}
                      style={{
                        padding: '12px',
                        borderRadius: '4px',
                        border: '1px solid',
                        borderColor: isSelected ? '#000000' : 'var(--border-subtle)',
                        backgroundColor: isSelected ? 'var(--bg-surface-alt)' : 'var(--bg-surface)',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontSize: '10px', fontWeight: 800, color: '#0055aa', textTransform: 'uppercase' }}>
                        {ev.region}
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>
                        {ev.title}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                        Confidence: <strong>{ev.confidenceLevel}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected Theatre Dossier */}
              {selectedEvent && (
                <div style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  padding: '20px',
                  backgroundColor: 'var(--bg-surface)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid var(--border-divider)', paddingBottom: '10px' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                        INTELLIGENCE DOSSIER &bull; {selectedEvent.region}
                      </span>
                      <h3 style={{ fontSize: '18px', fontWeight: 900, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {selectedEvent.title}
                      </h3>
                    </div>

                    <button
                      onClick={() => navigate('/impact-intelligence', { state: { text: selectedEvent.title } })}
                      className="btn-pill-black"
                      style={{ fontSize: '11px', padding: '5px 12px' }}
                    >
                      <Sparkles size={11} />
                      <span>Run AI Impact</span>
                    </button>
                  </div>

                  {/* Facts vs Rumors */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                    <div style={{ backgroundColor: 'var(--bg-surface-alt)', padding: '12px', borderRadius: '4px' }}>
                      <div style={{ color: 'var(--color-green)', fontWeight: 800, fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                        <CheckCircle2 size={12} />
                        <span>VERIFIED PRIMARY FACTS</span>
                      </div>
                      <ul style={{ paddingLeft: '16px', fontSize: '11px', lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                        {selectedEvent.verifiedFacts.map((f, i) => <li key={i} style={{ marginBottom: '4px' }}>{f}</li>)}
                      </ul>
                    </div>

                    <div style={{ backgroundColor: 'var(--bg-surface-alt)', padding: '12px', borderRadius: '4px' }}>
                      <div style={{ color: 'var(--color-red)', fontWeight: 800, fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                        <HelpCircle size={12} />
                        <span>UNCONFIRMED SIGNALS</span>
                      </div>
                      <ul style={{ paddingLeft: '16px', fontSize: '11px', lineHeight: 1.45, color: 'var(--text-muted)' }}>
                        {selectedEvent.unconfirmedReports.map((r, i) => <li key={i} style={{ marginBottom: '4px' }}>{r}</li>)}
                      </ul>
                    </div>
                  </div>

                  {/* Scenarios */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    <div style={{ borderTop: '2px solid var(--color-green)', padding: '8px', backgroundColor: 'var(--bg-surface-alt)', fontSize: '11px' }}>
                      <strong style={{ color: 'var(--color-green)' }}>Bullish:</strong> {selectedEvent.scenarios.bullishForIndia}
                    </div>
                    <div style={{ borderTop: '2px solid var(--color-red)', padding: '8px', backgroundColor: 'var(--bg-surface-alt)', fontSize: '11px' }}>
                      <strong style={{ color: 'var(--color-red)' }}>Bearish:</strong> {selectedEvent.scenarios.bearishForIndia}
                    </div>
                    <div style={{ borderTop: '2px solid var(--border-strong)', padding: '8px', backgroundColor: 'var(--bg-surface-alt)', fontSize: '11px' }}>
                      <strong style={{ color: 'var(--text-muted)' }}>Base:</strong> {selectedEvent.scenarios.neutral}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <BloombergSidebar />
      </div>
    </div>
  );
}
