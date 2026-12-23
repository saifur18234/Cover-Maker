/**
 * Minimal in-memory fixed-window rate limiter for sensitive endpoints.
 * Per-instance only (not shared across serverless instances) — it is a
 * best-effort abuse guard, not a hard security boundary.
 */
const windows = new Map<string, { count: number; resetAt: number }>();

export function rateLimitExceeded(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const entry = windows.get(key);

  if (!entry || entry.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  entry.count += 1;
  return entry.count > limit;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
