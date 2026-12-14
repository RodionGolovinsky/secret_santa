// Simple in-memory token bucket per key. Good enough for a single-instance VPS deploy.

type Bucket = { tokens: number; updated: number };
const store = new Map<string, Bucket>();

export function rateLimit(key: string, max = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const b = store.get(key) ?? { tokens: max, updated: now };
  const refill = ((now - b.updated) / windowMs) * max;
  b.tokens = Math.min(max, b.tokens + refill);
  b.updated = now;
  if (b.tokens < 1) {
    store.set(key, b);
    return false;
  }
  b.tokens -= 1;
  store.set(key, b);
  return true;
}
