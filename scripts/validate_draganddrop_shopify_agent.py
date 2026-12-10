#!/usr/bin/env python3
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NAME = "Drag&Drop Shopify Permanent Specialist"
KEY = "draganddrop-shopify"
UUID = "d85cded8-4456-41bf-8569-2b29df352307"
ROLE = "dragdrop_shopify_specialist"

PATHS = {
    "runtime": ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json",
    "matrix": ROOT / "docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json",
    "bundle": ROOT / "plugins/vinterro-one/skills/vinterro-one-router/references/VINTERRO_RUNTIME_AGENT_MANIFEST.json",
    "root": ROOT / "AGENTS.md",
    "registry": ROOT / "docs/standards/AGENT_REGISTRY.md",
    "project": ROOT / "projects/dragdrop/AGENTS.md",
    "standard": ROOT / "docs/standards/DRAGDROP_SHOPIFY_AGENT.md",
    "skill": ROOT / ".agents/skills/draganddrop-shopify/SKILL.md",
    "router": ROOT / "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md",
    "api": ROOT / "supabase/functions/ercan-os-api/index.ts",
    "codex_global": ROOT / "codex-global/agents/draganddrop-shopify.toml",
    "codex_local": ROOT / ".codex/agents/draganddrop-shopify.toml",
    "eval": ROOT / "docs/evals/DRAGDROP_SHOPIFY_AGENT_REGRESSION.md",
}


def fail(message: str, failures: list[str]) -> None:
    failures.append(message)


def main() -> int:
    failures: list[str] = []
    for label, path in PATHS.items():
        if not path.is_file():
            fail(f"missing {label}: {path.relative_to(ROOT)}", failures)
    if failures:
        for item in failures:
            print(f"FAIL: {item}", file=sys.stderr)
        return 2

    runtime = json.loads(PATHS["runtime"].read_text(encoding="utf-8"))
    matrix = json.loads(PATHS["matrix"].read_text(encoding="utf-8"))
    bundle = json.loads(PATHS["bundle"].read_text(encoding="utf-8"))
    agents = runtime.get("agents") or []
    profiles = matrix.get("profiles") or []
    agent = next((item for item in agents if item.get("agent_key") == KEY), None)
    profile = next((item for item in profiles if item.get("agent_key") == KEY), None)

    if len(agents) != 117 or runtime.get("runtime_agent_count") != len(agents):
        fail("canonical runtime manifest must contain 117 entries and match its count", failures)
    if len(profiles) != 117 or matrix.get("agent_count") != len(profiles):
        fail("expertise matrix must contain 117 profiles and match its count", failures)
    if runtime.get("active_agent_count") != sum(1 for item in agents if item.get("status") == "active"):
        fail("active_agent_count disagrees with runtime entries", failures)
    if runtime != bundle:
        fail("canonical and bundled runtime manifests differ", failures)
    if not agent or (agent.get("name"), agent.get("role"), agent.get("runtime_uuid")) != (NAME, ROLE, UUID):
        fail("permanent runtime identity name/role/UUID mismatch", failures)
    if agent.get("status") != "active" or agent.get("activation") != "jit" or agent.get("default_state") != "STANDBY":
        fail("runtime identity must be active, JIT and STANDBY by default", failures)
    if not profile or profile.get("name") != NAME or profile.get("role") != ROLE:
        fail("matching expertise profile missing or mismatched", failures)
    if profile.get("research_policy", {}).get("internal_sku_format") != "DD-2TW-{ShopifyVariantID}":
        fail("expertise profile missing exact internal SKU convention", failures)
    if profile.get("curriculum", {}).get("brand_directory_target", {}).get("page_handle") != "b2b-markalar":
        fail("canonical B2B directory target missing from expertise curriculum", failures)
    if profile.get("curriculum", {}).get("theme_mismatch_fail_closed", {}).get("requires_explicit_user_authorization") is not True:
        fail("theme mismatch fail-closed policy missing", failures)
    if "B2B brand directory canonical target" not in agent.get("instructions", ""):
        fail("runtime instructions missing canonical B2B brand directory", failures)
    if "Fail-closed theme mismatch observed 2026-12-10" not in agent.get("instructions", ""):
        fail("runtime instructions missing theme mismatch guard", failures)


    root = PATHS["root"].read_text(encoding="utf-8")
    registry = PATHS["registry"].read_text(encoding="utf-8")
    project = PATHS["project"].read_text(encoding="utf-8")
    standard = PATHS["standard"].read_text(encoding="utf-8")
    skill = PATHS["skill"].read_text(encoding="utf-8")
    router = PATHS["router"].read_text(encoding="utf-8")
    api = PATHS["api"].read_text(encoding="utf-8")
    global_toml = PATHS["codex_global"].read_text(encoding="utf-8")
    local_toml = PATHS["codex_local"].read_text(encoding="utf-8")
    evaluation = PATHS["eval"].read_text(encoding="utf-8")

    required = (
        (root, "Vinterro One remains the central orchestrator", "root authority"),
        (root, "/shopify", "root command route"),
        (registry, "| 117 | Drag&Drop Shopify Permanent Specialist |", "registry row 117"),
        (project, "separate permanent Vinterro One runtime identity", "project runtime identity"),
        (project, "draganddrop_shopify_operator", "project Codex identity"),
        (standard, "official brand website first", "logo/product source priority"),
        (standard, "verified concept/design stores", "concept-store fallback"),
        (standard, "/pages/b2b-markalar", "canonical B2B brand directory"),
        (standard, "templates/page.b2b-markalar.json", "B2B directory template"),
        (standard, "/pages/tasarimcilar", "separate designer directory"),
        (standard, "Fail-closed theme mismatch observed 2026-12-10", "theme mismatch fail-closed guard"),
        (skill, "/pages/b2b-markalar", "skill canonical B2B directory"),
        (skill, "/pages/tasarimcilar", "skill separate designer directory"),

        (standard, "DD-2TW-{ShopifyVariantID}", "internal SKU format"),
        (standard, "draganddrop.internal_barcode", "internal barcode metafield"),
        (standard, "identifier_exists=false", "Google identifier policy"),
        (skill, "DD-2TW-{ShopifyVariantID}", "skill SKU format"),
        (skill, "Code 128", "skill barcode format"),
        (router, "draganddrop-shopify", "ChatGPT router integration"),
        (api, "DRAGDROP_SHOPIFY_AGENT_UUID", "API UUID binding"),
        (api, "route_blocked: routeBlocked", "fail-closed route flag"),
        (api, "route_block_reason: routeBlocked ?", "fail-closed route reason"),
        (api, "const primary = masterMode", "central orchestrator precedence"),
        (global_toml, "separate permanent Vinterro One runtime identity", "global Codex identity"),
        (local_toml, "separate permanent Vinterro One runtime identity", "local Codex identity"),
        (evaluation, "/draganddrop /shopify", "combined-command regression"),
    )
    for text, needle, label in required:
        if needle not in text:
            fail(f"{label}: missing {needle!r}", failures)
    if global_toml != local_toml:
        fail("global and local Codex specialist configs differ", failures)
    for text, label in ((root, "root"), (registry, "registry"), (project, "project"), (standard, "standard"), (skill, "skill"), (router, "router")):
        if "not a new Vinterro One runtime identity" in text or "not a new runtime identity" in text:
            fail(f"stale adapter-only language remains in {label}", failures)
    if project.count("## Permanent Drag&Drop Shopify runtime specialist") != 1:
        fail("project adapter must contain exactly one specialist section", failures)

    if failures:
        print("Drag&Drop Shopify permanent specialist validator: FAIL", file=sys.stderr)
        for item in failures:
            print(f"  - {item}", file=sys.stderr)
        return 1
    print("Drag&Drop Shopify permanent specialist validator: PASS")
    print("Runtime registry/profile/bundle: 117 entries; UUID and role aligned")
    print("API routing: command aliases, master orchestrator precedence and fail-closed guard present")
    print("Codex, ChatGPT router, project contract and regression suite: synchronized")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
