#!/usr/bin/env python3
from __future__ import annotations
import json, tomllib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
AGENT_ID="instagram-specialist"; DISPLAY_NAME="Instagram Specialist Agent"; RUNTIME_ID=118
CODEX_NAME="instagram_specialist_operator"; ALIASES=["/instagram"]
def req(ok,msg,failures):
    if not ok: failures.append(msg)
def read(path,failures):
    p=ROOT/path; req(p.is_file(),f"missing {path}",failures)
    return p.read_text(encoding="utf-8") if p.is_file() else ""
def main():
    failures=[]
    for path in ["codex-global/agents/instagram-specialist.toml",".codex/agents/instagram-specialist.toml"]:
        raw=read(path,failures)
        if raw:
            try:
                role=tomllib.loads(raw); ins=role.get("developer_instructions","")
                req(role.get("name")==CODEX_NAME,f"{path}: role name mismatch",failures)
                req(AGENT_ID in ins,f"{path}: stable ID missing",failures)
                req("workspace" in ins.lower(),f"{path}: workspace isolation missing",failures)
                req("raw-token" in ins.lower(),f"{path}: credential safety missing",failures)
                req("exact user approval" in ins.lower(),f"{path}: approval gate missing",failures)
            except Exception as exc: failures.append(f"{path}: invalid TOML: {exc}")
    try:
        cfg=tomllib.loads(read(".codex/config.toml",failures))
        req(cfg.get("agents",{}).get("instagram_specialist",{}).get("config_file")=="agents/instagram-specialist.toml","Codex config role missing",failures)
    except Exception as exc: failures.append(f"Codex config invalid: {exc}")
    checks={
      "AGENTS.md":[AGENT_ID,DISPLAY_NAME,CODEX_NAME,"/instagram","Vinterro Social OS Baş Uzman Ajanı"],
      ".agents/skills/instagram-specialist/SKILL.md":[AGENT_ID,"workspace-scoped","explicit approval","no password login"],
      "docs/standards/INSTAGRAM_SPECIALIST_AGENT.md":[AGENT_ID,"17/17","secret_reference","SOURCE_MAPPED"],
      "docs/standards/AGENT_REGISTRY.md":[DISPLAY_NAME,"runtime ID 118","118-agent floor"],
      "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md":[CODEX_NAME,DISPLAY_NAME,"runtime ID 118"],
      "docs/standards/QUALIFIED_AGENT_ROUTING.md":[AGENT_ID,CODEX_NAME,"workspace-scoped"],
      "codex-global/agents/vinterro-master.toml":[AGENT_ID,CODEX_NAME,"/instagram"],
      "codex-global/skills/vinterro-agent/SKILL.md":[AGENT_ID,CODEX_NAME,"/instagram"],
      "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md":[AGENT_ID,CODEX_NAME,"/instagram"],
      "projects/vinterro-social-os/AGENTS.md":[AGENT_ID,DISPLAY_NAME,"b9fd63ba-6181-4cba-92ab-954bffeea5e4","never borrow"],
      "projects/vinterro-social-os/PROJECT.md":["Vinterro Social OS","no Instagram connection","HTTP 410"],
      "scripts/install-vinterro-global-codex.test.mjs":["instagram-specialist.toml",CODEX_NAME],
      ".github/workflows/vinterro-global-codex-install.yml":["scripts/validate_instagram_specialist_agent_routing.py","python3 scripts/validate_instagram_specialist_agent_routing.py"]
    }
    for path,needles in checks.items():
        source=read(path,failures)
        for needle in needles: req(needle.lower() in source.lower(),f"{path}: missing {needle}",failures)
    try:
        m=json.loads(read("docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json",failures)); agents=m.get("agents",[])
        req(m.get("runtime_agent_count")==118,"manifest runtime count !=118",failures)
        req(m.get("active_agent_count")==118,"manifest active count !=118",failures)
        req(len(agents)==118,"manifest agent array length !=118",failures)
        hits=[a for a in agents if isinstance(a.get("permissions"),dict) and a["permissions"].get("agent_id")==AGENT_ID]
        req(len(hits)==1,"exactly one Instagram runtime identity required",failures)
        if hits:
            a=hits[0]; p=a.get("permissions",{})
            req(a.get("id")==118 and a.get("name")==DISPLAY_NAME and a.get("status")=="active","Instagram runtime identity mismatch",failures)
            req(a.get("activation")=="jit" and a.get("default_state")=="STANDBY","Instagram activation mismatch",failures)
            req(p.get("command_aliases")==ALIASES and p.get("scope")=="workspace_selected","Instagram aliases/scope mismatch",failures)
            req(p.get("can_auto_publish") is False and p.get("can_auto_send_dm") is False,"automatic publish/DM must be disabled",failures)
            req("Vinterro Social OS Baş Uzman Ajanı" in a.get("handoffs",[]),"Social OS project lead handoff missing",failures)
        sync=m.get("live_registry_sync",{})
        req(sync.get("verified_live_count")==118 and sync.get("verified_expertise_profile_count")==118 and sync.get("expected_active_count")==118,"live sync counts mismatch",failures)
        req(m.get("global_master_dispatch_invariants",{}).get("instagram_specialist",{}).get("agent_id")==AGENT_ID,"global Instagram invariant missing",failures)
        mirror=json.loads(read("plugins/vinterro-one/skills/vinterro-one-router/references/VINTERRO_RUNTIME_AGENT_MANIFEST.json",failures))
        req(mirror==m,"plugin manifest mirror mismatch",failures)
    except Exception as exc: failures.append(f"manifest invalid: {exc}")
    try:
        x=json.loads(read("docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json",failures))
        req(x.get("agent_count")==118 and x.get("coverage_contract",{}).get("profiles")==118,"expertise matrix counts mismatch",failures)
        p=next((p for p in x.get("profiles",[]) if p.get("id")==118),None)
        req(p is not None,"Instagram expertise profile missing",failures)
        if p:
            req(p.get("name")==DISPLAY_NAME and "instagram" in p.get("source_packs",[]),"Instagram expertise identity/source pack mismatch",failures)
            req("academic_research" in p.get("source_packs",[]),"academic source pack missing",failures)
            req("cross-workspace" in " ".join(p.get("ingestion_rules",[])).lower(),"cross-workspace guard missing",failures)
            req("behavioral" in p.get("mastery_gate",{}),"behavioral mastery gate missing",failures)
            req(p.get("runtime_identity",{}).get("command_aliases")==ALIASES,"profile alias mismatch",failures)
        req("instagram" in x.get("source_pack_catalog",{}),"Instagram source catalog missing",failures)
    except Exception as exc: failures.append(f"expertise matrix invalid: {exc}")
    try:
        r=json.loads(read("docs/standards/VINTERRO_PROJECT_REGISTRY.json",failures))
        p=next((p for p in r.get("projects",[]) if p.get("canonical_slug")=="vinterro-social-os"),None)
        req(p is not None and p.get("adapter")=="projects/vinterro-social-os" and p.get("adapter_type")=="dedicated","Social OS project adapter registry mismatch",failures)
    except Exception as exc: failures.append(f"project registry invalid: {exc}")
    if failures:
        print("Instagram permanent specialist routing: FAIL")
        for x in failures: print(" - "+x)
        return 1
    print("Instagram permanent specialist routing: PASS")
    print("Runtime ID 118 | /instagram | active / JIT / STANDBY default")
    print("Workspace isolation, approval gates, Codex roles and 118-agent mirrors validated.")
    return 0
if __name__=="__main__": raise SystemExit(main())
