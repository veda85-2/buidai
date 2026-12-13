import { Router } from 'express';
import { z } from 'zod';
import {
  checkAndConsumeFollowupQuota,
  checkAndConsumeResearchQuota,
} from '../authStore.js';
import { getConfig } from '../config.js';
import { answerFollowupQuestion, generateResearchReport } from '../evidenceEngine.js';
import {
  MEDICAL_SOURCES,
  SUGGESTED_RESEARCH_QUESTIONS,
  resolveSelectedSources,
} from '../medicalSources.js';
import { acquireUserConcurrency, createUserRateLimiter } from '../rateLimiter.js';
import { investigateSingleSource } from '../tinyfishClient.js';
import { requireAuth } from './auth.js';

const router = Router();
const cfg = getConfig();

const researchBurstLimiter = createUserRateLimiter({
  bucketName: 'research',
  windowMs: 2 * 60 * 1000,
  maxRequests: cfg.rateLimitMaxResearch,
  message:
    'Too many research requests in a short period. Please wait a moment before starting another investigation.',
});

const followupBurstLimiter = createUserRateLimiter({
  bucketName: 'followup',
  windowMs: 5 * 60 * 1000,
  maxRequests: cfg.rateLimitMaxFollowup,
  message:
    'Too many follow-up requests in a short period. Please wait briefly before asking another question.',
});

const researchRequestSchema = z.object({
  query: z.string().trim().min(5, 'Please enter a specific medical research question (at least 5 characters).').max(1000),
  sources: z.array(z.string()).min(1).max(4).optional(),
});

const followupRequestSchema = z.object({
  question: z.string().trim().min(2).max(1000),
  report: z.record(z.string(), z.unknown()),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      }),
    )
    .optional(),
  useLiveTinyFish: z.boolean().optional(),
});

const synthesizeRequestSchema = z.object({
  query: z.string().trim().min(5).max(1000),
  sourceResults: z.array(z.record(z.string(), z.unknown())).min(1),
});

router.get('/health', (_req, res) => {
  const cfg = getConfig();
  res.json({
    ok: true,
    tinyfishConfigured: Boolean(cfg.tinyfishApiKey),
    tinyfishEndpoint: cfg.tinyfishApiUrl,
    llmConfigured: Boolean(cfg.openaiApiKey || cfg.geminiApiKey),
    timestamp: new Date().toISOString(),
  });
});

router.get('/sources', requireAuth, (_req, res) => {
  res.json({
    sources: Object.values(MEDICAL_SOURCES).map(({ id, name, shortName, domain, description }) => ({
      id,
      name,
      shortName,
      domain,
      description,
    })),
    suggestedQuestions: SUGGESTED_RESEARCH_QUESTIONS,
  });
});

function writeSse(res, eventName, payload) {
  if (res.writableEnded) return;
  res.write(`event: ${eventName}\n`);
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function executeResearchPipeline({ query, selectedSources, onProgress, signal }) {
  const startedAt = new Date().toISOString();

  // Run independent credible medical sources concurrently
  const settled = await Promise.allSettled(
    selectedSources.map((source) =>
      investigateSingleSource(
        {
          query,
          source,
          onProgress,
        },
        signal,
      ),
    ),
  );

  const sourceResults = settled.map((item, idx) => {
    if (item.status === 'fulfilled') return item.value;
    const src = selectedSources[idx];
    return {
      sourceId: src.id,
      sourceName: src.name,
      status: 'failed',
      runId: null,
      streamingUrl: null,
      targetUrl: src.buildFallbackUrl(query),
      searchCandidates: [],
      extractionNotes: null,
      publications: [],
      error: item.reason?.message || 'Unexpected error during source extraction.',
    };
  });

  const succeededCount = sourceResults.filter((r) => r.status !== 'failed').length;
  const failedCount = sourceResults.filter((r) => r.status === 'failed').length;

  let overallStatus = 'success';
  if (succeededCount === 0) {
    overallStatus = 'error';
  } else if (failedCount > 0 || sourceResults.some((r) => r.status === 'partial')) {
    overallStatus = 'partial';
  }

  const report =
    succeededCount > 0 ? await generateResearchReport({ query, sourceResults }) : null;

  return {
    id: `res_${Date.now()}`,
    query,
    startedAt,
    completedAt: new Date().toISOString(),
    status: overallStatus,
    succeededCount,
    failedCount,
    sourceResults,
    report,
  };
}

router.post('/research/stream', requireAuth, researchBurstLimiter, async (req, res) => {
  const cfg = getConfig();
  if (!cfg.tinyfishApiKey) {
    return res.status(503).json({
      error: 'TINYFISH_API_KEY is not configured on the backend. Add it to your environment and restart the server.',
    });
  }

  const parsed = researchRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid research request.',
    });
  }

  const releaseConcurrency = acquireUserConcurrency(
    req.user.id,
    cfg.maxConcurrentResearchPerUser,
  );
  if (!releaseConcurrency) {
    return res.status(429).json({
      error: `You already have ${cfg.maxConcurrentResearchPerUser} active research streams running. Please wait for one to finish or cancel it first.`,
    });
  }

  const quota = checkAndConsumeResearchQuota(req.user.id);
  if (!quota.allowed) {
    releaseConcurrency();
    return res.status(quota.status || 429).json({
      error: quota.error,
      usage: quota.usage,
    });
  }

  const { query, sources } = parsed.data;
  const selectedSources = resolveSelectedSources(sources);

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const abortController = new AbortController();
  res.on('close', () => {
    releaseConcurrency();
    if (!res.writableEnded) {
      abortController.abort(new Error('Client closed SSE stream'));
    }
  });

  writeSse(res, 'session_started', {
    query,
    sources: selectedSources.map((s) => ({
      id: s.id,
      name: s.name,
      shortName: s.shortName,
      domain: s.domain,
    })),
    usage: quota.usage,
    startedAt: new Date().toISOString(),
  });

  try {
    const result = await executeResearchPipeline({
      query,
      selectedSources,
      signal: abortController.signal,
      onProgress: (progressEvent) => {
        writeSse(res, 'source_progress', progressEvent);
      },
    });

    if (result.status === 'error') {
      writeSse(res, 'research_error', {
        error: 'All selected medical sources failed to return extractable evidence.',
        result,
        usage: quota.usage,
      });
    } else {
      writeSse(res, 'report_ready', {
        ...result,
        usage: quota.usage,
      });
    }
  } catch (err) {
    writeSse(res, 'research_error', {
      error: err?.message || 'Unexpected backend failure during research.',
      usage: quota.usage,
    });
  } finally {
    releaseConcurrency();
    if (!res.writableEnded) {
      res.end();
    }
  }
});

router.post('/research', requireAuth, researchBurstLimiter, async (req, res) => {
  const cfg = getConfig();
  if (!cfg.tinyfishApiKey) {
    return res.status(503).json({
      error: 'TINYFISH_API_KEY is not configured on the backend.',
    });
  }

  const parsed = researchRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid research request.',
    });
  }

  const releaseConcurrency = acquireUserConcurrency(
    req.user.id,
    cfg.maxConcurrentResearchPerUser,
  );
  if (!releaseConcurrency) {
    return res.status(429).json({
      error: `You already have ${cfg.maxConcurrentResearchPerUser} active research runs in progress.`,
    });
  }

  const quota = checkAndConsumeResearchQuota(req.user.id);
  if (!quota.allowed) {
    releaseConcurrency();
    return res.status(quota.status || 429).json({
      error: quota.error,
      usage: quota.usage,
    });
  }

  const { query, sources } = parsed.data;
  const selectedSources = resolveSelectedSources(sources);

  const abortController = new AbortController();
  res.on('close', () => {
    releaseConcurrency();
    if (!res.writableEnded) {
      abortController.abort(new Error('Client closed request'));
    }
  });

  try {
    const result = await executeResearchPipeline({
      query,
      selectedSources,
      signal: abortController.signal,
    });
    if (result.status === 'error') {
      return res.status(502).json({ ...result, usage: quota.usage });
    }
    return res.json({ ...result, usage: quota.usage });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Research pipeline failed.',
    });
  } finally {
    releaseConcurrency();
  }
});

router.post('/research/synthesize', requireAuth, followupBurstLimiter, async (req, res) => {
  const parsed = synthesizeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid synthesis payload.',
    });
  }

  const { query, sourceResults } = parsed.data;
  const succeededCount = sourceResults.filter((r) => r.status !== 'failed').length;
  const failedCount = sourceResults.filter((r) => r.status === 'failed').length;

  let overallStatus = 'success';
  if (succeededCount === 0) {
    overallStatus = 'error';
  } else if (failedCount > 0 || sourceResults.some((r) => r.status === 'partial')) {
    overallStatus = 'partial';
  }

  try {
    const report =
      succeededCount > 0 ? await generateResearchReport({ query, sourceResults }) : null;
    return res.json({
      id: `res_${Date.now()}`,
      query,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      status: overallStatus,
      succeededCount,
      failedCount,
      sourceResults,
      report,
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Failed to synthesize combined research report.',
    });
  }
});

router.post('/research/followup', requireAuth, followupBurstLimiter, async (req, res) => {
  const parsed = followupRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid follow-up question payload.',
    });
  }

  const quota = checkAndConsumeFollowupQuota(req.user.id);
  if (!quota.allowed) {
    return res.status(quota.status || 429).json({
      error: quota.error,
      usage: quota.usage,
    });
  }

  try {
    const response = await answerFollowupQuestion(parsed.data);
    return res.json({ ...response, usage: quota.usage });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Failed to answer follow-up question.',
    });
  }
});

export default router;
