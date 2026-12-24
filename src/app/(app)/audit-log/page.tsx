import type { Metadata } from 'next';
import { AuditLogPage } from '@/features/auditLog/components/AuditLogPage';

export const metadata: Metadata = { title: 'Audit log' };

export default function AuditLogRoute() {
  return <AuditLogPage />;
}
