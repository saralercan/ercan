"""Workspace-scoped Drag&Drop Instagram OAuth contract tests."""
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FUNCTION = (ROOT / "supabase/functions/ercan-os-v1/index.ts").read_text(encoding="utf8")
MIGRATION = (ROOT / "supabase/draganddrop-instagram-connector-20261213.sql").read_text(encoding="utf8")


class DragDropInstagramOAuthContract(unittest.TestCase):
    def test_connector_is_selected_by_id_and_organization(self):
        self.assertIn("async function instagramConnector(a:any,o:string,connectorId?:string)", FUNCTION)
        self.assertIn("if(connectorId)q=q.eq('id',connectorId)", FUNCTION)
        self.assertIn(".eq('organization_id',o).eq('provider','instagram')", FUNCTION)

    def test_oauth_state_binds_user_connector_and_workspace(self):
        self.assertIn("connector_id:c.id,workspace_id:String(cfg.workspace_id||'')", FUNCTION)
        self.assertIn("stateData.connector_id!==c.id", FUNCTION)
        self.assertIn("stateData.workspace_id!==String(cfg.workspace_id||'')", FUNCTION)
        self.assertIn("stateData.uid!==user.id||stateData.org!==o", FUNCTION)

    def test_only_selected_dragdrop_account_can_authorize(self):
        self.assertIn("const expectedUsername=String(cfg.username||'').replace(/^@/,'').trim().toLowerCase()", FUNCTION)
        self.assertIn("username.toLowerCase()!==expectedUsername", FUNCTION)
        self.assertIn("selected Drag&Drop account", FUNCTION)
        self.assertIn("Instagram professional account required", FUNCTION)

    def test_social_connection_is_workspace_scoped_and_read_back_verified(self):
        profile_test = FUNCTION.index("const test=await runConnector(uc,a,o,c.id,'profile'")
        social_upsert = FUNCTION.index("a.from('social_os_connections').upsert")
        self.assertLess(profile_test, social_upsert)
        self.assertIn(".eq('ercan_project_id',workspaceId)", FUNCTION)
        self.assertIn("secret_reference:tokenCr.id", FUNCTION)
        self.assertIn("onConflict:'workspace_id,provider,external_account_id'", FUNCTION)

    def test_oauth_scopes_are_official_instagram_login_scopes(self):
        for scope in (
            "instagram_business_basic",
            "instagram_business_content_publishing",
            "instagram_business_manage_comments",
            "instagram_business_manage_messages",
        ):
            self.assertIn(scope, MIGRATION)

    def test_runtime_does_not_claim_unimplemented_write_capabilities(self):
        self.assertIn("array['profile.read','conversations.read','dm.send']::text[]", MIGRATION)
        self.assertNotIn("'content.publish'", MIGRATION)
        self.assertNotIn("'comments.moderate'", MIGRATION)

    def test_app_id_accepts_digits(self):
        import re
        expression = re.search(r"if\(!/([^/]+)/\.test\(appId\)\)", FUNCTION)
        self.assertIsNotNone(expression)
        self.assertIsNotNone(re.fullmatch(expression.group(1), "123456789012345"))
        self.assertIsNone(re.fullmatch(expression.group(1), "abc12345"))

    def test_instagram_dm_approval_cannot_be_overridden_by_caller(self):
        self.assertIn("if(instagramDm)action='external.instagram_dm'", FUNCTION)
        self.assertIn("instagramDm&&configuredDecision!=='deny'?'approval_required'", FUNCTION)
        self.assertIn("ap.action!=='external.instagram_dm'", FUNCTION)
        self.assertIn("Approval already claimed", FUNCTION)
        self.assertIn("Instagram sender account mismatch", FUNCTION)
        self.assertIn("Use the account-specific Instagram OAuth form", FUNCTION)

    def test_legacy_vinterro_account_remains_separate(self):
        oauth_block = FUNCTION[FUNCTION.index("if(x==='instagram_oauth_status')"):FUNCTION.index("if(x==='request_connector_action')")]
        self.assertNotIn("eq('slug','vinterro-digital')", oauth_block)
        self.assertIn("Instagram Direct — @vinterro.digital", FUNCTION)  # backward-compatible default only


if __name__ == "__main__":
    unittest.main()
