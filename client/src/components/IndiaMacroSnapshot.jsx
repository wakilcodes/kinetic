import React from 'react';
import { MOCK_INDIA_MACRO } from '../services/mockData.js';
import { Landmark, ArrowUpRight, ArrowDownRight, ShieldCheck } from 'lucide-react';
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
    { label: 'Fiscal Deficit', val: m.fiscalDeficitTarget.value, sub: m.fiscalDeficitTarget.trend, date: m.fiscalDeficitTarget.date }
  ];

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Landmark size={13} style={{ color: '#ea580c' }} />
          <span>INDIA MACROECONOMIC COCKPIT (RBI / MOSPI)</span>
        </div>
        <button
          onClick={() => navigate('/india-economy')}
          style={{ fontSize: '10px', padding: '1px 6px' }}
        >
          Detailed Analysis &rarr;
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '6px',
        padding: '6px'
      }}>
        {items.map(item => (
          <div
            key={item.label}
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '2px',
              padding: '5px 6px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
              {item.label}
            </div>
            <div style={{
              fontSize: '14px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 800,
              color: 'var(--text-primary)',
              margin: '2px 0'
            }}>
              {item.val}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '9px' }}>
              <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{item.sub}</span>
              <span style={{ color: 'var(--text-muted)' }}>{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
