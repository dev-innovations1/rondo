# Rondo

Multi-tenant B2B SaaS for inspections, incidents and tasks.

Each company gets its own space with branches. Workers complete checklists and report incidents, and Rondo turns problems into tasks with a responsible person and a deadline.

> In development. The app shell is in place; features arrive one pull request at a time.

## Stack

In use: Next.js, TypeScript, Tailwind CSS, shadcn/ui conventions, Vitest, GitHub Actions.

Planned: Supabase (PostgreSQL, RLS, Auth), Stripe Billing, Playwright, Sentry, Docker, AWS ECS with Terraform.

## Getting started

Requires Node 22.13 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |
| `npm run typecheck` | Check types |
| `npm test` | Run unit tests |

## Structure

```
src/
  app/          Routes only. Each page renders one feature component.
  features/     One folder per feature: components, hooks, utils
  components/   Shared layouts and UI primitives
  config/       Paths and navigation
  lib/          Small shared helpers
```

A feature never imports from another feature. Shared code moves to `components` or `lib`.
