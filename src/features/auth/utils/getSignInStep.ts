import { Links } from '@/config/paths';

export type SignInState = {
  passedTwoFactor: boolean;
  hasTwoFactor: boolean;
  needsTwoFactor: boolean;
  hasCompany: boolean;
  isResettingPassword: boolean;
};

export type SignInStep =
  'signIn' | 'twoFactorCode' | 'newPassword' | 'createCompany' | 'twoFactorSetup' | 'done';

export const STEP_LINKS: Record<SignInStep, string> = {
  signIn: Links.signIn.index,
  twoFactorCode: Links.twoFactor.index,
  newPassword: Links.newPassword.index,
  createCompany: Links.createCompany.index,
  twoFactorSetup: Links.twoFactor.setup,
  done: Links.index,
};

/** The one thing a person has to do next before they can use the app. */
export function getSignInStep(state: SignInState | null): SignInStep {
  if (!state) {
    return 'signIn';
  }

  if (state.hasTwoFactor && !state.passedTwoFactor) {
    return 'twoFactorCode';
  }

  if (state.isResettingPassword) {
    return 'newPassword';
  }

  if (!state.hasCompany) {
    return 'createCompany';
  }

  if (state.needsTwoFactor && !state.hasTwoFactor) {
    return 'twoFactorSetup';
  }

  return 'done';
}
