import React, { useState, useEffect } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone, getCountdown } from '../utils/dateUtils.js';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Search,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function EconomicCalendarTable({ limit, hideFilters = false }) {
  const { calendarEvents, timeZone, alerts, addAlert, removeAlert } = useTerminal();
  const navigate = useNavigate();

  const [dateFilter, setDateFilter] = useState('all');
  const [selectedCurrencies, setSelectedCurrencies] = useState(['ALL']);
  const [selectedImpacts, setSelectedImpacts] = useState(['high', 'medium', 'low']);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRows, setExpandedRows] = useState({});
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleRow = (id) => {
    setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCurrency = (cur) => {
    if (cur === 'ALL') {
      setSelectedCurrencies(['ALL']);
      return;
    }
    let updated = selectedCurrencies.filter(c => c !== 'ALL');
    if (updated.includes(cur)) {
      updated = updated.filter(c => c !== cur);
      if (updated.length === 0) updated = ['ALL'];
    } else {
      updated.push(cur);
    }
    setSelectedCurrencies(updated);
  };

  const toggleImpact = (imp) => {
    if (selectedImpacts.includes(imp)) {
      if (selectedImpacts.length > 1) {
        setSelectedImpacts(selectedImpacts.filter(i => i !== imp));
      }
    } else {
      setSelectedImpacts([...selectedImpacts, imp]);
    }
  };

  let filtered = calendarEvents.filter(event => {
    if (!selectedCurrencies.includes('ALL') && !selectedCurrencies.includes(event.currency)) {
      return false;
    }
    if (!selectedImpacts.includes(event.impact)) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = event.title.toLowerCase().includes(q);
      const matchCountry = event.countryName.toLowerCase().includes(q);
      const matchCur = event.currency.toLowerCase().includes(q);
      if (!matchTitle && !matchCountry && !matchCur) return false;
    }
    const todayStr = '2026-10-14';
    if (dateFilter === 'today' && event.date !== todayStr) return false;
    if (dateFilter === 'tomorrow' && event.date !== '2026-10-15') return false;

    return true;
  });

  if (limit) {
    filtered = filtered.slice(0, limit);
  }

  const groupedByDate = filtered.reduce((acc, event) => {
    const dateKey = event.date;
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(event);
    return acc;
  }, {});

  const handleAlertToggle = (event) => {
    const existing = alerts.find(a => a.eventId === event.id);
    if (existing) {
      removeAlert(existing.id);
    } else {
      addAlert({
        type: 'calendar',
        eventId: event.id,
        title: event.title,
        time: event.time,
        currency: event.currency
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {!hideFilters && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          borderBottom: '1px solid var(--border-divider)',
          paddingBottom: '10px',
          fontSize: '12px'
        }}>
          {/* Date Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {['today', 'tomorrow', 'this-week', 'all'].map(d => (
              <button
                key={d}
                onClick={() => setDateFilter(d)}
                style={{
                  fontSize: '11px',
                  padding: '3px 10px',
                  borderRadius: '12px',
                  backgroundColor: dateFilter === d ? '#000000' : 'transparent',
                  color: dateFilter === d ? '#ffffff' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {d === 'today' ? 'Today' : d === 'tomorrow' ? 'Tomorrow' : d === 'this-week' ? 'This Week' : 'All Dates'}
              </button>
            ))}
          </div>

          {/* Currencies */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {['ALL', 'INR', 'USD', 'EUR', 'GBP', 'CNY'].map(cur => {
              const active = selectedCurrencies.includes(cur);
              return (
                <button
                  key={cur}
                  onClick={() => toggleCurrency(cur)}
                  style={{
                    fontSize: '11px',
                    padding: '3px 8px',
                    borderRadius: '2px',
                    backgroundColor: active ? '#000000' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {cur}
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={12} style={{ position: 'absolute', left: '8px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Filter release..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '26px', width: '150px', fontSize: '11px' }}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        overflowX: 'auto',
        backgroundColor: 'var(--bg-surface)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', whiteSpace: 'nowrap' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-surface-alt)', borderBottom: '2px solid #000000', textAlign: 'left' }}>
              <th style={{ width: '60px', padding: '8px 10px' }}>Time</th>
              <th style={{ width: '45px', padding: '8px 10px' }}>Cur</th>
              <th style={{ width: '50px', padding: '8px 10px', textAlign: 'center' }}>Impact</th>
              <th style={{ padding: '8px 10px' }}>Event Name</th>
              <th style={{ width: '80px', padding: '8px 10px', textAlign: 'right' }}>Actual</th>
              <th style={{ width: '80px', padding: '8px 10px', textAlign: 'right' }}>Forecast</th>
              <th style={{ width: '80px', padding: '8px 10px', textAlign: 'right' }}>Prior</th>
              <th style={{ width: '60px', padding: '8px 10px', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(groupedByDate).length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                  No economic releases matching criteria.
                </td>
              </tr>
            ) : (
              Object.entries(groupedByDate).map(([dateKey, events]) => (
                <React.Fragment key={dateKey}>
                  <tr style={{ backgroundColor: 'var(--bg-surface-alt)', borderBottom: '1px solid var(--border-subtle)' }}>
                    <td colSpan="8" style={{ padding: '6px 10px', fontWeight: 800, fontSize: '11px', color: '#0055aa' }}>
                      📅 {formatInTimezone(dateKey, timeZone, 'full-date')} &bull; {events.length} Releases
                    </td>
                  </tr>

                  {events.map(event => {
                    const isExpanded = !!expandedRows[event.id];
                    const isAlerted = alerts.some(a => a.eventId === event.id);
                    const countdown = getCountdown(event.time);

                    let actualColor = 'inherit';
                    if (event.betterThanExpected === true) actualColor = 'var(--color-green)';
                    if (event.betterThanExpected === false) actualColor = 'var(--color-red)';

                    return (
                      <React.Fragment key={event.id}>
                        <tr
                          onClick={() => toggleRow(event.id)}
                          style={{
                            borderBottom: '1px solid var(--border-divider)',
                            cursor: 'pointer',
                            backgroundColor: isExpanded ? 'var(--bg-surface-alt)' : 'transparent'
                          }}
                        >
                          <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)' }}>
                            {formatInTimezone(event.time, timeZone, 'short-time')}
                          </td>

                          <td style={{ padding: '8px 10px' }}>
                            <span style={{
                              fontWeight: 800,
                              fontSize: '10px',
                              padding: '1px 4px',
                              borderRadius: '2px',
                              backgroundColor: event.currency === 'INR' ? '#fff7ed' : 'var(--bg-surface-alt)',
                              color: event.currency === 'INR' ? '#c2410c' : 'var(--text-primary)',
                              border: '1px solid var(--border-subtle)'
                            }}>
                              {event.currency}
                            </span>
                          </td>

                          <td style={{ textAlign: 'center', padding: '8px 10px' }}>
                            <span style={{
                              fontSize: '9px',
                              fontWeight: 800,
                              padding: '1px 5px',
                              borderRadius: '2px',
                              backgroundColor: event.impact === 'high' ? '#fee2e2' : event.impact === 'medium' ? '#ffedd5' : '#fef9c3',
                              color: event.impact === 'high' ? '#dc2626' : event.impact === 'medium' ? '#ea580c' : '#ca8a04'
                            }}>
                              {event.impact.toUpperCase()}
                            </span>
                          </td>

                          <td style={{ padding: '8px 10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {isExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                              <span style={{ fontWeight: event.impact === 'high' ? 800 : 600, color: 'var(--text-primary)' }}>
                                {event.title}
                              </span>
                              {event.status === 'upcoming' && countdown && !countdown.isPast && (
                                <span style={{
                                  fontSize: '10px',
                                  color: '#0055aa',
                                  fontFamily: 'var(--font-mono)'
                                }}>
                                  ({countdown.text.split(' ')[0]} {countdown.text.split(' ')[1]})
                                </span>
                              )}
                            </div>
                          </td>

                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 800, fontFamily: 'var(--font-mono)', color: actualColor }}>
                            {event.actual || '--'}
                          </td>

                          <td style={{ padding: '8px 10px', textAlign: 'right', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                            {event.forecast || '--'}
                          </td>

                          <td style={{ padding: '8px 10px', textAlign: 'right', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {event.previous || '--'}
                          </td>

                          <td style={{ textAlign: 'center', padding: '8px 10px' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <button
                                onClick={() => handleAlertToggle(event)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '1px', color: isAlerted ? '#d00000' : 'var(--text-muted)' }}
                                title="Set reminder"
                              >
                                <Bell size={12} fill={isAlerted ? 'currentColor' : 'none'} />
                              </button>

                              <button
                                onClick={() => navigate('/impact-intelligence', { state: { event } })}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '1px', color: '#0055aa' }}
                                title="Run AI Impact"
                              >
                                <Sparkles size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                            <td colSpan="8" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-divider)' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div style={{ fontSize: '10px', color: '#0055aa', fontWeight: 800, textTransform: 'uppercase' }}>
                                  Source: {event.sourceOrg} &bull; Frequency: {event.frequency} &bull; Category: {event.category}
                                </div>
                                <div style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                                  {event.description}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
