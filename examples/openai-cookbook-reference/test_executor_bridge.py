import unittest
from types import SimpleNamespace as NS
from executor_bridge import AuthorizedTask, run_explicit_task
from test_responses_provider import raw_response

RUN = "12345678-1234-4234-8234-123456789abc"
WORKER = "synthetic-worker"

class BridgeTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.events = []
        self.claim = RUN
        self.task = AuthorizedTask(RUN, WORKER, "Synthetic library notice")
        self.raw = raw_response()
        self.client = NS(max_retries=0,responses=NS(with_raw_response=NS(create=self.create)))

    async def rpc(self, name, params):
        self.events.append(name)
        if name.endswith("claim_authorized_run"):
            return self.claim
        if name.endswith("submit_provider_result"):
            self.assertEqual(params["p_provider_request_id"], "req_test")
            self.assertEqual(params["p_input_tokens"], 10)
            self.assertEqual(params["p_output_tokens"], 5)
            return {"ok": True, "run_id": RUN, "status": "under_review",
                    "independent_supervision_required": True}

    async def read(self, run_id, worker_id):
        self.events.append("read_claimed_task")
        self.assertEqual((run_id, worker_id), (RUN, WORKER))
        return self.task

    async def create(self, **kwargs):
        self.events.append("provider")
        self.assertEqual(kwargs["input"], self.task.text)
        self.assertEqual(kwargs["tools"], [])
        return self.raw

    async def invoke(self, operator=True, api=True):
        return await run_explicit_task(run_id=RUN, worker_id=WORKER, rpc=self.rpc,
            read_claimed_task=self.read, client=self.client, model="synthetic",
            operator_approved=operator, api_approved=api)

    async def test_end_to_end(self):
        out = await self.invoke()
        self.assertEqual(self.events, ["vinterro_agent_worker_heartbeat",
            "vinterro_agent_claim_authorized_run", "read_claimed_task",
            "provider", "vinterro_agent_submit_provider_result"])
        self.assertEqual(out["status"], "under_review")
        self.assertFalse(out["execution_verified"])

    async def test_both_approvals_required(self):
        for operator, api in [(False, True), (True, False), (False, False)]:
            with self.assertRaises(PermissionError):
                await self.invoke(operator, api)
        self.assertEqual(self.events, [])

    async def test_retrying_client_rejected_before_claim(self):
        self.client.max_retries = 2
        with self.assertRaisesRegex(ValueError, "client_must_disable_retries"):
            await self.invoke()
        self.assertEqual(self.events, [])

    async def test_unclaimable_no_read_no_provider(self):
        self.claim = None
        self.assertEqual((await self.invoke())["status"], "not_claimable")
        self.assertEqual(len(self.events), 2)

    async def test_wrong_task_identity(self):
        self.task = AuthorizedTask("wrong", WORKER, "synthetic")
        with self.assertRaisesRegex(PermissionError, "identity mismatch"):
            await self.invoke()
        self.assertNotIn("provider", self.events)

    async def test_provider_incomplete_never_submits(self):
        self.raw = raw_response(status="incomplete")
        with self.assertRaisesRegex(ValueError, "response_not_completed"):
            await self.invoke()
        self.assertEqual(self.events[-1], "provider")
