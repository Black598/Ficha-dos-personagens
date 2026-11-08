# 🗺️ Plano de Desenvolvimento - Ficha RPG

Documento mestre de organização, acompanhamento de sprints e roadmap de funcionalidades do sistema.

---

## 🚀 Status Atual do Projeto

| Sprint       | Foco Principal                                                       |    Status    |
| :----------- | :------------------------------------------------------------------- | :----------: |
| **Sprint 1** | Showcase Inicial, Autenticação Firebase, Gestão de Vínculo de Fichas | ✅ Concluída |
| **Sprint 2** | Reformulação Visual Glassmorphism & Command Palette Global           | 🎯 Planejada |
| **Sprint 3** | Gerador de Mapas & Dungeons Procedural                               |  ⏳ Backlog  |

---

## 🎨 EM ANDAMENTO
- ao entrar pela primeira vez ou como visitante, mostrar todas as campanhas existentes na base de dados, mastrar as com senha pedir senha para entrar, dentro das publicas, na sala do mestre é possivel alterar a visibilidade da campanha para publica ou privada, como também definir se tem senha ou não e alterar a senha da campanha, definir também se você é o mestre dessa campanha e precisar logar apenas uma vez com a senha do mestre. 
- Verificar se tem como deixar o login via google do firebase sem ser popup
- ao entrar pela primeira vez ou como visitante, mostrar um passo a passo de como usar o site. 
- a ideia de criar mais sessões é uma boa ideia, mas pode ser muita coisa para a pessoa gerenciar, o ideal seria ter uma forma de separar por campanha e dentro da campanha ter as sessões, ou só uma sessão por campanha. (ainda não realizar, estudando a possibilidade)
- voice chat e video chat, compartilhar tela e mais opções (ainda não realizar, estudando a possibilidade)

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

---

## 🗺️ BACKLOG FUTURO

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

**Última Atualização:** 05/11/2026  
**Status da Versão:** Estável & Homologada ✅
