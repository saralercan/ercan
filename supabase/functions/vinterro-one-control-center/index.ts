import { createClient } from "npm:@supabase/supabase-js@2.112.2";

const URL = Deno.env.get("SUPABASE_URL") || "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
  "cache-control": "private, no-store, max-age=0",
  "content-type": "application/json; charset=utf-8",
  "x-content-type-options": "nosniff"
};
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: cors });

// Forward only the verified user's bearer session to the executor's status action.
// The executor performs its own user, owner and AAL2 checks; this call never uses
// service_role and never submits a task or invokes a model.
async function getExecutorStatus(token: string) {
  try {
    const response = await fetch(URL + "/functions/v1/vinterro-one-free-executor", {
      method: "POST",
      headers: {
        apikey: ANON,
        authorization: "Bearer " + token,
        "content-type": "application/json"
      },
      body: JSON.stringify({ action: "status" }),
      signal: AbortSignal.timeout(9000)
    });
    const data = await response.json().catch(() => null);
    return { data, error: !response.ok || data?.ok !== true };
  } catch {
    return { data: null, error: true };
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!URL || !ANON || !SERVICE) return reply({ ok: false, error: "server_configuration_missing" }, 503);

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.match(/^Bearer\\s+(.+)$/i)?.[1] || "";
  if (!token || token.length > 8192) return reply({ ok: false, error: "session_required" }, 401);

  try {
    const auth = createClient(URL, ANON, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: "Bearer " + token } }
    });
    const [userResult, claimsResult] = await Promise.all([
      auth.auth.getUser(token),
      auth.auth.getClaims(token)
    ]);
    const user = userResult.data?.user;
    const claims = claimsResult.data?.claims;
    if (userResult.error || claimsResult.error || !user || !user.email_confirmed_at
        || claims?.sub !== user.id) return reply({ ok: false, error: "verified_session_required" }, 401);
    // The browser MFA screen is not an authorization boundary. Enforce AAL2
    // here before constructing a service-role client or reading any private data.
    if (claims.aal !== "aal2") return reply({ ok: false, error: "owner_aal2_required" }, 403);

    const admin = createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
    const memberResult = await admin.from("ercan_os_memberships")
      .select("organization_id,role").eq("user_id", user.id).eq("role", "owner").limit(1);
    if (memberResult.error || !memberResult.data?.[0]) return reply({ ok: false, error: "owner_only" }, 403);
    const org = memberResult.data[0].organization_id;

    const body = await request.json().catch(() => ({}));
    if (!body || typeof body !== "object" || Array.isArray(body)) return reply({ ok: false, error: "invalid_body" }, 400);
    const action = typeof body.action === "string" ? body.action : "overview";

    if (action === "overview") {
      const [agentRes, runRes, callRes, connectorRes, projectRes, supervisionRes, salesRes, executorStatusRes] = await Promise.all([
        admin.from("ercan_os_agents").select("id,project_id,name,role,status,health,handoffs").eq("organization_id", org).order("name").limit(200),
        admin.from("ercan_os_runs").select("id,project_id,agent_id,task,status,created_at,completed_at,cost_usd,latency_ms").eq("organization_id", org).order("created_at",{ ascending:false }).limit(150),
        admin.from("ercan_os_tool_calls").select("id,run_id,tool_name,status,latency_ms,created_at").eq("organization_id", org).order("created_at",{ ascending:false }).limit(75),
        admin.from("ercan_os_connectors").select("id,name,provider,status,last_checked_at").eq("organization_id", org).limit(30),
        admin.from("ercan_os_projects").select("id,name,status").eq("organization_id", org).limit(40),
        admin.from("vinterro_one_supervision_runs").select("id,run_id,state,risk_tier,task_class,final_gate_state,created_at").eq("organization_id", org).order("created_at",{ascending:false}).limit(40),
        getExecutorStatus(token)
      ]);
      const mandatory = { agents:agentRes, runs:runRes, tool_calls:callRes, connectors:connectorRes, projects:projectRes };
      for (const [name,result] of Object.entries(mandatory)) if (result.error) {
        return reply({ ok:false, error:"data_fetch_failed", source:name }, 503);
      }
      const agents=agentRes.data || [], runs=runRes.data || [], calls=callRes.data || [];
      const grouped = (items: Array<{status:string}>) => items.reduce((a: Record<string,number>,x) => {
        const key=String(x.status || "unknown"); a[key]=(a[key]||0)+1; return a;
      },{});
      const executor = executorStatusRes?.data && typeof executorStatusRes.data === "object" ? executorStatusRes.data : {};
      const worker = {
        verified_ready: executor.verified_worker_ready === true,
        registered_workers: Number(executor.registered_workers || 0),
        reason: executor.verified_worker_ready === true
          ? (executor.release_gate_open === true ? "ready" : "release_gate_closed")
          : (executorStatusRes.error ? (executor.code || "executor_status_unavailable")
            : (executor.worker_readiness_reason || "verified_worker_unavailable")),
        heartbeat_refreshed: executor.worker_heartbeat_refreshed === true,
        release_gate_open: executor.release_gate_open === true,
        ready_for_operator_smoke: executor.ready_for_operator_smoke === true,
        note: "Worker heartbeat proves backend connectivity only; provider execution requires the separate release gate and independent review."
      };
      return reply({
        ok:true,
        timestamp:new Date().toISOString(),
        system:"Vinterro One Agent Control Center",
        totals:{agents:agents.length,runs:runs.length,tool_calls_recent:calls.length,connectors:(connectorRes.data||[]).length},
        counts:{runs:grouped(runs),agents:grouped(agents)},
        worker,
        agents, runs, tool_calls:calls, connectors:connectorRes.data || [], projects:projectRes.data || [],
        supervision:supervisionRes.data || []
      });
    }

    if (action === "run_detail") {
      const runId = typeof body.run_id === "string" && /^[0-9a-f-]{36}$/i.test(body.run_id) ? body.run_id : "";
      if (!runId) return reply({ok:false,error:"invalid_run_id"},400);
      const [run, calls, supervision, receipt] = await Promise.all([
        admin.from("ercan_os_runs").select("id,project_id,agent_id,task,status,created_at,completed_at,cost_usd,latency_ms").eq("organization_id",org).eq("id",runId).maybeSingle(),
        admin.from("ercan_os_tool_calls").select("id,tool_name,status,latency_ms,created_at").eq("organization_id",org).eq("run_id",runId).order("created_at",{ascending:false}).limit(50),
        admin.from("vinterro_one_supervision_runs").select("id,state,risk_tier,task_class,final_gate_state,final_gate_reason,updated_at").eq("organization_id",org).eq("run_id",runId).limit(10),
        admin.rpc("vinterro_has_agent_execution_receipt",{p_run_id:runId})
      ]);
      if (run.error || !run.data) return reply({ok:false,error:"run_not_found"},404);
      return reply({ok:true,run:run.data,calls:calls.data||[],supervision:supervision.data||[],
        verified_provider_receipt:receipt.error ? false : receipt.data===true,
        provider_receipt_check_available:!receipt.error});
    }
    return reply({ ok:false,error:"unsupported_action" },400);
  } catch (_e) {
    return reply({ ok:false,error:"internal_error" },500);
  }
});
