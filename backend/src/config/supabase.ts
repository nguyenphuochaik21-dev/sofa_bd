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

/**
 * Generates short-lived (1 hour) signed URLs for private customer chair photos
 * stored in the `quote-uploads` bucket.
 */
export async function createSignedQuotePhotoUrls(paths: string[]): Promise<string[]> {
  if (!paths || paths.length === 0) return [];
  const { data, error } = await supabaseAdmin.storage
    .from(BUCKETS.QUOTE_UPLOADS)
    .createSignedUrls(paths, 3600);

  if (error || !data) {
    return [];
  }

  return data
    .map((item) => item.signedUrl)
    .filter((url): url is string => Boolean(url));
}
