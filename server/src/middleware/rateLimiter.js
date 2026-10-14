// In-memory sliding window rate limiter
const ipRequests = new Map();

export function rateLimiter({ windowMs = 60000, max = 100 } = {}) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();

    if (!ipRequests.has(ip)) {
      ipRequests.set(ip, []);
    }

    const timestamps = ipRequests.get(ip).filter(t => now - t < windowMs);
    timestamps.push(now);
    ipRequests.set(ip, timestamps);

    if (timestamps.length > max) {
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please throttle requests.',
        retryAfterMs: windowMs - (now - timestamps[0])
      });
    }

    next();
  };
}
