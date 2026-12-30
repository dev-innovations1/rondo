import 'server-only';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';

export async function getInvitation() {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.rpc('my_invitations').limit(1).maybeSingle();

  if (error) {
    throw new Error(`Could not read the invitation: ${error.message}`);
  }

  return (
    data && {
      id: data.id,
      companyName: data.company_name,
      role: data.role,
      // Empty when the person who sent it has deleted their account.
      invitedBy: data.invited_by || null,
      branchNames: data.branch_names,
    }
  );
}

export type Invitation = NonNullable<Awaited<ReturnType<typeof getInvitation>>>;
