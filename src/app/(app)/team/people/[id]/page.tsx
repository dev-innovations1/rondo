import type { Metadata } from 'next';
import { getAccount } from '@/features/auth/queries/getAccount';
import { EditPersonPage } from '@/features/team/components/EditPersonPage';

export const metadata: Metadata = { title: 'Edit person' };

export default async function EditPersonRoute({ params }: PageProps<'/team/people/[id]'>) {
  const { id } = await params;

  return <EditPersonPage viewer={await getAccount()} personId={id} />;
}
