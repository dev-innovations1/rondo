import 'server-only';
import { sendEmail } from '@/lib/sendEmail';
import type { createSupabaseClient } from '@/lib/supabase/createSupabaseClient';
import { getInvitationEmail } from './getInvitationEmail';

export async function sendInvitation(
  supabase: Awaited<ReturnType<typeof createSupabaseClient>>,
  invitationId: string,
): Promise<boolean> {
  try {
    const appUrl = process.env.APP_URL;

    if (!appUrl) {
      throw new Error('APP_URL is not set. See .env.example.');
    }

    const { data, error } = await supabase
      .from('invitations')
      .select('email, role, company:companies(name), inviter:profiles(full_name)')
      .eq('id', invitationId)
      .single();

    if (error) {
      throw error;
    }

    await sendEmail(
      getInvitationEmail({
        appUrl,
        email: data.email,
        companyName: data.company.name,
        role: data.role,
        invitedBy: data.inviter?.full_name ?? '',
      }),
    );

    return true;
  } catch (error) {
    console.error('Could not send the invitation:', error);

    return false;
  }
}
