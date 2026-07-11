# Folder structure

Server actions and their validation schemas are split into sibling trees, one file per domain. The domain name is shared across both.

```
src/
├── actions/
│   └── [domain].ts   ← "use server" — safe-action definitions
└── schemas/
    └── [domain].ts   ← zod schemas, shared client + server
```

- **`src/actions/[domain].ts`** — server-side logic. Exports safe-action clients (built on `@/lib/safe-action`) that take a `parsedInput` from the matching schema.
- **`src/schemas/[domain].ts`** — pure zod schemas. Imported by the action (server) and by the form (client) so validation stays in one place.

Example — the auth domain:

```
src/actions/auth.ts    — signup, login, logout actions
src/schemas/auth.ts    — signupSchema, loginSchema
```

When adding a new domain (e.g. `recipes`, `ingredients`, `workspaces`), create both files under the shared name. Never inline zod schemas inside an action file — the client can't import from a `"use server"` module cleanly.
