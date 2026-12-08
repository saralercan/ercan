# Vinterro Global Codex Agent Installation

Status: portable global Codex configuration; not a production executor.

## Included
- Twelve standalone Codex custom agents with unique Vinterro-prefixed names, including four dedicated SEO specialists.
- One reusable global skill named vinterro-agent.
- An installer with dry-run support that skips existing files and never overwrites them.
- Automated installer tests using Node's built-in test runner.

## Install
From a trusted local clone of saralercan/ercan, with Node.js 22 or newer:

1. Review codex-global/agents and codex-global/skills/vinterro-agent.
2. Preview: node scripts/install-vinterro-global-codex.mjs --dry-run
3. Install: node scripts/install-vinterro-global-codex.mjs
4. Test: node --test scripts/install-vinterro-global-codex.test.mjs
5. Restart Codex if the new agents or skill do not appear.

The installer copies standalone agents to ~/.codex/agents and the skill to ~/.agents/skills/vinterro-agent. Existing destinations are skipped without modification.

## Use
- Invoke the shared workflow with $vinterro-agent.
- Delegate to vinterro_master, vinterro_shopify_operator, vinterro_wordpress_seo, vinterro_fullstack_engineer, vinterro_security_auditor, vinterro_independent_qa, vinterro_growth_marketer or vinterro_brand_support.
- Use /subagents in Codex CLI to inspect active delegated threads.

## Important
These files configure Codex's local subagents and reusable skill. They do not activate Vinterro One's cloud executor, provision credentials, connect private apps, run Supabase queue jobs or deploy services. Those are separate runtime and release tasks.

The existing central Vinterro One Codex configuration already defines a larger repository-native role system. This installer uses distinct global names to avoid overwriting or shadowing those project-specific roles.
