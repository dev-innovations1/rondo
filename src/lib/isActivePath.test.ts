import { describe, expect, it } from 'vitest';
import { isActivePath } from './isActivePath';

describe('isActivePath', () => {
  it('matches the root only on the root', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/tasks', '/')).toBe(false);
  });

  it('matches a section and its nested pages', () => {
    expect(isActivePath('/tasks', '/tasks')).toBe(true);
    expect(isActivePath('/tasks/42', '/tasks')).toBe(true);
  });

  it('does not match a section that only shares a prefix', () => {
    expect(isActivePath('/tasks-archive', '/tasks')).toBe(false);
  });
});
