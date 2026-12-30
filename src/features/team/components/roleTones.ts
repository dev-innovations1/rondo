import type { BadgeTone } from '@/components/ui/Badge';
import type { Role } from '@/config/roles';

export const ROLE_TONES: Record<Role, BadgeTone> = {
  owner: 'accent',
  manager: 'info',
  worker: 'neutral',
  auditor: 'warning',
};
