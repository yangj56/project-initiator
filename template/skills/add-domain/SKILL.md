---
name: add-domain
description: Scaffolds a new feature domain (Zod input, queries, Server Actions, repository, Vitest test) in the shape of the health domain. Use when the user asks to add a feature, domain, entity, or a new set of reads and writes.
---

# Add a domain

Paths are from the repository root.

Rules: `.ai/PRACTICES.md` (folder structure, data flow, Zod) and
`.ai/CODE_NEXTJS.md` section 3. The
reference implementation is `src/app/actions/health/` and
`src/repositories/health.ts`. Copy its shape, not its contents.

## Ask first

- Domain name: lowercase, singular, kebab-case (`invoice`, `team-member`).
- The reads and writes it needs, and the input fields of each.
- Whether it is public or protected. Protected domains also need
  the `add-protected-route` skill.

## Files

```text
src/app/actions/<domain>/input.ts        Zod schemas, one per input shape
src/app/actions/<domain>/queries.ts      reads
src/app/actions/<domain>/actions.ts      "use server"; mutations
src/app/actions/<domain>/queries.test.ts Vitest
src/repositories/<domain>.ts             import "server-only"; Drizzle
```

## Rules for each file

- `input.ts`: export `<name>Input = z.object({...})`. Bound every string
  (`.trim().max(n)`) and number. Export `type X = z.infer<typeof xInput>`
  only when another file needs it.
- `queries.ts` and `actions.ts`: each function takes `input: unknown`, calls
  `safeParse`, and on failure returns
  `{ ok: false as const, error: "Validation failed" as const }` without
  calling the repository. On success it calls the repository and returns
  `{ ok: true as const, ... }`.
- Protected functions check the session after parsing and before the
  repository call.
- `actions.ts` starts with `"use server"` and revalidates the paths or tags
  it changes.
- Repository: starts with `import "server-only"`. Takes already-parsed,
  typed input. It is the only layer that may import `@/lib/db`. If the
  domain needs a table, use the `add-table` skill.
- Test: mock `@/repositories/<domain>` with `vi.mock`. Cover one valid input,
  one invalid input per bound, and that an invalid input returns
  `Validation failed` without calling the repository. See
  `src/app/actions/health/queries.test.ts`.

## Do not

- Import `@/lib/db` or `@/repositories/*` from pages, layouts, or client
  components.
- Add a `server/` folder or put schemas outside `input.ts`.

## Finish

Run `npm test -- src/app/actions/<domain>`, then `npm run check`. Update
`project.md` when user-visible behavior changes.
