# Portable OpenAI Cookbook reference (non-production)
This is generic public scaffolding, not a migrated product, worker, queue consumer or production deployment. No customer data, credentials, account IDs or production endpoints belong here.

## Eight upstream areas
| Area | Reference implementation / remaining gate |
|---|---|
| Agents SDK | `runtime.py`: manager-selected specialists, producer and reviewer |
| Responses API | SDK OpenAI model default; record returned response IDs and token usage where present |
| AgentKit | `workflow.json` portable graph; Agent Builder retired 2026-11-30; use the SDK implementation rather than a visual-builder import |
| MCP | optional trusted public read-only server, explicitly approved tool names, default off; validate server authorization separately |
| Orchestration | bounded role selection, sequential producer/reviewer, one correction and new review |
| Codex | `workflow.json` defines code-review handoff; read-only CLI handoff instructions in `CODEX_REVIEW.md`; actual execution requires a separate authorized sandbox |
| Optimization | turn limit, bounded correction, usage metrics; benchmark cost/quality before changes |
| Evals | deterministic contract tests and separate model review; provider-backed eval dataset and independent QA remain required |

Sources: [Cookbook](https://github.com/openai/openai-cookbook), [SDK](https://openai.github.io/openai-agents-python/), [MCP](https://openai.github.io/openai-agents-python/mcp/), [Evals](https://developers.openai.com/cookbook/topic/evals), [Codex](https://developers.openai.com/cookbook/topic/codex).

## Local validation
From this directory: `python -m unittest -v`. No API or SDK required for these contract tests.
For a synthetic API smoke test, create an isolated virtualenv, install `openai-agents`, set OPENAI_API_KEY and OPENAI_MODEL to an authorized supported model, then run `python runtime.py --synthetic-smoke`. Lock and audit dependencies before any deployment. This sends only a fixed synthetic task to OpenAI; no production queue or writes. Never use sensitive inputs in public examples.
MCP is off unless an operator supplies a separately reviewed HTTPS endpoint and explicit tool allowlist in a controlled integration. The CLI does not enable MCP. Tool approval is deny-by-default; server identity and read-only permissions must be independently verified.

A returned model review is not independent human/provider QA or release approval. Output status is always NOT_VERIFIED; response IDs are candidate evidence, not authenticated receipts. Do not mark a real task complete from this example. No background loop, automatic sends, deployment, write tools or queue mutation. Existing operator-only and release policies remain authoritative.

## Updated platform guidance (2026-12-02)
- [Agent Builder migration](https://developers.openai.com/api/docs/guides/agent-builder/migrate-from-agent-builder): retired 2026-11-30. Preserve workflow semantics in code; no obsolete builder dependency.
- [Hosted MCP approval](https://openai.github.io/openai-agents-python/mcp/) and [response diagnostics](https://openai.github.io/openai-agents-python/results/): callback and receipt shape checked against documentation, not tested against live SDK here.
- Per-call timeout and input/output size limits are defensive controls, not a guaranteed monetary spending cap. Duplicate or malformed candidate receipts stop processing. Tests use synthetic inputs.
