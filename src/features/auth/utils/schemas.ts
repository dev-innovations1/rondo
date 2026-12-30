import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 10;

const email = z.string().trim().pipe(z.email('Enter an email like name@company.com.'));
// bcrypt ignores everything after 72 bytes.
const newPassword = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
  .refine((value) => new TextEncoder().encode(value).length <= 72, 'Use a shorter password.');

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name.').max(120, 'Use at most 120 characters.'),
  email,
  password: newPassword,
});

export const forgotPasswordSchema = z.object({ email });

export const newPasswordSchema = z.object({ password: newPassword });

export const createCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter your company’s name.')
    .max(120, 'Use at most 120 characters.'),
});

export const answerInvitationSchema = z.object({ invitationId: z.uuid() });

export const confirmSchema = z.object({
  tokenHash: z.string().min(1),
  type: z.enum(['email', 'recovery']),
});

export const codeSchema = z.object({
  code: z
    .string()
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/, 'Enter the 6 digits from your app.')),
});

export const recoveryCodeSchema = z.object({
  code: z.string().trim().min(1, 'Enter one of your recovery codes.').max(64, 'Check the code.'),
});

export const verifySetupSchema = codeSchema.extend({ factorId: z.uuid() });
