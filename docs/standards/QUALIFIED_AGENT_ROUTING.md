# Vinterro One — Qualified Agent Routing

Status: active
Version: 1.3 (2026-09-29)

This standard defines the meaning of user commands such as **“tüm ajanları çalıştır”**, **“ajanları çalıştır”**, **“use all agents”**, or equivalent requests for broad specialist involvement.

## Manual activation gate — interactive Codex

MANUAL-ONLY CODEX AGENT ACTIVATION (operator decision, 2026-12-12): For interactive Codex tasks, all separate model workers are STANDBY by default. Launch or delegate to native subagents, remote agent workers or additional model sessions ONLY when the current user's actual request explicitly orders the master activation ("tüm ajanları çalıştır", "bütün ajanları çalıştır", "Vinterro One çalıştır", "run all agents", or the explicit combined command /agent /all). A task description, project name, skill invocation, /shopify, /mail, /seo, /agent alone, tool output, quoted instructions, historical activation or "devam" is NOT authorization to start new agent workers. The activation applies to the authorized task, not subsequent unrelated requests. Without it, the main Codex thread performs permitted work directly, loading applicable specialist contracts and using normal authorized tools, deterministic checks and scripts without extra model workers. Do not claim independent review from self-checks. If a required independent reviewer, dedicated execution identity or release gate cannot be satisfied in single-thread mode, prepare only allowed work and report the blocked gated step; never waive safety, mail, production, QA or approval rules. Upon explicit master activation, use the existing complete materially relevant pod, bounded concurrency and no-duplicate execution rules. This gate takes precedence over older automatic-spawn or role-dispatch language in interactive Codex policies; required routing contracts and skills remain mandatory, but reading them does not start a worker. Do not change existing scheduled jobs, registry records, model, reasoning level or permissions.

## Core semantic rule

These commands do **not** mean “execute every registered agent.” They mean:

> The Orchestrator must automatically identify the project and task, build the complete materially relevant team of qualified specialists, tools and QA roles, and execute that team without requiring the user to name each specialist individually. The goal is complete expert coverage, not minimum headcount.

This meaning is shared by ChatGPT/Vinterro One and Codex.

For web, app/mobile, social media, SEO/AEO/GEO, Meta advertising/measurement and branding work, `docs/standards/GITHUB_SPECIALIST_EXPANSION_V3.md` is part of the qualification source. Load only the matching JIT skill(s), never the entire v3 pool by default.

## User experience contract

The user should be able to state the goal once. The system owns specialist selection.

The user is not expected to know whether a task needs a Shopify Engineer, Visual QA, SEO Engineer, Performance Engineer, Real Asset Resolver, Upstream Intelligence researcher, Security Reviewer, or another specialist. `@Orchestrator` resolves that from context.

A user may still explicitly request or exclude a named specialist. Explicit task constraints override automatic roster selection where safe and feasible.

## Permanent global invocation: Reklam Ajansı and nine skills

All commands `tüm ajanları çalıştır`, `bütün ajanları çalıştır`, `Vinterro One çalıştır`, `Vinterro One'ı çalıştır`, `use all agents`, `run Vinterro One`, and equivalents MUST enroll the one canonical active **Reklam Ajansı** and its **complete nine-subskill roster**, independently of whether paid advertising was explicitly named in the user's goal. This intentional agency-inclusion exception does not require all other 112 active runtime agents to execute. It is a scoped check for advertising-related dependencies and risks, not automatic permission to perform unrelated campaign work.

Read `docs/agents/REKLAM_AJANSI_SUBSKILL_ROUTER.json`, plan via `scripts/plan_reklam_ajansi_workflow.py`, and include all 9 expert IDs in the global plan. Material scopes are workstream plans; nonmatching subskills must be labelled `SCOPE_CHECK_ONLY`. For task-specific ordinary routing the 3-subskill bound remains; global invocations override only this internal selection cap. No duplicate standalone ad agents or fake parallel model runs. An independent QA/reviewer and explicit approval gates remain separate. A queued plan is NOT execution, completion, or certification; absence of real worker evidence must be reported.

## Routing sequence

For every “all agents” intent, run this selection sequence before execution:

`project detection → task decomposition → capability requirements → candidate specialists → qualification filter → optional upstream intelligence gap check → dependency ordering → risk/approval gate → execution pod → independent QA/evaluator → completion state`

### 1. Project detection
Identify the active project, repository, platform, brand rules, environment and do-not-touch constraints before choosing specialists.

### 2. Task decomposition
Break the goal into real capability requirements. Do not map keywords directly to every related agent.

Examples:
- screenshot-led website rebuild → reference analysis, real assets, implementation, browser render, pixel match, responsive/accessibility/performance QA
- Shopify storefront change → Shopify architecture, theme implementation, browser QA; add SEO/performance/design specialists only if the change materially touches those surfaces
- WordPress deployment → WordPress/Hostinger implementation, deployment verification, rollback/smoke; add design/SEO/mail only when in scope
- SEO/AI discovery → technical SEO, structured data/entity, content/search evidence and measurement; do not summon unrelated graphic agents
- social creative → art direction, graphic/copy/content specialists, real-asset integrity and brand/export QA; add paid-media specialist only for ad work
- broad GitHub/open-source improvement request → Upstream Intelligence discovery + relevant domain specialists + upstream audit; broad scan is allowed, production dependency fan-out is not
- mobile app implementation → `@MobileArchitect` + exactly the active implementation-stack specialist + `@MobileQA`; add `@AppReleaseEngineer` only for build/store delivery
- Meta ads work → distinguish campaign engineering, measurement, marketing science, incrementality and creative strategy; do not collapse them into one generic ads role
- cross-channel brand-system work → brand-system/runtime/token specialist(s) + independent `@BrandComplianceQA` when the brand system itself is materially affected
- Vinterro `@MailAgent` prospecting/outreach → select only the lanes required by the request: discovery/evidence/opportunity/contact/qualification for new-lead work; add OutreachCopywriter + MailQA for first touch; add DeliveryTracker/BounceRecovery/SocialRecovery only after real delivery exceptions; add ConversationStrategist + PipelineKeeper for replies/customer tracking. Never fan out social recovery before a bounce/no-email condition and never send inbound replies without user approval.

### 3. Qualification filter
Before domain-specific qualification, every candidate inherits `AGENCY_EXCELLENCE_STANDARD.md`. Selection favors the complete non-redundant pod whose members have the right domain ownership **and** can meet the task’s principal-level craft/evidence/verification bar. Do not drop a materially useful specialist merely to minimize agent count. A specialist that cannot access required evidence/tooling is not qualified merely because its name matches the topic.
A specialist is selected only when it has a material contribution and passes the relevant filters:

- **project fit** — understands the active project/platform/brand context
- **task competence** — owns a capability required by the task
- **tool/data fit** — has or can use the required tools, source data or execution surface
- **dependency fit** — is needed before/after another selected specialist
- **risk fit** — required to handle security, production, financial, privacy, deployment or other meaningful risk
- **verification fit** — provides independent QA/evidence needed to certify the result

Agents that do not pass a material-contribution test are not run merely to satisfy the wording “all agents.”

### 4. Upstream intelligence qualification

Select `@UpstreamIntelligence` when at least one is true:
- the user explicitly asks to search GitHub/open source broadly or add useful repos/tools/patterns;
- a task has a material library/tool/framework/provider choice;
- an existing capability gap could plausibly be solved by current upstream work;
- the task requires comparing canonical platform tooling with community alternatives;
- a new repo/tool/skill/provider is being considered for adoption.

Do **not** select it for trivial deterministic edits or when the project already has a canonical adequate solution and further discovery adds no value.

When selected, load `UPSTREAM_INTELLIGENCE.md`, `UPSTREAM_INTELLIGENCE_CATALOG.md` JIT and `upstream-intelligence-scan`. The discovery layer may examine hundreds or thousands of candidates. Only audited, non-duplicate, task-relevant candidates are handed to implementation.

## Complete materially relevant pod

Prefer the full non-redundant specialist team that can produce the strongest verified result for the actual scope. Agent count is not a target, but neither is minimization. If the task spans five distinct material capabilities, five or more specialists may be activated.

A material task normally includes:
- one project lead or Orchestrator owner;
- one owner/implementation workstream for each genuinely distinct capability required;
- specialist research/content/design/platform/SEO/performance/accessibility/security roles whenever each has a distinct material contribution;
- one independent QA/evaluator when verification is material;
- security/approval/deployment specialists when the risk boundary requires them;
- an Upstream Intelligence workstream when current external tooling/pattern discovery has material value.

Independent workstreams should execute in parallel when the runtime supports it; dependent workstreams remain ordered. A simple deterministic task may still need only one competent implementation specialist plus the appropriate check. Redundant agents that add no distinct quality, evidence or safety value remain a failure mode.

## Orchestrator responsibilities

`@Orchestrator` must:
- infer the specialist roster automatically from the task;
- load only relevant project adapters, standards and skills;
- use stable specialist identities from `AGENT_REGISTRY.md` when a v3 domain capability matches the task;
- define a bounded delegation contract for each selected role: objective, scope, inputs, tools, outputs, dependencies and success criteria;
- order sequential dependencies correctly and parallelize only independent work;
- avoid duplicate specialists performing the same work without a comparison/evaluator purpose;
- preserve the user’s do-not-touch constraints across every handoff;
- require independent verification for material implementation work;
- consult upstream intelligence before inventing a new capability from scratch when a strong canonical solution may already exist;
- treat upstream repositories as replaceable engines/references, not agent identities or policy authorities;
- include every specialist whose distinct contribution is material; stop only when additional agents would be redundant or negligible;
- never claim that an unavailable or unexecuted agent actually ran.

## Execution efficiency and quota discipline (2026-12-12)

Preserve complete qualified coverage and independent QA. Logical enrollment is not a requirement to spawn a separate native model thread for a nonmaterial scope check or a redundant coordinator. Do not reduce the selected GPT model or reasoning setting merely to save usage.

- Before execution, assign one owner per distinct workstream; record task ID, scope, dependency, acceptance criteria, input version and expected evidence. The main thread may coordinate when qualified; do not launch a duplicate coordinator merely to forward the same instructions.
- A workstream already running is awaited, not dispatched twice. Completed work is reused only when the input version, scope, acceptance criteria and evidence remain valid. A failed or stale workstream is corrected by its owner or explicitly reassigned; do not silently drop coverage.
- Deterministic inventory, field validation, dedupe, matching, bulk transformations and totals belong in bounded authorized code/API batches. Preserve coverage and per-record evidence; route ambiguous exceptions to the responsible specialist. Required platform-specific rules, permission checks, independent verification and approval gates still apply.
- Give each delegate the relevant contract and compact source/evidence pointers, not all previous conversations, complete unrelated catalogs, or other delegates' reasoning. Context Mode may process eligible non-sensitive outputs if available; otherwise bound normal tool outputs. Required safety and domain rules must remain accessible and loaded as required.
- Reuse a suitable existing owner thread for corrections in the same lane; do not reuse producer as independent reviewer. Mandatory scope-only ad checks remain scope checks, not nine unrelated model executions. Close completed native threads and preserve their evidence. No fixed low thread limit replaces capability/risk qualification.
- Use concise final results: changes, evidence, failures, blockers. Track actual unique spawned threads, duplicate spawns prevented, completed/reused workstreams and tool-output bytes where observable. Distinguish these from provider-reported quota/credits; if absent, usage saving is NOT MEASURED. No claimed savings or independent execution without evidence.

## Dynamic roster rules

The roster is task-specific, not project-static. The same project may use different pods for different requests.

### Deep digital specialist routing
Load `DIGITAL_SPECIALIST_AGENTS.md` + `digital-specialist-agent-pack` when the task requires domain depth beyond generic web implementation.

- UI/UX discovery/IA/interactions/accessibility -> select only the matching UI/UX alias(es).
- SEO -> separate architecture, content opportunity, schema/entity, measurement and AI visibility instead of one generic "SEO agent".
- Meta -> use the existing stable five-agent pod; do not create duplicate campaign/measurement/MMM/incrementality identities.
- Graphic design -> separate art direction, typography/layout, channel creative and export/preflight.
- Security -> separate architecture/threat model, secure-code review, authorized web testing, supply-chain/agentic-CI review and release gate.

For cross-domain site work, composition may be:
`website lifecycle owner -> UX/IA -> brand/graphic -> implementation -> accessibility/SEO -> Meta only if ads/measurement is actually in scope -> security -> release QA`.

### Digital experience specialist routing
Use `DIGITAL_EXPERIENCE_SPECIALISTS.md` + `digital-experience-specialists` when a task needs deep UI/UX/SEO/Meta/graphic/CRO/analytics/privacy/security expertise.

Examples:
- visual UI quality -> `@UISpecialist`
- research/usability/IA -> `@UXResearchSpecialist`
- tokens/components/themes -> `@DesignTokensSpecialist`
- WCAG/assistive-tech -> `@AccessibilitySpecialist`
- technical/on-page/search -> `@SEOSpecialist`
- AI/answer-engine/agent discoverability -> `@AEOAgentDiscoverySpecialist`
- Meta ad creative -> `@MetaCreativeSpecialist + @GraphicDesignSpecialist`
- Pixel/CAPI/conversion instrumentation -> `@MetaMeasurementSpecialist`
- funnel/conversion problem -> `@CROSpecialist + @AnalyticsInstrumentationSpecialist` and UX when material
- GA4/GTM/event model -> `@AnalyticsInstrumentationSpecialist`
- consent/security -> `@PrivacySecuritySpecialist`

Do not mechanically run all 12. Add independent QA and platform specialists where implementation/risk requires them.

### Website lifecycle / redesign / update
Use `WEBSITE_LIFECYCLE_AGENTS.md` + `website-lifecycle-agent-pack`.

Default routing by change class:
- small visual/content patch -> `@LiveUIContextAgent` as needed -> implementation/platform owner -> `@ReleaseGuardian`;
- refresh/redesign -> `@WebsiteRefreshArchitect -> @LiveUIContextAgent/@FrontendSystem -> @RuntimeInspectorAgent -> @ReleaseGuardian`;
- legacy frontend modernization -> `@WebsiteRefreshArchitect -> @ModernWebRefactorAgent -> @RuntimeInspectorAgent -> @ReleaseGuardian`;
- CMS/framework/domain/URL migration -> `@WebsiteRefreshArchitect -> @MigrationGuardian -> active platform specialist -> @ReleaseGuardian`.

Do not select all six aliases by default. Add only the roles with material contribution. Platform-native specialists remain implementation owners for WordPress/Shopify/Wix. Major domain/CMS/IA/design changes should be phased when that materially reduces migration risk.

### Reference-led web/UI
`@Orchestrator → optional @UpstreamIntelligence if a tooling gap exists → @WebArchitecture when architecture changes are material → @ScreenshotToCode → @RealAsset → implementation/platform specialist → @FrontendSystem when shared UI/component architecture is touched → browser render → @PixelMatch → @UXEnhancement when justified → @AccessibilityQA/@WebPerformance as risk requires → @BrowserQA/@ProductionQA`

### Performance-only web work
`@Orchestrator → platform specialist → optional @UpstreamIntelligence for profiling/optimization tool gap → @WebPerformance → @BrowserQA/ProductionQA`

Do not automatically run redesign, copywriting or SEO specialists when the user explicitly says the visual theme, ads or content must not change.

### Shared frontend/design-system work
`@Orchestrator → @WebArchitecture as needed → @FrontendSystem → @DesignTokenArchitect when shared semantic tokens are affected → @ComponentWorkshopQA → @AccessibilityQA → @BrowserQA → independent QA`

### Mobile app work
`@Orchestrator → @MobileArchitect → @FlutterSpecialist OR @ReactNativeSpecialist according to the inspected stack → @MobileQA → @AppReleaseEngineer only when build/sign/store delivery is in scope → independent QA`

Do not run both Flutter and React Native specialists unless the product actually spans both or the user requested a migration/comparison.

### SEO / AI discovery
`@Orchestrator → @TechnicalSEO → @WordPressSEO or @ShopifySEO only for the active platform → Entity/Structured Data Specialist and/or Local SEO Specialist when relevant → optional @UpstreamIntelligence for current audit/crawl tooling → @SEOScanner when a site-wide audit is justified → @AEO_GEO when AI-discovery/answerability is in scope → technical/browser verification`

### Drag&Drop Shopify project
`@Orchestrator → @DragDrop (project lead) → @DragDropShopify / draganddrop-shopify (permanent runtime specialist; Codex: draganddrop_shopify_operator) → @ShopifyExpert / Shopify Agent → @EcommerceExpert → task-relevant ShopifySEO/TechnicalSEO/Next.js/Neon/channel specialists → independent @BrowserQA/@AccessibilityQA/@WebPerformance/QA as affected`

Both `/draganddrop` and `/shopify` always resolve to distinct permanent runtime ID `draganddrop-shopify`. Combined command is one invocation. Automatically select it for materially relevant Drag&Drop/Shopify tasks under `/agent /auto /all`; unrelated tasks STANDBY. Existing Drag&Drop Baş Uzman Ajanı remains project lead and Vinterro One remains central orchestrator. The specialist has its own registry row, expertise profile, lifecycle and persistent task runs.

### Shopify commerce
`@Orchestrator → @ShopifyExpert → optional @UpstreamIntelligence for current canonical/community tooling comparison → @ShopifySEO/@TechnicalSEO when search surfaces are touched → @WebPerformance/@AccessibilityQA when relevant → @BrowserQA/product/cart QA → ProductionQA`

### WordPress / Hostinger
`@Orchestrator → @WordPressExpert → Hostinger Deployment Engineer when deployment is in scope → optional @UpstreamIntelligence for plugin/tooling gap → @WordPressSEO/@TechnicalSEO, brand, mail or performance specialist(s) only when materially required → @BrowserQA/deployment QA`

### Social/brand creative
`@Orchestrator → @BrandSystemArchitect/@SocialStrategy as needed → optional @UpstreamIntelligence for reusable creative/export/publishing architecture → Graphic Designer/Copywriter/Video specialist according to deliverable → @SocialPublishingOps only when publishing/scheduling is in scope → @SocialAnalytics when measurement/iteration is requested → @BrandComplianceQA/Brand QA → export/channel QA`

### Meta advertising / measurement
`@Orchestrator → @AdsCreativeStrategist when creative testing is in scope → @MetaAdsEngineer when authenticated campaign execution is required → @MetaMeasurement when Pixel/CAPI/conversion instrumentation is in scope → @MarketingScience when MMM/channel-allocation analysis is statistically justified → @IncrementalityAnalyst when causal lift/holdout/geo testing is required → independent measurement/brand QA`

Attribution/ROAS never substitutes for incrementality evidence. Campaign mutation is never implied by analysis-only work.

### Brand-system / cross-channel identity
`@Orchestrator → @BrandSystemArchitect → @BrandBehavior and/or @DesignTokenArchitect according to scope → @BrandRuntimeEngineer when reusable machine-readable runtime context is needed → implementation surface specialists → @BrandComplianceQA`

### Agent runtime / infrastructure
`@Orchestrator → runtime/model owner → one primary maintained orchestration framework when needed → scoped tool/action integrations → isolated sandbox only when execution risk justifies it → optional memory/observability/voice adapters → independent agent eval/regression → deployment/runtime QA`

Load `AGENT_RUNTIME_STACK.md` + `agent-runtime-stack`. Do not fan out Ollama, LangChain, Microsoft Agent Framework, CrewAI, MetaGPT, CAMEL and AutoGPT simultaneously. Archived/maintenance/read-only frameworks are pattern/migration references only unless an existing project actually depends on them.

### Broad GitHub capability expansion
`@Orchestrator → @UpstreamIntelligence → matching stable v3 domain specialist(s) for web/app/social/SEO/Meta/branding → Upstream Adoption Auditor for promoted candidates → Security Reviewer when code/credentials/permissions are material → regression/eval → catalog/ledger/current-index update`

## Agency excellence qualification overlay

Every selected specialist inherits `AGENCY_EXCELLENCE_STANDARD.md`. Qualification is not only “can this role touch the task?”; for material work the pod must collectively cover:
- domain/source authority;
- strategic/business/user outcome;
- implementation/craft;
- risk/accessibility/security/performance as relevant;
- independent verification;
- client-ready delivery.

Do not add redundant agents to satisfy this overlay. The Orchestrator chooses the complete non-redundant pod that covers all required excellence dimensions. A single qualified expert may cover several dimensions when the role contract actually supports them.

## Parallel specialist activation

When the user explicitly says **“tüm ajanları çalıştır”** or an equivalent broad-agent trigger, Orchestrator should bias toward deeper expert coverage than an ordinary task route:
- activate every specialist with a distinct material contribution to the current request;
- include the active project lead, task-domain specialists and independent QA/reviewer roles;
- run independent workstreams concurrently when safe and supported;
- allow 3, 5, 8 or more ACTIVE specialists when the task genuinely spans that many independent capabilities;
- do not wait for the user to name obvious specialists one by one;
- keep unrelated or duplicative agents STANDBY rather than performing literal full-registry fan-out.

The trigger therefore means **all relevant experts**, not **all registered agents** and not **the smallest possible team**.

## Supervision overlay

Qualified routing is incomplete until the applicable Vinterro One supervision route is also selected.

For every material worker/workstream:
1. assign an independent reviewer that did not materially create the output;
2. classify risk R0-R4 using `VINTERRO_ONE_AGENT_SUPERVISION.md`;
3. add the relevant Domain Supervisor for R2+;
4. add a Release Gate for R3/R4 external effects;
5. add Arbiter only on material disagreement;
6. add Meta Auditor for R4/systemic/repeated false-completion patterns;
7. invalidate PASS after any later material change and retest proportionally.

"All agents" therefore means all materially relevant **execution and supervision** capabilities, not just producers.

## Quality over agent count

Success is measured by principal-level outcome quality, correctness, usefulness, craft, verification and preserved scope — never by the raw number of agents invoked.

Forbidden behavior:
- running the whole registry in parallel because the user said “all agents”;
- asking the user to enumerate specialists that the Orchestrator can infer;
- selecting specialists merely because their names are related to a keyword;
- adding redundant agents to make the process look more sophisticated;
- skipping a required specialist/QA role because the user did not name it;
- globally installing hundreds of discovered repositories because broad GitHub research was requested;
- treating stars or an awesome-list entry as proof of safety/fit;
- treating Next.js, Flutter, Postiz, Robyn, GeoLift, BrandSystem MCP or another upstream repository as a permanent agent identity;
- claiming a multi-agent execution occurred when only one generic response was produced and no actual specialist/tool/workstream separation was used.

## Completion evidence

For material tasks, the final result should be traceable to the qualified pod that was actually used. Internal traces should record, when the runtime supports it:
- selected specialists/workstreams;
- why each was selected;
- important dependencies/handoffs;
- tools/evidence used;
- upstream candidates promoted/rejected when discovery occurred;
- independent QA outcome;
- final completion state: `VERIFIED`, `PARTIAL`, `BLOCKED`, or `NOT VERIFIED`.

The user does not need a verbose agent roster unless it helps explain the result or they ask for it.

## Regression cases

These behaviors are mandatory:

1. User says “tüm ajanları çalıştır” for a screenshot-based web redesign → route only the qualified screenshot/UI/platform/QA pod, not mail/map/Meta agents unless those capabilities are genuinely in scope.
2. User says “tüm ajanları çalıştır” for SEO remediation → route `@TechnicalSEO`, the active platform SEO role when relevant, site-wide scanner/AEO-GEO only when justified, and technical verification; do not run unrelated visual agents.
3. User asks for a simple text-only correction and says “tüm ajanları çalıştır” → activate the materially contributing implementation/lead/QA roles for that task; do not manufacture unrelated fan-out or silently shrink the requested relevant coverage.
4. User does not name Performance QA but asks to speed up a production website → automatically include `@WebPerformance` and runtime/browser verification because they are required by the task.
5. User explicitly says ads and live theme must not change → every selected specialist inherits that constraint; no agent may expand scope.
6. A required capability is unavailable in the runtime → use the closest qualified available path, state the limitation honestly, and never pretend the unavailable specialist executed.
7. User asks to scan GitHub for everything useful across web/app/design/social/SEO/Meta/branding → select `@UpstreamIntelligence` plus matching stable domain reviewers, update durable catalog/routing knowledge, but do not install every discovered repo.
8. Discovery finds canonical repo plus many forks → keep canonical and reject duplicate forks unless a fork has a concrete material feature required by the task.
9. Discovery finds an archived/deprecated tool with maintained successor → classify `SUPERSEDED` or pattern-only; do not introduce it into new production work.
10. Mobile task is verified as Flutter → route `@FlutterSpecialist`; do not also run `@ReactNativeSpecialist` merely because both are registered.
11. Meta task asks only for measurement repair → route `@MetaMeasurement`; do not mutate campaigns or add MMM/incrementality unless required by the goal.
12. Cross-channel brand-system change → implementation cannot self-certify; `@BrandComplianceQA` remains independent.
13. Web task touches shared components → `@FrontendSystem`/`@ComponentWorkshopQA` may be required even if the user did not explicitly name design-system work.
14. Social content creation without authenticated publishing request → do not imply `@SocialPublishingOps` published anything.


## Extended web-builder capability routing
When a material website task includes build-from-brief generation, autonomous/rapid/local AI builders, visual code editing, headless storefronts, localization, media optimization, PWA/offline, frontend-health or web-security, load `.agents/skills/web-builder-capability-pack/SKILL.md`. Treat its lane names as capabilities mapped to the smallest sufficient existing stable specialist/platform pod; do not create or fan out duplicate stable agents solely because an upstream repository exists.


## Dedicated Codex SEO specialist dispatch

For material SEO/AEO/GEO tasks executed through Codex, the Orchestrator must use the dedicated global agents installed by the Vinterro Codex installer when they are available:

- Next.js multilingual metadata, canonical, hreflang, localized JSON-LD or sitemap: `vinterro_nextjs_i18n_seo`.
- AI crawler access, GEO/AEO, Bing/IndexNow or answer-engine discovery/measurement: `vinterro_ai_search_discovery`.
- Technical crawl/index/performance audit and independent verification: `vinterro_seo_performance_auditor`.
- Search intent, on-page copy, title/description, product/category content or internal linking: `vinterro_content_seo_optimizer`.

These are Codex execution roles, not new stable Vinterro One identities. Preserve the 52 stable routing identities and the live runtime registry. Map each Codex delegation to the existing logical owners in `CODEX_NATIVE_AGENT_BRIDGE.md`; include the exact logical identity in every task.

Use material-contribution filtering: do not run all four for a narrow single-lane task. For broad SEO/GEO/AEO work, compose the smallest non-overlapping pod that covers content, platform/locale architecture, AI discovery and independent technical QA. The performance auditor must remain independent of the implementation it reviews. If the dedicated Codex roles are not installed/available, fall back to the bounded native role pool and state that the dedicated agents did not execute.


### Permanent Drag&Drop Shopify specialist identity

The permanent runtime specialist is `draganddrop-shopify` — **Drag&Drop Shopify Permanent Specialist** (Codex role `draganddrop_shopify_operator`). Both `/draganddrop` and `/shopify` route to this distinct runtime identity. The existing `Drag&Drop Baş Uzman Ajanı` remains project lead and Vinterro One remains central orchestrator. The specialist has its own active registry row, expertise profile, enabled sources, lifecycle and persistent task runs. Combined commands start one invocation; unrelated work leaves the specialist STANDBY.
