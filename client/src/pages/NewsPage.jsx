import React, { useState } from 'react';
import NewsWireTable from '../components/NewsWireTable.jsx';
import { Newspaper, Bookmark, Radio, ShieldCheck, Flame } from 'lucide-react';
import { useTerminal } from '../context/TerminalContext.jsx';

export default function NewsPage() {
  const { bookmarks, newsFeed } = useTerminal();
  const [activeTab, setActiveTab] = useState('wire'); // 'wire' | 'bookmarks'

  const bookmarkedArticles = newsFeed.filter(n => bookmarks.includes(n.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* News Terminal Header */}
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
          <Newspaper size={16} style={{ color: 'var(--impact-high)' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              FINANCIAL NEWS TERMINAL & WIRE
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Authorized feeds &bull; RBI Communiques, Global Geopolitics, Central Banks, India Disclosures
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: '3px' }}>
          <button
            onClick={() => setActiveTab('wire')}
            style={{
              fontSize: '11px',
              padding: '3px 8px',
              backgroundColor: activeTab === 'wire' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'wire' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: activeTab === 'wire' ? 700 : 400
            }}
          >
            <Radio size={11} />
            <span>Live Feed</span>
          </button>

          <button
            onClick={() => setActiveTab('bookmarks')}
            style={{
              fontSize: '11px',
              padding: '3px 8px',
              backgroundColor: activeTab === 'bookmarks' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'bookmarks' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: activeTab === 'bookmarks' ? 700 : 400
            }}
          >
            <Bookmark size={11} />
            <span>Saved Stories ({bookmarks.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'wire' ? (
        <NewsWireTable />
      ) : (
        <div className="panel-card">
          <div className="panel-header">
            <span>SAVED STORIES & RESEARCH ARCHIVE</span>
          </div>
          <div className="panel-content">
            {bookmarkedArticles.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                No stories saved yet. Click the bookmark icon next to any headline on the wire to save it here.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {bookmarkedArticles.map(item => (
                  <div
                    key={item.id}
                    style={{
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '2px',
                      padding: '8px',
                      backgroundColor: 'var(--bg-surface)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                        {item.publisher} &bull; {item.category}
                      </span>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '13px', fontWeight: 700, margin: '4px 0', color: 'var(--text-primary)' }}>
                      {item.title}
                    </h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
