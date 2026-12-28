'use server';

import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { type FormState, getFieldErrors } from '../utils/formState';
import { getAuthErrorMessage } from '../utils/getAuthErrorMessage';
import { codeSchema, recoveryCodeSchema, verifySetupSchema } from '../utils/schemas';

export async function verifyCode(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = codeSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const supabase = await createSupabaseClient();
  const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();

  if (factorsError) {
    return { error: getAuthErrorMessage(factorsError) };
  }

  const factor = factors.totp[0];

  if (!factor) {
    redirect(Links.index);
  }

  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId: factor.id,
    code: parsed.data.code,
  });

  if (error) {
    return { fieldErrors: { code: getAuthErrorMessage(error) } };
  }

  redirect(Links.index);
}

export async function verifyRecoveryCode(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = recoveryCodeSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.mfa.recoveryCodes.verify(parsed.data);

  if (error) {
    return { fieldErrors: { code: getAuthErrorMessage(error) } };
  }

  // They may have lost their phone, so show where to connect a new one.
  redirect(Links.security.index);
}

export type SetupState = {
  error?: string;
  factorId?: string;
  qrCode?: string;
  secret?: string;
};

export async function startTwoFactorSetup(): Promise<SetupState> {
  const supabase = await createSupabaseClient();
  const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();

  if (factorsError) {
    return { error: getAuthErrorMessage(factorsError) };
  }

  // Leftovers from a setup that was started and not finished.
  for (const factor of factors.all) {
    if (factor.factor_type === 'totp' && factor.status === 'unverified') {
      await supabase.auth.mfa.unenroll({ factorId: factor.id });
    }
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: 'Rondo',
    friendlyName: `Authenticator app ${new Date().toISOString()}`,
  });

  if (error) {
    return { error: getAuthErrorMessage(error) };
  }

  return {
    factorId: data.id,
    // Supabase ends the image with a line break, which next/image refuses in development.
    qrCode: data.totp.qr_code.trimEnd(),
    secret: data.totp.secret,
  };
}

export async function finishTwoFactorSetup(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = verifySetupSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const { factorId, code } = parsed.data;
  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });

  if (error) {
    return { fieldErrors: { code: getAuthErrorMessage(error) } };
  }

  // The new app works, so codes from the previous one must stop working.
  const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();

  if (factorsError) {
    return { error: getAuthErrorMessage(factorsError) };
  }

  const previous = factors.totp.filter((factor) => factor.id !== factorId);

  for (const factor of previous) {
    const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });

    if (removeError) {
      return { error: getAuthErrorMessage(removeError) };
    }
  }

  redirect(previous.length > 0 ? Links.security.index : Links.twoFactor.recoveryCodes);
}

export type RecoveryCodesState = { error?: string; codes?: string[] };

/** Returns the codes once. Codes created earlier stop working. */
export async function createRecoveryCodes(): Promise<RecoveryCodesState> {
  const supabase = await createSupabaseClient();
  const { recoveryCodes } = supabase.auth.mfa;
  const { error: statusError } = await recoveryCodes.getStatus();

  if (statusError && statusError.code !== 'mfa_factor_not_found') {
    return { error: getAuthErrorMessage(statusError) };
  }

  const { data, error } = statusError
    ? await recoveryCodes.generate()
    : await recoveryCodes.regenerate();

  if (error) {
    return { error: getAuthErrorMessage(error) };
  }

  return { codes: data.codes };
}
