# Prompt para o Copilot — ligar os ícones do inventário no FichaRpg

## Contexto do projeto
Projeto FichaRpg em `D:/Garoto de Programa\FichaRpg`, subpasta `Ficha-dos-personagens`. JavaScript, React 18 com JSX via npm, Vite 5, Tailwind via PostCSS, Firebase 9.23 compat. Não faça commit nem push. Nunca abra, copie ou exponha o arquivo `.env` real. Não crie um arquivo chamado `App.js` (no Windows ele colide com `app.js`); o componente principal é `AppComponent.js` e a autenticação do Firebase fica inline nele, não mexa nisso.

## Passo 0 — arquivos dos ícones (já feito pelo Douglas)
O Douglas já extraiu o zip `icones-inventario-ficharpg.zip` para `public/icons/` dentro de `Ficha-dos-personagens`. Confirme que lá existem 78 arquivos `.webp` com nomes simples (`espada-longa.webp`, `escudo.webp`, `pocao-vida.webp`, ..., `botas-elficas.webp`, `livro-preces.webp`) e um `manifest.json` com a lista completa (id, label e arquivo). Se algum arquivo estiver faltando, pare e reporte qual, não invente nomes.

## Objetivo
Substituir os emojis dos itens do inventário por esses ícones em imagem, para que nenhum item apareça só como texto. Manter todo o comportamento atual: mesmos itens, mesmos nomes, mesmas quantidades, mesmos danos/efeitos, mesma ordem. Só muda a forma como o ícone é exibido.

## Tarefa 1 — criar o mapa central de ícones
Crie o arquivo novo `js/itemIcons.js` com uma função exportada `getItemImage(itemName)` que recebe o nome do item (string) e retorna o caminho da imagem, por exemplo `/icons/espada-longa.webp`.

Regras, nesta ordem:
1. Primeiro, nomes exatos específicos (normalizar para minúsculas, sem acento na comparação se precisar): Espada Longa Flamejante → `espada-longa-flamejante`, Lâmina do Destino → `lamina-destino`, Espada de Aço Damasceno → `espada-aco-damasceno`, Cálice da Vida Eterna → `calice-vida-eterna`, Pergaminho de Bola de Fogo → `pergaminho-bola-fogo`, Escudo Sentinela → `escudo-sentinela`, Botas Élficas → `botas-elficas`, Livro de Preces → `livro-preces`, Antídoto → `antidoto`, Pedra de Amolar → `pedra-amolar`, Espada Grande → `espada-grande`, Espada Curta → `espada-curta`, Arco Curto → `arco-curto`, Arco Longo → `arco-longo`, Martelo Leve → `martelo-leve`, Martelo de Guerra → `martelo-guerra`, Machado de Batalha → `machado-batalha`, Machadinha → `machadinha`, Maça Estrela → `maca-estrela`, Maça → `maca`, Mangual → `mangual`, Rapieira → `rapieira`, Cimitarra → `cimitarra`, Alabarda → `alabarda`, Tridente → `tridente`, Glaive → `glaive`, Chicote → `chicote`, Clava Grande → `clava-grande`, Dardo → `dardo`, Foice → `foice`, Funda → `funda`, Lança ou Azagaia → `lanca-azagaia`, Bordão → `bordao`, Cajado → `cajado`, Foco Arcano → `foco-arcano`, Foco Druídico → `foco-druidico`, Símbolo Sagrado → `simbolo-sagrado`, Pacote de Explorador → `pacote-explorador`, Pacote de Masmorra → `pacote-masmorra`, Pacote de Artista → `pacote-artista`, Pacote de Sacerdote → `pacote-sacerdote`, Pacote de Estudioso → `pacote-estudioso`, Flauta → `flauta`, Lira → `lira`, Tambor → `tambor`, Trombeta → `trombeta`, Violino → `violino`, Gaita de Foles → `gaita-foles`, Alaúde ou Instrumento Musical → `alaude`, Poção de Vida / Poção de Cura / Poção → `pocao-vida`, Tocha → `tocha`, Escudo → `escudo`, Armadura / Cota / Couraça → `armadura`, Grimório → `grimorio`, Pergaminho → `pergaminho`, Anel de Proteção / Anel → `anel-protecao`, Elmo → `elmo`, Botas → `botas`, Luva → `luva`, Túnica / Manto → `tunica-manto`, Chave → `chave`, Baú → `bau`, Ouro / Moedas → `ouro-moedas`, Joia / Gema → `joia-gema`, Mapa → `mapa`, Pena / Tinteiro → `pena-tinteiro`, Corda → `corda`, Ferramenta → `ferramenta`, Mochila → `mochila`, Baralho / Dado → `baralho-dado`, Amuleto → `amuleto`, Veneno / Óleo → `veneno-oleo`, Comida → `comida`, Bebida → `bebida`, Erva → `erva`.
2. Depois, as mesmas palavras-chave do `getItemIcon` atual em `js/components/VisualInventory.js` (linhas 129–261, 33 ramos + padrão), cada uma apontando para o ícone correspondente da lista acima. Não mude a lógica de classificação, só troque o emoji de saída pelo caminho da imagem.
3. Fallback: se nada casar, retornar `/icons/bau.webp` (o equivalente ao 📦 de antes). Nunca retornar texto ou emoji como ícone.
4. A função deve aceitar nome vazio ou inválido sem quebrar e retornar o fallback.

## Tarefa 2 — inventário visual (`js/components/VisualInventory.js`)
- Importe `getItemImage` de `js/itemIcons.js`.
- Onde hoje é exibido o emoji de `getItemIcon`, exiba `<img src={getItemImage(nome)} alt={nome} />` com tamanho fixo de ícone (mesmo tamanho visual do emoji anterior, ex. 24–28px, sem distorcer).
- Mantenha `parseItem` como está para extrair nome e `{E}` (equipado). Se o item tiver um emoji próprio entre colchetes `[emoji]` no texto, ignore esse emoji e use a imagem do mapa. Não mude o texto do nome do item.
- Se a imagem falhar ao carregar (`onError`), exiba o ícone genérico `/icons/bau.webp`, nunca deixe só o texto.

## Tarefa 3 — criação de personagem (`js/components/CharacterCreatorWizard.js`)
- Nas opções de equipamento (armas simples, marciais, instrumentos, ferramentas, equipamentos de classe e de antecedente), exiba a imagem do item ao lado do nome, usando `getItemImage`, no lugar do emoji que hoje vem embutido no rótulo.
- Não mude os nomes, valores, danos, nem a lógica de seleção/equipado. O marcador de equipado continua sendo `(Equipado)`, nunca o literal `{E}`.
- No passo 7 (Mochila) e na revisão final, os itens também devem mostrar a imagem.

## Tarefa 4 — loja/armazém (`js/components/ItemWarehouse.js`)
- Os itens de `DEFAULT_WAREHOUSE_ITEMS` hoje têm campo `icon` com emoji. Troque para o caminho da imagem correspondente via `getItemImage(nome)`, e renderize como `<img>`, não como texto/emoji.
- Não mude nome, preço, raridade, descrição ou efeito de nenhum item.

## Tarefa 5 — loot (`js/data/LootTables.js`)
- Os itens de `BASE_ITEMS` não têm campo de ícone. Não mude a estrutura dos dados se isso quebrar outros usos; garanta que, onde esses itens forem exibidos no inventário, o ícone venha de `getItemImage(nome)`. Se for preciso adicionar um campo, adicione `icon` com o caminho da imagem, sem remover nenhum campo existente.

## Validação
- Rode `npm run format` e `npm run build` ao final. O build deve passar (build saudável leva dezenas de segundos e gera chunk de ~3,5 MB; um build de menos de 1 segundo ou com menos de 10 kB é falso e indica que algo quebrou — pare e investigue).
- Rode `npm run lint` e corrija apenas os erros novos que você introduzir; não refatore outros arquivos.
- Rode `npm run dev` e confira como visitante: a lista de personagens carrega, o criador abre, o passo 7 e a revisão mostram imagens, e a ficha salva mostra os itens com imagem no inventário, sem emoji e sem texto sozinho.
- Não faça commit nem push. Não abra, copie ou exponha o `.env`.

## Relatório ao final
Liste: arquivos criados/alterados, quantos ícones foram mapeados, qual fallback foi usado, tempo e tamanho do build, resultado do lint, e o que foi conferido no dev como visitante. Se algum item ficou sem imagem ou com imagem errada, liste quais e por quê.
