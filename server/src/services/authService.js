import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

const JWT_SECRET = process.env.JWT_SECRET || 'kinetic-terminal-dev-secret-change-in-prod-2026';
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2), 'utf8');
  }
}

function readUsers() {
  ensureStore();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.users) ? parsed.users : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  ensureStore();
  fs.writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2), 'utf8');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signToken(user) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      name: user.name,
      provider: user.provider,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS
    })
  );
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');

  return `${header}.${payload}.${signature}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    provider: user.provider || 'local',
    avatar: user.avatar || null,
    preferences: user.preferences || {},
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt
  };
}

export function registerUser({ name, email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    const err = new Error('Please enter a valid email address.');
    err.status = 400;
    throw err;
  }
  if (!password || String(password).length < 6) {
    const err = new Error('Password must be at least 6 characters long.');
    err.status = 400;
    throw err;
  }

  const users = readUsers();
  const existing = users.find(u => u.email === cleanEmail);
  if (existing) {
    const err = new Error('An account with this email already exists. Please sign in instead.');
    err.status = 409;
    throw err;
  }

  const { salt, hash } = hashPassword(String(password));
  const now = new Date().toISOString();
  const newUser = {
    id: `usr_${crypto.randomUUID()}`,
    name: cleanName || cleanEmail.split('@')[0],
    email: cleanEmail,
    passwordHash: hash,
    salt,
    provider: 'local',
    avatar: null,
    preferences: {},
    createdAt: now,
    lastLoginAt: now
  };

  users.push(newUser);
  writeUsers(users);

  return {
    user: sanitizeUser(newUser),
    token: signToken(newUser)
  };
}

export function loginUser({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    const err = new Error('Email and password are required.');
    err.status = 400;
    throw err;
  }

  const users = readUsers();
  const user = users.find(u => u.email === cleanEmail);
  if (!user) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  if (user.provider === 'google' && !user.passwordHash) {
    const err = new Error('This account uses Google Sign-In. Please click "Continue with Google".');
    err.status = 401;
    throw err;
  }

  const valid = verifyPassword(String(password), user.salt, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  user.lastLoginAt = new Date().toISOString();
  writeUsers(users);

  return {
    user: sanitizeUser(user),
    token: signToken(user)
  };
}

export async function authenticateWithGoogle({ credential, accessToken, profile }) {
  let verifiedProfile = null;

  // 1. Verify real Google ID Token if provided
  if (credential) {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!verifyRes.ok) {
      const err = new Error('Failed to verify Google ID token.');
      err.status = 401;
      throw err;
    }
    const tokenInfo = await verifyRes.json();
    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    if (expectedClientId && tokenInfo.aud !== expectedClientId) {
      const err = new Error('Google token audience mismatch.');
      err.status = 401;
      throw err;
    }
    verifiedProfile = {
      googleId: tokenInfo.sub,
      email: tokenInfo.email,
      name: tokenInfo.name || tokenInfo.email?.split('@')[0],
      avatar: tokenInfo.picture || null
    };
  } else if (accessToken) {
    // 2. Verify Google OAuth2 access token via userinfo endpoint
    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(5000)
    });
    if (!userRes.ok) {
      const err = new Error('Failed to verify Google access token.');
      err.status = 401;
      throw err;
    }
    const userInfo = await userRes.json();
    verifiedProfile = {
      googleId: userInfo.sub,
      email: userInfo.email,
      name: userInfo.name || userInfo.email?.split('@')[0],
      avatar: userInfo.picture || null
    };
  } else if (profile && !process.env.GOOGLE_CLIENT_ID) {
    // 3. Local development Google Sign-In flow when GOOGLE_CLIENT_ID is not yet configured
    const cleanEmail = String(profile.email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const err = new Error('Please provide a valid Google email address.');
      err.status = 400;
      throw err;
    }
    verifiedProfile = {
      googleId: `local-google-${crypto.createHash('sha256').update(cleanEmail).digest('hex').slice(0, 16)}`,
      email: cleanEmail,
      name: String(profile.name || '').trim() || cleanEmail.split('@')[0],
      avatar: profile.avatar || null
    };
  } else {
    const err = new Error('Google authentication payload is required.');
    err.status = 400;
    throw err;
  }

  const cleanEmail = verifiedProfile.email.toLowerCase();
  const users = readUsers();
  let user = users.find(u => u.email === cleanEmail);
  const now = new Date().toISOString();

  if (!user) {
    user = {
      id: `usr_${crypto.randomUUID()}`,
      name: verifiedProfile.name,
      email: cleanEmail,
      passwordHash: null,
      salt: null,
      provider: 'google',
      googleId: verifiedProfile.googleId,
      avatar: verifiedProfile.avatar,
      preferences: {},
      createdAt: now,
      lastLoginAt: now
    };
    users.push(user);
  } else {
    user.lastLoginAt = now;
    user.googleId = user.googleId || verifiedProfile.googleId;
    if (verifiedProfile.avatar) user.avatar = verifiedProfile.avatar;
    if (!user.name && verifiedProfile.name) user.name = verifiedProfile.name;
  }

  writeUsers(users);
  return {
    user: sanitizeUser(user),
    token: signToken(user)
  };
}

export function getUserById(userId) {
  const users = readUsers();
  const user = users.find(u => u.id === userId);
  return sanitizeUser(user);
}

export function updateUserPreferences(userId, preferences = {}) {
  const users = readUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return null;

  users[idx].preferences = {
    ...(users[idx].preferences || {}),
    ...preferences
  };
  writeUsers(users);
  return sanitizeUser(users[idx]);
}
