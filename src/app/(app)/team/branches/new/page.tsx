import type { Metadata } from 'next';
import { getAccount } from '@/features/auth/queries/getAccount';
import { NewBranchPage } from '@/features/team/components/NewBranchPage';

export const metadata: Metadata = { title: 'Add branch' };

export default async function NewBranchRoute() {
  return <NewBranchPage viewer={await getAccount()} />;
}
