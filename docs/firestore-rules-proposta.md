
# Proposta de regras do Firestore (não publicada)

Arquivo: `firestore.rules` na raiz do projeto. **Nada foi publicado** — publicar é decisão manual no console do Firebase.

## O que muda em relação a regras totalmente permissivas
- Exige autenticação (vale login anônimo, e-mail/senha e Google) para ler/escrever em `artifacts/{appId}/public/data/**`, que é a estrutura atual do app.
- Nega explicitamente qualquer outro caminho do banco.
- Barra gravar `imageUrl` em base64 gigante (acima de ~800 mil caracteres), protegendo o limite de 1 MiB por documento.

## O que continua permissivo, e por quê
- Qualquer usuário autenticado (incluindo visitante anônimo) ainda pode ler e escrever nos dados públicos da mesa. Isso é intencional e segue a decisão de 2026-12-08 de não travar jogadores: hoje o app não grava dono/mestre de forma confiável em todos os documentos, então apertar por dono quebraria criação de herói por visitante, salvamento de ficha e controle da sessão pelo mestre.
- A senha da sala continua sendo uma barreira de interface (agora com hash SHA-256 + salt), não uma barreira das regras: quem tiver acesso autenticado ao projeto ainda consegue ler o documento da sessão pelas regras. Para fechar isso de verdade seria preciso mover a validação para um backend/Cloud Functions e separar dados por dono — fora desta proposta.

## Antes de publicar
1. Confirmar no console quais são as regras atuais e guardar uma cópia.
2. Testar no simulador de regras: visitante anônimo criando herói, jogador salvando ficha, mestre salvando sessão/mapa.
3. Publicar e testar a mesa TESTE em seguida; se algo travar, republicar as regras anteriores.
