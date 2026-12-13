// Pure, testable one-shot transport for Vinterro One's unbilled synthetic executor.
// No queue scans, no mail, no tools, no customer prompts and no success claims.
export const MODEL = 'gemini-2.5-flash-lite';
export const TEST_TASK = 'Synthetic read-only verification. Reply with exactly VINTERRO_ONE_QA_OK. No other content.';
export const TEST_REPLY = 'VINTERRO_ONE_QA_OK';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const WORKER = /^[a-z0-9][a-z0-9_.-]{2,127}$/i;
const ALLOWED_ERRORS = new Set(['backend_unavailable', 'provider_unavailable', 'provider_quota_exhausted', 'provider_response_invalid', 'run_not_claimable', 'run_scope_invalid', 'job_failed']);
const ROOT = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i;
export function safeError(code) { return Object.assign(new Error(code), { code }); }

export function configuration(env) {
  const root = String(env('SUPABASE_URL') || '').replace(/\/$/, '');
  const key = String(env('SUPABASE_SERVICE_ROLE_KEY') || '');
  const workerId = String(env('VINTERRO_AGENT_WORKER_ID') || '');
  const workerToken = String(env('VINTERRO_AGENT_WORKER_TOKEN') || '');
  const geminiKey = String(env('GEMINI_API_KEY') || '');
  return {
    root, key, workerId, workerToken, geminiKey,
    unbilled: env('VINTERRO_AI_UNBILLED_PROJECT_CONFIRMED') === 'yes',
    enabled: env('VINTERRO_EDGE_EXECUTOR_ENABLED') === 'yes',
    provisionEnabled: env('VINTERRO_EDGE_WORKER_PROVISION_ENABLED') === 'yes',
    configured: ROOT.test(root) && key.length > 16 && WORKER.test(workerId)
      && /^[a-f0-9]{64}$/i.test(workerToken) && geminiKey.length > 12,
  };
}

// Backend-only retrieval of a single encrypted Vault worker credential. The token
// never reaches browser responses, git, logs or an arbitrary user request.
export async function vaultRuntimeConfig({ env, fetcher = fetch }) {
  const basic = configuration(env);
  const vaultId = 'vinterro-free-edge-executor-v1';
  if (basic.configured || !ROOT.test(basic.root) || basic.key.length < 16
      || (basic.workerId && basic.workerId !== vaultId)) return basic;
  let response;
  try {
    response = await fetcher(basic.root + '/rest/v1/rpc/vinterro_agent_edge_vault_token', {
      method: 'POST',
      headers: {
        apikey: basic.key,
        authorization: 'Bearer ' + basic.key,
        'content-type': 'application/json',
      },
      body: '{}',
      signal: AbortSignal.timeout(7000),
    });
  } catch { return basic; }
  if (!response?.ok) return basic;
  let token;
  try { token = await response.json(); } catch { return basic; }
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return basic;
  const configured = configuration(name => {
    if (name === 'VINTERRO_AGENT_WORKER_ID') return vaultId;
    if (name === 'VINTERRO_AGENT_WORKER_TOKEN') return token;
    return env(name);
  });
  return {...configured, worker_source: 'supabase_vault'};
}

// Refresh only the authenticated Edge worker heartbeat. This endpoint never
// contacts Gemini, reads queued work or changes run records.
export async function heartbeatWorker({ cfg, fetcher = fetch }) {
  if (!ROOT.test(cfg.root) || cfg.key.length < 16
      || !WORKER.test(cfg.workerId) || !/^[a-f0-9]{64}$/i.test(cfg.workerToken)) return false;
  let response;
  try {
    response = await fetcher(cfg.root + '/rest/v1/rpc/vinterro_agent_worker_heartbeat', {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        authorization: 'Bearer ' + cfg.key,
        'x-vinterro-worker-token': cfg.workerToken,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ p_worker_id: cfg.workerId }),
      signal: AbortSignal.timeout(7000),
    });
  } catch { return false; }
  return response?.ok === true;
}

export function claimedRunAllowed(run, { runId, ownerId, workerId, organizationIds }) {
  if (!run || run.id !== runId || run.status !== 'running'
    || !UUID.test(runId) || run.requested_by !== ownerId
    || !organizationIds.includes(run.organization_id)
    || run.task !== TEST_TASK || run.output?.worker_id !== workerId
    || run.output?.execution !== 'claimed_by_verified_worker'
    || run.output?.requested_action !== 'read'
    || run.output?.decision !== 'allow'
    || run.output?.operator_mfa_aal !== 'aal2'
    || !run.output?.operator_mfa_verified_at) return false;
  const created = Date.parse(run.created_at || '');
  return Number.isFinite(created) && Date.now() - created <= 10 * 60 * 1000 && created <= Date.now() + 5000;
}

export function validatedGeminiResult(result) {
  const text = (result?.candidates?.[0]?.content?.parts || []).map(p => p?.text || '').join('').trim();
  const inputTokens = result?.usageMetadata?.promptTokenCount;
  const outputTokens = result?.usageMetadata?.candidatesTokenCount;
  const providerId = result?.responseId;
  if (text !== TEST_REPLY || typeof providerId !== 'string' || providerId.length < 3
      || providerId.length > 256 || !Number.isSafeInteger(inputTokens) || inputTokens <= 0
      || !Number.isSafeInteger(outputTokens) || outputTokens <= 0
      || inputTokens + outputTokens > 4096) throw safeError('provider_response_invalid');
  return { text, inputTokens, outputTokens, providerId };
}

function responseCode(code) {
  return ALLOWED_ERRORS.has(code) ? code : 'job_failed';
}

async function httpJson(fetcher, url, options) {
  let response;
  try { response = await fetcher(url, { ...options, signal: AbortSignal.timeout(18000) }); }
  catch { throw safeError('backend_unavailable'); }
  if (!response.ok) throw safeError('backend_unavailable');
  try { return await response.json(); } catch { throw safeError('backend_unavailable'); }
}

export async function provisionOnce({ cfg, fetcher = fetch }) {
  if (!cfg.provisionEnabled || !cfg.enabled || !cfg.unbilled || !cfg.configured)
    throw safeError('configuration_incomplete');
  const bytes = new TextEncoder().encode(cfg.workerToken.toLowerCase());
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)))
    .map(x => x.toString(16).padStart(2, '0')).join('');
  const headers = { 'apikey': cfg.key, 'authorization': 'Bearer ' + cfg.key,
    'content-type': 'application/json', 'Prefer': 'return=minimal' };
  // Insert-only: an existing worker is NEVER overwritten or silently rotated.
  await httpJsonForMinimal(fetcher, cfg.root + '/rest/v1/vinterro_sales_worker_credentials', {
    method:'POST', headers, body:JSON.stringify({
      worker_id: cfg.workerId, token_hash:hash, capabilities:['agent.execute'], active:true, last_seen_at:null,
    }),
  });
  return { registered:true, worker_ready:false };
}
async function httpJsonForMinimal(fetcher, url, options) {
  let r;
  try { r = await fetcher(url, { ...options, signal:AbortSignal.timeout(12000) }); }
  catch { throw safeError('backend_unavailable'); }
  if (!r.ok) throw safeError(r.status === 409 ? 'worker_already_registered' : 'backend_unavailable');
}

export async function executeOnce({ cfg, runId, ownerId, organizationIds, fetcher = fetch }) {
  if (!cfg.enabled || !cfg.unbilled || !cfg.configured) throw safeError('configuration_incomplete');
  if (!UUID.test(runId) || !UUID.test(ownerId) || !Array.isArray(organizationIds) || !organizationIds.length)
    throw safeError('invalid_explicit_run');
  let claimed = false;
  const headers = { apikey:cfg.key, authorization:'Bearer ' + cfg.key,
    'x-vinterro-worker-token':cfg.workerToken, 'content-type':'application/json' };
  const rpc = (name, values) => httpJson(fetcher, cfg.root + '/rest/v1/rpc/' + name, {
    method:'POST', headers, body:JSON.stringify(values),
  });
  try {
    await rpc('vinterro_agent_worker_heartbeat',{p_worker_id:cfg.workerId});
    const id = await rpc('vinterro_agent_claim_owner_scoped_run',{p_run_id:runId,p_worker_id:cfg.workerId,p_owner_id:ownerId,p_organization_ids:organizationIds});
    if (id !== runId) throw safeError('run_not_claimable');
    claimed = true;
    const runRows = await httpJson(fetcher,
      cfg.root + '/rest/v1/ercan_os_runs?id=eq.' + runId +
      '&select=id,organization_id,requested_by,status,created_at,task,output&limit=1',
      {method:'GET',headers});
    const run = Array.isArray(runRows) ? runRows[0] : null;
    if (!claimedRunAllowed(run,{runId,ownerId,workerId:cfg.workerId,organizationIds}))
      throw safeError('run_scope_invalid');
    let providerResponse;
    try {
      providerResponse = await fetcher(
        'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent',
        {method:'POST', headers:{'content-type':'application/json','x-goog-api-key':cfg.geminiKey},
          body:JSON.stringify({contents:[{role:'user',parts:[{text:TEST_TASK}]}],
            generationConfig:{temperature:0,maxOutputTokens:80}}),
          signal:AbortSignal.timeout(15000)});
    } catch { throw safeError('provider_unavailable'); }
    if (providerResponse.status === 429) throw safeError('provider_quota_exhausted');
    if (!providerResponse.ok) throw safeError('provider_unavailable');
    let providerBody;
    try { providerBody = await providerResponse.json(); }
    catch { throw safeError('provider_response_invalid'); }
    const proof = validatedGeminiResult(providerBody);
    // Provider evidence is not successful execution until independent review.
    const receipt = await rpc('vinterro_agent_submit_provider_result', {
      p_run_id:runId, p_worker_id:cfg.workerId, p_provider:'gemini-free',
      p_model:MODEL, p_provider_request_id:proof.providerId,
      p_input_tokens:proof.inputTokens,p_output_tokens:proof.outputTokens,
      p_output_text:proof.text,
    });
    if (receipt?.status !== 'under_review' || receipt?.independent_supervision_required !== true)
      throw safeError('backend_unavailable');
    return {run_id:runId,status:'under_review',provider_receipt_recorded:true,
      independent_review_required:true, verified_success:false};
  } catch (error) {
    const code = responseCode(error?.code);
    if (claimed) {
      try {
        await rpc('vinterro_agent_fail_claimed_run', {p_run_id:runId,p_worker_id:cfg.workerId,
          p_error_code:code === 'provider_quota_exhausted' ? 'provider_unavailable'
            : (['provider_unavailable','provider_response_invalid','backend_unavailable'].includes(code) ? code : 'job_failed')});
      } catch { /* Do not mask the primary error or retry an uncertain commit. */ }
    }
    throw safeError(code);
  }
}