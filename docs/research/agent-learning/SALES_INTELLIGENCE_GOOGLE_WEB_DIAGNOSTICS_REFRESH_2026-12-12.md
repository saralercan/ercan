# Sales Intelligence Agent — Google Web Diagnostics and Opportunity Evidence Refresh

Date: 2026-12-12  
Runtime identity: `Sales Intelligence Agent` / `sales_intelligence`  
Project: Vinterro Digital  
Learning refresh: **SOURCE VERIFIED**  
Runtime behavior / independent QA: **NOT RUN**  
No Gmail/CRM/AutoGTM mutation, outreach send, enrichment-credit spend or third-party personal-contact lookup was performed.

## Project and current Vinterro Digital offer evidence

The official homepage at `https://vinterro.digital/` was opened and reviewed. The indexed page snapshot displays:
- a creative growth-partner positioning connecting branding, social media, photo/video, SEO, advertising, Shopify, web, applications and operations;
- service areas for branding, social media, photo/video, Shopify/e-commerce, web/apps/landing pages, SEO/AI search, Google/Meta Ads and operations/automation;
- a Free Digital Storefront Audit covering web/UX, social storefront, offer clarity and an action plan.

The retrieved page snapshot is marked as crawled four months ago. This is official-site content but not proof that current pricing, offer availability, terms or delivery capacity are unchanged. Recheck the live page immediately before using a specific offer or promise in a prospect packet.

The homepage also displays 20+ projects, 10+ brands, 1M+ reach and 10K customers. These are claims displayed by the agency website, not independently verified outcomes. Do not repeat them as independent proof without first-party records, definitions, dates and permission.

## Google PageSpeed Insights API transition

Google's current PageSpeed Insights API onboarding documentation (including its Turkish-language page) explicitly says that Google plans to stop including CrUX real-world data in the PSI API and recommends using the dedicated CrUX API or CrUX History API instead.

Operational distinction:
- PSI/Lighthouse lab diagnostics are simulated tests useful for identifying concrete page-level issues. Record the exact URL, device/form factor, timestamp, Lighthouse environment and observed diagnostics.
- CrUX is aggregated real-user field data. Do not describe a Lighthouse lab score as real-user performance, visitor traffic or a conversion outcome.
- Do not state that PSI API field data has already been discontinued; the current wording says Google plans to stop including it. Re-check the official documentation at task time.

## CrUX API — current field-data source

The official CrUX API documentation confirms:
- the API returns aggregated real-user experience metrics at page or origin granularity;
- requests can identify a page URL or an origin and can specify form factor (PHONE, TABLET or DESKTOP);
- the API requires a Google Cloud API key provisioned for Chrome UX Report API;
- the dataset is a 28-day rolling average and is updated daily around 04:00 UTC on a best-effort basis.

Every field-data statement should record the exact URL/origin, page-versus-origin granularity, form factor, collection period, metric, percentile/distribution and retrieval timestamp.

Page and origin data are not interchangeable. If the exact page lacks data and an origin-level result is used, label it as origin-level; never present it as page-level evidence. If no data is available, record `NO_FIELD_DATA`. Missing field data is not a poor score, a zero metric, low traffic or a conversion problem.

## CrUX History API

The official CrUX History API documentation states that it provides up to six months of historical real-user experience data at page and origin granularity. Its time series consist of overlapping 28-day collection periods. Use it for a trend where relevant; do not treat adjacent overlapping periods as independent samples.

## Google Search Console / indexation boundaries

Google's URL Inspection API requires a siteUrl identifying the relevant Search Console property and OAuth authorization scopes. Google's Search Console onboarding documentation says that site owners must verify ownership to access the information Search Console provides.

Sales Intelligence has no default access to a prospect's private Search Console property. Do not query or imply third-party property access without verified authorization. Public search non-appearance is not proof that a site is unindexed. A public passive audit may report visible crawl/indexability signals but must not claim private index status.

## Accessibility evidence

W3C WCAG 2.2 is a W3C Recommendation, updated 12 December 2024. A quick normal-user/passive scan can report specific observable barriers and the exact success criteria checked, but it is not a full WCAG conformance audit or certification.

Do not label a website WCAG-compliant or non-compliant based only on a short scan. Report concrete issues such as keyboard/focus behavior, target size or missing text alternatives with a clear scope and limitations.

## Domain identity and RDAP

ICANN states that RDAP is the replacement for WHOIS and that, from 28 January 2025, gTLD registries/registrars are no longer required to provide WHOIS except for specified exceptions. RDAP may provide useful domain-registration metadata, but privacy/redaction and registration-service roles mean it is not, by itself, proof of the operating business's legal identity, ownership, current contact or trading status. Cross-check with official business sources and registries.

## Operational rules preserved

- Public business information only; no hidden/private personal contact enrichment.
- Never guess info@, hello@, first-name or pattern-generated email addresses.
- No third-party credit-consuming enrichment or export without explicit user approval.
- Passive normal-user website checks only; no port scans, vulnerability exploitation, brute force, authentication bypass, hidden endpoint enumeration or destructive load tests.
- Bot/WAF/geo blocks and one-off 403/5xx/timeout results remain UNKNOWN unless normal-user failure is independently verified.
- A different email/domain does not create a new account. Resolve canonical business + location + domains + aliases + emails + store/booking/social identities.
- If Gmail INBOX/SENT, CRM or AutoGTM account dedupe is incomplete, state NOT_VERIFIED and do not produce OUTREACH_READY.
- Website-state evidence used in outreach must be rechecked within 24 hours.
- Sales Intelligence only researches, qualifies, scores and prepares packets. It never sends email/DM, creates drafts, mutates campaigns/CRM, marks delivery success or spends enrichment credits silently.
- A high score never overrides a failed identity, opportunity, contact, dedupe, suppression or evidence hard gate.

## Persisted learning and QA

Two new verified learning events were recorded:
1. `psi_api_crux_field_data_transition`
2. `gsc_wcag_rdap_and_website_evidence_limits`

Eight official/public source records were added: PSI API v5 onboarding, PSI About, CrUX API, CrUX History API, Search Console URL Inspection, Search Console ownership guidance, WCAG 2.2 and ICANN RDAP. The official Vinterro Digital homepage was also refreshed as a project source with an explicit four-month crawl-age caveat.

The Sales Intelligence standard is now version 1.2.0. The four skills were updated for field/lab data separation, CrUX granularity and no-data behavior, GSC property access, WCAG evidence limits and handoff packet provenance. The regression suite now contains 30 cases.

## Account-dedupe connector gate

The live Sales Intelligence runtime remains research-only. In this session, the exact Vinterro Digital Gmail connector link/account identifier was not resolved, so no Vinterro INBOX/SENT query was performed. The current tool registry did not expose Vinterro Keşif/AutoGTM actions, and the connected Neon project inventory showed no Vinterro CRM project. Therefore account-level Gmail/CRM/AutoGTM dedupe remains **NOT_VERIFIED / BLOCKED**; no prospect may be marked OUTREACH_READY until those exact source connections are verified. The source refresh does not grant send or CRM write authority.

**The 30 cases are test definitions, not executed runtime passes.** Actual runtime behavioral tests and independent QA remain NOT RUN. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

## Primary sources

- Vinterro Digital — [Official homepage](https://vinterro.digital/)
- Google — [PageSpeed Insights API v5 onboarding (Turkish)](https://developers.google.com/speed/docs/insights/v5/get-started?hl=tr)
- Google — [About PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about)
- Chrome — [CrUX API](https://developer.chrome.com/docs/crux/api/)
- Chrome — [CrUX History API](https://developer.chrome.com/docs/crux/history-api)
- Google — [Search Console URL Inspection API](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)
- Google — [Get started with Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start)
- W3C — [WCAG 2.2 Recommendation](https://www.w3.org/TR/2024/REC-WCAG22-20241212/)
- ICANN — [Information for RDAP users](https://www.icann.org/en/contracted-parties/registry-operators/registration-data-access-protocol/information-for-rdap-users-31-08-2018-en)
