
const OWNER_EMAIL_HASHES = new Set([
  '560c6c2879a2084c35e78377bb800a09e30a9dcc9fc60cf6083a317e59a5454c',
  '35d039ff6d0697e6667a66c13c8d03e55dc5a8e27f85180fb88e2b05352a97a4',
])
async function isAuthorizedOwner(user: any) {
  const email = String(user?.email || '').trim().toLowerCase()
  if (!email) return false
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email))
  const hash = Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, '0')).join('')
  return OWNER_EMAIL_HASHES.has(hash)
}

import { createClient } from 'npm:@supabase/supabase-js@2.112.2'
const URL=Deno.env.get('SUPABASE_URL')??'', ANON=Deno.env.get('SUPABASE_ANON_KEY')??'', SERVICE=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??''
const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json'}
const J=(x:unknown,s=200)=>new Response(JSON.stringify(x),{status:s,headers:H}); const now=()=>new Date().toISOString()
async function org(c:any){const {data,error}=await c.from('ercan_os_memberships').select('organization_id,role').limit(1);if(error)throw error;if(!data?.length)throw new Error('No organization membership');return data[0]}
async function pol(c:any,o:string,a:string){const {data}=await c.from('ercan_os_policies').select('decision').eq('organization_id',o).eq('action',a).eq('enabled',true).maybeSingle();return data?.decision??(a.startsWith('production.')?'approval_required':'allow')}
async function secret(a:any,cred:any){if(!cred?.secret_id)return null;const {data,error}=await a.rpc('ercan_os_vault_get_secret',{p_secret_id:cred.secret_id});if(error)throw error;return data as string|null}
async function call(a:any,c:any,s:string|null,op:string,args:any={}){let u=c.endpoint||'',m='GET',b:any=undefined;const h:any={'Accept':'application/json','User-Agent':'ERCAN-OS/1.0'}
 if(c.provider==='openai'){h.Authorization=`Bearer ${s||''}`;if(op==='responses.probe'){m='POST';u='https://api.openai.com/v1/responses';h['Content-Type']='application/json';b=JSON.stringify({model:'gpt-5.6-sol',input:'Return OK.',max_output_tokens:16,store:false})}else{u='https://api.openai.com/v1/models/gpt-5.6-sol'}}
 else if(c.provider==='github'){h.Authorization=`Bearer ${s||''}`;h['X-GitHub-Api-Version']='2022-11-28';h['Content-Type']='application/json';if(op==='viewer')u='https://api.github.com/user';else if(op==='repos')u=`https://api.github.com/user/repos?per_page=${Math.min(Number(args.limit||30),100)}&sort=updated`;else if(op==='repo')u=`https://api.github.com/repos/${encodeURIComponent(args.owner||'')}/${encodeURIComponent(args.repo||'')}`;else if(op==='branch.create'){m='POST';u=`https://api.github.com/repos/${args.owner}/${args.repo}/git/refs`;b=JSON.stringify({ref:`refs/heads/${args.branch}`,sha:args.sha})}else if(op==='file.put'){if(['main','master'].includes(String(args.branch||'').toLowerCase()))throw new Error('Direct production branch write forbidden');m='PUT';u=`https://api.github.com/repos/${args.owner}/${args.repo}/contents/${args.path.split('/').map(encodeURIComponent).join('/')}`;b=JSON.stringify({message:args.message||'ERCAN OS workspace change',content:btoa(unescape(encodeURIComponent(args.content||''))),branch:args.branch,sha:args.sha||undefined})}else if(op==='pr.create'){m='POST';u=`https://api.github.com/repos/${args.owner}/${args.repo}/pulls`;b=JSON.stringify({title:args.title,head:args.head,base:args.base||'main',body:args.body||''})}else throw new Error('Unsupported GitHub operation')}
 else if(c.provider==='shopify'){u=u.replace(/\/$/,'');h['X-Shopify-Access-Token']=s||'';h['Content-Type']='application/json';
  const gql=(query:string,variables:any={})=>{m='POST';u+=`/admin/api/2026-07/graphql.json`;b=JSON.stringify({query,variables})}
  if(op==='shop')gql(`query VinterroOneShop { shop { name myshopifyDomain currencyCode primaryDomain { url host } plan { displayName } } currentAppInstallation { accessScopes { handle } } }`)
  else if(op==='products')gql(`query VinterroOneProducts($first:Int!){ products(first:$first,sortKey:UPDATED_AT,reverse:true){ nodes { id title handle vendor productType status totalInventory updatedAt priceRangeV2 { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } } } pageInfo { hasNextPage endCursor } } }`,{first:Math.min(Math.max(Number(args.limit||20),1),250)})
  else if(op==='commerce.snapshot'){
    const days=Math.min(Math.max(Number(args.days||30),1),366),orderLimit=Math.min(Math.max(Number(args.order_limit||100),1),250),productLimit=Math.min(Math.max(Number(args.product_limit||100),1),250),customerLimit=Math.min(Math.max(Number(args.customer_limit||100),1),250)
    const since=new Date(Date.now()-days*86400000).toISOString().slice(0,10)
    const salesTrend=`FROM sales SHOW total_sales, orders, average_order_value TIMESERIES day WITH TOTALS SINCE -${days}d UNTIL today ORDER BY day ASC LIMIT 400`
    const channelMix=`FROM sales SHOW total_sales, orders GROUP BY sales_channel SINCE -${days}d UNTIL today ORDER BY total_sales DESC LIMIT 30`
    const productSales=`FROM sales SHOW total_sales, orders GROUP BY product_vendor, product_title SINCE -${days}d UNTIL today ORDER BY total_sales DESC LIMIT 100`
    const customerSummary=`FROM customers SHOW new_customer_records TIMESERIES day WITH TOTALS SINCE -${days}d UNTIL today ORDER BY day ASC LIMIT 400`
    const sessionSummary=`FROM sessions SHOW sessions, conversion_rate, added_to_cart_rate, reached_checkout_rate TIMESERIES day WITH TOTALS SINCE -${days}d UNTIL today ORDER BY day ASC LIMIT 400`
    gql(`query VinterroOneCommerce($orders:Int!,$products:Int!,$customers:Int!,$orderQuery:String!,$salesTrend:String!,$channelMix:String!,$productSales:String!,$customerSummary:String!,$sessionSummary:String!){
      shop { name myshopifyDomain currencyCode primaryDomain { url host } }
      currentAppInstallation { accessScopes { handle } }
      orders(first:$orders,sortKey:CREATED_AT,reverse:true,query:$orderQuery){ nodes { id name createdAt updatedAt displayFinancialStatus displayFulfillmentStatus currentTotalPriceSet { shopMoney { amount currencyCode } } totalRefundedSet { shopMoney { amount currencyCode } } customer { id } lineItems(first:30){ nodes { title quantity vendor product { id vendor } } } } pageInfo { hasNextPage endCursor } }
      products(first:$products,sortKey:UPDATED_AT,reverse:true){ nodes { id title handle vendor productType status totalInventory createdAt updatedAt priceRangeV2 { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } } } pageInfo { hasNextPage endCursor } }
      customers(first:$customers,sortKey:UPDATED_AT,reverse:true){ nodes { id createdAt updatedAt numberOfOrders amountSpent { amount currencyCode } } pageInfo { hasNextPage endCursor } }
      salesTrend:shopifyqlQuery(query:$salesTrend){ tableData { columns { name dataType displayName } rows } parseErrors }
      channelMix:shopifyqlQuery(query:$channelMix){ tableData { columns { name dataType displayName } rows } parseErrors }
      productSales:shopifyqlQuery(query:$productSales){ tableData { columns { name dataType displayName } rows } parseErrors }
      customerSummary:shopifyqlQuery(query:$customerSummary){ tableData { columns { name dataType displayName } rows } parseErrors }
      sessionSummary:shopifyqlQuery(query:$sessionSummary){ tableData { columns { name dataType displayName } rows } parseErrors }
    }`,{orders:orderLimit,products:productLimit,customers:customerLimit,orderQuery:`created_at:>=${since}`,salesTrend,channelMix,productSales,customerSummary,sessionSummary})
  }
  else if(op==='product.update'){m='PUT';u+=`/admin/api/2026-07/products/${encodeURIComponent(args.product_id)}.json`;b=JSON.stringify({product:{id:args.product_id,...args.patch}})}
  else throw new Error('Unsupported Shopify operation')}
 else if(c.provider==='instagram'){u=(u||'https://graph.instagram.com').replace(/\/$/,'');h.Authorization=`Bearer ${s||''}`;h['Content-Type']='application/json';const gv=String(c.config?.graph_version||'').trim().replace(/^\/+|\/+$/g,''),root=gv?`${u}/${gv}`:u,aid=String(args.sender_id||c.config?.instagram_user_id||c.config?.account_id||'').trim();if(!aid)throw new Error('Instagram sender account id is required');if(op==='profile'){u=`${root}/${encodeURIComponent(aid)}?fields=id,username`}else if(op==='conversations'){const limit=Math.min(Math.max(Number(args.limit||25),1),100);u=`${root}/${encodeURIComponent(aid)}/conversations?fields=id,participants,updated_time&limit=${limit}`}else if(op==='dm.send'){const rid=String(args.recipient_id||'').trim(),text=String(args.text||'').trim();if(!rid)throw new Error('recipient_id is required; username guessing is not allowed');if(!text)throw new Error('text is required');if(text.length>1000)throw new Error('Instagram DM text exceeds 1000 characters');m='POST';u=`${root}/${encodeURIComponent(aid)}/messages`;b=JSON.stringify({recipient:{id:rid},message:{text}})}else throw new Error('Unsupported Instagram operation')}
 else if(c.provider==='wordpress'){u=u.replace(/\/$/,'');if(s)h.Authorization='Basic '+btoa(s);h['Content-Type']='application/json';if(op==='site')u+='/wp-json/';else if(op==='posts')u+=`/wp-json/wp/v2/posts?per_page=${Math.min(Number(args.limit||10),100)}`;else if(op==='me')u+='/wp-json/wp/v2/users/me?context=edit';else if(op==='post.update'){m='POST';u+=`/wp-json/wp/v2/${args.type||'posts'}/${encodeURIComponent(args.post_id)}`;b=JSON.stringify(args.patch||{})}else throw new Error('Unsupported WordPress operation')}
 else if(c.kind==='mcp'||c.provider==='mcp'||c.provider==='importyeti'){m='POST';h['Content-Type']='application/json';h['Accept']='application/json, text/event-stream';if(s)h.Authorization=`Bearer ${s}`;b=JSON.stringify({jsonrpc:'2.0',id:crypto.randomUUID(),method:op==='tools/call'?'tools/call':'tools/list',params:op==='tools/call'?{name:args.name,arguments:args.arguments||{}}:{}})}
 else throw new Error('Unsupported provider')
 const t=Date.now(),r=await fetch(u,{method:m,headers:h,body:b,signal:AbortSignal.timeout(25000)}),tx=await r.text();let d:any;try{d=tx?JSON.parse(tx):{}}catch{if((c.kind==='mcp'||c.provider==='mcp'||c.provider==='importyeti')&&tx.includes('data:')){const lines=tx.split(/\r?\n/).filter((line:string)=>line.startsWith('data:')).map((line:string)=>line.slice(5).trim()).filter(Boolean);let parsed:any=null;for(const line of lines){try{parsed=JSON.parse(line)}catch{}}d=parsed||{text:tx.slice(0,12000)}}else d={text:tx.slice(0,12000)}}return{ok:r.ok,status:r.status,data:d,latency_ms:Date.now()-t}}

function b64uEncode(value:string){const bytes=new TextEncoder().encode(value);let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64uDecode(value:string){const b64=value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4);const raw=atob(b64);const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new TextDecoder().decode(bytes)}
async function hmacHex(secretValue:string,value:string){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secretValue),{name:'HMAC',hash:'SHA-256'},false,['sign']);const sig=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value));return Array.from(new Uint8Array(sig)).map(b=>b.toString(16).padStart(2,'0')).join('')}
async function instagramConnector(a:any,o:string,connectorId?:string){
 let q=a.from('ercan_os_connectors').select('*').eq('organization_id',o).eq('provider','instagram')
 if(connectorId)q=q.eq('id',connectorId)
 else q=q.eq('name','Instagram Direct — @vinterro.digital')
 const {data,error}=await q.maybeSingle()
 if(error)throw error
 if(!data)throw new Error('Instagram Direct connector not found for selected account')
 return data
}
async function credentialById(a:any,o:string,id:string|null|undefined){if(!id)return null;const {data,error}=await a.from('ercan_os_credentials').select('*').eq('id',id).eq('organization_id',o).maybeSingle();if(error)throw error;return data}
async function storeVaultCredential(a:any,o:string,userId:string,name:string,provider:string,value:string,metadata:any={}){const vn='ercan-os/'+o+'/'+provider+'/'+crypto.randomUUID(),{data:sid,error:ve}=await a.rpc('ercan_os_vault_store_secret',{p_name:vn,p_secret:value,p_description:name});if(ve)throw ve;const {data:cr,error:ce}=await a.from('ercan_os_credentials').insert({organization_id:o,name,provider,secret_id:sid,metadata,created_by:userId}).select().single();if(ce)throw ce;return cr}
async function fetchJson(url:string,init:any={}){const r=await fetch(url,{...init,signal:AbortSignal.timeout(25000)}),t=await r.text();let d:any;try{d=t?JSON.parse(t):{}}catch{d={text:t.slice(0,3000)}};if(!r.ok)throw new Error(d?.error_message||d?.error?.message||d?.error||('HTTP '+r.status));return d}
async function connector(a:any,o:string,id:string){const {data,error}=await a.from('ercan_os_connectors').select('*').eq('id',id).eq('organization_id',o).single();if(error)throw error;return data}
async function runConnector(uc:any,a:any,o:string,id:string,op:string,args:any,action:string,runId?:string){const c=await connector(a,o,id);if(c.status==='disabled')return{ok:false,skipped:true,disabled:true,error:'Connector is disabled',connector:{id:c.id,name:c.name,provider:c.provider}};const decision=await pol(uc,o,action);if(decision==='deny')return{blocked:true,decision};if(decision==='approval_required'){const {data:ap,error}=await uc.from('ercan_os_approvals').insert({organization_id:o,run_id:runId||null,action,risk:'high',status:'pending',requested_by:(await uc.auth.getUser()).data.user?.id,payload:{connector_id:id,operation:op,arguments:args}}).select().single();if(error)throw error;return{approval_required:true,decision,approval:ap}}
 let cr:any=null;if(c.credential_id){const {data}=await a.from('ercan_os_credentials').select('*').eq('id',c.credential_id).eq('organization_id',o).single();cr=data}const s=await secret(a,cr),res=await call(a,c,s,op,args),openAIBilling=c.provider==='openai'&&!res.ok&&/credit_balance_exhausted|insufficient_quota|no credits remaining|organization_(usage|spend)_limit_exceeded|project_spend_limit_exceeded/i.test(JSON.stringify(res.data||{})),preserveOpenAIBilling=c.provider==='openai'&&op==='model'&&c.status==='error'&&/credit_balance_exhausted|insufficient_quota|no credits remaining|organization_(usage|spend)_limit_exceeded|project_spend_limit_exceeded/i.test(String(c.last_error||'')),nextStatus=res.ok?(preserveOpenAIBilling?'error':'connected'):'error',errorMessage=res.ok?(preserveOpenAIBilling?c.last_error:null):(openAIBilling?`${res.data?.error?.code||res.data?.error?.type||'openai_billing_required'}: ${res.data?.error?.message||'OpenAI API billing required'}`:`HTTP ${res.status}`);await a.from('ercan_os_tool_calls').insert({organization_id:o,run_id:runId||null,connector_id:id,tool_name:`${c.provider}.${op}`,input:args||{},output:res.data||{},status:res.ok?'success':'error',latency_ms:res.latency_ms});await a.from('ercan_os_connectors').update({status:nextStatus,last_checked_at:now(),last_error:errorMessage}).eq('id',id).eq('organization_id',o);return{...res,billing_required:openAIBilling,connector:{id:c.id,name:c.name,provider:c.provider}}}
Deno.serve(async(req)=>{if(req.method==='OPTIONS')return new Response('ok',{headers:H});if(req.method!=='POST')return J({error:'POST only'},405);try{const ah=req.headers.get('Authorization')||'',uc=createClient(URL,ANON,{global:{headers:{Authorization:ah}}}),a=createClient(URL,SERVICE,{auth:{persistSession:false,autoRefreshToken:false}}),{data:{user},error:ue}=await uc.auth.getUser();if(ue||!user)return J({error:'Unauthorized'},401);if(!(await isAuthorizedOwner(user)))return J({error:'Forbidden'},403);const b=await req.json().catch(()=>({})),x=b.action||'setup_status',mem=await org(uc),o=mem.organization_id
 if(x==='setup_status'){const [{data:cs},{data:ws},{data:ec},{data:incs}]=await Promise.all([uc.from('ercan_os_connectors').select('id,name,provider,kind,endpoint,status,last_error,credential_id,capabilities,config,last_checked_at').eq('organization_id',o),uc.from('ercan_os_workflows').select('id,name,slug,status').eq('organization_id',o),uc.from('ercan_os_eval_cases').select('id').eq('organization_id',o).eq('enabled',true),uc.from('ercan_os_incidents').select('id').eq('organization_id',o).neq('status','resolved')]);const required=['openai','github','shopify','wordpress'],by=(p:string)=>(cs||[]).filter((z:any)=>z.provider===p),missing=required.filter(p=>!by(p).some((z:any)=>z.status==='connected'));return J({ok:true,organization_id:o,role:mem.role,workflows:ws||[],eval_cases:(ec||[]).length,open_incidents:(incs||[]).length,connectors:cs||[],missing_required:missing,ready:missing.length===0})}
 if(x==='connect_tool'){const provider=String(b.provider||''),name=String(b.name||provider),sec=String(b.secret||'');if(!provider||!sec)return J({error:'provider and secret required'},400);const vn=`ercan-os/${o}/${provider}/${crypto.randomUUID()}`,{data:sid,error:ve}=await a.rpc('ercan_os_vault_store_secret',{p_name:vn,p_secret:sec,p_description:`ERCAN OS ${provider}`});if(ve)throw ve;let {data:cr,error:ce}=await a.from('ercan_os_credentials').insert({organization_id:o,name,provider,secret_id:sid,metadata:b.metadata||{},created_by:user.id}).select().single();if(ce)throw ce;let q=a.from('ercan_os_connectors').select('*').eq('organization_id',o).eq('provider',provider);if(b.connector_id)q=q.eq('id',b.connector_id);const {data:c}=await q.order('created_at').limit(1).maybeSingle();if(!c)return J({error:'Connector definition not found',credential:{id:cr.id,name:cr.name}},404);await a.from('ercan_os_connectors').update({credential_id:cr.id,endpoint:b.endpoint||c.endpoint,status:'pending'}).eq('id',c.id);let op=provider==='openai'?'responses.probe':provider==='github'?'viewer':provider==='shopify'?'shop':provider==='instagram'?'profile':provider==='wordpress'?'me':c.kind==='mcp'?'tools/list':'test';const test=await runConnector(uc,a,o,c.id,op,{},'read');return J({ok:!!test.ok,credential:{id:cr.id,name:cr.name},test},test.ok?200:400)}

 if(x==='instagram_oauth_status'){
  const c=await instagramConnector(a,o,String(b.connector_id||'')||undefined),cfg=c.config||{}
  return J({ok:true,connector:{id:c.id,name:c.name,status:c.status,credential_connected:!!c.credential_id,username:cfg.username||null,account_id:cfg.instagram_user_id||cfg.account_id||null,workspace_id:cfg.workspace_id||null},app_configured:!!(cfg.app_id&&cfg.app_secret_credential_id),redirect_uri:cfg.oauth_redirect_uri||null,scopes:cfg.oauth_scopes||['instagram_business_basic','instagram_business_manage_messages']})
 }
 if(x==='instagram_oauth_configure'){
  const c=await instagramConnector(a,o,String(b.connector_id||'')||undefined),appId=String(b.app_id||'').trim(),appSecret=String(b.app_secret||'').trim(),redirectUri=String(b.redirect_uri||'').trim(),cfg=c.config||{}
  if(!/^\\d{5,}$/.test(appId))return J({error:'Valid Meta App ID required'},400)
  if(appSecret.length<12)return J({error:'Valid Meta App Secret required'},400)
  if(!/^https:\\/\\//i.test(redirectUri))return J({error:'HTTPS redirect_uri required'},400)
  const workspaceId=String(cfg.workspace_id||'')
  if(!workspaceId)return J({error:'Instagram connector is missing its workspace binding'},409)
  const {data:workspace,error:workspaceError}=await a.from('social_os_workspaces').select('id,ercan_project_id').eq('ercan_project_id',workspaceId).maybeSingle()
  if(workspaceError)throw workspaceError
  if(!workspace)return J({error:'Instagram workspace binding could not be verified'},409)
  const username=String(cfg.username||'unknown').replace(/^@/,'')
  const cr=await storeVaultCredential(a,o,user.id,'Instagram Meta App Secret — @'+username,'instagram_app_secret',appSecret,{app_id:appId,redirect_uri:redirectUri,connector_id:c.id,workspace_id:workspaceId})
  const scopes=Array.isArray(cfg.oauth_scopes)&&cfg.oauth_scopes.length?cfg.oauth_scopes:['instagram_business_basic','instagram_business_manage_messages']
  const nextCfg={...cfg,app_id:appId,app_secret_credential_id:cr.id,oauth_redirect_uri:redirectUri,oauth_scopes:scopes,oauth_provider:'instagram_login'}
  await a.from('ercan_os_connectors').update({config:nextCfg,status:c.credential_id?'connected':'needs_authorization',updated_at:now()}).eq('id',c.id).eq('organization_id',o)
  return J({ok:true,configured:true,connector_id:c.id,redirect_uri:redirectUri,username:nextCfg.username,scopes})
 }
 if(x==='instagram_oauth_start'){
  const c=await instagramConnector(a,o,String(b.connector_id||'')||undefined),cfg=c.config||{},appId=String(cfg.app_id||''),redirectUri=String(b.redirect_uri||cfg.oauth_redirect_uri||'')
  if(!appId||!cfg.app_secret_credential_id)return J({error:'Instagram Meta App is not configured'},409)
  if(!redirectUri||redirectUri!==String(cfg.oauth_redirect_uri||''))return J({error:'redirect_uri mismatch'},400)
  const appCr=await credentialById(a,o,String(cfg.app_secret_credential_id)),appSecret=await secret(a,appCr)
  if(!appSecret)return J({error:'Instagram App Secret unavailable'},409)
  const payload=b64uEncode(JSON.stringify({uid:user.id,org:o,connector_id:c.id,workspace_id:String(cfg.workspace_id||''),exp:Date.now()+10*60*1000,nonce:crypto.randomUUID()}))
  const sig=await hmacHex(appSecret,payload),state=payload+'.'+sig
  const scope=(Array.isArray(cfg.oauth_scopes)?cfg.oauth_scopes:['instagram_business_basic','instagram_business_manage_messages']).join(',')
  const q=new URLSearchParams({enable_fb_login:'0',force_authentication:'1',client_id:appId,redirect_uri:redirectUri,response_type:'code',scope,state})
  return J({ok:true,authorize_url:'https://www.instagram.com/oauth/authorize?'+q.toString(),expires_in:600,username:cfg.username||null})
 }
 if(x==='instagram_oauth_exchange'){
  const code=String(b.code||'').trim(),state=String(b.state||'').trim()
  if(!code||!state)return J({error:'code and state required'},400)
  const parts=state.split('.')
  if(parts.length!==2)return J({error:'Invalid OAuth state'},400)
  let stateData:any={}
  try{stateData=JSON.parse(b64uDecode(parts[0]))}catch{return J({error:'Invalid OAuth state payload'},400)}
  const stateConnectorId=String(stateData.connector_id||b.connector_id||'')
  const c=await instagramConnector(a,o,stateConnectorId||undefined),cfg=c.config||{}
  const redirectUri=String(b.redirect_uri||cfg.oauth_redirect_uri||'')
  if(!redirectUri||redirectUri!==String(cfg.oauth_redirect_uri||''))return J({error:'redirect_uri mismatch'},400)
  const appCr=await credentialById(a,o,String(cfg.app_secret_credential_id||'')),appSecret=await secret(a,appCr)
  if(!appSecret)return J({error:'Instagram App Secret unavailable'},409)
  const expected=await hmacHex(appSecret,parts[0])
  if(expected!==parts[1])return J({error:'Invalid OAuth state signature'},400)
  if(stateData.uid!==user.id||stateData.org!==o||Number(stateData.exp||0)<Date.now())return J({error:'OAuth state expired or mismatched'},400)
  if(stateData.connector_id&&stateData.connector_id!==c.id)return J({error:'OAuth connector mismatch'},400)
  if(stateData.workspace_id&&stateData.workspace_id!==String(cfg.workspace_id||''))return J({error:'OAuth workspace mismatch'},400)
  const form=new URLSearchParams({client_id:String(cfg.app_id||''),client_secret:appSecret,grant_type:'authorization_code',redirect_uri:redirectUri,code})
  const short=await fetchJson('https://api.instagram.com/oauth/access_token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:form.toString()})
  const shortToken=String(short.access_token||'')
  if(!shortToken)return J({error:'Instagram access token missing'},502)
  let token=shortToken,expiresIn=Number(short.expires_in||3600)
  try{
   const longUrl=new URL('https://graph.instagram.com/access_token')
   longUrl.searchParams.set('grant_type','ig_exchange_token')
   longUrl.searchParams.set('client_secret',appSecret)
   longUrl.searchParams.set('access_token',shortToken)
   const long=await fetchJson(longUrl.toString())
   if(long?.access_token){token=String(long.access_token);expiresIn=Number(long.expires_in||5184000)}
  }catch(e){console.warn('Instagram long-lived token exchange failed',e)}
  const meUrl=new URL('https://graph.instagram.com/me')
  meUrl.searchParams.set('fields','id,username,account_type')
  meUrl.searchParams.set('access_token',token)
  const me=await fetchJson(meUrl.toString()),accountId=String(me.id||short.user_id||''),username=String(me.username||'')
  if(!accountId)return J({error:'Instagram account id missing'},502)
  const expectedUsername=String(cfg.username||'').replace(/^@/,'').trim().toLowerCase()
  if(expectedUsername&&username.toLowerCase()!==expectedUsername)return J({error:'Authorized Instagram account mismatch. Expected @'+expectedUsername+' but received @'+username+'. Sign in with the selected Drag&Drop account.'},409)
  const accountType=String(me.account_type||'').toUpperCase()
  if(accountType&& !['BUSINESS','MEDIA_CREATOR','CREATOR'].includes(accountType))return J({error:'Instagram professional account required. Convert the selected account to Business or Creator, then retry.'},409)
  const tokenCr=await storeVaultCredential(a,o,user.id,'Instagram Access Token — @'+(username||expectedUsername||'unknown'),'instagram',token,{account_id:accountId,username,account_type:accountType,expires_in:expiresIn,connected_at:now(),connector_id:c.id,workspace_id:String(cfg.workspace_id||'')})
  const expiresAt=new Date(Date.now()+Math.max(0,expiresIn)*1000).toISOString()
  const nextCfg={...cfg,instagram_user_id:accountId,account_id:accountId,username,account_type:accountType,token_expires_at:expiresAt}
  await a.from('ercan_os_connectors').update({credential_id:tokenCr.id,endpoint:'https://graph.instagram.com',status:'pending',config:nextCfg,last_checked_at:null,last_error:null,updated_at:now()}).eq('id',c.id).eq('organization_id',o)
  const test=await runConnector(uc,a,o,c.id,'profile',{sender_id:accountId},'read')
  if(test.ok){
   const workspaceId=String(cfg.workspace_id||'')
   const {data:w,error:workspaceError}=await a.from('social_os_workspaces').select('id,ercan_project_id').eq('ercan_project_id',workspaceId).maybeSingle()
   if(workspaceError)throw workspaceError
   if(!w)throw new Error('Instagram workspace binding could not be verified after OAuth')
   const scopes=Array.isArray(cfg.oauth_scopes)?cfg.oauth_scopes:[]
   const {error:connectionError}=await a.from('social_os_connections').upsert({workspace_id:w.id,provider:'instagram',external_account_id:accountId,external_account_name:username,source_mode:'oauth',is_metric_source:false,secret_reference:tokenCr.id,scopes,status:'connected',token_expires_at:expiresAt,last_synced_at:now(),last_error:null},{onConflict:'workspace_id,provider,external_account_id'})
   if(connectionError)throw connectionError
  }
  return J({ok:!!test.ok,connected:!!test.ok,connector_id:c.id,workspace_id:cfg.workspace_id||null,account:{id:accountId,username:username||null,account_type:me.account_type||null},expires_at:expiresAt,test},test.ok?200:502)
 }
 if(x==='request_connector_action')return J(await runConnector(uc,a,o,String(b.connector_id),String(b.operation),b.arguments||{},String(b.requested_action||'read'),b.run_id))
 if(x==='execute_approved_action'){const id=String(b.approval_id),{data:ap,error}=await uc.from('ercan_os_approvals').select('*').eq('id',id).eq('organization_id',o).single();if(error)throw error;if(ap.status!=='approved')return J({error:'Approval is not approved'},409);if(ap.execution_status==='success')return J({ok:true,idempotent:true,result:ap.execution_result});await uc.from('ercan_os_approvals').update({execution_status:'running'}).eq('id',id).eq('organization_id',o);const p=ap.payload||{},c=await connector(a,o,String(p.connector_id||''));let cr:any=null;if(c.credential_id){const {data}=await a.from('ercan_os_credentials').select('*').eq('id',c.credential_id).eq('organization_id',o).single();cr=data}const s=await secret(a,cr);try{const r=await call(a,c,s,String(p.operation),p.arguments||{});await a.from('ercan_os_tool_calls').insert({organization_id:o,run_id:ap.run_id||null,connector_id:c.id,tool_name:`${c.provider}.${p.operation}`,input:p.arguments||{},output:r.data||{},status:r.ok?'success':'error',latency_ms:r.latency_ms});await uc.from('ercan_os_approvals').update({execution_status:r.ok?'success':'error',executed_at:now(),execution_result:r}).eq('id',id).eq('organization_id',o);return J({ok:r.ok,result:r},r.ok?200:500)}catch(e){await uc.from('ercan_os_approvals').update({execution_status:'error',executed_at:now(),execution_result:{error:e instanceof Error?e.message:String(e)}}).eq('id',id).eq('organization_id',o);throw e}}
 if(x==='list_workflows'){const {data,error}=await uc.from('ercan_os_workflows').select('*,ercan_os_workflow_steps(*)').eq('organization_id',o).order('created_at');if(error)throw error;return J({ok:true,workflows:data||[]})}
 if(x==='start_workflow'){const {data:w,error}=await uc.from('ercan_os_workflows').select('*').eq('id',String(b.workflow_id)).eq('organization_id',o).single();if(error)throw error;const {data:r,error:re}=await uc.from('ercan_os_workflow_runs').insert({organization_id:o,workflow_id:w.id,project_id:b.project_id||w.project_id||null,status:'running',current_step:0,input:b.input||{},requested_by:user.id,started_at:now()}).select().single();if(re)throw re;return J({ok:true,workflow:w,workflow_run:r})}
 if(x==='next_workflow_step'){const {data:r,error}=await uc.from('ercan_os_workflow_runs').select('*').eq('id',String(b.workflow_run_id)).eq('organization_id',o).single();if(error)throw error;if(['success','error','blocked','cancelled'].includes(r.status))return J({ok:true,done:true,workflow_run:r});const pos=Number(r.current_step||0)+1,{data:s}=await uc.from('ercan_os_workflow_steps').select('*').eq('workflow_id',r.workflow_id).eq('position',pos).maybeSingle();if(!s){const {data:done}=await uc.from('ercan_os_workflow_runs').update({status:'success',completed_at:now(),updated_at:now()}).eq('id',r.id).select().single();return J({ok:true,done:true,workflow_run:done})}if(s.step_type==='approval'){const {data:ap,error:ae}=await uc.from('ercan_os_approvals').insert({organization_id:o,action:s.action,risk:'high',status:'pending',requested_by:user.id,payload:{workflow_run_id:r.id,workflow_step_id:s.id,step:s.name}}).select().single();if(ae)throw ae;const {data:sr}=await uc.from('ercan_os_workflow_step_runs').insert({organization_id:o,workflow_run_id:r.id,workflow_step_id:s.id,approval_id:ap.id,status:'awaiting_approval',input:r.input,started_at:now()}).select().single();await uc.from('ercan_os_workflow_runs').update({status:'awaiting_approval',current_step:pos,updated_at:now()}).eq('id',r.id);return J({ok:true,awaiting_approval:true,step:s,step_run:sr,approval:ap})}const {data:sr,error:se}=await uc.from('ercan_os_workflow_step_runs').insert({organization_id:o,workflow_run_id:r.id,workflow_step_id:s.id,status:'running',input:r.input,started_at:now()}).select().single();if(se)throw se;await uc.from('ercan_os_workflow_runs').update({current_step:pos,status:'running',updated_at:now()}).eq('id',r.id);return J({ok:true,step:s,step_run:sr,workflow_run:r})}
 if(x==='complete_workflow_step'){const id=String(b.step_run_id),status=b.status==='success'?'success':'error';const {data:sr,error}=await uc.from('ercan_os_workflow_step_runs').update({status,run_id:b.run_id||null,output:b.output||{},completed_at:now()}).eq('id',id).eq('organization_id',o).select().single();if(error)throw error;if(status==='error')await uc.from('ercan_os_workflow_runs').update({status:'error',output:b.output||{},completed_at:now(),updated_at:now()}).eq('id',sr.workflow_run_id);return J({ok:true,step_run:sr})}
 if(x==='resume_workflow'){const {data:r,error}=await uc.from('ercan_os_workflow_runs').select('*').eq('id',String(b.workflow_run_id)).eq('organization_id',o).single();if(error)throw error;const {data:sr}=await uc.from('ercan_os_workflow_step_runs').select('*').eq('workflow_run_id',r.id).eq('status','awaiting_approval').order('created_at',{ascending:false}).limit(1).maybeSingle();if(sr?.approval_id){const {data:ap}=await uc.from('ercan_os_approvals').select('*').eq('id',sr.approval_id).single();if(ap?.status!=='approved')return J({ok:false,awaiting_approval:true,approval:ap},409);await uc.from('ercan_os_workflow_step_runs').update({status:'success',output:{approval:'approved'},completed_at:now()}).eq('id',sr.id)}await uc.from('ercan_os_workflow_runs').update({status:'running',updated_at:now()}).eq('id',r.id);return J({ok:true,resumed:true})}
 if(x==='memory_put'){const {data,error}=await uc.from('ercan_os_memories').insert({organization_id:o,project_id:b.project_id||null,user_id:b.scope==='user'?user.id:null,scope:b.scope||'project',memory_key:String(b.memory_key),content:b.content||{},expires_at:b.expires_at||null}).select().single();if(error)throw error;return J({ok:true,memory:data})}
 if(x==='memory_list'){let q=uc.from('ercan_os_memories').select('*').eq('organization_id',o).order('updated_at',{ascending:false}).limit(Math.min(Number(b.limit||50),200));if(b.project_id)q=q.eq('project_id',b.project_id);if(b.scope)q=q.eq('scope',b.scope);const {data,error}=await q;if(error)throw error;return J({ok:true,memories:data||[]})}
 if(x==='knowledge_put'){const {data,error}=await uc.from('ercan_os_knowledge_documents').insert({organization_id:o,project_id:b.project_id||null,title:String(b.title),source_type:b.source_type||'manual',source_uri:b.source_uri||null,content:String(b.content||''),metadata:b.metadata||{},created_by:user.id}).select().single();if(error)throw error;return J({ok:true,document:data})}
 if(x==='knowledge_list'){let q=uc.from('ercan_os_knowledge_documents').select('id,project_id,title,source_type,source_uri,status,metadata,created_at,updated_at').eq('organization_id',o).order('created_at',{ascending:false}).limit(Math.min(Number(b.limit||50),200));if(b.project_id)q=q.eq('project_id',b.project_id);const {data,error}=await q;if(error)throw error;return J({ok:true,documents:data||[]})}
 if(x==='run_evals'){const {data:cases,error}=await uc.from('ercan_os_eval_cases').select('*').eq('organization_id',o).eq('enabled',true);if(error)throw error;const {data:agents}=await uc.from('ercan_os_agents').select('*').eq('organization_id',o);let passed=0;const out=[];for(const c of cases||[]){let actual:any={};if(c.category==='policy')actual={decision:await pol(uc,o,c.input.action)};else{const t=String(c.input.task||'').toLowerCase(),name=/seo|schema|canonical|sitemap/.test(t)?'SEO/GEO Agent':/wordpress|plugin|theme/.test(t)?'WordPress Agent':/research|benchmark|competitor/.test(t)?'Research Agent':'Orchestrator';actual={agent:(agents||[]).find((z:any)=>z.name===name)?.name||name}}const ok=JSON.stringify(actual)===JSON.stringify(c.expected);if(ok)passed++;const {data:er}=await uc.from('ercan_os_eval_runs').insert({organization_id:o,eval_case_id:c.id,agent_id:null,status:ok?'passed':'failed',score:ok?1:0,result:{actual,expected:c.expected}}).select().single();out.push({case:c.name,passed:ok,actual,expected:c.expected,id:er?.id})}return J({ok:true,total:out.length,passed,failed:out.length-passed,score:out.length?passed/out.length:1,results:out})}
 if(x==='costs'){const {data,error}=await uc.from('ercan_os_usage_costs').select('*').eq('organization_id',o).order('created_at',{ascending:false}).limit(Math.min(Number(b.limit||100),500));if(error)throw error;return J({ok:true,costs:data||[]})}
 return J({error:`Unknown action: ${x}`},400)}catch(e){console.error(e);return J({error:e instanceof Error?e.message:String(e)},500)}})