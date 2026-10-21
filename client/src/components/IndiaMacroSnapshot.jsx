import React from 'react';
import { MOCK_INDIA_MACRO } from '../services/mockData.js';
import { Landmark } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function IndiaMacroSnapshot() {
  const navigate = useNavigate();
  const m = MOCK_INDIA_MACRO;

  const items = [
    { label: 'RBI Repo Rate', val: m.repoRate.value, sub: m.repoRate.trend, date: m.repoRate.date },
    { label: 'CPI Inflation YoY', val: m.cpiInflation.value, sub: m.cpiInflation.trend, date: m.cpiInflation.date },
    { label: 'WPI Inflation YoY', val: m.wpiInflation.value, sub: m.wpiInflation.trend, date: m.wpiInflation.date },
    { label: 'GDP Growth YoY', val: m.gdpGrowth.value, sub: m.gdpGrowth.trend, date: m.gdpGrowth.date },
    { label: 'Forex Reserves', val: m.forexReserves.value, sub: m.forexReserves.trend, date: m.forexReserves.date },
    { label: 'GST Collections', val: m.gstCollection.value, sub: m.gstCollection.trend, date: m.gstCollection.date },
    { label: 'India 10Y Sovereign', val: m.india10YYield.value, sub: m.india10YYield.trend, date: m.india10YYield.date },
    { label: 'Fiscal Deficit Target', val: m.fiscalDeficitTarget.value, sub: m.fiscalDeficitTarget.trend, date: m.fiscalDeficitTarget.date }
  ];

  return (
    <div style={{
      border: '1px solid var(--border-subtle)',
      borderRadius: '4px',
      overflow: 'hidden',
      backgroundColor: 'var(--bg-surface)'
    }}>
      <div style={{
        padding: '10px 16px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'var(--bg-surface-alt)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Landmark size={14} style={{ color: '#0055aa' }} />
          <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-primary)', letterSpacing: '0.5px' }}>
            Bloomberg India Macro Dashboard (RBI / MoSPI)
          </span>
        </div>
        <button
          onClick={() => navigate('/india-economy')}
          style={{ fontSize: '11px', color: '#0055aa', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 600 }}
        >
          Detailed Intelligence &rarr;
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '1px',
        backgroundColor: 'var(--border-subtle)'
      }}>
        {items.map(item => (
          <div
            key={item.label}
            style={{
              backgroundColor: 'var(--bg-surface)',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              {item.label}
            </div>
            <div style={{
              fontSize: '17px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 800,
              color: 'var(--text-primary)',
              margin: '4px 0'
            }}>
              {item.val}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px' }}>
              <span style={{ color: '#00873c', fontWeight: 700 }}>{item.sub}</span>
              <span style={{ color: 'var(--text-muted)' }}>{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
