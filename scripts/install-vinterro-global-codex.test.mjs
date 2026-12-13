import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { installVinterroCodex } from "./install-vinterro-global-codex.mjs";

async function fixture() {
  const sourceRoot = await mkdtemp(path.join(os.tmpdir(), "vinterro-source-"));
  const home = await mkdtemp(path.join(os.tmpdir(), "vinterro-home-"));
  await mkdir(path.join(sourceRoot, "codex-global", "agents"), { recursive: true });
  await mkdir(path.join(sourceRoot, "codex-global", "skills", "vinterro-agent"), { recursive: true });
  await writeFile(path.join(sourceRoot, "codex-global", "agents", "vinterro-qa.toml"), 'name = "vinterro_independent_qa"\n');
  await writeFile(path.join(sourceRoot, "codex-global", "skills", "vinterro-agent", "SKILL.md"), "# Vinterro Agent\n");
  return { sourceRoot, home };
}

test("installs global agents and skill", async () => {
  const f = await fixture();
  try {
    const result = await installVinterroCodex({ home: f.home, sourceRoot: f.sourceRoot });
    assert.equal(result.length, 2);
    assert.equal(await readFile(path.join(f.home, ".codex", "agents", "vinterro-qa.toml"), "utf8"), 'name = "vinterro_independent_qa"\n');
    assert.equal(await readFile(path.join(f.home, ".agents", "skills", "vinterro-agent", "SKILL.md"), "utf8"), "# Vinterro Agent\n");
  } finally {
    await rm(f.sourceRoot, { recursive: true, force: true });
    await rm(f.home, { recursive: true, force: true });
  }
});

test("installs the dedicated Drag&Drop Shopify adapter from the global agent bundle", async () => {
  const f = await fixture();
  const content = 'name = "draganddrop_shopify_operator"\\n';
  try {
    await writeFile(path.join(f.sourceRoot, "codex-global", "agents", "draganddrop-shopify.toml"), content);
    const result = await installVinterroCodex({ home: f.home, sourceRoot: f.sourceRoot });
    const installed = result.find((item) => item.path.endsWith("draganddrop-shopify.toml"));
    assert.equal(installed?.status, "installed");
    assert.equal(await readFile(path.join(f.home, ".codex", "agents", "draganddrop-shopify.toml"), "utf8"), content);
  } finally {
    await rm(f.sourceRoot, { recursive: true, force: true });
    await rm(f.home, { recursive: true, force: true });
  }
});


test("installs the dedicated permanent Instagram specialist adapter from the global agent bundle", async () => {
  const f = await fixture();
  const content = 'name = "instagram_specialist_operator"\\n';
  try {
    await writeFile(path.join(f.sourceRoot, "codex-global", "agents", "instagram-specialist.toml"), content);
    const result = await installVinterroCodex({ home: f.home, sourceRoot: f.sourceRoot });
    const installed = result.find((item) => item.path.endsWith("instagram-specialist.toml"));
    assert.equal(installed?.status, "installed");
    assert.equal(await readFile(path.join(f.home, ".codex", "agents", "instagram-specialist.toml"), "utf8"), content);
  } finally {
    await rm(f.sourceRoot, { recursive: true, force: true });
    await rm(f.home, { recursive: true, force: true });
  }
});

test("skips existing files and never overwrites them", async () => {
  const f = await fixture();
  try {
    const agentPath = path.join(f.home, ".codex", "agents", "vinterro-qa.toml");
    const skillPath = path.join(f.home, ".agents", "skills", "vinterro-agent", "SKILL.md");
    await mkdir(path.dirname(agentPath), { recursive: true });
    await mkdir(path.dirname(skillPath), { recursive: true });
    await writeFile(agentPath, "existing-agent");
    await writeFile(skillPath, "existing-skill");
    const result = await installVinterroCodex({ home: f.home, sourceRoot: f.sourceRoot });
    assert.ok(result.every((item) => item.status === "skipped-existing"));
    assert.equal(await readFile(agentPath, "utf8"), "existing-agent");
    assert.equal(await readFile(skillPath, "utf8"), "existing-skill");
  } finally {
    await rm(f.sourceRoot, { recursive: true, force: true });
    await rm(f.home, { recursive: true, force: true });
  }
});

test("dry run does not create global files", async () => {
  const f = await fixture();
  try {
    const result = await installVinterroCodex({ home: f.home, sourceRoot: f.sourceRoot, dryRun: true });
    assert.ok(result.every((item) => item.status === "would-install"));
    await assert.rejects(readFile(path.join(f.home, ".codex", "agents", "vinterro-qa.toml"), "utf8"), { code: "ENOENT" });
  } finally {
    await rm(f.sourceRoot, { recursive: true, force: true });
    await rm(f.home, { recursive: true, force: true });
  }
});
