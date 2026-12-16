import {createHmac,randomUUID,timingSafeEqual} from "node:crypto";
import {setTimeout as sleep} from "node:timers/promises";

const PATH="/bridge/v33/heartbeat";
const MAX_BODY=1024;
const WINDOW_MS=60_000;
const DEFAULT_INTERVAL_MS=30_000;

export function canonicalBody(value){return JSON.stringify(value);}
function validBridgeKey(key){return typeof key==="string"&&/^[a-f0-9]{64}$/.test(key);}
function decodeBridgeKey(key){if(!validBridgeKey(key))throw new Error("bridge_key_invalid");return Buffer.from(key,"hex");}
export function requestSignature(key,ts,body){return createHmac("sha256",decodeBridgeKey(key)).update("vinterro-bridge-v33\nPOST\n"+PATH+"\n"+ts+"\n"+body).digest("hex");}
export function responseSignature(key,ts,body){return createHmac("sha256",decodeBridgeKey(key)).update("vinterro-bridge-v33\nRESPONSE\n"+PATH+"\n"+ts+"\n"+body).digest("hex");}
export function verifyResponse({key,headers,body,now=Date.now()}){
 if(!validBridgeKey(key))return false;
 const ts=headers.get("x-bridge-response-timestamp"),sig=headers.get("x-bridge-response-signature");
 if(!/^\d{13}$/.test(ts||"")||Math.abs(now-Number(ts))>WINDOW_MS||!/^[a-f0-9]{64}$/.test(sig||"")||typeof body!=="string"||Buffer.byteLength(body)>MAX_BODY)return false;
 const expected=Buffer.from(responseSignature(key,ts,body),"hex"),actual=Buffer.from(sig,"hex");
 return expected.length===actual.length&&timingSafeEqual(expected,actual);
}
export function makeHeartbeat({key,workerId,now=Date.now(),nonce=randomUUID()}){
 if(!validBridgeKey(key))throw new Error("bridge_key_invalid");
 if(typeof workerId!=="string"||!/^[a-z0-9][a-z0-9-]{2,62}$/.test(workerId))throw new Error("worker_id_invalid");
 const ts=String(now);
 const body=canonicalBody({worker_id:workerId,nonce,mode:"review-only",sent_at:ts,protocol:33});
 return {body,headers:{"content-type":"application/json","content-length":String(Buffer.byteLength(body)),"x-bridge-timestamp":ts,"x-bridge-nonce":nonce,"x-bridge-signature":requestSignature(key,ts,body)}};
}
export async function sendHeartbeat({origin,key,workerId,fetchImpl=fetch,now=Date.now()}){
 const url=new URL(PATH,origin);
 if(url.protocol!=="https:"||url.hostname!=="draganddrop-support-pg-qa-q3pm.onrender.com"||url.username||url.password||url.search||url.hash)throw new Error("gateway_origin_denied");
 const req=makeHeartbeat({key,workerId,now});
 const res=await fetchImpl(url,{method:"POST",redirect:"error",cache:"no-store",headers:req.headers,body:req.body,signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw new Error("gateway_http_"+res.status);
 const text=await res.text();
 if(!verifyResponse({key,headers:res.headers,body:text,now:Date.now()}))throw new Error("gateway_response_signature_invalid");
 const data=JSON.parse(text);
 if(data.state!=="heartbeat_recorded"||data.worker_id!==workerId||data.mode!=="review-only"||data.execution!==false||data.db_recorded!==true)throw new Error("gateway_receipt_invalid");
 return data;
}
export async function runOnce({env=process.env,fetchImpl=fetch,onEvent=()=>{}}={}) {
 if(env.VINTERRO_LIFECYCLE_BRIDGE_ENABLED!=="true")return {state:"disabled",ticks:0};
 const origin=env.VINTERRO_RENDER_GATEWAY_URL,key=env.VINTERRO_BRIDGE_HMAC_KEY,workerId=env.VINTERRO_WORKER_ID||"vinterro-sdk-staging";
 if(!origin||!validBridgeKey(key))throw new Error("bridge_configuration_missing");
 const receipt=await sendHeartbeat({origin,key,workerId,fetchImpl});
 onEvent({state:"heartbeat_recorded",tick:1,receipt_id:receipt.receipt_id,execution:false});
 return {state:"completed",ticks:1,receipt};
}
export async function runBridge({env=process.env,fetchImpl=fetch,signal,intervalMs=DEFAULT_INTERVAL_MS,onEvent=()=>{},delay=sleep}={}){
 if(env.VINTERRO_LIFECYCLE_BRIDGE_ENABLED!=="true"){
  onEvent({state:"disabled",execution:false});
  if(signal){await new Promise(resolve=>{if(signal.aborted)return resolve();signal.addEventListener("abort",resolve,{once:true});});}
  return {state:"disabled",ticks:0};
 }
 const origin=env.VINTERRO_RENDER_GATEWAY_URL,key=env.VINTERRO_BRIDGE_HMAC_KEY,workerId=env.VINTERRO_WORKER_ID||"vinterro-sdk-staging";
 if(!origin||!validBridgeKey(key))throw new Error("bridge_configuration_missing");
 if(!Number.isSafeInteger(intervalMs)||intervalMs<15000)throw new Error("bridge_interval_invalid");
 let ticks=0,failures=0;
 while(!signal?.aborted){
  try{
   const receipt=await sendHeartbeat({origin,key,workerId,fetchImpl});
   ticks++;failures=0;
   onEvent({state:"heartbeat_recorded",tick:ticks,receipt_id:receipt.receipt_id,execution:false});
   await delay(intervalMs,undefined,{signal});
  }catch(error){
   if(signal?.aborted)break;
   failures=Math.min(8,failures+1);
   const wait=Math.min(300000,intervalMs*2**(failures-1));
   onEvent({state:"heartbeat_failed",failures,retry_in_ms:wait,reason:error instanceof Error?error.message:"unknown",execution:false});
   try{await delay(wait,undefined,{signal});}catch{if(signal?.aborted)break;throw error;}
  }
 }
 return {state:"stopped",ticks};
}
if(import.meta.url===new URL(process.argv[1]||"", "file://").href){
 const controller=new AbortController();
 process.once("SIGTERM",()=>controller.abort());process.once("SIGINT",()=>controller.abort());
 try{
  const event=e=>console.log(JSON.stringify(e));
  const result=process.argv.includes("--once")
   ?await runOnce({onEvent:event})
   :await runBridge({signal:controller.signal,onEvent:event});
  console.log(JSON.stringify(result));
 }catch(e){console.error(JSON.stringify({state:"blocked",reason:e instanceof Error?e.message:"unknown",execution:false}));process.exitCode=1;}
}
