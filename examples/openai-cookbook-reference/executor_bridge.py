"""Compose queue authorization and single-response provider, without live transport.

The caller must supply a separately authenticated RPC transport and authorized
task reader, with tenant and run ownership checked by the backend. No polling,
credentials discovery, or implicit approval. Never marks a task complete.
"""
from dataclasses import dataclass
from queue_contract import execute_authorized
from responses_provider import invoke_once, validate_client

@dataclass(frozen=True)
class AuthorizedTask:
    run_id: str
    worker_id: str
    text: str

async def run_explicit_task(*, run_id, worker_id, rpc, read_claimed_task, client, model,
                            operator_approved=False, api_approved=False):
    if operator_approved is not True or api_approved is not True:
        raise PermissionError("explicit operator and API approval required")
    if not callable(read_claimed_task) or client is None or not isinstance(model, str) or not model.strip():
        raise ValueError("authorized reader, client and model required")

    validate_client(client)

    async def provider(claimed_run_id, claimed_worker_id):
        task = await read_claimed_task(claimed_run_id, claimed_worker_id)
        if not isinstance(task, AuthorizedTask) or task.run_id != claimed_run_id or task.worker_id != claimed_worker_id:
            raise PermissionError("claimed task identity mismatch")
        evidence = await invoke_once(client, task=task.text, model=model, approved=True)
        return evidence.result

    return await execute_authorized(run_id=run_id, worker_id=worker_id, rpc=rpc,
                                    provider=provider, release_approved=True)
