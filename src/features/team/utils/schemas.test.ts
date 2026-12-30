import { describe, expect, it } from 'vitest';
import { invitePersonSchema, readPersonForm } from './schemas';

const COMPANY_ID = '7f0c1a52-6f0e-4c55-9f43-0d8f6f0f3a10';
const BRANCH_IDS = ['7f0c1a52-6f0e-4c55-9f43-0d8f6f0f3a11', '7f0c1a52-6f0e-4c55-9f43-0d8f6f0f3a12'];

function parse(role: string, branchIds: string[], email = 'anna@nordbrew.example') {
  const formData = new FormData();

  formData.set('companyId', COMPANY_ID);
  formData.set('email', email);
  formData.set('role', role);

  for (const id of branchIds) {
    formData.append('branchIds', id);
  }

  return invitePersonSchema.safeParse(readPersonForm(formData));
}

describe('invitePersonSchema', () => {
  it('keeps every checked branch', () => {
    expect(parse('worker', BRANCH_IDS).data?.branchIds).toEqual(BRANCH_IDS);
  });

  it.each(['manager', 'worker'])('asks for a branch for a %s', (role) => {
    expect(parse(role, []).error?.issues[0]?.path).toEqual(['branchIds']);
  });

  it.each(['owner', 'auditor'])('needs no branch for an %s', (role) => {
    expect(parse(role, []).success).toBe(true);
  });

  it('refuses an unknown role', () => {
    expect(parse('admin', BRANCH_IDS).success).toBe(false);
  });

  it('cleans the email', () => {
    expect(parse('owner', [], ' Anna@Nordbrew.example ').data?.email).toBe('anna@nordbrew.example');
  });
});
