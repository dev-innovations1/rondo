'use server';

import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { type FormState, getFieldErrors } from '@/lib/formState';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { getTeamErrorMessage } from '../utils/getTeamErrorMessage';
import { idSchema, readPersonForm, updatePersonSchema } from '../utils/schemas';

export async function updatePerson(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = updatePersonSchema.safeParse(readPersonForm(formData));

  if (!parsed.success) {
    return { fieldErrors: getFieldErrors(parsed.error) };
  }

  const { personId, role, branchIds } = parsed.data;
  const supabase = await createSupabaseClient();
  const { error } = await supabase.rpc('update_member', {
    membership: personId,
    new_role: role,
    branch_ids: branchIds,
  });

  if (error) {
    return { error: getTeamErrorMessage(error) };
  }

  redirect(Links.team.index);
}

export async function removePerson(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = idSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: 'Something went wrong. Reload the page.' };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase
    .from('memberships')
    .delete()
    .eq('id', parsed.data.id)
    .select('id')
    .single();

  if (error) {
    return { error: getTeamErrorMessage(error) };
  }

  redirect(Links.team.index);
}
