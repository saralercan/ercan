import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { configuration, vaultRuntimeConfig, heartbeatWorker, claimedRunAllowed, validatedGeminiResult, executeOnce, TEST_TASK, TEST_REPLY, MODEL } from "./core.mjs";

const runId="11111111-1111-4111-8111-111111111111";
const ownerId="22222222-2222-4222-8222-222222222222";
const orgId="33333333-3333-4333-8333-333333333333";
const token="a".repeat(64);
const env=(extra={})=>(key)=>({
 SUPABASE_URL:"https://example.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"service-role-test-key-123456",
 VINTERRO_AGENT_WORKER_ID:"vinterro-test-worker",VINTERRO_AGENT_WORKER_TOKEN:token,
 GEMINI_API_KEY:"test-gemini-key-123456",VINTERRO_AI_UNBILLED_PROJECT_CONFIRMED:"yes",
 VINTERRO_EDGE_EXECUTOR_ENABLED:"yes",VINTERRO_EDGE_WORKER_PROVISION_ENABLED:"yes",...extra
}[key]||"");
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json"}});
const run=()=>({id:runId,organization_id:orgId,requested_by:ownerId,status:"running",created_at:new Date().toISOString(),task:TEST_TASK,output:{worker_id:"vinterro-test-worker",execution:"claimed_by_verified_worker",requested_action:"read",decision:"allow",operator_mfa_aal:"aal2",operator_mfa_verified_at:new Date().toISOString()}});
const gemini=()=>({responseId:"gemini-test-response",candidates:[{content:{parts:[{text:TEST_REPLY}]}}],usageMetadata:{promptTokenCount:30,candidatesTokenCount:8}});

test("configuration fails closed unless credentials and explicit flags are valid",()=>{
 const cfg=configuration(env()); assert.equal(cfg.configured,true); assert.equal(cfg.enabled,true); assert.equal(cfg.unbilled,true);
 assert.equal(configuration(env({VINTERRO_EDGE_EXECUTOR_ENABLED:"no"})).enabled,false);
 assert.equal(configuration(env({VINTERRO_AI_UNBILLED_PROJECT_CONFIRMED:""})).unbilled,false);
 assert.equal(configuration(env({SUPABASE_URL:"http://localhost"})).configured,false);
});

test("Vault token is loaded only through backend RPC and only for the expected worker",async()=>{
 let calls=0;
 const cfg=await vaultRuntimeConfig({env:env({VINTERRO_AGENT_WORKER_ID:"",VINTERRO_AGENT_WORKER_TOKEN:""}),fetcher:async(url,opts)=>{
  calls++; assert.match(url,/rpc\/vinterro_agent_edge_vault_token$/); assert.equal(opts.method,"POST"); return response(token);
 }});
 assert.equal(calls,1); assert.equal(cfg.worker_source,"supabase_vault"); assert.equal(cfg.configured,true);
 let mismatchCalls=0;
 const mismatch=await vaultRuntimeConfig({env:env({VINTERRO_AGENT_WORKER_ID:"different-worker",VINTERRO_AGENT_WORKER_TOKEN:""}),fetcher:async()=>{mismatchCalls++;return response(token)}});
 assert.equal(mismatchCalls,0); assert.equal(mismatch.configured,false);
});

test("claimed run requires exact synthetic task, owner, org, worker, fresh timestamp and AAL2 approval",()=>{
 const value=run(),scope={runId,ownerId,workerId:"vinterro-test-worker",organizationIds:[orgId]};
 assert.equal(claimedRunAllowed(value,scope),true);
 assert.equal(claimedRunAllowed(value,{...scope,ownerId:"44444444-4444-4444-8444-444444444444"}),false);
 assert.equal(claimedRunAllowed(value,{...scope,organizationIds:[]}),false);
 assert.equal(claimedRunAllowed({...value,task:"send email"},scope),false);
 assert.equal(claimedRunAllowed({...value,created_at:new Date(Date.now()-11*60_000).toISOString()},scope),false);
 assert.equal(claimedRunAllowed({...value,output:{...value.output,operator_mfa_aal:"aal1"}},scope),false);
});

test("Gemini result requires exact sentinel, response ID and bounded token evidence",()=>{
 const proof=validatedGeminiResult(gemini()); assert.equal(proof.text,TEST_REPLY); assert.equal(proof.providerId,"gemini-test-response");
 assert.throws(()=>validatedGeminiResult({...gemini(),candidates:[{content:{parts:[{text:"other"}]}}]}),{code:"provider_response_invalid"});
 assert.throws(()=>validatedGeminiResult({...gemini(),usageMetadata:{promptTokenCount:0,candidatesTokenCount:8}}),{code:"provider_response_invalid"});
});

test("executeOnce sends only the explicit synthetic task and submits provider proof under review",async()=>{
 const calls=[];
 const result=await executeOnce({cfg:configuration(env()),runId,ownerId,organizationIds:[orgId],fetcher:async(url,opts={})=>{
  const u=String(url);calls.push({url:u,body:opts.body});
  if(u.includes("vinterro_agent_worker_heartbeat"))return response(null);
  if(u.includes("vinterro_agent_claim_owner_scoped_run"))return response(runId);
  if(u.includes("/rest/v1/ercan_os_runs?"))return response([run()]);
  if(u.includes("generativelanguage.googleapis.com"))return response(gemini());
  if(u.includes("vinterro_agent_submit_provider_result"))return response({status:"under_review",independent_supervision_required:true});
  throw new Error("unexpected_network_call");
 }});
 assert.equal(result.status,"under_review");assert.equal(result.provider_receipt_recorded,true);assert.equal(result.verified_success,false);
 assert.equal(calls.length,5);
 const claim=calls.find(x=>x.url.includes("vinterro_agent_claim_owner_scoped_run"));
 const claimBody=JSON.parse(claim.body);
 assert.equal(claimBody.p_owner_id,ownerId);
 assert.deepEqual(claimBody.p_organization_ids,[orgId]);
 const provider=calls.find(x=>x.url.includes("generativelanguage.googleapis.com"));
 assert.equal(JSON.parse(provider.body).contents[0].parts[0].text,TEST_TASK);
 const receipt=calls.find(x=>x.url.includes("vinterro_agent_submit_provider_result"));
 assert.equal(JSON.parse(receipt.body).p_model,MODEL);
});

test("executeOnce stops before provider when the run is not claimable",async()=>{
 const calls=[];
 await assert.rejects(executeOnce({cfg:configuration(env()),runId,ownerId,organizationIds:[orgId],fetcher:async(url)=>{
  calls.push(String(url));
  if(String(url).includes("vinterro_agent_worker_heartbeat"))return response(null);
  if(String(url).includes("vinterro_agent_claim_owner_scoped_run"))return response(null);
  throw new Error("unexpected_network_call");
 }}),{code:"run_not_claimable"});
 assert.equal(calls.length,2);assert.equal(calls.some(x=>x.includes("generativelanguage.googleapis.com")),false);
});

test("executeOnce never retries a provider quota failure and does not report success",async()=>{
 const calls=[];
 await assert.rejects(executeOnce({cfg:configuration(env()),runId,ownerId,organizationIds:[orgId],fetcher:async(url)=>{
  const u=String(url);calls.push(u);
  if(u.includes("vinterro_agent_worker_heartbeat"))return response(null);
  if(u.includes("vinterro_agent_claim_owner_scoped_run"))return response(runId);
  if(u.includes("/rest/v1/ercan_os_runs?"))return response([run()]);
  if(u.includes("generativelanguage.googleapis.com"))return response({error:"quota"},429);
  if(u.includes("vinterro_agent_fail_claimed_run"))return response(null);
  throw new Error("unexpected_network_call");
 }}),{code:"provider_quota_exhausted"});
 assert.equal(calls.filter(x=>x.includes("generativelanguage.googleapis.com")).length,1);
 assert.equal(calls.filter(x=>x.includes("vinterro_agent_fail_claimed_run")).length,1);
});

test("owner-scoped claim migration enforces owner/org scope and service-role-only execution", async () => {
 const sql = await readFile(new URL("../../migrations/20261208002535_vinterro_owner_scoped_executor_claim.sql", import.meta.url), "utf8");
 assert.ok(sql.includes("r.requested_by = p_owner_id"));
 assert.ok(sql.includes("r.organization_id = any(p_organization_ids)"));
 assert.ok(sql.toLowerCase().includes("for update of r skip locked"));
 assert.ok(sql.toLowerCase().includes("security invoker"));
 assert.ok(sql.includes("grant execute on function vinterro_internal.sales_worker_authorized(text) to service_role"));
 assert.ok(sql.toLowerCase().includes("revoke all on function") && sql.toLowerCase().includes("from public, anon, authenticated"));
 assert.ok(sql.toLowerCase().includes("grant execute on function") && sql.toLowerCase().includes("to service_role"));
});

test("production Edge Function release gate remains hard-closed", async () => {
 const entry = await readFile(new URL("./index.ts", import.meta.url), "utf8");
 assert.match(entry, /const RELEASE_GATE_OPEN = false;/);
});

test("AAL2 status heartbeat authenticates the worker without contacting Gemini", async () => {
 const cfg=configuration(env());
 let calls=0;
 const ok=await heartbeatWorker({cfg,fetcher:async (url,options)=>{
  calls++;
  assert.equal(url,cfg.root+"/rest/v1/rpc/vinterro_agent_worker_heartbeat");
  assert.equal(options.method,"POST");
  assert.equal(options.headers.authorization,"Bearer "+cfg.key);
  assert.equal(options.headers["x-vinterro-worker-token"],token);
  assert.deepEqual(JSON.parse(options.body),{p_worker_id:cfg.workerId});
  return response("2026-12-08T00:00:00Z");
 }});
 assert.equal(ok,true);
 assert.equal(calls,1);
});
test("heartbeat fails closed and never retries when worker auth is rejected", async () => {
 const cfg=configuration(env());
 let calls=0;
 const ok=await heartbeatWorker({cfg,fetcher:async ()=>{
  calls++;
  return response({message:"denied"},403);
 }});
 assert.equal(ok,false);
 assert.equal(calls,1);
});
test("status refreshes heartbeat only after AAL2 and keeps provider release gate closed", async () => {
 const entry=await readFile(new URL("./index.ts",import.meta.url),"utf8");
 const readiness=entry.indexOf("let check=await client.rpc('vinterro_agent_executor_readiness')");
 const vault=entry.indexOf("statusCfg=await vaultRuntimeConfig({env})");
 const heartbeat=entry.indexOf("heartbeatFresh=await heartbeatWorker({cfg:statusCfg})");
 assert.ok(readiness>=0 && readiness<vault && vault<heartbeat);
 assert.match(entry,/const RELEASE_GATE_OPEN = false;/);
 assert.match(entry,/const canRun=RELEASE_GATE_OPEN/);
 assert.match(entry,/registered_workers:registeredWorkers/);
});

test("control center forwards only the owner bearer token to the executor status action", async () => {
 const panel = await readFile(new URL("../vinterro-one-control-center/index.ts", import.meta.url), "utf8");
 const helper = panel.slice(panel.indexOf("async function getExecutorStatus"), panel.indexOf("Deno.serve"));
 assert.match(helper,/authorization: "Bearer " \+ token/);
 assert.match(helper,/JSON.stringify\(\{ action: "status" \}\)/);
 assert.match(helper,/apikey: ANON/);
 assert.doesNotMatch(helper,/SERVICE|SUPABASE_SERVICE_ROLE_KEY/);
 assert.match(panel,/getExecutorStatus\(token\)/);
 assert.match(panel,/release_gate_closed/);
});

test("control center UI distinguishes online worker from a closed provider release gate", async () => {
 const ui=await readFile(new URL("../vinterro-one-control-center-web/index.ts",import.meta.url),"utf8");
 assert.ok(ui.includes("WORKER ONLINE / GATE CLOSED"));
 assert.ok(ui.includes("ONLINE / GATE CLOSED"));
});

test("Control Center requires a verified TOTP challenge before AAL2 owner access", async () => {
 const ui=await readFile(new URL("../vinterro-one-control-center-web/index.ts",import.meta.url),"utf8");
 assert.ok(ui.includes("/auth/v1/factors"));
 assert.ok(ui.includes("/challenge"));
 assert.ok(ui.includes("/verify"));
 assert.ok(ui.includes("status===") && ui.includes("verified"));
 assert.ok(ui.includes("jwtClaims().aal===") && ui.includes("aal2"));
 assert.ok(ui.includes("AAL2 için önce MFA etkinleştirilmeli."));
});

test("Control Center HTML keeps the TOTP flow inside the compiled HTML string", async () => {
 const ui=await readFile(new URL("../vinterro-one-control-center-web/index.ts",import.meta.url),"utf8");
 assert.equal(ui.split("\n").length,2);
 assert.ok(ui.includes("\\nasync function authRequest"));
 assert.ok(ui.includes("verifyMfa"));
});

test("Control Center preserves Turkish UTF-8 UI text without mojibake", async () => {
 const ui=await readFile(new URL("../vinterro-one-control-center-web/index.ts",import.meta.url),"utf8");
 assert.ok(ui.includes("Canlı ajan kayıtları"));
 assert.ok(ui.includes("GİRİŞ YAP"));
 assert.ok(ui.includes("Authenticator doğrulama kodu"));
 assert.ok(!ui.includes("CanlÄ±"));
 assert.ok(!ui.includes("Ã‡IKI"));
});

test("Control Center backend enforces AAL2 before creating service-role access", async () => {
 const api=await readFile(new URL("../vinterro-one-control-center/index.ts",import.meta.url),"utf8");
 const claims=api.indexOf("auth.auth.getClaims(token)");
 const aal2=api.indexOf('claims.aal !== "aal2"');
 const service=api.indexOf("createClient(URL, SERVICE");
 assert.ok(claims>=0 && claims<aal2 && aal2<service);
 assert.ok(api.includes('error: "owner_aal2_required"'));
 assert.ok(api.includes("claims?.sub !== user.id"));
});
test("Control Center overview does not aggregate the global unscoped sales task queue", async () => {
 const api=await readFile(new URL("../vinterro-one-control-center/index.ts",import.meta.url),"utf8");
 assert.ok(!api.includes("vinterro_sales_super_agent_tasks"));
 assert.ok(!api.includes("sales_tasks:grouped"));
});
