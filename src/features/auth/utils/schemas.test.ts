import { describe, expect, it } from 'vitest';
import { codeSchema, confirmSchema, signUpSchema } from './schemas';

describe('auth schemas', () => {
  it('accepts a code typed with spaces', () => {
    expect(codeSchema.parse({ code: ' 123 456 ' })).toEqual({ code: '123456' });
  });

  it.each(['12345', '1234567', 'abcdef', ''])('refuses the code "%s"', (code) => {
    expect(codeSchema.safeParse({ code }).success).toBe(false);
  });

  it('trims the name and email but not the password', () => {
    expect(
      signUpSchema.parse({ fullName: ' Ann ', email: ' ann@a.test ', password: ' long enough ' }),
    ).toEqual({ fullName: 'Ann', email: 'ann@a.test', password: ' long enough ' });
  });

  it('refuses passwords that are too short or that bcrypt would cut', () => {
    const base = { fullName: 'Ann', email: 'ann@a.test' };

    expect(signUpSchema.safeParse({ ...base, password: 'short' }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...base, password: 'ї'.repeat(37) }).success).toBe(false);
  });

  it('accepts only the link types Rondo sends', () => {
    expect(confirmSchema.safeParse({ tokenHash: 'x', type: 'recovery' }).success).toBe(true);
    expect(confirmSchema.safeParse({ tokenHash: 'x', type: 'magiclink' }).success).toBe(false);
  });
});
