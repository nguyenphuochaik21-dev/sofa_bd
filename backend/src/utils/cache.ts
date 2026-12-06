import type { Response } from 'express';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Bounded in-memory TTL cache for public catalog reads.
 * Automatically invalidated whenever any Admin CMS mutation runs.
 */
export class TtlCache<T = unknown> {
  private readonly store = new Map<string, CacheEntry<T>>();

  constructor(private readonly maxEntries = 120) {}

  get<V extends T = T>(key: string): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as V;
  }

  set(key: string, value: T, ttlMs = 60_000): void {
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  clear(): void {
    this.store.clear();
  }
}

export const catalogCache = new TtlCache(120);

export function invalidateCatalogCache(): void {
  catalogCache.clear();
}

export function setPublicCacheHeaders(res: Response): void {
  res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
}
