import type { ServerResponse } from "node:http";

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 60;

export const applySecurityHeaders = (response: ServerResponse): void => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("Content-Security-Policy", "default-src 'none'");
  response.setHeader("Cache-Control", "no-store");
};

export const createRateLimiter = (limit = MAX_REQUESTS_PER_WINDOW) => {
  const requestCounts = new Map<string, number>();
  let windowStartedAt = Date.now();

  return (clientId: string): boolean => {
    if (Date.now() - windowStartedAt >= WINDOW_MS) {
      requestCounts.clear();
      windowStartedAt = Date.now();
    }
    const count = (requestCounts.get(clientId) ?? 0) + 1;
    requestCounts.set(clientId, count);
    return count <= limit;
  };
};
