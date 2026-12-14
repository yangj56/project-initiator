# Scaffolding skills

Date: 2026-11-19

Status: Approved. Not committed.

Size: Small change

## Intent

Apps created by `project-initiator` get a generic `skills/` folder of agent
skills that scaffold new code in the shapes `.ai/PRACTICES.md` requires. One
copy serves Cursor, Claude Code, and Codex.

## Goals

- `template/skills/<name>/SKILL.md` becomes `skills/` at the root of the app.
- Five skills: `add-domain`, `add-table`, `add-route-handler`,
  `add-protected-route`, `add-upload-route`.
- Each skill links to the `.ai` docs instead of restating them, and copies the
  shape of the `health` domain.
- The CLI links `.cursor/skills`, `.claude/skills`, and `.agents/skills` to
  `../skills`, so each agent finds the same files.
- `.ai/AGENTS.md` and the generated README mention `skills/`.

## Non-goals

- Skills for working on this package.
- Windows support for the links.
- A session implementation. `add-protected-route` leaves a marked session
  check for the user to fill in.

## Approaches

| Approach | Trade-off | Outcome |
| --- | --- | --- |
| One `skills/` folder, linked from each agent folder by the CLI | One place to edit. Needs a CLI step. Symlinks are weak on Windows. | **Chosen** |
| Copy the skills into each agent folder | Works everywhere. Three copies drift. | Rejected |
| One agent folder only, rely on others reading it | No sync. An agent that does not read it silently gets nothing. | Rejected |

## Decided

- `copyTree` copies files and folders only, so the links are a new CLI step
  after the overlay: `linkAgentSkills(appDir)`. It creates relative symlinks
  and skips any path that already exists.
- Skills never run database-mutating commands. `add-table` tells the user to
  run `npm run drizzle:generate`.
- Skills end with `npm run check`.

## Left to the builder

- Skill wording, within the `.ai` rules.
