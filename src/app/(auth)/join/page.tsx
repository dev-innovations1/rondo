import type { Metadata } from 'next';
import { JoinPage } from '@/features/auth/components/JoinPage';

export const metadata: Metadata = { title: 'Join your company', robots: { index: false } };

export default async function JoinRoute({ searchParams }: PageProps<'/join'>) {
  const { email } = await searchParams;

  return <JoinPage invitedEmail={typeof email === 'string' ? email : undefined} />;
}
