import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';
import { getSupabaseOptions } from './getSupabaseOptions';

/** Renews an expiring session and passes the new cookies to both the page and the browser. */
export async function refreshSession(request: NextRequest) {
  const { url, key, cookieOptions } = getSupabaseOptions();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.next({ request });

        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }

        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });

  const { data } = await supabase.auth.getClaims();

  return { response, isSignedIn: Boolean(data) };
}
