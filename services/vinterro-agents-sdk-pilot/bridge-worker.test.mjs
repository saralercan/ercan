import {test} from "node:test";
import {createHmac} from "node:crypto";
import assert from "node:assert/strict";
import {makeHeartbeat,requestSignature,responseSignature,sendHeartbeat,runBridge,runOnce,verifyResponse} from "./bridge-worker.mjs";

const KEY="a".repeat(64),WORKER="vinterro-sdk-staging";
test("heartbeat signs method path timestamp and exact body",()=>{
 const h=makeHeartbeat({key:KEY,workerId:WORKER,now:1764930000000,nonce:"00000000-0000-4000-8000-000000000001"});
 const data=JSON.parse(h.body);
 assert.equal(data.mode,"review-only");assert.equal(data.protocol,33);assert.equal(data.worker_id,WORKER);
 assert.equal(h.headers["x-bridge-signature"],requestSignature(KEY,h.headers["x-bridge-timestamp"],h.body));
});
test("invalid worker and weak key fail closed",()=>{
 assert.throws(()=>makeHeartbeat({key:"short",workerId:WORKER}),/bridge_key_invalid/);
 assert.throws(()=>makeHeartbeat({key:KEY,workerId:"../admin"}),/worker_id_invalid/);
});
test("gateway only permits the pinned HTTPS origin",async()=>{
 await assert.rejects(()=>sendHeartbeat({origin:"http://draganddrop-support-pg-qa-q3pm.onrender.com",key:KEY,workerId:WORKER}),/gateway_origin_denied/);
 await assert.rejects(()=>sendHeartbeat({origin:"https://example.com",key:KEY,workerId:WORKER}),/gateway_origin_denied/);
});
test("signed gateway response binds worker, receipt and review-only mode",async()=>{
 const fetchImpl=async(_url,init)=>{
  const request=JSON.parse(init.body);assert.equal(request.mode,"review-only");assert.equal(request.protocol,33);
  const now=String(Date.now());
  const body=JSON.stringify({state:"heartbeat_recorded",receipt_id:"00000000-0000-4000-8000-000000000001",worker_id:WORKER,mode:"review-only",execution:false,db_recorded:true});
  return new Response(body,{status:200,headers:{"x-bridge-response-timestamp":now,"x-bridge-response-signature":responseSignature(KEY,now,body)}});
 };
 const out=await sendHeartbeat({origin:"https://draganddrop-support-pg-qa-q3pm.onrender.com",key:KEY,workerId:WORKER,fetchImpl});
 assert.equal(out.state,"heartbeat_recorded");assert.equal(out.execution,false);
});
test("response signature binds the heartbeat route",()=>{
 const body="{\"ok\":true}",ts="1764930000000";
 const expected=createHmac("sha256",Buffer.from(KEY,"hex")).update(["vinterro-bridge-v33","RESPONSE","/bridge/v33/heartbeat",ts,body].join(String.fromCharCode(10))).digest("hex");
 assert.equal(responseSignature(KEY,ts,body),expected);
});
test("tampered response signature is rejected",()=>{
 const body='{"state":"heartbeat_recorded"}',now=String(Date.now());
 assert.equal(verifyResponse({key:KEY,headers:new Headers({"x-bridge-response-timestamp":now,"x-bridge-response-signature":"0".repeat(64)}),body}),false);
});
test("disabled mode sends no network requests",async()=>{
 const controller=new AbortController();controller.abort();let calls=0;
 const result=await runBridge({env:{VINTERRO_LIFECYCLE_BRIDGE_ENABLED:"false"},fetchImpl:async()=>{calls++;throw Error("should_not_call");},signal:controller.signal});
 assert.deepEqual(result,{state:"disabled",ticks:0});assert.equal(calls,0);
});

test("one-shot mode stays disabled and makes no network request by default",async()=>{
 let calls=0;
 const result=await runOnce({env:{VINTERRO_LIFECYCLE_BRIDGE_ENABLED:"false"},fetchImpl:async()=>{calls++;throw Error("unexpected");}});
 assert.deepEqual(result,{state:"disabled",ticks:0});assert.equal(calls,0);
});
test("one-shot mode sends exactly one signed heartbeat and returns",async()=>{
 let calls=0;
 const fetchImpl=async(_url,init)=>{
  calls++;
  const now=String(Date.now());
  const body=JSON.stringify({state:"heartbeat_recorded",receipt_id:"00000000-0000-4000-8000-000000000001",worker_id:WORKER,mode:"review-only",execution:false,db_recorded:true});
  return new Response(body,{status:200,headers:{"x-bridge-response-timestamp":now,"x-bridge-response-signature":responseSignature(KEY,now,body)}});
 };
 const result=await runOnce({env:{VINTERRO_LIFECYCLE_BRIDGE_ENABLED:"true",VINTERRO_RENDER_GATEWAY_URL:"https://draganddrop-support-pg-qa-q3pm.onrender.com",VINTERRO_BRIDGE_HMAC_KEY:KEY,VINTERRO_WORKER_ID:WORKER},fetchImpl});
 assert.equal(result.state,"completed");assert.equal(result.ticks,1);assert.equal(calls,1);
});

test("request HMAC matches Render Python bytes.fromhex contract",()=>{
 const ts="1764930000000",body='{"mode":"review-only"}';
 const msg=["vinterro-bridge-v33","POST","/bridge/v33/heartbeat",ts,body].join("\n");
 const expected=createHmac("sha256",Buffer.from(KEY,"hex")).update(msg).digest("hex");
 assert.equal(requestSignature(KEY,ts,body),expected);
 assert.notEqual(requestSignature(KEY,ts,body),createHmac("sha256",KEY).update(msg).digest("hex"));
});
test("invalid hexadecimal keys fail closed",()=>{
 for(const key of ["z".repeat(64),"a".repeat(63),"a".repeat(65),"A".repeat(64)]){
  assert.throws(()=>makeHeartbeat({key,workerId:WORKER}),/bridge_key_invalid/);
  assert.equal(verifyResponse({key,headers:new Headers(),body:"{}"}),false);
 }
});
