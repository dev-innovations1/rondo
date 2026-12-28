import 'server-only';
import { cookies } from 'next/headers';

// Remembers that this session came from a reset link, so the person lands on the new password
// page, also after a 2FA code. It only picks the page: Supabase decides who may change a password.
const NAME = 'rondo-password-reset';

export async function isResettingPassword() {
  return (await cookies()).has(NAME);
}

export async function startPasswordReset() {
  (await cookies()).set(NAME, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60,
  });
}

export async function endPasswordReset() {
  (await cookies()).delete(NAME);
}
