// How often this server instance may call the geocoder (providers/locationiq.ts):
// at least `spacingMs` between calls and at most `perMinute` in any minute,
// so a burst of searches waits its turn instead of tripping the provider's own
// per-second and per-minute limits. A call that would have to wait longer than
// `maxWaitMs` (or the minute is full) is refused instead of queued: the caller
// answers rate_limited and nothing is sent. Nothing is ever retried. Per
// instance only: the provider's 429 still covers several instances at once.
// Plain code with no secrets and an injectable clock, so it can be checked on its own.

export type Pacer = {
  /** Reserves the next call: how many ms to wait before making it, or null when refused. */
  take(): number | null;
};

export function createPacer({
  spacingMs,
  perMinute,
  maxWaitMs,
  now = Date.now,
}: {
  spacingMs: number;
  perMinute: number;
  maxWaitMs: number;
  now?: () => number;
}): Pacer {
  // The earliest time the next call may start, and the start times of the calls in the last minute.
  let next = 0;
  const starts: number[] = [];
  return {
    take() {
      const t = now();
      while (starts.length && t - starts[0] >= 60_000) starts.shift();
      if (starts.length >= perMinute) return null;
      const at = Math.max(t, next);
      if (at - t > maxWaitMs) return null;
      next = at + spacingMs;
      starts.push(at);
      return at - t;
    },
  };
}
