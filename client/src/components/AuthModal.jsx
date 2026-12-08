import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthPanel from './AuthPanel.jsx';
import KineTicLogo from './KineTicLogo.jsx';
import { X } from 'lucide-react';

export default function AuthModal() {
  const { authModalOpen, authModalMode, closeAuthModal } = useAuth();

  if (!authModalOpen) return null;

  return (
    <div
      onClick={closeAuthModal}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(3px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '6px',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden'
        }}
      >
        {/* Top Modal Header */}
        <div style={{
          backgroundColor: '#000000',
          color: '#ffffff',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <KineTicLogo height={24} variant="white" />
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>
              {authModalMode === 'signup'
                ? 'Create your KineTic Terminal workspace account'
                : 'Sign in to sync watchlists, alerts & market workspaces'}
            </span>
          </div>
          <button
            onClick={closeAuthModal}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '4px'
            }}
            aria-label="Close authentication modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Content */}
        <div style={{ padding: '20px' }}>
          <AuthPanel initialMode={authModalMode} onSuccess={closeAuthModal} />
        </div>
      </div>
    </div>
  );
}
