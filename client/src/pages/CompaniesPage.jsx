import React, { useState } from 'react';
import { Building2, Search, ArrowUpRight, ArrowDownRight, FileText, CheckCircle2 } from 'lucide-react';

const COMPANIES_DATA = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    sector: 'Conglomerate / Energy & Retail',
    mcap: '₹18.5 Lakh Cr',
    pe: 26.4,
    revenueGrowth: '+11.2%',
    qResults: 'Consolidated EBITDA up 8.5% YoY led by retail store footprint and Jio 5G ARPU expansion to ₹182. Oil-to-Chemicals (O2C) margins normalized.',
    lastFiling: 'Board approval for 1:1 Bonus Share issuance & digital energy capex plan.',
    filingDate: 'Oct 2026'
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Limited',
    sector: 'Automotive / EV & Commercial',
    mcap: '₹3.4 Lakh Cr',
    pe: 18.2,
    revenueGrowth: '+15.8%',
    qResults: 'JLR recorded net debt reduction below £1.0 billion. Commercial Vehicle margins expanded 110 bps via fleet modernization contracts.',
    lastFiling: 'Demerger scheme of commercial vs passenger vehicle businesses filed with NCLT.',
    filingDate: 'Oct 2026'
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Limited',
    sector: 'Banking & Financials',
    mcap: '₹12.8 Lakh Cr',
    pe: 19.1,
    revenueGrowth: '+14.5%',
    qResults: 'Net Interest Margin (NIM) stabilized at 3.47%. Gross NPA ratio improved to 1.33% with credit-deposit ratio progressively normalizing.',
    lastFiling: 'Capital adequacy Tier-1 ratio at 19.3%; mortgage book growth outpaces industry.',
    filingDate: 'Oct 2026'
  },
  {
    symbol: 'INFY',
    name: 'Infosys Limited',
    sector: 'Information Technology',
    mcap: '₹7.9 Lakh Cr',
    pe: 28.5,
    revenueGrowth: '+4.8%',
    qResults: 'Large deal TCV stood at $3.2 billion with 52% net new acquisitions. Full-year revenue growth guidance revised upwards to 4.0%-4.75%.',
    lastFiling: 'Announcement of Topaz generative AI co-innovation partnership with global Tier-1 telecom.',
    filingDate: 'Oct 2026'
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    sector: 'Information Technology',
    mcap: '₹15.2 Lakh Cr',
    pe: 31.0,
    revenueGrowth: '+5.4%',
    qResults: 'Operating margin resilient at 24.1%. Strong pipeline in BFSI cloud transformations across UK and European retail banks.',
    lastFiling: 'Interim dividend of ₹10 per share declared; hiring plan of 40,000 fresh graduates affirmed.',
    filingDate: 'Oct 2026'
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Limited',
    sector: 'Banking & Financials',
    mcap: '₹8.7 Lakh Cr',
    pe: 17.8,
    revenueGrowth: '+16.2%',
    qResults: 'Core operating profit up 15.6% YoY. Net NPA ratio stands at 0.42% with provision coverage ratio (PCR) exceeding 80%.',
    lastFiling: 'iMobile Pay digital active users surpassed 12 million monthly transactions.',
    filingDate: 'Oct 2026'
  }
];

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');

  const sectors = ['ALL', 'Energy & Retail', 'Automotive', 'Banking & Financials', 'Information Technology'];

  const filtered = COMPANIES_DATA.filter(c => {
    if (selectedSector !== 'ALL' && !c.sector.includes(selectedSector.replace('Energy & Retail', 'Energy'))) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      return c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
    }
    return true;
  });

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
          <Building2 size={16} style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              CORPORATE EARNINGS & REGULATORY DISCLOSURES
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              NSE/BSE Filings, Quarterly Fundamentals, EBITDA Margins & Balance Sheet Updates
            </p>
          </div>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={11} style={{ position: 'absolute', left: '6px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search enterprise..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '20px', width: '160px', fontSize: '11px' }}
          />
        </div>
      </div>

      {/* Companies Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '8px'
      }}>
        {filtered.map(comp => (
          <div key={comp.symbol} className="panel-card">
            <div className="panel-header" style={{ justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{comp.symbol}</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '6px' }}>{comp.name}</span>
              </div>
              <span style={{
                fontSize: '10px',
                padding: '1px 4px',
                backgroundColor: 'var(--bg-table-header)',
                color: 'var(--text-secondary)',
                borderRadius: '2px'
              }}>
                {comp.sector.split('/')[0].trim()}
              </span>
            </div>

            <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px' }}>
              {/* Key Fundamentals Metrics */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '4px',
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
                padding: '4px 6px',
                borderRadius: '2px'
              }}>
                <div>
                  <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>M-CAP</div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{comp.mcap}</div>
                </div>
                <div>
                  <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>P/E RATIO</div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{comp.pe}</div>
                </div>
                <div>
                  <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>REV GROWTH</div>
                  <div style={{ fontWeight: 700, color: 'var(--color-green)', fontFamily: 'var(--font-mono)' }}>{comp.revenueGrowth}</div>
                </div>
              </div>

              {/* Quarterly Results */}
              <div>
                <div style={{ fontWeight: 700, fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '2px' }}>
                  LATEST QUARTERLY OPERATING PERFORMANCE
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.35, margin: 0 }}>
                  {comp.qResults}
                </p>
              </div>

              {/* Last Filing */}
              <div style={{
                borderTop: '1px solid var(--border-divider)',
                paddingTop: '4px',
                display: 'flex',
                alignItems: 'baseline',
                gap: '4px'
              }}>
                <FileText size={11} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                <span style={{ color: 'var(--text-primary)', fontSize: '10px' }}>
                  <strong>Filing ({comp.filingDate}):</strong> {comp.lastFiling}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
