---
name: add-protected-route
description: Creates a signed-in-only page under src/app/(private)/ with server-side session checks in its Actions and Route Handlers. Use when the user asks for a protected, private, authenticated, dashboard, account, or admin page.
---

# Add a protected route

Paths are from the repository root.

Rules: `.ai/PRACTICES.md` (Folder structure, Auth) and `.ai/SECURITY.md`.
UI visibility is not
authorization. `proxy.ts` is not enough for auth.

## Ask first

- URL segment and what the page shows.
- Whether a session implementation exists. The starter ships none.

## Session helper

If `src/lib/session.ts` does not exist, create it and tell the user it must
be replaced with a real auth provider:

```ts
import "server-only";

export type Session = { userId: string };

export async function getSession(): Promise<Session | null> {
  return null;
}
```

Returning `null` denies by default, so protected routes stay closed until
real auth is wired in. Do not pick or install an auth library unless the
user asks.

## Files

```text
src/app/(private)/layout.tsx          redirect("/") when getSession() is null
src/app/(private)/<segment>/page.tsx  Server Component
```

- The layout check improves the experience. It is not the security
  boundary.
- The page reads data through `src/app/actions/<domain>/queries.ts`. It never
  imports repositories or `@/lib/db`.
- Every query, Action, and Route Handler the page uses calls `getSession()`
  itself, after `safeParse` and before the repository call. A missing
  session returns `{ ok: false as const, error: "Unauthorized" as const }`.
- Ownership: validate the client ID, load the record on the server, and
  compare it to `session.userId`.
- Private APIs go under `src/app/(private)/api/`. Use the
  `add-route-handler` skill.

## Finish

Add a test that a query returns `Unauthorized` and skips the repository when
`getSession` resolves `null`. Run `npm run check`. Record the new route in
`project.md`.
