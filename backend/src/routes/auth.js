import { Router } from 'express';
import { z } from 'zod';
import {
  createUser,
  findUserByEmail,
  findUserById,
  sanitizeUser,
  signSessionToken,
  toggleUserBookmark,
  updateUserProfile,
  upsertGoogleUser,
  verifyPassword,
  verifySessionToken,
} from '../authStore.js';
import { getConfig } from '../config.js';
import { createIpRateLimiter } from '../rateLimiter.js';

const router = Router();

const authAttemptLimiter = createIpRateLimiter({
  bucketName: 'auth',
  windowMs: 15 * 60 * 1000,
  maxRequests: 25,
  message: 'Too many authentication attempts. Please wait a few minutes before retrying.',
});

const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  role: z.string().trim().max(80).optional(),
  institution: z.string().trim().max(120).optional(),
  specialty: z.string().trim().max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const googleSchema = z.object({
  credential: z.string().min(20, 'Missing Google ID token credential.'),
});

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  avatarUrl: z.string().trim().max(500).optional(),
  role: z.string().trim().min(2).max(80),
  institution: z.string().trim().max(120).optional().default(''),
  specialty: z.string().trim().max(120).optional().default(''),
  orcid: z.string().trim().max(40).optional().default(''),
  bio: z.string().trim().max(500).optional().default(''),
  preferredSources: z.array(z.string()).min(1).max(4).optional(),
});

const bookmarkSchema = z.object({
  publication: z.object({
    publicationTitle: z.string(),
    sourceName: z.string(),
    publicationDate: z.string().optional(),
    studyType: z.string().optional(),
    studyPopulation: z.string().optional(),
    sampleSize: z.string().optional(),
    keyFindings: z.array(z.string()).optional(),
    limitations: z.string().optional(),
    originalUrl: z.string(),
  }),
});

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const payload = verifySessionToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  const user = findUserById(payload.sub);
  if (!user) {
    return res.status(401).json({ error: 'Session user not found. Please log in again.' });
  }
  req.user = user;
  next();
}

router.get('/config', (_req, res) => {
  const cfg = getConfig();
  res.json({
    googleEnabled: Boolean(cfg.googleClientId),
    googleClientId: cfg.googleClientId || null,
  });
});

router.post('/signup', authAttemptLimiter, (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid signup input.' });
  }

  try {
    const { fullName, email, password, role, institution, specialty } = parsed.data;
    const user = createUser({
      email,
      password,
      fullName,
      authProvider: 'email',
      profile: {
        role: role || 'Medical Researcher',
        institution: institution || '',
        specialty: specialty || '',
      },
    });
    const token = signSessionToken(user.id);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(err?.status || 500).json({ error: err?.message || 'Failed to create account.' });
  }
});

router.post('/login', authAttemptLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login input.' });
  }

  const { email, password } = parsed.data;
  const user = findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (!user.passwordHash) {
    return res.status(401).json({
      error: 'This account uses Google Sign-In. Please continue with Google.',
    });
  }
  if (!verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signSessionToken(user.id);
  return res.json({ token, user: sanitizeUser(user) });
});

router.post('/google', authAttemptLimiter, async (req, res) => {
  const cfg = getConfig();
  if (!cfg.googleClientId) {
    return res.status(503).json({
      error: 'Google Sign-In is not configured on the backend. Add GOOGLE_CLIENT_ID to .env.',
    });
  }

  const parsed = googleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid Google token.' });
  }

  try {
    const verifyResp = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(parsed.data.credential)}`,
    );
    if (!verifyResp.ok) {
      return res.status(401).json({ error: 'Google ID token verification failed.' });
    }
    const tokenInfo = await verifyResp.json();
    if (tokenInfo.aud !== cfg.googleClientId) {
      return res.status(401).json({ error: 'Google token audience mismatch.' });
    }
    if (tokenInfo.email_verified !== 'true' && tokenInfo.email_verified !== true) {
      return res.status(401).json({ error: 'Google account email is not verified.' });
    }

    const user = upsertGoogleUser({
      email: tokenInfo.email,
      fullName: tokenInfo.name || tokenInfo.email.split('@')[0],
      avatarUrl: tokenInfo.picture || '',
    });
    const token = signSessionToken(user.id);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(502).json({ error: err?.message || 'Unable to verify Google Sign-In.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.put('/profile', requireAuth, (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile fields.' });
  }

  const { fullName, avatarUrl, role, institution, specialty, orcid, bio, preferredSources } = parsed.data;
  const updated = updateUserProfile(req.user.id, {
    fullName,
    avatarUrl,
    profile: {
      role,
      institution,
      specialty,
      orcid,
      bio,
      ...(preferredSources ? { preferredSources } : {}),
    },
  });

  if (!updated) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ user: sanitizeUser(updated) });
});

router.post('/bookmarks', requireAuth, (req, res) => {
  const parsed = bookmarkSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid publication bookmark payload.' });
  }
  const result = toggleUserBookmark(req.user.id, parsed.data.publication);
  if (!result) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json(result);
});

router.post('/logout', (_req, res) => {
  res.json({ ok: true });
});

export default router;
