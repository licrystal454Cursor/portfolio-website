import { RATE_LIMIT } from "./config";

/** Request timestamps per key. In memory, so limits are per server instance. */
const hits = new Map<string, number[]>();

export function isRateLimited(key: string, now = Date.now()): boolean {
  const cutoff = now - RATE_LIMIT.windowMs;

  for (const [k, times] of hits) {
    if (times[times.length - 1] <= cutoff) hits.delete(k);
  }

  const recent = (hits.get(key) ?? []).filter((time) => time > cutoff);
  if (recent.length >= RATE_LIMIT.max) return true;

  hits.set(key, [...recent, now]);
  return false;
}
