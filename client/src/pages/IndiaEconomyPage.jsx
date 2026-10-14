import React from 'react';
import IndiaMacroSnapshot from '../components/IndiaMacroSnapshot.jsx';
import { MOCK_INDIA_MACRO } from '../services/mockData.js';
import { Landmark, TrendingUp, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';

export default function IndiaEconomyPage() {
  const m = MOCK_INDIA_MACRO;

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
          <Landmark size={16} style={{ color: '#ea580c' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              INDIA MACROECONOMIC INTELLIGENCE CORE
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Sovereign Debt, Monetary Policy Stance, Current Account Deficit, and Government Fiscal Disclosures
            </p>
          </div>
        </div>
      </div>

      {/* Snapshot Cards */}
      <IndiaMacroSnapshot />

      {/* Deep-Dive Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '8px'
      }}>
        {/* Policy Pillars */}
        <div className="panel-card">
          <div className="panel-header">
            <span>SOVEREIGN POLICY PILLARS & DISCLOSURES</span>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {POLICY_HIGHLIGHTS.map((item, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '2px',
                  padding: '8px',
                  backgroundColor: 'var(--bg-surface)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                    {item.authority}
                  </span>
                  <span className="badge badge-realtime">{item.status}</span>
                </div>
                <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', margin: '2px 0' }}>
                  {item.title}
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Inflation & Yield Transmission */}
        <div className="panel-card">
          <div className="panel-header">
            <span>CPI vs WPI SPREAD & BOND YIELDS</span>
          </div>
          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px' }}>
            <div style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              padding: '8px',
              borderRadius: '2px'
            }}>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Headline CPI (3.65%) vs WPI (1.31%) Divergence
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                The divergence between consumer retail prices and factory-gate wholesale prices highlights that margin pressures remain subdued for manufactured corporates, while household budgets continue to be sensitive to volatile food items (vegetables, pulses, and edible oils).
              </p>
            </div>

            <div style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
              padding: '8px',
              borderRadius: '2px'
            }}>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                10-Year Sovereign Benchmark Yield (6.78%)
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                Indian sovereign debt has benefited from inclusion in global emerging market bond indices (JP Morgan GBI-EM & Bloomberg Index), attracting over ₹1.1 lakh crore in FPI debt inflows and pinning long-term domestic borrowing costs.
              </p>
            </div>

            <div style={{
              backgroundColor: 'rgba(59, 130, 246, 0.05)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              padding: '8px',
              borderRadius: '2px'
            }}>
              <div style={{ fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '4px' }}>
                USD/INR Stabilisation Mechanics
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                RBI actively uses non-deliverable forwards (NDF) and OTC intervention to dampen realized volatility, maintaining one of the lowest annualized currency volatility profiles among emerging market peers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
