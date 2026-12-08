import React, { useState } from 'react';
import EconomicCalendarTable from '../components/EconomicCalendarTable.jsx';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone } from '../utils/dateUtils.js';
import { Info } from 'lucide-react';

export default function CalendarPage() {
  const { timeZone, calendarEvents, calendarLastSynced } = useTerminal();
  const [activeRegion, setActiveRegion] = useState('All');

  const regions = ['All', 'India', 'United States', 'Eurozone', 'United Kingdom', 'China', 'Japan'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 className="terminal-section-title">Economic Calendar</h1>
        <div className="terminal-subnav-links">
          {regions.map(r => (
            <span
              key={r}
              onClick={() => setActiveRegion(r)}
              className={`terminal-subnav-link ${activeRegion === r ? 'active' : ''}`}
            >
              {r}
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
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12px',
            color: 'var(--text-muted)',
            borderBottom: '1px solid var(--border-divider)',
            paddingBottom: '8px'
          }}>
            <span>
              Timezone: <strong style={{ color: 'var(--text-primary)' }}>{timeZone}</strong> &bull; Total Scheduled: {calendarEvents.length} &bull; Auto-synced: {formatInTimezone(calendarLastSynced, timeZone, 'short-time')}
            </span>
            <span style={{ color: '#00873c', fontWeight: 700 }}>● Real-Time Auto-Updating Feed</span>
          </div>

          <EconomicCalendarTable hideFilters={false} regionFilter={activeRegion} />

          <div style={{
            backgroundColor: 'var(--bg-sidebar-box)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '12px 16px',
            fontSize: '11px',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Info size={14} style={{ color: '#0055aa', flexShrink: 0 }} />
            <span>
              <strong>KineTic Intelligence Standard:</strong> Indicators are sourced directly from national statistical agencies (MoSPI, BLS, Eurostat, ONS). Actual readings diverging by more than 1 standard deviation are flagged in bold green/red.
            </span>
          </div>
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
