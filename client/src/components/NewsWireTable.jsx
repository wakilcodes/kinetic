import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone } from '../utils/dateUtils.js';
import {
  Bookmark,
  ExternalLink,
  Search,
  Filter,
  Sparkles,
  Tag,
  Clock,
  Radio,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = [
  'All',
  'Breaking news',
  'Central banks',
  'Geopolitics',
  'Wars and conflicts',
  'India government and policy',
  'Inflation and interest rates',
  'Global economy',
  'Forex',
  'Commodities',
  'Stock markets',
  'Company earnings'
];

export default function NewsWireTable({ limit, compact = false }) {
  const { newsFeed, timeZone, bookmarks, toggleBookmark, isBookmarked } = useTerminal();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNews, setExpandedNews] = useState({});
  const navigate = useNavigate();

  const toggleExpand = (id) => {
    setExpandedNews(prev => ({ ...prev, [id]: !prev[id] }));
  };

  let filtered = newsFeed.filter(item => {
    if (selectedCategory !== 'All' && !item.category.toLowerCase().includes(selectedCategory.toLowerCase())) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchSummary = item.summary?.toLowerCase().includes(q);
      const matchPub = item.publisher.toLowerCase().includes(q);
      if (!matchTitle && !matchSummary && !matchPub) return false;
    }
    return true;
  });

  if (limit) {
    filtered = filtered.slice(0, limit);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {/* Category Pills & Search */}
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '5px 8px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '6px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          overflowX: 'auto',
          maxWidth: '100%',
          paddingBottom: '2px'
        }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                fontSize: '11px',
                padding: '2px 7px',
                backgroundColor: selectedCategory === cat ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: selectedCategory === cat ? '#ffffff' : 'var(--text-secondary)',
                borderColor: selectedCategory === cat ? 'var(--accent-primary)' : 'var(--border-subtle)',
                fontWeight: selectedCategory === cat ? 700 : 400,
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={11} style={{ position: 'absolute', left: '6px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search news headline..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              paddingLeft: '20px',
              width: '160px',
              fontSize: '11px'
            }}
          />
        </div>
      </div>

      {/* News Feed List (Compact Terminal Wire) */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '3px',
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '2px'
      }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            No financial stories found for selected category.
          </div>
        ) : (
          filtered.map(item => {
            const bookmarked = isBookmarked(item.id);
            const isExpanded = !!expandedNews[item.id];

            return (
              <div
                key={item.id}
                style={{
                  borderBottom: '1px solid var(--border-divider)',
                  padding: '4px 6px',
                  backgroundColor: isExpanded ? 'var(--bg-table-selected)' : 'transparent',
                  transition: 'background-color 0.1s'
                }}
              >
                {/* Main line: Time, Publisher, Impact, Title, Bookmark */}
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '8px',
                  fontSize: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      flexShrink: 0
                    }}>
                      {formatInTimezone(item.publishedAt, timeZone, 'short-time')}
                    </span>

                    <span style={{
                      fontSize: '9px',
                      fontWeight: 700,
                      padding: '1px 3px',
                      borderRadius: '2px',
                      backgroundColor: 'var(--bg-table-header)',
                      color: 'var(--text-secondary)',
                      flexShrink: 0,
                      textTransform: 'uppercase'
                    }}>
                      {item.publisher.split('/')[0].trim()}
                    </span>

                    {item.impact === 'high' && (
                      <span className="badge badge-impact-high" style={{ flexShrink: 0 }}>
                        FLASH
                      </span>
                    )}

                    <span
                      onClick={() => toggleExpand(item.id)}
                      style={{
                        fontWeight: item.impact === 'high' ? 700 : 500,
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: isExpanded ? 'normal' : 'nowrap'
                      }}
                      title="Click to view story details"
                    >
                      {item.title}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    <button
                      onClick={() => toggleBookmark(item.id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '1px',
                        cursor: 'pointer',
                        color: bookmarked ? '#eab308' : 'var(--text-muted)'
                      }}
                      title={bookmarked ? 'Remove bookmark' : 'Bookmark story'}
                    >
                      <Bookmark size={12} fill={bookmarked ? '#eab308' : 'none'} />
                    </button>

                    <button
                      onClick={() => navigate('/impact-intelligence', { state: { newsItem: item } })}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '1px',
                        cursor: 'pointer',
                        color: 'var(--accent-primary)'
                      }}
                      title="Analyze with Market Impact Engine"
                    >
                      <Sparkles size={12} />
                    </button>

                    <button
                      onClick={() => toggleExpand(item.id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '1px',
                        cursor: 'pointer',
                        color: 'var(--text-muted)'
                      }}
                    >
                      {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Story Summary & Tags */}
                {isExpanded && (
                  <div style={{
                    marginTop: '6px',
                    padding: '6px 8px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '2px',
                    fontSize: '11px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '5px'
                  }}>
                    <p style={{ color: 'var(--text-primary)', lineHeight: 1.4 }}>
                      {item.summary}
                    </p>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '6px',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      borderTop: '1px solid var(--border-divider)',
                      paddingTop: '4px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>Published: {formatInTimezone(item.publishedAt, timeZone, 'datetime')}</span>
                        <span>&bull;</span>
                        <span>Ingested: {formatInTimezone(item.ingestedAt, timeZone, 'time')}</span>
                        <span>&bull;</span>
                        <span>Topic: <strong style={{ color: 'var(--text-secondary)' }}>{item.category}</strong></span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {item.relatedInstruments?.map(sym => (
                          <span
                            key={sym}
                            style={{
                              backgroundColor: 'var(--bg-table-header)',
                              color: 'var(--accent-primary)',
                              padding: '1px 4px',
                              borderRadius: '2px',
                              fontWeight: 700
                            }}
                          >
                            {sym}
                          </span>
                        ))}

                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px',
                            color: 'var(--accent-primary)',
                            marginLeft: '4px'
                          }}
                        >
                          <span>Official Source</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
