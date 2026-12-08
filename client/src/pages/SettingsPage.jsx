import React, { useState } from 'react';
import { useTerminal } from '../context/TerminalContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { TIMEZONES } from '../utils/dateUtils.js';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import AuthPanel from '../components/AuthPanel.jsx';
import { Settings, Sun, Cloud, CheckCircle2, ShieldCheck, LogOut, UserCheck } from 'lucide-react';

export default function SettingsPage() {
  const {
    timeZone,
    setTimeZone
  } = useTerminal();

  const { user, isAuthenticated, logout } = useAuth();
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    localStorage.clear();
    setResetDone(true);
    setTimeout(() => window.location.reload(), 1000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 className="terminal-section-title">Terminal Settings</h1>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Terminal edition preferences, timezone localization, and live data provider connections
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Account & Authentication Card */}
          <div style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '20px',
            backgroundColor: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} color="#0055aa" />
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  KineTic Account & Authentication
                </h3>
              </div>
              {isAuthenticated && (
                <span style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: '12px',
                  backgroundColor: '#e6f4ea',
                  color: '#055d28',
                  textTransform: 'uppercase'
                }}>
                  Authenticated Session
                </span>
              )}
            </div>

            {isAuthenticated && user ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  padding: '14px',
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderRadius: '4px',
                  border: '1px solid var(--border-divider)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor: '#0055aa',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        fontWeight: 800
                      }}>
                        {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{user.name}</span>
                        <UserCheck size={14} color="#00873c" />
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{user.email}</div>
                      <div style={{ fontSize: '10px', color: '#0055aa', fontWeight: 700, marginTop: '2px', textTransform: 'uppercase' }}>
                        Provider: {user.provider === 'google' ? 'Google Sign-In' : 'Email & Password'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={logout}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '4px',
                      border: '1px solid #d00000',
                      backgroundColor: 'transparent',
                      color: '#d00000',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ maxWidth: '460px' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.4 }}>
                  Sign up or sign in with your email and password, or use Google Sign-In to save your watchlist, custom alerts, and terminal preferences.
                </p>
                <AuthPanel initialMode="signup" />
              </div>
            )}
          </div>

          {/* Display & Timezone */}
          <div style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '20px',
            backgroundColor: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Display & Regional Localization
            </h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '13px' }}>Interface Theme</strong>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>High-Density Light Theme (Institutional Daylight)</div>
              </div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: '4px',
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--text-primary)'
              }}>
                <Sun size={12} color="#f59e0b" />
                <span>Light Theme Active</span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '12px' }}>
              <strong style={{ fontSize: '13px' }}>Local Display Timezone</strong>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Converts all release timestamps and market sessions
              </div>
              <select
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                style={{ width: '100%', fontSize: '12px' }}
              >
                {TIMEZONES.map(tz => (
                  <option key={tz.id} value={tz.id}>{tz.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Cloud Deployment Guide Card */}
          <div style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '20px',
            backgroundColor: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Cloud size={18} color="#0055aa" />
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                1-Click Deployment (Vercel, Render & GitHub)
              </h3>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              This project is production-ready for deployment to Vercel, Netlify, or Render.
            </p>

            <div style={{
              backgroundColor: 'var(--bg-surface-alt)',
              padding: '12px',
              borderRadius: '4px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px'
            }}>
              <div># Deploy to Vercel (Frontend):</div>
              <div style={{ color: '#0055aa', fontWeight: 700 }}>cd client && npx vercel</div>
              <div style={{ marginTop: '8px' }}># Or push to GitHub and connect repository to Vercel/Render!</div>
            </div>
          </div>

          {/* Reset Defaults */}
          <div style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '20px',
            backgroundColor: 'var(--bg-surface)'
          }}>
            <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#d00000', marginBottom: '8px' }}>
              Reset Saved Terminal Data
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Clears custom watchlist, saved bookmarks, and custom alert rules.
            </p>
            <button
              onClick={handleReset}
              style={{
                color: '#d00000',
                border: '1px solid #d00000',
                backgroundColor: 'transparent',
                padding: '6px 14px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Reset All Saved Data
            </button>
            {resetDone && <span style={{ marginLeft: '10px', color: '#00873c', fontSize: '12px', fontWeight: 700 }}>Resetting...</span>}
          </div>
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
