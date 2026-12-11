interface RateBucket {
  timestamps: number[];
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, RateBucket>();
const MAX_BUCKETS = 5000;

function cleanupBuckets(now: number, maxAgeMs: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets.entries()) {
    const fresh = bucket.timestamps.filter((t) => now - t < maxAgeMs);
    if (fresh.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = fresh;
    }
  }
}

/**
 * Sliding-window in-memory rate limiter for server-side actions and API endpoints.
 */
export function checkRateLimit(
  namespace: string,
  identifier: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  cleanupBuckets(now, windowMs);

  const key = `${namespace}:${identifier}`;
  const existing = buckets.get(key) ?? { timestamps: [] };
  const validTimestamps = existing.timestamps.filter((t) => now - t < windowMs);

  if (validTimestamps.length >= limit) {
    const oldest = validTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    buckets.set(key, { timestamps: validTimestamps });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  validTimestamps.push(now);
  buckets.set(key, { timestamps: validTimestamps });

  return {
    allowed: true,
    remaining: Math.max(0, limit - validTimestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimit(namespace: string, identifier: string): void {
  buckets.delete(`${namespace}:${identifier}`);
}

export function getClientIpFromHeaders(headersList: Headers): string {
  const forwarded = headersList.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headersList.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}
