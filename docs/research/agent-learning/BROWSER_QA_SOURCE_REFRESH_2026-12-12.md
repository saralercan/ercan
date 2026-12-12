# Browser QA — Current Browser Testing, Accessibility and Protocol Refresh

Date: 2026-12-12  
Runtime identity: `Browser QA` / `browser_verification`  
Learning refresh: **SOURCE VERIFIED**  
Runtime browser execution / independent QA: **NOT RUN**  
No production site, authenticated browser session or external user workflow was modified.

## Current Playwright testing practice

The current Playwright documentation supports the following operating contract:

- Test user-visible behavior rather than internal implementation details.
- Prefer semantic locators and explicit user-facing contracts. Locators provide actionability checks and retry behavior.
- Actions such as click/check wait for the element to be uniquely resolved, visible, stable, enabled, non-inert and able to receive events. Do not disable these checks with force unless diagnosing a specific issue and recording the limitation.
- Use auto-retrying async assertions for dynamic UI state. Avoid arbitrary fixed sleeps and non-retrying assertions for asynchronous content.
- Each test should run in an isolated BrowserContext with independent cookies, local/session storage and data. Browser contexts are isolated incognito-like sessions.
- Cross-browser projects can target Chromium, Firefox and WebKit. Playwright WebKit is not branded Safari; mobile emulation is not a physical device.
- Trace Viewer provides action timelines, DOM snapshots, screenshots and network evidence. On CI, the recommended default is trace on first retry; recording every test trace can be performance-heavy.
- A test that passes only after retry is flaky. Report the first failure and retry outcome separately.
- Avoid testing uncontrolled third-party dependencies as if they were first-party product behavior. Mock them in deterministic tests, then label any separate real integration check.

## Accessibility

Playwright's official accessibility-testing guide uses axe-core integration for common automated checks, but explicitly recommends combining automation with manual accessibility assessments and inclusive user testing. Automated checks do not find every accessibility issue.

W3C WCAG 2.2 remains the normative reference for success criteria. The W3C Understanding documents are informative explanations, not the normative standard. Browser QA must record exact criteria and observed barriers, and must not claim full WCAG conformance from one automated scan.

## Performance and runtime diagnostics

- Chrome DevTools Performance panel can record load/runtime traces, CPU/network throttling and the three Core Web Vitals (LCP, CLS, INP) in live metrics.
- Throttling is relative to the test machine; it does not reproduce a physical low-end device.
- Keep Lighthouse/PSI lab diagnostics separate from CrUX field data. The CrUX API/History API is the source for real-user aggregate field metrics; record exact page/origin granularity, form factor, period and percentile.
- Console warnings, failed network requests and third-party failures must be triaged. A single 403/429/5xx/timeout is not proof that the whole site is down.

## Browser automation protocol status

- Chrome DevTools Protocol (CDP) exposes high-privilege instrumentation for DOM, debugger and network. The official protocol viewer states CDP is not a public/supported API for arbitrary third-party products and offers no backwards-compatibility guarantee. Prefer supported products such as Playwright, Puppeteer, ChromeDriver or official Chrome DevTools for agents; do not build new direct CDP coupling casually.
- The current W3C WebDriver 2 document (26 November 2026) is a Working Draft.
- The current W3C WebDriver BiDi document (13 November 2026) is also a Working Draft.
- These draft publications must be labeled as work in progress, not finalized W3C Recommendations.

## Security and read-only boundary

The live Browser QA registry entry remains read-only (write=false, tier 1). Browser QA must not submit real production contact, payment, order, booking, account, consent, publish, delete, subscribe or admin forms. It must not bypass login, WAF, CAPTCHA, rate limits or access controls. Screenshots, traces, console logs and storage states must not expose cookies, tokens, credentials, personal data or secrets.

## Persisted learning

Three new verified learning events were recorded:
1. `playwright_user_visible_isolated_auto_wait_and_trace_practice`
2. `browser_protocol_support_and_cdp_privilege_limits`
3. `accessibility_performance_and_manual_review_limits`

The live expertise health now reports **51 enabled sources**, including **32 authority sources**, and **4 verified learning events** total. The profile freshness is CURRENT with a 24-hour refresh interval.

Sixteen official/vendor/standards sources were added to the Browser QA source map. A permanent skill and standard were created:
- `.agents/skills/browser-qa/SKILL.md`
- `docs/standards/BROWSER_QA_STANDARD.md`

The regression suite contains 18 cases in `docs/evals/BROWSER_QA_REGRESSION.md`.

**These are source/skill/test-definition changes, not browser execution passes.** No target URL was supplied for a live browser audit in this training task. Actual browser behavior tests and independent QA remain NOT RUN. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

## Primary sources

- Playwright — [Best Practices](https://playwright.dev/docs/best-practices)
- Playwright — [Actionability and Auto-waiting](https://playwright.dev/docs/actionability)
- Playwright — [Assertions](https://playwright.dev/docs/test-assertions)
- Playwright — [Browser Contexts and Isolation](https://playwright.dev/docs/browser-contexts)
- Playwright — [Cross-browser and device projects](https://playwright.dev/docs/browsers)
- Playwright — [Trace Viewer](https://playwright.dev/docs/trace-viewer)
- Playwright — [Accessibility Testing](https://playwright.dev/docs/accessibility-testing)
- Chrome — [DevTools Protocol Viewer and support limitations](https://chromedevtools.github.io/devtools-protocol/)
- Chrome — [Performance features reference](https://developer.chrome.com/docs/devtools/performance/reference)
- Chrome — [Lighthouse overview](https://developer.chrome.com/docs/lighthouse/overview/)
- W3C — [WCAG 2.2 Recommendation](https://www.w3.org/TR/wcag/)
- W3C — [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/)
- W3C — [WebDriver 2 Working Draft, 26 November 2026](https://www.w3.org/TR/webdriver2/)
- W3C — [WebDriver BiDi Working Draft, 13 November 2026](https://www.w3.org/TR/webdriver-bidi/)
- W3C — [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- web.dev — [Web Vitals](https://web.dev/articles/vitals)
