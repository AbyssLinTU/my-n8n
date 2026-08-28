import type { Request, Response, NextFunction } from 'express';
import redisClient from '../utils/redis.js';

interface RateLimitOptions {
  limit?: number;
  windowSeconds?: number;
}

export const rateLimiter = (options: RateLimitOptions = {}) => {
  const limit = options.limit || 60;
  const windowSeconds = options.windowSeconds || 60;

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const identifikate = req.user?.id || req.ip || 'anonymous';
      const key = `rate_limit:${identifikate}:${req.method}:${req.path}`;
      const count = await redisClient.incr(key);

      if (count === 1) {
        await redisClient.expire(key, windowSeconds);
      }

      if (count > limit) {
        res.status(429).json({ error: 'Too many requests' });
        return;
      }

      res.setHeader('X-RateLimit-Limit', String(limit));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - count)));

      next();
    } catch (error) {
      console.error('Rate Limiter Error:', error);
      next();
    }
  };
};

export default rateLimiter;