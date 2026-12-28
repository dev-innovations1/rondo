const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Wrong email or password.',
  weak_password: 'Choose a stronger password.',
  same_password: 'Choose a password you haven’t used here before.',
  current_password_required: 'Request a new reset link to change your password.',
  otp_expired: 'This link has expired or was already used.',
  mfa_verification_failed: 'That code didn’t work. Check it and try again.',
  mfa_challenge_expired: 'That code has expired. Enter the new one from your app.',
  mfa_recovery_codes_locked: 'Too many wrong codes. Wait a while or use your authenticator app.',
  over_request_rate_limit: 'Too many tries. Wait a few minutes and try again.',
  over_email_send_rate_limit:
    'We’ve just sent you an email. Wait a few minutes before the next one.',
};

const DEFAULT_MESSAGE = 'Something went wrong. Try again.';

type AuthErrorLike = { code?: string; message: string };

export function getAuthErrorMessage(error: AuthErrorLike): string {
  const message = error.code ? MESSAGES[error.code] : undefined;

  if (!message) {
    console.error('Unexpected auth error:', error.code ?? error.message);
  }

  return message ?? DEFAULT_MESSAGE;
}
