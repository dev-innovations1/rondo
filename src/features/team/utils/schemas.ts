import { z } from 'zod';
import { needsBranches, ROLES } from '@/config/roles';

const role = z.enum(ROLES, 'Choose a role.');
const branchIds = z.array(z.uuid());

function hasBranchesIfNeeded(value: { role: z.infer<typeof role>; branchIds: string[] }) {
  return !needsBranches(value.role) || value.branchIds.length > 0;
}

const BRANCH_REQUIRED = { path: ['branchIds'], message: 'Choose at least one branch.' };

export const invitePersonSchema = z
  .object({
    companyId: z.uuid(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email('Enter an email like name@company.com.').max(254, 'Use a shorter email.')),
    role,
    branchIds,
  })
  .refine(hasBranchesIfNeeded, BRANCH_REQUIRED);

export const updatePersonSchema = z
  .object({ personId: z.uuid(), role, branchIds })
  .refine(hasBranchesIfNeeded, BRANCH_REQUIRED);

export const branchNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter the branch’s name.')
    .max(120, 'Use at most 120 characters.'),
});

export const idSchema = z.object({ id: z.uuid() });

export function readPersonForm(formData: FormData) {
  return { ...Object.fromEntries(formData), branchIds: formData.getAll('branchIds') };
}
