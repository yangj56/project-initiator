---
name: add-route-handler
description: Scaffolds a Next.js App Router Route Handler under (public)/api or (private)/api that validates every input with Zod before any repository call. Use when the user needs an HTTP endpoint, REST API, webhook, or route.ts.
---

# Add a Route Handler

Paths are from the repository root.

Rules: `.ai/PRACTICES.md` (API routes, Zod, Auth) and `.ai/SECURITY.md`.
Reference:
`src/app/(public)/api/health/route.ts`.

Normal UI reads and writes use Server Actions, not routes. Add a route only
when an HTTP caller needs one. If that is unclear, ask.

## Ask first

- Path, methods, and who calls it.
- Public (no session: webhooks, public reads, upload handshakes) or private
  (requires a session). If one endpoint is mixed, split it.
- Params, query string, and body shape.

## Location

```text
src/app/(public)/api/<domain>/.../route.ts
src/app/(private)/api/<domain>/.../route.ts
```

## Handler order

1. Read the input. In Next.js 16, `params` is a Promise:
   `{ params }: { params: Promise<{ id: string }> }`, then `await params`.
   For JSON, call `parseJsonBody(req)` from `@/lib/api-utils` and return its
   `response` when `ok` is false.
2. Parse every input (params, query string, body, form data) with a schema
   from `src/app/actions/<domain>/input.ts`. Reuse the Action's schema when
   the shape is the same. On failure, return
   `NextResponse.json({ error: "Validation failed" }, { status: 400 })`.
3. Private routes only: check the session, then return 401 when there is no
   session and 403 when the session does not own the resource. Load the
   record on the server before checking ownership.
4. Call the domain's `queries.ts` or `actions.ts` function, or the
   repository, only after steps 2 and 3.
5. Return JSON without internals: no stack traces and no raw database errors.

Webhooks use a different first step. The signature covers the raw bytes,
so read `await req.text()`, verify the signature with
`crypto.timingSafeEqual` against the secret from `src/env.ts`, and return
401 on a mismatch. Only then `JSON.parse` the text (400 on failure) and
continue at step 2. Do not use `parseJsonBody` for webhooks.

## Finish

Add a Vitest test for the 400 path when the handler has logic beyond the
health pattern. Run `npm run check`. Optionally extend
`e2e/smoke.spec.ts` for public routes.
