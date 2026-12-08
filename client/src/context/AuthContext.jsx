import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authRegister,
  authLogin,
  authGoogle,
  authLogout,
  authFetchMe,
  authFetchConfig,
  authSavePreferences
} from '../services/api.js';

const AuthContext = createContext(null);
const TOKEN_STORAGE_KEY = 'kinetic_auth_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' | 'signup'
  const [googleConfig, setGoogleConfig] = useState({ googleConfigured: false, googleClientId: null });

  // Restore user session and Google config on mount
  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      try {
        const [me, cfg] = await Promise.all([
          authFetchMe(localStorage.getItem(TOKEN_STORAGE_KEY)),
          authFetchConfig().catch(() => ({ googleConfigured: false, googleClientId: null }))
        ]);
        if (!mounted) return;
        setGoogleConfig(cfg);
        if (me) {
          setUser(me);
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }
    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const handleAuthSuccess = useCallback((data) => {
    if (data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
    }
    if (data?.user) {
      setUser(data.user);
    }
    setAuthModalOpen(false);
    return data;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const data = await authRegister({ name, email, password });
    return handleAuthSuccess(data);
  }, [handleAuthSuccess]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authLogin({ email, password });
    return handleAuthSuccess(data);
  }, [handleAuthSuccess]);

  const loginWithGoogle = useCallback(async (payload) => {
    const data = await authGoogle(payload);
    return handleAuthSuccess(data);
  }, [handleAuthSuccess]);

  const logout = useCallback(async () => {
    try {
      await authLogout();
    } catch {
      // Clear local session even if server request fails
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const syncPreferences = useCallback(async (prefs) => {
    if (!user) return;
    await authSavePreferences(token, prefs).catch(() => {});
  }, [user, token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user),
        authLoading,
        googleConfig,
        authModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        register,
        login,
        loginWithGoogle,
        logout,
        syncPreferences
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
