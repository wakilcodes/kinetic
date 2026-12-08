import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { formatInTimezone } from '../utils/dateUtils.js';
import {
  Bookmark,
  ExternalLink,
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Radio,
  LayoutGrid,
  List,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  Globe,
  Share2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = [
  'All',
  'Breaking news',
  'Central banks',
  'Stock markets',
  'Company earnings',
  'Geopolitics',
  'Wars and conflicts',
  'India government and policy',
  'Inflation and interest rates',
  'Global economy',
  'Forex',
  'Commodities'
];

const FALLBACK_POSTER = 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/BSE_logo.svg/330px-BSE_logo.svg.png';

function isLogoImage(item, src) {
  if (item?.imageType === 'logo') return true;
  if (!src) return true;
  const lower = src.toLowerCase();
  return lower.includes('.svg') || lower.includes('s2/favicons') || lower.includes('bse_logo');
}

export default function NewsWireTable({ limit, externalCategory }) {
  const {
    newsFeed,
    timeZone,
    bookmarks,
    toggleBookmark,
    isBookmarked,
    refreshAllData,
    connectionStatus
  } = useTerminal();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('rich'); // 'rich' (posters + summaries) or 'compact' (terminal wire)
  const [expandedNews, setExpandedNews] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();

  const toggleExpand = (id) => {
    setExpandedNews(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshAllData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const getRelativeTime = (isoDate) => {
    try {
      const diffMs = Date.now() - new Date(isoDate).getTime();
      const diffMins = Math.floor(diffMs / (60 * 1000));
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return `${Math.floor(diffHours / 24)}d ago`;
    } catch {
      return 'Recent';
    }
  };

  let filtered = newsFeed.filter(item => {
    const activeCat = externalCategory && externalCategory !== 'Top Stories' ? externalCategory : selectedCategory;
    if (activeCat !== 'All' && activeCat !== 'Top Stories') {
      const catNeedle = activeCat.toLowerCase();
      const itemCat = (item.category || '').toLowerCase();
      const itemTitle = (item.title || '').toLowerCase();
      const match =
        itemCat.includes(catNeedle) ||
        (catNeedle === 'markets' && (itemCat.includes('stock') || itemCat.includes('forex') || itemCat.includes('market'))) ||
        (catNeedle === 'politics' && (itemCat.includes('geopolitics') || itemCat.includes('government'))) ||
        (catNeedle === 'tech' && (itemTitle.includes('ai') || itemTitle.includes('tech') || itemTitle.includes('nvidia') || itemTitle.includes('cyber'))) ||
        (catNeedle === 'deals' && (itemTitle.includes('ipo') || itemTitle.includes('deal') || itemTitle.includes('merger') || itemCat.includes('earnings')));
      if (!match) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(q);
      const matchSummary = item.summary?.toLowerCase().includes(q);
      const matchPub = item.publisher?.toLowerCase().includes(q);
      const matchInstruments = item.relatedInstruments?.some(inst => inst.toLowerCase().includes(q));
      if (!matchTitle && !matchSummary && !matchPub && !matchInstruments) return false;
    }
    return true;
  });

  if (limit) {
    filtered = filtered.slice(0, limit);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* 1. Real-time Status & View Controls Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        backgroundColor: 'var(--bg-surface-alt)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        padding: '10px 14px'
      }}>
        {/* Real-time Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: connectionStatus === 'connected' ? '#22c55e' : '#f59e0b',
              boxShadow: connectionStatus === 'connected' ? '0 0 8px #22c55e' : 'none'
            }} />
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 800,
              color: 'var(--text-primary)',
              letterSpacing: '0.5px'
            }}>
              {connectionStatus === 'connected' ? 'REAL-TIME LIVE STREAM ACTIVE' : 'REAL-TIME DEMO STREAM'}
            </span>
          </div>

          <span style={{ color: 'var(--border-subtle)' }}>|</span>

          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Showing <strong>{filtered.length}</strong> stories with posters & intelligence
          </span>
        </div>

        {/* View Switcher & Refresh */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* View Toggle */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-app)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '2px'
          }}>
            <button
              onClick={() => setViewMode('rich')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: 700,
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
                backgroundColor: viewMode === 'rich' ? '#000000' : 'transparent',
                color: viewMode === 'rich' ? '#ffffff' : 'var(--text-muted)'
              }}
              title="Rich cards with story posters and full summaries"
            >
              <LayoutGrid size={12} />
              <span>Rich Posters</span>
            </button>

            <button
              onClick={() => setViewMode('compact')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: 700,
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
                backgroundColor: viewMode === 'compact' ? '#000000' : 'transparent',
                color: viewMode === 'compact' ? '#ffffff' : 'var(--text-muted)'
              }}
              title="Compact single-line wire stream"
            >
              <List size={12} />
              <span>Compact Wire</span>
            </button>
          </div>

          {/* Sync Button */}
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 10px',
              fontSize: '11px',
              fontWeight: 700,
              backgroundColor: 'var(--bg-app)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '4px',
              color: 'var(--text-primary)',
              cursor: 'pointer'
            }}
            title="Fetch latest published stories immediately"
          >
            <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>
      </div>

      {/* 2. Category Filter Pills & Search Input */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        borderBottom: '1px solid var(--border-divider)',
        paddingBottom: '10px'
      }}>
        {/* Horizontal scrollable pills */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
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
                padding: '4px 12px',
                borderRadius: '14px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: selectedCategory === cat ? '#000000' : 'transparent',
                color: selectedCategory === cat ? '#ffffff' : 'var(--text-muted)',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Live Search Input */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', minWidth: '220px' }}>
          <Search size={13} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search stories, topics, tickers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              paddingLeft: '30px',
              paddingRight: '12px',
              paddingTop: '6px',
              paddingBottom: '6px',
              width: '100%',
              fontSize: '12px',
              borderRadius: '4px',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-primary)'
            }}
          />
        </div>
      </div>

      {/* 3. News Feed Rendering */}
      {filtered.length === 0 ? (
        <div style={{
          padding: '48px 24px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          backgroundColor: 'var(--bg-surface-alt)',
          borderRadius: '4px',
          fontSize: '13px'
        }}>
          No financial stories found matching your filter criteria. Try selecting "All" or clearing the search query.
        </div>
      ) : viewMode === 'rich' ? (
        /* ================== RICH STORY POSTER & SUMMARY VIEW ================== */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {filtered.map((item, idx) => {
            const bookmarked = isBookmarked(item.id);
            const isLive = idx === 0;
            const posterSrc = item.imageUrl || FALLBACK_POSTER;
            const isLogo = isLogoImage(item, posterSrc);

            return (
              <article
                key={item.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '220px 1fr',
                  gap: '18px',
                  backgroundColor: 'var(--bg-surface)',
                  border: isLive ? '1px solid rgba(0, 85, 170, 0.4)' : '1px solid var(--border-divider)',
                  borderRadius: '4px',
                  padding: '16px',
                  position: 'relative',
                  boxShadow: isLive ? '0 2px 12px rgba(0, 85, 170, 0.08)' : 'none',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                {/* Poster / Image Column */}
                <div style={{
                  position: 'relative',
                  width: '100%',
                  height: '145px',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  backgroundColor: isLogo ? '#f8fafc' : '#111111',
                  border: isLogo ? '1px solid var(--border-subtle)' : 'none',
                  padding: isLogo ? '18px' : '0',
                  boxSizing: 'border-box',
                  flexShrink: 0
                }}>
                  <img
                    src={posterSrc}
                    alt={item.title}
                    title={item.imageCredit || item.publisher}
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = FALLBACK_POSTER;
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: isLogo ? 'contain' : 'cover',
                      objectPosition: 'center top',
                      display: 'block'
                    }}
                  />

                  {/* Top Overlay Badge: Publisher or LIVE */}
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: isLive ? '#d00000' : 'rgba(0, 0, 0, 0.75)',
                    color: '#ffffff',
                    padding: '2px 7px',
                    borderRadius: '2px',
                    fontSize: '10px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    backdropFilter: 'blur(4px)'
                  }}>
                    {isLive && <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#ffffff' }} />}
                    <span>{isLive ? 'LIVE' : (item.publisher?.split('/')[0]?.trim() || 'FINANCE')}</span>
                  </div>

                  {/* Time Badge Overlay */}
                  <div style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    backgroundColor: 'rgba(0, 0, 0, 0.75)',
                    color: '#ffffff',
                    padding: '2px 6px',
                    borderRadius: '2px',
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    backdropFilter: 'blur(4px)'
                  }}>
                    {getRelativeTime(item.publishedAt)}
                  </div>
                </div>

                {/* Content & Details Column */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                  <div>
                    {/* Category kicker & Sentiment Badges */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        color: '#0055aa',
                        letterSpacing: '0.5px'
                      }}>
                        {item.category || 'MARKET NEWS'}
                      </span>

                      <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>&bull;</span>

                      <span style={{
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {formatInTimezone(item.publishedAt, timeZone, 'time')}
                      </span>

                      {/* Sentiment pill */}
                      {item.sentiment && (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: '10px',
                          backgroundColor: item.sentiment === 'bullish'
                            ? 'rgba(34, 197, 94, 0.12)'
                            : item.sentiment === 'bearish'
                              ? 'rgba(239, 68, 68, 0.12)'
                              : 'rgba(156, 163, 175, 0.12)',
                          color: item.sentiment === 'bullish'
                            ? '#16a34a'
                            : item.sentiment === 'bearish'
                              ? '#dc2626'
                              : 'var(--text-muted)'
                        }}>
                          {item.sentiment === 'bullish' && <TrendingUp size={11} />}
                          {item.sentiment === 'bearish' && <TrendingDown size={11} />}
                          {item.sentiment === 'neutral' && <Minus size={11} />}
                          <span>{item.sentiment.toUpperCase()}</span>
                        </span>
                      )}

                      {/* Impact pill */}
                      {item.impact && (
                        <span style={{
                          fontSize: '9px',
                          fontWeight: 800,
                          padding: '1px 5px',
                          borderRadius: '2px',
                          backgroundColor: item.impact === 'high' ? 'rgba(208, 0, 0, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                          color: item.impact === 'high' ? '#d00000' : '#b45309'
                        }}>
                          {item.impact.toUpperCase()} IMPACT
                        </span>
                      )}
                    </div>

                    {/* Headline */}
                    <h3
                      onClick={() => item.url && item.url !== '#' ? window.open(item.url, '_blank') : null}
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '16px',
                        fontWeight: 800,
                        lineHeight: 1.3,
                        color: 'var(--text-primary)',
                        cursor: item.url && item.url !== '#' ? 'pointer' : 'default',
                        marginBottom: '8px'
                      }}
                      className="hover-underline"
                    >
                      {item.title}
                    </h3>

                    {/* Rich Detailed Summary */}
                    <p style={{
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.5,
                      margin: 0,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {item.summary}
                    </p>
                  </div>

                  {/* Bottom Strip: Related Instruments & Actions */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    borderTop: '1px solid var(--border-divider)',
                    paddingTop: '10px',
                    marginTop: '4px'
                  }}>
                    {/* Related Instruments */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Instruments:
                      </span>
                      {(item.relatedInstruments || ['NIFTY 50']).map(inst => (
                        <button
                          key={inst}
                          onClick={() => navigate('/markets')}
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            fontFamily: 'var(--font-mono)',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            backgroundColor: 'var(--bg-surface-alt)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                            cursor: 'pointer'
                          }}
                          title={`View ${inst} in Market Scanner`}
                        >
                          {inst}
                        </button>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {/* Read Full Article External Link */}
                      {item.url && item.url !== '#' && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#0055aa',
                            textDecoration: 'none'
                          }}
                        >
                          <span>Original Article</span>
                          <ExternalLink size={11} />
                        </a>
                      )}

                      {/* AI Market Impact Engine */}
                      <button
                        onClick={() => navigate('/impact-intelligence', { state: { newsItem: item } })}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          fontSize: '11px',
                          fontWeight: 700,
                          backgroundColor: 'rgba(0, 85, 170, 0.08)',
                          color: '#0055aa',
                          border: '1px solid rgba(0, 85, 170, 0.25)',
                          borderRadius: '3px',
                          cursor: 'pointer'
                        }}
                        title="Run AI scenario and macro transmission analysis on this story"
                      >
                        <Sparkles size={12} />
                        <span>AI Analysis</span>
                      </button>

                      {/* Bookmark Button */}
                      <button
                        onClick={() => toggleBookmark(item.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          padding: '4px 6px',
                          border: 'none',
                          background: 'transparent',
                          color: bookmarked ? '#eab308' : 'var(--text-muted)',
                          cursor: 'pointer'
                        }}
                        title={bookmarked ? 'Saved to bookmarks' : 'Save article'}
                      >
                        <Bookmark size={14} fill={bookmarked ? '#eab308' : 'none'} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* ================== COMPACT TERMINAL ROW VIEW ================== */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          {filtered.map((item, idx) => {
            const bookmarked = isBookmarked(item.id);
            const isExpanded = !!expandedNews[item.id];
            const isLive = idx === 0;

            return (
              <div
                key={item.id}
                style={{
                  borderBottom: '1px solid var(--border-divider)',
                  paddingBottom: '8px',
                  paddingTop: '6px'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      color: isLive ? '#d00000' : 'var(--text-muted)',
                      fontWeight: 800,
                      flexShrink: 0
                    }}>
                      {isLive ? 'LIVE' : formatInTimezone(item.publishedAt, timeZone, 'short-time')}
                    </span>

                    <span style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      color: '#0055aa',
                      flexShrink: 0,
                      textTransform: 'uppercase'
                    }}>
                      {item.publisher?.split('/')[0]?.trim()}
                    </span>

                    <span
                      onClick={() => toggleExpand(item.id)}
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        lineHeight: 1.25,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      title={item.title}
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
                      title="Analyze with AI"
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
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr',
                    gap: '12px'
                  }}>
                    <img
                      src={item.imageUrl || FALLBACK_POSTER}
                      alt={item.title}
                      style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '3px' }}
                      onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_POSTER; }}
                    />
                    <div>
                      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0, marginBottom: '6px' }}>
                        {item.summary}
                      </p>
                      {item.url && item.url !== '#' && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '11px', color: '#0055aa', fontWeight: 700 }}
                        >
                          Read full article on original site &rarr;
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
