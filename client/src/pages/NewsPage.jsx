import React, { useState } from 'react';
import NewsWireTable from '../components/NewsWireTable.jsx';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { useTerminal } from '../context/TerminalContext.jsx';
import { Newspaper, Radio, Bookmark, Sparkles } from 'lucide-react';

export default function NewsPage() {
  const { bookmarks, newsFeed } = useTerminal();
  const [activeTab, setActiveTab] = useState('wire');

  const categories = ['Top Stories', 'Central Banks', 'Markets', 'Politics', 'Tech', 'Deals', 'Commodities'];
  const [selectedCat, setSelectedCat] = useState('Top Stories');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Section Title */}
      <div>
        <h1 className="terminal-section-title">Financial News Wire</h1>
        <div className="terminal-subnav-links">
          {categories.map(cat => (
            <span
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`terminal-subnav-link ${selectedCat === cat ? 'active' : ''}`}
            >
              {cat}
            </span>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Wire Navigation Mode */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-divider)', paddingBottom: '12px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setActiveTab('wire')}
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '5px 14px',
                  borderRadius: '16px',
                  backgroundColor: activeTab === 'wire' ? '#000000' : 'transparent',
                  color: activeTab === 'wire' ? '#ffffff' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer'
                }}
              >
                ● Real-Time Wire Feed
              </button>

              <button
                onClick={() => setActiveTab('bookmarks')}
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '5px 14px',
                  borderRadius: '16px',
                  backgroundColor: activeTab === 'bookmarks' ? '#000000' : 'transparent',
                  color: activeTab === 'bookmarks' ? '#ffffff' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer'
                }}
              >
                Saved Articles ({bookmarks.length})
              </button>
            </div>

            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Source: Financial Wire & Authorized Communiques
            </div>
          </div>

          {activeTab === 'wire' ? (
            <NewsWireTable externalCategory={selectedCat} />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {bookmarks.length === 0 ? (
                <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No saved articles yet. Click the bookmark icon on any headline to save stories to your reading list.
                </div>
              ) : (
                newsFeed.filter(n => bookmarks.includes(n.id)).map(art => (
                  <div key={art.id} style={{ borderBottom: '1px solid var(--border-divider)', paddingBottom: '14px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--color-byline)', fontWeight: 700, marginBottom: '2px' }}>
                      {art.publisher}
                    </div>
                    <h3 className="terminal-headline-card" style={{ fontSize: '16px', marginBottom: '6px' }}>
                      {art.title}
                    </h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {art.summary}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Rail */}
        <IntelligenceSidebar />
      </div>
    </div>
  );
}
