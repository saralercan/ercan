#!/usr/bin/env python3
from __future__ import annotations
import json
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AGENT_ID = "draganddrop-shopify"
DISPLAY_NAME = "Drag&Drop Shopify Permanent Specialist"
CODEX_NAME = "draganddrop_shopify_operator"
ALIASES = ["/draganddrop", "/shopify"]

def require(condition: bool, message: str, failures: list[str]) -> None:
    if not condition:
        failures.append(message)

def read_text(relative: str, failures: list[str]) -> str:
    path = ROOT / relative
    require(path.is_file(), f"missing file: {relative}", failures)
    return path.read_text(encoding="utf-8") if path.is_file() else ""

def main() -> int:
    failures: list[str] = []
    for relative in ("codex-global/agents/draganddrop-shopify.toml", ".codex/agents/draganddrop-shopify.toml"):
        content = read_text(relative, failures)
        if content:
            try:
                parsed = tomllib.loads(content)
                require(parsed.get("name") == CODEX_NAME, f"{relative}: wrong Codex role", failures)
                instructions = parsed.get("developer_instructions", "")
                for needle in (AGENT_ID, "CONTRACT_RECEIVED", "APPROVED", "PRODUCTS_RECEIVED",
                               "CONTRACT_EXECUTED", "concept stores", "draganddrop.internal_barcode"):
                    require(needle in instructions, f"{relative}: missing {needle!r}", failures)
            except Exception as exc:
                failures.append(f"{relative}: invalid TOML: {exc}")

    try:
        config = tomllib.loads(read_text(".codex/config.toml", failures))
        role = config.get("agents", {}).get("draganddrop_shopify", {})
        require(role.get("config_file") == "agents/draganddrop-shopify.toml", "Codex role config missing", failures)
        router = config.get("developer_instructions", "")
        for alias in ALIASES:
            require(alias in router, f"Codex router missing {alias}", failures)
        require(AGENT_ID in router, "Codex router missing stable runtime ID", failures)
    except Exception as exc:
        failures.append(f".codex/config.toml: invalid TOML: {exc}")

    text_checks = {
        "AGENTS.md": [AGENT_ID, CODEX_NAME, DISPLAY_NAME, "/draganddrop", "/shopify"],
        "projects/dragdrop/AGENTS.md": [AGENT_ID, CODEX_NAME, "project lead"],
        ".agents/skills/portable-agent-router/SKILL.md": [AGENT_ID, CODEX_NAME, "distinct permanent runtime identity"],
        ".agents/skills/draganddrop-shopify/SKILL.md": [AGENT_ID, DISPLAY_NAME, "draganddrop.internal_barcode"],
        "docs/standards/DRAGDROP_SHOPIFY_AGENT.md": [AGENT_ID, "198480756902", "CONTRACT_RECEIVED", "concept stores", "Code 128"],
        "docs/standards/AGENT_REGISTRY.md": [AGENT_ID, DISPLAY_NAME, "CONTRACT_RECEIVED"],
        "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md": [CODEX_NAME, DISPLAY_NAME],
        "docs/standards/QUALIFIED_AGENT_ROUTING.md": [AGENT_ID, DISPLAY_NAME, "/shopify"],
        "codex-global/agents/vinterro-master.toml": [AGENT_ID, CODEX_NAME],
        "codex-global/agents/vinterro-shopify.toml": [AGENT_ID],
        "codex-global/skills/vinterro-agent/SKILL.md": [AGENT_ID, CODEX_NAME],
        "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md": [AGENT_ID, CODEX_NAME, "distinct permanent runtime agent"],
        "plugins/vinterro-one/skills/vinterro-one-router/references/DRAGDROP_SHOPIFY_AGENT.md": [AGENT_ID, "CONTRACT_RECEIVED", "Code 128"],
    }
    for relative, needles in text_checks.items():
        content = read_text(relative, failures)
        for needle in needles:
            require(needle in content, f"{relative}: missing {needle!r}", failures)

    manifest = json.loads(read_text("docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json", failures))
    agents = manifest.get("agents", [])
    specialist = [a for a in agents if a.get("permissions", {}).get("agent_id") == AGENT_ID]
    require(manifest.get("runtime_agent_count") == len(agents), "runtime manifest count mismatch", failures)
    require(len(specialist) == 1, "runtime manifest must contain exactly one specialist", failures)
    if specialist:
        agent = specialist[0]
        require(agent.get("name") == DISPLAY_NAME, "runtime display name mismatch", failures)
        require(agent.get("status") == "active", "runtime specialist is not active", failures)
        require(agent.get("default_state") == "STANDBY", "default state must be STANDBY", failures)
        require(agent.get("activation") == "jit", "activation must be JIT", failures)
        require(agent.get("permissions", {}).get("command_aliases") == ALIASES, "runtime command aliases mismatch", failures)
        require("Drag&Drop Baş Uzman Ajanı" in agent.get("handoffs", []), "project lead handoff missing", failures)
    lead = next((a for a in agents if a.get("name") == "Drag&Drop Baş Uzman Ajanı"), None)
    require(lead is not None, "project lead missing from runtime manifest", failures)
    if lead:
        require(DISPLAY_NAME in lead.get("handoffs", []), "project lead does not hand off to specialist", failures)
        require("command_aliases" not in lead.get("permissions", {}), "command aliases still belong to project lead", failures)

    matrix = json.loads(read_text("docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json", failures))
    profiles = matrix.get("profiles", [])
    profile = next((p for p in profiles if p.get("runtime_identity", {}).get("id") == AGENT_ID), None)
    require(matrix.get("agent_count") == len(profiles), "expertise matrix count mismatch", failures)
    require(profile is not None, "specialist expertise profile missing", failures)
    if profile:
        require(profile.get("name") == DISPLAY_NAME, "expertise profile name mismatch", failures)
        require("contract received, explicitly approved and product-supplied brands" in profile.get("research_topics", []),
                "brand-stage coverage missing", failures)
        require("official brand website first, then reputable concept stores" in profile.get("research_topics", []),
                "research source order missing", failures)
        require(any("Internal Code 128 barcode must never be mapped to GTIN or MPN" in x
                    for x in profile.get("ingestion_rules", [])), "internal barcode safety rule missing", failures)
    lead_profile = next((p for p in profiles if p.get("name") == "Drag&Drop Baş Uzman Ajanı"), None)
    require(lead_profile is not None, "project lead expertise profile missing", failures)
    if lead_profile:
        require(lead_profile.get("delegated_specialist_agent_id") == AGENT_ID, "project lead delegation mapping missing", failures)

    plugin_manifest = json.loads(read_text(
        "plugins/vinterro-one/skills/vinterro-one-router/references/VINTERRO_RUNTIME_AGENT_MANIFEST.json", failures))
    require(plugin_manifest.get("runtime_agent_count") == manifest.get("runtime_agent_count"), "plugin manifest count mismatch", failures)
    require(any(a.get("permissions", {}).get("agent_id") == AGENT_ID for a in plugin_manifest.get("agents", [])),
            "plugin runtime manifest specialist missing", failures)

    workflow = read_text(".github/workflows/vinterro-global-codex-install.yml", failures)
    require("scripts/validate_draganddrop_shopify_agent_routing.py" in workflow, "workflow validator path missing", failures)
    require("python3 scripts/validate_draganddrop_shopify_agent_routing.py" in workflow, "workflow validator is not executed", failures)

    if failures:
        print("Drag&Drop Shopify permanent core specialist: FAIL")
        for failure in failures:
            print(" - " + failure)
        return 1
    print("Drag&Drop Shopify permanent core specialist: PASS")
    print("Runtime ID: draganddrop-shopify")
    print("Commands: /draganddrop, /shopify (one invocation when combined)")
    print("Lifecycle: active registry / JIT activation / STANDBY default")
    print("Vinterro One remains central orchestrator; Drag&Drop project lead preserved.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
