// Endpoint POST /upload para o Worker ficharpg-icone (Cloudflare).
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
//   - (opcional) variavel PUBLIC_BASE_URL com o dominio publico do R2,
//     ex.: https://pub-xxxx.r2.dev  (sem barra no fim). Sem ela, a URL
//     devolvida aponta para GET /files/<chave> neste mesmo Worker.

const ALLOWED_ORIGINS = new Set([
  'https://dungeondelvers.vercel.app',
  'http://localhost:5173',
  'http://localhost:5174',
]);

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MiB
const MAX_AUDIO_BYTES = 16 * 1024 * 1024; // 16 MiB

const EXT_BY_TYPE = {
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

function corsHeaders(request) {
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

function json(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(request) },
  });
}

export async function handleUpload(request, env) {
  if (request.method === 'OPTIONS') {
    const origin = request.headers.get('Origin') || '';
    if (!ALLOWED_ORIGINS.has(origin)) return json(request, { error: 'origin_not_allowed' }, 403);
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }
  if (request.method !== 'POST') return json(request, { error: 'method_not_allowed' }, 405);
  const origin = request.headers.get('Origin') || '';
  if (origin && !ALLOWED_ORIGINS.has(origin)) return json(request, { error: 'origin_not_allowed' }, 403);
  if (!env || !env.ICONS_BUCKET) return json(request, { error: 'bucket_not_configured' }, 500);

  let form;
  try { form = await request.formData(); } catch { return json(request, { error: 'invalid_form_data' }, 400); }
  const file = form.get('file');
  if (!file || typeof file === 'string') return json(request, { error: 'file_required' }, 400);

  const type = (file.type || '').toLowerCase();
  const ext = EXT_BY_TYPE[type];
  if (!ext) return json(request, { error: 'unsupported_type', type }, 415);
  const limit = type.startsWith('audio/') ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) return json(request, { error: 'file_too_large', maxBytes: limit }, 413);
  if (!file.size) return json(request, { error: 'empty_file' }, 400);

  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const key = `uploads/${yyyy}/${mm}/${crypto.randomUUID()}.${ext}`;
  await env.ICONS_BUCKET.put(key, file.stream(), {
    httpMetadata: { contentType: type, cacheControl: 'public, max-age=31536000, immutable' },
  });

  const base = (env.PUBLIC_BASE_URL || '').replace(/\/$/, '');
  const url = base ? `${base}/${key}` : new URL(`/files/${key}`, request.url).toString();
  return json(request, { url, imageUrl: url, key, size: file.size, type });
}

export async function handleUploadedFile(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json(request, { error: 'method_not_allowed' }, 405);
  }
  if (!env || !env.ICONS_BUCKET) return json(request, { error: 'bucket_not_configured' }, 500);
  const key = decodeURIComponent(new URL(request.url).pathname.replace(/^\/files\//, ''));
  if (!key.startsWith('uploads/') || key.includes('..')) return json(request, { error: 'not_found' }, 404);
  const object = await env.ICONS_BUCKET.get(key);
  if (!object) return json(request, { error: 'not_found' }, 404);
  const headers = new Headers(corsHeaders(request));
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(request.method === 'HEAD' ? null : object.body, { headers });
}
