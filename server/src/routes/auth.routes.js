import { Router } from 'express';
import {
  registerUser,
  loginUser,
  authenticateWithGoogle,
  verifyToken,
  getUserById,
  updateUserPreferences
} from '../services/authService.js';

const router = Router();
const COOKIE_NAME = 'kinetic_token';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  const rawCookie = req.headers.cookie || '';
  const match = rawCookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
}

router.get('/config', (req, res) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || null;
  res.json({
    googleConfigured: Boolean(googleClientId),
    googleClientId
  });
});

router.post('/register', (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const result = registerUser({ name, email, password });
    setAuthCookie(res, result.token);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/login', (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const result = loginUser({ email, password });
    setAuthCookie(res, result.token);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/google', async (req, res, next) => {
  try {
    const { credential, accessToken, profile } = req.body || {};
    const result = await authenticateWithGoogle({ credential, accessToken, profile });
    setAuthCookie(res, result.token);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  res.json({ ok: true, message: 'Logged out successfully' });
});

router.get('/me', (req, res) => {
  const token = extractToken(req);
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const user = getUserById(payload.sub);
  if (!user) {
    return res.status(401).json({ error: 'Session user not found' });
  }

  res.json({ user });
});

router.put('/preferences', (req, res) => {
  const token = extractToken(req);
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const updated = updateUserPreferences(payload.sub, req.body || {});
  if (!updated) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ user: updated });
});

export default router;
