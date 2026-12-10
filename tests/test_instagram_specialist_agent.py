from __future__ import annotations

import json
import tomllib
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class InstagramSpecialistContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.candidate = json.loads((ROOT / "docs/standards/INSTAGRAM_SPECIALIST_REGISTRATION_PROPOSAL.json").read_text())
        cls.manifest = json.loads((ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json").read_text())
        cls.matrix = json.loads((ROOT / "docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json").read_text())
        cls.config = tomllib.loads((ROOT / ".codex/config.toml").read_text())

    def test_candidate_is_not_claimed_as_live(self):
        self.assertEqual(self.candidate["candidate_status"], "PENDING_LIVE_REGISTRY")
        self.assertIsNone(self.candidate["runtime_identity"]["proposed_numeric_id"])
        self.assertEqual(self.candidate["runtime_identity"]["default_state"], "STANDBY")
        self.assertEqual(self.manifest["runtime_agent_count"], 117)
        self.assertEqual(len(self.manifest["agents"]), 117)
        self.assertEqual(len(self.matrix["profiles"]), 117)
        self.assertNotIn("Instagram Specialist", [a["name"] for a in self.manifest["agents"]])
        self.assertNotIn("Instagram Specialist", [p["name"] for p in self.matrix["profiles"]])

    def test_scopes_match_current_instagram_login_contract(self):
        self.assertEqual(set(self.candidate["source_pack"]["required_scopes"]), {
            "instagram_business_basic",
            "instagram_business_content_publish",
            "instagram_business_manage_comments",
            "instagram_business_manage_messages",
        })

    def test_external_actions_are_approval_gated(self):
        p = self.candidate["agent_record"]["permissions"]
        self.assertTrue(p["publish_requires_explicit_approval"])
        self.assertTrue(p["dm_send_requires_explicit_approval"])
        self.assertTrue(p["comment_action_requires_explicit_approval"])
        self.assertTrue(p["tenant_isolation_required"])
        self.assertFalse(p["paid_ads_mutation"])
        self.assertFalse(p["commerce_catalog_mutation"])

    def test_codex_role_is_registered(self):
        self.assertEqual(
            self.config["agents"]["instagram_specialist"]["config_file"],
            "agents/instagram-specialist.toml",
        )
        role = (ROOT / ".codex/agents/instagram-specialist.toml").read_text()
        self.assertIn("instagram_specialist_operator", role)

    def test_all_routing_adapters_resolve_the_specialist(self):
        checks = {
            "AGENTS.md": ("/instagram", "instagram-specialist"),
            "docs/standards/AGENT_REGISTRY.md": ("Instagram Specialist", "PENDING_LIVE_REGISTRY"),
            "codex-global/skills/vinterro-agent/SKILL.md": ("/instagram", "instagram_specialist_operator"),
            "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md": ("/instagram", "PENDING_LIVE_REGISTRY"),
            ".claude/agents/vinterro-router.md": ("/instagram", ".claude/agents/instagram-specialist.md"),
        }
        for path, needles in checks.items():
            text = (ROOT / path).read_text()
            for needle in needles:
                self.assertIn(needle.lower(), text.lower(), f"{path} missing {needle}")

    def test_no_secret_or_live_action_is_claimed(self):
        files = [
            "docs/standards/INSTAGRAM_SPECIALIST_AGENT.md",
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
