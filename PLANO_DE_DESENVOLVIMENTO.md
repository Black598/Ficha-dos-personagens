# 🗺️ Plano de Desenvolvimento - Ficha RPG

Este documento organiza o progresso e as próximas funcionalidades do sistema.

---

## 🚀 Próximas Implementações (Pendentes)

### 🐺 1. Pets, Familiares e Montarias
- **Conceito:** Aba dedicada na ficha para Pets com tokens independentes no mapa.

### ☣️ 2. Zonas de Perigo Automáticas (Hazards)
- **Conceito:** Áreas de dano contínuo (lava, gás) que aplicam efeitos automaticamente ao entrar.

### 🛡️ 3. Automação Tática de Condições
- **Conceito:** Pulo automático de turnos para personagens paralisados e dano contínuo (sangramento/fogo) automatizado.

### 🩸 4. Cicatrizes de Batalha (Efeitos Persistentes)
- **Conceito:** Marcas de magias (crateras, queimaduras) que permanecem no mapa.

### 💬 5. Tinta Mágica (Laser Pointer)
- **Conceito:** Desenhos temporários que desaparecem após 3 segundos para indicar táticas.

### 🃏 6. Deck de Cartas Sincronizado *(Em avaliação)*
- **Conceito:** Baralhos customizáveis (ex: Tarô, Encontros) com animação 3D de revelação global.

### 🏥 7. Gestor Rápido de Descanso Curto (Short Rest Recovery)
- **Conceito:** Interface limpa que permite rolar e gastar Dados de Vida (`Hit Dice`) nas pausas, somando bônus de Constituição e recuperando a vida de forma automatizada.

### 🗡️ 8. HUD Flutuante de Ações Rápidas (Quick Action HUD)
- **Conceito:** Barra colapsável com atalhos das 3 principais armas/magias do jogador para atacar/rolar dano com 1 clique sem abrir a ficha.

---

## 🛠️ Recursos de Praticidade e Qualidade de Vida (QoL)

### 👑 Para Facilitação do Mestre (DM QoL)
- **🎭 Improvisador Instantâneo de NPCs (Insta-NPC Generator):**
  - **Conceito:** Gerador rápido com IA Gemini que cria nome, traço de personalidade, segredo oculto e boato do NPC em 2 segundos para improvisação em tavernas ou cidades. *(Não vai para o bestiário, é só para uso imediato do Mestre)*

---

## ✅ Concluídos

As funcionalidades abaixo já foram implementadas e estão operacionais.

### 🎯 Retícula de Marcação de Alvo (Target Lock Reticle)
- Jogador clica no token de um monstro/NPC para marcá-lo como "Alvo Ativo".
- Retícula pontilhada vermelha giratória exibida sobre o alvo para todos.
- Rolagens de ataque subsequentes comparam automaticamente contra a CA do alvo e informam no chat se **ACERTOU** ou **ERROU**.
- HP do mapa sincronizado em tempo real com a ficha do personagem.
- Nome do próprio jogador oculto abaixo do seu token no mapa.
- HUD de PV/edição restrito ao Mestre e ao proprietário do token (monstros sem exposição para jogadores).

### 🧪 Calculadora e Automação de Condições (Auto-Modifiers)
- O sistema lê as condições ativas na ficha (Envenenado, Caído, Cego, Assustado, Invisível...) e aplica **Vantagem** ou **Desvantagem** automaticamente nos testes de d20 pertinentes.
- Escolhas manuais do jogador sobrescrevem a automação.
- Efeitos conflitantes (vantagem + desvantagem simultâneas) se anulam, resultando em rolagem normal — seguindo a regra oficial do D&D 5e.

### 🎲 Rolagem Expressa de Iniciativa (NPC Fast Initiative)
- Botão no painel de combate do Mestre para rolar iniciativa em massa para todos os NPCs/monstros ativos.

### 📚 Importador de Criaturas da Biblioteca (NPC Library Importer)
- Botão "Biblioteca" adicionado ao painel de Ameaças e NPCs.
- Abre um modal de pesquisa com todas as criaturas pré-salvas no Bestiário pessoal da biblioteca.
- Mapeia e preenche automaticamente o nome, CA, PV e Habilidades no combate ativo.

### 👁️ Mini-Ficha Rápida (Tooltip de Monstro) no Battlemap
- Card acrílico (glassmorphism) flutuante exibido para o Mestre ao passar o mouse sobre um token de monstro.
- Exibe: Nome, CR, PV, CA e Descrição.

### 1. 🎒 Inventário Visual (Grid/Slots) & Equipamentos
- **Features:** Grid 24 slots, ícones automáticos, sistema de equipar, bônus dinâmicos e **Adição Direta de Itens** (sem texto).

### 2. ⚔️ Combate Avançado & Iniciativa
- **Features:**
  - **Iniciativa Drag & Drop:** Reordene combatentes arrastando.
  - **Edição Direta:** Altere valores na lista.
  - **Ações em Massa:** Selecione múltiplos heróis para aplicar Dano, Cura ou XP de uma vez.
  - **Adição Rápida:** Botão para carregar todos os jogadores na iniciativa.
  - **Tutoriais Integrados:** Guias atualizados para Mestre e Jogadores cobrindo VTT, Som e Alquimia.

### 3. ⛈️ Clima e Imersão Atmosférica
- **Features:** 10 efeitos sincronizados — Chuva, Neve, Fogo, **Tempestade** ⚡ (relâmpagos), **Tempestade de Areia**, **Pétalas** 🌸, Névoa, Lua de Sangue, Veneno e Noite. Invisíveis para o Mestre.

### 4. 👤 Gerador de NPCs (IA)
- **Features:** Integração com Gemini para gerar NPCs completos (Nome, Background, Segredos e Stats) com um clique.

### 5. 🏰 Gestão de Campanhas & Importação
- **Features:** Criação de salas, exclusão atômica de dados e importação via ID para recuperação de salas.

### 6. 💰 Loot, Barganhas e Biblioteca
- _Sistemas base de exploração e interação._

### 7. 🐾 Bestiário & Glossário com Busca Inteligente
- **Features:**
  - **Monstros** 👹: Aba do Mestre com CR, PV, CA, Tipo e Habilidades.
  - **Glossário Animal** 🐾: Aberto para jogadores registrarem animais descobertos.
  - **Filtros Avançados:** Filtro por CA, PV, Tipo e ND (CR), com ordenação dinâmica e busca textual rápida.

### 8. 🔊 Soundboard Sincronizado & Global
- **Features:**
  - **Atmosferas:** Músicas de fundo em loop (Taverna, Floresta, Combate, etc.) com suporte a **YouTube**.
  - **Sincronização:** Quando o mestre toca uma música, ela toca para todos em tempo real.
  - **Sincronização Audiovisual:** Ao mudar o clima visual (Chuva, Neve), o áudio correspondente toca automaticamente.
  - **Criação Dinâmica:** Botão (+) para o mestre adicionar atmosferas personalizadas.
  - **Menu Hambúrguer SFX:** Biblioteca expandida de efeitos sonoros categorizados.
  - **Controle de Volume:** Slider para ajustar o volume globalmente.
  - **Instant SFX:** Sons rápidos para feedback imediato.

### 9. 🗺️ Mapa de Batalha (VTT) Integrado
- **Features:**
  - **Fase 1:** Pan, Zoom e grid de alta resolução.
  - **Fase 2:** Tokens Drag & Drop, sincronização em tempo real e Snap-to-grid.
  - **Fase 3:** Auras em tokens, efeitos de ataques e marcadores visuais.
  - **Fase 4:** Gestão Multi-Mapas, Fog of War (Névoa de Guerra) e Props.
  - **Fase 5:** Visão Dinâmica (Tokens revelam névoa ao redor).
  - **Fase 6:** Sistema de Dados 3D persistente integrado na UI do mapa.

### 10. 🗺️ Mapa do Mundo Interativo (Atlas)
- **Features:**
  - **Fase 1:** Renderização de Mapa Mundi com Pan/Zoom independente.
  - **Fase 2:** Pins de Localidade com lore.
  - **Fase 3:** "Fast Travel" (abrir mapa de batalha da região).
  - **Fase 4:** Integração com Google Drive para mapas HD.

### 11. 🧪 Alquimia e Crafting
- **Features:** Caldeirão e Bigorna com receitas, IA (Gemini) integrada, consumo automático de ingredientes e feedback visual.

### 12. 🛒 Loja do Mestre (Trading System)
- **Features:** Vitrine de venda, geração de itens por IA, especialização de vendedores, raridades de itens e sistema de compra automatizado.

### 13. 🔊 Soundpad dos Jogadores com Corte Personalizado & Sem Limites
- **Features:**
  - Interface customizável para os jogadores carregarem áudios e links (Max 8MB por arquivo).
  - **Sem limite de quantidade de áudios** por personagem.
  - **Slicing de Áudio:** Pré-visualização do áudio com slider interativo para cortar e escolher uma janela de no máximo 20 segundos para tocar.
  - **Sincronização Global:** Áudios disparados tocam automaticamente para todos os jogadores online.

### 🎲 14. Personalização de Dados (Dice Skins)
- **Features:** Skins avançadas em 3D (Metal, Cristal, Magma), color picker livre, trilha de partículas brilhante e persistência local.

### 🕒 15. Relógio de Sessão (In-Game Time)
- **Features:** Avanço do tempo pelo Mestre, Relógio persistente para todos e iluminação diurna/noturna reativa automática.

### 🌫️ 16. Névoa de Guerra Dinâmica (Dynamic Fog of War)
- **Features:** Traçado de paredes (obstáculos), cálculo de Linha de Visão (LoS) em tempo real e remoção automática de névoa baseado no raio de visão do token.

### 📱 17. Otimização Mobile-First & UX
- **Features:** Menus hambúrguer responsivos, reposicionamento de chat/relógio, HUD centralizado e ajuste de pixels.

### 🎬 18. Apresentação Cinematográfica (Modo "Cutscene")
- **Features:** Revelação dramática, fade-in de imagem de impacto centralizada e som sincronizado para todos.

### 🔒 19. Camada de Segurança e Multi-Campanha (Portão & PIN)
- **Features:** Landing page para salas, senhas de sala e de mestre, autenticação persistente e PIN de 4 dígitos individual de personagem.

### 🧙‍♂️ 20. Assistente de Criação (Creation Mentor)
- **Features:** Sidebar inteligente com rolagem de atributos 3D assistida, wiki do D&D via AI, chat consultivo de regras e distribuição visual.

### 🎒 21. Interface de Abas Estilo Minecraft & Painéis Separados
- **Features:** Abas Minecraft organizadas, menu horizontal superior livre de sobreposições e localização segura do PIN nas Configurações.

### 👑 22. Dashboard do Mestre Premium Unificada
- **Features:** Interface do Mestre remodelada em abas horizontais transparentes alinhada ao visual do jogador.

### 💀 23. Grimório de Almas Avançado com IA
- **Features:** Customização de regras e sugestão de efeitos narrativos sombrios gerados por IA.

### ⏰ 24. Ajuste Manual do Relógio de Sessão
- **Features:** Clique duplo no relógio para digitação livre e precisa de horas e minutos.

### 🎨 25. Editor de GUI Arraste-e-Solte Dinâmico (Mestre)
- **Features:** Organização de blocos laterais em colunas, toggles de visibilidade e visual Glassmorphism avançado.

### 🎨 26. Melhoria Premium do Menu de Ações & VTT Scrollbar Fix
- **Features:** Barra de comandos translúcida acrílica, micro-animações nas seleções e ocultação perfeita de scrollbars no Windows.

### 👑 27. Painel de Controle do Mestre em Abas/Menus (MasterControls)
- **Features:** Reestruturação de controles do DM em sub-abas acrílicas compactas de Som, Tempo, Clima e Notas.

### 👹 28. Invocador Visual de Criaturas & Crachás de Tokens
- **Features:** Spawn visual de criaturas (Bestiário/NPCs) com badges (CA/PV/ND) e pílulas de nome acrílicas brilhantes sob os tokens.

### 29. 📏 Praticidade Tática, Régua de Medição, Pings & HUD de Tokens
  - ✅ **Filtro de Noite & Lua de Sangue Realistas**
  - ✅ **Filtro de Veneno Não Distorcido**
  - ✅ **Partículas Globais Expandidas (VTT & Ficha)**
  - ✅ **Lua de Sangue Celestial em Órbita Parabólica**
  - ✅ **Lua Prateada Celestial por trás da ficha**
  - ✅ **Sistema Multiclimal Sincronizado (Multi-Environments)**

### 🔊 31. Configurações de Som Customizáveis e Praticidades de Áudio (QoL)
- **Status:** Concluído ✅
- **Features:**
  - ✅ Chave Geral de Silenciamento
  - ✅ Sons por Ação Configuráveis
  - ✅ Filtro de Soundpad de Outros Jogadores
  - ✅ Mute Total nos Lobbies
  - ✅ Persistência Local
  - ✅ Rolagem Direta de Iniciativa com Dado 🎲
  - ✅ Rola-Dados de Conjuração e Dano de Magias 🪄💥
  - ✅ Atributos de Magia e Salvaguarda Automáticos por Classe 🔮

### 🥷🏿 32. Charactermancer D&D 5e (Criação de Personagem Assistida & Automatizada)
- **Status:** Concluído ✅
- **Features:**
  - ✅ Escolha de Livro de Regras (SRD 2014 & One D&D 2024)
  - ✅ Navegação em Abas passo a passo
  - ✅ Extrator Rico de Dados 5eTools
  - ✅ Tradutor Neural IA em Tempo Real
  - ✅ Fallback Visual com Redes Neurais (Pollinations AI)
  - ✅ Rota de Fuga Homebrew
  - ✅ Injeção de Ficha Automatizada

---

**Última atualização:** 25/05/2026
**Próximo passo:** Pets, Familiares e Montarias / Zonas de Perigo (Hazards).
