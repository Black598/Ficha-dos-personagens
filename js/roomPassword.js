
// Senha da sala: grava SHA-256 com salt por sala (WebCrypto), nunca em texto puro.
// Formato gravado em roomPassword: sha256:<saltHex>:<hashHex>
// Salas antigas em texto puro continuam validando; ao salvar de novo, vira hash.
const toHex=(buf)=>[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
const digest=async(text)=>toHex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));
export const isHashedRoomPassword=(v)=>typeof v==='string'&&v.startsWith('sha256:');
export async function hashRoomPassword(password){
  if(!password) return '';
  const salt=toHex(crypto.getRandomValues(new Uint8Array(16)));
  return 'sha256:'+salt+':'+await digest(salt+':'+password);
}
export async function verifyRoomPassword(input,stored){
  if(!stored) return true;
  if(!isHashedRoomPassword(stored)) return input===stored;
  const parts=stored.split(':');
  if(parts.length!==3) return false;
  return await digest(parts[1]+':'+input)===parts[2];
}
