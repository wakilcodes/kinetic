import React, { useState, useEffect } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone, getCountdown } from '../utils/dateUtils.js';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Filter,
  Search,
  Sparkles,
  TrendingUp,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function EconomicCalendarTable({ limit, hideFilters = false, compact = false }) {
  const { calendarEvents, timeZone, alerts, addAlert, removeAlert } = useTerminal();
  const navigate = useNavigate();

  // Filters state
  const [dateFilter, setDateFilter] = useState('all'); // 'today', 'tomorrow', 'this-week', 'all'
  const [selectedCurrencies, setSelectedCurrencies] = useState(['ALL']);
  const [selectedImpacts, setSelectedImpacts] = useState(['high', 'medium', 'low']);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRows, setExpandedRows] = useState({});
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Countdown timer interval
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

  // Filter events
  let filtered = calendarEvents.filter(event => {
    // Currency filter
    if (!selectedCurrencies.includes('ALL') && !selectedCurrencies.includes(event.currency)) {
      return false;
    }
    // Impact filter
    if (!selectedImpacts.includes(event.impact)) {
      return false;
    }
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = event.title.toLowerCase().includes(q);
      const matchCountry = event.countryName.toLowerCase().includes(q);
      const matchCur = event.currency.toLowerCase().includes(q);
      if (!matchTitle && !matchCountry && !matchCur) return false;
    }
    // Date filter
    const todayStr = '2026-10-14';
    if (dateFilter === 'today' && event.date !== todayStr) return false;
    if (dateFilter === 'tomorrow' && event.date !== '2026-10-15') return false;

    return true;
  });

  if (limit) {
    filtered = filtered.slice(0, limit);
  }

  // Group events by date (Forex Factory style date headers)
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {/* Forex Factory style Filter Bar */}
      {!hideFilters && (
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-sm)',
          padding: '6px 8px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          fontSize: 'var(--font-size-xs)'
        }}>
          {/* Date Selector Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '10px', textTransform: 'uppercase' }}>
              Date:
            </span>
            {['today', 'tomorrow', 'this-week', 'all'].map(d => (
              <button
                key={d}
                onClick={() => setDateFilter(d)}
                style={{
                  fontSize: '11px',
                  padding: '2px 7px',
                  backgroundColor: dateFilter === d ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: dateFilter === d ? '#ffffff' : 'var(--text-primary)',
                  borderColor: dateFilter === d ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  fontWeight: dateFilter === d ? 700 : 400
                }}
              >
                {d === 'today' ? 'Today' : d === 'tomorrow' ? 'Tomorrow' : d === 'this-week' ? 'This Week' : 'All Dates'}
              </button>
            ))}
          </div>

          {/* Currencies Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '10px', textTransform: 'uppercase' }}>
              Currencies:
            </span>
            {['ALL', 'INR', 'USD', 'EUR', 'GBP', 'CNY'].map(cur => {
              const active = selectedCurrencies.includes(cur);
              return (
                <button
                  key={cur}
                  onClick={() => toggleCurrency(cur)}
                  style={{
                    fontSize: '11px',
                    padding: '2px 6px',
                    backgroundColor: active ? (cur === 'INR' ? '#ea580c' : 'var(--accent-primary)') : 'var(--bg-surface)',
                    color: active ? '#ffffff' : 'var(--text-primary)',
                    borderColor: active ? 'transparent' : 'var(--border-subtle)',
                    fontWeight: active ? 700 : 400
                  }}
                >
                  {cur}
                </button>
              );
            })}
          </div>

          {/* Impact Badges Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '10px', textTransform: 'uppercase' }}>
              Impact:
            </span>
            {[
              { id: 'high', label: 'High', color: 'var(--impact-high)' },
              { id: 'medium', label: 'Med', color: 'var(--impact-medium)' },
              { id: 'low', label: 'Low', color: 'var(--impact-low)' }
            ].map(imp => {
              const active = selectedImpacts.includes(imp.id);
              return (
                <button
                  key={imp.id}
                  onClick={() => toggleImpact(imp.id)}
                  style={{
                    fontSize: '11px',
                    padding: '2px 6px',
                    backgroundColor: active ? imp.color : 'var(--bg-surface)',
                    color: active ? '#ffffff' : 'var(--text-muted)',
                    borderColor: active ? imp.color : 'var(--border-subtle)',
                    fontWeight: active ? 700 : 400
                  }}
                >
                  {imp.label}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={12} style={{ position: 'absolute', left: '6px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search release, country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                paddingLeft: '22px',
                width: '180px',
                fontSize: '11px'
              }}
            />
          </div>
        </div>
      )}

      {/* Forex Factory Dense Calendar Table */}
      <div className="dense-table-wrapper">
        <table className="dense-table">
          <thead>
            <tr>
              <th style={{ width: '65px' }}>Time ({timeZone === 'Asia/Kolkata' ? 'IST' : 'TZ'})</th>
              <th style={{ width: '45px' }}>Cur</th>
              <th style={{ width: '45px', textAlign: 'center' }}>Impact</th>
              <th>Event Name</th>
              <th className="number" style={{ width: '80px' }}>Actual</th>
              <th className="number" style={{ width: '80px' }}>Forecast</th>
              <th className="number" style={{ width: '80px' }}>Previous</th>
              <th style={{ width: '70px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(groupedByDate).length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                  No economic events matching current filters.
                </td>
              </tr>
            ) : (
              Object.entries(groupedByDate).map(([dateKey, events]) => (
                <React.Fragment key={dateKey}>
                  {/* Date Group Header Row */}
                  <tr className="date-divider-row">
                    <td colSpan="8">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>
                          📅 {formatInTimezone(dateKey, timeZone, 'full-date')}
                        </span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 400 }}>
                          {events.length} releases scheduled
                        </span>
                      </div>
                    </td>
                  </tr>

                  {events.map(event => {
                    const isExpanded = !!expandedRows[event.id];
                    const isAlerted = alerts.some(a => a.eventId === event.id);
                    const countdown = getCountdown(event.time);

                    // Color code Actual value: green if better, red if worse
                    let actualColor = 'inherit';
                    if (event.betterThanExpected === true) actualColor = 'var(--color-green)';
                    if (event.betterThanExpected === false) actualColor = 'var(--color-red)';

                    return (
                      <React.Fragment key={event.id}>
                        <tr
                          style={{
                            cursor: 'pointer',
                            backgroundColor: isExpanded ? 'var(--bg-table-selected)' : undefined
                          }}
                          onClick={() => toggleRow(event.id)}
                        >
                          {/* Time */}
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                            {formatInTimezone(event.time, timeZone, 'short-time')}
                          </td>

                          {/* Currency & Flag */}
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                              <span style={{
                                fontSize: '10px',
                                padding: '1px 3px',
                                borderRadius: '2px',
                                backgroundColor: event.currency === 'INR' ? '#fff7ed' : 'var(--bg-table-header)',
                                color: event.currency === 'INR' ? '#c2410c' : 'var(--text-secondary)',
                                border: '1px solid var(--border-subtle)'
                              }}>
                                {event.currency}
                              </span>
                            </div>
                          </td>

                          {/* Impact Badge */}
                          <td style={{ textAlign: 'center' }}>
                            <span
                              className={`badge badge-impact-${event.impact}`}
                              title={`${event.impact.toUpperCase()} Importance`}
                            >
                              {event.impact === 'high' ? 'HIGH' : event.impact === 'medium' ? 'MED' : 'LOW'}
                            </span>
                          </td>

                          {/* Event Title */}
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                              <span style={{
                                fontWeight: event.impact === 'high' ? 700 : 500,
                                color: 'var(--text-primary)'
                              }}>
                                {event.title}
                              </span>
                              {event.status === 'upcoming' && countdown && !countdown.isPast && (
                                <span style={{
                                  fontSize: '10px',
                                  padding: '1px 4px',
                                  borderRadius: '2px',
                                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                  color: 'var(--accent-primary)',
                                  fontFamily: 'var(--font-mono)'
                                }}>
                                  ⏳ in {countdown.text.split(' ')[0]} {countdown.text.split(' ')[1]}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Actual */}
                          <td className="number" style={{ fontWeight: 700, color: actualColor }}>
                            {event.actual !== null ? event.actual : (
                              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>--</span>
                            )}
                          </td>

                          {/* Forecast */}
                          <td className="number" style={{ color: 'var(--text-secondary)' }}>
                            {event.forecast || '--'}
                          </td>

                          {/* Previous */}
                          <td className="number" style={{ color: 'var(--text-muted)' }}>
                            {event.previous || '--'}
                            {event.revised && (
                              <span title={`Revised from ${event.revised}`} style={{ color: '#d97706', marginLeft: '3px' }}>
                                ®
                              </span>
                            )}
                          </td>

                          {/* Action Buttons */}
                          <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <button
                                onClick={() => handleAlertToggle(event)}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  padding: '2px',
                                  cursor: 'pointer',
                                  color: isAlerted ? 'var(--impact-high)' : 'var(--text-muted)'
                                }}
                                title={isAlerted ? 'Remove alert reminder' : 'Set reminder for release'}
                              >
                                <Bell size={12} fill={isAlerted ? 'currentColor' : 'none'} />
                              </button>

                              <button
                                onClick={() => navigate('/impact-intelligence', { state: { event } })}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  padding: '2px',
                                  cursor: 'pointer',
                                  color: 'var(--accent-primary)'
                                }}
                                title="Run AI Market Impact Intelligence"
                              >
                                <Sparkles size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expandable Drawer Row */}
                        {isExpanded && (
                          <tr style={{ backgroundColor: 'var(--bg-table-stripe)' }}>
                            <td colSpan="8" style={{ padding: '8px 12px', borderBottom: '2px solid var(--border-subtle)' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                                  <div style={{ maxWidth: '800px' }}>
                                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                                      Official Source: {event.sourceOrg} &bull; Frequency: {event.frequency} &bull; Category: {event.category}
                                    </div>
                                    <div style={{ fontSize: '12px', marginTop: '3px', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                                      {event.description}
                                    </div>
                                    {event.details && (
                                      <div style={{
                                        marginTop: '4px',
                                        fontSize: '11px',
                                        color: 'var(--text-secondary)',
                                        backgroundColor: 'var(--bg-surface)',
                                        padding: '4px 8px',
                                        borderRadius: '2px',
                                        borderLeft: '3px solid var(--accent-primary)'
                                      }}>
                                        <strong>Analytical Note:</strong> {event.details}
                                      </div>
                                    )}
                                  </div>

                                  {/* Historical Readings Table */}
                                  {event.history && event.history.length > 0 && (
                                    <div style={{
                                      backgroundColor: 'var(--bg-surface)',
                                      border: '1px solid var(--border-subtle)',
                                      borderRadius: '2px',
                                      padding: '4px 6px',
                                      minWidth: '200px'
                                    }}>
                                      <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '3px' }}>
                                        HISTORICAL READINGS
                                      </div>
                                      <div style={{ display: 'flex', gap: '8px' }}>
                                        {event.history.map(h => (
                                          <div key={h.date} style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{h.date}</div>
                                            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{h.value}</div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)' }}>
                                  <span>Event ID: {event.id} &bull; Official Release Channel: Direct Feed</span>
                                  <button
                                    onClick={() => navigate('/impact-intelligence', { state: { event } })}
                                    style={{
                                      fontSize: '11px',
                                      backgroundColor: 'var(--accent-primary)',
                                      color: '#ffffff',
                                      border: 'none',
                                      padding: '3px 8px'
                                    }}
                                  >
                                    <Sparkles size={11} /> Generate Complete Market Impact Scenario
                                  </button>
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
