import type { Metadata } from 'next';
import { getAccount } from '@/features/auth/queries/getAccount';
import { InvitePersonPage } from '@/features/team/components/InvitePersonPage';

export const metadata: Metadata = { title: 'Invite person' };

export default async function InvitePersonRoute() {
  return <InvitePersonPage viewer={await getAccount()} />;
}
