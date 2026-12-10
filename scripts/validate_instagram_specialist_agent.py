#!/usr/bin/env python3
from __future__ import annotations

import json
import re
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CANDIDATE = ROOT / "docs/standards/INSTAGRAM_SPECIALIST_REGISTRATION_PROPOSAL.json"
MANIFEST = ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json"
MATRIX = ROOT / "docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json"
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

def fail(message: str, failures: list[str]) -> None:
    failures.append(message)

def main() -> int:
    failures: list[str] = []
    for path in [CANDIDATE, MANIFEST, MATRIX, CONFIG, *FILES.values()]:
        if not path.is_file():
            fail(f"missing required file: {path.relative_to(ROOT)}", failures)
    if failures:
        for item in failures:
            print(f"FAIL: {item}", file=sys.stderr)
        return 2

    candidate = json.loads(CANDIDATE.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    matrix = json.loads(MATRIX.read_text(encoding="utf-8"))
    config = tomllib.loads(CONFIG.read_text(encoding="utf-8"))
    texts = {name: path.read_text(encoding="utf-8") for name, path in FILES.items()}

    identity = candidate.get("runtime_identity", {})
    if candidate.get("candidate_status") != "PENDING_LIVE_REGISTRY":
        fail("candidate must remain PENDING_LIVE_REGISTRY until live registration", failures)
    if identity.get("agent_key") != "instagram-specialist":
        fail("candidate agent_key must be instagram-specialist", failures)
    if identity.get("proposed_numeric_id") is not None:
        fail("do not invent/allocate a live numeric ID in the repository proposal", failures)
    if identity.get("command_aliases") != ["/instagram"]:
        fail("candidate must expose only the /instagram command alias", failures)
    if identity.get("default_state") != "STANDBY":
        fail("candidate default state must be STANDBY", failures)

    # The canonical live manifest/matrix are mirrors of the authenticated database.
    if manifest.get("runtime_agent_count") != 117 or len(manifest.get("agents", [])) != 117:
        fail("live runtime manifest count must remain at the verified 117 until DB registration", failures)
    if any(a.get("name") == "Instagram Specialist" for a in manifest.get("agents", [])):
        fail("candidate must not be presented as a live manifest agent", failures)
    if len(matrix.get("profiles", [])) != 117:
        fail("live expertise matrix must remain synchronized at 117 until DB registration", failures)
    if any(p.get("name") == "Instagram Specialist" for p in matrix.get("profiles", [])):
        fail("candidate expertise profile must remain in the proposal until live registration", failures)

    required_scopes = {
        "instagram_business_basic",
        "instagram_business_content_publish",
        "instagram_business_manage_comments",
        "instagram_business_manage_messages",
    }
    scopes = set(candidate.get("source_pack", {}).get("required_scopes", []))
    if scopes != required_scopes:
        fail(f"required Instagram Login scopes mismatch: {sorted(scopes)}", failures)

    permissions = candidate.get("agent_record", {}).get("permissions", {})
    for key in ("publish_requires_explicit_approval", "dm_send_requires_explicit_approval",
                "comment_action_requires_explicit_approval", "tenant_isolation_required"):
        if permissions.get(key) is not True:
            fail(f"permission gate must be true: {key}", failures)
    if permissions.get("paid_ads_mutation") is not False:
        fail("Instagram specialist must not mutate paid campaigns", failures)
    if permissions.get("commerce_catalog_mutation") is not False:
        fail("Instagram specialist must not mutate commerce catalogs", failures)

    codex_agents = config.get("agents", {})
    role = codex_agents.get("instagram_specialist", {})
    if role.get("config_file") != "agents/instagram-specialist.toml":
        fail("Codex config must register agents/instagram-specialist.toml", failures)

    route_needles = {
        "root_router": ("/instagram", "instagram-specialist", "PENDING_LIVE_REGISTRY"),
        "registry": ("Instagram Specialist", "PENDING_LIVE_REGISTRY", "117"),
        "codex_global": ("/instagram", "instagram_specialist_operator"),
        "chatgpt_router": ("/instagram", "PENDING_LIVE_REGISTRY"),
        "claude_router": ("/instagram", ".claude/agents/instagram-specialist.md"),
        "codex_role": ("instagram_specialist_operator", "PENDING", "instagram_business_content_publish"),
        "claude_role": ("instagram-specialist", "explicit user approval"),
        "skill": ("instagram-specialist", "PENDING", "UNKNOWN_OUTCOME"),
        "standard": ("instagram_business_content_publish", "UNKNOWN_OUTCOME", "Vault"),
        "eval": ("UNKNOWN_OUTCOME", "tenant", "live runtime registration"),
    }
    for name, needles in route_needles.items():
        for needle in needles:
            if needle.lower() not in texts[name].lower():
                fail(f"{name} missing required contract text: {needle}", failures)

    # No newly created artifact may contain a hard-coded credential or bearer token.
    for name, content in texts.items():
        if re.search(r"(?i)(access_token|app_secret|bearer\s+[A-Za-z0-9._-]{20,})\s*[:=]\s*['\"][^'\"]{12,}", content):
            fail(f"{name} appears to contain a hard-coded credential", failures)

    if failures:
        print("Instagram Specialist validator: FAIL", file=sys.stderr)
        for item in failures:
            print(f"  - {item}", file=sys.stderr)
        return 1

    print("Instagram Specialist validator: PASS")
    print("Candidate remains separate from the verified 117-agent live manifest.")
    print("Codex/Claude/ChatGPT routing contracts and approval/security gates are present.")
    print("Meta scopes, account isolation, publishing reconciliation and handoffs are present.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
