import unittest
from types import SimpleNamespace as NS
from responses_provider import invoke_once, parse_evidence

def raw_response(**overrides):
    fields = dict(status="completed", error=None, incomplete_details=None, id="resp_test",
                  model="synthetic-model", usage=NS(input_tokens=10,output_tokens=5,total_tokens=15),
                  output_text="fictional", output=[NS(type="message",role="assistant",status="completed",content=[NS(type="output_text")])])
    fields.update(overrides)
    return NS(headers={"x-request-id":"req_test"}, parse=lambda: NS(**fields))

class ProviderTests(unittest.IsolatedAsyncioTestCase):
    async def test_no_approval_no_call(self):
        with self.assertRaises(PermissionError):
            await invoke_once(None, task="synthetic",model="test")
    async def test_single_request_no_tools(self):
        calls=[]
        async def create(**kwargs):
            calls.append(kwargs)
            return raw_response()
        client=NS(max_retries=0,responses=NS(with_raw_response=NS(create=create)))
        out=await invoke_once(client,task="synthetic",model="test",approved=True)
        self.assertEqual(len(calls),1)
        self.assertEqual(calls[0]["tools"],[])
        self.assertFalse(calls[0]["store"])
        self.assertFalse(calls[0]["background"])
        self.assertEqual(calls[0]["max_output_tokens"],512)
        self.assertEqual(out.result.request_id,"req_test")
        self.assertEqual(out.response_id,"resp_test")
    async def test_retrying_client_rejected(self):
        for client in (NS(max_retries=2), NS(), NS(max_retries=False)):
            with self.assertRaisesRegex(ValueError, "client_must_disable_retries"):
                await invoke_once(client, task="synthetic", model="test", approved=True)

    def test_incomplete(self):
        with self.assertRaisesRegex(ValueError,"response_not_completed"):
            parse_evidence(raw_response(status="incomplete"))
    def test_missing_request_header(self):
        raw=raw_response()
        raw.headers={}
        with self.assertRaisesRegex(ValueError,"request_id_missing"):
            parse_evidence(raw)
    def test_missing_usage(self):
        with self.assertRaisesRegex(ValueError,"usage_missing"):
            parse_evidence(raw_response(usage=None))
    def test_inconsistent_usage(self):
        with self.assertRaisesRegex(ValueError,"invalid_provider_evidence"):
            parse_evidence(raw_response(usage=NS(input_tokens=10,output_tokens=5,total_tokens=99)))
    def test_unexpected_tool(self):
        with self.assertRaisesRegex(ValueError,"unexpected_output_item"):
            parse_evidence(raw_response(output=[NS(type="function_call")]))
    def test_refusal(self):
        with self.assertRaisesRegex(ValueError,"unexpected_message"):
            parse_evidence(raw_response(output=[NS(type="message",role="assistant",status="completed",content=[NS(type="refusal")])]))
