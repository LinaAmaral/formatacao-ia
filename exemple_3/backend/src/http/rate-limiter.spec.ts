import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RateLimiter from './rate-limiter';

describe('RateLimiter', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-01-15'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should not exceed the limit before reaching the maximum', () => {
        const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 2 });

        limiter.registerRequest('client');

        expect(limiter.hasExceededLimit('client')).toBe(false);
    });

    it('should exceed the limit after reaching the maximum', () => {
        const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 2 });

        limiter.registerRequest('client');
        limiter.registerRequest('client');

        expect(limiter.hasExceededLimit('client')).toBe(true);
    });

    it('should track clients independently', () => {
        const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 1 });

        limiter.registerRequest('first');

        expect(limiter.hasExceededLimit('second')).toBe(false);
    });

    it('should release the client after the window expires', () => {
        const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 1 });
        limiter.registerRequest('client');

        vi.advanceTimersByTime(1000);

        expect(limiter.hasExceededLimit('client')).toBe(false);
    });
});
