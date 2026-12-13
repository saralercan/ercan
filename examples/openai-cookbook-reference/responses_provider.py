"""One-request Responses API reference; CLI accepts synthetic input only.

No queue access, write tools, auto-retry, or completion claim.
"""
from __future__ import annotations
import asyncio
import json
import os
import sys
from dataclasses import dataclass
from queue_contract import ProviderResult, valid_result

@dataclass(frozen=True)
class ResponseEvidence:
    result: ProviderResult
    response_id: str

def parse_evidence(raw):
    response = raw.parse()
    if response.status != "completed" or response.error is not None or response.incomplete_details is not None:
        raise ValueError("response_not_completed")
    request_id = raw.headers.get("x-request-id")
    response_id = response.id
    if not isinstance(request_id, str) or not request_id.startswith("req_") or len(request_id) > 256:
        raise ValueError("request_id_missing")
    if not isinstance(response_id, str) or not response_id.startswith("resp_") or len(response_id) > 256:
        raise ValueError("response_id_missing")
    usage = response.usage
    if usage is None or type(usage.total_tokens) is not int:
        raise ValueError("usage_missing")
    result = ProviderResult("openai-api", response.model, request_id, usage.input_tokens,
                            usage.output_tokens, response.output_text)
    if not valid_result(result) or usage.total_tokens != result.input_tokens + result.output_tokens:
        raise ValueError("invalid_provider_evidence")
    for item in response.output:
        if item.type not in {"message", "reasoning"}:
            raise ValueError("unexpected_output_item")
        if item.type == "message" and (item.role != "assistant" or item.status != "completed" or any(part.type != "output_text" for part in item.content)):
            raise ValueError("unexpected_message")
    return ResponseEvidence(result, response_id)

def validate_client(client):
    retries = getattr(client, "max_retries", None)
    if type(retries) is not int or retries != 0:
        raise ValueError("client_must_disable_retries")

async def invoke_once(client, *, task, model, approved=False):
    if approved is not True:
        raise PermissionError("explicit_api_approval_required")
    if not isinstance(task, str) or not task.strip() or len(task) > 12000:
        raise ValueError("invalid_task")
    if not isinstance(model, str) or not model.strip():
        raise ValueError("invalid_model")
    validate_client(client)
    raw = await client.responses.with_raw_response.create(
        model=model, input=task, instructions="Produce a factual text draft only. Never claim external actions or verification.",
        tools=[], tool_choice="none", store=False, background=False, max_output_tokens=512)
    return parse_evidence(raw)

async def main():
    if sys.argv[1:] != ["--synthetic-smoke"] or os.environ.get("VINTERRO_SDK_ALLOW_PAID_SMOKE") != "true":
        raise SystemExit("Explicit synthetic smoke and paid opt-in required")
    key, model = os.environ.get("OPENAI_API_KEY"), os.environ.get("OPENAI_MODEL")
    if not key or not model:
        raise SystemExit("Configure OPENAI_API_KEY and OPENAI_MODEL in secret store")
    from openai import AsyncOpenAI
    async with AsyncOpenAI(api_key=key, base_url="https://api.openai.com/v1", max_retries=0, timeout=60.0) as client:
        evidence = await invoke_once(client, task="Write one short fictional library notice.", model=model, approved=True)
    p = evidence.result
    print(json.dumps({"status":"synthetic_candidate", "provider_request_id":p.request_id,
                      "response_id":evidence.response_id, "model":p.model, "input_tokens":p.input_tokens,
                      "output_tokens":p.output_tokens, "production_execution":False, "release_allowed":False}))

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except Exception:
        # Do not log raw provider errors, credentials, or input/output text.
        print("synthetic_smoke_blocked", file=sys.stderr)
        sys.exit(1)
