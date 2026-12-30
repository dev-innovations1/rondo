import 'server-only';
import { createTransport } from 'nodemailer';

type Email = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export async function sendEmail(email: Email) {
  const url = process.env.SMTP_URL;
  const from = process.env.EMAIL_FROM;

  if (!url || !from) {
    throw new Error('SMTP_URL and EMAIL_FROM are not set. See .env.example.');
  }

  await createTransport(url, { from }).sendMail(email);
}
