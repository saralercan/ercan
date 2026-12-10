import unittest
from types import SimpleNamespace
from runtime import validate_roles, allow_mcp_tool, review_pass, candidate_receipts, execute

class ContractTests(unittest.IsolatedAsyncioTestCase):
    def test_roles(self):
        self.assertEqual(validate_roles(["research"]), ("research",))
        for bad in ([], ["research", "research"], ["unknown"], "research", [[]]):
            with self.assertRaises(ValueError):
                validate_roles(bad)
    def test_mcp_default_deny(self):
        self.assertFalse(allow_mcp_tool("send", {"read"}))
        self.assertTrue(allow_mcp_tool("read", {"read"}))
    def test_review(self):
        self.assertFalse(review_pass({"verdict": "PASS"}))
        self.assertFalse(review_pass({"verdict": "PASS", "findings": ["missing"]}))
        self.assertTrue(review_pass({"verdict": "PASS", "findings": []}))
    def test_receipts(self):
        raw = [SimpleNamespace(response_id="r", usage=SimpleNamespace(total_tokens=10)),
               SimpleNamespace(response_id=None, usage=SimpleNamespace(total_tokens=2))]
        self.assertEqual(candidate_receipts(SimpleNamespace(raw_responses=raw)), [{"response_id":"r","total_tokens":10}])
    async def test_repair_bounded_and_no_release(self):
        calls = []
        async def invoke(role, prompt):
            calls.append(role)
            return ({"verdict":"FAIL","findings":["issue"]} if role == "reviewer" else "draft"), []
        result = await execute("synthetic", ["research"], invoke)
        self.assertEqual(calls, ["research","producer","reviewer","producer","reviewer"])
        self.assertEqual(result["state"], "NOT_VERIFIED")
        self.assertFalse(result["release_allowed"])
        self.assertFalse(result["external_writes_allowed"])
    async def test_pass_still_not_verified(self):
        async def invoke(role, prompt):
            return ({"verdict":"PASS","findings":[]} if role == "reviewer" else "draft"), []
        result = await execute("synthetic", ["content"], invoke)
        self.assertTrue(result["model_review_pass"])
        self.assertEqual(result["state"], "NOT_VERIFIED")

    async def test_oversized_task_stops_before_call(self):
        async def invoke(role, prompt):
            self.fail("must not invoke")
        with self.assertRaises(ValueError):
            await execute("x" * 12001, ["research"], invoke)

    async def test_duplicate_receipt_fails_closed(self):
        async def invoke(role, prompt):
            return "draft", [{"response_id": "same", "total_tokens": 1}]
        with self.assertRaisesRegex(ValueError, "duplicate"):
            await execute("synthetic", ["research"], invoke)

    async def test_malformed_receipt_fails_closed(self):
        async def invoke(role, prompt):
            return "draft", [{"response_id": "r", "total_tokens": -1}]
        with self.assertRaisesRegex(ValueError, "invalid"):
            await execute("synthetic", ["research"], invoke)

    async def test_oversized_output_stops(self):
        async def invoke(role, prompt):
            return "x" * 24001, []
        with self.assertRaisesRegex(ValueError, "output"):
            await execute("synthetic", ["research"], invoke)

    async def test_repair_then_pass_requires_external_review(self):
        calls = []
        async def invoke(role, prompt):
            calls.append(role)
            if role == "reviewer":
                return ({"verdict":"PASS","findings":[]} if calls.count("reviewer") == 2 else {"verdict":"FAIL","findings":["fix"]}), []
            return "draft", []
        result = await execute("synthetic", ["content"], invoke)
        self.assertTrue(result["model_review_pass"])
        self.assertFalse(result["release_allowed"])
        self.assertEqual(result["state"], "NOT_VERIFIED")

if __name__ == "__main__":
    unittest.main()
