
// Novos uploads: tenta o Worker (R2) e nunca grava base64 grande no Firestore.
// Dados antigos em base64 continuam sendo lidos normalmente (sem migração).
const MAX_DATA_URL = 750000; // ~0,75 MB de texto, abaixo do limite de 1 MiB/doc
const readDataUrl=(file)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result||''));r.onerror=rej;r.readAsDataURL(file);});
const compressImage=async(file)=>{
  try{
    const bmp=await createImageBitmap(file);
    const scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',0.82);
  }catch(_){ return readDataUrl(file); }
};
const tryWorkerUpload=async(file)=>{
  const base=import.meta.env.VITE_ICON_WORKER_URL;
  if(!base) return null;
  try{
    const fd=new FormData();fd.append('file',file);
    const resp=await fetch(base.replace(/\/$/,'')+'/upload',{method:'POST',body:fd});
    if(!resp.ok) return null;
    const data=await resp.json().catch(()=>null);
    return data&&(data.url||data.imageUrl)||null;
  }catch(_){ return null; }
};
export async function uploadMediaFile(file){
  if(!file) throw new Error('Nenhum arquivo selecionado.');
  const uploaded=await tryWorkerUpload(file);
  if(uploaded) return uploaded;
  const isImage=(file.type||'').startsWith('image/');const isGif=(file.type==='image/gif')||/\.gif$/i.test(file.name||'');
  const dataUrl=(isImage && !isGif)?await compressImage(file):await readDataUrl(file);
  if(dataUrl.length>MAX_DATA_URL){
    throw new Error('Arquivo grande demais para salvar na mesa (GIF animado não é comprimido para não perder a animação) (limite de 1 MiB por documento do Firestore). Use uma imagem/áudio menor ou cole um link externo (URL/Drive) em vez de enviar o arquivo.');
  }
  return dataUrl;
}
