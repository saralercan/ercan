"""Real SDK serialization with synthetic in-process HTTP transport. No external calls."""
import json
import unittest
from types import SimpleNamespace
import httpx2 as httpx
from openai import AsyncOpenAI
from agents import Agent, RunConfig
from responses_provider import invoke_once
from runtime import build_read_only_mcp, sdk_invoker

class SDKCompatibility(unittest.IsolatedAsyncioTestCase):
    async def test_http_serialization_and_receipt(self):
        requests = []
        def transport(request):
            self.assertEqual(request.url.host, "api.openai.com")
            self.assertEqual(request.url.path, "/v1/responses")
            requests.append(json.loads(request.content))
            return httpx.Response(200, headers={"x-request-id": "req_fixture"}, json={
                "id": "resp_fixture", "object": "response", "created_at": 1700000000,
                "status": "completed", "error": None, "incomplete_details": None,
                "instructions": None, "model": "gpt-test", "parallel_tool_calls": False,
                "tool_choice": "none", "tools": [], "temperature": 1, "top_p": 1,
                "output": [{"id": "msg_fixture", "type": "message", "role": "assistant",
                            "status": "completed", "content": [{"type": "output_text", "text": "fictional", "annotations": []}]}],
                "usage": {"input_tokens": 10, "output_tokens": 5, "total_tokens": 15,
                          "input_tokens_details": {"cached_tokens": 0}, "output_tokens_details": {"reasoning_tokens": 0}}
            })
        async with AsyncOpenAI(api_key="fixture-not-a-real-key",base_url="https://api.openai.com/v1",
                              http_client=httpx.AsyncClient(transport=httpx.MockTransport(transport)),
                              max_retries=0) as client:
            evidence = await invoke_once(client,task="Synthetic",model="gpt-test",approved=True)
        self.assertEqual(len(requests),1)
        self.assertEqual(requests[0]["tool_choice"],"none")
        self.assertFalse(requests[0]["store"])
        self.assertEqual(evidence.result.request_id,"req_fixture")
        self.assertEqual(evidence.response_id,"resp_fixture")

    async def test_sdk_retries_rejected_before_network(self):
        requests = []
        def transport(request):
            requests.append(request)
            return httpx.Response(500)
        async with AsyncOpenAI(api_key="fixture-not-a-real-key", base_url="https://api.openai.com/v1",
                              http_client=httpx.AsyncClient(transport=httpx.MockTransport(transport)),
                              max_retries=2) as client:
            with self.assertRaisesRegex(ValueError, "client_must_disable_retries"):
                await invoke_once(client, task="Synthetic", model="gpt-test", approved=True)
        self.assertEqual(requests, [])

    def test_mcp_configuration_and_approval(self):
        tool = build_read_only_mcp("https://example.invalid/mcp", ["read"])
        self.assertEqual(tool.tool_config["require_approval"],"always")
        self.assertEqual(tool.tool_config["allowed_tools"],["read"])
        self.assertTrue(tool.on_approval_request(SimpleNamespace(data=SimpleNamespace(name="read")))["approve"])
        self.assertFalse(tool.on_approval_request(SimpleNamespace(data=SimpleNamespace(name="send")))["approve"])
        with self.assertRaises(ValueError):
            build_read_only_mcp("https://example.invalid/mcp","read")

    def test_sdk_objects(self):
        self.assertTrue(callable(sdk_invoker("gpt-test")))
        self.assertEqual(Agent(name="synthetic",model="gpt-test").name,"synthetic")
        self.assertTrue(RunConfig(tracing_disabled=True).tracing_disabled)

if __name__ == "__main__":
    unittest.main()
