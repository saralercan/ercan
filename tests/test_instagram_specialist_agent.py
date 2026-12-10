from __future__ import annotations

import json
import tomllib
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class InstagramSpecialistContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = json.loads((ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json").read_text())
        cls.matrix = json.loads((ROOT / "docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json").read_text())
        cls.profile = json.loads((ROOT / "docs/standards/INSTAGRAM_SPECIALIST_RUNTIME_PROFILE.json").read_text())
        cls.config = tomllib.loads((ROOT / ".codex/config.toml").read_text())

    def test_existing_live_identity_is_mirrored_not_duplicated(self):
        self.assertEqual(self.manifest["runtime_agent_count"], 118)
        self.assertEqual(self.manifest["active_agent_count"], 118)
        self.assertEqual(len(self.manifest["agents"]), 118)
        agent = next(a for a in self.manifest["agents"] if a["id"] == 118)
        self.assertEqual(agent["name"], "Instagram Specialist Agent")
        self.assertEqual(agent["role"], "instagram_specialist")
        self.assertEqual(agent["status"], "active")
        self.assertEqual(agent["permissions"]["agent_id"], "instagram-specialist")
        self.assertEqual(self.matrix["agent_count"], 118)
        self.assertEqual(len(self.matrix["profiles"]), 118)
        self.assertFalse((ROOT / "docs/standards/INSTAGRAM_SPECIALIST_REGISTRATION_PROPOSAL.json").exists())

    def test_expertise_profile_and_sources_are_synchronized(self):
        p = next(p for p in self.matrix["profiles"] if p["id"] == 118)
        self.assertEqual(p["name"], "Instagram Specialist Agent")
        self.assertEqual(p["role"], "instagram_specialist")
        self.assertIn("instagram", p["source_packs"])
        self.assertEqual(len(p["source_tiers"]["primary"]), 17)
        self.assertEqual(len(self.matrix["source_pack_catalog"]["instagram"]["primary"]), 17)

    def test_behavioral_mastery_is_not_falsely_verified(self):
        self.assertEqual(self.profile["runtime_id"], 118)
        self.assertEqual(self.profile["status"], "active")
        self.assertEqual(self.profile["expertise_state"], "SOURCE_MAPPED")
        self.assertIsNone(self.profile["expertise_verified_at"])

    def test_provider_connection_is_fail_closed(self):
        readiness = self.profile["integration_readiness"]
        self.assertEqual(readiness["provider_adapter_status"], "BLOCKED_UNTIL_SECURE_INTEGRATION_CENTER_CONNECTION")
        connection = readiness["current_connection"]
        self.assertEqual(connection["legacy_edge_function_http_status"], 410)
        self.assertFalse(connection["has_secret_reference"])
        self.assertFalse(connection["usable_for_authenticated_operations"])
        self.assertEqual(connection["granted_scopes"], ["instagram_business_manage_messages"])

    def test_external_actions_are_approval_gated(self):
        p = next(a for a in self.manifest["agents"] if a["id"] == 118)["permissions"]
        self.assertEqual(p["content_publish"], "explicit_user_approval_and_provider_capability_required")
        self.assertEqual(p["dm_send"], "explicit_user_approval_and_current_message_window_required")
        self.assertEqual(p["comment_reply"], "explicit_user_approval")
        self.assertTrue(p["no_scraping"])
        self.assertTrue(p["no_password_login"])

    def test_codex_role_is_registered(self):
        self.assertEqual(self.config["agents"]["instagram_specialist"]["config_file"], "agents/instagram-specialist.toml")
        role = (ROOT / ".codex/agents/instagram-specialist.toml").read_text()
        self.assertIn("runtime ID: instagram-specialist", role)
        self.assertIn("HTTP 410", role)

    def test_all_routing_adapters_resolve_live_identity(self):
        checks = {
            "AGENTS.md": ("/instagram", "runtime ID 118"),
            "docs/standards/AGENT_REGISTRY.md": ("Instagram Specialist Agent", "118"),
            "codex-global/skills/vinterro-agent/SKILL.md": ("/instagram", "instagram_specialist_operator", "118"),
            "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md": ("/instagram", "118"),
            ".claude/agents/vinterro-router.md": ("/instagram", ".claude/agents/instagram-specialist.md", "118"),
        }
        for path, needles in checks.items():
            text = (ROOT / path).read_text()
            for needle in needles:
                self.assertIn(needle.lower(), text.lower(), f"{path} missing {needle}")

    def test_no_secret_values_are_committed(self):
        files = [
            "docs/standards/INSTAGRAM_SPECIALIST_AGENT.md",
            "docs/standards/INSTAGRAM_SPECIALIST_RUNTIME_PROFILE.json",
            ".agents/skills/instagram-specialist/SKILL.md",
            ".codex/agents/instagram-specialist.toml",
            ".claude/agents/instagram-specialist.md",
        ]
        for path in files:
            text = (ROOT / path).read_text().lower()
            self.assertNotRegex(text, r"access_token\s*=\s*['\"][^'\"]{12,}")
            self.assertNotIn("publish without approval", text)

if __name__ == "__main__":
    unittest.main()
