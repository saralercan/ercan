#!/usr/bin/env python3
from __future__ import annotations
import json
import re
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def require(condition: bool, message: str, failures: list[str]) -> None:
    if not condition:
        failures.append(message)

def read(path: str, failures: list[str]) -> str:
    target = ROOT / path
    require(target.is_file(), f"missing {path}", failures)
    return target.read_text(encoding="utf-8") if target.is_file() else ""

def load_json(path: str, failures: list[str]):
    raw = read(path, failures)
    try:
        return json.loads(raw) if raw else {}
    except Exception as exc:
        failures.append(f"{path}: invalid JSON: {exc}")
        return {}

def main() -> int:
    failures: list[str] = []
    reg = load_json("docs/standards/INSTAGRAM_AGENT_REGISTRATION.json", failures)
    agent = reg.get("agent", {})
    profile = reg.get("expertise_profile", {})
    permissions = agent.get("permissions", {})

    require(reg.get("status") == "PENDING_LIVE_REGISTRY_MIGRATION", "registration must remain explicitly pending", failures)
    require(reg.get("planned_runtime_id") == 118, "planned runtime ID must be 118", failures)
    require(reg.get("current_live_runtime_count") == 117, "live count snapshot must remain 117", failures)
    require(reg.get("expected_live_runtime_count_after_registration") == 118, "post-registration live count must be 118", failures)
    require(agent.get("name") == "Instagram Specialist Agent", "agent display name mismatch", failures)
    require(agent.get("role") == "instagram_specialist", "agent role mismatch", failures)
    require(agent.get("status") == "active", "registered agent should be enabled", failures)
    require(permissions.get("agent_id") == "instagram-agent", "stable agent_id missing", failures)
    require(permissions.get("default_state") == "STANDBY", "agent must default to STANDBY", failures)
    require(permissions.get("can_publish_without_approval") is False, "unapproved publishing must be disabled", failures)
    require(permissions.get("can_send_dm_without_approval") is False, "unapproved DM sending must be disabled", failures)
    require(permissions.get("can_spend_ads") is False, "agent must not spend on ads", failures)
    require(permissions.get("workspace_access") == "explicitly_authorized_workspace_membership_only", "workspace isolation contract missing", failures)
    require(permissions.get("schedule_execution") == "calendar_only_until_worker_verified", "scheduler truth contract missing", failures)
    require(permissions.get("command_aliases") == ["/instagram", "/ig"], "command aliases mismatch", failures)
    require(len(reg.get("sources", [])) >= 8, "at least eight authority sources are required", failures)
    require(profile.get("id") == 118 and profile.get("name") == "Instagram Specialist Agent", "expertise profile identity mismatch", failures)
    require(profile.get("refresh_hours") == 24, "JIT expertise refresh must be 24 hours", failures)

    manifest = load_json("docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json", failures)
    plugin_manifest = load_json("plugins/vinterro-one/skills/vinterro-one-router/references/VINTERRO_RUNTIME_AGENT_MANIFEST.json", failures)
    matrix = load_json("docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json", failures)
    require(manifest.get("runtime_agent_count") == 117 and len(manifest.get("agents", [])) == 117, "live runtime manifest must remain an honest 117-agent snapshot until migration", failures)
    require(plugin_manifest.get("runtime_agent_count") == 117 and len(plugin_manifest.get("agents", [])) == 117, "plugin runtime manifest must remain an honest 117-agent snapshot until migration", failures)
    require(not any(isinstance(a, dict) and a.get("name") == "Instagram Specialist Agent" for a in manifest.get("agents", [])), "pending agent must not be falsely represented as live", failures)
    require(len(matrix.get("profiles", [])) == 117, "expertise matrix must remain an honest 117-profile snapshot until migration", failures)
    require(not any(p.get("id") == 118 for p in matrix.get("profiles", [])), "pending profile must not be falsely represented as live", failures)

    cfg = tomllib.loads(read(".codex/config.toml", failures))
    require(cfg.get("agents", {}).get("instagram_agent", {}).get("config_file") == "agents/instagram-agent.toml", "repo-local Codex role is not registered", failures)
    for path in [".codex/agents/instagram-agent.toml", "codex-global/agents/instagram-agent.toml"]:
        try:
            parsed = tomllib.loads(read(path, failures))
            require(parsed.get("name") == "instagram_agent", f"{path}: role name mismatch", failures)
            require("instagram-agent" in parsed.get("developer_instructions", ""), f"{path}: stable ID missing", failures)
        except Exception as exc:
            failures.append(f"{path}: invalid TOML: {exc}")

    checks = {
        "AGENTS.md": ["instagram-agent", "/instagram", "/ig", "PENDING_LIVE_REGISTRY_MIGRATION"],
        "docs/standards/AGENT_REGISTRY.md": ["Instagram Specialist Agent", "runtime ID 118", "PENDING_LIVE_REGISTRY_MIGRATION"],
        "docs/standards/INSTAGRAM_AGENT.md": ["does not expose a future-time scheduled-publishing action", "explicit user approval", "workspace"],
        ".agents/skills/instagram-specialist/SKILL.md": ["get_connectors", "get_fields", "explicit user approval"],
        "projects/vinterro-social-os/AGENTS.md": ["Vinterro Social OS Baş Uzman Ajanı", "workspace", "vinterro.digital"],
        "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md": ["instagram-agent", "PENDING_LIVE_REGISTRY_MIGRATION"],
        "codex-global/skills/vinterro-agent/SKILL.md": ["instagram_agent", "pending live registration"],
    }
    for path, needles in checks.items():
        content = read(path, failures)
        for needle in needles:
            require(needle.lower() in content.lower(), f"{path}: missing {needle}", failures)

    sql = read("supabase/migrations/20261210_instagram_agent_118.sql", failures).lower()
    require(sql.strip().startswith("-- instagram specialist agent"), "migration header missing", failures)
    require("begin;" in sql and "commit;" in sql, "migration must be transactional", failures)
    require("on conflict" in sql, "migration must be idempotent", failures)
    require("instagram-agent" in sql, "migration stable ID missing", failures)
    require(not any(re.search(rf"\\b(?:insert\\s+into|update|delete\\s+from)\\s+{re.escape(table)}\\b", sql) for table in ("public.social_os_connections", "public.social_os_connection_secrets")), "migration must not mutate live connections or secrets", failures)
    require("delete from" not in sql and "instagram_delete_media" not in sql, "migration must not perform destructive operations", failures)

    workflow = read(".github/workflows/agency-excellence.yml", failures)
    require("scripts/validate_instagram_agent.py" in workflow, "agency excellence workflow does not run the Instagram validator", failures)

    if failures:
        print("Instagram Specialist Agent contract: FAIL")
        for failure in failures:
            print(" - " + failure)
        return 1
    print("Instagram Specialist Agent contract: PASS")
    print("Planned runtime ID 118 | /instagram + /ig | STANDBY default")
    print("Live manifests remain at 117 until the Supabase migration is explicitly applied.")
    print(f"Authority sources: {len(reg.get('sources', []))} | Regression cases: {len(reg.get('eval_cases', []))}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
