import { describe, expect, it } from 'vitest';
import { getInvitationEmail } from './getInvitationEmail';

const DATA = {
  appUrl: 'https://app.rondo.example',
  email: 'anna+test@nordbrew.example',
  companyName: 'Nordbrew Coffee',
  role: 'worker',
  invitedBy: 'Olena Marchuk',
} as const;

describe('getInvitationEmail', () => {
  it('links to the join page and keeps the email intact', () => {
    const { text } = getInvitationEmail(DATA);

    expect(text).toContain('https://app.rondo.example/join?email=anna%2Btest%40nordbrew.example');
  });

  it('shows names as text, never as HTML', () => {
    const { html } = getInvitationEmail({
      ...DATA,
      companyName: '<img src=x>',
      invitedBy: '"><script>alert(1)</script>',
    });

    expect(html).not.toMatch(/<img|<script/);
    expect(html).toContain('&lt;img src=x&gt;');
  });
});
