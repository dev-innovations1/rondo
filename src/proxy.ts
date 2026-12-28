import { type NextRequest, NextResponse } from 'next/server';
import { Links, PUBLIC_LINKS } from '@/config/paths';
import { refreshSession } from '@/lib/supabase/refreshSession';

export async function proxy(request: NextRequest) {
  const { response, isSignedIn } = await refreshSession(request);

  if (isSignedIn || PUBLIC_LINKS.includes(request.nextUrl.pathname)) {
    return response;
  }

  const redirect = NextResponse.redirect(new URL(Links.signIn.index, request.url));

  for (const cookie of response.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }

  return redirect;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|icon.svg|favicon.ico).*)'],
};
