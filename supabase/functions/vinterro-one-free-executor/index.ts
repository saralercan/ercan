// Vinterro One zero-paid-plan, explicit one-shot synthetic executor.
// Deployed fail-closed; does not queue, scan, retry, send email or use customer data.
import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import { configuration, executeOnce, heartbeatWorker, provisionOnce, vaultRuntimeConfig } from './core.mjs';

const env = (name: string): string => Deno.env.get(name) || '';
const cfg = configuration(env);
// P0 release gate stays closed until independent no-charge reviewer is verified.
const RELEASE_GATE_OPEN = false; // Production safety hold: deploy the owner-scope fix without enabling provider execution.
const PROJECT_URL = cfg.root;
const PUBLIC_KEY = env('SUPABASE_ANON_KEY');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CORS_ORIGIN = 'https://vercel-ai-gateway-demo-ercansaral.vercel.app';
const headers = {
  'content-type':'application/json; charset=utf-8',
  'cache-control':'no-store',
  'x-content-type-options':'nosniff',
  'access-control-allow-origin':CORS_ORIGIN,
  'access-control-allow-methods':'POST, OPTIONS',
  'access-control-allow-headers':'authorization, apikey, content-type',
  'vary':'Origin',
};
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers });
}
function codeStatus(code: string): number {
  if (code === 'run_not_claimable' || code === 'worker_already_registered') return 409;
  if (code === 'invalid_explicit_run' || code === 'run_scope_invalid') return 400;
  return 503;
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response(null,{status:204,headers});
  if (request.method !== 'POST') return json({ok:false,code:'method_not_allowed'},405);
  if (!PROJECT_URL || !PUBLIC_KEY) return json({ok:false,code:'backend_unavailable'},503);
  const authorization = request.headers.get('authorization') || '';
  const jwt = authorization.startsWith('Bearer ') ? authorization.substring(7) : '';
  if (!jwt || jwt.length > 8192) return json({ok:false,code:'owner_session_required'},401);
  try {
    const client = createClient(PROJECT_URL,PUBLIC_KEY,{
      auth:{autoRefreshToken:false,persistSession:false},
      global:{headers:{Authorization:'Bearer ' + jwt}},
    });
    const [authenticated, claimsResponse] = await Promise.all([
      client.auth.getUser(jwt), client.auth.getClaims(jwt),
    ]);
    const user = authenticated.data.user;
    const claims = claimsResponse.data?.claims;
    if (authenticated.error || claimsResponse.error || !user || !user.email_confirmed_at || claims?.sub !== user.id)
      return json({ok:false,code:'owner_session_required'},401);
    // An org role must be verified by the database, never JWT user_metadata.
    const {data: memberships,error:membershipError} = await client
      .from('ercan_os_memberships').select('organization_id,role')
      .eq('user_id',user.id).eq('role','owner').limit(10);
    if (membershipError || !memberships?.length)
      return json({ok:false,code:'owner_required'},403);
    const raw = await request.json().catch(() => null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw))
      return json({ok:false,code:'invalid_request'},400);
    const action = raw.action;
    // Do not fetch any Vault credential before owner identity and organization
    // authorization. The service_role key stays exclusively inside this Edge runtime.
    const runtimeCfg = claims?.aal === 'aal2' && RELEASE_GATE_OPEN && cfg.unbilled && cfg.enabled
      ? await vaultRuntimeConfig({env}) : cfg;
    if (action === 'status') {
      if (Object.keys(raw).length !== 1)
        return json({ok:false,code:'invalid_request'},400);
      // A configured API key or an old scheduler tick is not a worker.
      // Read the existing DB-authenticated heartbeat contract (AAL2 owner only).
      // Any 404, missing migration, expired heartbeat or denied auth fails closed.
      // Check the current heartbeat first; only refresh an absent/stale worker.
      // This keeps the 20-second dashboard refresh from repeatedly reading Vault.
      // The refresh proves backend connectivity only; it never runs a task or calls Gemini.
      let statusCfg=cfg;
      let heartbeatFresh=false;
      let workerReady=false;
      let registeredWorkers=0;
      let readinessReason=claims?.aal==='aal2' ? 'verified_worker_unavailable' : 'owner_aal2_required';
      if(claims?.aal==='aal2') {
        try {
          let check=await client.rpc('vinterro_agent_executor_readiness');
          const valid=(r)=>!r.error && r.data?.ready===true
            && Number.isInteger(r.data?.registered_workers)
            && r.data.registered_workers>0
            && r.data.tick_is_not_execution_evidence===true;
          workerReady=valid(check);
          registeredWorkers=Number(check.data?.registered_workers||0);
          if(!workerReady) {
            statusCfg=await vaultRuntimeConfig({env});
            heartbeatFresh=await heartbeatWorker({cfg:statusCfg});
            if(heartbeatFresh) {
              check=await client.rpc('vinterro_agent_executor_readiness');
              workerReady=valid(check);
              registeredWorkers=Number(check.data?.registered_workers||0);
            }
          }
          if(!workerReady) readinessReason=check.error
            ? 'worker_readiness_rpc_unavailable'
            : (heartbeatFresh ? (check.data?.reason||'verified_worker_unavailable')
              : 'worker_heartbeat_missing_or_stale');
        } catch { readinessReason='worker_readiness_rpc_unavailable'; }
      }
      const canRun=RELEASE_GATE_OPEN && statusCfg.enabled && statusCfg.unbilled && statusCfg.configured && workerReady;
      return json({ok:true,mode:'explicit_synthetic_only',provider:'gemini',
        model:'gemini-2.5-flash-lite', enabled:statusCfg.enabled,release_gate_open:RELEASE_GATE_OPEN,
        unbilled_attested:statusCfg.unbilled,
        credentials_configured:statusCfg.configured, verified_worker_ready:workerReady,
        registered_workers:registeredWorkers, worker_heartbeat_refreshed:heartbeatFresh,
        worker_registration_source:statusCfg.worker_source === 'supabase_vault' ? 'encrypted_vault'
          : statusCfg.configured ? 'explicit_secret' : 'not_loaded',
        worker_readiness_reason:workerReady?null:readinessReason,
        ready_for_operator_smoke:canRun,
        queued_tasks_consumed:0, legacy_queue_replay:false, verified_success:false,
        paid_calls_allowed:false, independent_review_required:true});
    }
    if (claims?.aal !== 'aal2') return json({ok:false,code:'owner_aal2_required'},403);
    if (!RELEASE_GATE_OPEN) return json({ok:false,code:'release_gate_closed',verified_success:false},503);
    if (action === 'provision_once') {
      if (Object.keys(raw).length !== 2 || raw.confirm_provision !== true)
        return json({ok:false,code:'explicit_provision_confirmation_required'},400);
      // The encrypted Vault worker is already registered by migration; never
      // insert another credential or overwrite a previously registered token.
      if (runtimeCfg.worker_source === 'supabase_vault') {
        if (!runtimeCfg.configured || !runtimeCfg.unbilled || !runtimeCfg.enabled)
          return json({ok:false,code:'configuration_incomplete'},503);
        return json({ok:true,registered:true,worker_ready:false,source:'encrypted_vault'});
      }
      const result = await provisionOnce({cfg:runtimeCfg});
      return json({ok:true,...result});
    }
    if (action === 'execute_once') {
      if (Object.keys(raw).length !== 3 || raw.confirm_run !== true ||
        typeof raw.run_id !== 'string' || !UUID.test(raw.run_id))
        return json({ok:false,code:'explicit_run_confirmation_required'},400);
      const result = await executeOnce({cfg:runtimeCfg,runId:raw.run_id,ownerId:user.id,
        organizationIds:memberships.map((x:{organization_id:string}) => x.organization_id)});
      return json({ok:true,...result},202);
    }
    return json({ok:false,code:'unsupported_action'},400);
  } catch (error) {
    // Never log key, task, raw provider payload or identifiers.
    const code = error && typeof error === 'object' && 'code' in error &&
      typeof error.code === 'string' ? error.code : 'job_failed';
    const allow = ['configuration_incomplete','worker_already_registered',
      'run_not_claimable','invalid_explicit_run','run_scope_invalid',
      'provider_unavailable','provider_quota_exhausted',
      'provider_response_invalid','backend_unavailable','job_failed'];
    const safe = allow.includes(code) ? code : 'job_failed';
    return json({ok:false,code:safe,verified_success:false,do_not_retry_automatically:true},codeStatus(safe));
  }
});