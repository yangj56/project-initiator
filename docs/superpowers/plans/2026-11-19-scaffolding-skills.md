# Scaffolding skills Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a generic `skills/` folder in generated apps, linked from each agent's skills folder.

**Architecture:** Skill files live in `template/skills/` and are copied by the existing overlay. A new `linkAgentSkills(appDir)` in `src/overlay.mjs` creates relative symlinks from `.cursor/skills`, `.claude/skills`, and `.agents/skills` to `../skills`; `src/cli.mjs` calls it after `applyOverlay`.

**Tech Stack:** Node ESM, `node:fs/promises`, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-19-scaffolding-skills-design.md`

## Global Constraints

- Node `>=24`. No new dependencies.
- Skill `name` is lowercase-hyphen, matches its folder, under 64 chars. `description` is third person and says what and when.
- Skills link to `.ai/*.md` and do not restate rules.
- No skill runs database-mutating commands, `git commit`, or `git push`.
- The agent does not commit. Commit steps are left to the user.

## Review Focus

- `linkAgentSkills` on an app where `.cursor/` already exists (it does, from the template): must create `.cursor/skills` without error.
- Running `linkAgentSkills` twice: second run must not throw.
- A link target must be relative (`../skills`) so the repo works after it is moved or cloned.
- `npm pack` must include `template/skills/**` (covered by `files: ["template"]`; verify in Task 1).
- Each `SKILL.md` must have valid frontmatter with `name` equal to its folder.

---

### Task 1: Skill files in the template

**Files:**
- Create: `template/skills/{add-domain,add-table,add-route-handler,add-protected-route,add-upload-route}/SKILL.md`
- Modify: `src/template-manifest.test.ts`

- [ ] **Step 1:** Add the five `skills/<name>/SKILL.md` paths to `required` and add test `skills have frontmatter matching their folder` that reads each file and asserts it starts with `---\nname: <folder>\ndescription: ` .
- [ ] **Step 2:** `npm test -- src/template-manifest.test.ts`. Expected: FAIL (missing files).
- [ ] **Step 3:** Write the five skills. Each: inputs to ask for, files to create modeled on `health`, links to the governing `.ai` doc, ends with `npm run check`.
- [ ] **Step 4:** Run the test. Expected: PASS. Run `npm pack --dry-run` and confirm `template/skills/` files are listed.

### Task 2: Link agent skill folders

**Files:**
- Modify: `src/overlay.mjs`, `src/cli.mjs`
- Create: `src/link-skills.test.ts`

**Interfaces:**
- Produces: `export const AGENT_SKILL_DIRS = [".cursor/skills", ".claude/skills", ".agents/skills"]` and `export async function linkAgentSkills(appDir: string): Promise<void>`.

- [ ] **Step 1:** Test in a temp dir with `skills/` and an existing `.cursor/`: after `linkAgentSkills`, each entry is a symlink whose `readlink` is `../skills` and resolves to a dir containing the skill; a second call does not throw; a pre-existing real `.claude/skills` directory is left untouched.
- [ ] **Step 2:** Run. Expected: FAIL (`linkAgentSkills` not exported).
- [ ] **Step 3:** Implement with `mkdir(parent, { recursive: true })`, `lstat` to skip existing, `symlink("../skills", target, "dir")`. Call it in `cli.mjs` right after `applyOverlay`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.

### Task 3: Docs

**Files:**
- Modify: `template/.ai/AGENTS.md`, `template/README.md`, `docs/superpowers/README.md`

- [ ] **Step 1:** `.ai/AGENTS.md` gets a `## Skills` section listing the five skills. `template/README.md` gets a short `## Agent skills` section. `docs/superpowers/README.md` gets a row for this spec and plan.
- [ ] **Step 2:** `npm test`. Expected: PASS.
