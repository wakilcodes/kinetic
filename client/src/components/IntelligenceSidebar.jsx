import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Lock,
  Volume2,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function IntelligenceSidebar() {
  const { newsFeed } = useTerminal();
  const navigate = useNavigate();

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [optIn, setOptIn] = useState(false);

  // Latest tab state
  const [latestFilter, setLatestFilter] = useState('all'); // 'all' | 'your'

  // Podcast state
  const [isPlayingPodcast, setIsPlayingPodcast] = useState(false);

  // Video carousel state
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);

  const videos = [
    {
      id: 'v1',
      title: 'RBI Policy Outlook: Inflation Path, Liquidity Windows & Rupee Stability',
      speaker: 'Shaktikanta Das, Former Governor RBI',
      duration: '11:15',
      thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Shaktikanta_Das%2C_IAS_%28cropped%29.jpg/330px-Shaktikanta_Das%2C_IAS_%28cropped%29.jpg'
    },
    {
      id: 'v2',
      title: 'Federal Reserve Rate Trajectory & Treasury Yield Curve Positioning',
      speaker: 'Jerome Powell, Federal Reserve Chair',
      duration: '07:45',
      thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Jerome_H._Powell%2C_Federal_Reserve_Chair_%28cropped%29.jpg/330px-Jerome_H._Powell%2C_Federal_Reserve_Chair_%28cropped%29.jpg'
    },
    {
      id: 'v3',
      title: 'Indian Steel & Infrastructure Capex Acceleration Across Kalinganagar',
      speaker: 'Industrial Metals Desk',
      duration: '05:42',
      thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Tata_Steel_at_Night.jpg/500px-Tata_Steel_at_Night.jpg'
    }
  ];

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
    }
  };

  const currentVideo = videos[activeVideoIndex];

  return (
    <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. Newsletter Box (Screenshot 2) */}
      <div style={{
        backgroundColor: 'var(--bg-sidebar-box)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '10px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            backgroundColor: '#000000',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#38bdf8',
            flexShrink: 0
          }}>
            🏛️
          </div>
          <div>
            <h4 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '15px',
              fontWeight: 800,
              color: 'var(--text-primary)',
              lineHeight: 1.2
            }}>
              Get the Balance of Power newsletter
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.35 }}>
              The latest political news, analysis, charts and dispatches from around the globe.
            </p>
          </div>
        </div>

        <div style={{ fontSize: '11px', color: '#0055aa', marginBottom: '10px', cursor: 'pointer', fontWeight: 600 }}>
          Preview &rarr;
        </div>

        {newsletterSubscribed ? (
          <div style={{
            backgroundColor: '#e6f4ea',
            color: '#055d28',
            padding: '10px',
            borderRadius: '4px',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontWeight: 700
          }}>
            <CheckCircle2 size={16} />
            <span>Subscribed successfully! Welcome to KineTic Intelligence Newsletters.</span>
          </div>
        ) : (
          <form onSubmit={handleNewsletterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="email"
              placeholder="Enter your email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
              style={{
                width: '100%',
                fontSize: '12px',
                padding: '8px 10px',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '2px'
              }}
            />

            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={optIn}
                onChange={(e) => setOptIn(e.target.checked)}
                style={{ marginTop: '2px' }}
              />
              <span>KineTic may send me offers and market intelligence reports.</span>
            </label>

            <button
              type="submit"
              className="btn-pill-black"
              style={{
                width: 'fit-content',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                marginTop: '4px'
              }}
            >
              <span>+ Sign Up</span>
            </button>

            <div style={{ fontSize: '9px', color: 'var(--text-caption)', lineHeight: 1.3, marginTop: '4px' }}>
              By continuing, I agree to the <span style={{ textDecoration: 'underline' }}>Privacy Policy</span> and <span style={{ textDecoration: 'underline' }}>Terms of Service</span>.
            </div>
          </form>
        )}
      </div>

      {/* 2. Top Videos Widget (Screenshot 3) */}
      <div style={{
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        padding: '16px',
        backgroundColor: 'var(--bg-surface)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '15px',
            fontWeight: 800,
            color: 'var(--text-primary)'
          }}>
            Top Videos
          </span>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              onClick={() => setActiveVideoIndex((prev) => (prev > 0 ? prev - 1 : videos.length - 1))}
              style={{ background: 'transparent', border: '1px solid var(--border-subtle)', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ChevronLeft size={12} />
            </button>
            <button
              onClick={() => setActiveVideoIndex((prev) => (prev < videos.length - 1 ? prev + 1 : 0))}
              style={{ background: 'transparent', border: '1px solid var(--border-subtle)', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ChevronRight size={12} />
            </button>
          </div>
        </div>

        {/* Video Thumbnail with Duration badge & Play button */}
        <div style={{ position: 'relative', width: '100%', height: '160px', borderRadius: '4px', overflow: 'hidden', backgroundColor: '#000000' }}>
          <img
            src={currentVideo.thumbnail}
            alt={currentVideo.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }}
          />
          <div style={{
            position: 'absolute',
            bottom: '8px',
            left: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            color: '#ffffff',
            padding: '3px 8px',
            borderRadius: '2px',
            fontSize: '11px',
            fontWeight: 700
          }}>
            <Play size={10} fill="#ffffff" />
            <span>{currentVideo.duration}</span>
          </div>

          <div style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            backgroundColor: 'rgba(0, 85, 170, 0.9)',
            color: '#ffffff',
            padding: '2px 6px',
            borderRadius: '2px',
            fontSize: '9px',
            fontWeight: 800,
            letterSpacing: '0.5px'
          }}>
            KINETIC TV
          </div>
        </div>

        <h4 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '14px',
          fontWeight: 800,
          color: 'var(--text-primary)',
          marginTop: '10px',
          lineHeight: 1.25,
          cursor: 'pointer'
        }}
        onClick={() => navigate('/news')}
        >
          {currentVideo.title}
        </h4>

        {/* Carousel indicators */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '5px', marginTop: '12px' }}>
          {videos.map((_, idx) => (
            <span
              key={idx}
              onClick={() => setActiveVideoIndex(idx)}
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: activeVideoIndex === idx ? 'var(--text-primary)' : 'var(--border-subtle)',
                cursor: 'pointer'
              }}
            />
          ))}
        </div>
      </div>

      {/* 3. Latest Real-Time Feed (Screenshot 3) */}
      <div style={{
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        padding: '16px',
        backgroundColor: 'var(--bg-surface)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '16px',
            fontWeight: 900,
            color: '#d00000',
            letterSpacing: '-0.5px'
          }}>
            Latest
          </span>

          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              onClick={() => setLatestFilter('all')}
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 10px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: latestFilter === 'all' ? '#000000' : 'transparent',
                color: latestFilter === 'all' ? '#ffffff' : 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              All
            </button>
            <button
              onClick={() => setLatestFilter('your')}
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 10px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: latestFilter === 'your' ? '#000000' : 'transparent',
                color: latestFilter === 'your' ? '#ffffff' : 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              Your News
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {newsFeed.slice(0, 5).map((article, idx) => (
            <div
              key={article.id || idx}
              onClick={() => navigate('/news')}
              style={{
                borderBottom: '1px solid var(--border-divider)',
                paddingBottom: '8px',
                cursor: 'pointer'
              }}
            >
              <div style={{ fontSize: '11px', color: '#d00000', fontWeight: 700, marginBottom: '2px' }}>
                {idx === 0 ? '4 min' : idx === 1 ? '18 min' : `${(idx + 1) * 22} min`}
              </div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '13px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                lineHeight: 1.3
              }}>
                {article.title}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Money Stuff Podcast Widget (Screenshot 4) */}
      <div style={{
        backgroundColor: 'var(--bg-sidebar-box)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            backgroundColor: '#ffffff',
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px'
          }}>
            🎙️
          </div>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800 }}>
              KINETIC PODCAST
            </div>
            <h4 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              fontWeight: 800,
              color: 'var(--text-primary)',
              lineHeight: 1.2
            }}>
              Money Stuff Podcast: Release Me From This Demon
            </h4>
          </div>
        </div>

        {/* Audio Player Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '10px',
          backgroundColor: 'var(--bg-surface)',
          padding: '6px 10px',
          borderRadius: '4px',
          border: '1px solid var(--border-subtle)'
        }}>
          <button
            onClick={() => setIsPlayingPodcast(!isPlayingPodcast)}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#000000',
              color: '#ffffff',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            {isPlayingPodcast ? <Pause size={12} fill="#ffffff" /> : <Play size={12} fill="#ffffff" style={{ marginLeft: '1px' }} />}
          </button>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div style={{ height: '4px', width: '100%', backgroundColor: 'var(--border-subtle)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: isPlayingPodcast ? '45%' : '15%', height: '100%', backgroundColor: '#000000', transition: 'width 0.3s' }} />
            </div>
          </div>

          <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            37:57
          </span>
        </div>
      </div>

      {/* 5. News Quiz Widget (Screenshot 5) */}
      <div style={{
        backgroundColor: '#70b32d',
        color: '#000000',
        borderRadius: '4px',
        padding: '16px',
        cursor: 'pointer'
      }}
      onClick={() => navigate('/news')}
      >
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '18px',
          fontWeight: 900,
          lineHeight: 1.1,
          letterSpacing: '-0.5px'
        }}>
          THE NEWS QUIZ FOR RISK-TAKERS
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', fontSize: '12px', fontWeight: 800 }}>
          <span>Pointed News Quiz</span>
          <span>Play Now ▶</span>
        </div>
      </div>
    </aside>
  );
}
