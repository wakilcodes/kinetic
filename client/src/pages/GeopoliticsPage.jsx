import React, { useState } from 'react';
import { MOCK_GEOPOLITICS } from '../services/mockData.js';
import {
  Globe2,
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Minus,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function GeopoliticsPage() {
  const [events, setEvents] = useState(MOCK_GEOPOLITICS);
  const [selectedEvent, setSelectedEvent] = useState(MOCK_GEOPOLITICS[0]);
  const navigate = useNavigate();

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
          <Globe2 size={16} style={{ color: '#0284c7' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              GEOPOLITICAL INTELLIGENCE & TRANSMISSION CHANNELS
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Tracking global conflicts, maritime bottlenecks, energy security, and transmission into India's macro balance
            </p>
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '8px',
        alignItems: 'start'
      }}>
        {/* Left List of Geopolitical Situations */}
        <div className="panel-card">
          <div className="panel-header">
            <span>ACTIVE GEOPOLITICAL THEATRES</span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{events.length} Active Dossiers</span>
          </div>
          <div className="panel-content" style={{ padding: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {events.map(ev => {
              const isSelected = selectedEvent.id === ev.id;
              return (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  style={{
                    padding: '8px',
                    borderRadius: '2px',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    backgroundColor: isSelected ? 'var(--bg-table-selected)' : 'var(--bg-surface)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                      {ev.region}
                    </span>
                    <span className="badge badge-impact-high">
                      {ev.severity.toUpperCase()}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', margin: '2px 0' }}>
                    {ev.title}
                  </h3>

                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Confidence: <strong>{ev.confidenceLevel}</strong> &bull; Primary: {ev.primaryCountries.join(', ')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Dossier Detail View */}
        {selectedEvent && (
          <div className="panel-card" style={{ gridColumn: 'span 2' }}>
            <div className="panel-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldAlert size={14} style={{ color: 'var(--impact-high)' }} />
                <span>INTELLIGENCE DOSSIER: {selectedEvent.title}</span>
              </div>

              <button
                onClick={() => navigate('/impact-intelligence', { state: { text: `${selectedEvent.title}. ${selectedEvent.verifiedFacts.join(' ')}` } })}
                style={{
                  fontSize: '11px',
                  backgroundColor: 'var(--accent-primary)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '2px 8px'
                }}
              >
                <Sparkles size={11} /> AI Impact Breakdown
              </button>
            </div>

            <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '10px' }}>
              {/* Region and Verification Status */}
              <div style={{
                display: 'flex',
                gap: '12px',
                fontSize: '11px',
                borderBottom: '1px solid var(--border-divider)',
                paddingBottom: '8px'
              }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Region: </span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedEvent.region}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Key Stakeholders: </span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedEvent.primaryCountries.join(', ')}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Confidence Score: </span>
                  <strong style={{ color: 'var(--color-green)' }}>{selectedEvent.confidenceLevel}</strong>
                </div>
              </div>

              {/* Verified Facts vs Unconfirmed Reports */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '8px'
              }}>
                {/* Verified Facts */}
                <div style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '2px',
                  padding: '8px'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: 'var(--color-green)',
                    fontWeight: 700,
                    fontSize: '11px',
                    marginBottom: '6px'
                  }}>
                    <CheckCircle2 size={12} />
                    <span>VERIFIED PRIMARY FACTS</span>
                  </div>
                  <ul style={{ paddingLeft: '16px', margin: 0, fontSize: '11px', lineHeight: 1.4, color: 'var(--text-secondary)' }}>
                    {selectedEvent.verifiedFacts.map((fact, idx) => (
                      <li key={idx} style={{ marginBottom: '4px' }}>{fact}</li>
                    ))}
                  </ul>
                </div>

                {/* Unconfirmed Reports */}
                <div style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '2px',
                  padding: '8px'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: 'var(--color-amber)',
                    fontWeight: 700,
                    fontSize: '11px',
                    marginBottom: '6px'
                  }}>
                    <HelpCircle size={12} />
                    <span>UNCONFIRMED / RUMOR WIRE</span>
                  </div>
                  <ul style={{ paddingLeft: '16px', margin: 0, fontSize: '11px', lineHeight: 1.4, color: 'var(--text-muted)' }}>
                    {selectedEvent.unconfirmedReports.map((report, idx) => (
                      <li key={idx} style={{ marginBottom: '4px' }}>{report}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Transmission Channels to Indian Economy */}
              <div style={{
                backgroundColor: 'rgba(234, 88, 12, 0.05)',
                border: '1px solid rgba(234, 88, 12, 0.3)',
                borderRadius: '2px',
                padding: '8px'
              }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#c2410c', marginBottom: '4px' }}>
                  TRANSMISSION CHANNELS TO THE INDIAN ECONOMY
                </div>
                <ul style={{ paddingLeft: '16px', margin: 0, fontSize: '11px', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                  {selectedEvent.transmissionToIndia.map((ch, idx) => (
                    <li key={idx} style={{ marginBottom: '3px' }}>{ch}</li>
                  ))}
                </ul>
              </div>

              {/* Scenarios: Bullish, Bearish, Neutral */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  SCENARIO CONTINGENCY MATRIX
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '6px' }}>
                  <div style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderTop: '2px solid var(--color-green)',
                    padding: '6px',
                    fontSize: '11px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--color-green)', fontWeight: 700, marginBottom: '2px' }}>
                      <TrendingUp size={11} /> Bullish Scenario
                    </div>
                    <div style={{ color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                      {selectedEvent.scenarios.bullishForIndia}
                    </div>
                  </div>

                  <div style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderTop: '2px solid var(--color-red)',
                    padding: '6px',
                    fontSize: '11px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--color-red)', fontWeight: 700, marginBottom: '2px' }}>
                      <TrendingDown size={11} /> Bearish Scenario
                    </div>
                    <div style={{ color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                      {selectedEvent.scenarios.bearishForIndia}
                    </div>
                  </div>

                  <div style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderTop: '2px solid var(--border-strong)',
                    padding: '6px',
                    fontSize: '11px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '2px' }}>
                      <Minus size={11} /> Base / Neutral
                    </div>
                    <div style={{ color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                      {selectedEvent.scenarios.neutral}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
