# Portable OpenAI Cookbook reference (non-production)
This is generic public scaffolding, not a migrated product, worker, queue consumer or production deployment. No customer data, credentials, account IDs or production endpoints belong here.

## Eight upstream areas
| Area | Reference implementation / remaining gate |
|---|---|
| Agents SDK | `runtime.py`: manager-selected specialists, producer and reviewer |
| Responses API | SDK OpenAI model default; record returned response IDs and token usage where present |
| AgentKit | `workflow.json` portable graph; manually map and validate in a supported workflow environment, not an AgentKit import format |
| MCP | optional trusted public read-only server, explicitly approved tool names, default off; validate server authorization separately |
| Orchestration | bounded role selection, sequential producer/reviewer, one correction and new review |
| Codex | `workflow.json` defines code-review handoff; actual Codex execution requires a separate authorized sandbox |
| Optimization | turn limit, bounded correction, usage metrics; benchmark cost/quality before changes |
| Evals | deterministic contract tests and separate model review; provider-backed eval dataset and independent QA remain required |

Sources: [Cookbook](https://github.com/openai/openai-cookbook), [SDK](https://openai.github.io/openai-agents-python/), [MCP](https://openai.github.io/openai-agents-python/mcp/), [Evals](https://developers.openai.com/cookbook/topic/evals), [Codex](https://developers.openai.com/cookbook/topic/codex).

## Local validation
From this directory: `python -m unittest -v`. No API or SDK required for these contract tests.
For a synthetic API smoke test, create an isolated virtualenv, install `openai-agents`, set OPENAI_API_KEY and OPENAI_MODEL to an authorized supported model, then run `python runtime.py --synthetic-smoke`. Lock and audit dependencies before any deployment. This sends only a fixed synthetic task to OpenAI; no production queue or writes. Never use sensitive inputs in public examples.
MCP is off unless an operator supplies a separately reviewed HTTPS endpoint and explicit tool allowlist in a controlled integration. The CLI does not enable MCP. Tool approval is deny-by-default; server identity and read-only permissions must be independently verified.

A returned model review is not independent human/provider QA or release approval. Output status is always NOT_VERIFIED; response IDs are candidate evidence, not authenticated receipts. Do not mark a real task complete from this example. No background loop, automatic sends, deployment, write tools or queue mutation. Existing operator-only and release policies remain authoritative.
