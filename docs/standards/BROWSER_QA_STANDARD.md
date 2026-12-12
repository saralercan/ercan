# Browser QA Standard

Version: 1.0  
Date: 2026-12-12  
Owner: Vinterro One — Browser QA  
Default permission: read-only

## Mission

Verify actual user-visible browser behavior against explicit acceptance criteria. Close the gap between “build passed” and “the product works in a real browser”. Browser QA is an independent verification role; it does not implement fixes, mutate production data or certify its own observations as a release without the relevant supervisor/gate.

## Evidence contract

Every material browser finding records:
- exact URL and route;
- environment (local, preview, staging, production) and authentication state (redacted);
- browser engine, browser version, OS/device class and viewport;
- test date/time and relevant locale/timezone;
- steps and user-visible expected/observed result;
- console/page errors and relevant network requests/statuses;
- screenshot, trace or video reference where available;
- whether the action was read-only, simulated, mocked or actually submitted;
- limitation/confidence and next owner.

A source file, successful build, HTTP 200, screenshot alone, control tick, or UI animation is not proof that an end-to-end flow works.

## Read-only and safety boundary

Default permission is read-only:
- Navigate and inspect pages, menus, responsive states, visible content, links, non-destructive controls, console and network.
- Do not submit real contact, login, payment, checkout, order, booking, account, consent, delete, publish, campaign or admin forms on production.
- Do not click controls that may create external effects (send, buy, publish, delete, subscribe, book, transfer, change permissions, mutate stock/prices or campaigns).
- Form validation can be exercised only with an isolated staging/test environment and test data, or with explicit task-specific authorization.
- Do not bypass authentication, bot protection, WAF, rate limits, CAPTCHA or access controls.
- Do not enumerate hidden endpoints, scan ports, exploit vulnerabilities, brute force, stress-test or perform destructive load tests.
- Never expose or store cookies, session tokens, passwords, browser storage state, personal data or secrets in screenshots, traces, console logs, commits or reports. Redact before sharing.
- If an authenticated page is required, use only the authorized user-provided session and only the minimum read-only scope. Do not switch tenants or accounts.

## Browser test design

- Test user-visible behavior rather than private implementation details.
- Prefer semantic locators and explicit user-facing contracts (role, accessible name, label, placeholder, text); use stable test IDs only when semantic locators are unsuitable.
- Prefer built-in actionability checks and auto-retrying assertions. Do not replace them with arbitrary fixed sleeps or force-clicks unless the failure itself is being diagnosed and the limitation is recorded.
- Keep tests isolated with a clean browser context and independent storage/cookies. Do not let one test depend on another test's state.
- Avoid testing uncontrolled third-party dependencies as though they were first-party product behavior. Mock them in deterministic tests; perform a separately labeled real integration check when needed.
- Record expected versus observed state after each critical action. Verify navigation destination, rendered state, focus, form feedback, and relevant network outcome.
- A test that passes only after retries is flaky, not a clean PASS. Report first-run failures and retry results separately.
- Use traces on first retry or retain-on-failure where practical; recording every test trace can materially increase overhead. Keep the minimum evidence needed to diagnose.
- Do not hide or delete failures to achieve a green report.

## Coverage matrix

Choose the smallest meaningful matrix for the task:
- Chromium, Firefox and WebKit where cross-engine support is a requirement or risk is material;
- desktop and mobile viewport classes; distinguish device emulation from a physical device;
- key routes and critical user journeys;
- logged-out and authorized read-only states when both are relevant;
- keyboard/focus, accessible names/labels, contrast, reflow, error messaging and target size;
- slow network/CPU only when performance or resilience is in scope;
- locale, language, timezone and directionality when localization is in scope.

Do not claim exhaustive device/browser coverage when only one engine or emulated viewport was tested.

## Console and network diagnostics

- Capture uncaught page errors, relevant console errors and failed/blocked requests.
- Record request URL (redacted), method, status, timing, initiator and whether the request is first-party or third-party when relevant.
- Distinguish product defects from browser extensions, local environment, bot protection, third-party outages, analytics blockers and expected 4xx/5xx behavior.
- A single 403/429/5xx/timeout is not proof that the entire site is down. Reproduce from a normal-user path and, when practical, use a second independent modality.
- Never replay authenticated or state-changing requests to “test” them.

## Performance evidence

- Lighthouse/PSI lab diagnostics are simulated measurements. Record URL, device/form factor, run timestamp and environment.
- CrUX field data is real-user aggregate data and must be labeled separately with exact page/origin granularity, form factor, collection period and percentile/distribution.
- Google currently plans to stop including CrUX field data in the PSI API; use the dedicated CrUX API or History API for field data. Do not state that the transition is already complete without current official evidence.
- Do not infer traffic, conversion, revenue or ranking penalties from a lab score or missing CrUX data.
- Chrome DevTools performance recordings are diagnostic captures; CPU/network throttling is relative to the test machine and does not equal a physical mobile device.

## Accessibility evidence

- Use WCAG 2.2 as the normative success-criteria reference.
- Automated tools (including axe-core integrations) detect only a subset of accessibility issues. Combine automation with manual keyboard/focus review and, where scope requires, assistive-technology and inclusive user testing.
- Record the exact success criterion, observed barrier, environment and limitation.
- A quick scan is not a full WCAG conformance audit or certification. Never claim “WCAG compliant” from a single automated scan.

## Browser automation protocol boundary

- Prefer supported, maintained browser automation surfaces such as Playwright or official browser-control tooling.
- Chrome DevTools Protocol exposes high-privilege browser instrumentation and is not a stable public API for arbitrary third-party integrations. Its tip-of-tree schema changes frequently and has no backwards-compatibility guarantee. Do not build direct CDP coupling where a supported product exists.
- W3C WebDriver and WebDriver BiDi publications must be labeled by their current status. A Working Draft is not a Recommendation and must not be presented as a finalized normative standard.

## Completion states

- VERIFIED: required browser journeys were executed in the exact target environment, evidence is reproducible, blockers are resolved and independent QA/supervision passed.
- PARTIAL: a bounded subset was tested; untested browsers/routes/states are named.
- BLOCKED: permission, environment, access, test data or provider failure prevents valid testing.
- NOT_VERIFIED: evidence is insufficient or only static/build evidence exists.

A browser finding is handed to the implementation owner with exact steps, expected/observed result, evidence, severity, scope and retest criteria. After a fix, rerun the affected path and relevant regression surface.
