# Queue/worker compatibility (reference only)

Reuse the existing authorized single-run adapter contract; do not create an alternate unrestricted queue consumer. The Python reference accepts injected authenticated RPC and provider implementations solely for contract tests. It never runs automatically. It follows the existing heartbeat → authorized single-run claim → provider result → under_review pattern. It does not finalize or modify any queued task.

The existing staging pilot must pass a separately authorized synthetic SDK smoke test before any production integration. A deployment success is not proof of model execution. Configure credentials only in the authorized secret store; never copy or commit keys. Verify supported model, quota, budget, provider identity, and signed receipt before attempting a real task. Respect the owner AAL2 authorization requirement; do not weaken it or access private bypass functions.

Do not aggregate multiple SDK responses into a fabricated single provider request ID: the existing receipt interface expects a genuine request identifier and per-request usage. A multi-agent receipt schema needs a reviewed extension or independently verified per-step evidence. No synthetic evidence can complete a real run. Review and release gates remain separate. No automatic retry after claim or receipt ambiguity.

Next: validate authenticated transport and tenant ownership in a dedicated test environment, then test an explicit synthetic run with independently verified provider receipt and reviewer. Production queue activation is a separate release decision.

## Composed executor reference
`executor_bridge.py` joins the existing queue contract to the single-request Responses provider. `test_executor_bridge.py` exercises the claim/read/model/receipt sequence with injected synthetic transports, including mismatched task identity, incomplete provider response, and missing approval. The authenticated task reader and RPC transport remain deployment-specific and are NOT implemented by this public reference. An authorized caller must verify worker ownership and tenant scope on the backend; the local identity check is defense in depth, not authorization. No live jobs or paid calls occur in CI.
