// Uploads novos: com o Worker (R2) configurado, o arquivo original vai para o Worker e só a URL é salva no Firestore (sem base64).
// Sem Worker, só arquivos pequenos viram base64 (limite de 1 MiB por documento do Firestore).
const MAX_DATA_URL = 750000; // ~0,75 MB de texto, abaixo do limite de 1 MiB/doc
export const WORKER_MAX_BYTES = 8 * 1024 * 1024; // mesmo limite do worker/upload.js (MAX_IMAGE_BYTES)
const readDataUrl=(file)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result||''));r.onerror=rej;r.readAsDataURL(file);});
export function getWorkerUrl(){
  const raw=String(import.meta.env.VITE_ICON_WORKER_URL||'').trim();
  if(!raw||raw.includes('SEU-WORKER')||raw.includes('exemplo')) return '';
  return raw.replace(/\/+$/,'');
}
const compressImage=async(file)=>{
  try{
    const bmp=await createImageBitmap(file);
    const scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',0.82);
  }catch(_){ return readDataUrl(file); }
};
const uploadToWorker=async(file,base)=>{
  const fd=new FormData();fd.append('file',file);
  let resp;
  try{ resp=await fetch(base+'/upload',{method:'POST',body:fd}); }
  catch(e){ throw new Error('Não consegui enviar o arquivo para o Worker/R2 configurado em VITE_ICON_WORKER_URL. Confira se o Worker está publicado com a rota /upload e se esta origem (localhost:5174) está liberada no CORS dele. Detalhe: '+(e&&e.message?e.message:e)); }
  const data=await resp.json().catch(()=>null);
  if(!resp.ok||!(data&&(data.url||data.imageUrl))){
    throw new Error('O Worker/R2 recusou o upload ('+resp.status+'). '+((data&&data.error)||'Verifique se a rota /upload do worker/upload.js está publicada e se o limite é de 8 MiB por arquivo.'));
  }
  return data.url||data.imageUrl;
};
export async function uploadMediaFile(file){
  if(!file) throw new Error('Nenhum arquivo selecionado.');
  const isGif=(file.type==='image/gif')||/\.gif$/i.test(file.name||'');
  const workerUrl=getWorkerUrl();
  if(workerUrl){
    if(file.size>WORKER_MAX_BYTES) throw new Error('Arquivo maior que o limite do Worker/R2: máximo de 8 MiB por arquivo'+(isGif?' (GIF animado não é comprimido para não perder a animação)':'')+'. Reduza o arquivo ou cole um link externo (URL/Drive).');
    return uploadToWorker(file,workerUrl); // original no R2; no Firestore vai só a URL
  }
  const isImage=(file.type||'').startsWith('image/');
  const dataUrl=(isImage&&!isGif)?await compressImage(file):await readDataUrl(file);
  if(dataUrl.length>MAX_DATA_URL){
    throw new Error('Arquivo grande demais para salvar na mesa sem o Worker/R2'+(isGif?' (GIF animado não é comprimido para não perder a animação)':'')+' (limite de 1 MiB por documento do Firestore). Configure VITE_ICON_WORKER_URL no .env local (mesma URL do Worker em produção) e reinicie o npm run dev para enviar arquivos de até 8 MiB, ou use uma imagem/áudio menor ou cole um link externo (URL/Drive).');
  }
  return dataUrl;
}
