# Local Codex + Claude setup

This repository standard defines Codex as the default implementation owner and Claude Code as the independent reviewer. The GitHub connector cannot inspect or operate the user's local CLI sessions, so complete this one-time preflight on the Mac that holds the project working copies.

## 1. Run the read-only preflight

First, make the script available from the central `saralercan/ercan` clone on a local branch containing PR #159. Then, from the root of the project you want to validate, run:

```bash
bash /path/to/ercan/scripts/dual-agent-preflight.sh
```

Replace `/path/to/ercan` with the actual local path to the central repository clone. The script checks the current working directory, not the directory where the script is stored.

The script checks:
- Git repository and clean working tree (including untracked files);
- presence of `AGENTS.md`;
- presence of `CLAUDE.md` when the project permits it (optional for public repositories with stricter file allowlists);
- Codex CLI availability and `codex login status`;
- Claude Code availability and `claude auth status`.

It suppresses authentication command output so credentials, account details and tokens are not copied into logs. It does not install software, change configuration, run model requests, edit files, or deploy anything.

## 2. Authenticate separately if required

Use the official CLI sign-in flows in separate terminals:
- Codex: `codex login`
- Claude Code: `claude auth login`

Do not copy API keys, OAuth tokens, auth caches or credential files between providers. A ChatGPT subscription login and an Anthropic login are separate.

## 3. First real paired task

Once preflight passes:
1. Start Codex in the project and ask it to inspect repository instructions, create a task branch, implement one bounded low-risk change, and run tests.
2. Record the resulting immutable commit SHA.
3. Start Claude Code in a separate read-only review session and ask it to review that exact SHA and diff against acceptance criteria and security policy. Do not allow concurrent writes.
4. Bring Claude's findings back to Codex for triage and remediation.
5. Rerun tests and record both providers' evidence, the reviewed SHA, commands and results.

## 4. What preflight does not establish

A passing preflight confirms local CLI presence and stored authentication only. It does not establish that either provider can complete a model request, that the two sessions share files, that an MCP connector is configured in both CLIs, or that production execution is authorized. Verify those separately on a synthetic, non-production task.
