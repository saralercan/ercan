from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def load_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))

def require(condition: bool, message: str) -> None:
    if not condition:
        raise SystemExit(f"FAIL: {message}")
    print(f"PASS: {message}")

manifest = load_json("docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json")
matrix = load_json("docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json")
agent = next((a for a in manifest["agents"] if a.get("name") == "Instagram Specialist Agent"), None)
profile = next((p for p in matrix["profiles"] if p.get("name") == "Instagram Specialist Agent"), None)
if agent is None or profile is None:
    raise SystemExit("FAIL: Instagram Specialist Agent missing from runtime manifest or source matrix")

standard = (ROOT / "docs/standards/INSTAGRAM_SPECIALIST_AGENT.md").read_text(encoding="utf-8")
skill = (ROOT / ".agents/skills/instagram-specialist/SKILL.md").read_text(encoding="utf-8")
regression = (ROOT / "docs/evals/INSTAGRAM_SPECIALIST_REGRESSION.md").read_text(encoding="utf-8")
routing = (ROOT / "docs/standards/QUALIFIED_AGENT_ROUTING.md").read_text(encoding="utf-8")
bridge = (ROOT / "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md").read_text(encoding="utf-8")
runtime_router = (ROOT / "supabase/functions/ercan-os-api/index.ts").read_text(encoding="utf-8")

require(manifest.get("runtime_agent_count") == 118 == len(manifest["agents"]), "runtime manifest contains all 118 registered agents")
require(manifest.get("active_agent_count") == 118, "live registry snapshot records 118 active agents")
require(agent.get("id") == 118 and agent.get("version") == "1.1.0" and agent.get("status") == "active", "Instagram specialist identity and version match live registry")
require(agent.get("expertise_state") == "STRUCTURALLY_READY" and agent.get("behavioral_status") == "NOT_RUN", "structural readiness is not misrepresented as behavioral mastery")
require(agent.get("tools") == ["web", "github_research", "knowledge", "content", "analytics", "project_orchestration"], "manifest lists only tools actually registered for this agent")
require("instagram_api" not in agent.get("tools", []), "no unimplemented Instagram API tool is advertised")
expertise = agent.get("expertise_profile", {})
login_default = expertise.get("new_integration_default", "")
require("Instagram Login" in login_default and "Page-linked Facebook Login" in login_default and "Do not use or recommend Unified Login" in login_default, "default login flow uses verified Meta paths and explicitly rejects unverified Unified Login")
require(agent.get("source_freshness_status") == "CURRENT", "Instagram authority sources are current")

permissions = agent.get("permissions", {})
require(permissions.get("can_auto_publish") is False and permissions.get("can_auto_send_dm") is False, "automatic publishing and DM sending remain disabled")
require("explicit_user_approval" in permissions.get("dm_send", "") and "current_message_window" in permissions.get("dm_send", ""), "DM requires explicit approval and current-window preflight")
require(permissions.get("account_settings") == "read_only" and permissions.get("no_scraping") is True, "account settings stay read-only and scraping is prohibited")
require(permissions.get("cross_workspace_access") == "deny_unless_explicitly_selected", "cross-workspace access is denied by default")
require("Vinterro Social OS Baş Uzman Ajanı" in agent.get("handoffs", []), "Instagram specialist hands off to the Social OS project lead")
require(agent.get("provider_execution_status") == "BLOCKED_NEEDS_AUTHORIZATION", "provider actions remain blocked until current OAuth authorization")
require(agent.get("runtime_execution_status") == "BLOCKED_NO_FRESH_VERIFIED_WORKER", "runtime execution is not claimed without a verified worker")

require(matrix.get("agent_count") == 118 == len(matrix["profiles"]), "expertise source matrix covers all 118 agents")
primary = profile.get("source_tiers", {}).get("primary", [])
require(profile.get("mapped_source_count") == 26 and profile.get("enabled_source_count") == 25 and len(primary) == 25, "Instagram source profile records 26 mapped and 25 enabled sources")
require(not any("unified-login" in str(s) for s in primary), "unverified Unified Login source is excluded from enabled primary sources")
require(any("unified-login" in str(s) for s in profile.get("disabled_sources", [])), "unverified Unified Login source remains visible as disabled")
require("instagram" in profile.get("source_packs", []) and "academic_research" in profile.get("source_packs", []), "Instagram and academic research source packs remain mapped")
require("instagram" in matrix.get("source_pack_catalog", {}), "Instagram source pack is registered in the global source catalog")

require("26 mapped records, 25 enabled" in standard, "operating standard records current source counts")
require("0 fresh verified heartbeats" in standard, "operating standard records worker execution blocker")
require("no Instagram, Shopify, web-browser" in skill, "skill accurately describes local worker tool limitations")
require("10/10 PASS" in regression and "NOT RUN" in regression, "regression report distinguishes policy checks from behavioral tests")
require("/instagram" in routing.lower(), "qualified routing includes Instagram command")
require("instagram-specialist" in bridge.lower(), "Codex native bridge registers the Instagram specialist role")
require("agents: ['Instagram Specialist Agent','Social Media Director','Social Media Intelligence Agent','Social Creative Agent']" in runtime_router, "live API router dispatches Instagram specialist")
require("if (candidate.project_id && candidate.project_id !== project?.id) return" in runtime_router, "live API router enforces selected-project scope for project-bound specialists")

print("PASS: Instagram Specialist structural contract validated.")
