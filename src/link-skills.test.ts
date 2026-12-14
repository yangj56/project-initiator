import { existsSync, lstatSync, mkdirSync, mkdtempSync, readlinkSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, expect, test } from "vitest";

import { AGENT_SKILL_DIRS, linkAgentSkills } from "./overlay.mjs";

let appDir: string;

beforeEach(() => {
  appDir = mkdtempSync(path.join(tmpdir(), "project-initiator-skills-"));
  mkdirSync(path.join(appDir, "skills/add-domain"), { recursive: true });
  writeFileSync(path.join(appDir, "skills/add-domain/SKILL.md"), "---\nname: add-domain\n---\n");
  mkdirSync(path.join(appDir, ".cursor"));
});

afterEach(() => {
  rmSync(appDir, { recursive: true, force: true });
});

test("links each agent skills folder to ../skills", async () => {
  await linkAgentSkills(appDir);
  expect(AGENT_SKILL_DIRS).toEqual([".cursor/skills", ".claude/skills", ".agents/skills"]);
  for (const dir of AGENT_SKILL_DIRS) {
    const target = path.join(appDir, dir);
    expect(lstatSync(target).isSymbolicLink()).toBe(true);
    expect(readlinkSync(target)).toBe("../skills");
    expect(existsSync(path.join(target, "add-domain/SKILL.md"))).toBe(true);
  }
});

test("running twice does not throw", async () => {
  await linkAgentSkills(appDir);
  await expect(linkAgentSkills(appDir)).resolves.toBeUndefined();
});

test("leaves an existing skills folder untouched", async () => {
  mkdirSync(path.join(appDir, ".claude/skills"), { recursive: true });
  await linkAgentSkills(appDir);
  expect(lstatSync(path.join(appDir, ".claude/skills")).isDirectory()).toBe(true);
  expect(lstatSync(path.join(appDir, ".claude/skills")).isSymbolicLink()).toBe(false);
});
