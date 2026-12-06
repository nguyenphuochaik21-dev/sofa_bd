import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

export const BUCKETS = {
  SITE_MEDIA: 'site-media',
  QUOTE_UPLOADS: 'quote-uploads',
} as const;

export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const SIGNED_URL_TTL_SECONDS = 3600; // 60 minutes
const SIGNED_URL_CACHE_MS = 45 * 60 * 1000; // Cache 45 minutes safely inside 60m validity
const MAX_SIGNED_CACHE_SIZE = 1500;

const signedPhotoCache = new Map<string, { signedUrl: string; expiresAt: number }>();

function setCachedSignedUrl(path: string, signedUrl: string): void {
  if (signedPhotoCache.size >= MAX_SIGNED_CACHE_SIZE && !signedPhotoCache.has(path)) {
    const firstKey = signedPhotoCache.keys().next().value;
    if (firstKey !== undefined) signedPhotoCache.delete(firstKey);
  }
  signedPhotoCache.set(path, {
    signedUrl,
    expiresAt: Date.now() + SIGNED_URL_CACHE_MS,
  });
}

export function evictSignedQuotePhotoUrls(paths: string[]): void {
  for (const p of paths) {
    signedPhotoCache.delete(p);
  }
}

/**
 * Generates short-lived (1 hour) signed URLs for private customer chair photos
 * stored in `quote-uploads`, backed by an in-memory TTL cache.
 */
export async function createSignedQuotePhotoUrls(paths: string[]): Promise<string[]> {
  if (!paths || paths.length === 0) return [];

  const now = Date.now();
  const missing: string[] = [];

  for (const p of paths) {
    const hit = signedPhotoCache.get(p);
    if (!hit || now > hit.expiresAt) {
      missing.push(p);
    }
  }

  if (missing.length > 0) {
    const { data, error } = await supabaseAdmin.storage
      .from(BUCKETS.QUOTE_UPLOADS)
      .createSignedUrls(missing, SIGNED_URL_TTL_SECONDS);

    if (!error && data) {
      for (const item of data) {
        if (item.path && item.signedUrl) {
          setCachedSignedUrl(item.path, item.signedUrl);
        }
      }
    }
  }

  return paths
    .map((p) => signedPhotoCache.get(p)?.signedUrl)
    .filter((url): url is string => Boolean(url));
}

/**
 * Hydrates `photo_signed_urls` across an entire page of quote rows in ONE single
 * Supabase Storage batch call (eliminates N+1 Storage requests at scale).
 */
export async function hydrateBatchQuoteSignedUrls<
  T extends { photo_paths?: string[] | null },
>(rows: T[]): Promise<Array<T & { photo_signed_urls: string[] }>> {
  if (rows.length === 0) return [];

  const now = Date.now();
  const uniqueUncached = new Set<string>();

  for (const row of rows) {
    const paths = Array.isArray(row.photo_paths) ? row.photo_paths : [];
    for (const p of paths) {
      const hit = signedPhotoCache.get(p);
      if (!hit || now > hit.expiresAt) {
        uniqueUncached.add(p);
      }
    }
  }

  if (uniqueUncached.size > 0) {
    const batchPaths = Array.from(uniqueUncached);
    const { data, error } = await supabaseAdmin.storage
      .from(BUCKETS.QUOTE_UPLOADS)
      .createSignedUrls(batchPaths, SIGNED_URL_TTL_SECONDS);

    if (!error && data) {
      for (const item of data) {
        if (item.path && item.signedUrl) {
          setCachedSignedUrl(item.path, item.signedUrl);
        }
      }
    }
  }

  return rows.map((row) => {
    const paths = Array.isArray(row.photo_paths) ? row.photo_paths : [];
    const urls = paths
      .map((p) => signedPhotoCache.get(p)?.signedUrl)
      .filter((u): u is string => Boolean(u));
    return {
      ...row,
      photo_signed_urls: urls,
    };
  });
}
