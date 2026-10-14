import React from 'react';
import EconomicCalendarTable from '../components/EconomicCalendarTable.jsx';
import { CalendarDays, Info, ShieldCheck, Clock } from 'lucide-react';
import { useTerminal } from '../context/TerminalContext.jsx';

export default function CalendarPage() {
  const { timeZone, calendarEvents } = useTerminal();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Page Title & Context Header */}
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
          <CalendarDays size={16} style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              INSTITUTIONAL ECONOMIC CALENDAR
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Forex Factory density &bull; Aligned to <strong style={{ color: 'var(--text-secondary)' }}>{timeZone}</strong> &bull; India, US, UK, Eurozone & Asia
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
          <span style={{
            backgroundColor: 'var(--bg-table-header)',
            padding: '2px 6px',
            borderRadius: '2px',
            fontFamily: 'var(--font-mono)'
          }}>
            Total Events: {calendarEvents.length}
          </span>
          <span style={{
            backgroundColor: 'var(--impact-high-bg)',
            color: 'var(--impact-high)',
            padding: '2px 6px',
            borderRadius: '2px',
            fontWeight: 700
          }}>
            High Impact: {calendarEvents.filter(e => e.impact === 'high').length}
          </span>
        </div>
      </div>

      {/* Main Calendar Component */}
      <EconomicCalendarTable hideFilters={false} />

      {/* Methodology and Compliance Note */}
      <div style={{
        backgroundColor: 'var(--bg-surface-alt)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '6px 10px',
        fontSize: '11px',
        color: 'var(--text-muted)',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        <Info size={13} style={{ flexShrink: 0, color: 'var(--accent-primary)' }} />
        <span>
          <strong>Calendar Standard:</strong> Actual values are color-coded (Green for better-than-forecast, Red for worse-than-forecast) based on institutional consensus. Importance levels correspond to direct historical volatility impacts on sovereign currencies and indices.
        </span>
      </div>
    </div>
  );
}
