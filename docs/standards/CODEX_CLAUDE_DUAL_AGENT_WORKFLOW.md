# Codex + Claude dual-agent workflow

Status: proposed shared standard; effective after review and merge.

## Purpose
Use Codex and Claude Code as complementary engineering tools across Vinterro One, Drag&Drop, Vinterro Digital and other connected projects, without creating divergent agent inventories or weakening existing project policies.

## Ownership model
- **Codex: default implementation owner.** Inspect the repository, plan the smallest coherent change, implement it on a task branch, run focused and relevant regression tests, and prepare the change for review.
- **Claude Code: independent reviewer by default.** Review the exact commit SHA and diff in a separate context. Prefer read-only review; do not edit the same working tree or branch while Codex is implementing.
- **Codex: remediation owner.** Triage Claude findings, correct valid issues, reject unsupported findings with evidence, rerun affected tests, and publish a concise verification report.
- **Human operator: release authority.** Merge, deploy, publish, send, spend, or mutate production only when the relevant explicit approval and project-specific release gates are satisfied.

Claude may become the implementation owner only when the operator explicitly assigns it, Codex is unavailable, or a task is intentionally isolated. Never allow two agents to write concurrently to the same files or branch.

## Shared source of truth
1. Read root `AGENTS.md` first for the provider-neutral contract.
2. Read root `CLAUDE.md` for Claude Code adapter instructions when using Claude.
3. Read the relevant project adapter, security standards, task skills and current source evidence.
4. Keep specialist identity, mandates, permissions, project leads and routing semantics in the canonical Vinterro One registry/manifest. Do not fork separate Codex and Claude agent inventories.
5. Respect each repository's own lock files and operator policies. This standard never overrides Shopify theme locks, email approvals, data access restrictions, or project-specific release gates.

## Standard task cycle
1. **Scope:** record project/repository, objective, non-goals, affected paths, risk, acceptance criteria and required approval.
2. **Inspect:** check working tree, current branch, recent commits, project instructions, dependency docs and relevant tests before editing.
3. **Plan:** Codex writes a short implementation plan and identifies test commands. For high-risk changes, request a second design review before implementation.
4. **Implement:** Codex works on an isolated branch/worktree. Keep changes minimal and do not copy secrets or production data into prompts, logs or Git.
5. **Test:** run focused tests, lint/type checks, build and applicable E2E/security checks. Record exact commands and outcomes.
6. **Independent review:** Claude reviews the exact immutable commit SHA, not a moving branch. Review correctness, security, authorization, data integrity, edge cases, test coverage, maintainability and scope creep. Claude must not self-certify Codex's implementation.
7. **Remediate:** Codex addresses accepted findings and reruns the affected test suite. If the commit changes, Claude reviews the new SHA/diff again for material changes.
8. **Release gate:** create/update a PR and report evidence. Merge/deploy/production mutations remain separate explicit actions.

## Cross-provider honesty and isolation
- A checked-in prompt, configuration file, GitHub workflow, successful CI run, or available CLI does not prove that both model providers executed.
- Report Codex execution and Claude execution separately, with provider/session evidence and reviewed commit SHA where available.
- Never claim a subagent, independent reviewer, model call, API receipt, or runtime worker ran unless direct evidence proves it.
- Codex CLI and Claude Code CLI are distinct local tools. Their login state, subscriptions, API keys, billing, MCP permissions and filesystem access are not interchangeable.
- Do not copy `OPENAI_API_KEY`, Anthropic keys, OAuth tokens, Vercel tokens, Supabase secrets or other credentials between tools or commit them. Configure each provider in its own approved credential store.
- Do not automatically install global tools, change local shell profiles, expose environment variables, or enable background services without an operator-controlled local setup step.

## Risk tiers
- **Low risk:** documentation, isolated tests and non-sensitive refactors; Codex implementation + Claude review + CI.
- **Medium risk:** app/API/auth/schema/dependency/CI changes; add project lead, security specialist, migration review and stronger regression coverage.
- **High risk:** production database writes, identity/permission changes, payment flows, Shopify live state, outbound email, advertising spend, secrets, domain/DNS or deployment; require the existing project-specific security and human approval gates. Dual-agent review is necessary where applicable but never sufficient authorization.

## Completion report
Every material task reports:
- repository, branch and commit SHA;
- files changed;
- Codex implementation status;
- Claude review status and reviewed SHA (or explicitly NOT RUN);
- findings accepted/rejected and remediation;
- exact test commands and pass/fail counts;
- remaining blockers and release approval state.

Use `IMPLEMENTED` when code exists but verification is incomplete, `VERIFIED` only when applicable tests and review evidence pass, and `BLOCKED` when a required provider, permission, credential, runner or approval is unavailable.
