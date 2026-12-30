'use server';

import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { type FormState, getFieldErrors, getTypedValues } from '@/lib/formState';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import type { Database } from '@/types/database';
import { getTeamErrorMessage } from '../utils/getTeamErrorMessage';
import { branchNameSchema, idSchema } from '../utils/schemas';

export async function addBranch(
  companyId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = getTypedValues(formData, ['name']);
  const parsed = branchNameSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { values, fieldErrors: getFieldErrors(parsed.error) };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase
    .from('branches')
    .insert({ company_id: companyId, name: parsed.data.name });

  if (error) {
    return { values, fieldErrors: { name: getTeamErrorMessage(error) } };
  }

  redirect(Links.team.index);
}

async function changeBranch(
  id: string,
  change: Database['public']['Tables']['branches']['Update'],
): Promise<string | null> {
  const supabase = await createSupabaseClient();
  const { error } = await supabase
    .from('branches')
    .update(change)
    .eq('id', id)
    .select('id')
    .single();

  return error && getTeamErrorMessage(error);
}

export async function renameBranch(
  branchId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = getTypedValues(formData, ['name']);
  const parsed = branchNameSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { values, fieldErrors: getFieldErrors(parsed.error) };
  }

  const error = await changeBranch(branchId, { name: parsed.data.name });

  if (error) {
    return { values, fieldErrors: { name: error } };
  }

  redirect(Links.team.index);
}

async function setArchivedAt(formData: FormData, archivedAt: string | null): Promise<FormState> {
  const parsed = idSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: 'Something went wrong. Reload the page.' };
  }

  const error = await changeBranch(parsed.data.id, { archived_at: archivedAt });

  if (error) {
    return { error };
  }

  redirect(Links.team.index);
}

export async function archiveBranch(_state: FormState, formData: FormData) {
  return setArchivedAt(formData, new Date().toISOString());
}

export async function restoreBranch(_state: FormState, formData: FormData) {
  return setArchivedAt(formData, null);
}
