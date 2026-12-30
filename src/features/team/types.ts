import type { Role } from '@/config/roles';

export type Viewer = {
  userId: string;
  role: Role;
  companyId: string;
};

export type Branch = {
  id: string;
  name: string;
  isArchived: boolean;
};

export type Person = {
  id: string;
  userId: string;
  name: string;
  role: Role;
  branchIds: string[];
  email: string | null;
  hasTwoFactor: boolean | null;
};

export type Invitation = {
  id: string;
  email: string;
  role: Role;
  branchIds: string[];
  expiresAt: string;
};
