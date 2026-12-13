// Senha da sala validada no Worker: o hash NAO fica no documento da sessao.
import firebase from './firebaseModular.js';
const base=()=>String(import.meta.env?.VITE_ICON_WORKER_URL||'').replace(/\/$/,'');
async function idToken(){try{const u=firebase.auth().currentUser;return u?await u.getIdToken():'';}catch{return '';}}
export async function getRoomPasswordSetupStatus(){return {configured:Boolean(base()),loggedIn:Boolean(await idToken())};}
async function post(path,body){
 const b=base(); if(!b) return {unavailable:true};
 try{
  const r=await fetch(b+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(r.status===404||r.status===501) return {unavailable:true};
  const d=await r.json().catch(()=>({}));
  if(!r.ok) return {unavailable:r.status>=500,error:d.error||('http_'+r.status),status:r.status};
  return d;
 }catch{return {unavailable:true};}
}
export async function verifyRoomPasswordOnServer(campaignId,password){
 const d=await post('/verify-room-password',{campaignId,password:password||''});
 if(d.unavailable) return {ok:false,unavailable:true};
 return {ok:d.ok===true};
}
export async function setRoomPasswordOnServer(campaignId,password){
 const token=await idToken();
 if(!token) return {ok:false,error:'sem_login'};
 const d=await post('/set-room-password',{campaignId,password:password||'',firebaseIdToken:token});
 if(d.unavailable) return {ok:false,unavailable:true};
 return {ok:d.ok===true,error:d.error};
}

// legacy: valor antigo roomPassword (texto/hash) ainda no documento, se houver.
// sessionRef: ref do documento da sessao para apagar o campo apos migrar.
export async function checkRoomPassword(campaignId,password,legacy,sessionRef,verifyLegacy){
 if(legacy){
  const ok=verifyLegacy?await verifyLegacy(password,legacy):false;
  if(!ok) return {ok:false};
  const set=await setRoomPasswordOnServer(campaignId,password);
  if(set.ok&&sessionRef){try{await sessionRef.set({hasPassword:true,roomPassword:firebase.firestore.FieldValue.delete()},{merge:true});}catch{}}
  return {ok:true,migrated:set.ok===true,unavailable:set.unavailable===true};
 }
 return verifyRoomPasswordOnServer(campaignId,password);
}
