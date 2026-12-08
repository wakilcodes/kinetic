import React, { useState, useEffect } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone, getCountdown } from '../utils/dateUtils.js';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Search,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_OPTIONS = [
  'All',
  'Central Bank',
  'Inflation',
  'GDP & Growth',
  'Employment',
  'Gov Policy & Regulation',
  'Corporate Earnings',
  'Geopolitics'
];

function formatDateInZone(dateObj, timeZone) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone }).format(dateObj);
  } catch {
    return dateObj.toISOString().slice(0, 10);
  }
}

export default function EconomicCalendarTable({ limit, hideFilters = false, regionFilter = 'All' }) {
  const { calendarEvents, calendarLastSynced, refreshCalendar, timeZone, alerts, addAlert, removeAlert } = useTerminal();
  const navigate = useNavigate();

  const [dateFilter, setDateFilter] = useState('upcoming');
  const [selectedCurrencies, setSelectedCurrencies] = useState(['ALL']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedImpacts, setSelectedImpacts] = useState(['high', 'medium', 'low']);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRows, setExpandedRows] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 1000);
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

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshCalendar(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Compute dynamic date strings in the user's selected timezone
  const now = new Date();
  const todayStr = formatDateInZone(now, timeZone);
  const tomorrowStr = formatDateInZone(new Date(now.getTime() + 86400 * 1000), timeZone);
  const weekEndStr = formatDateInZone(new Date(now.getTime() + 7 * 86400 * 1000), timeZone);

  let filtered = calendarEvents.filter(event => {
    if (regionFilter && regionFilter !== 'All') {
      const rf = regionFilter.toLowerCase();
      if (!event.countryName?.toLowerCase().includes(rf) && !event.country?.toLowerCase().includes(rf)) {
        return false;
      }
    }
    if (!selectedCurrencies.includes('ALL') && !selectedCurrencies.includes(event.currency)) {
      return false;
    }
    if (!selectedImpacts.includes(event.impact)) {
      return false;
    }
    if (selectedCategory !== 'All' && !event.category?.toLowerCase().includes(selectedCategory.toLowerCase())) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = event.title?.toLowerCase().includes(q);
      const matchCountry = event.countryName?.toLowerCase().includes(q);
      const matchCur = event.currency?.toLowerCase().includes(q);
      const matchCat = event.category?.toLowerCase().includes(q);
      if (!matchTitle && !matchCountry && !matchCur && !matchCat) return false;
    }

    const eventDateLocal = event.time ? formatDateInZone(new Date(event.time), timeZone) : event.date;
    const eventMs = event.time ? new Date(event.time).getTime() : 0;

    if (dateFilter === 'upcoming' && eventMs < Date.now() - 30 * 60 * 1000) return false;
    if (dateFilter === 'today' && eventDateLocal !== todayStr) return false;
    if (dateFilter === 'tomorrow' && eventDateLocal !== tomorrowStr) return false;
    if (dateFilter === 'this-week' && (eventDateLocal < todayStr || eventDateLocal > weekEndStr)) return false;

    return true;
  });

  if (limit) {
    filtered = filtered.slice(0, limit);
  }

  const groupedByDate = filtered.reduce((acc, event) => {
    const dateKey = event.time ? formatDateInZone(new Date(event.time), timeZone) : event.date;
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
          flexDirection: 'column',
          gap: '8px',
          borderBottom: '1px solid var(--border-divider)',
          paddingBottom: '10px',
          fontSize: '12px'
        }}>
          {/* Row 1: Date Window + Auto Refresh + Search */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
              {[
                { id: 'upcoming', label: 'Upcoming Live' },
                { id: 'today', label: 'Today' },
                { id: 'tomorrow', label: 'Tomorrow' },
                { id: 'this-week', label: 'Next 7 Days' },
                { id: 'all', label: 'All Releases' }
              ].map(d => (
                <button
                  key={d.id}
                  onClick={() => setDateFilter(d.id)}
                  style={{
                    fontSize: '11px',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    backgroundColor: dateFilter === d.id ? '#000000' : 'transparent',
                    color: dateFilter === d.id ? '#ffffff' : 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {/* Search */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={12} style={{ position: 'absolute', left: '8px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Filter release, country, company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: '26px', width: '190px', fontSize: '11px' }}
                />
              </div>

              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  fontWeight: 700,
                  borderRadius: '4px',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  cursor: 'pointer',
                  color: 'var(--text-primary)'
                }}
                title={`Last synced: ${formatInTimezone(calendarLastSynced, timeZone, 'time')}`}
              >
                <RefreshCw size={11} className={isRefreshing ? 'animate-spin' : ''} />
                <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Currencies, Impact, and Event Categories */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
              {['ALL', 'INR', 'USD', 'EUR', 'GBP', 'JPY', 'CNY'].map(cur => {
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

              <span style={{ color: 'var(--border-subtle)', margin: '0 4px' }}>|</span>

              {['high', 'medium', 'low'].map(imp => {
                const active = selectedImpacts.includes(imp);
                return (
                  <button
                    key={imp}
                    onClick={() => toggleImpact(imp)}
                    style={{
                      fontSize: '10px',
                      padding: '3px 7px',
                      borderRadius: '2px',
                      textTransform: 'uppercase',
                      fontWeight: 800,
                      cursor: 'pointer',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: active
                        ? imp === 'high' ? '#dc2626' : imp === 'medium' ? '#ea580c' : '#ca8a04'
                        : 'transparent',
                      color: active ? '#ffffff' : 'var(--text-muted)'
                    }}
                  >
                    {imp}
                  </button>
                );
              })}
            </div>

            {/* Category Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>Category:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ fontSize: '11px', padding: '3px 8px' }}
              >
                {CATEGORY_OPTIONS.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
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
              <th style={{ width: '65px', padding: '8px 10px' }}>Time</th>
              <th style={{ width: '110px', padding: '8px 10px' }}>Country</th>
              <th style={{ width: '70px', padding: '8px 10px', textAlign: 'center' }}>Impact</th>
              <th style={{ padding: '8px 10px' }}>Event &amp; Category</th>
              <th style={{ width: '85px', padding: '8px 10px', textAlign: 'right' }}>Actual</th>
              <th style={{ width: '85px', padding: '8px 10px', textAlign: 'right' }}>Forecast</th>
              <th style={{ width: '85px', padding: '8px 10px', textAlign: 'right' }}>Previous</th>
              <th style={{ width: '65px', padding: '8px 10px', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(groupedByDate).length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                  No scheduled economic events match your current filters. Try switching to &ldquo;Upcoming Live&rdquo; or &ldquo;All Releases&rdquo;.
                </td>
              </tr>
            ) : (
              Object.entries(groupedByDate).map(([dateKey, events]) => (
                <React.Fragment key={dateKey}>
                  <tr style={{ backgroundColor: 'var(--bg-surface-alt)', borderBottom: '1px solid var(--border-subtle)' }}>
                    <td colSpan="8" style={{ padding: '6px 10px', fontWeight: 800, fontSize: '11px', color: '#0055aa' }}>
                      📅 {formatInTimezone(`${dateKey}T12:00:00Z`, timeZone, 'full-date')} &bull; {events.length} Events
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{
                                fontWeight: 800,
                                fontSize: '10px',
                                padding: '1px 5px',
                                borderRadius: '2px',
                                backgroundColor: event.currency === 'INR' ? '#fff7ed' : 'var(--bg-surface-alt)',
                                color: event.currency === 'INR' ? '#c2410c' : 'var(--text-primary)',
                                border: '1px solid var(--border-subtle)'
                              }}>
                                {event.country || event.currency}
                              </span>
                              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                {event.currency}
                              </span>
                            </div>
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              {isExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                              <span style={{ fontWeight: event.impact === 'high' ? 800 : 600, color: 'var(--text-primary)' }}>
                                {event.title}
                              </span>
                              {event.category && (
                                <span style={{
                                  fontSize: '9px',
                                  fontWeight: 700,
                                  padding: '1px 5px',
                                  borderRadius: '2px',
                                  backgroundColor: 'rgba(0, 85, 170, 0.08)',
                                  color: '#0055aa'
                                }}>
                                  {event.category}
                                </span>
                              )}
                              {countdown && !countdown.isPast && (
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
                                  Country: {event.countryName} &bull; Source: {event.sourceOrg} &bull; Category: {event.category}
                                </div>
                                <div style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: 1.4, whiteSpace: 'normal' }}>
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
