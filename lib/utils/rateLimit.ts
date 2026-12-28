import type { NextRequest } from 'next/server';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_TRACKED_KEYS = 10_000;

const hits = new Map<string, { count: number; resetAt: number }>();

/**
 * First line of defence against form spam: 5 requests per 10 minutes, per IP and bucket.
 * Counts live in memory, so each server instance has its own. The site-wide limit is
 * the rate limit rule in the Vercel Firewall.
 */
export function isRateLimited(request: NextRequest, bucket: string): boolean {
  // Vercel overwrites x-forwarded-for, so visitors can't spoof it there.
  const ip = request.headers?.get('x-forwarded-for')?.split(',')[0].trim();
  if (!ip) return false;

  const now = Date.now();
  if (hits.size >= MAX_TRACKED_KEYS) {
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
    if (hits.size >= MAX_TRACKED_KEYS) hits.clear();
  }

  const key = `${bucket}:${ip}`;
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}
