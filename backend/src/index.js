import cors from 'cors';
import express from 'express';
import { getConfig } from './config.js';
import authRouter from './routes/auth.js';
import researchRouter from './routes/research.js';

const config = getConfig();
const app = express();

// Trust first proxy hop (e.g. Render) so IP rate limiting uses real client IP
app.set('trust proxy', 1);

const LOCAL_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

function matchesOriginRule(origin, rule) {
  if (rule === origin) return true;
  if (rule.includes('*')) {
    const escaped = rule
      .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\\\*/g, '[a-zA-Z0-9-]+');
    return new RegExp(`^${escaped}$`).test(origin);
  }
  return false;
}

function isOriginAllowed(origin) {
  const normalized = origin.trim().replace(/\/+$/, '');
  if (LOCAL_DEV_ORIGINS.includes(normalized)) {
    return true;
  }
  if (config.allowedOrigins.length === 0) {
    return false;
  }
  return config.allowedOrigins.some((rule) => matchesOriginRule(normalized, rule));
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      const err = new Error(`Origin ${origin} is not allowed by CORS.`);
      err.status = 403;
      return callback(err);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRouter);
app.use('/api', researchRouter);

app.use((err, _req, res, _next) => {
  res.status(err?.status || 500).json({
    error: err?.message || 'Internal server error',
  });
});

app.listen(config.port, () => {
  if (config.isProduction && config.allowedOrigins.length === 0) {
    console.warn(
      'CORS warning: ALLOWED_ORIGINS is not configured. Set ALLOWED_ORIGINS on Render to allow your Vercel frontend domain.',
    );
  }
  console.log(
    `MediScope AI backend listening on http://localhost:${config.port} (TinyFish key configured: ${Boolean(config.tinyfishApiKey)}, allowedOrigins: ${config.allowedOrigins.length})`,
  );
});
