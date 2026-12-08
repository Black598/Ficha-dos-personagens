export const GENERIC_CHARACTERISTICS = {
  traits: {
    pt: [
      'Sempre tenho uma história sobre minhas viagens.',
      'Fico muito irritado com injustiças.',
      'Sou extremamente pragmático.',
      'Uso palavras difíceis para parecer inteligente.',
      'Sou muito quieto e observador.',
      'Sempre procuro fazer amigos onde quer que vá.',
      'Sou rude com quem não conheço.',
    ],
    en: [
      'I always have a story about my travels.',
      'I get very angry at injustice.',
      'I am extremely pragmatic.',
      'I use big words to sound smart.',
      'I am very quiet and observant.',
      'I always try to make friends wherever I go.',
      "I am rude to people I don't know.",
    ],
  },
  ideals: {
    pt: [
      'Liberdade: Ninguém deve ser acorrentado. (Caótico)',
      'Honra: A lei é a base da civilização. (Leal)',
      'Conhecimento: O mundo é um livro aberto. (Neutro)',
      'Poder: O mais forte sobrevive. (Mau)',
      'Caridade: Ajudar o próximo é o dever. (Bom)',
    ],
    en: [
      'Freedom: No one should be chained. (Chaotic)',
      'Honor: The law is the foundation of civilization. (Lawful)',
      'Knowledge: The world is an open book. (Neutral)',
      'Power: The strongest survives. (Evil)',
      'Charity: Helping others is our duty. (Good)',
    ],
  },
  bonds: {
    pt: [
      'Minha família é tudo para mim.',
      'Devo minha vida ao meu mentor.',
      'Tenho uma dívida impagável com um lorde.',
      'Minha arma/foco é minha herança mais valiosa.',
      'Procuro vingança contra quem destruiu meu passado.',
    ],
    en: [
      'My family is everything to me.',
      'I owe my life to my mentor.',
      'I have an unpayable debt to a lord.',
      'My weapon/focus is my most valuable heritage.',
      'I seek revenge against those who destroyed my past.',
    ],
  },
  flaws: {
    pt: [
      'Sou teimoso e não admito meus erros.',
      'Tenho um vício que atrapalha meu julgamento.',
      'Sempre fujo quando a situação aperta.',
      'Não confio em ninguém além de mim mesmo.',
      'Falo antes de pensar e acabo ofendendo as pessoas.',
    ],
    en: [
      "I am stubborn and don't admit my mistakes.",
      'I have a vice that impairs my judgment.',
      'I always run away when things get tough.',
      "I don't trust anyone but myself.",
      'I speak before thinking and end up offending people.',
    ],
  },
};

export const CHARACTERISTICS_DB = {
  acolyte: {
    name: { pt: 'Acólito', en: 'Acolyte' },
    traits: {
      pt: [
        'Eu idolatro um herói particular da minha fé e constantemente me refiro a seus feitos.',
        'Consigo encontrar semelhanças mesmo entre inimigos violentos, trabalhando pela paz.',
        'Vejo presságios em cada evento. Os deuses falam conosco, só precisamos ouvir.',
        'Nada pode abalar minha atitude otimista.',
        'Cito textos sagrados e provérbios em quase qualquer situação.',
        'Sou tolerante com todas as outras fés e respeito a adoração de outros deuses.',
      ],
      en: [
        "I idolize a particular hero of my faith, and constantly refer to that person's deeds.",
        'I can find common ground between the fiercest enemies, working toward peace.',
        'I see omens in every event. The gods are trying to speak to us, we just need to listen.',
        'Nothing can shake my optimistic attitude.',
        'I quote sacred texts and proverbs in almost every situation.',
        'I am tolerant of other faiths and respect the worship of other gods.',
      ],
    },
    ideals: {
      pt: [
        'Tradição. As antigas tradições de adoração devem ser preservadas. (Leal)',
        'Caridade. Sempre tento ajudar aqueles em necessidade, não importa o custo. (Bom)',
        'Mudança. Devemos trazer as mudanças que os deuses operam no mundo. (Caótico)',
        'Poder. Espero um dia subir ao topo da hierarquia religiosa. (Leal)',
        'Fé. Confio que minha divindade guiará minhas ações. (Leal)',
      ],
      en: [
        'Tradition. The ancient traditions of worship must be preserved. (Lawful)',
        'Charity. I always try to help those in need, no matter what the cost. (Good)',
        'Change. We must bring about the changes the gods work in the world. (Chaotic)',
        "Power. I hope to rise to the top of my faith's hierarchy. (Lawful)",
        'Faith. I trust that my deity will guide my actions. (Lawful)',
      ],
    },
    bonds: {
      pt: [
        'Eu morreria para recuperar uma relíquia perdida da minha fé.',
        'Ainda me vingarei da hierarquia corrupta que me chamou de herético.',
        'Devo minha vida ao sacerdote que me acolheu quando meus pais morreram.',
        'Tudo o que faço é pelo povo comum.',
        'Farei qualquer coisa para proteger o templo onde servi.',
      ],
      en: [
        'I would die to recover an ancient lost relic of my faith.',
        'I will get revenge on the corrupt hierarchy who branded me a heretic.',
        'I owe my life to the priest who took me in when my parents died.',
        'Everything I do is for the common people.',
        'I will do anything to protect the temple where I served.',
      ],
    },
    flaws: {
      pt: [
        'Julgo os outros severamente, e a mim mesmo de forma ainda mais severa.',
        'Confio demais nos detentores do poder na hierarquia do meu templo.',
        'Minha piedade me cega diante daqueles que fingem compartilhar da minha fé.',
        'Sou extremamente inflexível em meu pensamento.',
        'Suspeito de estranhos e sempre espero o pior deles.',
      ],
      en: [
        'I judge others harshly, and myself even more severely.',
        'I put too much trust in those who wield power in my temple.',
        'My piety blinds me to those who pretend to share my faith.',
        'I am highly inflexible in my thinking.',
        'I am suspicious of strangers and expect the worst of them.',
      ],
    },
  },
  artisan: {
    name: { pt: 'Artesão', en: 'Artisan' },
    traits: {
      pt: [
        'Acredito que tudo que vale a pena ser feito, vale a pena ser feito com perfeição.',
        'Sou muito perfeccionista e me irrito com trabalhos mal feitos.',
        'Sempre analiso a arquitetura e os materiais de onde entro.',
        'Gosto de compartilhar histórias sobre o meu ofício e minhas criações.',
        'Sou muito apegado às minhas ferramentas de trabalho.',
      ],
      en: [
        'I believe anything worth doing is worth doing perfectly.',
        'I am a perfectionist and get annoyed by sloppy work.',
        'I always analyze the architecture and materials of places I enter.',
        'I love sharing stories about my craft and creations.',
        'I am very attached to my crafting tools.',
      ],
    },
    ideals: {
      pt: [
        'Comunidade. Devemos trabalhar juntos para criar coisas duradouras. (Bom)',
        'Gênio. Meu talento me eleva acima dos artesãos comuns. (Caótico)',
        'Ordem. As guildas trazem ordem e segurança para a civilização. (Leal)',
        'Ganância. A riqueza é o verdadeiro fruto do trabalho duro. (Mau)',
      ],
      en: [
        'Community. We must work together to create lasting things. (Good)',
        'Genius. My talent elevates me above ordinary crafters. (Chaotic)',
        'Order. Guilds bring order and safety to civilization. (Lawful)',
        'Greed. Wealth is the true fruit of hard work. (Evil)',
      ],
    },
    bonds: {
      pt: [
        'Devo tudo à guilda que me treinou quando eu era apenas um aprendiz.',
        'Minhas criações são minhas verdadeiras filhas; quero que durem para sempre.',
        'Busco recuperar uma ferramenta ou técnica lendária do meu ofício.',
        'Trabalho duro para dar uma vida confortável à minha família.',
      ],
      en: [
        'I owe everything to the guild that trained me when I was an apprentice.',
        'My creations are my true children; I want them to last forever.',
        'I seek to recover a legendary tool or crafting technique.',
        'I work hard to provide a comfortable life for my family.',
      ],
    },
    flaws: {
      pt: [
        'Coloco o trabalho à frente de qualquer necessidade dos meus amigos.',
        'Tenho ciúme extremo de outros artesãos que parecem melhores que eu.',
        'Não aceito críticas sobre o meu trabalho, não importa quem as faça.',
        'Sou muito sovina com minhas moedas.',
      ],
      en: [
        'I put my work ahead of any needs of my friends.',
        'I am extremely jealous of other crafters who seem better than me.',
        'I do not accept criticism of my work, no matter who gives it.',
        'I am very stingy with my coins.',
      ],
    },
  },
  charlatan: {
    name: { pt: 'Charlatão', en: 'Charlatan' },
    traits: {
      pt: [
        'Eu caio de amores fácil e frequentemente, sempre buscando um novo alvo.',
        'Tenho uma piada ou história engraçada para quase qualquer situação.',
        'Prefiro mentir a dizer a verdade, mesmo quando não ganho nada com isso.',
        'Aparência é tudo; sempre me visto para impressionar.',
        'Uso elogios exagerados para desarmar as pessoas.',
      ],
      en: [
        'I fall in love easily and often, always seeking a new mark.',
        'I have a joke or funny story for almost any situation.',
        'I prefer lying to telling the truth, even when I gain nothing.',
        'Appearance is everything; I always dress to impress.',
        'I use exaggerated praise to disarm people.',
      ],
    },
    ideals: {
      pt: [
        'Independência. Eu sigo minhas próprias regras e ninguém me diz o que fazer. (Caótico)',
        'Justiça. Roubo dos ricos que não merecem e ajudo quem realmente precisa. (Bom)',
        'Ganância. Dinheiro fácil é o melhor tipo de dinheiro. (Mau)',
        'Diversão. A vida é um jogo e eu vim para jogar e vencer. (Caótico)',
      ],
      en: [
        'Independence. I follow my own rules and no one tells me what to do. (Chaotic)',
        'Fairness. I steal from the undeserving rich and help those in need. (Good)',
        'Greed. Easy money is the best kind of money. (Evil)',
        'Fun. Life is a game and I came to play and win. (Chaotic)',
      ],
    },
    bonds: {
      pt: [
        'Eu tirei tudo de uma pessoa que não merecia, e agora busco uma forma de me redimir.',
        'Minhas mentiras me afastaram da única pessoa que realmente me amou.',
        'Estou fugindo de um poderoso nobre que enganei no passado.',
        'Tudo o que faço é para acumular riqueza e comprar minha antiga liberdade.',
      ],
      en: [
        "I took everything from a person who didn't deserve it, and seek redemption.",
        'My lies drove away the only person who ever truly loved me.',
        'I am running from a powerful noble I swindled in the past.',
        'Everything I do is to accumulate wealth and buy back my freedom.',
      ],
    },
    flaws: {
      pt: [
        'Não consigo resistir a uma aposta alta ou jogo de azar.',
        'Eu me sinto superior a todos e não consigo esconder minha arrogância.',
        'Se vejo algo de valor, meu primeiro instinto é bolar um golpe para pegar.',
        'Tenho medo extremo de ser exposto como o farsante que sou.',
      ],
      en: [
        'I cannot resist a high-stakes bet or game of chance.',
        'I feel superior to everyone and cannot hide my arrogance.',
        'If I see something valuable, my first instinct is to swindle it.',
        'I have an extreme fear of being exposed as the fake I am.',
      ],
    },
  },
  criminal: {
    name: { pt: 'Criminoso', en: 'Criminal' },
    traits: {
      pt: [
        'Eu sempre tenho um plano para quando as coisas derem errado.',
        'Eu sou calmo perante o perigo e nunca demonstro medo.',
        'A primeira coisa que faço em qualquer lugar é identificar as saídas.',
        'Prefiro fazer novos amigos a novos inimigos.',
        'Não sou muito de falar, a menos que seja necessário.',
      ],
      en: [
        'I always have a plan for when things go wrong.',
        'I am incredibly calm in the face of danger, never showing fear.',
        'The first thing I do in a new room is note the exits.',
        'I would rather make a new friend than a new enemy.',
        "I don't say much unless it's necessary.",
      ],
    },
    ideals: {
      pt: [
        'Honra. Eu não roubo de outros criminosos ou necessitados. (Leal)',
        'Liberdade. Ninguém deve ser trancado em uma jaula. (Caótico)',
        'Ganância. Farei o que for preciso para ficar rico. (Mau)',
        'Amizade. Sou leal aos meus companheiros, não às leis. (Neutro)',
      ],
      en: [
        "Honor. I don't steal from other criminals or those in need. (Lawful)",
        'Freedom. No one should be locked in a cage. (Chaotic)',
        'Greed. I will do whatever it takes to get rich. (Evil)',
        'Friendship. I am loyal to my companions, not to laws. (Neutral)',
      ],
    },
    bonds: {
      pt: [
        'Estou tentando pagar uma dívida enorme com um chefe do crime.',
        'Minha parte do saque é enviada para ajudar minha família.',
        'Eu fui traído por um antigo parceiro e busco vingança.',
        'Eu faria qualquer coisa para proteger meus companheiros de guilda.',
      ],
      en: [
        'I am trying to pay off an enormous debt to a crime boss.',
        'My share of the loot is sent home to support my family.',
        'I was betrayed by a former partner and seek revenge.',
        'I would do anything to protect my guild members.',
      ],
    },
    flaws: {
      pt: [
        'Ignoro o plano se vir algo muito brilhante ou valioso.',
        'Eu não confio em ninguém e sempre espero traição.',
        'Sou extremamente arrogante e subestimo a guarda local.',
        'Eu prefiro mentir mesmo quando a verdade seria melhor.',
      ],
      en: [
        'I will ignore the plan if I see something shiny or valuable.',
        'I trust no one and always expect betrayal.',
        'I am extremely arrogant and underestimate the local guard.',
        'I prefer to lie even when the truth would be better.',
      ],
    },
  },
  entertainer: {
    name: { pt: 'Artista', en: 'Entertainer' },
    traits: {
      pt: [
        'Eu prospero nos holofotes e adoro ser o centro das atenções.',
        'Consigo transformar qualquer evento comum em um drama emocionante.',
        'Estou sempre cantarolando, dançando ou recitando poesias.',
        'Prefiro a companhia de desconhecidos que me aplaudem à de velhos conhecidos.',
        'Adoro fofocas e histórias de romance.',
      ],
      en: [
        'I thrive in the spotlight and love being the center of attention.',
        'I can turn any ordinary event into an exciting drama.',
        'I am always humming, dancing, or reciting poetry.',
        'I prefer the company of applauding strangers to old acquaintances.',
        'I love gossip and romantic stories.',
      ],
    },
    ideals: {
      pt: [
        'Beleza. A arte e a música são as únicas coisas puras no mundo. (Bom)',
        'Criatividade. O mundo é uma tela em branco pronta para minha arte. (Caótico)',
        'Ganância. Minha arte é o meu passaporte para a riqueza e o luxo. (Mau)',
        'Tradição. Preservar as antigas canções e contos é meu dever sagrado. (Leal)',
      ],
      en: [
        'Beauty. Art and music are the only pure things in the world. (Good)',
        'Creativity. The world is a blank canvas ready for my art. (Chaotic)',
        'Greed. My art is my passport to wealth and luxury. (Evil)',
        'Tradition. Preserving ancient songs and tales is my sacred duty. (Lawful)',
      ],
    },
    bonds: {
      pt: [
        'Meu instrumento musical é meu tesouro mais valioso no mundo inteiro.',
        'Luto para limpar o nome de um artista lendário que foi meu mentor.',
        'Estou escrevendo uma canção para a pessoa mais importante da minha vida.',
        'Quero me apresentar no maior teatro ou corte real do continente.',
      ],
      en: [
        'My musical instrument is my most valuable treasure in the world.',
        'I fight to clear the name of a legendary artist who mentored me.',
        'I am writing a song for the most important person in my life.',
        'I want to perform in the greatest theater or royal court.',
      ],
    },
    flaws: {
      pt: [
        'Fico extremamente emburrado se não receber elogios ou atenção.',
        'Não guardo segredos que possam render uma história ou fofoca incrível.',
        'Tenho dificuldades em aceitar críticas e guardo rancor profundo.',
        'Eu me apaixono perdidamente por rostos bonitos muito rápido.',
      ],
      en: [
        "I get extremely moody if I don't receive praise or attention.",
        'I cannot keep secrets that would make an incredible story.',
        'I have trouble accepting criticism and hold deep grudges.',
        'I fall hopelessly in love with pretty faces way too fast.',
      ],
    },
  },
  farmer: {
    name: { pt: 'Fazendeiro', en: 'Farmer' },
    traits: {
      pt: [
        'Tenho uma ética de trabalho inabalável; não deixo nada para amanhã.',
        'Sou muito conectado com a terra e as estações do ano.',
        'Prefiro a calmaria dos campos ao barulho e sujeira das grandes cidades.',
        'Acredito que o trabalho físico honesto é a cura para quase todos os males.',
        'Sou muito protetor com os animais e plantas.',
      ],
      en: [
        'I have an unbreakable work ethic; I leave nothing for tomorrow.',
        'I am deeply connected to the land and the seasons.',
        'I prefer the quiet of fields to the noise and dirt of big cities.',
        'I believe honest physical labor is the cure for almost any ill.',
        'I am highly protective of animals and plants.',
      ],
    },
    ideals: {
      pt: [
        'Comunidade. Devemos ajudar uns aos outros para garantir uma boa colheita. (Bom)',
        'Ciclo. Tudo na vida tem seu tempo e sua estação; devemos respeitar isso. (Neutro)',
        'Liberdade. Ninguém deve ser dono da terra alheia ou do suor de outro. (Caótico)',
        'Resiliência. A natureza é dura, e nós devemos ser ainda mais duros. (Leal)',
      ],
      en: [
        'Community. We must help each other to ensure a good harvest. (Good)',
        'Cycle. Everything in life has its time and season; we must respect it. (Neutral)',
        "Freedom. No one should own another's land or sweat. (Chaotic)",
        'Resilience. Nature is harsh, and we must be even harsher. (Lawful)',
      ],
    },
    bonds: {
      pt: [
        'Luto para proteger as terras da minha família de um lorde ganancioso.',
        'Uma seca ou praga misteriosa destruiu meu vilarejo e busco a cura.',
        'Faria qualquer coisa pelos vizinhos que me ajudaram nos momentos difíceis.',
        'Minha antiga foice ou ferramenta é a única herança que guardo com carinho.',
      ],
      en: [
        "I fight to protect my family's land from a greedy lord.",
        'A mysterious drought or plague destroyed my village, and I seek a cure.',
        'I would do anything for the neighbors who helped me in hard times.',
        'My old scythe or tool is the only heritage I cherish.',
      ],
    },
    flaws: {
      pt: [
        'Sou muito teimoso e desconfiado de inovações e ideias muito complexas.',
        'Julgo severamente as pessoas que considero preguiçosas ou improdutivas.',
        'Tenho dificuldades em entender metáforas e ironias complexas.',
        'Sinto preconceito contra a nobreza e pessoas da alta sociedade.',
      ],
      en: [
        'I am stubborn and suspicious of complex new innovations and ideas.',
        'I harshly judge people I consider lazy or unproductive.',
        'I have trouble understanding complex metaphors and irony.',
        'I harbor prejudice against nobility and high society.',
      ],
    },
  },
  guard: {
    name: { pt: 'Guarda', en: 'Guard' },
    traits: {
      pt: [
        'Sempre mantenho minha postura ereta e alerta perante perigos.',
        'Tenho um respeito profundo pela lei e espero que todos sigam as regras.',
        'Tenho um olho apurado para identificar comportamentos suspeitos.',
        'Sou muito protetor com as pessoas da minha patrulha.',
        'Prefiro soluções pacíficas a confrontos físicos desnecessários.',
      ],
      en: [
        'I always keep a straight, alert posture in the face of danger.',
        'I have a deep respect for the law and expect everyone to follow rules.',
        'I have a keen eye for spotting suspicious behavior.',
        'I am highly protective of the people in my patrol.',
        'I prefer peaceful solutions over unnecessary physical confrontations.',
      ],
    },
    ideals: {
      pt: [
        'Ordem. A lei é a única coisa que impede a sociedade de cair no caos. (Leal)',
        'Proteção. Meu escudo e minha vida pertencem àqueles que não podem se defender. (Bom)',
        'Dever. Uma ordem dada por um superior deve ser executada sem hesitação. (Leal)',
        'Poder. A autoridade deve ser exercida com punho de ferro para ser respeitada. (Mau)',
      ],
      en: [
        'Order. The law is the only thing keeping society from falling into chaos. (Lawful)',
        'Protection. My shield and life belong to those who cannot defend themselves. (Good)',
        'Duty. An order from a superior must be executed without hesitation. (Lawful)',
        'Power. Authority must be exercised with an iron fist to be respected. (Evil)',
      ],
    },
    bonds: {
      pt: [
        'Devo minha vida ao colega de patrulha que me salvou em um beco escuro.',
        'Luto para restaurar a honra da guarda da minha cidade que foi corrompida.',
        'Minha farda ou distintivo antigo é meu orgulho mais precioso.',
        'Quero subir na hierarquia para proteger melhor minha cidade natal.',
      ],
      en: [
        'I owe my life to the patrol mate who saved me in a dark alley.',
        "I fight to restore the honor of my city's corrupted guard.",
        'My old uniform or badge is my most cherished pride.',
        'I want to rise in the ranks to better protect my hometown.',
      ],
    },
    flaws: {
      pt: [
        'Sigo as leis ao pé da letra, ignorando o bom senso em situações atípicas.',
        'Subestimo os civis e acho que só pessoas fardadas merecem respeito.',
        'Fico hesitante e sem ação se não receber ordens claras de um superior.',
        'Tenho dificuldades em perdoar qualquer deslize, mesmo infrações menores.',
      ],
      en: [
        'I follow laws to the letter, ignoring common sense in unusual situations.',
        'I underestimate civilians and think only those in uniform deserve respect.',
        'I freeze if I do not receive clear orders from a superior.',
        'I have trouble forgiving any mistake, even minor infractions.',
      ],
    },
  },
  guide: {
    name: { pt: 'Guia', en: 'Guide' },
    traits: {
      pt: [
        'Sempre sei para que lado fica o norte e como encontrar abrigo.',
        'Sou muito calmo e paciente perante perigos e acidentes naturais.',
        'Prefiro caminhar em silêncio observando os arredores.',
        'Gosto de ensinar segredos de sobrevivência e orientação para os outros.',
        'Tenho uma conexão quase espiritual com caminhos antigos e florestas.',
      ],
      en: [
        'I always know which way is north and how to find shelter.',
        'I am very calm and patient in the face of dangers and natural accidents.',
        'I prefer to walk in silence while observing my surroundings.',
        'I love teaching survival and orientation secrets to others.',
        'I have a near-spiritual connection to ancient paths and forests.',
      ],
    },
    ideals: {
      pt: [
        'Direção. Meu dever é guiar aqueles que se perderam no caminho físico ou espiritual. (Bom)',
        'Harmonia. Devemos andar pela terra sem deixar marcas ou destruir a natureza. (Neutro)',
        'Exploração. Caminhos novos devem ser mapeados e explorados. (Caótico)',
        'Autossuficiência. Cada um deve ser capaz de carregar seu próprio fardo. (Leal)',
      ],
      en: [
        'Direction. My duty is to guide those lost physically or spiritually. (Good)',
        'Harmony. We must walk the land without leaving marks or destroying nature. (Neutral)',
        'Exploration. New paths must be mapped and explored. (Chaotic)',
        'Self-reliance. Everyone must be capable of carrying their own weight. (Lawful)',
      ],
    },
    bonds: {
      pt: [
        'Perdi um grupo de viajantes sob meus cuidados no passado, e não falharei de novo.',
        'Minha bússola ou mapa antigo é a lembrança do mentor que me treinou.',
        'Estou guiando o grupo para cumprir uma promessa sagrada.',
        'Faria qualquer coisa para proteger o local sagrado escondido na floresta.',
      ],
      en: [
        'I lost a group of travelers in my care in the past, and will not fail again.',
        'My old compass or map is a souvenir from the mentor who trained me.',
        'I am guiding this group to fulfill a sacred promise.',
        'I would do anything to protect the sacred place hidden in the forest.',
      ],
    },
    flaws: {
      pt: [
        'Fico extremamente impaciente com viajantes lentos ou reclamões.',
        'Prefiro confiar no meu instinto a aceitar conselhos de mapas oficiais.',
        'Tenho dificuldades em me manter parado em um único lugar por muito tempo.',
        'Escondo caminhos ou segredos importantes por ciúmes das minhas rotas.',
      ],
      en: [
        'I get extremely impatient with slow or complaining travelers.',
        'I prefer trusting my gut over accepting advice from official maps.',
        'I have trouble staying in one place for too long.',
        'I hide important paths or secrets out of jealousy over my routes.',
      ],
    },
  },
  hermit: {
    name: { pt: 'Eremita', en: 'Hermit' },
    traits: {
      pt: [
        'Sou muito quieto e prefiro falar apenas quando é estritamente necessário.',
        'Fico desconfortável em ambientes fechados com muitas pessoas.',
        'Falo com animais, plantas ou comigo mesmo com frequência.',
        'Uso metáforas complexas e frases enigmáticas para responder perguntas.',
        'Sou extremamente simples em meus hábitos e desapegado de luxos.',
      ],
      en: [
        'I am very quiet and prefer to speak only when strictly necessary.',
        'I get uncomfortable in closed spaces with too many people.',
        'I speak to animals, plants, or myself frequently.',
        'I use complex metaphors and cryptic phrases to answer questions.',
        'I am extremely simple in my habits and detached from luxury.',
      ],
    },
    ideals: {
      pt: [
        'Busca. Devo continuar minha jornada espiritual em busca de iluminação. (Qualquer)',
        'Isolamento. O barulho do mundo corrompe a mente e o espírito. (Neutro)',
        'Compartilhar. O conhecimento e a paz que encontrei devem ser ensinados. (Bom)',
        'Verdade. Mitos e aparências mundanas não me enganam. (Leal)',
      ],
      en: [
        'Inquiry. I must continue my spiritual journey in search of enlightenment. (Any)',
        'Isolation. The noise of the world corrupts the mind and spirit. (Neutral)',
        'Share. The knowledge and peace I found must be taught to others. (Good)',
        'Truth. Myths and worldly appearances do not fool me. (Lawful)',
      ],
    },
    bonds: {
      pt: [
        'Guardo um segredo ou revelação mística que pode mudar o rumo do mundo.',
        'Devo minha paz mental ao eremitério ou monastério escondido nas montanhas.',
        'Voltei ao mundo civilizado apenas para salvar a pessoa que me resgatou.',
        'Busco proteger um local de silêncio absoluto no meio das montanhas.',
      ],
      en: [
        'I harbor a secret or mystical revelation that could change the world.',
        'I owe my peace of mind to the monastery hidden in the mountains.',
        'I returned to civilization only to save the person who rescued me.',
        'I seek to protect a place of absolute silence in the mountains.',
      ],
    },
    flaws: {
      pt: [
        'Sou extremamente dogmático e acho que apenas meu caminho espiritual é correto.',
        'Tenho dificuldades em entender interações sociais básicas e etiqueta.',
        'Minha obsessão por respostas divinas me afasta de dilemas práticos reais.',
        'Fujo do conflito físico ao extremo, mesmo quando a luta é necessária.',
      ],
      en: [
        'I am highly dogmatic and think only my spiritual path is correct.',
        'I have trouble understanding basic social interactions and etiquette.',
        'My obsession with divine answers pulls me away from practical dilemmas.',
        'I avoid physical conflict to an extreme, even when fighting is necessary.',
      ],
    },
  },
  merchant: {
    name: { pt: 'Mercador', en: 'Merchant' },
    traits: {
      pt: [
        'Tudo no mundo tem um preço, e eu sempre tento negociar descontos.',
        'Sou extremamente sociável e adoro fazer conexões e parcerias.',
        'Mantenho um registro preciso de todas as minhas despesas e lucros.',
        'Prefiro resolver disputas com contratos e moedas a espadas e sangue.',
        'Adoro ostentar riquezas sutis, como anéis e tecidos finos.',
      ],
      en: [
        'Everything in the world has a price, and I always negotiate discounts.',
        'I am extremely social and love making connections and partnerships.',
        'I keep an accurate ledger of all my expenses and profits.',
        'I prefer resolving disputes with contracts and coins over swords.',
        'I love flaunting subtle wealth, like rings and fine fabrics.',
      ],
    },
    ideals: {
      pt: [
        'Troca. O comércio justo traz prosperidade e une os povos. (Leal)',
        'Riqueza. Dinheiro é o verdadeiro medidor do sucesso e do poder. (Mau)',
        'Oportunidade. Mercados novos trazem novas chances de crescimento. (Caótico)',
        'Generosidade. Uso meus lucros para financiar projetos beneficentes. (Bom)',
      ],
      en: [
        'Exchange. Fair trade brings prosperity and unites peoples. (Lawful)',
        'Wealth. Money is the true measure of success and power. (Evil)',
        'Opportunity. New markets bring new chances for growth. (Chaotic)',
        'Generosity. I use my profits to fund charitable projects. (Good)',
      ],
    },
    bonds: {
      pt: [
        'Meu livro de registros ou minha primeira moeda de ouro é minha maior relíquia.',
        'Luto para pagar a dívida que contraí com um poderoso consórcio comercial.',
        'Quero criar a maior rota de comércio que o mundo já viu.',
        'Faria qualquer coisa pelos sócios que me ajudaram a erguer meu negócio.',
      ],
      en: [
        'My ledger or my first gold coin is my greatest relic.',
        'I fight to pay off the debt I owe to a powerful trade consortium.',
        'I want to build the greatest trade route the world has ever seen.',
        'I would do anything for the partners who helped me build my business.',
      ],
    },
    flaws: {
      pt: [
        'Não consigo resistir a um negócio lucrativo, mesmo que seja perigoso ou ilegal.',
        'Acho que pessoas sem dinheiro ou posses não merecem atenção.',
        'Julgo a lealdade dos outros pelo preço que cobram para trair.',
        'Fico extremamente avarento em decisões que envolvem gastos em grupo.',
      ],
      en: [
        'I cannot resist a profitable deal, even if dangerous or illegal.',
        'I think people without money or possessions do not deserve attention.',
        "I judge others' loyalty by the price they charge to betray.",
        'I get extremely stingy in decisions involving group expenses.',
      ],
    },
  },
  noble: {
    name: { pt: 'Nobre', en: 'Noble' },
    traits: {
      pt: [
        'Falo com tom aristocrático e espero ser tratado com o devido respeito.',
        'Aparência e boas maneiras são indispensáveis em qualquer situação.',
        'Não estou acostumado a fazer trabalhos físicos ou sujeira.',
        'Gosto de citar minha linhagem e as conquistas dos meus ancestrais.',
        'Sou muito confiante e assumo a liderança naturalmente.',
      ],
      en: [
        'I speak with an aristocratic tone and expect to be treated with respect.',
        'Appearance and good manners are indispensable in any situation.',
        'I am not used to doing physical work or getting dirty.',
        'I love quoting my lineage and the achievements of my ancestors.',
        'I am highly confident and assume leadership naturally.',
      ],
    },
    ideals: {
      pt: [
        'Nobreza. Minha posição me dá o dever de proteger as classes mais baixas. (Bom)',
        'Respeito. As regras e a hierarquia social devem ser preservadas. (Leal)',
        'Poder. Minha linhagem me dá o direito natural de governar. (Mau)',
        'Independência. Meu título e minhas posses são minhas algemas; busco liberdade. (Caótico)',
      ],
      en: [
        'Responsibility. My position gives me the duty to protect the lower classes. (Good)',
        'Respect. Rules and social hierarchy must be preserved. (Lawful)',
        'Power. My lineage gives me the natural right to rule. (Evil)',
        'Independence. My title and lands are my shackles; I seek freedom. (Chaotic)',
      ],
    },
    bonds: {
      pt: [
        'Minha família perdeu suas terras e título, e luto para restaurar nossa honra.',
        'O anel ou brasão da minha família é meu tesouro mais importante.',
        'Tenho um dever sagrado de suceder meu pai ou mãe como chefe da casa.',
        'Faria qualquer coisa para proteger o pequeno feudo onde cresci.',
      ],
      en: [
        'My family lost its lands and title, and I fight to restore our honor.',
        'My family ring or crest is my most important treasure.',
        'I have a sacred duty to succeed my parent as head of the house.',
        'I would do anything to protect the small fief where I grew up.',
      ],
    },
    flaws: {
      pt: [
        'Subestimo as pessoas de classes sociais inferiores e as considero rudes.',
        'Não aceito receber ordens de pessoas que não possuem sangue nobre.',
        'Tenho dificuldades em aceitar que posso estar errado ou falhar.',
        'Minha vaidade extrema me faz gastar fortunas com roupas e luxos desnecessários.',
      ],
      en: [
        'I underestimate lower-class people and consider them crude.',
        'I do not accept orders from people who lack noble blood.',
        'I have trouble accepting that I can be wrong or fail.',
        'My extreme vanity makes me spend fortunes on unnecessary luxury.',
      ],
    },
  },
  sailor: {
    name: { pt: 'Marinheiro', en: 'Sailor' },
    traits: {
      pt: [
        'Falo alto e uso gírias náuticas com frequência.',
        'Estou sempre cantarolando canções de marinheiro e bebendo rum.',
        'Fico desconfortável longe da água e de navios por muito tempo.',
        'Sou extremamente pragmático e acostumado a agir sob pressão.',
        'Tenho cicatrizes e tatuagens náuticas das quais me orgulho muito.',
      ],
      en: [
        'I speak loudly and use nautical slang frequently.',
        'I am always humming sea shanties and drinking rum.',
        'I get uncomfortable away from the water and ships for too long.',
        'I am extremely pragmatic and used to acting under pressure.',
        'I have scars and nautical tattoos that I am very proud of.',
      ],
    },
    ideals: {
      pt: [
        'Liberdade. O oceano é livre e ninguém deve ser dono das águas. (Caótico)',
        'Dever. Em alto mar, cada tripulante deve fazer sua parte sem reclamar. (Leal)',
        'Respeito. O mar é um deus vivo e implacável; devemos respeitar seu poder. (Neutro)',
        'Pilhagem. A riqueza flutua nas águas e pertence a quem for forte para pegar. (Mau)',
      ],
      en: [
        'Freedom. The ocean is free and no one should own the waters. (Chaotic)',
        'Duty. At sea, every crew member must do their part without complaint. (Lawful)',
        'Respect. The sea is a living, unforgiving god; we must respect its power. (Neutral)',
        'Plunder. Wealth floats on the waters and belongs to the strong. (Evil)',
      ],
    },
    bonds: {
      pt: [
        'Minha antiga tripulação foi perdida em uma tempestade misteriosa.',
        'O navio onde servi é meu verdadeiro lar e luto para voltar a ele.',
        'Tenho uma lembrança ou relíquia de um porto exótico de onde parti.',
        'Devo minha vida ao capitão que me resgatou de um naufrágio.',
      ],
      en: [
        'My former crew was lost in a mysterious storm.',
        'The ship I served on is my true home and I fight to return to it.',
        'I keep a souvenir or relic from an exotic port I visited.',
        'I owe my life to the captain who rescued me from a shipwreck.',
      ],
    },
    flaws: {
      pt: [
        'Fico extremamente irritado se minhas decisões náuticas forem questionadas.',
        'Tenho dificuldades em seguir regras civis em terra firme.',
        'Meu vício em bebida e tavernas de porto consome todas as minhas economias.',
        'Subestimo os perigos em terra firme por achar que nada supera o mar.',
      ],
      en: [
        'I get extremely annoyed if my nautical decisions are questioned.',
        'I have trouble following civil rules on dry land.',
        'My vice for drinking and port taverns consumes all my savings.',
        'I underestimate dangers on land, thinking nothing beats the sea.',
      ],
    },
  },
  scribe: {
    name: { pt: 'Escriba', en: 'Scribe' },
    traits: {
      pt: [
        'Sempre levo tinta e pergaminhos comigo e anoto tudo o que acontece.',
        'Falo de forma muito formal e polida, corrigindo a gramática alheia.',
        'Prefiro ler relatórios e crônicas antigos a ouvir conversas casuais.',
        'Estou sempre observando e documentando a história ao meu redor.',
        'Sou extremamente minucioso e atento aos menores detalhes textuais.',
      ],
      en: [
        'I always carry ink and parchment and write down everything that happens.',
        "I speak in a very formal and polite way, correcting others' grammar.",
        'I prefer reading old reports and chronicles to casual conversation.',
        'I am always observing and documenting the history around me.',
        'I am extremely meticulous and attentive to the smallest textual details.',
      ],
    },
    ideals: {
      pt: [
        'Registro. A história e a verdade devem ser documentadas para a posteridade. (Leal)',
        'Verdade. Fatos e registros escritos não mentem; as pessoas sim. (Neutro)',
        'Compartilhar. O conhecimento e a escrita devem ser acessíveis a todos. (Bom)',
        'Poder. Quem controla os registros históricos controla o futuro. (Mau)',
      ],
      en: [
        'Record. History and truth must be documented for posterity. (Lawful)',
        'Truth. Facts and written records do not lie; people do. (Neutral)',
        'Share. Knowledge and writing must be accessible to everyone. (Good)',
        'Power. He who controls the historical records controls the future. (Evil)',
      ],
    },
    bonds: {
      pt: [
        'Estou escrevendo a crônica definitiva sobre a nossa jornada.',
        'Minha pena de escrita ou tinteiro antigo é minha maior lembrança do meu mestre.',
        'Devo proteger os arquivos da biblioteca real onde fui treinado.',
        'Busco decifrar um tratado de paz ou contrato antigo que foi quebrado.',
      ],
      en: [
        'I am writing the definitive chronicle of our journey.',
        'My writing quill or old inkwell is my greatest memory of my master.',
        'I must protect the archives of the royal library where I was trained.',
        'I seek to decipher an ancient treaty or contract that was broken.',
      ],
    },
    flaws: {
      pt: [
        'Acredito mais no que está escrito em um papel do que nas minhas próprias observações.',
        'Não consigo guardar segredos se achar que a história merece ser contada.',
        'Fico hesitante em agir se não tiver registros históricos sobre a situação.',
        'Sou extremamente burocrático e exijo contratos escritos para qualquer acordo.',
      ],
      en: [
        'I believe what is written on paper more than my own observations.',
        'I cannot keep secrets if I think the story deserves to be told.',
        'I hesitate to act if I lack historical records on the situation.',
        'I am highly bureaucratic and demand written contracts for any deal.',
      ],
    },
  },
  soldier: {
    name: { pt: 'Soldado', en: 'Soldier' },
    traits: {
      pt: [
        'Eu uso termos militares e sempre busco a liderança ou ordem tática.',
        'Sou extremamente disciplinado e cuido das minhas armas com zelo sagrado.',
        'Eu tenho pesadelos com as batalhas do meu passado.',
        'Eu perdi muitos amigos e sou relutante em fazer conexões profundas.',
        'Eu respeito a autoridade e espero que os outros respeitem a minha.',
      ],
      en: [
        'I use military jargon and always seek tactical order or leadership.',
        'I am extremely disciplined and care for my weapons with sacred zeal.',
        'I have nightmares of past battles.',
        "I've lost too many friends, making me hesitant to form deep connections.",
        'I respect authority and expect others to respect mine.',
      ],
    },
    ideals: {
      pt: [
        'Dever. É meu dever proteger os fracos e obedecer ordens. (Leal)',
        'Glória. Quero que meu nome seja lembrado em canções de vitória. (Qualquer)',
        'Nação. Minha pátria ou meu povo está acima de tudo. (Neutro)',
        'Destruição. A guerra é a única verdade, e os fortes vencem. (Mau)',
      ],
      en: [
        'Duty. It is my duty to protect the weak and obey orders. (Lawful)',
        'Glory. I want my name remembered in songs of victory. (Any)',
        'Nation. My nation or people come above all else. (Neutral)',
        'Destruction. War is the only truth, and the strong win. (Evil)',
      ],
    },
    bonds: {
      pt: [
        'Eu daria minha vida pelo meu comandante ou companheiros.',
        'Eu guardo uma medalha militar de um soldado que morreu em meus braços.',
        'Minha honra é meu bem mais precioso e nunca aceitarei ser covarde.',
        'Luto para proteger minha família que me aguarda em casa.',
      ],
      en: [
        'I would give my life for my commander or comrades.',
        'I keep a military medal of a soldier who died in my arms.',
        "My honor is my most precious possession and I won't be a coward.",
        'I fight to protect my family waiting for me back home.',
      ],
    },
    flaws: {
      pt: [
        'Eu obedeço ordens cegas mesmo quando meu instinto diz que é errado.',
        'Subestimo os oponentes que não possuem treinamento militar formal.',
        'Acredito que a violência é sempre a primeira e melhor solução.',
        'Tenho dificuldades em seguir ordens de pessoas fisicamente fracas.',
      ],
      en: [
        "I obey orders blindly even when my gut says it's wrong.",
        'I underestimate opponents who lack formal military training.',
        'I believe violence is always the first and best solution.',
        'I have trouble taking orders from physically weak people.',
      ],
    },
  },
  wayfarer: {
    name: { pt: 'Caminhante', en: 'Wayfarer' },
    traits: {
      pt: [
        'Estou sempre me movendo e me sinto desconfortável se ficar parado.',
        'Tenho uma facilidade incrível para passar despercebido nas multidões.',
        'Prefiro dormir sob as estrelas a camas macias de estalagens.',
        'Falo com sotaques diferentes que peguei em minhas andanças.',
        'Adoro colecionar pequenos mapas e lembranças dos lugares que visitei.',
      ],
      en: [
        'I am always moving and feel uncomfortable if I stay still.',
        'I have an incredible knack for blending into crowds.',
        'I prefer sleeping under the stars to soft inn beds.',
        'I speak with different accents I picked up in my travels.',
        'I love collecting small maps and souvenirs from places I visited.',
      ],
    },
    ideals: {
      pt: [
        'Liberdade. O mundo é amplo e cada um deve caminhar para onde quiser. (Caótico)',
        'Descoberta. Há sempre uma estrada nova ou segredo oculto à frente. (Neutro)',
        'Amizade. Companheiros de estrada são os únicos bens que realmente importam. (Bom)',
        'Sobrevivência. Na estrada da vida, apenas os espertos e ágeis chegam ao fim. (Mau)',
      ],
      en: [
        'Freedom. The world is wide and everyone should walk where they wish. (Chaotic)',
        'Discovery. There is always a new road or hidden secret ahead. (Neutral)',
        'Friendship. Companions on the road are the only true assets. (Good)',
        'Survival. On the road of life, only the smart and quick reach the end. (Evil)',
      ],
    },
    bonds: {
      pt: [
        'Estou em busca de um santuário ou local lendário que vi em um sonho.',
        'Minhas botas velhas ou cajado são meus companheiros mais leais.',
        'Deixei uma pessoa querida para trás em minha cidade natal e quero voltar.',
        'Faria qualquer coisa para proteger as estradas e rotas livres de bandidos.',
      ],
      en: [
        'I am searching for a sanctuary or legendary place I saw in a dream.',
        'My old boots or walking staff are my most loyal companions.',
        'I left a loved one behind in my hometown and want to return.',
        'I would do anything to protect the free roads from bandits.',
      ],
    },
    flaws: {
      pt: [
        'Tenho dificuldades em me comprometer com acordos ou contratos de longo prazo.',
        'Prefiro fugir de problemas a enfrentá-los diretamente em confrontos.',
        'Escondo minha verdadeira identidade por medo de perseguidores do passado.',
        'Tenho um preconceito sutil contra pessoas assentadas que nunca viajam.',
      ],
      en: [
        'I have trouble committing to long-term agreements or contracts.',
        'I prefer running from problems over facing them directly in conflicts.',
        'I hide my true identity for fear of past pursuers.',
        'I harbor a subtle prejudice against settled people who never travel.',
      ],
    },
  },
};
