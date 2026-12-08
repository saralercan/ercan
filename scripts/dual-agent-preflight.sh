#!/usr/bin/env bash
set -u

# Read-only preflight for local Codex + Claude Code collaboration.
# This script never prints credentials, tokens, environment values, or auth JSON.

failures=0
ok()   { printf 'PASS  %s\n' "$1"; }
warn() { printf 'WAIT  %s\n' "$1"; failures=$((failures + 1)); }
note() { printf 'NOTE  %s\n' "$1"; }

printf '\nCodex + Claude local preflight\n'
printf '%s\n' '=============================='

if command -v git >/dev/null 2>&1 && git rev-parse --show-toplevel >/dev/null 2>&1; then
  ok "Git repository: $(git rev-parse --show-toplevel)"
  if [ -z "$(git status --porcelain)" ]; then
    ok "Tracked working tree is clean"
  else
    warn "Tracked working tree has uncommitted changes; review before agent handoff"
  fi
else
  warn "Run this script from inside a Git repository"
fi

if [ -f AGENTS.md ]; then ok "AGENTS.md present"; else warn "AGENTS.md missing"; fi
if [ -f CLAUDE.md ]; then ok "CLAUDE.md present"; else note "CLAUDE.md absent; follow the project AGENTS.md and public-repository policy"; fi

if command -v codex >/dev/null 2>&1; then
  ok "Codex CLI installed: $(codex --version 2>/dev/null | head -n 1)"
  if codex login status >/dev/null 2>&1; then
    ok "Codex authentication available"
  else
    warn "Codex is not authenticated; run: codex login"
  fi
else
  warn "Codex CLI not found in PATH"
fi

if command -v claude >/dev/null 2>&1; then
  ok "Claude Code installed: $(claude --version 2>/dev/null | head -n 1)"
  if claude auth status >/dev/null 2>&1; then
    ok "Claude authentication available"
  else
    warn "Claude Code is not authenticated; run: claude auth login"
  fi
else
  warn "Claude Code CLI not found in PATH"
fi

printf '\n'
if [ "$failures" -eq 0 ]; then
  printf 'PREFLIGHT READY: both CLIs and local repository instructions are available.\n'
  printf 'This does not prove a model review or code change has run.\n'
else
  printf 'PREFLIGHT BLOCKED: %s item(s) need attention.\n' "$failures"
  printf 'No files, credentials, remote repositories, or production services were changed.\n'
  exit 1
fi
