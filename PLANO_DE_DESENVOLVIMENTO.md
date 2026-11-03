# 🗺️ Plano de Desenvolvimento - Ficha RPG

Este documento organiza o progresso, as próximas funcionalidades e o planejamento de reformulação do sistema.

---

## ✅ Concluídos Recentemente (Sprint 1)

### 🌟 Página Inicial de Showcase com Carrossel (`HeroShowcase.js`)
- **Carrossel Interativo:** 8 funcionalidades principais apresentadas em slides animados (Battlemap, Combate, Soundboard, Clima, IA Gemini, Ficha 5e, Atlas e Dados 3D) com suporte a touch/swipe e navegação rápida por ícones.
- **Vitrine & Ações Rápidas:** Grade com 16 features detalhadas e botões de acesso direto ("Criar Conta" ou "Entrar como Visitante").

### 🔐 Autenticação & Sistema Seguro de Vínculo de Personagens
- **Login Completo:** E-mail/Senha e Google OAuth com `AuthModal.js` e perfil persistido no Firestore (`userProfile`).
- **Vínculo com Aprovação do Mestre:** Jogadores solicitam vínculo de heróis disponíveis; o Mestre recebe na hora no topo do painel (`MasterView.js`) e pode Aprovar ou Recusar.
- **Bloqueio Exclusivo:** Personagens pertencentes a outro jogador ficam com crachá `🔒 Ocupado` e bloqueados contra seleção de terceiros.
- **Desvinculação Descomplicada:** O jogador proprietário pode desvincular seu herói pelo card, e o Mestre também possui botão rápido para desvincular qualquer ficha.

---

## 🎨 EM ANDAMENTO: Opção C — Reformulação Visual, UX/Design & Navegação Global
*Foco na modernização visual, fluidez, identidade dark fantasy premium e produtividade rápida.*

- [ ] **1. Dock de Navegação Flutuante Superior (Modern Glassmorphism):**
  - Barra de ferramentas translúcida, compacta e centralizada com blur elegante, micro-animações, ícones intuitivos e sem poluição visual ou sobreposições.
- [ ] **2. Command Palette Global (`Ctrl + K` / `Cmd + K`):**
  - Modal de busca instantânea com teclado: busca rápida de magias, monstros do SRD, itens, regras rápidas e comandos de sessão (`/rolar 1d20+5`, `/descanso`, `/clima`, `/mapa`).
- [ ] **3. Modo Cinema / Foco Tático no Battlemap:**
  - Botão de recolhimento de HUDs para visão 100% limpa em tela cheia, ideal para projeção em TV / mesa digital.
- [ ] **4. Revitalização Visual da Landing Page & Cabeçalhos:**
  - Layout mais moderno, badges de status, cards de campanha com melhor feedback de clique e responsividade refinada.

---

## 🗺️ FUTURO (Opção A): Gerador de Mapas Integrado (Dungeon & Battlemap Generator)
*(Registrado para implementação após a consolidação da reformulação visual)*

- **1. Gerador Procedural em Canvas (Instantâneo & 0 Latência):**
  - **Masmorras (Dungeons):** Salas retangulares conectadas por corredores, com ladrilhos de pedra, portas, baús e tochas.
  - **Cavernas Orgânicas (Cellular Automata):** Paredes rochosas orgânicas, lagos subterrâneos, lava ou ácido.
  - **Florestas & Ermos:** Clareiras com árvores, pedras, trilhas de terra e fogueira de acampamento.
  - **Ruínas & Templos:** Pilares, altares cerimoniais e pisos de mosaico rachado.
  - ⚡ **Auto-Walls para Névoa de Guerra (Line of Sight):** O gerador já calcula automaticamente as coordenadas das paredes e as injeta no array `walls` do Fog of War, ativando a visão dinâmica sem trabalho manual.
- **2. Gerador Visual por IA (Prompt Livre):**
  - Integração com Gemini / Pollinations AI para gerar battlemaps ilustrados a partir de descrições textuais.
- **3. Biblioteca de Presets Táticos Prontos:**
  - Pack de mapas táticos em alta resolução prontos para carregar com 1 clique (Taverna, Navio Pirata, Esgotos, Arena, Cripta).

---

## ⚔️ FUTURO (Opção B): Ferramentas Avançadas para Mestre e Jogadores
*(Registrado para implementação após a consolidação da reformulação visual)*

### 👑 Para o Mestre (DM Tools)
- **1. Improvisador Instantâneo de NPCs (1 Clique):**
  - Pop-up ultrarrápido com IA/tabelas que gera Nome, Raça, Maneirismo, Segredo Oculto e Boato Regional.
- **2. Balanceador & Calculadora de Encontros (D&D 5e CR):**
  - Cálculo dinâmico do orçamento de XP da sessão (Fácil, Médio, Difícil, Mortal) baseado no nível do grupo e monstros ativos.
- **3. Zonas de Perigo & Armadilhas (Hazards Interativos no Mapa):**
  - Pintura de zonas ativas no grid (Lava, Gás Tóxico, Espinhos). Trigger automático ao entrar ou iniciar turno.
- **4. Tinta Mágica / Laser Pointer Temporário:**
  - Desenhos táticos que desaparecem sozinhos após 3 segundos.
- **5. Gerador Express de Loot & Tesouros:**
  - Tabelas de recompensas automáticas por ND (moedas, gemas com valores, poções e itens mágicos 5e).
- **6. Exportador de campanha:**
  - Exportar a campanha em vários formatos diferentes para que possa ser carregada em outros dispositivos ou plataformas, também exportar as fichas dos jogadores, anotações do mestre e todos os dados, seja em pdf, docs, tabelas, planilhas ou arquivos de configuração do próprio sistema.

### 🛡️ Para os Jogadores (Player Tools)
- **1. Pets, Familiares e Montarias:**
  - Aba na ficha com estatísticas do animal/familiar e spawn de mini-token vinculado no mapa.
- **2. Gerenciador de Descanso Automatizado (Curto & Longo):**
  - Descanso Curto com gasto de Dados de Vida e recuperação de recursos rápidos; Descanso Longo com restauração integral de PV e magias.
- **3. Grimório Rápido com Filtros & Quick-Cast:**
  - Busca por nível/escola/concentração com botão de conjuração que desconta o slot e rola no chat.
- **4. Rastreador de Recursos Customizáveis (Pips / Counters):**
  - Contadores rápidos de Fúria, Ki, Inspiração e Munição.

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
