import dotenv from 'dotenv';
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

export function getConfig() {
  const rawApiUrl = process.env.TINYFISH_API_URL?.trim() || '';
  const tinyfishApiKey = process.env.TINYFISH_API_KEY?.trim() || '';
  const openaiApiKey = process.env.OPENAI_API_KEY?.trim() || '';
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';

  return {
    port: Number(process.env.PORT) || 3001,
    tinyfishApiKey,
    tinyfishApiUrl: rawApiUrl || DEFAULT_TINYFISH_AGENT_URL,
    hasCustomTinyfishUrl: Boolean(rawApiUrl),
    openaiApiKey,
    geminiApiKey,
  };
}
