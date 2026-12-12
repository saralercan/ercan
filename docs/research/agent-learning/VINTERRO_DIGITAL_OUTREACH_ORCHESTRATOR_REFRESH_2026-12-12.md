# Vinterro Digital Outreach Ajanı — Orchestration and Worker-Governance Refresh

Date: 2026-12-12  
Runtime identity: `Vinterro Digital Outreach Ajanı` / `outreach_orchestrator`  
Learning refresh: **SOURCE VERIFIED**  
Runtime behavior / independent QA: **NOT RUN**  
No worker tick, heartbeat, claim RPC, run dispatch, executor restart, Gmail action, send, draft or CRM mutation was executed.

## Canonical project and ownership

Reviewed:
- `projects/vinterro-digital/AGENTS.md`
- `docs/standards/VINTERRO_ONE_AGENT_SUPERVISION.md`
- `docs/standards/AGENCY_EXCELLENCE_STANDARD.md`
- `docs/standards/VINTERRO_SALES_INTELLIGENCE_AGENT.md` v1.2.0
- `docs/standards/VINTERRO_MAIL_AGENT.md` v2.7
- `docs/standards/VINTERRO_OUTREACH_SCHEDULE.md` v2.1
- `docs/standards/VINTERRO_CONTACT_RECOVERY_RESEARCH.md`
- `docs/evals/VINTERRO_MAIL_AGENT_REGRESSION.md`
- current live worker/run/task state and privileged run-claim function definitions.

The existing Outreach Ajanı is the orchestration owner, not a second MailAgent or CRM. Sales Intelligence is read-only discovery/qualification; Contact Recovery is read-only public contact research; MailAgent owns Gmail history, sender, exact send approval, atomic first-touch claim, SENT/DSN/bounce and delivery truth; independent MailQA verifies mail behavior.

## Canonical schedule and approval

Schedule v2.1 (2026-12-12) remains authoritative:
- 08:00 and 20:00 Europe/Istanbul are research, qualification and preview-preparation slots only.
- Up to 30 verified, distinct, qualified business previews per region per slot; 12 regional targets are independent.
- 360 previews per slot / 720 per day are preparation targets, not send authorization.
- Every first-touch, follow-up, example/test and reply requires separate explicit approval for the exact recipient and complete exact message.
- Batch/slot/campaign approval, `@MailAgent`, `/agent`, `/auto`, `/all`, “devam” and “sıradaki” do not authorize sends.
- `bana örnek gönder` is preview-only unless the exact test recipient and full message are separately approved.
- No BCC, no first-touch attachments, no automatic follow-up and no executor restart without explicit user authorization.

## Live control-plane snapshot — 2026-12-12

### Sales Super Agent state

Read-only state query returned:
- `status=active`, `mode=cloud_active`;
- `railway_worker_status=blocked_trial_expired`;
- no current worker ID;
- `open_tasks=2945`;
- `contact_research=2885`;
- `bounce_recovery=44`;
- `reply_reviews=8`.

Task table counts:
- 2,929 pending;
- 8 blocked;
- 8 awaiting approval;
- 28 cancelled;
- 38 completed.

The 2,945 open tasks are a backlog, not proof that they are being executed. A recent `supabase-15s-control` tick event reported `tasks_routed=0`, `stale_claims_recovered=0`, `duplicate_reply_tasks_cancelled=0`, with the same 2,945 open tasks. Repeated tick events prove control-loop activity only; they are not worker receipts for task execution.

### Worker credential

The only row returned from `vinterro_sales_worker_credentials`:
- worker ID: `vinterro-free-edge-executor-v1`;
- `active=true`;
- capability includes `agent.execute`;
- `last_seen_at=NULL`;
- `owner_id=NULL`;
- `organization_ids=[]`.

An active flag without a recent heartbeat and owner/organization scope is not worker readiness. The run-claim function requires the worker heartbeat to be within three minutes; this credential is not currently eligible.

### Run table

Read-only aggregate query for `ercan_os_runs`:
- 40 cancelled, of which 39 have no requester;
- 1 completed, with no requester;
- 35 queued, all with no requester;
- 0 verified worker-claim events in run traces;
- 0 worker IDs in run outputs.

All 35 queued runs:
- have `requested_by=NULL`;
- are older than the ten-minute claim window;
- have no `decision=allow`;
- have no permitted `requested_action=read/research`;
- have no `execution=not_started`;
- have no verified AAL2 operator evidence.

The 39 requester-missing cancelled rows are historical cancelled records, not active work. The single completed row has no worker receipt; do not claim it was executed by a verified worker.

### Outreach-run table

`vinterro_outreach_runs` contains 15 records:
- 8 blocked;
- 3 cancelled;
- 1 completed;
- 1 partial;
- 2 planned.

There are no active/queued outreach-run records in this table. Do not use these statuses as a substitute for Gmail SENT evidence.

## Verified run-claim contract

The following functions exist:
- `vinterro_agent_claim_authorized_run(p_run_id, p_worker_id)`
- `vinterro_agent_claim_owner_scoped_run(p_run_id, p_worker_id, p_owner_id, p_organization_ids)`
- `vinterro_agent_worker_heartbeat(p_worker_id)`
- `vinterro_agent_fail_claimed_run(p_run_id, p_worker_id, p_error_code)`
- `vinterro_sales_worker_tick(p_worker_id)`

The two claim RPCs are service-role backend only. The authorized-run function verifies:
- JWT role is service_role;
- exact run ID and valid worker ID;
- authorized worker token;
- active worker with `agent.execute`;
- worker heartbeat within the last three minutes;
- exact queued, incomplete run;
- `requested_by` is present and belongs to an authenticated organization owner;
- run was created within the last ten minutes;
- output contains `decision=allow`, `requested_action` in `read/research`, `execution=not_started`, `operator_mfa_aal=aal2` and `operator_mfa_verified_at`.

The owner-scoped variant additionally requires the exact owner ID, organization IDs, owner membership and its operator-authentication evidence. Both claim functions use an exact run ID and `FOR UPDATE SKIP LOCKED`; they do not authorize broad queue scanning. A stale/ownerless/ineligible run returns NULL without mutating or legitimizing it.

The `vinterro_sales_worker_tick` function is a privileged mutating control action: it updates stale tasks, collapses duplicate reply-review tasks, routes task executors, updates super-agent state, writes worker events and prunes old events. It must not be called as a diagnostic or training test.

No worker heartbeat, claim RPC, failure RPC, tick, run mutation or executor restart was performed.

## Permanent skill and regression

Created:
- `.agents/skills/vinterro-digital-outreach-orchestrator/SKILL.md`
- `docs/evals/VINTERRO_DIGITAL_OUTREACH_ORCHESTRATOR_REGRESSION.md` with 16 cases.

The project adapter now loads the dedicated orchestrator skill for Vinterro Digital outreach. It enforces:
- exact schedule and recipient approval;
- clear ownership boundaries across Sales Intelligence, Contact Recovery, MailAgent and MailQA;
- canonical account identity across aliases/domains/URLs;
- owner/requester/MFA/worker heartbeat/run-age/organization gates;
- service-role backend-only run claims;
- no dispatch/restart without explicit user authorization;
- no completion claim from a periodic tick, registry row, queue count or plan.

## Persisted learning and completion

The live expertise health now reports **15 enabled authority sources** and **3 verified learning events**, with CURRENT freshness and a 24-hour refresh interval. The 16-case regression suite is registered; its cases are defined but have not been executed against the actual runtime. Behavioral execution and independent QA remain **NOT RUN**. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

Current outcome: **SOURCE REFRESHED / EXECUTION BLOCKED**. Safe research, qualification and preview preparation may continue, but no run dispatch or executor restart is authorized by this training task.

## Primary sources

- Vinterro — [Project adapter](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/projects/vinterro-digital/AGENTS.md)
- Vinterro — [Agent Supervision Mesh](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_ONE_AGENT_SUPERVISION.md)
- Vinterro — [Agency Excellence Standard](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/AGENCY_EXCELLENCE_STANDARD.md)
- Vinterro — [Sales Intelligence Standard](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_SALES_INTELLIGENCE_AGENT.md)
- Vinterro — [Mail Agent Standard v2.7](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_MAIL_AGENT.md)
- Vinterro — [Outreach Schedule v2.1](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_OUTREACH_SCHEDULE.md)
- Vinterro — [Contact Recovery Research Standard](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_CONTACT_RECOVERY_RESEARCH.md)
- Vinterro — [Outreach Orchestrator Skill](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/.agents/skills/vinterro-digital-outreach-orchestrator/SKILL.md)
- Vinterro — [Outreach Orchestrator Regression Suite](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/evals/VINTERRO_DIGITAL_OUTREACH_ORCHESTRATOR_REGRESSION.md)
