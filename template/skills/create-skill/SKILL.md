---
name: create-skill
description: Authors a new agent skill in the shared skills/ folder so Cursor, Claude Code, and Codex all load it. Use when the user asks to create, add, write, or update a skill, or to capture a repeatable workflow as a skill.
---

# Create a skill

Paths are from the repository root.

Skills live in `skills/<name>/SKILL.md`. `.cursor/skills`, `.claude/skills`,
and `.agents/skills` are symlinks to `skills/`. Write only in `skills/`.
Never create a real folder or file inside the agent folders, because that
would replace or shadow the link.

## Ask first

- What task the skill does, and when an agent should pick it up.
- The inputs the agent must ask the user for.
- Which existing code is the reference shape, for example the `health`
  domain.
- Whether a `.ai/` doc already covers the rules. Link it instead of
  restating it.

If the conversation already answers these, do not ask again.

## Name and frontmatter

- Folder name equals `name`: lowercase letters, digits, and hyphens, at
  most 64 characters. Start with a verb (`add-`, `update-`, `check-`).
- Do not reuse an existing name. Check `ls skills/` first.
- `description`: third person, at most 1024 characters, with what it does
  and when to use it, including the words a user would say.

```markdown
---
name: add-example
description: Scaffolds <what> in the shape of <reference>. Use when the user asks to <trigger words>.
---
```

The file must start with exactly `---`, then `name:`, then `description:`.

## Body

Match the existing skills. Use these sections, and drop any that are empty:

```markdown
# <Title>

Paths are from the repository root.

Rules: `.ai/<DOC>.md` (<section>). Reference: `<path to example code>`.

## Ask first
## Files
## Steps or Rules
## Do not
## Finish
```

- Refer to files by repo-root paths in backticks, not relative Markdown
  links. Agents open skills through the symlinks, so relative links resolve
  to the wrong place.
- Do not restate `.ai/` rules. Point to the section.
- Give exact paths, names, and signatures from this codebase. Leave
  general knowledge out.
- Keep `SKILL.md` under 500 lines. Move long reference material to a
  sibling file in the same folder and link it from `SKILL.md`, one level
  deep.
- A skill never tells an agent to `git commit`, `git push`, or run a
  database-mutating command. See `.ai/NEVER_DO.md`.
- End `## Finish` with `npm run check` when the skill changes code.

## Register it

Add a line for the new skill to the `## Skills` list in `.ai/AGENTS.md` and
to the `## Agent skills` paragraph in `README.md`.

## Finish

- `head -4 skills/<name>/SKILL.md` shows the frontmatter.
- `ls .cursor/skills/<name> .claude/skills/<name> .agents/skills/<name>`
  lists the file through each link.
- Run `npx prettier --check skills/<name>`.
