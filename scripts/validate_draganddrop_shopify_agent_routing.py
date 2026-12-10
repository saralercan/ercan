#!/usr/bin/env python3
from __future__ import annotations

import json
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def require(condition: bool, message: str, failures: list[str]) -> None:
    if not condition:
        failures.append(message)


def main() -> int:
    failures: list[str] = []
    expected_id = "draganddrop-shopify"
    codex_name = "draganddrop_shopify_operator"
    aliases = ["/draganddrop", "/shopify"]

    for relative in (
        "codex-global/agents/draganddrop-shopify.toml",
        ".codex/agents/draganddrop-shopify.toml",
    ):
        path = ROOT / relative
        require(path.is_file(), f"missing agent adapter: {relative}", failures)
        if path.is_file():
            try:
                parsed = tomllib.loads(path.read_text(encoding="utf-8"))
                if relative.startswith("codex-global/"):
                    require(parsed.get("name") == codex_name, f"{relative}: wrong name", failures)
                    require(len(parsed.get("developer_instructions", "")) > 1000,
                            f"{relative}: instructions unexpectedly short", failures)
                else:
                    require(len(parsed.get("developer_instructions", "")) > 500,
                            f"{relative}: instructions unexpectedly short", failures)
            except Exception as exc:
                failures.append(f"{relative}: invalid TOML: {exc}")

    local_config_path = ROOT / ".codex/config.toml"
    if local_config_path.is_file():
        local_config = tomllib.loads(local_config_path.read_text(encoding="utf-8"))
        role = local_config.get("agents", {}).get("draganddrop_shopify", {})
        require(role.get("config_file") == "agents/draganddrop-shopify.toml",
                ".codex/config.toml: missing native draganddrop_shopify route", failures)
        for alias in aliases:
            require(alias in local_config.get("developer_instructions", ""),
                    f".codex/config.toml: missing command route {alias}", failures)
    else:
        failures.append("missing .codex/config.toml")

    surfaces = {
        "AGENTS.md": [expected_id, codex_name, "/draganddrop", "/shopify",
                      "Drag&Drop Baş Uzman Ajanı", "not a new Vinterro One runtime identity"],
        "projects/dragdrop/AGENTS.md": [expected_id, codex_name, "DRAGDROP_SINGLE_DRAFT_THEME.md"],
        ".agents/skills/portable-agent-router/SKILL.md": [expected_id, "/draganddrop", "/shopify"],
        ".agents/skills/draganddrop-shopify/SKILL.md": [expected_id, codex_name],
        "docs/standards/DRAGDROP_SHOPIFY_AGENT.md": [expected_id, "198480756902", "draganddrop.online"],
        "codex-global/agents/vinterro-master.toml": [codex_name, expected_id],
        "codex-global/skills/vinterro-agent/SKILL.md": [codex_name, expected_id],
        "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md": [expected_id, codex_name, "/draganddrop", "/shopify", "references/DRAGDROP_SHOPIFY_AGENT.md"],
        "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md": ["draganddrop_shopify", "Drag&Drop Baş Uzman Ajanı"],
        "docs/standards/QUALIFIED_AGENT_ROUTING.md": ["draganddrop_shopify_operator", "Drag&Drop Shopify project"],
        "codex-global/agents/vinterro-shopify.toml": [codex_name],
    }
    for relative, needles in surfaces.items():
        path = ROOT / relative
        require(path.is_file(), f"missing routing surface: {relative}", failures)
        if path.is_file():
            content = path.read_text(encoding="utf-8")
            for needle in needles:
                require(needle in content, f"{relative}: missing {needle!r}", failures)

    manifest_path = ROOT / "docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json"
    if manifest_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        agents = manifest.get("agents", [])
        lead = next((a for a in agents if a.get("name") == "Drag&Drop Baş Uzman Ajanı"), None)
        require(lead is not None, "runtime manifest: existing Drag&Drop lead missing", failures)
        require(manifest.get("runtime_agent_count") == len(agents),
                "runtime manifest: count does not match records", failures)
        require(not any(a.get("name") in {expected_id, codex_name} for a in agents),
                "runtime manifest: adapter was incorrectly added as a duplicate runtime identity", failures)
        if lead:
            require("[DRAGDROP_SHOPIFY_PERMANENT_ROUTE_V1]" in lead.get("instructions", ""),
                    "runtime manifest: existing Drag&Drop lead lacks permanent command route", failures)
            require(lead.get("permissions", {}).get("codex_execution_adapter") == expected_id,
                    "runtime manifest: existing lead is not bound to the adapter", failures)
    else:
        failures.append("missing runtime manifest")

    matrix_path = ROOT / "docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json"
    if matrix_path.is_file():
        matrix = json.loads(matrix_path.read_text(encoding="utf-8"))
        profile = next((p for p in matrix.get("profiles", []) if p.get("id") == 94), None)
        require(profile is not None, "expertise matrix: existing Drag&Drop profile 94 missing", failures)
        if profile:
            require(profile.get("execution_adapter", {}).get("id") == expected_id,
                    "expertise matrix: existing lead not mapped to adapter", failures)
            require("brand agreement and separate product/image/logo/publication permissions" in profile.get("required_evidence", []),
                    "expertise matrix: missing brand-permission evidence requirement", failures)

    workflow = ROOT / ".github/workflows/vinterro-global-codex-install.yml"
    if workflow.is_file():
        content = workflow.read_text(encoding="utf-8")
        require("scripts/validate_draganddrop_shopify_agent_routing.py" in content,
                "workflow: missing Drag&Drop routing validator", failures)
        require("python3 scripts/validate_draganddrop_shopify_agent_routing.py" in content,
                "workflow: validator is not executed", failures)

    if failures:
        print("Drag&Drop Shopify permanent routing: FAIL")
        for failure in failures:
            print(f" - {failure}")
        return 1

    print("Drag&Drop Shopify permanent routing: PASS")
    print("Command aliases: /draganddrop, /shopify")
    print("Codex adapter: draganddrop_shopify_operator")
    print("Existing Vinterro One Drag&Drop runtime identity preserved; no duplicate created.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
