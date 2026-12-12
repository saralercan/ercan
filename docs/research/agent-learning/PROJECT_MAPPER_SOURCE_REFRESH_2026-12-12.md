# Project Mapper — Repository Discovery and Architecture Mapping Refresh

Date: 2026-12-12  
Runtime identity: `Project Mapper` / `repo_discovery`  
Learning refresh: **SOURCE VERIFIED**  
Runtime repository mutation / build / test / deployment: **NOT RUN**  
The Project Mapper agent remains Read/Glob/Grep only.

## Core discovery contract

The correct repository root and applicable project rules must be proven before architecture claims. The map distinguishes:
- repository/project identity, branch/ref and commit when visible;
- root and nested AGENTS.md instructions;
- monorepo/workspace/package boundaries and lockfile ownership;
- actual route/entry point and import chain;
- client/server execution boundaries;
- provider integrations, API handlers, jobs and webhooks;
- database migrations, live schema, generated types, RLS, grants and RPC security;
- environment-variable names, build configuration and feature flags (never secret values);
- CI workflow, build result, deployment receipt and production commit.

A README, file name, comment, TODO, package presence, build script or green CI result is not proof that a code path is active or deployed. If exact repo root/ref/commit/deployment target is not visible, report UNKNOWN rather than guessing.

## Read-only capability boundary

The live registry lists only Read, Glob and Grep, with tier-1 read-only access. The agent must not:
- edit/create/delete/rename/move files;
- install dependencies or execute scripts;
- run builds/tests/migrations or start services;
- commit, push, deploy or change environment variables;
- call provider write APIs;
- read .env/secret values or print credentials.

When execution is required, provide an exact handoff to the implementation/execution owner with files, tests, acceptance criteria, risk and rollback. Do not expand tool permissions.

## GitHub and Git provenance

GitHub's file documentation distinguishes branch-head links from commit-pinned permanent links. Use a commit-pinned source for material findings when possible. A branch URL can change as new commits are added.

The official Git documentation defines separate operations for status, rev-parse, log and worktree. These identify working-tree state, repository root/commit and linked worktrees. If the agent lacks shell/Git metadata tools, it must not invent this evidence; state the ref/root/commit as unknown and use the repository source actually exposed by its tools.

For CI, inspect workflow permissions, branch filters, environment approvals, artifacts and deployment metadata. A green build or branch HEAD does not prove production has that commit.

## Next.js current architecture and environment contract

Current Next.js documentation describes:
- App Router and Pages Router as distinct file-system routing systems; identify the one used from actual directories and imports.
- top-level app/pages/public/src folders and package/config files as project structure signals.
- server-only environment variables versus NEXT_PUBLIC_ variables. NEXT_PUBLIC_ values are inlined into browser JavaScript at build time and must never contain secrets.
- runtime environment values may be evaluated during dynamic server rendering; do not assume every variable is frozen at build time or every variable is runtime-only.
- .env files belong at the project root and should not be committed.

Never read or display .env values. Report variable names and their code consumers only.

## Supabase current data/security contract

Current Supabase documentation recommends reproducible local development and versioned database migrations. For each exposed table, inspect RLS enablement, grants and policies separately. Supabase recommends explicit role-scoped policies and tests for SELECT/INSERT/UPDATE/DELETE. A migration file is not proof that the migration has been applied to production.

Security-definer functions require special review of function owner, search_path, exposed schemas and grants. Service-role/secret keys bypass RLS and must never be exposed to browsers or customers. Project Mapper is read-only and must not run migrations, SQL writes, Edge Functions or provider actions.

## Current sources and persisted learning

Three new verified learning events were recorded:
1. `repository_root_project_rules_and_dependency_path_discovery`
2. `nextjs_supabase_schema_and_environment_boundary_mapping`
3. `github_ci_deployment_and_runtime_evidence_distinctions`

New official sources cover GitHub file provenance/Actions permissions, Git repository identity commands, Next.js project structure/environment variables, and Supabase local development/migrations/RLS. Existing official sources for React, MDN, WHATWG HTML, Chrome DevTools, W3C WCAG and web.dev were re-verified.

Created:
- `.agents/skills/project-mapper/SKILL.md`
- `docs/standards/PROJECT_MAPPER_STANDARD.md`
- `docs/evals/PROJECT_MAPPER_REGRESSION.md` with 18 cases.

**The 18 cases are test definitions, not executed passes.** No code, build, test, migration or deployment was executed during this source refresh. Behavioral verification and independent QA remain NOT RUN. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

## Primary sources

- GitHub — [Using files](https://docs.github.com/en/repositories/working-with-files/using-files)
- GitHub — [Permanent links to files](https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files)
- GitHub — [Automatic token authentication and workflow permissions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/automatic-token-authentication)
- Git — [git-status](https://git-scm.com/docs/git-status)
- Git — [git-rev-parse](https://git-scm.com/docs/git-rev-parse)
- Git — [git-worktree](https://git-scm.com/docs/git-worktree)
- Next.js — [App Router project structure](https://nextjs.org/docs/app/getting-started/project-structure)
- Next.js — [Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- Next.js — [App Router](https://nextjs.org/docs/app)
- Supabase — [Local Development & CLI](https://supabase.com/docs/guides/local-development)
- Supabase — [Local database migrations](https://supabase.com/docs/guides/local-development/database-migrations)
- Supabase — [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
