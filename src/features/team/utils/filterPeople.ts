import type { Role } from '@/config/roles';
import type { Person } from '../types';

export function filterPeople(people: Person[], role: Role | null, search: string): Person[] {
  const query = search.trim().toLowerCase();

  return people.filter(
    (person) =>
      (!role || person.role === role) &&
      [person.name, person.email].some((text) => text?.toLowerCase().includes(query)),
  );
}
