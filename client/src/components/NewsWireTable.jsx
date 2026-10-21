import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone } from '../utils/dateUtils.js';
import {
  Bookmark,
  ExternalLink,
  Search,
  Sparkles,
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

export default function NewsWireTable({ limit }) {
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Category Pills & Search */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        borderBottom: '1px solid var(--border-divider)',
        paddingBottom: '8px'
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
                padding: '3px 10px',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: selectedCategory === cat ? '#000000' : 'transparent',
                color: selectedCategory === cat ? '#ffffff' : 'var(--text-muted)',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={12} style={{ position: 'absolute', left: '8px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search Bloomberg Wire..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              paddingLeft: '26px',
              width: '160px',
              fontSize: '11px'
            }}
          />
        </div>
      </div>

      {/* News Feed Stream */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
      }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
            No financial stories found for selected category.
          </div>
        ) : (
          filtered.map((item, idx) => {
            const bookmarked = isBookmarked(item.id);
            const isExpanded = !!expandedNews[item.id];

            return (
              <div
                key={item.id}
                style={{
                  borderBottom: '1px solid var(--border-divider)',
                  paddingBottom: '10px',
                  paddingTop: '4px'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      color: idx === 0 ? '#d00000' : 'var(--text-muted)',
                      fontWeight: 700,
                      flexShrink: 0
                    }}>
                      {idx === 0 ? 'LIVE' : formatInTimezone(item.publishedAt, timeZone, 'short-time')}
                    </span>

                    <span style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      color: '#0055aa',
                      flexShrink: 0,
                      textTransform: 'uppercase'
                    }}>
                      {item.publisher.split('/')[0].trim()}
                    </span>

                    <span
                      onClick={() => toggleExpand(item.id)}
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '14px',
                        fontWeight: 800,
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        lineHeight: 1.25
                      }}
                    >
                      {item.title}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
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
                      <Bookmark size={13} fill={bookmarked ? '#eab308' : 'none'} />
                    </button>

                    <button
                      onClick={() => navigate('/impact-intelligence', { state: { newsItem: item } })}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '1px',
                        cursor: 'pointer',
                        color: '#0055aa'
                      }}
                      title="Analyze with AI Market Impact"
                    >
                      <Sparkles size={13} />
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
                      {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{
                    marginTop: '8px',
                    padding: '12px 14px',
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderRadius: '4px',
                    fontSize: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}>
                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
                      {item.summary}
                    </p>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      borderTop: '1px solid var(--border-divider)',
                      paddingTop: '6px',
                      marginTop: '4px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>Published: {formatInTimezone(item.publishedAt, timeZone, 'datetime')}</span>
                        <span>&bull;</span>
                        <span>Category: <strong style={{ color: 'var(--text-primary)' }}>{item.category}</strong></span>
                      </div>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          color: '#0055aa',
                          fontWeight: 700
                        }}
                      >
                        <span>Official Story Link</span>
                        <ExternalLink size={10} />
                      </a>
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
