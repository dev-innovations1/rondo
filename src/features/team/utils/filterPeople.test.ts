import { describe, expect, it } from 'vitest';
import type { Person } from '../types';
import { filterPeople } from './filterPeople';

function person(name: string, role: Person['role'], email: string | null): Person {
  return { id: name, userId: name, name, role, email, branchIds: [], hasTwoFactor: null };
}

const PEOPLE = [
  person('Olena Marchuk', 'owner', 'olena@nordbrew.example'),
  person('Taras Hnatiuk', 'manager', 'taras@nordbrew.example'),
  person('Marta Koval', 'manager', null),
];

function names(...args: Parameters<typeof filterPeople>) {
  return filterPeople(...args).map(({ name }) => name);
}

describe('filterPeople', () => {
  it('shows everyone without filters, also people whose email is hidden', () => {
    expect(names(PEOPLE, null, ' ')).toHaveLength(3);
  });

  it('combines the role and the search', () => {
    expect(names(PEOPLE, 'manager', 'MAR')).toEqual(['Marta Koval']);
  });

  it('searches emails too', () => {
    expect(names(PEOPLE, null, 'taras@')).toEqual(['Taras Hnatiuk']);
  });
});
