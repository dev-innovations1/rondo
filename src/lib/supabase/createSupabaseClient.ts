import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database';
import { getSupabaseOptions } from './getSupabaseOptions';

/** Acts as the signed-in user, so RLS applies. Create a new one for every request. */
export async function createSupabaseClient() {
  const cookieStore = await cookies();
  const { url, key, cookieOptions } = getSupabaseOptions();

  return createServerClient<Database>(url, key, {
    cookieOptions,
    auth: { experimental: { recoveryCodes: true } },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pages can't set cookies while rendering. The proxy has already refreshed the session.
        }
      },
    },
  });
}
