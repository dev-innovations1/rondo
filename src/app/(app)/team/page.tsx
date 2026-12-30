import type { Metadata } from 'next';
import { getAccount } from '@/features/auth/queries/getAccount';
import { TeamPage } from '@/features/team/components/TeamPage';

export const metadata: Metadata = { title: 'Team' };

export default async function TeamRoute({ searchParams }: PageProps<'/team'>) {
  const [viewer, { invitation }] = await Promise.all([getAccount(), searchParams]);

  return (
    <TeamPage
      viewer={viewer}
      invitationResult={invitation === 'sent' || invitation === 'unsent' ? invitation : undefined}
    />
  );
}
