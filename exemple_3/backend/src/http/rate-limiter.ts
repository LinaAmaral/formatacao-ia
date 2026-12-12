const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_REQUESTS = 60;
const MAX_TRACKED_CLIENTS = 10_000;

interface RateLimiterOptions {
    windowMs?: number;
    maxRequests?: number;
}

interface ClientWindow {
    startedAt: number;
    requestCount: number;
}

export default class RateLimiter {
    private readonly windowMs: number;
    private readonly maxRequests: number;
    private readonly windows = new Map<string, ClientWindow>();

    constructor({ windowMs = DEFAULT_WINDOW_MS, maxRequests = DEFAULT_MAX_REQUESTS }: RateLimiterOptions = {}) {
        this.windowMs = windowMs;
        this.maxRequests = maxRequests;
    }

    hasExceededLimit(clientId: string): boolean {
        const clientWindow = this.windows.get(clientId);
        if (!clientWindow) return false;
        if (this.isExpired(clientWindow)) return false;
        return clientWindow.requestCount >= this.maxRequests;
    }

    registerRequest(clientId: string): void {
        this.pruneWhenTooLarge();
        const clientWindow = this.windows.get(clientId);
        if (!clientWindow || this.isExpired(clientWindow)) {
            this.windows.set(clientId, { startedAt: Date.now(), requestCount: 1 });
            return;
        }
        clientWindow.requestCount += 1;
    }

    private isExpired(clientWindow: ClientWindow): boolean {
        return Date.now() - clientWindow.startedAt >= this.windowMs;
    }

    private pruneWhenTooLarge(): void {
        if (this.windows.size < MAX_TRACKED_CLIENTS) return;
        this.windows.forEach((clientWindow, clientId) => {
            if (this.isExpired(clientWindow)) this.windows.delete(clientId);
        });
    }
}
