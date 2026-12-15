import React from 'react';
// js/components/PatchNotesModal.js
const { useState } = React;

export const PATCH_NOTES_DATA = [
  { version: "v2.21.0", date: "14/12/2026", title: "Atalhos de teclado do seu jeito", items: [ 'Celular, editor de mapas deitado: mapa dominante sem colunas fixas, ferramentas/camadas e biblioteca em gavetas que abrem por botão e fecham tocando fora, um dedo pinta/move, dois dedos dão zoom e arrastam o mapa, zoom e centralizar grandes sempre visíveis, dica para virar o celular em retrato, canvas preenchendo a área disponível em retrato e paisagem com o mapa centralizado ao girar ou redimensionar, cabeçalho quebrando em duas linhas sem cortar Exportar, Usar e Salvar, controles sem duplicação no mobile (só a barra mobile, com Grade e Atalhos compactos) e aba Meus Mapas cabendo inteira na tela.', 'Celular, battlemap: menus da barra abrem ao toque, dois dedos dão zoom e arrastam a câmera, painéis limitados à largura da tela com rolagem e alvos de toque maiores no Cofre e campos do Perfil com fonte maior.', 'Celular: cabeçalho da tela inicial com avatar, nome e selo à esquerda e botão Menu à direita na mesma linha; abas Campanhas, Meus Heróis e Meus Mapas cabendo na tela com contadores; busca de campanhas em largura total com Entrar por ID/Senha e Nova Campanha lado a lado abaixo, com alvos de toque maiores.', 'Cofre com heróis vinculados: personagens já vinculados a uma campanha aparecem no Cofre ao vivo, com selo da campanha de origem, sem duplicar a ficha no banco; dá para importar para outra mesa e excluir do Cofre sem apagar a ficha da campanha.', 'Página de perfil: foto, nome de exibição, troca de senha com confirmação da senha atual e seção de pagamento em preparação, sem cobrança, acessível pelo item Perfil do menu.', 'Menu hambúrguer na tela inicial: avatar, nome e selo visíveis na barra superior, e Perfil, Como Usar, Atalhos, Patch Notes e Sair dentro da gaveta do menu.', 'E-mail fora da interface: o e-mail não aparece mais embaixo do nome nem nas outras telas; ele continua só nos dados da conta.',            'Mapa em tela cheia: ao abrir um mapa, o menu inicial sai da tela e o editor ocupa praticamente toda a janela, com o nome do app pequeno no topo (VTT RPG System v0.3.5, fase de teste). Voltar para Meus Mapas continua no editor.',
"Novo painel Atalhos de Teclado no menu de configurações do dock (ou Ctrl+Shift+K): clique numa ação, pressione a nova tecla e ela salva na hora, por perfil de mestre/jogador.", "Dá para restaurar o padrão de uma ação ou de todas, limpar uma tecla e o painel avisa conflito sem sobrescrever o atalho da outra ação.", "Valem para paleta de comandos, dado rápido, modo foco da mesa, desfazer/refazer e ferramentas do editor de mapas (mover, pincel, borracha, prop, texto, centralizar e salvar). Atalho não dispara enquanto você digita.", 'Botão Atalhos também na tela inicial, em Meus Mapas e no editor de mapas (e Ctrl+Shift+K abre o painel nessas telas).', 'Editor de mapas reformulado: ferramentas, camadas e tamanho do mapa à esquerda, mapa no centro e biblioteca à direita; nome do mapa editável no topo com estado de salvamento.', 'Autosave no editor de mapas: salva sozinho alguns segundos depois de editar, com indicador Salvando/Salvo; o botão Salvar continua.', 'Navegação do mapa com botão direito ou do meio em qualquer ferramenta; arrastar com Selecionar escolhe vários props/textos para mover ou excluir juntos.', 'Nada é pintado ou salvo fora do limite do mapa: pincel, borracha, props e textos ficam dentro da área, e a exportação recorta qualquer sobra antiga.', 'Patch Notes: o selo Mais Recente agora aparece só na versão mais nova da lista (antes ele também ficava em versões antigas).'] },
  { version: "v2.20.0", date: "14/12/2026", title: "Meus Mapas: fundação do editor de mapas", items: ["Editor de mapas: paleta sem teto escondido, com contador Mostrando X de Y assets e botão Carregar mais assets em lotes de 160, alcançando todos os assets das bibliotecas grandes (Screaming Brain, 1-Bit e Modern City) sem travar a página.", "Editor de mapas: barra de ferramentas compacta e fixa no topo, em uma linha só, sem empurrar o canvas para baixo.", "Editor de mapas: miniaturas maiores, com fundo quadriculado de transparência e renderização pixelated para tiles 16x16 ficarem legíveis (Pixemith/Jestan).", "Editor de mapas: indicador Carregando biblioteca... ao trocar de biblioteca enquanto o manifesto baixa, sem grade vazia sem explicação.", "Nova aba Meus Mapas ao lado de Minhas Campanhas e Meus Heróis: quem está logado cria mapas (nome + tipo: mapa-múndi, vila/cidade, interior, dungeon, mar/barcos, bioma, urbano, sci-fi, fazenda, hex, 1-bit, sketch e Cocítos) e eles ficam guardados na conta, igual aos personagens do Cofre.", "Dá para listar, abrir, renomear e excluir (com confirmação) os seus mapas. Ao abrir, entra a tela do editor (esqueleto do dia 1) com canvas, zoom, arrastar para mover, grade opcional e camadas terreno/água/caminhos/props/textos.", "Primeira biblioteca de assets instalada: Kenney Cartography Pack (CC0), com manifesto de nome/categoria/arquivo. O pincel de terreno chega na próxima etapa. Visitante vê o aviso para entrar na conta.", "Correção: abrir Patch Notes não deixa mais a tela em branco (entradas novas no formato items agora são exibidas normalmente).", "Meus Mapas: o botão Centralizar agora centraliza o mapa de verdade e o tamanho do mapa (largura × altura) é personalizável na criação e no editor.", "Correção no editor de mapas: a roda do mouse sobre o canvas agora só dá zoom, sem rolar a página junto.", "Editor de mapas ganhou pincel de terreno/água e borracha, props livres (mover, escala e rotação), textos/rótulos, desfazer/refazer, exportar PNG e Usar na mesa (gera a imagem e copia a URL para o fundo do battlemap). Novas bibliotecas: Kenney Map Pack, Tiny Town, Tiny Dungeon, Medieval RTS, Pirate Pack e Scribble Dungeons.", "Editor de mapas com mais camadas (Caminhos/rios, Estruturas, Natureza, Interior/mobiliário e Detalhes, além de Terreno, Água, Props livres e Textos) e biblioteca organizada por categorias: caminhos, itens, casas, torres, árvores, mesas e cadeiras, natureza, água, construções e marcadores.", "Editor de mapas com 24 bibliotecas Kenney instaladas e categorizadas (incluindo montanhas, terrenos e penhascos): Tiny Farm, Sci-Fi RTS, Roguelike, RPG Urban, 1-Bit, Monochrome, Sketch Town/Desert, Hexagon, RPG Base, Isometric Landscape e mais.", "Novas bibliotecas no editor de mapas: Pixemith Town/Interior/World, Jestan Classic RPG, Mossvale Free e Screaming Brain Dungeon, já categorizadas (montanhas, terrenos, casas, árvores, itens e mais).", "Correção: campanha oculta pelo mestre não volta a aparecer sozinha na lista de aventuras (o índice de campanhas não é mais regravado a partir de lista velha ou padrão).", "Editor de mapas: bibliotecas de assets compactadas (de 52 MB para 21 MB), a paleta carrega mais rápido."] },
  { version: 'v2.19.3', date: '13/12/2026', title: 'Importar do Cofre de dentro da mesa', items: ['Além do Levar para campanha no card do cofre (Meus Personagens), agora dá para importar de dentro da mesa: botão Importar do Cofre na seleção de personagem e no cabeçalho do mestre. Ele lista os personagens do seu cofre, copia o escolhido para a campanha aberta, confirma antes de substituir um personagem de mesmo nome e vincula à sua conta (myCharacters), mantendo a cópia do cofre.'] },
  { version: 'v2.19.2', date: '13/12/2026', title: 'Imagem do mapa voltou a renderizar', items: ['A tela do mapa abria só com a grade vazia: a BattlemapView tinha um parseImageUrl local que devolvia a URL crua, sombreando o parseImageUrl de verdade já importado — link do Drive (file/d, open?id, uc?export) era usado como se fosse imagem direta e não carregava, e o canvas ficava sem fundo com zoom/tamanho desajustados. Removido o parse local; view e canvas agora convertem o link do Drive para thumbnail, o zoom se ajusta ao mapa ao abrir/trocar de mapa e, se a imagem falhar, aparece aviso para conferir o link/permissão do Drive ou reenviar pelo painel do mestre.'] },
  { version: 'v2.19.1', date: '13/12/2026', title: 'Favoritos do dock: 3 de verdade', items: ['O limite de 3 favoritos do dock contava também favorito oculto/sem ação na tela atual (salvo antigo ou de outra tela), então com só 2 marcados ele já dizia que estava no máximo. Agora a contagem, os chips do Personalizar e os botões do dock consideram só favoritos visíveis/marcados nesta tela, com contador (x/3) no painel — dá para marcar o terceiro de verdade.'] },
  { version: 'v2.19.0', date: '13/12/2026', title: 'Cofre de Personagens e GIF pelo Worker/R2', items: ['Novo Cofre de Personagens em Meus Heróis (logado): crie personagens sem mesa com o criador visual e guarde na sua conta (users/{uid}/characters), abra/edite a ficha do cofre e leve/copie um personagem do cofre para uma campanha. As fichas já vinculadas à conta entram no cofre automaticamente como cópia, sem mexer nas fichas das campanhas.', 'Upload de GIF/arquivo: com o Worker/R2 configurado (VITE_ICON_WORKER_URL), o arquivo original vai para o Worker (até 8 MiB) e só a URL é salva no Firestore, sem base64 e sem cair no limite de 1 MiB. Se o Worker recusar ou não estiver configurado, o aviso agora explica a causa e o limite em vez de só falar do 1 MiB.'] },
  { version: 'v2.18.9', date: '13/12/2026', title: 'Cabeçalho compacto, XP no nível certo, 3 favoritos e MAGIAS funcionando', items: ['Cabeçalho da ficha enxugado: menos padding/altura, foto e nome menores e espaçamentos reduzidos. O jogador aparece só embaixo do nome do personagem e o XP só na barra de experiência; o bloco da direita ficou só com Nível e Proficiência em destaque (o botão Subir de nível foi para a barra de experiência).', 'A barra de experiência lia o nível da chave errada (Nível com acento) e mostrava nível 1; agora usa o nível real do personagem (Nivel, o mesmo do badge) — nível 5 mostra Experiência — Nível 5 e alvo de 5.500 XP. O mesmo acerto vale para a progressão de nível.', 'O dock de favoritos aceita no máximo 3 itens no acesso rápido (mestre e jogador): ao tentar favoritar um quarto, o painel de personalizar avisa para desfavoritar um antes; quem já tinha mais de 3 salvos vê só os 3 primeiros.', 'O favorito MAGIAS/Grimório da ficha agora leva à seção Grimório Arcano (a seção ganhou o id que o botão procurava).'] },
  { version: 'v2.18.8', date: '13/12/2026', title: 'Menu MAIS da ficha organizado e XP corrigido', items: ['Na ficha do personagem, o menu MAIS agora usa as mesmas categorias do menu do mestre (Itens, Biblioteca, Mesa e Personagens e Configurações).', 'O painel do MAIS/personalizar não corta mais: altura máxima da tela, rolagem interna e largura responsiva, com os itens sem encolher.', 'A barra de experiência usa a conta da mesa: XP para o próximo nível = (nível × 1000) + (nível × 100) — no nível 5, são 5.500 XP — e o faltam nunca fica negativo. O cabeçalho da ficha segue como estava.'] },
  { version: 'v2.18.7', date: '13/12/2026', title: 'Dock com muitos favoritos', items: ['Com muitos favoritos, o dock respeita a largura da tela: os botões rolam na horizontal de forma discreta e o MAIS continua sempre visível.','Cada item do menu tem ícone e cor próprios no mesmo padrão visual dos botões antigos (Mensagens, Armazém, Cofre, Configurações, Tema e os demais).'] },

  { version: 'v2.18.6', date: '13/12/2026', title: 'Favoritos do dock e painel MAIS', items: ['O acesso rápido do dock agora mostra exatamente os itens favoritados com ação, em qualquer combinação: favoritar adiciona, desfavoritar remove — inclusive Mapa, Atlas, Grimório, Biblioteca, Mercado/Loja e Áudio.','Painel do MAIS com altura máxima e rolagem interna, sem cortar o próprio conteúdo nem travar a página.'] },

  { version: 'v2.18.5', date: '13/12/2026', title: 'Header da ficha, configurações e favoritos do dock', items: ['Nome do jogador embaixo do nome do personagem e barra de XP larga embaixo das informações, com XP atual/próximo nível.','Nível e proficiência em destaque; clicar neles ou na barra de XP abre a progressão dos próximos níveis (características, atributo/talento, espaços de magia e proficiência).','Configurações do mestre em estilo menu de jogo: título limpo, abas horizontais no topo, conteúdo rolável e rodapé com Fechar.','Abas de Configurações filtram de verdade: cada aba mostra só suas seções e Todas mostra tudo, sem seção órfã.','Favoritos do menu personalizado viram botões rápidos no dock (incluindo Tema) e desfavoritar remove.'] },

  {
    version: 'v2.18.4',
    date: '13/12/2026',
    title: 'Foto do personagem no cabeçalho e GIF animado',
    highlights: [
      'O cabeçalho da ficha agora lê a foto real do personagem (characterImageUrl) acima do nome, com links do Drive tratados; o d20 só aparece se não houver foto.',
      'Layout do cabeçalho alinhado, sem buracos, e gênero/cor da pele vazios escondidos.',
      'A foto do personagem aceita GIF animado por arquivo ou link, sem compressão que mata a animação (se o arquivo for grande demais, o aviso explica o limite).',
    ],
    details: [],
  },
  {
    version: 'v2.18.3',
    date: '13/12/2026',
    title: 'Personalizar menu fecha ao concluir',
    highlights: [
      'Ao clicar em Concluir no painel Personalizar menu, o painel e o menu MAIS fecham de vez.',
      'Itens promovidos para o acesso rápido agora aparecem como botões no dock, inclusive os que antes só ficavam no MAIS (manual, chat, armazém, cofre etc.).',
      'As escolhas do menu continuam salvas no navegador, inclusive ao restaurar o padrão.',
    ],
    details: [],
  },
  {
    version: 'v2.18.2',
    date: '13/12/2026',
    title: 'Foto na ficha, imagem da mesa e senha ao criar',
    highlights: [
      'O cabeçalho da ficha mostra a foto do personagem (o d20 só aparece se não houver foto), com campos vazios escondidos.',
      'Os cards de campanha mostram a imagem da mesa; o castelo só aparece se a mesa não tiver imagem. O botão de copiar ID saiu dos cards — quem passa o ID é o mestre (a busca por ID continua).',
      'Criar mesa com senha agora avisa antes se você não estiver logado ou se o Worker de senha não estiver configurado, em vez de criar e falhar depois.',
    ],
    details: [],
  },
  {
    version: 'v2.18.1',
    date: '13/12/2026',
    title: 'Lista de campanhas mais limpa',
    highlights: [
      'A tela inicial não mostra mais o ID da sala nos cards — só o nome da campanha.',
      'Busca na lista de campanhas por nome ou pelo ID da sala; o botão Entrar por ID continua funcionando.',
    ],
    details: [],
  },
  {
    version: 'v2.18.0',
    date: '13/12/2026',
    title: 'Menu personalizável, criador redesenhado e ficha nova',
    highlights: [
      'Menu flutuante personalizável: escolha o que fica no acesso rápido e o que fica no MAIS, com reset para o padrão.',
      'Configurações do mestre em abas (Campanha, Visibilidade, Jogadores e Ações).',
      'Logo da campanha agora aparece no card da lista e no cabeçalho da mesa; o site ganhou favicon.',
      'Criador redesenhado: passo dedicado de nível com progressão 1–20 arrastável, novos métodos de atributos (rola 8 tira 2 menores e 4d6), antecedentes e magias mais legíveis e retrato pelo boneco.',
      'Molde de raça personalizada corrigido para os 17 grupos.',
      'Ficha com foto e nome no cabeçalho, barra de XP com botão de subir de nível e características sem HTML cru e em português.',
    ],
    details: [],
  },
  { version: 'v2.17.0', date: '12/12/2026', title: 'Dados mais rapidos: rolagem rapida, presets e historico da mesa', highlights: ['Os dados 3D carregam sob demanda e sao pre-carregados em segundo plano, sem pesar a abertura da mesa.', 'Novo botao D20 Rapido (Alt+R): role 1d20+5, 2d6+3, vantagem e presets sem abrir a pagina dos dados.', 'Presets ficam salvos neste aparelho e rolam em um clique.', 'As ultimas 20 rolagens da mesa ficam visiveis no painel rapido, com quem rolou e o resultado.', 'Cena 3D em cache entre aberturas e animacao mais curta; limite de 20 dados por rolagem mantido, com alerta visivel.'], details: [] },
  { version: "v2.16.0", date: "12/12/2026", title: "Correções: erros visíveis, deslocamento, CA e chat", highlights: ["Falhas agora mostram erro claro: ID de campanha inexistente, link de áudio inválido e dados acima do limite.", "Deslocamento corrigido (humano 9m), CA da revisão soma o escudo, palavra gigante não estoura mais o chat, editor visual com rótulos em português e atributo limitado a 3 caracteres (1-30)."], details: [] },
  { version: "v2.15.0", date: "12/12/2026", badge: "Atualização", title: "Menu do mestre organizado e aviso de mensagem", highlights: ["O menu MAIS do mestre agora é dividido em categorias (Navegação, Itens, Biblioteca, Mensagens, Mesa e Configurações), com Alquimia e Forja visíveis em Itens — sem precisar da busca.", "Quando um jogador manda mensagem, o mestre vê um aviso no canto da tela com quem mandou e um trecho do texto; clicar abre as Mensagens da Mesa."], details: [] },
  { version: "v2.14.0", date: "12/12/2026", badge: "Atualização", title: "Subir de nível e receitas do mestre", highlights: ["Ao subir de nível, a ficha já sugere o dado de vida da sua classe e mostra o que você ganhou: vida, proficiência, espaços de magia e características novas.", "Ponto de atributo agora só aparece nos níveis certos de cada classe. No fim, um resumo mostra tudo e dá para desfazer.", "O mestre pode enviar uma receita para um herói ou para todos, direto na área de alquimia/crafting.", "Quem recebe vê um aviso de conquista na tela. Se estiver fora, o aviso aparece quando entrar. A receita fica guardada e marcada como NOVA até abrir."], details: [] },
  {
    version: 'v2.13.0',
    date: '12/12/2026',
    title: 'Correções e limites de segurança',
    highlights: [
      "O criador de heroi voltou a abrir, e varios limites e avisos foram corrigidos (dados, ouro, CA, chat e audio).",
      'Criar herói não trava mais: se a conexão falhar, aparece o erro e seu preenchimento fica guardado para tentar de novo.',
      'Recarregar a página mantém você na campanha e na ficha.',
      'Visitantes não veem mais botões só do mestre, e entrar como visitante ou por ID errado agora dá retorno claro.',
      'Atributos, vida, ouro e rolagens ganharam limites sensatos para nada quebrar a ficha nem a mesa.',
      'Chat, nomes longos, mapa sem imagem e textos da ficha ficaram mais legíveis.',
    ],
    details: [],
  },
  {
    version: 'v2.12.0',
    date: '12/12/2026',
    title: 'Fundação: mais leve e mais seguro',
    highlights: [
      'O app ficou mais leve por dentro (Firebase modular), sem mudar nada do que você usa.',
      'A senha da sala agora é guardada com proteção (hash), nunca em texto puro; mesas antigas continuam entrando com a mesma senha.',
      'Enviar imagem ou áudio muito grande agora avisa antes de travar a mesa e sugere usar um link; imagens enviadas são otimizadas automaticamente.',
    ],
    details: [],
  },
  {
    version: 'v2.11.0',
    date: '12/12/2026', title: 'Atlas Completo, Criador e Celular',
    highlights: [
      'Atlas completo: o mestre marca onde o grupo está, desenha a rota da viagem com distância e tempo estimado, revela o mapa aos poucos com névoa de exploração e desenha territórios de facções e zonas de perigo.',
      'O atlas também ganhou dia e noite e clima (chuva, tempestade, neve e neblina), tudo sincronizado para a mesa inteira.',
      'No celular, o menu de desenho do mapa de batalha ganhou régua temporária, desenho livre, cubo, borracha, cor e espessura (e porta e névoa para o mestre).',
      'Criador de personagem: cor de pele com paletas de cada raça, escolha de molde para raça personalizada e retrato de rosto e torso do boneco no cartão do herói sem imagem própria.',
      'Textos da interface com acentos corrigidos e resumo final do criador mais claro.',
    ],
    details: [],
  },
  {
    version: 'v2.10.0',
    date: '11/12/2026',

    title: 'Battlemap em Canvas + Atlas',
    highlights: [
      'O mapa de batalha foi refeito em canvas: mais leve e rapido, com os mesmos mapas, tokens, paredes, nevoa e moldes de area de sempre.',
      'Régua temporaria, distância ao arrastar token, desenho a mao livre, molde de cubo e grade hexagonal opcional.',
      'Portas nas paredes que abrem e fecham, elevação/voo por token e iniciativa dentro do mapa.',
      'As condicoes do token acompanham a ficha do personagem.',
      'Correcoes: o Painel do Mestre voltou a abrir e as imagens dos heróis voltaram a carregar na seleção.',
      'Correcoes: o chat voltou a mostrar os icones certos, o mapa nao fica mais em branco ao clicar num token e arrastar os personagens voltou a funcionar.',
      'Acesso Master agora abre uma janela propria para digitar a senha, em vez da caixinha do navegador.',
      'Vídeo sincronizado: o mestre pode tocar um video (YouTube, Drive publico ou arquivo) e todos assistem juntos, com pausa e busca.',
      'Atmosfera: a noite ficou bem mais leve (escuro so nas bordas e letras com brilho neon, ficha sempre legivel), chegaram Amanhecer Dourado, Subaquático (com bolhas subindo!) e Poeira Magica.',
      'Mapa: arrastar os tokens voltou a funcionar (o mestre move todos, cada jogador move o seu), o menu de ações nao fecha mais sozinho, a configuração do token nao sai mais da tela e os nomes ficaram menores, abaixo dos tokens.',
      'Atlas: pinos no lugar certo, zoom seguindo o cursor e botao Centralizar mapa.',
    ],
    details: [],
  },
  {
    version: 'v2.9.0',
    date: '11/12/2026',

    title: 'Site Muito Mais Rápido, Som Ambiente Corrigido & Soundpad Confiável',
    highlights: [
      'O site carrega muito mais rápido, principalmente no celular: as telas mais pesadas só carregam quando você realmente abre cada uma.',
      'Volume do som ambiente em 0 agora silencia de verdade.',
      'Soundpad: sons grandes demais agora tocam para você com um aviso claro, e links do Google Drive e do Dropbox funcionam.',
    ],
    details: [
      {
        category: 'Performance',
        items: [
          'Battlemap, dados 3D, criador de personagem e biblioteca agora carregam sob demanda, só quando você abre cada tela — a entrada no site ficou bem mais leve.',
          'Os arquivos do site ficam guardados no seu aparelho, então as próximas visitas abrem quase na hora.',
          'Dados 3D mais leves e imagens que só carregam quando aparecem na tela.',
          'As telas fazem menos trabalho repetido nos bastidores, então navegar entre ficha, mapa e biblioteca ficou mais fluido.',
          'No celular, o visual ficou mais leve: menos desfoque e menos animação decorativa pesando no aparelho, sem mudar a cara do site no computador.',
          'Os ícones do inventário ficaram muito mais leves e continuam nítidos na mochila.',
        ],
      },
      {
        category: 'Som Ambiente',
        items: [
          'Corrigido: colocar o volume do som ambiente em 0 agora silencia o som de verdade (antes ele ia para o volume máximo).',
        ],
      },
      {
        category: 'Soundpad',
        items: [
          'Sons enviados com arquivo muito grande não tocavam para ninguém e sem nenhum aviso. Agora o som toca para você e aparece um aviso explicando o que aconteceu.',
          'O limite de tamanho para enviar sons foi ajustado para acompanhar essa correção.',
          'Links do Google Drive e do Dropbox agora funcionam no soundpad.',
        ],
      },
      {
        category: 'Personagem',
        items: [
          'Links do Google Drive colados como imagem do personagem agora funcionam também na criação do personagem.',
        ],
      },
      {
        category: 'Salas & Campanhas',
        items: [
          'Salas com senha voltaram a pedir a senha corretamente ao entrar.',
          'O mestre e quem já tem herói na campanha agora entram sem precisar digitar a senha da sala.',
          'Na lista de campanhas, o mestre vê o selo (você é o mestre dessa campanha) nas suas mesas.',
        ],
      },
    ],
  },
  {
    version: 'v2.8.0',
    date: '08/11/2026',
    title:
      'Manual Oficial da Campanha (D&D 5e), Alquimia Configurável, Armazém & Arsenal do Mestre e Correção de Rolagens',

    highlights: [
      'Compêndio & Manual Completo do Jogador (D&D 5e): Raças, Classes, Combate, Magias e Condições dentro da campanha',
      'Manual Totalmente Customizável pelo Mestre: Adicione seções e regras específicas da sua mesa ou restaure o padrão oficial',
      'Alquimia & Forja Configuráveis por Campanha: Mestre pode criar e gerenciar receitas personalizadas salvas no Firestore',
      'Armazém & Arsenal do Mestre: Crie e edite itens com imagens personalizadas e envie diretamente para o inventário de um herói ou de todos',
      "Aprovação de Ficha & Vínculo Restaurada: Banner claro de solicitação no card do herói e botão direto 'Aprovar Ficha (Travar)'",
      'Identidade da Campanha: Edição de Nome e Imagem/Banner da mesa pelo painel do Mestre com exibição moderna na Landing',
      'Correção do Dado Fantasma: O dado 3D não rola mais sozinho ao abrir ou trocar para a ficha do personagem',
      'Efeitos Sonoros e Visuais: Sons e animações dedicados para Dano, Cura, Escudo e Testes de Atributos/Salvaguardas',
      'Criação de Ficha Reformulada: Assistente épico em 2 etapas com seletores visuais de raça e classe com cálculo automático de PV e CA',
    ],
    details: [
      {
        category: 'Compêndio & Manual de Regras da Campanha',
        items: [
          'Novo componente CampaignManual integrado ao menu rápido flutuante tanto para Jogadores quanto para o Mestre.',
          'Conteúdo rico em PT-BR: Fundamentos de d20, Raças completas (Humano, Elfo, Anão, Halfling, Draconato, Gnomo, Meio-Elfo, Meio-Orc, Tiefling), 12 Classes de Personagem com PV e habilidades, Regras de Combate (Iniciativa, Ações, Descansos, Morte), Magia e Condições.',
          'Painel exclusivo do Mestre para editar capítulos, criar novas seções de regras da campanha ou restaurar as diretrizes oficiais.',
        ],
      },
      {
        category: 'Alquimia & Forja Customizável',
        items: [
          'Fim das receitas fixas: agora cada campanha possui seu próprio catálogo de Alquimia e Forja salvo no Firestore.',
          "Modal 'Configurar Receitas' para o Mestre adicionar novos itens com modo, ingredientes necessários, ícone, resultado e descrição de efeito.",
          'Possibilidade de restaurar as receitas padrões a qualquer momento.',
        ],
      },
      {
        category: 'Armazém & Arsenal do Mestre',
        items: [
          'Painel exclusivo ItemWarehouse para o Mestre cadastrar e organizar o arsenal de itens mágicos, armas, poções e tesouros da mesa.',
          'Modificação de imagem e arte de qualquer item via URL externa ou ícone/emoji.',
          "Botão direto 'Enviar para Jogador' (seleciona um herói específico ou 'Todos os Heróis'), injetando o item instantaneamente na mochila com efeito sonoro de loot.",
        ],
      },
      {
        category: 'Aprovação de Fichas e Correção do Rolador de Dados',
        items: [
          "Restaurada e aprimorada a aprovação de fichas e vínculos: card do herói na Sala do Mestre exibe banner urgente de vínculo e botão evidente 'Aprovar Ficha (Travar Edição)'.",
          'Eliminado o bug de dado rodando automaticamente ao entrar na ficha do personagem através de guardas temporais e limpeza de estado.',
        ],
      },
    ],
  },
  {
    version: 'v2.7.0',
    date: '08/11/2026',
    title:
      'Dock Flutuante Unificado, Tutorial Interativo para Visitantes & Sessão Persistente de Mestre',

    highlights: [
      'Dock Flutuante Superior Unificado: Substituição completa dos menus antigos do jogador e mestre',
      "Eliminação definitiva de menus sobrepostos com submenu suspenso 'Mais Ações' contextual",
      'Passo a Passo Interativo de Boas-Vindas para Novos Jogadores e Visitantes (OnboardingModal)',
      "Botão 'Como Usar' na Landing para reabrir o guia de uso a qualquer momento",
      'Sessão Persistente de Mestre: Faça login uma única vez e acesse direto sem redigitar senhas',
      'Visibilidade de Campanhas: Controle de salas públicas vs privadas/ocultas pelo Mestre',
      'Acesso Mestre Discreto: Chave mestra protegida com ativação por atalho secreto (Ctrl + Shift + M)',
    ],
    details: [
      {
        category: 'Navegação & Interface Unificada',
        items: [
          'Substituição de todos os cabeçalhos fixos antigos da Ficha do Jogador e da Sala do Mestre pelo ModernNavDock flutuante.',
          'Fim das sobreposições de menu e espaçamento superior dinâmico (pt-20/pt-24) que não cobre nenhum bloco da tela.',
          "Novo menu suspenso '⚙️ Mais' com todas as ferramentas integradas: Chat com badge de nova mensagem, Cofre, NPCs IA, Barganhas, Talentos, Skins de Dados, PIN, Descanso Longo e Ajuda.",
          'Avatar interativo com clique direto para troca rápida da imagem do herói via link da web ou Google Drive.',
        ],
      },
      {
        category: 'Onboarding & Experiência de Visitantes',
        items: [
          'Guia interativo em 5 etapas apresentado automaticamente na primeira entrada ou para visitantes na Landing.',
          'Exposição clara de atalhos indispensáveis: Ctrl + K (Command Palette) e tecla F (Modo Cinema para TVs/monitores limpos).',
          "Botão dedicado '🧭 Como Usar' no topo da Landing para consulta rápida sempre que necessário.",
        ],
      },
      {
        category: 'Gestão do Mestre & Segurança de Salas',
        items: [
          'Mestres autenticados são lembrados no navegador, permitindo alternar de tela e entrar na Sala do Mestre com 1 clique.',
          'Controle no painel do mestre para definir campanha como Pública (visível para todos na Landing) ou Privada/Oculta (acessível apenas por ID).',
          'Escondida a Chave Mestra global do topo da Landing: agora acessível com discrição via atalho Ctrl + Shift + M, triplo clique no título ou comando /master.',
        ],
      },
    ],
  },
  {
    version: 'v2.6.0',
    date: '07/11/2026',
    title:
      'Grimório Global de Magias, Notificações Épicas de Descanso & Dock Glassmorphism',
    highlights: [
      'Grimório Oficial do Sistema com 319 Magias D&D 5e e Busca Instantânea',
      'Notificação Centralizada de Descanso Curto e Longo para Todos os Jogadores',
      'Dock de Navegação Superior Flutuante (Glassmorphism com Micro-Animações)',
      'Command Palette Global (Ctrl + K) com Comandos Rápidos e Busca de Regras',
      'Modo Cinema / Foco Tático no Battlemap com Suporte a Tela Cheia (Tecla F)',
      'Modernização Visual e Feedback Tátil nos Cards de Campanhas',
      'Blindagem de Código com Vite e Deploy Contínuo via Vercel',
    ],
    details: [
      {
        category: 'Magias & Regras Oficiais',
        items: [
          'Novo Grimório do Sistema acessível com 1 clique na barra superior, reunindo mais de 300 magias do SRD 5e.',
          'Filtros dinâmicos por Círculo de Magia (Truques até o 9º Nível), Escola de Magia e Classe Conjuradora.',
          'Ficha de detalhes completa com tempo de conjuração, alcance, duração, componentes verbais/somáticos/materiais e efeito detalhado.',
          'Busca rápida de magias e regras de condições (Caído, Cego, Envenenado, etc.) direto no Command Palette (Ctrl + K).',
        ],
      },
      {
        category: 'Sessão & Imersão da Mesa',
        items: [
          'Quando o Mestre avança descanso (+4h curto ou +8h longo), um banner cinematográfico translúcido surge no centro da tela de todos os jogadores conectados.',
          'Efeito sonoro dedicado acionado simultaneamente para a mesa com timer de fechamento automático.',
          'Comandos rápidos no Command Palette: /descanso curto, /descanso longo, /clima <sol|chuva|tempestade|neve|noite>, /mapa e /magias.',
        ],
      },
      {
        category: 'Interface & Battlemap',
        items: [
          'Dock de Navegação Superior centralizada com efeito translúcido (Glassmorphism) e atalhos rápidos sem sobreposições.',
          'Modo Cinema / TV com tela cheia nativa: oculte todos os menus e barras do Battlemap com 1 clique ou pressionando F para projeção em mesa digital.',
          'Cards de campanha na Landing modernizados com badges de status (Pública/Privada), iluminação dinâmica e feedback tátil de clique.',
        ],
      },
      {
        category: 'Segurança & Infraestrutura',
        items: [
          'Pipeline de compilação e ofuscação com Vite + Terser, removendo console.logs e mascarando credenciais do Firebase em tempo de execução.',
          'Compatibilidade nativa com Vercel, permitindo manter o código-fonte 100% privado no GitHub com deploy automatizado a cada alteração.',
        ],
      },
    ],
  },
  {
    version: 'v2.5.0',
    date: '05/11/2026',
    title: 'Atualizações de Sistema, Campanha e Qualidade de Vida',
    highlights: [
      'Visualização Direta de Campanhas & Proteção por Senha Simplificada',
      'Mural de Patch Notes Integrado',
      'Sincronização de Vida (PV) nos Tokens do Battlemap em Tempo Real',
      'Ferramenta de Borracha Aprimorada (Apaga Paredes e Linhas)',
      'Iniciativa Expressa e Individual de Monstros',
      'Entrada Instantânea por ID de Sala com Validação de Senha',
    ],
    details: [
      {
        category: 'Campanhas & Navegação',
        items: [
          'Acesso a campanhas com 1 clique direto no card, solicitando senha em modal elegante.',
          'Entrada instantânea na sessão sem necessidade de etapas intermediárias.',
          'Opção no painel do Mestre para definir ou alterar senha da sala a qualquer momento.',
        ],
      },
      {
        category: 'Battlemap & Tokens',
        items: [
          'Botões rápidos (-5, -1, +1, +5) e Dano/Cura no HUD dos tokens sincronizam o PV diretamente na ficha do herói ou no monstro.',
          'Ferramenta de Borracha agora detecta e apaga paredes desenhadas e traços livres próximos ao clique.',
          'Atalho de Modo Foco / Tela Cheia (Tecla F ou ESC) para focar apenas no mapa tático.',
        ],
      },
      {
        category: 'Combate & Sons',
        items: [
          'Botão 🎲 Inic individual em cada criatura no Gerenciador de Monstros.',
          "Botão 'Dar Vez' para avançar instantaneamente para o turno do combatente selecionado.",
          'Controles de áudio com Shuffle, Parar e injeção de efeitos sonoros rápidos (+ Som).',
        ],
      },
    ],
  },
  {
    version: 'v2.4.0',
    date: '03/11/2026',
    title: 'Autenticação Firebase & Sistema de Vínculo de Personagens',
    highlights: [
      'Showcase Inicial Interativo com Carrossel de Recursos',
      'Login Seguro com E-mail/Senha e Google OAuth',
      'Solicitação e Aprovação de Vínculo de Fichas pelo Mestre',
      'Bloqueio de Personagens Ocupados por Outros Jogadores',
    ],
    details: [
      {
        category: 'Segurança & Contas',
        items: [
          'Perfis de jogadores persistidos com segurança no Cloud Firestore.',
          'Aprovação do mestre para atribuir heróis aos jogadores com notificações em tempo real.',
          'Opção de desvincular ficha pelo próprio jogador ou pelo Mestre.',
        ],
      },
    ],
  },
  {
    version: 'v2.3.0',
    date: '28/10/2026',
    title: 'Névoa Dinâmica, Iluminação & Relógio de Sessão',
    highlights: [
      'Névoa de Guerra Dinâmica (Linha de Visão e Paredes Bloqueadoras)',
      'Avanço de Tempo com Descanso Curto (+4h) e Longo (+8h)',
      'Filtro Climático com Dia/Noite, Lua de Sangue e Tempestades',
    ],
    details: [
      {
        category: 'Imersão',
        items: [
          'Iluminação ambiente reativa ao horário da sessão.',
          'Cálculo em tempo real de linha de visão com colisão em paredes.',
          'Soundboard de atmosferas e efeitos climáticos sincronizados.',
        ],
      },
    ],
  },
  {
    version: 'v2.0.0',
    date: '15/10/2026',
    title: 'Charactermancer D&D 5e & Dados 3D',
    highlights: [
      'Criador de Personagens Passo a Passo (SRD 2014 & One D&D 2024)',
      'Simulação Física de Rolagem de Dados 3D',
      'Grimório de Magias com Busca e Filtros Rápidos',
    ],
    details: [
      {
        category: 'Ficha & Regras',
        items: [
          'Cálculo automático de bônus de proficiência, CA e atributos.',
          'Fórmulas dinâmicas de dano e conjuração.',
          'Personalização visual de skins de dados.',
        ],
      },
    ],
  },
];

export function PatchNotesModal({ isOpen, onClose }) {
  const [selectedVersion, setSelectedVersion] = useState(
    PATCH_NOTES_DATA[0].version
  );

  if (!isOpen) return null;

  const currentPatch =
    PATCH_NOTES_DATA.find((p) => p.version === selectedVersion) ||
    PATCH_NOTES_DATA[0];
  // Entradas recentes usam items; as antigas, highlights/details. Normaliza para nao quebrar.
  const currentHighlights = currentPatch.highlights || currentPatch.items || [];

  return (
    <div
      className={
        'fixed inset-0 z-[120] flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {[
        <div
          className={
            'bg-slate-900/95 border border-amber-500/30 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden'
          }
        >
          {[
            <div
              className={
                'px-6 py-5 border-b border-white/10 flex items-center justify-between bg-slate-950/60 flex-shrink-0'
              }
            >
              {[
                <div className={'flex items-center gap-3'}>
                  {[
                    <div
                      className={
                        'w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xl text-amber-400'
                      }
                    >
                      {'📜'}
                    </div>,
                    <div>
                      {[
                        <h2
                          className={
                            'text-lg md:text-xl font-black text-white uppercase italic tracking-tight flex items-center gap-2'
                          }
                        >
                          {[
                            'Notas de Atualização',
                            <span
                              className={
                                'text-[10px] font-sans font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-md not-italic'
                              }
                            >
                              {'Patch Notes'}
                            </span>,
                          ]}
                        </h2>,
                        <p className={'text-xs text-slate-400 font-medium'}>
                          {
                            'Histórico de novidades, correções e melhorias do sistema'
                          }
                        </p>,
                      ]}
                    </div>,
                  ]}
                </div>,
                <button
                  onClick={onClose}
                  className={
                    'w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all text-sm font-bold'
                  }
                >
                  {'✕'}
                </button>,
              ]}
            </div>,

            <div className={'flex-1 flex flex-col md:flex-row overflow-hidden'}>
              {[
                <div
                  className={
                    'w-full md:w-64 border-b md:border-b-0 md:border-r border-white/10 bg-slate-950/40 p-3 md:p-4 overflow-y-auto space-y-2 flex-shrink-0'
                  }
                >
                  {[
                    <p
                      className={
                        'text-[10px] font-black uppercase text-slate-500 tracking-wider px-2 mb-2'
                      }
                    >
                      {'Versões'}
                    </p>,
                    PATCH_NOTES_DATA.map((patch, index) => {
                      const isSelected = patch.version === currentPatch.version;
                      const badgeLabel = index === 0 ? 'Mais Recente' : patch.badge;
                      return (
                        <button
                          key={patch.version}
                          onClick={() => setSelectedVersion(patch.version)}
                          className={`w-full text-left p-3 rounded-2xl transition-all flex items-center justify-between gap-2 border ${isSelected
                              ? 'bg-amber-500/20 border-amber-500/60 text-white shadow-md'
                              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                            }`}
                        >
                          {[
                            <div>
                              {[
                                <p
                                  className={
                                    'font-black text-xs uppercase tracking-tight flex items-center gap-1.5'
                                  }
                                >
                                  {[
                                    patch.version,
                                    badgeLabel && (
                                      <span
                                        className={
                                          'text-[8px] font-bold bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded'
                                        }
                                      >
                                        {badgeLabel}
                                      </span>
                                    ),
                                  ]}
                                </p>,
                                <p
                                  className={
                                    'text-[10px] text-slate-500 mt-0.5'
                                  }
                                >
                                  {patch.date}
                                </p>,
                              ]}
                            </div>,
                            <span
                              className={`text-xs ${isSelected ? 'text-amber-400' : 'text-slate-600'}`}
                            >
                              {'▶'}
                            </span>,
                          ]}
                        </button>
                      );
                    }),
                  ]}
                </div>,

                <div
                  className={
                    'flex-1 p-5 md:p-7 overflow-y-auto space-y-6 bg-slate-900/50'
                  }
                >
                  {[
                    <div
                      className={'space-y-1.5 pb-4 border-b border-white/10'}
                    >
                      {[
                        <div className={'flex items-center gap-2'}>
                          {[
                            <span
                              className={
                                'text-xs font-black uppercase px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              }
                            >
                              {currentPatch.version}
                            </span>,
                            <span
                              className={'text-xs text-slate-400 font-medium'}
                            >{`Lançamento em ${currentPatch.date}`}</span>,
                          ]}
                        </div>,
                        <h3
                          className={
                            'text-xl font-black text-white uppercase tracking-tight pt-1'
                          }
                        >
                          {currentPatch.title}
                        </h3>,
                      ]}
                    </div>,

                    <div className={'space-y-2.5'}>
                      {[
                        <h4
                          className={
                            'text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-2'
                          }
                        >
                          {['✨', 'Principais Destaques']}
                        </h4>,
                        <div className={'grid grid-cols-1 gap-2'}>
                          {currentHighlights.map((h, i) => (
                            <div
                              key={i}
                              className={
                                'bg-slate-950/60 border border-amber-500/20 rounded-xl p-3 flex items-start gap-2.5 text-xs text-slate-200 font-medium'
                              }
                            >
                              {[
                                <span
                                  className={'text-amber-400 flex-shrink-0'}
                                >
                                  {'◆'}
                                </span>,
                                <span>{h}</span>,
                              ]}
                            </div>
                          ))}
                        </div>,
                      ]}
                    </div>,

                    // Categorias Detalhadas
                    currentPatch.details &&
                    currentPatch.details.map((cat, idx) => (
                      <div key={idx} className={'space-y-2 pt-2'}>
                        {[
                          <h5
                            className={
                              'text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5'
                            }
                          >
                            {['⚙️', cat.category]}
                          </h5>,
                          <ul className={'space-y-1.5 pl-2'}>
                            {(cat.items || []).map((it, itIdx) => (
                              <li
                                key={itIdx}
                                className={
                                  'text-xs text-slate-300 flex items-start gap-2'
                                }
                              >
                                {[
                                  <span className={'text-slate-500'}>
                                    {'•'}
                                  </span>,
                                  <span>{it}</span>,
                                ]}
                              </li>
                            ))}
                          </ul>,
                        ]}
                      </div>
                    )),
                  ]}
                </div>,
              ]}
            </div>,

            <div
              className={
                'px-6 py-3.5 border-t border-white/10 bg-slate-950/80 flex items-center justify-between flex-shrink-0'
              }
            >
              {[
                <span
                  className={'text-[10px] text-slate-500 font-mono uppercase'}
                >
                  {'Ficha RPG VTT System'}
                </span>,
                <button
                  onClick={onClose}
                  className={
                    'px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all hover:scale-105 active:scale-95'
                  }
                >
                  {'Entendido'}
                </button>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
    </div>
  );
}
