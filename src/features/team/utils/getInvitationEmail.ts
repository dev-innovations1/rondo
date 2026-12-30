import { Links } from '@/config/paths';
import { ROLE_LABELS, type Role } from '@/config/roles';

type InvitationEmailData = {
  appUrl: string;
  email: string;
  companyName: string;
  role: Role;
  invitedBy: string;
};

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => ESCAPES[character] ?? character);
}

export function getInvitationEmail(data: InvitationEmailData) {
  const { appUrl, email, companyName, role, invitedBy } = data;
  const link = new URL(Links.join.index, appUrl);

  link.searchParams.set('email', email);

  const title = `Join ${companyName} on Rondo`;
  const intro = `${invitedBy || 'An owner'} invited you to ${companyName}. Your role: ${ROLE_LABELS[role]}.`;
  const instructions = `Sign up or sign in with ${email}. The invitation works for 7 days.`;
  const footer = 'If you didn’t expect this, ignore this email.';

  return {
    to: email,
    subject: title,
    text: [intro, instructions, link.href, footer].join('\n\n'),
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f3f6f4;font-family:system-ui,sans-serif;color:#10201a">
    <div style="max-width:440px;margin:0 auto;padding:32px;border-radius:20px;background:#ffffff">
      <p style="margin:0 0 24px;font-size:20px;font-weight:700">Rondo</p>
      <h1 style="margin:0 0 12px;font-size:24px;line-height:1.2">${escapeHtml(title)}</h1>
      <p style="margin:0 0 12px;font-size:16px;line-height:1.5;color:#52625a">${escapeHtml(intro)}</p>
      <p style="margin:0 0 24px;font-size:16px;line-height:1.5;color:#52625a">${escapeHtml(instructions)}</p>
      <a href="${escapeHtml(link.href)}" style="display:inline-block;padding:14px 24px;border-radius:12px;background:#10201a;color:#ffffff;font-size:16px;font-weight:600;text-decoration:none">See invitation</a>
      <p style="margin:24px 0 0;font-size:14px;line-height:1.5;color:#52625a">${footer}</p>
    </div>
  </body>
</html>`,
  };
}
