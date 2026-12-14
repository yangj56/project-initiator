---
name: add-table
description: Adds a Drizzle Postgres table to src/db/schema.ts and wires its repository to @/lib/db. Use when the user asks to add a table, model, column set, or persist data for a domain.
---

# Add a table

Paths are from the repository root.

Rules: `.ai/PRACTICES.md` (Database changes), `.ai/CODE_NEXTJS.md` section 4,
and `.ai/NEVER_DO.md`.

## Ask first

- Table name (plural snake_case, such as `team_members`) and the domain it
  belongs to.
- Columns, types, nullability, defaults, uniqueness, and foreign keys.

## Steps

1. In `src/db/schema.ts`, define the table with `pgTable` from
   `drizzle-orm/pg-core`. Use a `uuid` or `text` primary key with a default,
   and `createdAt` / `updatedAt` as `timestamp(..., { withTimezone: true })`
   with `.defaultNow().notNull()`. Export the table and its types:
   `export type X = typeof xs.$inferSelect;` and
   `export type NewX = typeof xs.$inferInsert;`.
2. Once the schema exports a table, pass `{ schema }` into `drizzle` in
   `src/lib/db.ts`: `import * as schema from "@/db/schema"`, then
   `drizzle(pool, { schema })`. Do this only once.
3. In `src/repositories/<domain>.ts` (create it with the `add-domain` skill
   if missing), import `db` from `@/lib/db` and the table from
   `@/db/schema`. Use the query builder. Open `db.transaction` when one write
   spans several tables. Raw `sql` is allowed only with parameterized values.
4. Make sure the domain's `input.ts` matches the column limits, for example
   a `varchar(120)` column gets a `.max(120)` schema.

## Migrations

Do not run migration, push, or any other database-mutating command. Tell the
user to run:

```bash
npm run drizzle:generate
npm run drizzle:check
```

They apply migrations themselves. The Vercel build never runs them.

## Finish

Run `npm run check`.
