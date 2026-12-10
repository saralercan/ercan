import unittest
from queue_contract import execute_authorized, ProviderResult
from dataclasses import replace

RUN = "12345678-1234-4234-8234-123456789abc"
VALID = ProviderResult("openai-api", "synthetic-model", "req_test", 10, 5, "synthetic")

class QueueContractTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.calls = []
        self.provider_calls = 0
        self.claim = RUN
        self.result = VALID
        self.receipt = {"ok": True, "run_id": RUN, "status": "under_review", "independent_supervision_required": True}

    async def rpc(self, name, params):
        self.calls.append(name)
        if name.endswith("claim_authorized_run"):
            return self.claim
        if name.endswith("submit_provider_result"):
            return self.receipt

    async def provider(self, run, worker):
        self.provider_calls += 1
        return self.result

    async def run_case(self, approved=True):
        return await execute_authorized(run_id=RUN, worker_id="test-worker", rpc=self.rpc, provider=self.provider, release_approved=approved)

    async def test_gate(self):
        with self.assertRaises(PermissionError):
            await self.run_case(False)
        self.assertEqual(self.calls, [])

    async def test_not_claimable(self):
        self.claim = None
        self.assertEqual((await self.run_case())["status"], "not_claimable")
        self.assertEqual(self.provider_calls, 0)

    async def test_wrong_claim(self):
        self.claim = "wrong"
        with self.assertRaisesRegex(RuntimeError, "claim_mismatch"):
            await self.run_case()
        self.assertEqual(self.provider_calls, 0)

    async def test_bad_tokens(self):
        self.result = replace(VALID, input_tokens=-1)
        with self.assertRaisesRegex(ValueError, "invalid_provider"):
            await self.run_case()
        self.assertEqual(len(self.calls), 2)
        self.assertEqual(self.provider_calls, 1)

    async def test_success_requires_review(self):
        out = await self.run_case()
        self.assertEqual(out["status"], "under_review")
        self.assertFalse(out["execution_verified"])
        self.assertEqual(len(self.calls), 3)
        self.assertEqual(self.provider_calls, 1)

    async def test_reject_completed_receipt(self):
        self.receipt["status"] = "completed"
        with self.assertRaisesRegex(RuntimeError, "receipt_unverified"):
            await self.run_case()
        self.assertEqual(self.provider_calls, 1)

    async def test_reject_missing_independent_review(self):
        self.receipt["independent_supervision_required"] = False
        with self.assertRaisesRegex(RuntimeError, "receipt_unverified"):
            await self.run_case()
        self.assertEqual(self.provider_calls, 1)
