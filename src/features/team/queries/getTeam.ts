import 'server-only';
import { cache } from 'react';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import type { Branch, Invitation, Person } from '../types';

export const getBranches = cache(async (companyId: string): Promise<Branch[]> => {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase
    .from('branches')
    .select('id, name, archived_at')
    .eq('company_id', companyId)
    .order('name');

  if (error) {
    throw new Error(`Could not read the branches: ${error.message}`);
  }

  return data.map(({ id, name, archived_at: archivedAt }) => ({
    id,
    name,
    isArchived: archivedAt !== null,
  }));
});

export const getPeople = cache(async (companyId: string): Promise<Person[]> => {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.rpc('list_people', { company: companyId });

  if (error) {
    throw new Error(`Could not read the people: ${error.message}`);
  }

  return data.map((person) => ({
    id: person.membership_id,
    userId: person.user_id,
    name: person.full_name || person.email || 'No name',
    role: person.role,
    branchIds: person.branch_ids,
    email: person.email,
    hasTwoFactor: person.has_two_factor,
  }));
});

export async function getInvitations(companyId: string): Promise<Invitation[]> {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase
    .from('invitations')
    .select('id, email, role, expires_at, invitation_branches(branch_id)')
    .eq('company_id', companyId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not read the invitations: ${error.message}`);
  }

  return data.map((invitation) => ({
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    branchIds: invitation.invitation_branches.map(({ branch_id: branchId }) => branchId),
    expiresAt: invitation.expires_at,
  }));
}
