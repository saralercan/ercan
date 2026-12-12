---
name: sales-intelligence-handoff
description: Convert a qualified Sales Intelligence Agent prospect into an outreach-ready evidence packet for Vinterro Digital Outreach/Mail Agent without sending or mutating campaign state.
---

# Sales Intelligence Handoff

Owner: `Sales Intelligence Agent / Satış İstihbarat Ajanı`.

## Boundary

This skill prepares a prospect packet. It does **not** send email, DM, campaign writes or autonomous follow-ups.

Handoff destination:
- cold first-touch -> `Vinterro Digital Outreach Ajanı`;
- mail render/send -> `Vinterro Digital Mail Ajanı`;
- bounce/obsolete contact -> `Contact Recovery Research Agent`;
- uncertain website evidence -> website audit / independent QA;
- non-Turkish customer-facing copy -> exact language specialist + Multilingual Localization QA Auditor.

## Required packet

Each `OUTREACH_READY` account includes:
- canonical business identity;
- region/country/city;
- business category;
- verified public website state;
- concise evidence-backed opportunity;
- official/public sources;
- public business contact + source;
- official social profile when useful;
- Gmail/CRM/account-level dedupe result;
- opt-out/bounce/reply/active-thread status;
- fit/need/reachability/evidence score components;
- total score + tier;
- recommended outreach language;
- one primary message angle;
- claims that must NOT be made;
- evidence recheck timestamp;
- account aliases/domains/emails used for dedupe.

## Handoff rule

No production first-touch send is authorized merely because a lead is `OUTREACH_READY`. The downstream outreach/mail lane must still run the canonical Vinterro Digital account-claim, Gmail-history, template, locale, MailQA and user-approval rules that apply to the requested batch.

For "web sitesi olmayan/bozuk işletmeler" campaigns, recheck the website state immediately before drafting or sending if the prior evidence is older than 24 hours.


## Additional evidence and compliance flags

Include the recipient's country and whether the public contact appears to be a corporate/general business address or a named natural person/sole trader when this is reasonably verifiable. Do not make the final legal-basis decision; pass the exact source and classification to the downstream Outreach/Compliance lane.

If Gmail INBOX/SENT, CRM or AutoGTM dedupe was not actually completed, set the packet state to NOT_VERIFIED/ENRICH_MORE rather than OUTREACH_READY. Include the connector that failed and the exact missing evidence.

Do not repeat Vinterro Digital website metrics (20+ projects, 10+ brands, 1M+ reach, 10K customers) as independently verified proof unless first-party evidence and permission are attached.
