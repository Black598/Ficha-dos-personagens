// Senha da sala no Worker: hash fora do Firestore, em objeto privado no R2.
// Bindings: ICONS_BUCKET. Vars opcionais: ROOM_PASSWORD_PEPPER, FIREBASE_PROJECT_ID.
const roomRate=new Map();
function roomRateOk(ip,id){const k=ip+':'+id,now=Date.now();const a=(roomRate.get(k)||[]).filter(t=>now-t<300000);a.push(now);roomRate.set(k,a);return a.length<=20;}
async function roomSha(text){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
async function roomKey(env,id){return 'room-passwords/'+await roomSha((env.ROOM_PASSWORD_PEPPER||'dd-room-v1')+':'+id)+'.json';}
async function roomHash(password){const salt=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');return 'sha256:'+salt+':'+await roomSha(salt+':'+password);}
async function roomVerifyHash(password,stored){if(!stored)return false;const p=String(stored).split(':');if(p.length!==3||p[0]!=='sha256')return password===stored;return await roomSha(p[1]+':'+password)===p[2];}
function b64url(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
async function verifyFirebaseToken(env,token){
 try{
  const [h,p,sig]=token.split('.');if(!h||!p||!sig)return null;
  const head=JSON.parse(new TextDecoder().decode(b64url(h)));
  const payload=JSON.parse(new TextDecoder().decode(b64url(p)));
  const now=Math.floor(Date.now()/1000);
  if(payload.exp<now||!payload.sub)return null;
  if(env.FIREBASE_PROJECT_ID&&(payload.aud!==env.FIREBASE_PROJECT_ID||payload.iss!=='https://securetoken.google.com/'+env.FIREBASE_PROJECT_ID))return null;
  const jwks=await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json();
  const jwk=(jwks.keys||[]).find(k=>k.kid===head.kid);if(!jwk)return null;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const ok=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64url(sig),new TextEncoder().encode(h+'.'+p));
  return ok?payload:null;
 }catch{return null;}
}
async function handleVerifyRoomPassword(request,env,cors,json){
 const origin=request.headers.get('Origin')||'';
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors(request)});
 if(request.method!=='POST')return json(request,{ok:false,error:'method_not_allowed'},405);
 const body=await request.json().catch(()=>({}));
 const id=String(body.campaignId||'').trim();
 if(!id||id.length>120)return json(request,{ok:false},200);
 const ip=request.headers.get('CF-Connecting-IP')||'unknown';
 if(!roomRateOk(ip,id))return json(request,{ok:false,error:'rate_limited'},429);
 if(!env.ICONS_BUCKET)return json(request,{ok:false,error:'storage_unavailable'},500);
 const obj=await env.ICONS_BUCKET.get(await roomKey(env,id));
 if(!obj)return json(request,{ok:false},200);
 let stored='';try{stored=JSON.parse(await obj.text()).hash||'';}catch{}
 const ok=await roomVerifyHash(String(body.password||''),stored);
 return json(request,{ok},200);
}
async function handleSetRoomPassword(request,env,cors,json){
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors(request)});
 if(request.method!=='POST')return json(request,{ok:false,error:'method_not_allowed'},405);
 const body=await request.json().catch(()=>({}));
 const id=String(body.campaignId||'').trim();
 if(!id||id.length>120)return json(request,{ok:false,error:'invalid_campaign'},400);
 const payload=await verifyFirebaseToken(env,String(body.firebaseIdToken||''));
 if(!payload)return json(request,{ok:false,error:'unauthorized'},401);
 if(payload.firebase?.sign_in_provider==='anonymous')return json(request,{ok:false,error:'login_required'},403);
 if(!env.ICONS_BUCKET)return json(request,{ok:false,error:'storage_unavailable'},500);
 const key=await roomKey(env,id);const password=String(body.password||'');
 if(!password){await env.ICONS_BUCKET.delete(key);return json(request,{ok:true,hasPassword:false},200);}
 const hash=await roomHash(password);
 await env.ICONS_BUCKET.put(key,JSON.stringify({hash,updatedAt:Date.now(),updatedBy:payload.sub}),{httpMetadata:{contentType:'application/json'}});
 return json(request,{ok:true,hasPassword:true},200);
}

export { handleVerifyRoomPassword, handleSetRoomPassword, roomHash, roomVerifyHash };
