# Umami

A recipe costing workbench for chefs, bakers, and food entrepreneurs. Turn messy spreadsheets into a living cost book — recipes, yields, and margins that update the moment a supplier price moves.

## Stack

- **Next.js 16** (App Router) — server components, server actions
- **Prisma 7** on Postgres (Supabase)
- **Supabase Auth** — email/password, JWT via `@supabase/ssr`
- **next-safe-action** + **react-hook-form** + **zod** — end-to-end typed forms
- **Tailwind v4** + **shadcn/ui** (Base UI primitives)
- **date-fns** for date formatting

## Getting started

```bash
pnpm install
cp .env.example .env.local  # fill in Supabase + DATABASE_URL
pnpm exec prisma migrate dev
pnpm dev
```

Then open http://localhost:3000.

## Folder structure

Server actions and their validation schemas live in sibling trees, one file per domain. The domain name is shared across both so it's obvious which files pair up.

```
src/
├── actions/
│   └── [domain].ts   ← "use server" — safe-action definitions
├── data/
│   └── [domain].ts   ← cached read queries (React.cache())
├── schemas/
│   └── [domain].ts   ← zod schemas, shared client + server
└── lib/
    ├── safe-action.ts  ← actionClient, authClient, workspaceClient
    ├── permissions.ts  ← requireRole helper
    └── auth.ts         ← requireWorkspaceMembership()
```

- **`src/actions/[domain].ts`** — server-side mutations. Uses `workspaceClient` from `@/lib/safe-action` for anything workspace-scoped; the middleware verifies membership and attaches `ctx.workspace` + `ctx.role`.
- **`src/data/[domain].ts`** — read queries. Called from server components; wrap in `React.cache()` to dedupe within a request.
- **`src/schemas/[domain].ts`** — zod schemas. Imported by both the action (server) and the form (client) so validation stays in one place.

Never inline zod schemas inside an action file — the client can't import from a `"use server"` module cleanly.

## Contributing

Issues and PRs welcome. See `CONTRIBUTING.md` (TODO) for setup notes and coding conventions.

## License

MIT
