import { expect, it } from 'vitest';
import { groupCharacters } from './groupCharacters';

it('splits a code into groups of four', () => {
  expect(groupCharacters('k4m9x7qp2a', '-')).toBe('k4m9-x7qp-2a');
  expect(groupCharacters('', '-')).toBe('');
});
