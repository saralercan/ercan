"""Offline compatibility adapter for an explicitly authorized single run.

No transport, credentials, queue scanning, provider call or production release.
Caller supplies an authenticated RPC transport and a separately approved provider.
A submitted result is under review, not complete. No automatic retries.
"""
from dataclasses import dataclass
from uuid import UUID
import re

@dataclass(frozen=True)
class ProviderResult:
    provider: str
    model: str
    request_id: str
    input_tokens: int
    output_tokens: int
    text: str

def valid_result(p):
    return (isinstance(p, ProviderResult) and p.provider == "openai-api"
            and isinstance(p.model, str) and len(p.model.strip()) >= 2
            and isinstance(p.request_id, str) and len(p.request_id.strip()) >= 3
            and type(p.input_tokens) is int and type(p.output_tokens) is int
            and 0 <= p.input_tokens <= 2**53-1 and 0 <= p.output_tokens <= 2**53-1
            and 0 < p.input_tokens + p.output_tokens <= 2**53-1
            and isinstance(p.text, str) and bool(p.text.strip()) and len(p.text) <= 16000)

async def execute_authorized(*, run_id, worker_id, rpc, provider, release_approved=False):
    if release_approved is not True:
        raise PermissionError("release_gate_closed")
    try:
        parsed = UUID(run_id)
    except (ValueError, TypeError, AttributeError):
        raise ValueError("invalid run id") from None
    if str(parsed) != run_id or not isinstance(worker_id, str) or not re.fullmatch(r"[a-zA-Z0-9_.-]{3,128}", worker_id):
        raise ValueError("invalid identity")
    if not callable(rpc) or not callable(provider):
        raise ValueError("transport and provider required")
    identity = {"p_run_id": run_id, "p_worker_id": worker_id}
    await rpc("vinterro_agent_worker_heartbeat", {"p_worker_id": worker_id})
    claimed = await rpc("vinterro_agent_claim_authorized_run", identity)
    if claimed is None:
        return {"status": "not_claimable", "execution_verified": False}
    if claimed != run_id:
        raise RuntimeError("claim_mismatch")
    # A failure after claim requires operator reconciliation; never auto-retry.
    p = await provider(run_id, worker_id)
    if not valid_result(p):
        raise ValueError("invalid_provider_evidence")
    receipt = await rpc("vinterro_agent_submit_provider_result", {
        **identity, "p_provider": p.provider, "p_model": p.model,
        "p_provider_request_id": p.request_id, "p_input_tokens": p.input_tokens,
        "p_output_tokens": p.output_tokens, "p_output_text": p.text})
    if not isinstance(receipt, dict) or receipt.get("ok") is not True or receipt.get("run_id") != run_id or receipt.get("status") != "under_review" or receipt.get("independent_supervision_required") is not True:
        raise RuntimeError("receipt_unverified")
    return {"status": "under_review", "execution_verified": False, "receipt_recorded": True}
