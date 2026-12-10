#!/usr/bin/env python3
from __future__ import annotations
import json, tomllib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
AGENT_ID="draganddrop-shopify"
DISPLAY_NAME="Drag&Drop Shopify Permanent Specialist"
CODEX_NAME="draganddrop_shopify_operator"
ALIASES=["/draganddrop","/shopify"]
def req(ok,msg,fail):
    if not ok: fail.append(msg)
def read(path,fail):
    p=ROOT/path
    req(p.is_file(),f"missing {path}",fail)
    return p.read_text(encoding="utf-8") if p.is_file() else ""
def main():
    fail=[]
    for path in ["codex-global/agents/draganddrop-shopify.toml",".codex/agents/draganddrop-shopify.toml"]:
        raw=read(path,fail)
        if raw:
            try:
                d=tomllib.loads(raw)
                req(d.get("name",CODEX_NAME)==CODEX_NAME,f"{path}: Codex name mismatch",fail)
                req(AGENT_ID in d.get("developer_instructions",""),f"{path}: stable ID missing",fail)
                req(len(d.get("developer_instructions",""))>900,f"{path}: instructions incomplete",fail)
            except Exception as e: fail.append(f"{path}: invalid TOML: {e}")
    cfg=tomllib.loads(read(".codex/config.toml",fail))
    role=cfg.get("agents",{}).get("draganddrop_shopify",{})
    req(role.get("config_file")=="agents/draganddrop-shopify.toml","Codex config role missing",fail)
    for a in ALIASES: req(a in cfg.get("developer_instructions",""),f"Codex route missing {a}",fail)
    checks={
      "AGENTS.md":[AGENT_ID,CODEX_NAME,DISPLAY_NAME,"/draganddrop","/shopify"],
      "projects/dragdrop/AGENTS.md":[AGENT_ID,CODEX_NAME],
      ".agents/skills/portable-agent-router/SKILL.md":[AGENT_ID,"always route"],
      ".agents/skills/draganddrop-shopify/SKILL.md":[AGENT_ID,"draganddrop.internal_barcode"],
      "docs/standards/DRAGDROP_SHOPIFY_AGENT.md":[AGENT_ID,"CONTRACT_RECEIVED","concept stores","Code 128","198480756902"],
      "docs/standards/AGENT_REGISTRY.md":[AGENT_ID,DISPLAY_NAME],
      "docs/standards/CODEX_NATIVE_AGENT_BRIDGE.md":[CODEX_NAME,DISPLAY_NAME],
      "docs/standards/QUALIFIED_AGENT_ROUTING.md":[AGENT_ID,DISPLAY_NAME],
      "codex-global/agents/vinterro-master.toml":[AGENT_ID,CODEX_NAME],
      "codex-global/agents/vinterro-shopify.toml":[AGENT_ID],
      "codex-global/skills/vinterro-agent/SKILL.md":[AGENT_ID,CODEX_NAME],
      "plugins/vinterro-one/skills/vinterro-one-router/SKILL.md":[AGENT_ID,CODEX_NAME,"references/DRAGDROP_SHOPIFY_AGENT.md"],
      "plugins/vinterro-one/skills/vinterro-one-router/references/DRAGDROP_SHOPIFY_AGENT.md":[AGENT_ID,"CONTRACT_RECEIVED","Code 128"]
    }
    for path,needles in checks.items():
        s=read(path,fail)
        for n in needles: req(n in s,f"{path}: missing {n}",fail)
    m=json.loads(read("docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json",fail))
    agents=m.get("agents",[])
    req(m.get("runtime_agent_count")==117,"runtime manifest count must be 117",fail)
    req(len(agents)==117,"runtime manifest records must be 117",fail)
    hits=[a for a in agents if isinstance(a.get("permissions"),dict) and a.get("permissions",{}).get("agent_id")==AGENT_ID]
    req(len(hits)==1,"exactly one dedicated runtime identity required",fail)
    if hits:
        a=hits[0]
        req(a.get("id")==117,"runtime manifest agent id must be 117",fail)
        req(a.get("name")==DISPLAY_NAME,"runtime manifest display name mismatch",fail)
        req(a.get("status")=="active","runtime agent not active",fail)
        req(a.get("activation")=="jit" and a.get("default_state")=="STANDBY","activation/default state mismatch",fail)
        req(a.get("permissions",{}).get("command_aliases")==ALIASES,"runtime aliases mismatch",fail)
        req("Drag&Drop Baş Uzman Ajanı" in a.get("handoffs",[]),"project lead handoff missing",fail)
    lifecycle=next((a for a in agents if a.get("name")=="Agent Lifecycle Agent"),None)
    req(lifecycle is not None,"Agent Lifecycle Agent missing",fail)
    if lifecycle:
        req(DISPLAY_NAME in lifecycle.get("handoffs",[]),"lifecycle monitor handoff missing",fail)
        req("[DRAGDROP_SHOPIFY_LIFECYCLE_MONITOR_V1]" in lifecycle.get("instructions",""),"lifecycle monitor contract missing",fail)
    lead=next((a for a in agents if a.get("name")=="Drag&Drop Baş Uzman Ajanı"),None)
    req(lead is not None,"project lead missing",fail)
    if lead:
        req(DISPLAY_NAME in lead.get("handoffs",[]),"lead handoff missing",fail)
        req("command_aliases" not in lead.get("permissions",{}),"aliases still attached to project lead",fail)
    mx=json.loads(read("docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json",fail))
    req(mx.get("agent_count")==117,"expertise matrix count must be 117",fail)
    p=next((p for p in mx.get("profiles",[]) if p.get("id")==117),None)
    req(p is not None,"expertise profile 117 missing",fail)
    if p:
        req(p.get("name")==DISPLAY_NAME,"expertise profile name mismatch",fail)
        req("contract received, explicitly approved and product-supplied brands" in p.get("research_topics",[]),"brand-stage scope missing",fail)
        req("official brand website first, then reputable concept stores" in p.get("research_topics",[]),"research order missing",fail)
        req("Internal Code 128 barcode must never be mapped to GTIN or MPN; store only in draganddrop.internal_barcode metafield/internal label system." in p.get("ingestion_rules",[]),"barcode policy missing",fail)
    lp=next((p for p in mx.get("profiles",[]) if p.get("id")==94),None)
    req(lp is not None and lp.get("delegated_specialist_agent_id")==AGENT_ID,"lead delegation missing",fail)
    pm=json.loads(read("plugins/vinterro-one/skills/vinterro-one-router/references/VINTERRO_RUNTIME_AGENT_MANIFEST.json",fail))
    req(pm.get("runtime_agent_count")==117,"plugin manifest count mismatch",fail)
    plugin_hits=[a for a in pm.get("agents",[]) if isinstance(a.get("permissions"),dict) and a.get("permissions",{}).get("agent_id")==AGENT_ID]
    req(len(plugin_hits)==1,"plugin manifest must contain exactly one specialist",fail)
    control=read("supabase/functions/ercan-os-api/index.ts",fail)
    for needle in (
        "const MASTER_TRIGGER = /(?:\\/agent\\s+\\/auto\\s+\\/all\\b",
        "const DRAGDROP_SHOPIFY_AGENT_UUID = 'd85cded8-4456-41bf-8569-2b29df352307'",
        "const DRAGDROP_SHOPIFY_COMMAND = /(?:^|\\\\s)\\\\/(?:draganddrop|shopify)",
        "const explicitDragDropShopifyCommand = DRAGDROP_SHOPIFY_COMMAND.test(task)",
        "dragdrop-shopify-project-specialist",
        "route_blocked: routeBlocked",
        "agents: ['Reklam Ajansı','Analytics & Attribution Agent','Security & License Agent','Creative QA & Brand Consistency Agent']",
        "'no-fixed-agent-cap'",
    ):
        req(needle in control,f"live control-plane route missing {needle}",fail)
    req(control.count("if (routing.route_blocked)") == 2,
        "both resolve_specialists and start_ai_run must fail closed on missing Drag&Drop Shopify identity",fail)
    wf=read(".github/workflows/vinterro-global-codex-install.yml",fail)
    req("scripts/validate_draganddrop_shopify_agent_routing.py" in wf,"workflow validator not referenced",fail)
    req("python3 scripts/validate_draganddrop_shopify_agent_routing.py" in wf,"workflow validator not executed",fail)
    if fail:
        print("Drag&Drop Shopify permanent core specialist: FAIL")
        for x in fail: print(" - "+x)
        return 1
    print("Drag&Drop Shopify permanent core specialist: PASS")
    print("Runtime ID 117 | /draganddrop + /shopify | active / JIT / STANDBY default")
    print("Vinterro One central orchestrator and existing project lead preserved.")
    return 0
if __name__=="__main__": raise SystemExit(main())
