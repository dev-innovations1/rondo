import 'server-only';
import { cache } from 'react';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import type { SignInState } from '../utils/getSignInStep';
import { isResettingPassword } from '../utils/passwordReset';

/** Null when nobody is signed in. */
export const getSignInState = cache(async (): Promise<SignInState | null> => {
  const supabase = await createSupabaseClient();
  const { data: auth } = await supabase.auth.getClaims();

  if (!auth) {
    return null;
  }

  const { data, error } = await supabase.rpc('my_sign_in_state').single();

  if (error) {
    throw new Error(`Could not read the sign-in state: ${error.message}`);
  }

  return {
    passedTwoFactor: auth.claims.aal === 'aal2',
    hasTwoFactor: data.has_two_factor,
    needsTwoFactor: data.needs_two_factor,
    hasCompany: data.has_company,
    hasInvitation: data.has_invitation,
    isResettingPassword: await isResettingPassword(),
  };
});
