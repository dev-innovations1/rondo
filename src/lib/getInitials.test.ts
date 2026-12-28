import { expect, it } from 'vitest';
import { getInitials } from './getInitials';

it.each([
  ['Olena Marchuk', 'OM'],
  ['  олена  марчук петрівна ', 'ОМ'],
  ['ann@a.test', 'A'],
  ['', ''],
])('getInitials("%s") is "%s"', (name, initials) => {
  expect(getInitials(name)).toBe(initials);
});
