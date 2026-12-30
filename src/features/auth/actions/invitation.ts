'use server';

import { redirect } from 'next/navigation';
import { Links } from '@/config/paths';
import { type FormState } from '@/lib/formState';
import { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { answerInvitationSchema } from '../utils/schemas';

async function answer(
  formData: FormData,
  rpc: 'accept_invitation' | 'decline_invitation',
): Promise<FormState> {
  const parsed = answerInvitationSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: 'Something went wrong. Reload the page and try again.' };
  }

  const supabase = await createSupabaseClient();
  const { error } = await supabase.rpc(rpc, { invitation: parsed.data.invitationId });

  if (error?.message === 'not_found') {
    return { error: 'This invitation has expired or was withdrawn. Ask for a new one.' };
  }

  // "has_company" means they have already joined, for example in another tab.
  if (error && error.message !== 'has_company') {
    console.error('Could not answer the invitation:', error.message);

    return { error: 'Something went wrong. Try again.' };
  }

  redirect(Links.index);
}

export async function acceptInvitation(_state: FormState, formData: FormData) {
  return answer(formData, 'accept_invitation');
}

export async function declineInvitation(_state: FormState, formData: FormData) {
  return answer(formData, 'decline_invitation');
}
