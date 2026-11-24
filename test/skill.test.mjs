import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { apply } from "../lib/index.js";
import { buildDesignRefSkill, SKILL_NAME } from "../lib/skill.js";

test("buildDesignRefSkill embeds the library root and citation instructions", () => {
  const skill = buildDesignRefSkill("/tmp/some-library");
  assert.equal(skill.name, SKILL_NAME);
  assert.equal(skill.name, "design-ref");
  assert.equal(skill.source, "runtime");
  assert.ok(skill.description.length > 0);
  assert.ok(skill.whenToUse.length > 0);
  assert.ok(skill.content.includes("/tmp/some-library"));
  assert.ok(skill.content.includes("/designs/<id>/DESIGN.md"));
  assert.ok(skill.content.includes("components"));
  assert.ok(skill.content.includes("只读引用"));
});

test("apply registers the design-ref skill when the skill registry is mounted", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dc-skill-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));

  const registered = [];
  const disposed = [];
  const skillCtx = {
    effect: (run) => {
      const dispose = run();
      return () => {
        dispose();
      };
    },
    skills: {
      register: (skill) => {
        registered.push(skill);
        return () => disposed.push(skill.name);
      },
    },
  };
  const ctx = {
    effect: (run) => run(),
    webServer: { register: () => () => {} },
    inject: (deps, callback) => {
      if (deps.includes("skills")) callback(skillCtx);
    },
  };

  apply(ctx, { libraryRoot: root, seedPaths: [], autoSeed: false });

  assert.equal(registered.length, 1);
  assert.equal(registered[0].name, "design-ref");
  assert.ok(registered[0].content.includes(root));
});

test("apply still mounts routes when the skill registry is absent", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dc-skill-absent-"));
  t.after(() => rm(root, { recursive: true, force: true }));

  const routes = [];
  const ctx = {
    effect: (run) => run(),
    webServer: { register: (route) => { routes.push(route); return () => {}; } },
    // No skills service: inject never invokes the callback.
    inject: () => {},
  };

  apply(ctx, { libraryRoot: root, seedPaths: [], autoSeed: false });
  assert.deepEqual(routes.map((route) => route.path), ["/design-console", "/design"]);
  assert.equal(routes.every((route) => route.kind === "prefix" && typeof route.handler === "function"), true);
});
