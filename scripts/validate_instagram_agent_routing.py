#!/usr/bin/env python3
from __future__ import annotations

import json
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AGENT_ID = "instagram-specialist"
DISPLAY_NAME = "Instagram Specialist Agent"
CODEX_NAME = "instagram_specialist_operator"
RUNTIME_ID = 118
ALIASES = ["/instagram"]


def require(condition: bool, message: str, failures: list[str]) -> None:
    if not condition:
        failures.append(message)


def read(path: str, failures: list[str]) -> str:
    target = ROOT / path
    require(target.is_file(), f"missing file: {path}", failures)
    return target.read_text(encoding="utf-8") if target.is_file() else ""


def main() -> int:
    failures: list[str] = []

    # Agent definitions and Codex routing.
    for path in (
        ".codex/agents/instagram-specialist.toml",
        "codex-global/agents/instagram-specialist.toml",
    ):
        raw = read(path, failures)
        if raw:
            try:
                role = tomllib.loads(raw)
                require(role.get("name") == CODEX_NAME, f"{path}: wrong Codex role name", failures)
                instructions = role.get("developer_instructions", "")
                require(AGENT_ID in instructions, f"{path}: stable ID missing", failures)
                require("no auto publish" in instructions.lower(), f"{path}: publish hard gate missing", failures)
                require("workspace" in instructions.lower(), f"{path}: workspace isolation missing", failures)
            except Exception as exc:
                failures.append(f"{path}: invalid TOML: {exc}")

    config_raw = read(".codex/config.toml", failures)
    if config_raw:
        try:
            config = tomllib.loads(config_raw)
            role = config.get("agents", {}).get("instagram_specialist", {})
            require(role.get("config_file") == "agents/instagram-specialist.toml",
                    "Codex config does not map instagram_specialist to its role file", failures)
            for alias in ALIASES:
                require(alias in config.get("developer_instructions", ""),
                        f"Codex global instructions missing {alias}", failures)
        except Exception as exc:
            failures.append(f".codex/config.toml: invalid TOML: {exc}")

    # Runtime manifest and expertise profile.
    manifest = json.loads(read("docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json", failures) or "{}")
    agents = manifest.get("agents", [])
    require(manifest.get("runtime_agent_count") == len(agents),
            "runtime_agent_count does not match manifest records", failures)
    hits = [
        agent for agent in agents
        if isinstance(agent.get("permissions"), dict)
        and agent.get("permissions", {}).get("agent_id") == AGENT_ID
    ]
    require(len(hits) == 1, "manifest must contain exactly one Instagram specialist", failures)
    if hits:
        agent = hits[0]
        require(agent.get("id") == RUNTIME_ID, "runtime mirror ID mismatch", failures)
        require(agent.get("name") == DISPLAY_NAME, "runtime display name mismatch", failures)
        require(agent.get("status") == "active", "runtime identity is not active", failures)
        require(agent.get("activation") == "jit" and agent.get("default_state") == "STANDBY",
                "runtime activation/default state mismatch", failures)
        permissions = agent.get("permissions", {})
        require(permissions.get("command_aliases") == ALIASES, "runtime command alias mismatch", failures)
        require(permissions.get("scope") == "workspace_selected", "workspace scope missing", failures)
        require("explicit_user_approval" in permissions.get("content_publish", ""),
                "publish approval gate missing", failures)
        require("explicit_user_approval" in permissions.get("dm_send", ""),
                "DM approval gate missing", failures)
        require(permissions.get("no_scraping") is True, "no-scraping policy missing", failures)
        require("Reklam Ajansı" in agent.get("handoffs", []), "paid-media handoff missing", failures)

    for name in ("Orchestrator", "Social Media Director", "Vinterro Social OS Baş Uzman Ajanı", "Agent Lifecycle Agent"):
        record = next((item for item in agents if item.get("name") == name), None)
        require(record is not None, f"manifest missing {name}", failures)
        if record:
            require(DISPLAY_NAME in record.get("handoffs", []),
                    f"{name}: Instagram handoff missing", failures)
    orchestrator = next((item for item in agents if item.get("name") == "Orchestrator"), None)
    require(orchestrator is not None and "INSTAGRAM SPECIALIST HARD ROUTE" in orchestrator.get("instructions", ""),
            "Orchestrator hard route missing", failures)
    lifecycle = next((item for item in agents if item.get("name") == "Agent Lifecycle Agent"), None)
    require(lifecycle is not None and "INSTAGRAM_SPECIALIST_LIFECYCLE_V1" in lifecycle.get("instructions", ""),
            "lifecycle monitor contract missing", failures)

    matrix = json.loads(read("docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json", failures) or "{}")
    profiles = matrix.get("profiles", [])
    require(matrix.get("agent_count") == len(profiles),
            "expertise agent_count does not match profiles", failures)
    profile_hits = [profile for profile in profiles if profile.get("name") == DISPLAY_NAME]
    require(len(profile_hits) == 1, "expertise matrix must contain exactly one Instagram profile", failures)
    if profile_hits:
        profile = profile_hits[0]
        require(profile.get("id") == RUNTIME_ID, "expertise profile ID mismatch", failures)
        require(profile.get("role") == "instagram_specialist", "expertise role mismatch", failures)
        require("instagram" in profile.get("source_packs", []), "Instagram source pack missing", failures)
        primary = profile.get("source_tiers", {}).get("primary", [])
        require(any("instagram-platform/overview" in source for source in primary),
                "Meta Instagram Platform overview source missing", failures)
        require(any("content-publishing" in source for source in primary),
                "Meta content publishing source missing", failures)
        require(any("instagram-platform/insights" in source for source in primary),
                "Meta Insights source missing", failures)
    require("instagram" in matrix.get("source_pack_catalog", {}),
            "Instagram source pack catalog entry missing", failures)

    # Cross-surface routing and standards.
    checks = {
        "AGENTS.md": [AGENT_ID, DISPLAY_NAME, CODEX_NAME, "/instagram", "INSTAGRAM_AGENT.md"],
        "CLAUDE.md": ["/instagram", ".claude/agents/instagram-specialist.md"],
        ".claude/agents/vinterro-router.md": ["/instagram", "instagram-specialist.md"],
        ".claude/agents/instagram-specialist.md": [AGENT_ID, "no auto publish", "workspace_id"],
        ".agents/skills/portable-agent-router/SKILL.md": [AGENT_ID, "/instagram"],
        ".agents/skills/instagram-specialist/SKILL.md": [AGENT_ID, "Unified Login", "content_publishing_limit"],
        "docs/standards/INSTAGRAM_AGENT.md": [AGENT_ID, "Unified Login", "content_publishing_limit",
                                                "workspace_id", "instagram_business_manage_messages"],
        "docs/evals/INSTAGRAM_AGENT_REGRESSION.md": ["explicit approval", "workspace_id", "ambiguous", "independent QA"],
        "docs/standards/AGENT_REGISTRY.md": ["| 118 | Instagram Specialist Agent |", AGENT_ID],
        "docs/standards/QUALIFIED_AGENT_ROUTING.md": [AGENT_ID, "/instagram"],
        "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md": [CODEX_NAME, AGENT_ID],
        "codex-global/agents/vinterro-master.toml": [CODEX_NAME, "/instagram"],
        "codex-global/skills/vinterro-agent/SKILL.md": [CODEX_NAME, "/instagram"],
        "projects/vinterro-social-os/AGENTS.md": [DISPLAY_NAME, "Vinterro Social OS Baş Uzman Ajanı", "/instagram"],
        "projects/vinterro-social-os/PROJECT.md": [DISPLAY_NAME, "social_os_connections"],
        "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md": [AGENT_ID, "/instagram"],
        "plugins/vinterro-one/skills/vinterro-one-router/references/INSTAGRAM_AGENT.md": [AGENT_ID, "Unified Login"],
    }
    for path, needles in checks.items():
        content = read(path, failures)
        for needle in needles:
            require(needle.lower() in content.lower(), f"{path}: missing {needle}", failures)

    project_registry = json.loads(read("docs/standards/VINTERRO_PROJECT_REGISTRY.json", failures) or "{}")
    project = next((item for item in project_registry.get("projects", [])
                    if item.get("runtime_slug") == "vinterro-social-os"), None)
    require(project is not None, "Vinterro Social OS missing from project registry", failures)
    if project:
        require(project.get("adapter") == "projects/vinterro-social-os", "Social OS adapter path mismatch", failures)
        require(project.get("adapter_type") == "dedicated", "Social OS adapter not marked dedicated", failures)

    plugin_manifest = json.loads(read(
        "plugins/vinterro-one/skills/vinterro-one-router/references/VINTERRO_RUNTIME_AGENT_MANIFEST.json",
        failures
    ) or "{}")
    plugin_hits = [
        item for item in plugin_manifest.get("agents", [])
        if isinstance(item.get("permissions"), dict)
        and item.get("permissions", {}).get("agent_id") == AGENT_ID
    ]
    require(plugin_manifest.get("runtime_agent_count") == len(plugin_manifest.get("agents", [])),
            "plugin runtime manifest count mismatch", failures)
    require(len(plugin_hits) == 1, "plugin runtime manifest must contain one Instagram specialist", failures)

    package = json.loads(read("package.json", failures) or "{}")
    require("validate:instagram-agent" in package.get("scripts", {}),
            "package.json validation script missing", failures)
    workflow = read(".github/workflows/vinterro-global-codex-install.yml", failures)
    require("scripts/validate_instagram_agent_routing.py" in workflow,
            "GitHub workflow does not include Instagram validator", failures)
    require("python3 scripts/validate_instagram_agent_routing.py" in workflow,
            "GitHub workflow does not execute Instagram validator", failures)

    if failures:
        print("Instagram Specialist Agent routing: FAIL")
        for failure in failures:
            print(" - " + failure)
        return 1

    print("Instagram Specialist Agent routing: PASS")
    print("Runtime ID 118 | /instagram | active/JIT/STANDBY default")
    print("Meta source map, workspace isolation, approval gates and Codex/Claude/Vinterro routing: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
