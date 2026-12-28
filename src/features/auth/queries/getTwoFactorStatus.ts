import 'server-only';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { requireStep } from './requireStep';

export async function getTwoFactorStatus() {
  await requireStep('done');

  const supabase = await createSupabaseClient();
  const [factors, codes] = await Promise.all([
    supabase.auth.mfa.listFactors(),
    supabase.auth.mfa.recoveryCodes.getStatus(),
  ]);

  if (factors.error) {
    throw new Error(`Could not read the authenticator apps: ${factors.error.message}`);
  }

  if (codes.error && codes.error.code !== 'mfa_factor_not_found') {
    throw new Error(`Could not read the recovery codes: ${codes.error.message}`);
  }

  return {
    isOn: factors.data.totp.length > 0,
    remainingCodes: codes.data?.remaining ?? 0,
  };
}
