# 🛡️ Dungeon Delvers — Ficha RPG & Virtual Tabletop (VTT)

Dungeon Delvers é uma plataforma completa para mestrar e jogar RPG de mesa direto no navegador — sem instalar nada. Fichas automatizadas com cálculos em tempo real, mapa de batalha com névoa de guerra, dados 3D, alquimia e crafting, NPCs gerados por IA, som e atmosfera sincronizados e campanhas com várias salas. Feito para D&D 5e, com visual dark premium. Jogue agora: https://dungeondelvers.vercel.app

Dungeon Delvers is a complete platform to run and play tabletop RPGs right in the browser — nothing to install. Automated character sheets with real-time calculations, battlemap with fog of war, 3D dice, alchemy & crafting, AI-generated NPCs, synced sound & atmosphere, and multi-room campaigns. Built for D&D 5e with a premium dark design. Play now: https://dungeondelvers.vercel.app

## 📸 Screenshots / Prints

Prints do site ao vivo, como visitante: https://dungeondelvers.vercel.app

### Página inicial

![Página inicial do Dungeon Delvers](https://image.thum.io/get/width/1500/crop/950/noanimate/https://dungeondelvers.vercel.app)

---

## 🚀 Principais Funcionalidades

### 🎮 Para Jogadores

-   **Ficha Automatizada:** Gestão de atributos, perícias, talentos e PV com cálculos em tempo real.
-   **Personalização Visual:** Temas de fundo personalizáveis e suporte a GIFs animados, mantendo a estética dark-mode imersiva.
-   **Inventário Visual:** Sistema de grid (estilo RPGs modernos) com slots de equipamento e bônus automáticos.
-   **Segurança Individual:** Fichas protegidas por PIN de 4 dígitos (personalizável).
-   **Alquimia & Crafting:** Sistema de criação de itens e poções com receitas lógicas e guia por IA.
-   **Dice Roller 3D:** Rolagem de dados imersiva com skins customizáveis (Metal, Magma, Cristal) e cores personalizadas.
-   **Soundpad Pessoal:** Carregue e dispare efeitos sonoros sincronizados para todo o grupo.
-   **Assistente de Criação Inteligente & Tradutor IA (One D&D 2024):** Passo a passo interativo para criação de personagens, alimentado por um **Extrator Dinâmico** de PDFs e um **Banco de Dados Local** de magias, itens e monstros.

### 👑 Para o Mestre

-   **Painel de Controle Central:** Gerencie múltiplos heróis, controle a iniciativa e aplique ações em massa (Dano/Cura/XP).
-   **VTT Integrado:** Mapas de batalha com Zoom, Pan, Tokens Drag & Drop e **Névoa de Guerra Dinâmica** (Line of Sight).
-   **Gerador de NPCs (Gemini IA):** Crie personagens completos com história e atributos usando Inteligência Artificial.
-   **Sistema de Som & Atmosfera:** Trilha sonora via YouTube e efeitos climáticos (Chuva, Neve, Tempestade) sincronizados.
-   **Modo Cinematográfico:** Faça revelações dramáticas com imagens em tela cheia e sons de impacto.
-   **Loja do Mestre:** Vitrine de itens para jogadores comprarem, com geração de itens mágicos por IA.

### 🏰 Gestão de Campanhas

-   **Multi-Salas:** Crie, importe e gerencie diferentes campanhas a partir da Landing Page.
-   **Segurança Dual-Layer:** Senhas separadas para entrada na sala e acesso administrativo ao painel.

## 🛠️ Tecnologias Utilizadas

-   **Frontend:** React (CDN), HTML5, Tailwind CSS.
-   **Backend/Database:** Firebase (Firestore & Authentication).
-   **Inteligência Artificial:** Google Gemini API (para NPCs, Lore e Itens).
-   **Gráficos 3D:** Three.js (para rolagens de dados).
-   **Integração:** Google Apps Script (sincronização opcional com planilhas).

## ⚙️ Configuração e Instalação

1.  **Clonar o Repositório:**
    ```bash
    git clone https://github.com/seu-usuario/ficha-rpg.git
    ```
2.  **Configurar Firebase:**
    -   Crie um projeto no [Firebase Console](https://console.firebase.google.com/).
    -   Ative o **Firestore Database** e **Anonymous Authentication**.
    -   Copie as credenciais e substitua no arquivo `js/data.js` (ou onde estiver a constante `firebaseConfig`).
3.  **Executar:**
    -   Abra o arquivo `index.html` no seu navegador.
    -   Ou, para desenvolvimento, use um servidor local (ex: `npx serve`).

## 🗺️ Roadmap de Desenvolvimento

### 🔜 Em Desenvolvimento

-   **Suporte a outros sistemas de RPG (Pathfinder, Tormenta 20).**
-   **Integração com Discord para notificações de sessão.**
-   **Editor de mapas com upload de imagens personalizadas.**

### ✅ Já Implementado

-   **Fichas de Personagem Dinâmicas:** Cálculos automáticos de CA, PV, bônus de proficiência, testes de resistência e mais.
-   **Integração com Google Drive/Dropbox:** Backup automático das suas fichas.
-   **Compartilhamento de Campanhas:** Convide jogadores com um link exclusivo.
-   **Animações e Transições Suaves:** Interface fluida e responsiva.

👉 [PLANO_DE_DESENVOLVIMENTO.md](./PLANO_DE_DESENVOLVIMENTO.md)

## 📜 Licença

Este projeto está licenciado sob a Licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---
*Desenvolvido com ❤️ para a comunidade de RPG.*
