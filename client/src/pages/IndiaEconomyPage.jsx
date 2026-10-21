import React, { useState } from 'react';
import IndiaMacroSnapshot from '../components/IndiaMacroSnapshot.jsx';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { MOCK_INDIA_MACRO } from '../services/mockData.js';
import { Landmark, FileText, CheckCircle2 } from 'lucide-react';

export default function IndiaEconomyPage() {
  const m = MOCK_INDIA_MACRO;
  const [activeSub, setActiveSub] = useState('All');

  const subLinks = ['All', 'RBI Policy', 'CPI Inflation', 'WPI Factory Gate', 'Gross GST', 'Forex Reserves', '10Y Yield'];

  const POLICY_HIGHLIGHTS = [
    {
      title: 'Monetary Policy Stance: Withdrawal of Accommodation',
      body: 'The RBI MPC maintains repo rate at 6.50% while targeting CPI headline inflation alignment with the 4.0% durable anchor. Liquidity in the banking system is managed via VRRR / VRR operations.',
      authority: 'Reserve Bank of India',
      status: 'Active'
    },
    {
      title: 'Fiscal Consolidation Roadmap: 4.9% Target for FY25',
      body: 'Central government on path to bring fiscal deficit below 4.5% of GDP by FY26, driven by higher non-tax revenue dividends from RBI and PSU enterprises, paired with targeted capital expenditure.',
      authority: 'Ministry of Finance',
      status: 'On Track'
    },
    {
      title: 'Crude Import Vulnerability & Energy Security',
      body: 'India imports ~87% of its crude requirements. Strategic petroleum reserves located at Visakhapatnam, Mangalore, and Padur hold ~9.5 days of net import cover, supplemented by commercial OMC storage.',
      authority: 'Ministry of Petroleum & Natural Gas',
      status: 'Monitored'
    },
    {
      title: 'Foreign Exchange Reserves ($704.88 Billion Buffer)',
      body: 'All-time high reserve position provides an estimated 11.5 months of import cover, giving RBI substantial firepower to curtail speculative volatility in USD/INR around the 84.00 handle.',
      authority: 'RBI Weekly Statistical Supplement',
      status: 'All-Time High'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 className="bloomberg-section-title">India Economy</h1>
        <div className="bloomberg-subnav-links">
          {subLinks.map(s => (
            <span
              key={s}
              onClick={() => setActiveSub(s)}
              className={`bloomberg-subnav-link ${activeSub === s ? 'active' : ''}`}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <IndiaMacroSnapshot />

          <div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>
              Sovereign Policy Pillars & Ministry Disclosures
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {POLICY_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '4px',
                    padding: '16px',
                    backgroundColor: 'var(--bg-surface)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#0055aa', fontWeight: 700, textTransform: 'uppercase' }}>
                      {item.authority}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#e6f4ea', color: '#055d28', padding: '2px 6px', borderRadius: '2px' }}>
                      {item.status}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>
                    {item.title}
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
