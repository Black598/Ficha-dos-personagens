# 🗺️ Plano de Desenvolvimento - Ficha RPG

Documento mestre de organização, acompanhamento de sprints e roadmap de funcionalidades do sistema.

---

## 🚀 Status Atual do Projeto

| Sprint       | Foco Principal                                                       |    Status    |
| :----------- | :------------------------------------------------------------------- | :----------: |
| **Sprint 1** | Showcase Inicial, Autenticação Firebase, Gestão de Vínculo de Fichas | ✅ Concluída |
| Sprint 2 | Reformulação Visual Glassmorphism & Command Palette Global | Concluída |
| Sprint 3 | Gerador de Mapas & Dungeons Procedural | Backlog (Opção A) |

---

## 🎨 EM ANDAMENTO / BACKLOG FUTURO
- [ ] Na sala do mestre e no painel do jogador alguns itens ficaram de fora do menu flutuante, precisamos colocar todos os itens no menu flutuante, cada um no seu lugar lógico e também ter uma forma de editar os itens do menu.

- [ ] Estudo: Separação de sessões por campanha de forma simplificada sem sobrecarregar o mestre.
- [ ] Estudo: Voice chat, video chat e compartilhamento de tela nativo no VTT (com opção sugerida de áudio posicional por aproximação no battlemap).

---

## Fluxo de branches

- `main` = produção.
- `dev` = desenvolvimento (trabalho do dia a dia entra aqui).
- Merge da `dev` para a `main` é decisão do Douglas.

## Entregas recentes (dez/2026, desde a última atualização)

- [x] **Battlemap em canvas (v2.10)** e **Atlas (v2.11)**.
- [x] **Fundação Firebase modular, upload para R2 e senha da sala no servidor (v2.12-v2.13)**.
- [x] **Level-up e receitas com conquista (v2.14)**.
- [x] **Menu do mestre categorizado e popup de mensagem (v2.15)**.
- [x] **Roller rápido, presets, histórico e tela-mesa (v2.17)**, com correções.
- [x] **Keys do React e regra no-undef do ESLint ligada** (3 identificadores não definidos corrigidos).
- [x] **Menu flutuante personalizável** (dock rápido x MAIS, por usuário, com reset) e **configurações em abas**.
- [x] **Logo da campanha visível** (card da lista e cabeçalho/dock da mesa) e **favicon** do site.
- [x] **Redesign do criador de personagem**: classe, passo de nível, atributos com novos métodos, antecedentes, magias, retrato pelo preview e molde de raça personalizada corrigido.

## ✅ Entregas Recentes (Sprint 3 - Versão v2.8.0)

### 1. 📖 Compêndio & Manual Completo da Campanha (D&D 5e Oficial + Customizável) (`CampaignManual.js`)
- [x] **Conteúdo Oficial em PT-BR:** Fundamentos de d20 e CDs, Raças completas (Humano, Elfo, Anão, Halfling, Draconato, Gnomo, Meio-Elfo, Meio-Orc, Tiefling), 12 Classes Heroicas com dados de vida e características, Regras completas de combate e ações, Magia e Condições.
- [x] **Customizável pelo Mestre por Campanha:** Mestre pode adicionar novos capítulos, editar regras existentes e salvar no Firestore da campanha (`artifacts/{campaignId}/public/data/global/manual`).
- [x] **Busca Rápida & Restauração:** Campo de busca em tempo real e botão para restaurar as regras padrões a qualquer momento.
- [x] **Acesso Unificado no Dock:** Botão de acesso ao manual disponível no menu rápido flutuante tanto para Jogadores quanto para o Mestre.

### 2. ⚗️ Alquimia & Forja Configuráveis por Campanha (`CraftingView.js`)
- [x] **Receitas Dinâmicas no Firestore:** Fim das receitas fixas; cada campanha armazena e lê seu próprio catálogo de Alquimia e Forja em `craftingRecipes`.
- [x] **Gerenciador de Receitas do Mestre:** Modal exclusivo para o Mestre adicionar novos itens com modo (Alquimia/Forja), ingredientes, ícone/emoji, resultado e descrição de efeito.
- [x] **Restauração de Fábrica:** Botão para o mestre restaurar as receitas padrões a qualquer momento.

### 3. 📦 Armazém & Arsenal de Itens do Mestre (`ItemWarehouse.js`)
- [x] **Catálogo Completo de Itens:** Gerenciamento de armas, armaduras, poções, pergaminhos, acessórios e tesouros.
- [x] **Modificação de Imagem e Arte:** Mestre pode trocar a URL da imagem de qualquer item com pré-visualização ao vivo.
- [x] **Envio Direto ao Inventário:** Botão para enviar qualquer item para a mochila de um herói específico ou para todos os heróis da mesa de uma vez, com efeito sonoro de loot.

### 4. 🛡️ Restauração da Aprovação de Fichas e Vínculos (`MasterView.js`)
- [x] **Banner de Vínculo no Card do Herói:** O card de cada herói na Sala do Mestre exibe destaque imediato com botões "✓ Aprovar" e "Recusar" quando um jogador solicita vínculo.
- [x] **Botão Direto de Aprovação de Ficha:** Botão evidente "Aprovar Ficha (Travar Edição)" vs "Ficha Aprovada (Liberar Edição)" direto no card do herói.
- [x] **Garantia de Visibilidade:** Bloco de solicitações de vínculo renderizado com segurança mesmo se o mestre possuir um layout personalizado salvo.

### 5. 🎨 Identidade da Campanha (Nome e Banner) (`MasterView.js` & `LandingView.js`)
- [x] **Edição pelo Mestre:** Campos no painel de configurações para definir o nome e a URL da imagem de capa (banner) da campanha.
- [x] **Exibição na Landing:** Cards de campanhas renderizam a imagem como banner dinâmico e miniatura de avatar.

### 6. 🎲 Correção do Dado Fantasma (`DiceRoller.js` & `app.js`)
- [x] **Eliminação de Rotação Automática:** Guarda temporal e limpeza do estado `externalRoll` garantem que o dado 3D nunca gire sozinho ao abrir a ficha.

### 7. 🔊 Efeitos Sonoros, Animações e Reformulação da Criação de Ficha
- [x] **Sons na Ficha:** Efeitos sonoros para Dano (`damage` / `impact`), Cura (`heal`), Escudo (`armor`) e Rolagens de Atributos/Resistências (`dice`).
- [x] **Assistente de Criação (`CharacterSetupModal.js`):** Assistente em 2 etapas, com cards visuais de raça e classe, cálculo automático de PV e CA e prévia visual do herói em tempo real.

---

## ✅ Entregas Recentes (Sprint 2 - Versão v2.7.0)

### 1. 🧭 Dock Flutuante Unificado & Fim das Sobreposições (`ModernNavDock.js`)
- [x] **Substituição dos Cabeçalhos Antigos:** Removidos todos os menus fixos estáticos e menus mobile duplicados de `SheetView.js` e `MasterView.js`.
- [x] **Todas as Opções Migradas:**
  - **Barra Principal:** Voltar (`⬅️`), Avatar Clicável com troca de imagem por URL/Drive, Nome e Classe, Command Palette (`Ctrl + K`), Mapa de Batalha VTT (`🗺️`), Atlas Mundial (`🌍`), Grimório Oficial de Magias (`📖`), Biblioteca & Bestiário (`📚`), Loja (`🛒`), Sons (`🔊`) e botão de recolher (`▲`).
  - **Menu Suspenso "⚙️ Mais" (Popover Glassmorphic):**
    - **No Painel do Mestre:** Chat com notificação de mensagem nova, Cofre Secreto, Configurações da Campanha, Barganha do Diabo, Gerador de NPCs por IA, Ativação/Desativação de Loja para jogadores e Tutorial do Mestre.
    - **Na Ficha do Jogador:** O Mentor de Regras, Árvore de Talentos, Alquimia & Forja, Barganhas, Skins de Dados 3D, Tema da Ficha, Descanso Longo, PIN de Bloqueio, Ajuda e Exclusão de Ficha.
- [x] **Espaçamento Dinâmico:** Inclusão de `pt-20 md:pt-24` nos contêineres principais para que os blocos nunca fiquem cobertos pelo dock.

### 2. 🏰 Passo a Passo Interativo para Visitantes (`OnboardingModal.js`)
- [x] **Tour Guiado em 5 Etapas:** Apresenta visão geral da mesa, sistema de salas/campanhas, criação/vínculo de heróis, ferramentas do dock flutuante e atalhos de alta produtividade (`Ctrl + K` e tecla `F` para Modo Cinema).
- [x] **Disparo Automático & Manual:** Abre na primeira entrada ou para visitantes na Landing, com opção "Não mostrar novamente" e botão **`🧭 Como Usar`** no topo da Landing para consulta a qualquer momento.

### 3. 🔐 Segurança de Salas & Sessão Persistente de Mestre
- [x] **Autenticação Persistente de Mestre:** O mestre autentica uma única vez na máquina e o acesso é salvo no `localStorage`, permitindo entrar diretamente na Sala do Mestre sem redigitar senha.
- [x] **Visibilidade de Salas na Landing:** Controle no painel do mestre para alternar a campanha entre **Pública** (visível para qualquer visitante) e **Privada/Oculta** (visível apenas por ID direto).
- [x] **Chave Mestra Oculta:** Protegida e discreta, ativável via atalho secreto `Ctrl + Shift + M`, triplo clique no título da Landing ou comando `/master` no Command Palette.
- [x] **Login com Google via Popup:** Mantido o fluxo estável em Popup com tratamento anti-bloqueio e sincronização direta no Firestore.

---

## ✅ Entregas Recentes (Sprint 1)

### 1. 🌟 Showcase Inicial & Apresentação (`HeroShowcase.js`)

- [x] **Carrossel Interativo:** 8 funcionalidades principais em slides animados (Battlemap, Combate, Soundboard, Clima, IA Gemini, Ficha 5e, Atlas e Dados 3D) com touch/swipe e navegação rápida.
- [x] **Vitrine de Funcionalidades:** Grade de 16 recursos detalhados com acesso direto ("Criar Conta" ou "Entrar como Visitante").
- [x] **Auto-Redirecionamento:** Sessões com login ativo entram direto no painel de campanhas/sessão, pulando o showcase.

### 2. 🔐 Autenticação & Vínculo Seguro de Personagens

- [x] **Login Híbrido:** Suporte a E-mail/Senha e Google OAuth (`AuthModal.js`) com perfil no Firestore.
- [x] **Aprovação do Mestre para Vínculo:** Jogadores solicitam vínculo ao herói; o DM aprova ou recusa com 1 clique no painel (`MasterView.js`).
- [x] **Bloqueio Exclusivo:** Personagens com dono ativo exibem crachá `🔒 Ocupado` e ficam bloqueados para outros usuários.
- [x] **Desvinculação Descomplicada:** Botão direto no card do herói e controle mestre para liberar fichas.

### 3. 🛠️ Qualidade de Vida (QoL) no VTT & Battlemap

- [x] **Entrada Direta por ID de Sala:** Ao importar campanha por código, valida senha e já ingressa na sessão.
- [x] **Gestão de Senha no Painel do Mestre:** Configuração direta para definir ou alterar senha de salas existentes.
- [x] **Iniciativa Flexível de Monstros:** Botão em lote (`🎲 Inic. Todos`) e botão individual (`🎲 Inic`) por criatura.
- [x] **Ferramenta de Borracha Aprimorada:** Apaga tanto desenhos livres quanto paredes de colisão no battlemap.
- [x] **Sincronização de PV nos Tokens:** Botões rápidos (-5, -1, +1, +5) e Dano/Cura atualizam a ficha do personagem e tokens de monstros em tempo real.
- [x] **Passar a Vez no Combate:** Ação instantânea "Dar Vez" ao lado de cada combatente na lista de turnos.
- [x] **Controles de Áudio do Mestre:** Botões de **Shuffle 🔀**, **Parar ⏹** e injeção de **+ Som (SFX)** por URL.
- [x] **Avanço Rápido de Tempo:** Atalhos de descanso curto (+4h) e descanso longo (+8h) com efeito sonoro e avanço no relógio.
- [x] **Correção de Modais:** Popups do mestre agora usam `.vtt-modal-overlay` com posição fixa absoluta na tela.

- [x] Mudar a forma de visualização das campanhas para uma visualização de todas as campanhas para nao ser preciso entrar por ID, e sim clicar na campanha para entrar e inserir a senha para entrar (resolvido: todas as campanhas visíveis em grid interativo com modal estilizado para digitar a senha).
- [x] Na tela inicial, add um botão para ver as path notes, que vai te levar para uma pagina que mostra as path notes de todas as atualizações (resolvido: modal de Patch Notes acessível tanto no Showcase quanto no painel de Campanhas).
- [x] Adicionar uma forma de ligar ou desligar a senha pela tela do mestre e definir senha também por la (resolvido: adicionado toggle com status visual "🔒 Com Senha" / "🌐 Pública", salvar senha e botão "Desligar Senha" sem duplicidades).
- [x] Adicionar uma ficha de personagem completa para outros sistemas que não seja o de d&d (resolvido: criador modular universal com presets de Ordem Paranormal, Tormenta20, Chamado de Cthulhu, 3D&T Victory e Genérico Livre com atributos dinâmicos na ficha).
- [x] Algumas variáveis estavam com nomes ilegíveis, tipo "a", "b", "c", "d" etc, elas precisam ser descritivas de acordo com o que ela representa (resolvido: refatoradas variáveis de escopo em app.js e componentes para nomes semânticos como charDoc, targetChar, playerChar, activeConditions, pvPerdido, pvMaximo, etc., mantendo `el` como convenção universal do React).
- [x] Uma forma de melhorar a segurança do site, não mostrar os scripts, não dá pra ver o que tem dentro dos arquivos, os componentes, o site não pode ser transparente assim. e também não deixar ver o que tem dentro dos arquivos de texto que estão na pasta public.(resolvido:)
- [x] **Biblioteca de Magias Global do Sistema (`SystemSpellsModal.js` & `allSpells.js`):**
  - Catálogo de 319 magias D&D 5e oficiais indexadas por círculos (Truques a 9º Nível), escolas de magia e classes conjuradoras.
  - Exibição de tempo de conjuração, alcance, componentes, duração e descrição de efeitos completa com busca instantânea.
- [x] **Notificação Central de Descanso Curto e Longo (`RestNotificationOverlay.js`):**
  - Banner cinematográfico centralizado e translúcido na tela de todos os jogadores quando o mestre avança o tempo (+4h / +8h).
  - Som épico, partículas/brilho imersivo e timer automático com botão de confirmação.
- [x] **1. Dock de Navegação Flutuante Superior (Glassmorphism) (`ModernNavDock.js`):**
  - Barra de ferramentas compacta, centralizada, translúcida, com micro-animações, sem sobreposições e atalhos rápidos para Magias, Battlemap, Atlas, Grimório, Alquimia, Loja e Dados 3D.
- [x] **2. Command Palette Global (`Ctrl + K` / `Cmd + K`) (`CommandPalette.js`):**
  - Busca instantânea de magias do sistema, bestiário, itens, regras rápidas de condições e comandos de sessão (`/rolar`, `/descanso`, `/clima`, `/mapa`, `/magias`).
- [x] **3. Modo Cinema / Foco Tático no Battlemap (`BattlemapView.js`):**
  - Ocultação de HUDs com um clique e suporte a tela cheia para projeção em TV ou mesa digital em tela limpa com atalho `F` / `ESC`.
- [x] **4. Modernização Visual da Landing (`LandingView.js`):**
  - Badges de status aprimorados ("🟢 Pública", "🔒 Privada", "Oficial"), efeito de brilho e feedback tátil (`active:scale-[0.98]`) nos cards de campanhas.

  - [x]ao entrar pela primeira vez ou como visitante, mostrar todas as campanhas existentes na base de dados, mastrar as com senha pedir senha para entrar, dentro das publicas, na sala do mestre é possivel alterar a visibilidade da campanha para publica ou privada, como também definir se tem senha ou não e alterar a senha da campanha, definir também se você é o mestre dessa campanha e precisar logar apenas uma vez com a senha do mestre. 
---

## 🗺️ BACKLOG FUTURO

### �️ Próximo trabalho — Editor de mapas estilo Inkarnate dentro do Dungeon Delvers

- [ ] **Editor de mapas estilo Inkarnate dentro do Dungeon Delvers** — decisão do usuário em 2026-12-13; é o próximo trabalho a partir de segunda-feira (2026-12-14), provavelmente ocupando a semana inteira.
  - Aba própria no site para o editor de mapas.
  - Usuário logado pode criar mapas guardados na própria conta, no mesmo espírito dos personagens do Cofre (criar sem depender de uma mesa/campanha e reabrir depois).
  - Editor com camadas: terreno, água e relevo.
  - Pincel de textura para pintar o mapa (terreno/água/relevo).
  - Biblioteca de props (árvores, casas, montanhas, castelos etc.) para colocar no mapa, com props arrastáveis, escaláveis e rotacionáveis.
  - **Perguntas de escopo abertas (decidir antes/durante a implementação):**
    - Origem dos props: biblioteca própria/desenhada, pacote de assets com licença compatível, upload do usuário, geração por IA, ou combinação?
    - Salvar como imagem final (PNG/JPG exportável), como projeto editável (camadas/props reabríveis), ou os dois?
    - Relação com o battlemap e o atlas existentes: o mapa criado alimenta o battlemap da mesa, o atlas do mundo, os dois, ou fica como criação independente do usuário?


### 🗺️ Opção A: Gerador de Mapas & Masmorras Integrado

1. **Procedural Instantâneo em Canvas:** Geração automática de masmorras (BSP / Cellular Automata) com paredes e portas já traçadas.
2. **Exportação & Carregamento:** Aplicação direta do mapa gerado no battlemap com 1 clique.
3. **Pintura de Terrenos com Texturas:** Pincel com texturas pré-carregadas (pedra, grama, água, lava, madeira).

### 🐾 Opção B: Pets, Familiares e Montarias

- Ficha compacta acoplada ao personagem principal.
- Token próprio no battlemap vinculado ao dono.
- Compartilhamento de iniciativa ou rolagem própria.

### ☣️ Opção C: Zonas de Perigo (Hazards & Auras)

- Áreas persistentes no mapa (Fogo, Névoa Venenosa, Teia, Silêncio).
- Gatilho automático ao entrar ou terminar turno dentro da área com rolagem de dano/salvaguarda.

---

### Novas ideias (13/12/2026)

- [ ] **Colisão entre dados 3D** — opcional; o usuário achou satisfatório como está.
- [ ] **PWA / app instalável** — adiado pelo usuário.
- [ ] **Migração dos sons antigos grandes para R2** — descartado/adiado; não precisa agora.
- [ ] **Suíte Playwright de regressões** — checklist já existe, falta automatizar.
- [ ] **Gerador de mapa procedural** — gerar mapas (masmorras, tavernas, florestas etc.) automaticamente a partir de parâmetros, para usar direto no battlemap.
- [ ] **Pets/familiares/montarias** — companheiros vinculados ao personagem, com ficha/resumo próprio e token no mapa (ver também a Opção B acima).
- [ ] **Zonas de perigo/auras** — áreas no battlemap com efeito (dano, condição, bônus) para quem entrar ou permanecer nelas (ver também a Opção C acima).
- [ ] **Importar ficha de outros VTTs** — importar personagens do Roll20/Foundry para o Dungeon Delvers sem recriar a ficha à mão.
- [ ] **Exportar campanha inteira (backup portátil)** — baixar a campanha completa (fichas, mapas, handouts, log) em arquivo para backup e restauração.
- [ ] **Replay/resumo automático da sessão** — gerar resumo da sessão a partir do log (rolagens, dano, eventos) ao final do jogo.
- [ ] **Encontros pré-montados reutilizáveis** — salvar encontros (monstros, mapa, iniciativa) para reaproveitar em outras sessões/campanhas.
- [ ] **Música por cena** — trilha associada a cada cena/mapa, tocando automaticamente ao trocar de cena.
- [ ] **Clima afetando combate** — chuva, vento, neblina etc. com efeitos mecânicos (visibilidade, movimento, testes) aplicados no combate.
- [ ] **Loja do mestre com estoque limitado e preço dinâmico** — loja gerenciada pelo mestre, com quantidade limitada por item e preços que variam.
- [ ] **Modo espectador** — assistir à sessão sem jogar, vendo mapa e log sem controlar personagem.
- [ ] **Loot dividido automático entre o grupo** — dividir moedas e itens do loot entre os personagens do grupo automaticamente, sem conta manual.
- [ ] **NPC com memória** — IA do NPC lembra as conversas anteriores, com memória separada por jogador.
- [ ] **Mapa com camadas** — camadas do mapa (ex.: telhado) somem ao entrar no local, revelando o interior.
- [ ] **Conquistas da campanha** — conquistas/achievements da campanha além das receitas já existentes.
- [ ] **Calendário do mundo** — calendário próprio do mundo com eventos marcados e fases das luas.
- [ ] **Crafting cooperativo** — dois jogadores trabalhando juntos na mesma receita.
- [ ] **Mesa com tema por campanha** — tema visual (cores, fundo, molduras) próprio de cada campanha/mesa.
- [ ] **Mapa desenhado à mão dentro do VTT** — desenhar o mapa direto no battlemap, sem precisar de imagem externa.
- [ ] **Ficha impressa/PDF** — exportar a ficha do personagem em PDF pronta para imprimir.
- [x] **Atalhos de teclado configuráveis** - cada usuário define suas teclas de atalho do VTT. Feito na v2.21.0: registro central (js/keybindings.js), painel no dock/Ctrl+Shift+K, preferência em localStorage por papel, conflito sem sobrescrever, restaurar padrão e guarda de digitação.
- [ ] **Histórico de dano/cura por personagem** — estatísticas da campanha: quanto cada personagem causou, sofreu e curou ao longo do tempo.
- [ ] **Portas/armadilhas interativas clicáveis** — portas e armadilhas no mapa que respondem ao clique (abrir, disparar, desarmar).
- [ ] **Relógio de sessão com pausa** — cronômetro do tempo real da sessão, com pausar/retomar (diferente do relógio dia/noite do mundo já implementado).
- [ ] **Iniciativa com empate/reações e lembrete de concentração** — desempate na iniciativa, uso de reações no turno dos outros e lembrete de teste de concentração ao sofrer dano.
- [ ] **Token com animação** — animações de idle, ataque e dano nos tokens do battlemap.
- [ ] **Sons de token** — sons próprios por token/criatura ao mover, atacar ou sofrer dano.
- [ ] **Facções com reputação por jogador** — reputação de cada jogador/personagem com as facções do mundo.
- [ ] **Modo offline para preparar sessão** — preparar mapas, encontros e notas sem internet e sincronizar depois.
- [ ] **Rolagem secreta do mestre com reveal** — mestre rola em segredo e revela o resultado quando quiser.
- [ ] **Destino/inspiração compartilhada do grupo** — reserva comum de destino/inspiração que qualquer jogador do grupo pode gastar.
- [ ] **Gerador de NPC/loja/cidade com um clique** — gerar loja e cidade inteiras com um clique, ampliando o gerador de NPCs que já existe.
- [ ] **Trilha sonora adaptativa** — a música muda sozinha conforme a situação (ex.: entrar em combate), além da música por cena.
- [ ] **Notificação no celular quando for o turno** — avisar o jogador no celular quando chegar o turno dele.
- [ ] **Modo solo com NPCs de IA** — jogar sozinho com NPCs controlados por IA.

### Comparativo com VTTs famosos — o que eles têm e o Dungeon Delvers ainda não (13/12/2026)

Itens identificados no comparativo com Roll20, Foundry, Owlbear Rodeo e Fantasy Grounds que ainda faltam no Dungeon Delvers:

- [ ] **Compendium com drag-and-drop (destaque do usuário)** — arrastar magia, item ou monstro direto do compendium para a ficha, sem copiar/editar manualmente.
- [ ] **Iluminação dinâmica** — paredes que bloqueiam visão, luz e movimento; luz por token; darkvision; portas secretas e trancadas.
- [ ] **Efeitos automáticos de combate** — vantagem, resistência e condições com duração aplicados sozinhos, sem ajuste manual a cada turno.
- [ ] **Tabelas roláveis** — tabelas de loot, encontros, nomes etc. com rolagem integrada e resultado no chat/log.
- [ ] **Voice/video/screen share nativos** — já existe como estudo no backlog acima (item "Estudo: Voice chat, video chat e compartilhamento de tela nativo no VTT"); registrado aqui também como lacuna no comparativo com os VTTs famosos.
- [ ] **Detecção automática de paredes/fog no mapa** — detectar paredes e portas ao importar o mapa para montar fog of war e iluminação sem traçar tudo à mão.
- [x] **Character vault** — levar o personagem entre campanhas/mesas, sem recriar a ficha.
- [ ] **Chat avançado** — whisper (mensagem privada), emote, falar como NPC e macros de rolagem/ação.
- [ ] **Cartas/decks** — baralhos e cartas (comprar, revelar e descartar) para sistemas e mecânicas que usam cartas.


### Escopo aprovado (14/12/2026) — editor de mapas estilo Inkarnate

- Aba própria **Meus Mapas** no Dungeon Delvers: usuário logado cria mapas guardados na conta, igual ao Cofre de Personagens (`users/{uid}/characters`). Projeto editável em JSON no Firestore (`users/{uid}/maps/{id}`) + exportar PNG + **usar na mesa** como fundo do battlemap.
- Várias bibliotecas por estilo, duas camadas: **tiles** (chão/parede/terreno) e **props** (objetos livres: mesa, cadeira, armadura, moedas). Bibliotecas aprovadas (CC0 ou livres p/ uso comercial): Kenney Cartography Pack, Map Pack, Tiny Town, Tiny Dungeon, Tiny Farm, Medieval RTS, Sci-Fi RTS, Roguelike/RPG pack, Roguelike Indoors, Roguelike Caves & Dungeons, Roguelike Modern City, RPG Urban Pack, 1-Bit Pack, Monochrome RPG, Monochrome Pirates, Sketch Town (+Expansion), Sketch Desert, Scribble Dungeons, Pirate Pack; Pixemith Fantasy Asset Pack (5.070 sprites de armas/armaduras/tesouro), Pixemith Dungeon, Pixemith Town/Interior/World; Frozen Crypt (gelo/Cocítos); Overworld cor+pergaminho; Pirate Port Town Vol.2 (deck/casco de navio); Winter Forest Village; RPG Beach Tileset (Stealthix). **AJ Labs não entra** (packs grandes são pagos; só a demo 4-cores é grátis). Renders top-down dos kits 3D do Kenney (Graveyard, Castle, Fantasy Town, Pirate, Furniture, Food, Nature) viram biblioteca de props renderizados via Three.js. Upload de props próprios do usuário (PNG -> R2, igual GIF) monta a biblioteca pessoal.
- Tipos de mapa: mapa-múndi, vila/cidade, interior de casa, dungeon, mar/barcos/praias/baías, interior de barco, biomas, urbano, sci-fi, fazenda, hex, 1-bit, sketch, e biblioteca Cocítos/Inferno de Dante (Season 2: gelo, lago congelado, traidores).
- **Criador manual primeiro.** Gerador aleatório de mapas fica para o **final**, usando as mesmas bibliotecas. IA detectando parede/visão e relevo 3D estão estacionados (não fazer).
- V1 do editor: camadas terreno/água, caminhos/rios, props, texto/rótulos, zoom/pan, desfazer/refazer, grid opcional.
- Parede desenhada e visão por token **já existem** no battlemap (`BattlemapCanvas.js`/`BattlemapView.js`: `walls`/`currentWall`, portas `isDoor`/`open`, `blockingWalls`, `drawFog` com `visionRadius`/`visionType` normal e darkvision, `fogEnabled`) — não repropor.

#### Dia 1 (14/12/2026) — fundação feita

- [x] Modelo de dados JSON (`js/maps/mapModel.js`): nome, tipo, tamanho, grid, camadas terreno/água/caminhos/props/textos, thumbnail reservado.
- [x] Aba **Meus Mapas** (`js/components/MyMapsView.js`, ligada na `LandingView`): visitante vê aviso de login; logado cria (nome + tipo), lista com thumbnail placeholder, abre editor-esqueleto (canvas, zoom/pan, grade e camadas), renomeia e exclui com confirmação; salva em `users/{uid}/maps/{id}`.
- [x] Primeira biblioteca instalada: **Kenney Cartography Pack** (CC0) em `public/map-assets/kenney-cartography/` com `manifest.json` (nome, categoria, arquivo, camada) e `License.txt`; registro das bibliotecas em `js/maps/mapLibraries.js`.
- [x] Ajustes pós-teste do Douglas (14/12/2026): botão Centralizar centraliza de verdade (zoom de ajuste + pan centrado no canvas); **tamanho personalizável** do mapa (largura × altura, 320–8192 px) na criação — padrão do tipo como sugestão — e edição do tamanho no editor, salvando no JSON. Mapa Selene (Vila/Cidade 1600×1200) validado logado pelo Douglas.
- [x] **Progressão acelerada (14/12/2026)**: pincel de terreno/água + borracha com paleta dos manifestos, props livres (colocar/mover/escala/rotação/excluir), textos/rótulos (adicionar/editar/mover/excluir), desfazer/refazer (botões e Ctrl+Z/Y), exportar PNG (com miniatura) e **Usar na mesa** (envia PNG via upload de mídia/R2, copia a URL para colar em Alterar fundo do battlemap e guarda tableImageUrl no mapa). Bibliotecas instaladas: Kenney Cartography (88), Map Pack (192), Tiny Town (134), Tiny Dungeon (134), Medieval RTS (130), Pirate Pack (202) e Scribble Dungeons (138), todas CC0 com manifest.json + License.txt.
- [x] Mais camadas pintáveis (Terreno, Água, Caminhos/rios, Estruturas, Natureza, Interior/mobiliário, Detalhes + Props livres + Textos) com migração suave de mapas antigos e biblioteca por categorias normalizadas (caminhos, itens, casas, torres, árvores, mesas e cadeiras, natureza, água, construções, marcadores, personagens, texturas) com contagem e camada sugerida ao escolher o asset.
- [x] Bibliotecas categorizadas na entrada (nome/pasta + análise de cor dos PNGs genéricos tile_####) e novas categorias montanhas/terrenos/penhascos. Instaladas e categorizadas (CC0, License.txt): 24 bibliotecas Kenney no total (Cartography, Map, Tiny Town/Dungeon/Farm, Medieval/Sci-Fi RTS, Roguelike RPG/Indoors/Caves/Modern City, RPG Urban, 1-Bit, Monochrome RPG/Pirates, Sketch Town/+Expansion/Desert, Scribble Dungeons, Pirate, Hexagon, Top-down Shooter, RPG Base, Isometric Landscape), 5.196 assets. Bloqueios registrados: Pixemith/Frozen Crypt/Overworld/Pirate Port Town/Winter Forest/Beach/Jestan/Mossvale/Screaming Brain são itch.io sem download direto (exigem clique/preço zero na página) — não embutidos nesta leva; Larchrow não embutido (licença veda redistribuir os arquivos); Pixel Terrain Biomes é pago (US$ 6,49), fora da lista.
- [x] Packs baixados manualmente pelo Douglas (DownloadsFora, pasta preservada) instalados e categorizados: Pixemith Town/Interior/World (CC0, tilesets fatiados 16x16 pelo índice + frame estático dos animados), Jestan Classic RPG (sheet fatiada), Mossvale Free (58 assets, uso comercial sem revender assets sozinhos) e Screaming Brain Top Down Dungeon (CC0, sheets 64x64 fatiadas, magenta removido para transparência).
- [ ] Próximo: caminhos/rios desenhados, mais bibliotecas aprovadas (Pixemith, Frozen Crypt, Overworld etc.), upload de props pessoais e gerador aleatório no final.


## 📚 Histórico de Recursos Já Implementados

<details>
<summary><b>Clique para expandir o histórico de 32 módulos já entregues</b></summary>

1. **Charactermancer D&D 5e:** Criador de personagem passo a passo (SRD 2014 & One D&D 2024), tradução neural em tempo real e injeção automática na ficha.
2. **Dynamic Fog of War:** Névoa dinâmica com linha de visão (LoS) em tempo real e traçado de paredes bloqueadoras.
3. **Soundpad dos Jogadores com Edição de Áudio:** Upload sem limite, corte de até 20s no navegador e disparo sincronizado.
4. **Relógio de Sessão & Ciclo Dia/Noite:** Ajuste manual de horário (clique duplo) com iluminação ambiente reativa.
5. **Efeitos Climáticos Avançados:** Filtro realista de noite, lua de sangue parabólica, chuva, névoa e veneno não-distorcido.
6. **Sistema de Dados 3D & Dice Skins:** Rolagem realista com dados de metal, cristal e magma com rastros visuais.
7. **Loot Chest & Economia:** Baú com distribuição de itens e ouro entre jogadores em tempo real.
8. **Mercadores & Lojas:** Loja de itens com geração de mercadorias por IA e cálculo automático de moedas.
9. **Grimório de Almas & Pactos do Diabo:** Sistema de pactos de alto risco com sugestões narrativas da IA Gemini.
10. **World Map Interativo (Atlas):** Mapa mundi com pontos de interesse (POIs) e transição direta para battlemaps.
11. **Bestiário & Invocador de NPCs:** Spawn direto no battlemap com badges de CA, PV e ND.
12. **Cutscenes Cinematográficas:** Revelação de imagens em tela cheia com trilha sonora sincronizada para toda a mesa.
13. **Painéis Reorganizados & Layout Minecraft:** Interface em abas limpas horizontais sem barras de rolagem desnecessárias.
14. **Segurança Multi-Campanha:** PIN individual de 4 dígitos para cada ficha e proteção por senha de sala e de mestre.

</details>

---

**Última Atualização:** 13/12/2026  
**Status da Versão:** Estável & Homologada ✅

### 13/12/2026 — Cofre de Personagens (v2.19.0)

- Item **Character vault** saiu do backlog: área Meus Personagens/Cofre na aba Meus Heróis (logado), criação sem mesa com o criador visual salvando em `users/{uid}/characters`, abertura/edição da ficha do cofre, cópia automática das fichas já vinculadas à conta e levar/copiar do cofre para uma campanha. Sem migração destrutiva; personagens de campanha seguem como antes.
- Upload de GIF/arquivo pelo Worker/R2 quando `VITE_ICON_WORKER_URL` está configurado (original no R2, só URL no Firestore, limite claro de 8 MiB).

## Frente futura — Monetização do Dungeon Delvers (anotação de backlog, 14/12/2026)

> Anotação de backlog/frente futura aprovada pelo Douglas. NÃO é implementação aprovada; nada aqui foi implementado.

- Contexto: os assets do editor de mapas são CC0 (uso comercial permitido), então monetizar não quebra licença.
- Caminhos, do mais fácil ao mais trabalhoso:
  1. Apoio/doação (Pix, Apoia-se/Patreon) — zero atrito, recomendado como primeiro passo.
  2. Premium para mestre — gratuito para jogador, pago para mestre com extras (mais mapas no Meus Mapas/Cofre, upload maior, bibliotecas extras, sem limite de campanhas); o editor de mapas é o recurso âncora do plano pago.
  3. Anúncios (AdSense) — rende pouco com tráfego pequeno, evitar.
  4. Vender o produto (VTT/editor empacotado para outros mestres).
- Recomendação registrada: hoje o site é do Douglas e da mesa dele; monetização de verdade pede usuários externos, divulgação, suporte e estabilidade. Passo certo: botão de apoio primeiro, premium desenhado para quando editor de mapas e Cofre estiverem redondos.

### Editor de mapas - layout, autosave e navegação (14/12/2026, branch dev, sem commit)

- Entrou nesta rodada: layout esquerda (ferramentas, propriedades, camadas com contagem/ativa/mostrar-ocultar, camada do pincel e tamanho do mapa), centro (mapa + barra inferior com zoom, centralizar, grade, Atalhos e estado do autosave) e direita (biblioteca); nome do mapa editável no topo; sliders com número para tamanho, rotação e opacidade do prop selecionado.
- Atalhos fora da campanha: botão Atalhos na tela inicial, em Meus Mapas e no editor; Ctrl+Shift+K abre o mesmo painel editável nessas telas (o modal passou a ser montado também na landing/showcase), mantendo a preferência por papel.
- Autosave com debounce de 2,5s só quando o conteúdo muda de verdade, indicador Salvando/Salvo/pendente/erro, botão Salvar manual mantido. Pan com botão direito e do meio em qualquer ferramenta, sem menu de contexto no canvas; arrastar com Selecionar faz retângulo e seleciona vários props/textos para mover e excluir juntos (Delete também exclui).
- Limite do mapa: pincel/borracha só dentro de 0..largura e 0..altura, props/textos limitados à área ao colocar e arrastar, e a renderização/exportação usa clip no retângulo do mapa, inclusive para sobras já salvas em mapas existentes.
- Próximos passos do editor (referência Inkarnate do Douglas, não entrou nesta rodada): recentes/favoritos na biblioteca, arrastar camadas para reordenar, barra superior contextual mais rica por ferramenta/seleção e miniaturas da grade padronizadas em 40-48px.

### Land tool - desenhar o terreno (frente futura, pedido do Douglas inspirado no Inkarnate dele)

- Ideia: pincel de forma livre que adiciona/remove terra sobre a água, com tamanho do pincel, rugosidade/suavidade da borda e textura do terreno trocável (areia, grama, neve, pedra, pergaminho etc.) usando assets das bibliotecas já instaladas.
- Modelo de camadas (refino do Douglas): as camadas de base água e terra NÃO são pintadas com tiles/assets; são editáveis só pela forma desenhada. Água é o fundo; terra é a máscara desenhada por cima. As camadas acima da base (caminhos/rios, estruturas, natureza, interior, detalhes, props livres e texto) continuam recebendo tiles, props e assets normalmente. Quando o land tool existir, a paleta de assets não deve oferecer pintura nas camadas de base.
- Modelo de dados proposto: campo novo e opcional no JSON do mapa, por exemplo base: { waterTexture, landTexture, landMask } com a máscara como lista de pinceladas vetoriais (pontos, raio, modo adicionar/remover, rugosidade) ou grade de células com cobertura; mapas antigos sem o campo continuam abrindo como hoje (compatível com o Selene).
- Migração segura dos mapas existentes: tiles já pintados nas camadas Terreno/Água NÃO são apagados nem convertidos automaticamente na abertura; a base desenhada só passa a valer quando o usuário usar o land tool naquele mapa, com confirmação e desfazer disponível. Proposta: na primeira edição com land tool, gerar a máscara inicial a partir dos tiles de terra existentes e manter os tiles antigos ocultos por trás da base, sem perder o mapa salvo.
- Renderização/exportação: desenhar água (fundo), depois a máscara de terra com a textura escolhida recortada pela máscara, depois as camadas acima; tudo dentro do clip do retângulo do mapa. A grade continua por cima da base e o PNG exportado e o uso na mesa usam a mesma função de desenho, então a base aparece igual nos três lugares.
- Não implementar nesta rodada: é frente maior, separada da reformulação de layout/atalhos/autosave.
### Assets do editor compactados (14/12/2026)

- public/map-assets otimizado de 52,09 MB para 20,92 MB (9.267 arquivos, -59,8%), mantendo PNG e os mesmos caminhos (mapas salvos intactos): recompressão lossless, paleta de 256 cores onde não há perda ou onde a economia é grande, manifestos minificados.

### Seguranca - upgrade do Vite (frente futura, nao implementar agora)
- Upgrade do Vite de 5.4.21 para 6.4.6+ por causa da CVE-2026-140097 (falha critica 9.1 no dev server do Vite, explorada desde 10/12/2026 contra dev servers expostos a rede; linhas 4.x/5.x nunca receberam patch).
- Bundle de producao via vite build nao e afetado; o risco e o dev server alcancavel pela rede/tunel.
- E upgrade major: merece frente propria, com teste de plugins/config e build, depois da rodada atual dos 4 agentes.
- Enquanto isso: manter o dev server so em localhost e o tunel fechado quando nao estiver em uso.
