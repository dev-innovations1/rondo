import { describe, expect, it } from 'vitest';
import { getBranchLabel } from './getBranchLabel';

const BRANCHES = [
  { id: '1', name: 'Harbour', isArchived: false },
  { id: '2', name: 'Podil', isArchived: false },
];

describe('getBranchLabel', () => {
  it.each([
    ['owner', [], 'All branches'],
    ['auditor', [], 'All branches, read only'],
    ['manager', ['2', '1'], 'Harbour, Podil'],
    ['worker', ['1', 'hidden'], 'Harbour, other branches'],
    ['worker', ['hidden'], 'Other branches'],
    ['worker', [], 'No branch'],
  ] as const)('%s in %j', (role, branchIds, label) => {
    expect(getBranchLabel(role, [...branchIds], BRANCHES)).toBe(label);
  });
});
