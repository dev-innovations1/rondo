import 'server-only';
import { cache } from 'react';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { requireStep } from './requireStep';

/** The signed-in person and their company. Redirects anyone who hasn't finished signing in. */
export const getAccount = cache(async () => {
  await requireStep('done');

  const supabase = await createSupabaseClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub ?? '';
  const { data, error } = await supabase
    .from('memberships')
    .select('role, company:companies(id, name), profile:profiles(full_name)')
    .eq('user_id', userId)
    .order('created_at')
    .limit(1)
    .single();

  if (error) {
    throw new Error(`Could not read the account: ${error.message}`);
  }

  return {
    userId,
    name: data.profile.full_name || (auth?.claims.email ?? ''),
    role: data.role,
    companyId: data.company.id,
    companyName: data.company.name,
  };
});
