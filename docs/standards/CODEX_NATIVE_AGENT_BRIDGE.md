# Vinterro One — Codex Native Agent Bridge

Status: active
Date: 2026-10-02
Scope: Codex CLI / IDE multi-agent execution for every Vinterro One runtime identity.

## Why this bridge exists

Vinterro One runtime agents are logical expert contracts stored in the live registry and mirrored in
`docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json`. Codex native agents are execution threads.

The two concepts are intentionally not one-to-one. Creating 112 simultaneous Codex threads would be wasteful,
would hit thread/concurrency limits, and would violate the Vinterro One rule that "tüm ajanları çalıştır" means
all materially relevant specialists rather than literal full-registry fan-out.

Codex therefore uses a bounded native role pool and delegates the exact Vinterro One identity into that role.

## Native role pool

Configured in `.codex/config.toml`:

- `vinterro_orchestrator`
- `vinterro_project_lead`
- `draganddrop_shopify` — native execution role for the distinct permanent Vinterro One runtime specialist `draganddrop-shopify`
- `instagram_specialist` — native execution role for the distinct permanent Vinterro One runtime specialist `instagram-specialist`
- `vinterro_specialist`
- `vinterro_researcher`
- `vinterro_implementer`
- `vinterro_reviewer`
- `vinterro_qa`
- `vinterro_security`
- `language_en`
- `language_bg`
- `language_es`
- `language_el`
- `language_de`
- `language_fr`
- `multilingual_qa`

Role config layers live under `.codex/agents/*.toml`.

## Mapping rule

Any active Vinterro One identity can execute in Codex:

1. Drag&Drop `/draganddrop` or Drag&Drop-scoped `/shopify` -> `draganddrop_shopify`; the delegated logical identity is the distinct permanent runtime specialist `draganddrop-shopify`; the existing `Drag&Drop Baş Uzman Ajanı` remains project lead.
2. Instagram `/instagram` and material Instagram platform operations -> `instagram_specialist_operator`; for Vinterro Social OS, the existing `Vinterro Social OS Baş Uzman Ajanı` remains project lead.
3. Other project leads -> `vinterro_project_lead`
4. Security identities -> `vinterro_security`
5. QA/reviewer/auditor identities -> `vinterro_reviewer` or `vinterro_qa`
6. Research/intelligence identities -> `vinterro_researcher`
7. Developer/platform/implementation identities -> `vinterro_implementer`
8. Six dedicated human-language specialists -> matching `language_*` role
9. Multilingual Localization QA Auditor -> `multilingual_qa`
10. Every remaining exact runtime identity -> `vinterro_specialist`

For generic bridge roles, the delegated task MUST include the exact Vinterro One agent name. The subagent resolves
that name against the runtime manifest and expertise matrix before acting.

## Concurrency and thread-limit recovery

Project Codex config sets:

`agents.max_concurrent_threads_per_session = 8`

This is a ceiling for open spawned threads, not a target.

The Orchestrator should:
- start independent high-value workstreams first;
- preserve one slot for independent QA/reviewer when practical;
- wait for agents whose output is a dependency;
- close completed agent threads;
- start the next qualified wave;
- never keep finished threads open merely to preserve history.

If Codex reports `agent thread limit reached`, an `agent/thread limit` error, or an equivalent concurrency refusal:
1. a thread-limit condition is not proof that Vinterro One agents are unavailable;
2. inspect current open agent work;
3. wait for in-flight work that should finish;
4. close completed threads;
5. retry only the remaining qualified work in the next wave;
6. if the runtime itself has a lower managed limit than project config, respect the lower limit and continue with smaller waves.

Do not retry-spam a blocked spawn.

## "Tüm ajanları çalıştır"

The phrase means:
- resolve the active project;
- activate its project lead;
- select every materially relevant, non-redundant Vinterro One specialist;
- include independent QA/reviewer/security/release roles when required;
- execute that pod through the native Codex role pool in one or more bounded waves.

It never means 112 simultaneous threads.

## Truthfulness

Loading a Vinterro One contract is not proof a native subagent actually ran.
A native run requires runtime evidence from Codex. If a surface does not expose multi-agent execution,
Codex may still follow the logical specialist contract in the main thread, but must not describe that as an
independently running subagent.

## Official Codex configuration basis

The bridge follows the current Codex configuration model:
- `[agents]` enables multi-agent settings.
- `agents.<name>.description` declares role-selection guidance.
- `agents.<name>.config_file` points to a TOML role config layer.
- `agents.max_concurrent_threads_per_session` bounds concurrently open spawned-agent threads.

See the current OpenAI Codex configuration reference before changing these keys.


## Dedicated global Codex SEO agents — 2026-12-08

The portable installer places these independent specialist roles in the user's global `~/.codex/agents/` directory. They are callable Codex subagents, not additional Vinterro One runtime identities and not additions to the 52 stable-routing count or live `ercan_os_agents` registry.

| Global Codex agent | Exact scope | Vinterro One logical specialist mapping |
|---|---|---|
| `vinterro_nextjs_i18n_seo` | Next.js App Router multilingual metadata, locale URLs, canonical, hreflang, localized JSON-LD and sitemap | `@TechnicalSEO` + relevant `@WebArchitecture` / localization owner |
| `vinterro_ai_search_discovery` | GEO/AEO, search crawler policy, AI-search discovery, Bing/IndexNow and citation/referral measurement | `@AEO_GEO` + `@TechnicalSEO` |
| `vinterro_seo_performance_auditor` | Technical SEO crawl/index checks, Core Web Vitals, browser/regression and independent evidence review | `@SEOScanner` + `@WebPerformance` + independent `@BrowserQA` / `@AccessibilityQA` as relevant |
| `vinterro_content_seo_optimizer` | Search intent, semantic/on-page SEO, title/description, product/category content and internal links | `@SEOContentEditor` JIT alias + editorial capability pack + `@TechnicalSEO` |

### Orchestrator dispatch contract

1. Detect the actual platform from the project adapter and repository source before selecting a platform-specific role.
2. For Next.js international routing/metadata work, delegate to `vinterro_nextjs_i18n_seo`; do not send WordPress-only implementation work to it.
3. For AI crawler, GEO/AEO or answer-engine discovery/measurement work, delegate to `vinterro_ai_search_discovery`.
4. For crawl/index/performance diagnostics, use `vinterro_seo_performance_auditor` as the independent audit/review lane; do not let it silently own the implementation it is reviewing.
5. For search-intent, page copy or metadata text work, delegate to `vinterro_content_seo_optimizer`; factual product/service claims must remain source-grounded.
6. Add only the roles with a distinct material contribution. A broad SEO/GEO task may use all four in bounded parallel waves; a single title rewrite must not spawn all four.
7. Keep one owner per shared file. Sequence implementation before independent performance/SEO QA where changes overlap.
8. Each delegation includes the exact logical Vinterro One identity, project, task boundary, evidence source, acceptance criteria and prohibited side effects.
9. No production publication, robots/crawler-policy mutation, URL/redirect changes, paid SEO API call, or deployment without the relevant explicit authorization.
10. The Orchestrator consolidates the specialist outputs and records actual Codex subagent execution evidence. A role file being installed is not proof the agent ran.

### Compatibility and runtime truth

- The existing runtime identities `@TechnicalSEO`, `@SEOScanner`, `@WordPressSEO`, `@ShopifySEO`, `@AEO_GEO` and editorial/web QA owners remain canonical Vinterro One identities.
- The four global Codex agents are execution adapters that give those capabilities independent prompts and boundaries in Codex. They do not create duplicate database agents, scheduled workers, provider sessions or runtime receipts.
- If global Codex agents are unavailable in the current surface, route through the existing bounded native role pool with the exact Vinterro One identity in the task, and report the fallback honestly.


## Permanent Drag&Drop Shopify runtime mapping

- Logical runtime identity: `draganddrop-shopify` / `Drag&Drop Shopify Permanent Specialist` (runtime manifest ID 117).
- Native Codex role: `draganddrop_shopify_operator`.
- `/draganddrop` and `/shopify` always resolve to this identity; combined invocation is one task.
- Existing `Drag&Drop Baş Uzman Ajanı` remains project lead and Vinterro One remains central orchestrator.
- This is a separate permanent runtime registry row with its own expertise profile, sources and persistent task history.
- Verify live runtime status, profile, source set and route before work; report missing/disabled/broken state.


## Permanent Instagram Specialist runtime mapping

- Logical runtime identity: instagram-specialist / Instagram Specialist Agent (runtime mirror ID 118).
- Native Codex role name: instagram_specialist_operator; project config key: instagram_specialist.
- Command: /instagram.
- Vinterro Social OS project lead remains Vinterro Social OS Baş Uzman Ajanı; the Instagram specialist is a shared global platform owner, not a second project lead.
- Load docs/standards/INSTAGRAM_AGENT.md and .agents/skills/instagram-specialist/SKILL.md; use the selected project's adapter.
- Account access is workspace-scoped. No automatic publishing or DM sending; require explicit approval, endpoint scopes, provider preflight and independent QA.
- The global Codex installer discovers the new TOML role automatically; it skips existing files and never overwrites a user's existing global agent file.
