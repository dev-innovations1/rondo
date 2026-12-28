'use server';

import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { requireStep } from '../queries/requireStep';
import { type FormState, getFieldErrors, getTypedValues } from '../utils/formState';
import { createCompanySchema } from '../utils/schemas';

export async function createCompany(_state: FormState, formData: FormData): Promise<FormState> {
  const values = getTypedValues(formData, ['name']);
  const parsed = createCompanySchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { values, fieldErrors: getFieldErrors(parsed.error) };
  }

  await requireStep('createCompany');

  const supabase = await createSupabaseClient();
  const { error } = await supabase.rpc('create_company', { company_name: parsed.data.name });

  if (error) {
    console.error('Could not create the company:', error.message);

    return { values, error: 'Something went wrong. Try again.' };
  }

  redirect(Links.index);
}
