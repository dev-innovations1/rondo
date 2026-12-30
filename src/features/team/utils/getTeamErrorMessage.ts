const MESSAGES: Record<string, string> = {
  already_member: 'This person is already on your team.',
  already_invited:
    'This person already has an invitation. You can send it again from the Team page.',
  too_many_invitations: 'You’ve sent 50 invitations in a day. Try again tomorrow.',
  branch_required: 'Choose at least one branch.',
  sent_recently: 'We’ve just sent it. Wait a minute before sending it again.',
  sent_too_often: 'It was sent 5 times already. Withdraw it and invite the person again.',
  not_found: 'This has changed since you opened the page. Reload it.',
  not_allowed: 'Only an owner can do this.',
  PGRST116: 'This has changed since you opened the page. Reload it.',
  '23505': 'You already have a branch with this name.',
  '23514': 'A company needs at least one owner.',
};

type DatabaseError = { code: string; message: string };

export function getTeamErrorMessage({ code, message }: DatabaseError): string {
  const text = MESSAGES[message] ?? MESSAGES[code];

  if (!text) {
    console.error('Unexpected team error:', code, message);
  }

  return text ?? 'Something went wrong. Try again.';
}
