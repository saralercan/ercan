---
name: website-opportunity-audit
description: Passively verify whether a prospect has no owned website, an unavailable/broken site, or a weak commercial web journey. Use for sales-intelligence website opportunity classification. No intrusive security testing.
---

# Website Opportunity Audit

Owner: `Sales Intelligence Agent / Satış İstihbarat Ajanı`.

## Goal

Turn "site yok / site bozuk" into a defensible commercial signal, not a guess.

## Classification

Use exactly one primary status:
- `NO_OWNED_SITE_FOUND` — no owned domain found after bounded current-source research; never claim metaphysical certainty that no site exists;
- `DOWN_OR_UNREACHABLE` — owned domain currently fails normal public access;
- `DNS_TLS_OR_REDIRECT_FAILURE` — clear DNS, TLS/certificate, redirect-loop or canonical-host failure;
- `BROKEN_RENDER_OR_CORE_FLOW` — homepage/core navigation/contact/booking flow materially fails in a normal browser;
- `COMMERCIAL_JOURNEY_WEAK` — site works but the relevant conversion path is materially weak or missing;
- `HEALTHY_OR_NO_CLEAR_GAP` — no material web opportunity proven;
- `UNKNOWN` — evidence is ambiguous, blocked by bot protection, temporary provider error or insufficient access.

## Passive checks only

Allowed:
- public DNS/HTTP(S) reachability;
- final URL and redirect behavior;
- TLS/certificate existence as observed by normal browser/request tooling;
- 404/5xx/parked-domain evidence;
- normal desktop/mobile browser rendering;
- navigation, contact, reservation, ecommerce or enquiry journey;
- basic public page metadata/indexability signals when relevant.

Forbidden:
- port scanning;
- vulnerability exploitation;
- brute force;
- authentication bypass;
- hidden endpoint enumeration;
- destructive load/performance tests;
- any intrusive security probe.

Security concerns discovered incidentally are handed to the security lane, not tested further.

## Evidence rules

For `DOWN_OR_UNREACHABLE` or `DNS_TLS_OR_REDIRECT_FAILURE`, prefer two current modalities when practical (for example browser + HTTP/search evidence).

A bot/WAF challenge, geo block or tool-specific 403 is `UNKNOWN` unless normal-user failure is independently verified.

A visually old site is not automatically broken. Separate:
- technical failure;
- usability/conversion weakness;
- aesthetic preference.

## Commercial opportunity evidence

Examples:
- no owned web presence while business is visibly active;
- broken booking/contact/enquiry flow;
- domain parked/expired or wrong destination;
- mobile navigation makes core action unusable;
- no clear reservation/sales/contact path for a high-intent business;
- major language/locale mismatch for an international-demand business.

Never invent analytics, traffic, conversion rate, revenue loss or SEO penalties.

## Current Google performance-data contract

- PageSpeed Insights (PSI) provides Lighthouse lab diagnostics and has also displayed CrUX real-user field data. Google's current PSI API onboarding documentation says it plans to stop including CrUX real-world data in the PSI API and recommends the dedicated CrUX API or CrUX History API instead. Do not assume PSI API field data will remain available; re-check the official docs at task time.
- Use PSI/Lighthouse for a dated lab run. Record exact URL, device/form factor, run date, Lighthouse environment, category/metric and score. Lab results are simulated diagnostics, not observed visitor traffic, sales or conversion.
- Use CrUX API for aggregated real-user field metrics at page or origin granularity. It requires a Google Cloud API key. The data is a 28-day rolling average, updated daily around 04:00 UTC on a best-effort basis. Record the exact page/origin key, form factor, collection period and metric percentile/distribution.
- Use CrUX History API when a trend is relevant; it exposes up to six months of historical real-user data at page/origin granularity, with overlapping 28-day collection periods.
- Page-level and origin-level results are not interchangeable. PSI may fall back to origin-level data when a page lacks sufficient CrUX samples; the origin may also lack sufficient data. Label the exact granularity. Missing field data is NO_FIELD_DATA, not a zero score, a performance failure or proof of low traffic.
- Do not infer traffic, revenue, conversion rate, ranking penalty or lost sales from Lighthouse/PSI/CrUX results. Report the observed metrics, dates, form factor, source and limitations only.
- Search Console URL Inspection requires authorized access to the specific verified property and OAuth scope. Do not query or imply private GSC access to a prospect's property. Public search non-appearance alone does not prove that a site is unindexed.
- WCAG 2.2 is a W3C Recommendation. A passive scan may report concrete observable barriers and the criteria checked; it is not a full WCAG conformance audit or certification.
## Freshness

Website-state evidence used for production outreach should be rechecked within 24 hours of send. A previously broken site that is now healthy must not be described as broken.


## Current-source and diagnostics discipline

- A 403, CAPTCHA, WAF, geo block or tool-specific denial is UNKNOWN until normal-user access independently confirms failure.
- One 5xx/timeout is not proof of permanent downtime. Recheck canonical host, redirects and current availability; use two independent modalities when practical.
- Do not treat public search non-appearance as proof of no website or no indexation. Google Search Console URL Inspection requires authorized property access.
- PageSpeed Insights/Lighthouse results are diagnostics only. Record URL, device, date and lab/field data type; never infer traffic, revenue, conversion loss or ranking penalty.
- WCAG 2.2 is the current W3C accessibility reference; a passive scan is not a compliance certification.
- Website claims used in an outreach packet must be rechecked within 24 hours of production outreach.
