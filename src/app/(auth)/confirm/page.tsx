import type { Metadata } from 'next';
import { ConfirmForm } from '@/features/auth/components/ConfirmForm';

export const metadata: Metadata = {
  title: 'Confirm',
  referrer: 'no-referrer',
  robots: { index: false },
};

export default async function ConfirmRoute({ searchParams }: PageProps<'/confirm'>) {
  const { token_hash: tokenHash, type } = await searchParams;

  return <ConfirmForm tokenHash={String(tokenHash ?? '')} type={String(type ?? '')} />;
}
