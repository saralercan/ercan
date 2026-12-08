#!/usr/bin/env python3
from __future__ import annotations

import json
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AGENTS = {
    "vinterro_nextjs_i18n_seo": "codex-global/agents/vinterro-nextjs-i18n-seo.toml",
    "vinterro_ai_search_discovery": "codex-global/agents/vinterro-ai-search-discovery.toml",
    "vinterro_seo_performance_auditor": "codex-global/agents/vinterro-seo-performance-auditor.toml",
    "vinterro_content_seo_optimizer": "codex-global/agents/vinterro-content-seo-optimizer.toml",
}
REQUIRED_SURFACES = {
    "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md": tuple(AGENTS),
    "docs/standards/QUALIFIED_AGENT_ROUTING.md": tuple(AGENTS),
    ".agents/skills/seo-aeo-geo-specialist/SKILL.md": tuple(AGENTS),
    ".agents/skills/github-specialist-router/SKILL.md": tuple(AGENTS),
    "codex-global/agents/vinterro-master.toml": tuple(AGENTS),
    ".codex/agents/vinterro-orchestrator.toml": tuple(AGENTS),
}


def main() -> int:
    failures: list[str] = []

    for name, relative in AGENTS.items():
        path = ROOT / relative
        if not path.is_file():
            failures.append(f"missing dedicated Codex SEO agent: {relative}")
            continue
        try:
            config = tomllib.loads(path.read_text(encoding="utf-8"))
        except Exception as exc:
            failures.append(f"invalid TOML in {relative}: {exc}")
            continue
        if config.get("name") != name:
            failures.append(f"{relative}: name must be {name!r}")
        if not config.get("description"):
            failures.append(f"{relative}: missing description")
        instructions = config.get("developer_instructions", "")
        if len(instructions) < 500:
            failures.append(f"{relative}: developer_instructions unexpectedly short")
        for needle in ("Verification:", "Safety:"):
            if needle not in instructions:
                failures.append(f"{relative}: missing {needle!r} contract")

    for relative, names in REQUIRED_SURFACES.items():
        path = ROOT / relative
        if not path.is_file():
            failures.append(f"missing routing surface: {relative}")
            continue
        content = path.read_text(encoding="utf-8")
        for name in names:
            if name not in content:
                failures.append(f"{relative}: missing route for {name}")

    manifest_path = ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json"
    if manifest_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        runtime_names = {agent.get("name") for agent in manifest.get("agents", [])}
        duplicated = runtime_names.intersection(AGENTS)
        if duplicated:
            failures.append(
                "Codex adapter names must not be added as duplicate Vinterro One runtime identities: "
                + ", ".join(sorted(duplicated))
            )

    bridge = (ROOT / "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md").read_text(encoding="utf-8")
    if "not additional Vinterro One runtime identities" not in bridge:
        failures.append("Codex bridge must preserve runtime identity separation")
    if "performance auditor must remain independent" not in bridge.lower():
        failures.append("Codex bridge must preserve independent performance-auditor review")

    if failures:
        print("Vinterro dedicated SEO agent routing: FAIL", file=sys.stderr)
        for failure in failures:
            print(f"  - {failure}", file=sys.stderr)
        return 1

    print("Vinterro dedicated SEO agent routing: PASS")
    print(f"Dedicated Codex SEO agents: {len(AGENTS)}")
    print(f"Orchestrator/routing surfaces checked: {len(REQUIRED_SURFACES)}")
    print("Runtime identity registry unchanged; independent QA boundary present.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
