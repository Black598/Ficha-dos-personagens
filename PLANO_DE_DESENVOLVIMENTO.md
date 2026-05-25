# 🗺️ Plano de Desenvolvimento - Ficha RPG

Este documento organiza o progresso e as próximas funcionalidades do sistema.

---

## 🚀 Próximas Implementações (Pendentes)

### 1. 🐺 Pets, Familiares e Montarias - PRIORIZAÇÃO APÓS CRIAÇÃO DO PERSONAGEM
- **Conceito:** Aba dedicada na ficha para Pets com tokens independentes no mapa.

### 🃏 2. Deck de Cartas Sincronizado - AINDA EM DUVIDA
- **Conceito:** Baralhos customizáveis (ex: Tarô, Encontros) com animação 3D de revelação global.

### ☣️ 3. Zonas de Perigo Automáticas (Hazards) - PRIORIZAÇÃO APÓS PETS
- **Conceito:** Áreas de dano contínuo (lava, gás) que aplicam efeitos automaticamente ao entrar.

### 🛡️ 4. Automação Tática de Condições - PRIORIZAÇÃO APÓS HAZARDS
- **Conceito:** Pulo automático de turnos para personagens paralisados e dano contínuo (sangramento/fogo) automatizado.

### 🩸 5. Cicatrizes de Batalha (Efeitos Persistentes) - PRIORIZAÇÃO APÓS AUTOMAÇÃO TÁTICA
- **Conceito:** Marcas de magias (crateras, queimaduras) que permanecem no mapa.

### 💬 6. Tinta Mágica (Laser Pointer) - PRIORIZAÇÃO APÓS CICATRIZES DE BATALHA
- **Conceito:** Desenhos temporários que desaparecem após 3 segundos para indicar táticas.

### 👁️ 7. Mini-Ficha Rápida (Tooltip de Monstro) - PRIORIZAÇÃO APÓS TINTA MÁGICA
- **Conceito:** Resumo de status ao passar o mouse sobre tokens para o Mestre.

---

## 🛠️ Recursos de Praticidade e Qualidade de Vida (QoL) - Pendentes

### 👑 Para Facilitação do Mestre (DM QoL) - PRIORIZAÇÃO APÓS MINI-FICHA RÁPIDA
- **🎲 Rolagem Expressa de Iniciativa (NPC Fast Initiative):**
  - **Conceito:** Rolagem automática de iniciativa para todos os NPCs e monstros ativos no combate baseada em suas fichas do bestiário, organizando e iniciando a ordem de turnos instantaneamente.
- **🎭 Improvisador Instantâneo de NPCs (Insta-NPC Generator):**
  - **Conceito:** Um gerador rápido alimentado pela IA Gemini que cria um nome, traço de personalidade marcante, segredo oculto e um boato que o NPC conhece em 2 segundos para auxiliar na improvisação em tavernas ou cidades. (Não vai para o bestiário, é só para o Mestre usar na hora).

### ⚔️ Para Facilitação dos Jogadores (Player QoL) - PRIORIZAÇÃO APÓS O DM QoL

- **🧪 Calculadora e Automação de Condições (Auto-Modifiers):**
  - **Conceito:** O sistema lê as condições ativas na ficha (ex: _Envenenado_ ou _Caído_) e aplica desvantagem ou vantagem automaticamente nos testes de dados pertinentes, poupando cálculo manual.
- **🎯 Retícula de Marcação de Alvo (Target Lock Reticle):**
  - **Conceito:** O jogador clica no token de um monstro para marcá-lo como "Alvo Ativo". Suas rolagens subsequentes de ataque no chat exibirão automaticamente se atingiram ou falharam contra a CA secreta do alvo!

---

## ✅ Concluídos

As funcionalidades abaixo já foram implementadas e estão operacionais.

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
  - ✅ **Filtro de Noite & Lua de Sangue Realistas:** Substituição dos antigos filtros de matiz (`hue-rotate(200deg)` e `hue-rotate(40deg)`) que distorciam as cores de avatares, moedas e componentes de UI. O novo filtro de noite preserva matizes originais, ajustando apenas brilho, contraste e saturação com um leve tom azulado extremamente cinematográfico!
  - ✅ **Filtro de Veneno Não Distorcido:** O ambiente de veneno agora aplica um filtro sutil e doentio sem transformar os avatares em monstros verdes neon, mantendo o design do jogo intacto e limpo!
  - ✅ **Partículas Globais Expandidas (VTT & Ficha):** A sobreposição climática global (`WeatherOverlay`) agora renderiza partículas animadas complexas para **todos** os 10 climas integrados:
    - 🌧️ **Chuva**: Gotas fluidas caindo.
    - 🌩️ **Tempestade**: Chuva torrencial pesada acoplada a efeitos de relâmpagos estroboscópicos e flashes de luz rápidos!
    - ❄️ **Neve**: Flocos geométricos suaves girando em queda livre.
    - 🌫️ **Névoa**: Nuvens de fumaça e névoa densa com opacidade flutuante.
    - 🔥 **Fogo**: Fagulhas e cinzas incandescentes subindo com vento lateral.
    - 🏜️ **Tempestade de Areia**: Grãos de poeira e areia fina cortando a tela horizontalmente em alta velocidade.
    - 🌸 **Pétalas**: Pétalas de cerejeira cor-de-rosa caindo e girando suavemente.
    - ☣️ **Veneno**: Esporos tóxicos verdes e bolhas radioativas flutuando de baixo para cima com desfoque de lente!
  - ✅ **Lua de Sangue Celestial em Órbita Parabólica:** Quando o clima de _Lua de Sangue_ está ativo, a partir das **17:30** do relógio do jogo, um corpo celeste em formato de esfera carmesim e halo brilhante surge na extrema esquerda (horizonte leste), sobe até o topo do céu (meio-céu) às 23:45 e desce em um arco geométrico perfeito até se pôr na extrema direita (horizonte oeste) às **06:00** da manhã seguinte! A posição da lua atualiza-se de forma sincronizada com os minutos reais de jogo.
  - ✅ **Lua Prateada Celestial e Camada por Trás da Ficha:** Adicionamos o mesmo trajeto orbital parabólico cinematográfico para a **Lua Normal** (uma belíssima esfera 3D prateada/brilhante) no clima de noite comum. Para garantir que nenhuma lua interfira na legibilidade ou bloqueie informações, o corpo celeste é renderizado com `z-index: 1` enquanto o container principal das fichas tem `z-index: 10`, fazendo com que os astros fiquem elegantemente posicionados **por trás** dos cards do personagem, visíveis apenas nos fundos e margens da interface.
  - ✅ **Sistema Multiclimal Sincronizado (Multi-Environments):** O Rastreador de Ambiente agora suporta a **seleção de múltiplos climas simultâneos** através de arrays reativos no Firebase. O mestre pode combinar a Noite com Chuva, Tempestade com Névoa, ou até Lua de Sangue com Fuligem de Fogo! O processador de partículas e os filtros de tintura da tela sobrepõem e integram os efeitos de forma otimizada e automática para todos os jogadores em tempo real!

### 🔊 31. Configurações de Som Customizáveis e Praticidades de Áudio (QoL)

- **Status:** Concluído ✅
- **Features:**
  - ✅ **Chave Geral de Silenciamento**: Controle mestre para ligar ou desligar completamente todos os efeitos sonoros de interface.
  - ✅ **Sons por Ação Configuráveis**: Caixa de configurações premium que permite ativar/desativar ou definir qualquer link customizado (MP3/WAV/YouTube) para ações específicas como _Abrir Ficha_, _Dados_, _Moedas/Inventário_, _Cura_, _Dano_, _Descanso Longo_, _Subir de Nível_, _Impacto Crítico_ e _Magias_.
  - ✅ **Filtro de Soundpad de Outros Jogadores**: Interruptor de privacidade para que o jogador decida se deseja escutar as faixas do Soundpad tocadas por terceiros.
  - ✅ **Mute Total nos Lobbies**: Silenciamento total de músicas ambientes, dados 3D, efeitos climáticos ou sonoros durante as telas de lobby/seleção.
  - ✅ **Persistência Local**: Configurações salvas de forma persistente e independente em `localStorage`, dando autonomia total a cada participante da mesa.
  - ✅ **Rolagem Direta de Iniciativa com Dado 🎲**: O campo de iniciativa do jogador e o criador de criaturas do mestre ganharam um botão de dado `🎲`. Ao clicar, rola-se o D20 em 3D, soma-se o modificador e o valor final é enviado instantaneamente para a ordem de turnos de combate.
  - ✅ **Rola-Dados de Conjuração e Dano de Magias 🪄💥**: Cada slot de magia do Grimório Arcano agora conta com dois campos e botões interativos idênticos aos de ataques: **Casting** (adiciona bônus ao teste D20 3D) e **Dano/Efeito** (suporta fórmulas de dados como `8d6` ou `2d10`, rolando os dados físicos em 3D). A Hotbar também executa ambos sequencialmente com stagger cinematográfico de 1.2s!
  - ✅ **Atributos de Magia e Salvaguarda Automáticos por Classe 🔮**: Integramos as regras oficiais do D&D 5e de forma reativa. O sistema detecta a classe do personagem (ex: Inteligência para Mago/Artífice, Sabedoria para Clérigo/Druida/Ranger, Carisma para Bardo/Sorcerer/Paladino/Warlock) e calcula instantaneamente a **CD de Salvaguarda**, **Modificador de Conjuração** e **Bônus de Ataque Mágico** no cabeçalho do Grimório. Slots de magia usam esse bônus de classe calculado como padrão automático se o campo específico de Casting estiver vazio!

### 🥷🏿 32. Charactermancer D&D 5e (Criação de Personagem Assistida & Automatizada)

- **Status:** Concluído ✅
- **Features:**
  - ✅ **Escolha de Livro de Regras:** Motor unificado que carrega os datasets do SRD 2014 e One D&D 2024 de forma isolada, evitando conflitos de regras.
  - ✅ **Navegação em Abas (Passo a Passo):** Guiado por barra de progresso cobrindo Raça, Classe, Atributos (Rolagem 3D 4d6 Drop Lowest / Distribuição Prática), Antecedentes, Perícias, Subclasse, Magias Iniciais e Identidade Visual.
  - ✅ **Extrator Rico de Dados 5eTools:** Scripts automatizados para buscar dados, lore, traços e habilidades diretamente do repositório 5eTools.
  - ✅ **Tradutor Neural IA em Tempo Real:** Sistema de detecção de descrições em inglês com tradução neural instantânea on-the-fly para o Português, preservando estruturas complexas como negritos, listas e tabelas e salvando em cache reativo por ficha.
  - ✅ **Fallback Visual com Redes Neurais (Pollinations AI):** Sistema inteligente em cascata para carregar retratos oficiais. Caso não haja retratos oficiais no banco de dados, gera dinamicamente uma ilustração profissional com Inteligência Artificial baseada no nome e características da raça/classe do herói na hora!
  - ✅ **Rota de Fuga Homebrew:** Permite customizações manuais de atributos e dados adicionados do zero a qualquer momento da criação.
  - ✅ **Injeção de Ficha Automatizada:** Grava e injeta escolhas de atributos, perícias e magias (calculando CDs e bônus dinâmicos de classe) diretamente na ficha ativa do Firebase.
  - ✅ **Correções do Criador (Wizard Fixes):**
    - Evolução completa com injeção automática de todas as habilidades da Subclasse.
    - Janela informativa estendida detalhando a lore, proficiências, dados de vida e características completas da classe.
    - Efeitos sonoros imersivos integrados (`AudioManager`) ao rolar ou distribuir atributos.
    - Dinheiro inicial integrado na mochila contendo a contagem e PO correta na algibeira.
    - Tradução integral em tempo real de todas as características para o Português.
    - Correção da sincronização de valores de atributos no Firebase.
    - Soma correta dos atributos com bônus de linhagem e origem (+2 e +1) incluídos no cálculo final.
    - Eliminação completa de falhas críticas ou congelamento da UI ao selecionar opções personalizadas (Homebrew).
    - Remoção do botão de "resetar" na ficha para atributos com valores alterados, mantendo apenas a rolagem natural de dados 3D.

## 🚀 Próximas Implementações (Pendentes)

### 1. Fix -

-Audio - permitir cortar audios maiores que 20s e sincronizar o áudio individual do player para todos os outros players.
-Audio - Não limitar quantidade de audios que o jogador consegue por personagem.
-Proeficiencia com armas + caixa para marcar proeficiencia e caso proeficiente adicionar o modificador nos ataques na ficha de armas.
-Filtro no glossário por CA, características e tal...
- 
### 2. 🎙️ Narrador Inteligente (Gemini) - NAO ADERI

- **Conceito:** A Inteligência Artificial reagindo em tempo real ao destino dos dados (Críticos e Falhas).

### 4. 🐺 Pets, Familiares e Montarias - PRIORIZAÇÃO APÓS CRIAÇÃO DO PERSONAGEM

- **Conceito:** Aba dedicada na ficha para Pets com tokens independentes no mapa.

### 🃏 5. Deck de Cartas Sincronizado - AINDA EM DUVIDA

- **Conceito:** Baralhos customizáveis (ex: Tarô, Encontros) com animação 3D de revelação global.

### ☣️ 7. Zonas de Perigo Automáticas (Hazards) - PRIORIZAÇÃO APÓS PETS

- **Conceito:** Áreas de dano contínuo (lava, gás) que aplicam efeitos automaticamente ao entrar.

### 🛡️ 8. Automação Tática de Condições - PRIORIZAÇÃO APÓS HAZARDS

- **Conceito:** Pulo automático de turnos para personagens paralisados e dano contínuo (sangramento/fogo) automatizado.

### 🩸 9. Cicatrizes de Batalha (Efeitos Persistentes) - PRIORIZAÇÃO APÓS AUTOMAÇÃO TÁTICA

- **Conceito:** Marcas de magias (crateras, queimaduras) que permanecem no mapa.

### 💬 10. Tinta Mágica (Laser Pointer) - PRIORIZAÇÃO APÓS CICATRIZES DE BATALHA

- **Conceito:** Desenhos temporários que desaparecem após 3 segundos para indicar táticas.

### 👁️ 11. Mini-Ficha Rápida (Tooltip de Monstro) - PRIORIZAÇÃO APÓS TINTA MÁGICA

- **Conceito:** Resumo de status ao passar o mouse sobre tokens para o Mestre.

---

## 🛠️ Recursos de Praticidade e Qualidade de Vida (QoL)

### 👑 Para Facilitação do Mestre (DM QoL) - PRIORIZAÇÃO APÓS MINI-FICHA RÁPIDA

- **⚡ Distribuidor de Dano/Cura em Massa (Mass Damage/Heal Broadcaster):** - JÁ EXISTENTE NO PROGRAMA
  - **Conceito:** Um controle central onde o mestre pode digitar um valor, selecionar múltiplos jogadores (ou monstros) e aplicar dano/cura ou condições a todos simultaneamente com um único clique (excelente para efeitos de área como bolas de fogo ou cura em massa!).
- **🎲 Rolagem Expressa de Iniciativa (NPC Fast Initiative):** - EXCELENTE IDEIA
  - **Conceito:** Rolagem automática de iniciativa para todos os NPCs e monstros ativos no combate baseada em suas fichas do bestiário, organizando e iniciando a ordem de turnos instantaneamente.
- **📌 Marcador Tático Espacial (DM Focus & Ping):** - JÁ EXISTENTE NO PROGRAMA
  - **Conceito:** O mestre segura `Shift` e clica em qualquer ponto do Battlemap para gerar um ping brilhante e mover a câmera de todos os jogadores ativos diretamente para aquele local de foco.
- **🎭 Improvisador Instantâneo de NPCs (Insta-NPC Generator):** - ATUALIZAÇÃO DE FEATURE JÁ EXISTENTE
  - **Conceito:** Um gerador rápido alimentado pela IA Gemini que cria um nome, traço de personalidade marcante, segredo oculto e um boato que o NPC conhece em 2 segundos para auxiliar na improvisação em tavernas ou cidades.

### ⚔️ Para Facilitação dos Jogadores (Player QoL) - PRIORIZAÇÃO APÓS O DM QoL

- **🗡️ HUD Flutuante de Ações Rápidas (Quick Action HUD):** - EXISTE APENAS A PARTE DO HP
  - **Conceito:** Uma pequena barra colapsável no canto da tela que abriga atalhos das 3 principais armas/magias do jogador, permitindo realizar ataques e rolar dano com 1 clique sem abrir a aba de combate ou rolar a ficha.
- **🏥 Gestor Rápido de Descanso Curto (Short Rest Recovery):**
  - **Conceito:** Uma interface limpa que permite rolar e gastar Dados de Vida (`Hit Dice`) nas pausas, somando o bônus de Constituição e recuperando a vida do personagem de forma automatizada e segura.
- **🧪 Calculadora e Automação de Condições (Auto-Modifiers):** - GOSTEI MUITO DESSA IDEIA
  - **Conceito:** O sistema lê as condições ativas na ficha (ex: _Envenenado_ ou _Caído_) e aplica desvantagem ou vantagem automaticamente nos testes de dados pertinentes, poupando cálculo manual.
- **🎯 Retícula de Marcação de Alvo (Target Lock Reticle):** - GOSTEI MUITO DESSA IDEIA
  - **Conceito:** O jogador clica no token de um monstro para marcá-lo como "Alvo Ativo". Suas rolagens subsequentes de ataque no chat exibirão automaticamente se atingiram ou falharam contra a CA secreta do alvo!

---

**Última atualização:** 17/05/2026
**Próximo passo:** Iniciar o Desenvolvimento do **🎙️ Narrador Inteligente (Gemini)**.
