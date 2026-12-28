import type { Metadata } from 'next';
import { CreateCompanyPage } from '@/features/auth/components/CreateCompanyPage';

export const metadata: Metadata = { title: 'Create company' };

export default function CreateCompanyRoute() {
  return <CreateCompanyPage />;
}
