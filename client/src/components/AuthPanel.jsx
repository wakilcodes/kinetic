import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

function GoogleLogoSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export default function AuthPanel({ initialMode = 'login', onSuccess }) {
  const {
    login,
    register,
    loginWithGoogle,
    googleConfig
  } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const googleBtnRef = useRef(null);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setSuccessMsg('');
  }, [initialMode]);

  // If real Google Client ID is configured, initialize Google Identity Services button
  useEffect(() => {
    if (!googleConfig?.googleConfigured || !googleConfig?.googleClientId || !googleBtnRef.current) {
      return;
    }

    const scriptId = 'google-gsi-client';
    const renderGoogleBtn = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleConfig.googleClientId,
        callback: async (response) => {
          try {
            setSubmitting(true);
            setError('');
            await loginWithGoogle({ credential: response.credential });
            setSuccessMsg('Signed in with Google.');
            if (onSuccess) onSuccess();
          } catch (err) {
            setError(err.message || 'Google authentication failed.');
          } finally {
            setSubmitting(false);
          }
        }
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: '100%'
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleBtn();
      return;
    }

    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = renderGoogleBtn;
      document.head.appendChild(script);
    }
  }, [googleConfig, loginWithGoogle, onSuccess]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    try {
      setSubmitting(true);
      if (mode === 'signup') {
        await register({ name: name.trim(), email: email.trim(), password });
        setSuccessMsg('Account created! You are now signed in.');
      } else {
        await login({ email: email.trim(), password });
        setSuccessMsg('Welcome back to KineTic Terminal.');
      }
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Authentication error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLocalGoogleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!googleEmail.trim()) {
      setError('Please enter your Google email address.');
      return;
    }
    try {
      setSubmitting(true);
      await loginWithGoogle({
        profile: {
          email: googleEmail.trim(),
          name: googleName.trim() || googleEmail.trim().split('@')[0]
        }
      });
      setGooglePromptOpen(false);
      setSuccessMsg('Signed in with Google account.');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Tabs: Sign In / Create Account */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        backgroundColor: 'var(--bg-surface-alt)',
        padding: '4px',
        borderRadius: '4px',
        border: '1px solid var(--border-subtle)'
      }}>
        <button
          type="button"
          onClick={() => { setMode('login'); setError(''); setGooglePromptOpen(false); }}
          style={{
            padding: '8px 12px',
            borderRadius: '3px',
            border: 'none',
            fontSize: '12px',
            fontWeight: 800,
            cursor: 'pointer',
            backgroundColor: mode === 'login' ? '#000000' : 'transparent',
            color: mode === 'login' ? '#ffffff' : 'var(--text-muted)'
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => { setMode('signup'); setError(''); setGooglePromptOpen(false); }}
          style={{
            padding: '8px 12px',
            borderRadius: '3px',
            border: 'none',
            fontSize: '12px',
            fontWeight: 800,
            cursor: 'pointer',
            backgroundColor: mode === 'signup' ? '#000000' : 'transparent',
            color: mode === 'signup' ? '#ffffff' : 'var(--text-muted)'
          }}
        >
          Create Account
        </button>
      </div>

      {/* Feedback alerts */}
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 12px',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#b91c1c',
          borderRadius: '4px',
          fontSize: '12px',
          fontWeight: 600
        }}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 12px',
          backgroundColor: '#f0fdf4',
          border: '1px solid #bbf7d0',
          color: '#15803d',
          borderRadius: '4px',
          fontSize: '12px',
          fontWeight: 600
        }}>
          <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Email & Password Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {mode === 'signup' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Full Name
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="e.g. Aryan Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '9px 10px 9px 32px',
                  fontSize: '13px',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Email Address
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Mail size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '9px 10px 9px 32px',
                fontSize: '13px',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)'
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Password {mode === 'signup' && <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(min 6 chars)</span>}
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Lock size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              style={{
                width: '100%',
                padding: '9px 36px 9px 32px',
                fontSize: '13px',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)'
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '8px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          style={{
            width: '100%',
            padding: '10px 14px',
            backgroundColor: '#0055aa',
            color: '#ffffff',
            border: 'none',
            borderRadius: '4px',
            fontSize: '13px',
            fontWeight: 800,
            cursor: submitting ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            marginTop: '4px'
          }}
        >
          <span>{submitting ? 'Processing...' : mode === 'signup' ? 'Create Free Account' : 'Sign In to Terminal'}</span>
          <ArrowRight size={14} />
        </button>
      </form>

      {/* Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '11px' }}>
        <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-divider)' }} />
        <span>OR</span>
        <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-divider)' }} />
      </div>

      {/* Google Sign-In Section */}
      {googleConfig?.googleConfigured ? (
        <div ref={googleBtnRef} style={{ width: '100%', display: 'flex', justifyContent: 'center' }} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            disabled={submitting}
            onClick={() => setGooglePromptOpen(!googlePromptOpen)}
            style={{
              width: '100%',
              padding: '9px 14px',
              backgroundColor: '#ffffff',
              color: '#1f2937',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
          >
            <GoogleLogoSvg />
            <span>Continue with Google</span>
          </button>

          {googlePromptOpen && (
            <form
              onSubmit={handleLocalGoogleSubmit}
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Select Google Account (Local OAuth Ready)
              </div>
              <input
                type="email"
                placeholder="your.name@gmail.com"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '12px',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  backgroundColor: 'var(--bg-surface)'
                }}
              />
              <input
                type="text"
                placeholder="Display Name (optional)"
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '12px',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  backgroundColor: 'var(--bg-surface)'
                }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: '7px 10px',
                    backgroundColor: '#000000',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Confirm Google Sign-In
                </button>
                <button
                  type="button"
                  onClick={() => setGooglePromptOpen(false)}
                  style={{
                    padding: '7px 10px',
                    backgroundColor: 'transparent',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                To enable Google Cloud OAuth One-Tap popup in production, set <code>GOOGLE_CLIENT_ID</code> in <code>server/.env</code>.
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
