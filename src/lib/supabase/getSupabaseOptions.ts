import type { CookieOptionsWithName } from '@supabase/ssr';

// Read at run time, not at build time, so one build works in every environment.
export function getSupabaseOptions() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      'SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are not set. Copy .env.example to .env.local.',
    );
  }

  // Only the server talks to Supabase, so scripts in the page never need the session.
  const cookieOptions: CookieOptionsWithName = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  };

  return { url, key, cookieOptions };
}
