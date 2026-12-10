#!/usr/bin/env python3
from __future__ import annotations

import json
import re
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json"
MATRIX = ROOT / "docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json"
PROFILE = ROOT / "docs/standards/INSTAGRAM_SPECIALIST_RUNTIME_PROFILE.json"
CONFIG = ROOT / ".codex/config.toml"
FILES = {
    "standard": ROOT / "docs/standards/INSTAGRAM_SPECIALIST_AGENT.md",
    "skill": ROOT / ".agents/skills/instagram-specialist/SKILL.md",
    "codex_role": ROOT / ".codex/agents/instagram-specialist.toml",
    "claude_role": ROOT / ".claude/agents/instagram-specialist.md",
    "root_router": ROOT / "AGENTS.md",
    "registry": ROOT / "docs/standards/AGENT_REGISTRY.md",
    "codex_global": ROOT / "codex-global/skills/vinterro-agent/SKILL.md",
    "chatgpt_router": ROOT / "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md",
    "claude_router": ROOT / ".claude/agents/vinterro-router.md",
    "eval": ROOT / "docs/evals/INSTAGRAM_SPECIALIST_REGRESSION.md",
}

def main() -> int:
    failures: list[str] = []
    for path in [MANIFEST, MATRIX, PROFILE, CONFIG, *FILES.values()]:
        if not path.is_file():
            failures.append(f"missing required file: {path.relative_to(ROOT)}")
    if (ROOT / "docs/standards/INSTAGRAM_SPECIALIST_REGISTRATION_PROPOSAL.json").exists():
        failures.append("obsolete registration proposal still exists; the live agent must not be duplicated")
    if failures:
        for item in failures:
            print(f"FAIL: {item}", file=sys.stderr)
        return 2

    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    matrix = json.loads(MATRIX.read_text(encoding="utf-8"))
    profile = json.loads(PROFILE.read_text(encoding="utf-8"))
    config = tomllib.loads(CONFIG.read_text(encoding="utf-8"))
    texts = {name: path.read_text(encoding="utf-8") for name, path in FILES.items()}

    agent = next((a for a in manifest.get("agents", []) if a.get("id") == 118), None)
    expertise = next((p for p in matrix.get("profiles", []) if p.get("id") == 118), None)
    if manifest.get("runtime_agent_count") != 118 or manifest.get("active_agent_count") != 118 or len(manifest.get("agents", [])) != 118:
        failures.append("runtime manifest must mirror 118 live/active agents")
    if manifest.get("live_registry_sync", {}).get("verified_live_count") != 118:
        failures.append("runtime manifest live_registry_sync must verify 118 agents")
    if not agent or agent.get("name") != "Instagram Specialist Agent" or agent.get("status") != "active":
        failures.append("manifest ID 118 must be the active Instagram Specialist Agent")
    if not agent or agent.get("permissions", {}).get("agent_id") != "instagram-specialist":
        failures.append("manifest ID 118 must use stable key instagram-specialist")
    if matrix.get("agent_count") != 118 or len(matrix.get("profiles", [])) != 118:
        failures.append("expertise matrix must mirror 118 live profiles")
    if matrix.get("live_registry_sync", {}).get("verified_live_count") != 118:
        failures.append("expertise matrix live_registry_sync must verify 118 profiles")
    if not expertise or expertise.get("role") != "instagram_specialist" or "instagram" not in expertise.get("source_packs", []):
        failures.append("expertise profile ID 118 must be the Instagram Specialist profile")
    if len(expertise.get("source_tiers", {}).get("primary", [])) != 17:
        failures.append("Instagram profile must mirror 17 enabled primary authority sources")
    if len(matrix.get("source_pack_catalog", {}).get("instagram", {}).get("primary", [])) != 17:
        failures.append("instagram source pack must contain 17 primary sources")

    if profile.get("runtime_id") != 118 or profile.get("agent_key") != "instagram-specialist" or profile.get("status") != "active":
        failures.append("runtime profile must describe active runtime ID 118")
    if profile.get("expertise_state") != "SOURCE_MAPPED" or profile.get("expertise_verified_at") is not None:
        failures.append("behavioral mastery must remain unverified until end-to-end QA")
    readiness = profile.get("integration_readiness", {})
    connection = readiness.get("current_connection", {})
    if readiness.get("provider_adapter_status") != "BLOCKED_UNTIL_SECURE_INTEGRATION_CENTER_CONNECTION":
        failures.append("provider adapter must remain blocked until secure connection")
    if connection.get("legacy_edge_function_http_status") != 410 or connection.get("has_secret_reference") is not False:
        failures.append("legacy connector must remain marked deprecated and unverified")
    if connection.get("usable_for_authenticated_operations") is not False:
        failures.append("current Instagram connection must not be treated as operational")
    if connection.get("granted_scopes") != ["instagram_business_manage_messages"]:
        failures.append("current connection snapshot scope list changed; refresh the evidence")

    permissions = agent.get("permissions", {}) if agent else {}
    if permissions.get("content_publish") != "explicit_user_approval_and_provider_capability_required":
        failures.append("publishing must require approval and verified provider capability")
    if permissions.get("dm_send") != "explicit_user_approval_and_current_message_window_required":
        failures.append("DM send must require approval and current message-window check")
    if permissions.get("comment_reply") != "explicit_user_approval":
        failures.append("comment reply must require explicit approval")

    role = config.get("agents", {}).get("instagram_specialist", {})
    if role.get("config_file") != "agents/instagram-specialist.toml":
        failures.append("Codex config must register agents/instagram-specialist.toml")

    route_needles = {
        "root_router": ("/instagram", "runtime ID 118", "BLOCKED_UNTIL_SECURE_INTEGRATION_CENTER_CONNECTION"),
        "registry": ("Instagram Specialist Agent", "118", "SOURCE_MAPPED"),
        "codex_global": ("/instagram", "instagram_specialist_operator", "118"),
        "chatgpt_router": ("/instagram", "118", "BLOCKED_UNTIL_SECURE_INTEGRATION_CENTER_CONNECTION"),
        "claude_router": ("/instagram", ".claude/agents/instagram-specialist.md", "118"),
        "codex_role": ("instagram_specialist_operator", "runtime ID: instagram-specialist", "HTTP 410"),
        "claude_role": ("instagram-specialist", "runtime ID 118", "HTTP 410"),
        "skill": ("instagram-specialist", "runtime ID 118", "HTTP 410"),
        "standard": ("instagram_business_manage_messages", "HTTP **410**", "SOURCE_MAPPED", "Vault"),
        "eval": ("HTTP 410", "UNKNOWN_OUTCOME", "118"),
    }
    for name, needles in route_needles.items():
        for needle in needles:
            if needle.lower() not in texts[name].lower():
                failures.append(f"{name} missing required contract text: {needle}")

    for name, content in texts.items():
        if re.search(r"(?i)(access_token|app_secret|bearer\s+[A-Za-z0-9._-]{20,})\s*[:=]\s*['\"][^'\"]{12,}", content):
            failures.append(f"{name} appears to contain a hard-coded credential")

    if failures:
        print("Instagram Specialist validator: FAIL", file=sys.stderr)
        for item in failures:
            print(f"  - {item}", file=sys.stderr)
        return 1

    print("Instagram Specialist validator: PASS")
    print("Existing active runtime ID 118 and 118/118 expertise mirror are synchronized.")
    print("17 official authority sources, routing adapters and approval/security gates are present.")
    print("Provider writes remain safely blocked pending a verified Integration Center connection.")
    print("Behavioral mastery remains unverified until representative end-to-end QA.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
