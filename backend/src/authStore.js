import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getConfig } from './config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function ensureStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2), 'utf8');
  }
}

function readUsers() {
  ensureStore();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.users) ? parsed.users : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  ensureStore();
  const tmpFile = `${USERS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify({ users }, null, 2), 'utf8');
  fs.renameSync(tmpFile, USERS_FILE);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signSessionToken(userId) {
  const { authSecret } = getConfig();
  const payload = {
    sub: userId,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', authSecret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const { authSecret } = getConfig();
  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', authSecret)
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encoded));
    if (!payload?.sub || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function todayUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeUsageRecord(rawUsage) {
  const today = todayUtcDate();
  const totalResearchRuns = Number(rawUsage?.totalResearchRuns) || 0;
  if (!rawUsage || rawUsage.date !== today) {
    return {
      date: today,
      researchRuns: 0,
      followupQueries: 0,
      totalResearchRuns,
    };
  }
  return {
    date: today,
    researchRuns: Number(rawUsage.researchRuns) || 0,
    followupQueries: Number(rawUsage.followupQueries) || 0,
    totalResearchRuns,
  };
}

export function buildUsageSummary(user) {
  const cfg = getConfig();
  const normalized = normalizeUsageRecord(user?.usage);
  return {
    date: normalized.date,
    researchRuns: normalized.researchRuns,
    dailyResearchLimit: cfg.dailyResearchLimit,
    remainingResearchRuns: Math.max(0, cfg.dailyResearchLimit - normalized.researchRuns),
    followupQueries: normalized.followupQueries,
    dailyFollowupLimit: cfg.dailyFollowupLimit,
    remainingFollowupQueries: Math.max(0, cfg.dailyFollowupLimit - normalized.followupQueries),
    totalResearchRuns: normalized.totalResearchRuns,
  };
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl || '',
    authProvider: user.authProvider,
    profileCompleted: Boolean(user.profileCompleted),
    profile: {
      role: user.profile?.role || 'Medical Researcher',
      institution: user.profile?.institution || '',
      specialty: user.profile?.specialty || '',
      orcid: user.profile?.orcid || '',
      bio: user.profile?.bio || '',
      preferredSources: Array.isArray(user.profile?.preferredSources)
        ? user.profile.preferredSources
        : ['pubmed', 'who', 'nih'],
    },
    bookmarks: Array.isArray(user.bookmarks) ? user.bookmarks : [],
    usage: buildUsageSummary(user),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  return readUsers().find((u) => u.email === normalized) || null;
}

export function findUserById(id) {
  return readUsers().find((u) => u.id === id) || null;
}

export function createUser({
  email,
  password = null,
  fullName,
  avatarUrl = '',
  authProvider = 'email',
  profile = {},
}) {
  const users = readUsers();
  const normalized = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalized)) {
    const err = new Error('An account with this email already exists.');
    err.status = 409;
    throw err;
  }

  const now = new Date().toISOString();
  const user = {
    id: `usr_${crypto.randomUUID().slice(0, 12)}`,
    email: normalized,
    fullName: fullName.trim(),
    avatarUrl,
    authProvider,
    passwordHash: password ? hashPassword(password) : null,
    profileCompleted: Boolean(profile.institution || profile.specialty || profile.bio),
    profile: {
      role: profile.role || 'Medical Researcher',
      institution: profile.institution || '',
      specialty: profile.specialty || '',
      orcid: profile.orcid || '',
      bio: profile.bio || '',
      preferredSources: Array.isArray(profile.preferredSources)
        ? profile.preferredSources
        : ['pubmed', 'who', 'nih'],
    },
    bookmarks: [],
    createdAt: now,
    updatedAt: now,
  };

  users.push(user);
  writeUsers(users);
  return user;
}

export function upsertGoogleUser({ email, fullName, avatarUrl }) {
  const users = readUsers();
  const normalized = email.trim().toLowerCase();
  const existingIdx = users.findIndex((u) => u.email === normalized);
  const now = new Date().toISOString();

  if (existingIdx !== -1) {
    const existing = users[existingIdx];
    const updated = {
      ...existing,
      fullName: existing.fullName || fullName,
      avatarUrl: existing.avatarUrl || avatarUrl || '',
      updatedAt: now,
    };
    users[existingIdx] = updated;
    writeUsers(users);
    return updated;
  }

  const user = {
    id: `usr_${crypto.randomUUID().slice(0, 12)}`,
    email: normalized,
    fullName: fullName || normalized.split('@')[0],
    avatarUrl: avatarUrl || '',
    authProvider: 'google',
    passwordHash: null,
    profileCompleted: false,
    profile: {
      role: 'Medical Researcher',
      institution: '',
      specialty: '',
      orcid: '',
      bio: '',
      preferredSources: ['pubmed', 'who', 'nih'],
    },
    bookmarks: [],
    createdAt: now,
    updatedAt: now,
  };

  users.push(user);
  writeUsers(users);
  return user;
}

export function updateUserProfile(userId, { fullName, avatarUrl, profile }) {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;

  const current = users[idx];
  const updated = {
    ...current,
    fullName: fullName !== undefined ? fullName.trim() : current.fullName,
    avatarUrl: avatarUrl !== undefined ? avatarUrl.trim() : current.avatarUrl,
    profileCompleted: true,
    profile: {
      ...current.profile,
      ...profile,
    },
    updatedAt: new Date().toISOString(),
  };

  users[idx] = updated;
  writeUsers(users);
  return updated;
}

export function toggleUserBookmark(userId, publication) {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;

  const current = users[idx];
  const existing = Array.isArray(current.bookmarks) ? current.bookmarks : [];
  const key = `${publication.originalUrl || ''}::${publication.publicationTitle || ''}`;
  const foundIdx = existing.findIndex(
    (b) => `${b.originalUrl || ''}::${b.publicationTitle || ''}` === key,
  );

  let nextBookmarks;
  let bookmarked;
  if (foundIdx !== -1) {
    nextBookmarks = existing.filter((_, i) => i !== foundIdx);
    bookmarked = false;
  } else {
    nextBookmarks = [
      {
        ...publication,
        savedAt: new Date().toISOString(),
      },
      ...existing,
    ].slice(0, 50);
    bookmarked = true;
  }

  users[idx] = {
    ...current,
    bookmarks: nextBookmarks,
    updatedAt: new Date().toISOString(),
  };
  writeUsers(users);
  return { bookmarks: nextBookmarks, bookmarked };
}

export function checkAndConsumeResearchQuota(userId) {
  const cfg = getConfig();
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { allowed: false, status: 401, error: 'Authenticated user not found.' };
  }

  const current = users[idx];
  const usage = normalizeUsageRecord(current.usage);
  if (usage.researchRuns >= cfg.dailyResearchLimit) {
    return {
      allowed: false,
      status: 429,
      error: `Daily research limit reached (${cfg.dailyResearchLimit} live investigations per day). Please try again tomorrow.`,
      usage: buildUsageSummary({ ...current, usage }),
    };
  }

  const nextUsage = {
    ...usage,
    researchRuns: usage.researchRuns + 1,
    totalResearchRuns: usage.totalResearchRuns + 1,
  };
  users[idx] = {
    ...current,
    usage: nextUsage,
    updatedAt: new Date().toISOString(),
  };
  writeUsers(users);
  return {
    allowed: true,
    usage: buildUsageSummary(users[idx]),
  };
}

export function checkAndConsumeFollowupQuota(userId) {
  const cfg = getConfig();
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { allowed: false, status: 401, error: 'Authenticated user not found.' };
  }

  const current = users[idx];
  const usage = normalizeUsageRecord(current.usage);
  if (usage.followupQueries >= cfg.dailyFollowupLimit) {
    return {
      allowed: false,
      status: 429,
      error: `Daily follow-up copilot limit reached (${cfg.dailyFollowupLimit} queries per day). Please try again tomorrow.`,
      usage: buildUsageSummary({ ...current, usage }),
    };
  }

  const nextUsage = {
    ...usage,
    followupQueries: usage.followupQueries + 1,
  };
  users[idx] = {
    ...current,
    usage: nextUsage,
    updatedAt: new Date().toISOString(),
  };
  writeUsers(users);
  return {
    allowed: true,
    usage: buildUsageSummary(users[idx]),
  };
}
