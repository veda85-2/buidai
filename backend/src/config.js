import crypto from 'node:crypto';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(backendRoot, '..');

// Load .env from repo root and backend directory without overriding pre-set process.env values
dotenv.config({ path: path.join(repoRoot, '.env'), override: false });
dotenv.config({ path: path.join(backendRoot, '.env'), override: false });

export const DEFAULT_TINYFISH_AGENT_URL = 'https://agent.tinyfish.ai';
export const DEFAULT_TINYFISH_SEARCH_URL = 'https://api.search.tinyfish.ai';
export const DEFAULT_TINYFISH_FETCH_URL = 'https://api.fetch.tinyfish.ai';

let cachedDevSecret = null;

function resolveAuthSecret() {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret) return envSecret;
  if (cachedDevSecret) return cachedDevSecret;

  const dataDir = path.join(backendRoot, 'data');
  const secretFile = path.join(dataDir, '.auth_secret');
  try {
    if (fs.existsSync(secretFile)) {
      const stored = fs.readFileSync(secretFile, 'utf8').trim();
      if (stored.length >= 32) {
        cachedDevSecret = stored;
        return cachedDevSecret;
      }
    }
    fs.mkdirSync(dataDir, { recursive: true });
    cachedDevSecret = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretFile, cachedDevSecret, 'utf8');
    return cachedDevSecret;
  } catch {
    cachedDevSecret = crypto.randomBytes(32).toString('hex');
    return cachedDevSecret;
  }
}

function parseAllowedOrigins() {
  const raw = [process.env.ALLOWED_ORIGINS || '', process.env.FRONTEND_URL || '']
    .filter(Boolean)
    .join(',');

  return Array.from(
    new Set(
      raw
        .split(',')
        .map((item) => item.trim().replace(/\/+$/, ''))
        .filter(Boolean),
    ),
  );
}

export function getConfig() {
  const rawApiUrl = process.env.TINYFISH_API_URL?.trim() || '';
  const tinyfishApiKey = process.env.TINYFISH_API_KEY?.trim() || '';
  const openaiApiKey = process.env.OPENAI_API_KEY?.trim() || '';
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const googleClientId =
    process.env.GOOGLE_CLIENT_ID?.trim() || process.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';

  return {
    port: Number(process.env.PORT) || 3001,
    isProduction: process.env.NODE_ENV === 'production',
    tinyfishApiKey,
    tinyfishApiUrl: rawApiUrl || DEFAULT_TINYFISH_AGENT_URL,
    hasCustomTinyfishUrl: Boolean(rawApiUrl),
    openaiApiKey,
    geminiApiKey,
    googleClientId,
    allowedOrigins: parseAllowedOrigins(),
    authSecret: resolveAuthSecret(),
    dailyResearchLimit: Math.max(1, Number(process.env.DAILY_RESEARCH_LIMIT) || 15),
    dailyFollowupLimit: Math.max(1, Number(process.env.DAILY_FOLLOWUP_LIMIT) || 40),
    rateLimitMaxResearch: Math.max(1, Number(process.env.RATE_LIMIT_MAX_RESEARCH) || 3),
    rateLimitMaxFollowup: Math.max(1, Number(process.env.RATE_LIMIT_MAX_FOLLOWUP) || 15),
    maxConcurrentResearchPerUser: Math.max(
      1,
      Number(process.env.MAX_CONCURRENT_RESEARCH_PER_USER) || 2,
    ),
  };
}
