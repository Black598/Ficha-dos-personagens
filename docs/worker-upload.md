# Endpoint de upload do Worker (POST /upload)

## Verificacao em 2026-12-12

O Worker em producao (ficharpg-icone) ainda NAO tem o endpoint:

- `GET /` -> 200 `{ "ok": true }`
- `OPTIONS /upload` com Origin do site ao vivo -> 204 com CORS
- `OPTIONS /upload` com Origin `http://localhost:5174` -> 403 (origem nao permitida hoje)
- `POST /upload` (FormData `file`, PNG 1x1) com Origin do site ao vivo -> 404 `{ "error": "not_found" }`

Ou seja: hoje `js/mediaUpload.js` tenta o Worker, recebe 404 e cai no
fallback (comprimir imagem + teto de tamanho). Nada quebra, mas o arquivo
nao vai para o R2.

O codigo do Worker nao esta neste repositorio (so na Cloudflare), entao o
endpoint ficou pronto em `worker/upload.js` para ser ligado la. Nenhum
deploy foi feito.

## Contrato (o que o app ja espera)

- Requisicao: `POST {VITE_ICON_WORKER_URL}/upload`, `multipart/form-data`,
  campo `file` (imagem ou audio).
- Resposta 200: JSON `{ "url": "...", "imageUrl": "...", "key": "uploads/AAAA/MM/uuid.png", "size": 123, "type": "image/png" }`.
- Erros JSON: 400 sem arquivo, 403 origem nao permitida, 405 metodo,
  413 arquivo grande demais, 415 tipo nao suportado, 500 bucket nao ligado.
- Limites: imagem ate 8 MiB, audio ate 16 MiB.
- Tipos: png, jpg, webp, gif, avif, mp3, wav, ogg, webm, m4a.
- Gravacao: R2 `ficharpg-item-icons`, prefixo `uploads/AAAA/MM/`.
- Origens permitidas: site ao vivo, `http://localhost:5173` e
  `http://localhost:5174` (a 5174 entra agora; hoje o Worker recusa).

## Como publicar (precisa da sua aprovacao)

1. No painel Cloudflare > Workers > ficharpg-icone, confirme os bindings:
   - R2 bucket binding com nome `BUCKET` apontando para `ficharpg-item-icons`
     (se o binding atual tiver outro nome, ajuste `env.ICONS_BUCKET` em
     `worker/upload.js` ou crie esse binding).
   - Opcional: variavel `PUBLIC_BASE_URL` com o dominio publico do R2
     (ex.: `https://pub-xxxx.r2.dev`, sem barra no fim). Sem ela, a URL
     devolvida e servida pelo proprio Worker em `GET /files/uploads/...`.
2. Adicione o conteudo de `worker/upload.js` ao Worker (como modulo
   `upload.js` ou colado no mesmo arquivo, removendo os `export`).
3. No inicio do fetch handler, antes da rota que gera icone:

   ```js
   const { pathname } = new URL(request.url);
   if (pathname === '/upload') return handleUpload(request, env);
   if (pathname.startsWith('/files/')) return handleUploadedFile(request, env);
   ```

   Se colar tudo num arquivo so, use os nomes das funcoes direto, sem import.
4. Clique em **Deploy** no painel (ou `npx wrangler deploy`, se um dia o
   Worker ganhar `wrangler.toml` neste repo).
5. Teste: no site ao vivo, envie uma imagem de mapa/heroi; a URL salva deve
   ser `https://.../uploads/...` em vez de `data:image/...;base64,...`.

Enquanto o deploy nao acontece, o app continua funcionando pelo fallback
de compressao/teto da fase 3.


## Pronto para colar

Use worker/ficharpg-icone-completo.js (so o trecho, sem duplicar ALLOWED_ORIGINS/corsHeaders). Adicione localhost:5174 na lista existente, roteie /upload e /files/ antes do 404, cole as funcoes no final. Bindings ja existentes: AI e ICONS_BUCKET; PUBLIC_ICON_BASE ja configurada. Sem binding novo; deploy manual apos revisar.


## Segundo deploy: senha da sala no servidor

Endpoints novos no mesmo trecho `worker/ficharpg-icone-completo.js`:
`POST /verify-room-password {campaignId,password}` e
`POST /set-room-password {campaignId,password,firebaseIdToken}`.
Roteie os dois no fetch existente antes do 404, junto de /upload e /files/.
O hash SHA-256 com salt fica em objeto privado no R2 (`room-passwords/<hash>.json`,
binding ICONS_BUCKET), fora do documento da sessao; a sessao guarda so `hasPassword`.
Definir senha exige token Firebase de usuario logado (visitante anonimo nao define).
Variaveis opcionais recomendadas: `ROOM_PASSWORD_PEPPER` (segredo, torna a chave do
objeto imprevisivel mesmo se o bucket tiver base publica) e `FIREBASE_PROJECT_ID`
(confere aud/iss do token). Rate limit: 20 verificacoes/5min por IP+campanha.
Residuo: se PUBLIC_ICON_BASE expuser o bucket inteiro, sem ROOM_PASSWORD_PEPPER a
chave do objeto e derivavel do campaignId (o conteudo continua sendo so hash com
salt, nunca a senha). Defina o pepper no segundo deploy.
Regras propostas: publicar `firestore.rules` somente depois do segundo deploy e da
migracao das salas (a proposta nega gravar `roomPassword` e nega o caminho privado).
Depois disso, troque a senha da sala principal: a antiga ja foi legivel no documento.
