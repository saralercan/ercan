import { cp, mkdir, readdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function installVinterroCodex({ home = homedir(), sourceRoot = repoRoot, dryRun = false } = {}) {
  const sourceAgents = path.join(sourceRoot, "codex-global", "agents");
  const sourceSkill = path.join(sourceRoot, "codex-global", "skills", "vinterro-agent");
  const targetAgents = path.join(home, ".codex", "agents");
  const targetSkill = path.join(home, ".agents", "skills", "vinterro-agent");
  const results = [];

  await stat(sourceAgents);
  await stat(path.join(sourceSkill, "SKILL.md"));
  if (!dryRun) {
    await mkdir(targetAgents, { recursive: true });
    await mkdir(path.dirname(targetSkill), { recursive: true });
  }

  for (const file of (await readdir(sourceAgents)).filter((name) => name.endsWith(".toml")).sort()) {
    const destination = path.join(targetAgents, file);
    let exists = false;
    try { await stat(destination); exists = true; }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    if (exists) results.push({ path: destination, status: "skipped-existing" });
    else {
      if (!dryRun) await cp(path.join(sourceAgents, file), destination);
      results.push({ path: destination, status: dryRun ? "would-install" : "installed" });
    }
  }

  const skillFile = path.join(targetSkill, "SKILL.md");
  let skillExists = false;
  try { await stat(skillFile); skillExists = true; }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  if (skillExists) results.push({ path: skillFile, status: "skipped-existing" });
  else {
    if (!dryRun) {
      await mkdir(targetSkill, { recursive: true });
      await cp(sourceSkill, targetSkill, { recursive: true, errorOnExist: true, force: false });
    }
    results.push({ path: skillFile, status: dryRun ? "would-install" : "installed" });
  }
  return results;
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (invokedPath === import.meta.url) {
  const results = await installVinterroCodex({ dryRun: process.argv.includes("--dry-run") });
  for (const item of results) process.stdout.write(item.status + ": " + item.path + "\n");
}
