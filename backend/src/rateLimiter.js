const ipBuckets = new Map();
const userBuckets = new Map();
const activeUserStreams = new Map();

function pruneAndRecord(map, key, windowMs, maxRequests) {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (map.get(key) || []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    map.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(now);
  map.set(key, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export function createIpRateLimiter({ bucketName, windowMs, maxRequests, message }) {
  return (req, res, next) => {
    const key = `${bucketName}:${getClientIp(req)}`;
    const result = pruneAndRecord(ipBuckets, key, windowMs, maxRequests);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
      return res.status(429).json({
        error: message || 'Too many requests. Please wait before trying again.',
        retryAfterSeconds: result.retryAfterSeconds,
      });
    }
    return next();
  };
}

export function createUserRateLimiter({ bucketName, windowMs, maxRequests, message }) {
  return (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const key = `${bucketName}:${userId}`;
    const result = pruneAndRecord(userBuckets, key, windowMs, maxRequests);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
      return res.status(429).json({
        error: message || 'Rate limit exceeded for your account. Please try again shortly.',
        retryAfterSeconds: result.retryAfterSeconds,
      });
    }
    return next();
  };
}

export function acquireUserConcurrency(userId, maxConcurrent = 2) {
  const current = activeUserStreams.get(userId) || 0;
  if (current >= maxConcurrent) {
    return null;
  }
  activeUserStreams.set(userId, current + 1);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const count = activeUserStreams.get(userId) || 1;
    if (count <= 1) {
      activeUserStreams.delete(userId);
    } else {
      activeUserStreams.set(userId, count - 1);
    }
  };
}
