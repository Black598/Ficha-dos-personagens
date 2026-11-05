# 🗺️ Plano de Desenvolvimento - Ficha RPG

Documento mestre de organização, acompanhamento de sprints e roadmap de funcionalidades do sistema.

---

## 🚀 Status Atual do Projeto

| Sprint | Foco Principal | Status |
| :--- | :--- | :---: |
| **Sprint 1** | Showcase Inicial, Autenticação Firebase, Gestão de Vínculo de Fichas | ✅ Concluída |
| **Sprint 2** | Reformulação Visual Glassmorphism & Command Palette Global | 🎯 Planejada |
| **Sprint 3** | Gerador de Mapas & Dungeons Procedural | ⏳ Backlog |

---

## 🎨 EM ANDAMENTO
*Nenhum item pendente no momento. Todos os itens recentes foram homologados com sucesso.*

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

---

## 🎯 PRÓXIMA ETAPA (Sprint 2: Interface & Usabilidade)

- [ ] **1. Dock de Navegação Flutuante Superior (Glassmorphism):**
  - Barra de ferramentas compacta, centralizada, translúcida, com micro-animações e sem sobreposições.
- [ ] **2. Command Palette Global (`Ctrl + K` / `Cmd + K`):**
  - Busca instantânea de magias, monstros, itens, regras rápidas e comandos de sessão (`/rolar`, `/descanso`, `/clima`, `/mapa`).
- [ ] **3. Modo Cinema / Foco Tático no Battlemap:**
  - Ocultação de HUDs com um clique para projeção em TV ou mesa digital em tela limpa.
- [ ] **4. Modernização Visual da Landing:**
  - Badges de status aprimorados e feedback tátil nos cards de campanhas.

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
