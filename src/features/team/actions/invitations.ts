'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { type FormState, getFieldErrors, getTypedValues } from '@/lib/formState';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { getTeamErrorMessage } from '../utils/getTeamErrorMessage';
import { idSchema, invitePersonSchema, readPersonForm } from '../utils/schemas';
import { sendInvitation } from '../utils/sendInvitation';

export async function invitePerson(_state: FormState, formData: FormData): Promise<FormState> {
  const values = getTypedValues(formData, ['email']);
  const parsed = invitePersonSchema.safeParse(readPersonForm(formData));

  if (!parsed.success) {
    return { values, fieldErrors: getFieldErrors(parsed.error) };
  }

  const { companyId, email, role, branchIds } = parsed.data;
  const supabase = await createSupabaseClient();
  const { data: invitationId, error } = await supabase.rpc('invite_person', {
    company: companyId,
    person_email: email,
    person_role: role,
    branch_ids: branchIds,
  });

  if (error) {
    return { values, error: getTeamErrorMessage(error) };
  }

  const isSent = await sendInvitation(supabase, invitationId);

  redirect(`${Links.team.index}?invitation=${isSent ? 'sent' : 'unsent'}`);
}

export async function resendInvitation(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = idSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: 'Something went wrong. Reload the page.' };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase.rpc('renew_invitation', { invitation: parsed.data.id });

  if (error) {
    return { error: getTeamErrorMessage(error) };
  }

  const isSent = await sendInvitation(supabase, parsed.data.id);

  revalidatePath(Links.team.index);

  return isSent
    ? { isDone: true }
    : { error: 'The email didn’t go out. Wait a minute and try again.' };
}

export async function revokeInvitation(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = idSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: 'Something went wrong. Reload the page.' };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase.rpc('revoke_invitation', { invitation: parsed.data.id });

  if (error) {
    return { error: getTeamErrorMessage(error) };
  }

  revalidatePath(Links.team.index);

  return { isDone: true };
}
