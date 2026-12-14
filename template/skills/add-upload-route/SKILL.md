---
name: add-upload-route
description: Scaffolds a file upload flow on src/lib/storage (local or S3) with Zod-validated type and size, server-generated keys, and byte sniffing before a row is saved. Use when the user asks for file, image, avatar, or document uploads, or presigned URLs.
---

# Add an upload route

Paths are from the repository root.

Rules: `.ai/PRACTICES.md` (Upload safety) and `.ai/SECURITY.md`. The storage API lives in
`src/lib/storage/`: `getStorageAdapter()` returns `presignPut`,
`presignGet`, `peek`, `read`, and `remove`. Local writes use
`writeLocalObject` from `src/lib/storage/local.ts`. Validate keys with
`isSafeStorageKey` from `src/lib/storage/key.ts`.

Filenames, content types, sizes, and keys from the browser are untrusted.

## Ask first

- What is uploaded, the allowed MIME types, and the maximum size.
- Who may upload. Usually this is protected, so use the
  `add-protected-route` skill for the session check.
- The table that records the upload. Use the `add-table` skill.

## Shared validation

Create `src/lib/storage/validate.ts` with:

- `export const ALLOWED_TYPES = ["image/jpeg", "image/png"] as const` (adjust
  per upload kind) and `MAX_BYTES`. Never allow `image/svg+xml`, `text/html`,
  or any XML or script type. They can run script and have no magic bytes.
- `sniffMatches(bytes: Uint8Array, contentType: string): boolean` that checks
  magic bytes, for example `FF D8 FF` for JPEG and `89 50 4E 47` for PNG.
- `buildStorageKey(scope: string): string` that returns
  `${scope}/${crypto.randomUUID()}` and never uses the client filename.
- `isOwnedKey(storageKey: string, scope: string): boolean` that is true only
  for an exact `^<scope>/<uuid>$` match and `isSafeStorageKey`. Do not use
  `startsWith`, because `u1` would also match `u10/...`.

In the domain's `input.ts`:
`{ contentType: z.enum(ALLOWED_TYPES), size: z.number().int().positive().max(MAX_BYTES) }`.

The scope always includes the signed-in user, for example
`avatars/${session.userId}`, so one user cannot complete or read another
user's key. Both the local and S3 paths use these helpers.

## Flow

1. Parse `{ contentType, size }` with Zod, then check the session.
2. Generate the key on the server with `buildStorageKey(scope)`.
3. S3 (`env.STORAGE_DRIVER === "s3"`):
   - Return `presignPut({ storageKey, contentType })` and the key.
   - A presigned PUT does not enforce size. Add
     `head(args: { storageKey: string }): Promise<{ size: number } | null>`
     to `StorageAdapter` in `types.ts`, `s3.ts` (`HeadObjectCommand`
     `ContentLength`), and `local.ts` (`stat`).
   - In a second "complete" call, parse the key with Zod, re-check the
     session, and reject unless `isOwnedKey(key, scope)` passes and no row
     exists for that key yet.
   - `head` the object. If it is missing or larger than `MAX_BYTES`, `remove`
     it and create no row.
   - `peek` the first bytes and run `sniffMatches`. On a mismatch, `remove`
     the object and create no row.
4. Local: reject when the `Content-Length` header is missing or over
   `MAX_BYTES` before reading the body. Then check the actual byte count, run
   `sniffMatches`, and `writeLocalObject`.
5. Only after the size and bytes checks pass, insert the row through the
   repository.

## Serving

- Load the row on the server and check ownership or visibility first.
- S3: `presignGet`. Local: `presignGet` throws, so stream `read` from a
  Route Handler.
- Set `Content-Type` from the stored row, `X-Content-Type-Options: nosniff`,
  and `Content-Disposition: attachment` for every type that is not a
  sniffed raster image.

## Finish

Add Vitest tests for `sniffMatches` (match and mismatch), an oversize
request (rejected before presign), an oversize stored object (removed, no
row), and a key from another user's scope or a prefix lookalike such as `u10`
for `u1` (rejected). Run `npm run check`.
