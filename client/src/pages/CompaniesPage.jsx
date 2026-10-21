import React, { useState } from 'react';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { Building2, Search, FileText } from 'lucide-react';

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

  const sectors = ['ALL', 'Banking & Financials', 'Automotive', 'Energy & Retail', 'Information Technology'];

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 className="bloomberg-section-title">Industries & Companies</h1>
        <div className="bloomberg-subnav-links">
          {sectors.map(s => (
            <span
              key={s}
              onClick={() => setSelectedSector(s)}
              className={`bloomberg-subnav-link ${selectedSector === s ? 'active' : ''}`}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Corporate Earnings & Exchange Disclosures
            </span>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={12} style={{ position: 'absolute', left: '8px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search enterprise or ticker..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '26px', width: '200px', fontSize: '12px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {filtered.map(comp => (
              <div
                key={comp.symbol}
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  padding: '16px',
                  backgroundColor: 'var(--bg-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--text-primary)' }}>{comp.symbol}</h3>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{comp.name}</div>
                  </div>
                  <span style={{ fontSize: '10px', padding: '2px 6px', backgroundColor: 'var(--bg-surface-alt)', borderRadius: '2px', fontWeight: 700 }}>
                    {comp.sector.split('/')[0].trim()}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '6px',
                  backgroundColor: 'var(--bg-surface-alt)',
                  padding: '6px 8px',
                  borderRadius: '2px',
                  fontSize: '11px'
                }}>
                  <div>
                    <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>M-CAP</div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{comp.mcap}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>P/E</div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{comp.pe}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>REV</div>
                    <div style={{ fontWeight: 700, color: 'var(--color-green)', fontFamily: 'var(--font-mono)' }}>{comp.revenueGrowth}</div>
                  </div>
                </div>

                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.35, margin: 0 }}>
                  {comp.qResults}
                </p>

                <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '6px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FileText size={12} color="#0055aa" />
                  <span><strong>Filing:</strong> {comp.lastFiling}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
