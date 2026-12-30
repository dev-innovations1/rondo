# Rondo

Multi-tenant B2B SaaS for inspections, incidents and tasks.

Each company gets its own space with branches. Workers complete checklists and report incidents, and Rondo turns problems into tasks with a responsible person and a deadline.

## Stack

In use: Next.js, TypeScript, Tailwind CSS, shadcn/ui conventions, Supabase (PostgreSQL, RLS, Auth), Vitest, pgTAP, GitHub Actions.

Planned: Stripe Billing, Playwright, Sentry, Docker, AWS ECS with Terraform.

## Getting started

Requires Node 22.13 or newer and Docker.

```bash
npm install
cp .env.example .env.local
npm run db:start
npm run dev
```

Open http://localhost:3000 and create an account. Emails sent locally don't leave your computer: read them at http://127.0.0.1:55324.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |
| `npm run typecheck` | Check types |
| `npm test` | Run unit tests |
| `npm run db:start` | Start the local Supabase (database, sign-in, test mailbox) and apply migrations |
| `npm run db:reset` | Rebuild the local database from the migrations |
| `npm run db:test` | Run the database tests |
| `npm run db:lint` | Check the database functions |
| `npm run db:types` | Regenerate TypeScript types after a migration |
| `npm run db:stop` | Stop the local Supabase |

## Data isolation

Every company's data lives in the same tables, and PostgreSQL keeps it apart:

- **Row level security** is on for every table. A test fails if a new table is added without it.
- **Composite foreign keys** include the company, so a person can't be linked to another company's branch even by code that bypasses RLS.
- **Privileges** start from nothing. Signed-out visitors can't read any table.

| | Owner | Manager | Worker | Auditor |
| --- | --- | --- | --- | --- |
| See branches | All | Assigned | Assigned | All |
| See people in the company | Yes | Yes | Yes | Yes |
| See emails, two-factor status and invitations | Yes | No | No | Yes |
| Invite and remove people, change roles and branches | Yes | No | No | No |

A company always keeps at least one owner.

The local ports start at 55320, so Rondo can run next to another Supabase project.

## Sign-in

- Email and password, with a confirmed email.
- **Two-factor sign-in** with an authenticator app is required for owners, managers and auditors, and optional for workers. The database checks it too: a password alone opens no company data.
- **Recovery codes** let people in without their phone. Each works once.
- **Password reset** still asks for the two-factor code, and signs out every device.
- The session lives in `httpOnly` cookies. Only the server talks to Supabase.

The sign-in settings are in `supabase/config.jsonc`, and the emails in `supabase/templates`. A hosted project needs the same settings.

## Invitations

An owner invites an email address with a role and, for managers and workers, their branches.

- **The email holds no secret.** Only someone signed in with that confirmed address can accept, so a forwarded email lets nobody else in.
- Invitations work for 7 days. An owner can send one again or withdraw it.
- A company can send 50 invitations a day, and each one 5 times, so Rondo can't be used for spam.
- An account belongs to one company.

The app sends these emails over SMTP. Set `SMTP_URL`, `EMAIL_FROM` and `APP_URL` as in `.env.example`.

## Structure

```
src/
  app/          Routes only. Each page renders one feature component.
  features/     One folder per feature: components, actions, queries, utils
  components/   Shared layouts and UI primitives
  config/       Paths and navigation
  lib/          Small shared helpers
  types/        Generated database types
supabase/
  migrations/   Database schema and access rules
  templates/    Emails
  tests/        Database tests (pgTAP)
```

A feature never imports from another feature. Shared code moves to `components` or `lib`.
