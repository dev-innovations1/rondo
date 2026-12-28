'use server';

import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { type FormState, getFieldErrors, getTypedValues } from '../utils/formState';
import { getAuthErrorMessage } from '../utils/getAuthErrorMessage';
import { endPasswordReset } from '../utils/passwordReset';
import { signInSchema, signUpSchema } from '../utils/schemas';

export async function signIn(_state: FormState, formData: FormData): Promise<FormState> {
  const values = getTypedValues(formData, ['email']);
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { values, fieldErrors: getFieldErrors(parsed.error) };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  // Supabase says this only after the right password, so it reveals nothing to a stranger.
  if (error?.code === 'email_not_confirmed') {
    await supabase.auth.resend({ type: 'signup', email: parsed.data.email });

    return { values, error: 'Confirm your email first. We’ve sent you a new link.' };
  }

  if (error) {
    return { values, error: getAuthErrorMessage(error) };
  }

  await endPasswordReset();
  redirect(Links.index);
}

export async function signUp(_state: FormState, formData: FormData): Promise<FormState> {
  const values = getTypedValues(formData, ['fullName', 'email']);
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { values, fieldErrors: getFieldErrors(parsed.error) };
  }

  const { fullName, email, password } = parsed.data;
  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) {
    return { values, error: getAuthErrorMessage(error) };
  }

  // The same answer whether or not the email already has an account.
  return { values: { email }, isDone: true };
}

export async function signOut() {
  const supabase = await createSupabaseClient();

  await supabase.auth.signOut({ scope: 'local' });
  await endPasswordReset();
  redirect(Links.signIn.index);
}
