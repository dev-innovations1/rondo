'use server';

import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { type FormState, getFieldErrors, getTypedValues } from '../utils/formState';
import { getAuthErrorMessage } from '../utils/getAuthErrorMessage';
import { endPasswordReset, startPasswordReset } from '../utils/passwordReset';
import { confirmSchema, forgotPasswordSchema, newPasswordSchema } from '../utils/schemas';

export async function requestPasswordReset(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = getTypedValues(formData, ['email']);
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { values, fieldErrors: getFieldErrors(parsed.error) };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email);

  // A limit on emails would reveal that the account exists, so it looks like success.
  if (error && error.code !== 'over_email_send_rate_limit') {
    return { values, error: getAuthErrorMessage(error) };
  }

  return { values: { email: parsed.data.email }, isDone: true };
}

/** Uses the token from an email link: confirms a new account or starts a password reset. */
export async function confirmEmailLink(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = confirmSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: 'This link is incomplete. Open it from the email again.' };
  }

  const { tokenHash, type } = parsed.data;
  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });

  if (error) {
    return { error: getAuthErrorMessage(error) };
  }

  if (type === 'recovery') {
    await startPasswordReset();
  } else {
    await endPasswordReset();
  }

  redirect(Links.index);
}

export async function setNewPassword(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { error: getAuthErrorMessage(error) };
  }

  // Whoever knew the old password is signed out on every device.
  await supabase.auth.signOut({ scope: 'global' });
  await endPasswordReset();
  redirect(`${Links.signIn.index}?password=changed`);
}
