#!/usr/bin/env python3
from __future__ import annotations

import json
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KEY = "draganddrop-shopify"
NAME = "Drag&Drop Shopify Permanent Specialist"
UUID = "d85cded8-4456-41bf-8569-2b29df352307"
ROLE = "dragdrop_shopify_specialist"
CODEX = "draganddrop_shopify_operator"


def require(condition: bool, message: str, failures: list[str]) -> None:
    if not condition:
        failures.append(message)


def main() -> int:
    failures: list[str] = []
    surfaces = {
        "AGENTS.md": [KEY, CODEX, "/draganddrop", "/shopify", "separate permanent runtime identity"],
        "projects/dragdrop/AGENTS.md": [KEY, CODEX, UUID, "not an adapter alias"],
        ".agents/skills/portable-agent-router/SKILL.md": [KEY, CODEX, UUID, "not an alias of the project lead"],
        ".agents/skills/draganddrop-shopify/SKILL.md": [KEY, CODEX, UUID],
        "docs/standards/DRAGDROP_SHOPIFY_AGENT.md": [KEY, CODEX, UUID, "verified concept/design stores"],
        "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md": [KEY, CODEX, UUID],
        "codex-global/agents/vinterro-master.toml": [KEY, CODEX, UUID, "separate permanent Vinterro One runtime identity"],
        "codex-global/skills/vinterro-agent/SKILL.md": [KEY, CODEX, UUID],
        "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md": [KEY, CODEX, UUID, "not an adapter alias"],
        "docs/standards/QUALIFIED_AGENT_ROUTING.md": [KEY, CODEX, UUID, "project lead"],
    }
    for relative, needles in surfaces.items():
        path = ROOT / relative
        require(path.is_file(), f"missing routing surface: {relative}", failures)
        if path.is_file():
            content = path.read_text(encoding="utf-8")
            for needle in needles:
                require(needle in content, f"{relative}: missing {needle!r}", failures)

    for relative in ("codex-global/agents/draganddrop-shopify.toml", ".codex/agents/draganddrop-shopify.toml"):
        path = ROOT / relative
        require(path.is_file(), f"missing native agent: {relative}", failures)
        if path.is_file():
            try:
                parsed = tomllib.loads(path.read_text(encoding="utf-8"))
                require(parsed.get("name") == CODEX, f"{relative}: wrong native agent name", failures)
                instructions = parsed.get("developer_instructions", "")
                require(KEY in instructions and UUID in instructions, f"{relative}: runtime identity binding missing", failures)
                require("separate permanent runtime identity" in instructions, f"{relative}: still describes adapter instead of runtime identity", failures)
            except Exception as exc:
                failures.append(f"{relative}: invalid TOML: {exc}")

    local_config_path = ROOT / ".codex/config.toml"
    require(local_config_path.is_file(), "missing .codex/config.toml", failures)
    if local_config_path.is_file():
        config = tomllib.loads(local_config_path.read_text(encoding="utf-8"))
        role = config.get("agents", {}).get("draganddrop_shopify", {})
        require(role.get("config_file") == "agents/draganddrop-shopify.toml", "native Codex route missing", failures)
        instructions = config.get("developer_instructions", "")
        require(KEY in instructions and CODEX in instructions and UUID in instructions, "Codex hard route missing permanent runtime binding", failures)
        require("not an alias of the lead" in instructions, "Codex hard route still conflates specialist and project lead", failures)

    manifest_path = ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json"
    matrix_path = ROOT / "docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json"
    if manifest_path.is_file() and matrix_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        matrix = json.loads(matrix_path.read_text(encoding="utf-8"))
        matches = [a for a in manifest.get("agents", []) if a.get("agent_key") == KEY]
        require(len(matches) == 1, "runtime manifest must contain exactly one specialist record", failures)
        if matches:
            agent = matches[0]
            require(agent.get("name") == NAME and agent.get("role") == ROLE and agent.get("runtime_uuid") == UUID, "runtime identity name/role/UUID mismatch", failures)
            require(agent.get("status") == "active" and agent.get("activation") == "jit" and agent.get("default_state") == "STANDBY", "runtime lifecycle state mismatch", failures)
            names = {a.get("name") for a in manifest.get("agents", [])}
            for handoff in agent.get("handoffs", []):
                require(handoff in names, f"runtime handoff target does not exist: {handoff}", failures)
            require("Next.js + Supabase Engineer" in agent.get("handoffs", []), "Next.js/Supabase handoff missing", failures)
        profiles = [p for p in matrix.get("profiles", []) if p.get("agent_key") == KEY]
        require(len(profiles) == 1, "expertise matrix must contain exactly one specialist profile", failures)
        if profiles:
            profile = profiles[0]
            require(profile.get("role") == ROLE, "expertise profile role mismatch", failures)
            require(profile.get("research_policy", {}).get("internal_sku_format") == "DD-2TW-{ShopifyVariantID}", "internal SKU policy missing", failures)
            require(profile.get("research_policy", {}).get("internal_barcode_metafield") == "draganddrop.internal_barcode", "internal barcode policy missing", failures)
            require(profile.get("handoffs") == matches[0].get("handoffs"), "runtime and expertise handoffs differ", failures)
        require(manifest.get("runtime_agent_count") == len(manifest.get("agents", [])), "runtime count mismatch", failures)
        require(matrix.get("agent_count") == len(matrix.get("profiles", [])), "expertise count mismatch", failures)

    api_path = ROOT / "supabase/functions/ercan-os-api/index.ts"
    require(api_path.is_file(), "missing Vinterro One API router", failures)
    if api_path.is_file():
        api = api_path.read_text(encoding="utf-8")
        for needle in (UUID, "DRAGDROP_SHOPIFY_AGENT_NAME", "DRAGDROP_SHOPIFY_AGENT_ROLE",
                       "route_blocked: routeBlocked", "route_block_reason: routeBlocked ?",
                       "const primary = masterMode", "explicitDragDropShopifyCommand ? 220 : 118"):
            require(needle in api, f"API router missing permanent runtime route contract: {needle}", failures)

    workflow_path = ROOT / ".github/workflows/vinterro-global-codex-install.yml"
    if workflow_path.is_file():
        workflow = workflow_path.read_text(encoding="utf-8")
        require("scripts/validate_draganddrop_shopify_agent_routing.py" in workflow, "Codex workflow does not run routing validator", failures)

    if failures:
        print("Drag&Drop Shopify permanent routing: FAIL")
        for failure in failures:
            print(f" - {failure}")
        return 1
    print("Drag&Drop Shopify permanent routing: PASS")
    print("Runtime UUID, role, expertise, handoffs, ChatGPT/API route and Codex native role are synchronized.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
