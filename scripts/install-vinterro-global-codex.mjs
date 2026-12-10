import { cp, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function installVinterroCodex({ home = homedir(), sourceRoot = repoRoot, dryRun = false } = {}) {
  const sourceAgents = path.join(sourceRoot, "codex-global", "agents");
  const sourceSkillFile = path.join(sourceRoot, "codex-global", "skills", "vinterro-agent", "SKILL.md");
  const targetAgents = path.join(home, ".codex", "agents");
  const targetSkill = path.join(home, ".agents", "skills", "vinterro-agent");
  const results = [];

  await stat(sourceAgents);
  await stat(sourceSkillFile);
  if (!dryRun) {
    await mkdir(targetAgents, { recursive: true });
    await mkdir(path.dirname(targetSkill), { recursive: true });
  }

  for (const file of (await readdir(sourceAgents)).filter((name) => name.endsWith(".toml")).sort()) {
    const source = path.join(sourceAgents, file);
    const destination = path.join(targetAgents, file);
    const sourceContent = await readFile(source, "utf8");
    let existingContent = null;
    try { existingContent = await readFile(destination, "utf8"); }
    catch (error) { if (error.code !== "ENOENT") throw error; }

    if (existingContent !== null) {
      const managedDragDropAgent = file === "draganddrop-shopify.toml"
        && existingContent.includes("draganddrop-shopify")
        && existingContent.includes("Vinterro One");
      if (managedDragDropAgent && existingContent !== sourceContent) {
        if (!dryRun) await writeFile(destination, sourceContent, "utf8");
        results.push({ path: destination, status: dryRun ? "would-update-managed" : "updated-managed" });
      } else {
        results.push({ path: destination, status: existingContent === sourceContent ? "already-current" : "skipped-existing" });
      }
    } else {
      if (!dryRun) await cp(source, destination);
      results.push({ path: destination, status: dryRun ? "would-install" : "installed" });
    }
  }

  const skillDestination = path.join(targetSkill, "SKILL.md");
  let skillExists = false;
  try { await stat(skillDestination); skillExists = true; }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  if (skillExists) results.push({ path: skillDestination, status: "skipped-existing" });
  else {
    if (!dryRun) {
      await mkdir(targetSkill, { recursive: true });
      await cp(sourceSkillFile, skillDestination);
    }
    results.push({ path: skillDestination, status: dryRun ? "would-install" : "installed" });
  }
  return results;
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (invokedPath === import.meta.url) {
  const results = await installVinterroCodex({ dryRun: process.argv.includes("--dry-run") });
  for (const item of results) process.stdout.write(item.status + ": " + item.path + "\n");
}
