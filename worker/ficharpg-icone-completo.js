// ficharpg-icone - trecho para colar (NAO cole worker/upload.js inteiro)
// Passo 1: adicione http://localhost:5174 na ALLOWED_ORIGINS existente.
// Passo 2: no fetch existente, antes do 404, roteie /upload, /files/,
// /verify-room-password e /set-room-password (handleVerifyRoomPassword/
// handleSetRoomPassword com uploadCorsHeaders e uploadJson).
// Passo 3: cole as funcoes abaixo no final. Bindings: AI e ICONS_BUCKET;
// URL publica: PUBLIC_ICON_BASE.

﻿// Endpoint POST /upload para o Worker ficharpg-icone (Cloudflare).
// O app (js/mediaUpload.js) envia FormData com o campo "file" e espera
// JSON { url } ou { imageUrl } com a URL publica do arquivo gravado.
//
// Como ligar no Worker existente (que hoje so gera icones):
//   import { handleUpload, handleUploadedFile } from './upload.js';
//   // no inicio do fetch handler, antes da rota de icone:
//   const { pathname } = new URL(request.url);
//   if (pathname === '/upload') return handleUpload(request, env);
//   if (pathname.startsWith('/files/')) return handleUploadedFile(request, env);
//
// Bindings necessarios no Worker:
//   - R2 bucket binding chamado BUCKET -> ficharpg-item-icons
//   - (opcional) variavel PUBLIC_ICON_BASE com o dominio publico do R2,
//     ex.: https://pub-xxxx.r2.dev  (sem barra no fim). Sem ela, a URL
//     devolvida aponta para GET /files/<chave> neste mesmo Worker.


const UPLOAD_MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MiB
const UPLOAD_MAX_AUDIO_BYTES = 16 * 1024 * 1024; // 16 MiB

const UPLOAD_EXT_BY_TYPE = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
};

function uploadCorsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const headers = { Vary: 'Origin' };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, GET, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '86400';
  }
  return headers;
}

function uploadJson(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...uploadCorsHeaders(request) },
  });
}

async function handleUpload(request, env) {
  if (request.method === 'OPTIONS') {
    const origin = request.headers.get('Origin') || '';
    if (!ALLOWED_ORIGINS.has(origin)) return uploadJson(request, { error: 'origin_not_allowed' }, 403);
    return new Response(null, { status: 204, headers: uploadCorsHeaders(request) });
  }
  if (request.method !== 'POST') return uploadJson(request, { error: 'method_not_allowed' }, 405);
  const origin = request.headers.get('Origin') || '';
  if (origin && !ALLOWED_ORIGINS.has(origin)) return uploadJson(request, { error: 'origin_not_allowed' }, 403);
  if (!env || !env.ICONS_BUCKET) return uploadJson(request, { error: 'bucket_not_configured' }, 500);

  let form;
  try { form = await request.formData(); } catch { return uploadJson(request, { error: 'invalid_form_data' }, 400); }
  const file = form.get('file');
  if (!file || typeof file === 'string') return uploadJson(request, { error: 'file_required' }, 400);

  const type = (file.type || '').toLowerCase();
  const ext = UPLOAD_EXT_BY_TYPE[type];
  if (!ext) return uploadJson(request, { error: 'unsupported_type', type }, 415);
  const limit = type.startsWith('audio/') ? UPLOAD_MAX_AUDIO_BYTES : UPLOAD_MAX_IMAGE_BYTES;
  if (file.size > limit) return uploadJson(request, { error: 'file_too_large', maxBytes: limit }, 413);
  if (!file.size) return uploadJson(request, { error: 'empty_file' }, 400);

  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const key = `uploads/${yyyy}/${mm}/${crypto.randomUUID()}.${ext}`;
  await env.ICONS_BUCKET.put(key, file.stream(), {
    httpMetadata: { contentType: type, cacheControl: 'public, max-age=31536000, immutable' },
  });

  const base = (env.PUBLIC_ICON_BASE || '').replace(/\/$/, '');
  const url = base ? `${base}/${key}` : new URL(`/files/${key}`, request.url).toString();
  return uploadJson(request, { url, imageUrl: url, key, size: file.size, type });
}

async function handleUploadedFile(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return uploadJson(request, { error: 'method_not_allowed' }, 405);
  }
  if (!env || !env.ICONS_BUCKET) return uploadJson(request, { error: 'bucket_not_configured' }, 500);
  const key = decodeURIComponent(new URL(request.url).pathname.replace(/^\/files\//, ''));
  if (!key.startsWith('uploads/') || key.includes('..')) return uploadJson(request, { error: 'not_found' }, 404);
  const object = await env.ICONS_BUCKET.get(key);
  if (!object) return uploadJson(request, { error: 'not_found' }, 404);
  const headers = new Headers(uploadCorsHeaders(request));
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(request.method === 'HEAD' ? null : object.body, { headers });
}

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
