import { describe, expect, it } from 'vitest';
import { getSignInStep, type SignInState } from './getSignInStep';

const READY_OWNER: SignInState = {
  passedTwoFactor: true,
  hasTwoFactor: true,
  needsTwoFactor: true,
  hasCompany: true,
  hasInvitation: false,
  isResettingPassword: false,
};

describe('getSignInStep', () => {
  it.each([
    ['signed out', null, 'signIn'],
    ['an owner who passed 2FA', READY_OWNER, 'done'],
    ['an owner before the code', { ...READY_OWNER, passedTwoFactor: false }, 'twoFactorCode'],
    [
      'an owner without 2FA',
      { ...READY_OWNER, passedTwoFactor: false, hasTwoFactor: false },
      'twoFactorSetup',
    ],
    [
      'a worker without 2FA',
      { ...READY_OWNER, passedTwoFactor: false, hasTwoFactor: false, needsTwoFactor: false },
      'done',
    ],
    [
      'a worker who turned 2FA on',
      { ...READY_OWNER, passedTwoFactor: false, needsTwoFactor: false },
      'twoFactorCode',
    ],
    [
      'a new user',
      {
        passedTwoFactor: false,
        hasTwoFactor: false,
        needsTwoFactor: false,
        hasCompany: false,
        hasInvitation: false,
        isResettingPassword: false,
      },
      'createCompany',
    ],
    ['an invited person', { ...READY_OWNER, hasCompany: false, hasInvitation: true }, 'join'],
    ['someone invited to a second company', { ...READY_OWNER, hasInvitation: true }, 'done'],
    [
      'a password reset with 2FA asks for the code first',
      { ...READY_OWNER, passedTwoFactor: false, isResettingPassword: true },
      'twoFactorCode',
    ],
    [
      'a password reset after the code',
      { ...READY_OWNER, isResettingPassword: true },
      'newPassword',
    ],
  ] as const)('%s', (_name, state, step) => {
    expect(getSignInStep(state)).toBe(step);
  });
});
