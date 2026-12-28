import 'server-only';
import { redirect } from 'next/navigation';
import { getSignInStep, type SignInStep, STEP_LINKS } from '../utils/getSignInStep';
import { getSignInState } from './getSignInState';

/** Sends the person to the step they are really on, unless it is one of the allowed ones. */
export async function requireStep(...allowed: SignInStep[]) {
  const step = getSignInStep(await getSignInState());

  if (!allowed.includes(step)) {
    redirect(STEP_LINKS[step]);
  }

  return step;
}
