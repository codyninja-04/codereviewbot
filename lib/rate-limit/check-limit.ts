import { Redis } from '@upstash/redis';
import { LIMITS } from '../constants';

// Upstash counters, one key per user per month. If Upstash is not configured
// (local dev, or before you provision it) we fall open rather than blocking
// every review, which keeps the app usable out of the box.
let redis: Redis | null = null;

function getRedis(): Redis | null {
  if (redis) return redis;
  const url = process.env.UPSTASH_REDIS_URL;
  const token = process.env.UPSTASH_REDIS_TOKEN;
  if (!url || !token) return null;
  redis = new Redis({ url, token });
  return redis;
}

export type PlanType = 'anonymous' | 'free' | 'pro' | 'team';

export interface RateResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: Date;
}

function monthKey(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function firstOfNextMonth(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

export async function checkRateLimit(
  userId: string,
  planType: PlanType
): Promise<RateResult> {
  const now = new Date();
  const resetAt = firstOfNextMonth(now);
  const limit = LIMITS[planType];

  const client = getRedis();
  // No Redis configured, allow the review and report the full quota as free.
  if (!client) {
    return { allowed: true, remaining: limit, limit, resetAt };
  }

  const key = `reviews:${userId}:${monthKey(now)}`;
  const current = (await client.get<number>(key)) || 0;

  if (current >= limit) {
    return { allowed: false, remaining: 0, limit, resetAt };
  }

  await client.incr(key);
  await client.expireat(key, Math.floor(resetAt.getTime() / 1000));

  return {
    allowed: true,
    remaining: Math.max(0, limit - current - 1),
    limit,
    resetAt,
  };
}

// Read the current count without spending a review, for usage displays.
export async function getUsage(
  userId: string,
  planType: PlanType
): Promise<{ used: number; limit: number; resetAt: Date }> {
  const now = new Date();
  const resetAt = firstOfNextMonth(now);
  const limit = LIMITS[planType];
  const client = getRedis();
  if (!client) return { used: 0, limit, resetAt };
  const key = `reviews:${userId}:${monthKey(now)}`;
  const current = (await client.get<number>(key)) || 0;
  return { used: current, limit, resetAt };
}
