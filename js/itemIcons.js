const normalizeItemName = (value) => {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s*\{E\}\s*/g, ' ')
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/\s*\[.*?\]\s*/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
};

const FALLBACK_ICON = '/icons/bau.webp';

const exactNames = {
  'espada longa flamejante': 'espada-longa-flamejante',
  'lamina do destino': 'lamina-destino',
  'espada de aco damasceno': 'espada-aco-damasceno',
  'calice da vida eterna': 'calice-vida-eterna',
  'pergaminho de bola de fogo': 'pergaminho-bola-fogo',
  'escudo sentinela': 'escudo-sentinela',
  'botas elficas': 'botas-elficas',
  'livro de preces': 'livro-preces',
  antidoto: 'antidoto',
  'pedra de amolar': 'pedra-amolar',
  'espada grande': 'espada-grande',
  'espada curta': 'espada-curta',
  'arco curto': 'arco-curto',
  'arco longo': 'arco-longo',
  'martelo leve': 'martelo-leve',
  'martelo de guerra': 'martelo-guerra',
  'machado de batalha': 'machado-batalha',
  machadinha: 'machadinha',
  'maca estrela': 'maca-estrela',
  maca: 'maca',
  mangual: 'mangual',
  rapieira: 'rapieira',
  cimitarra: 'cimitarra',
  alabarda: 'alabarda',
  tridente: 'tridente',
  glaive: 'glaive',
  chicote: 'chicote',
  'clava grande': 'clava-grande',
  dardo: 'dardo',
  foice: 'foice',
  funda: 'funda',
  'lanca ou azagaia': 'lanca-azagaia',
  lanca: 'lanca-azagaia',
  azagaia: 'lanca-azagaia',
  bordao: 'bordao',
  cajado: 'cajado',
  'foco arcano': 'foco-arcano',
  'foco druidico': 'foco-druidico',
  'simbolo sagrado': 'simbolo-sagrado',
  'pacote de explorador': 'pacote-explorador',
  'pacote de masmorra': 'pacote-masmorra',
  'pacote de artista': 'pacote-artista',
  'pacote de sacerdote': 'pacote-sacerdote',
  'pacote de estudioso': 'pacote-estudioso',
  flauta: 'flauta',
  lira: 'lira',
  tambor: 'tambor',
  trombeta: 'trombeta',
  violino: 'violino',
  'gaita de foles': 'gaita-foles',
  'alaude ou instrumento musical': 'alaude',
  'pocao de vida': 'pocao-vida',
  'pocao de cura': 'pocao-vida',
  pocao: 'pocao-vida',
  tocha: 'tocha',
  escudo: 'escudo',
  armadura: 'armadura',
  cota: 'armadura',
  couraca: 'armadura',
  grimorio: 'grimorio',
  pergaminho: 'pergaminho',
  'anel de protecao': 'anel-protecao',
  anel: 'anel-protecao',
  elmo: 'elmo',
  botas: 'botas',
  luva: 'luva',
  'tunica ou manto': 'tunica-manto',
  chave: 'chave',
  bau: 'bau',
  'ouro ou moedas': 'ouro-moedas',
  'joia ou gema': 'joia-gema',
  mapa: 'mapa',
  'pena ou tinteiro': 'pena-tinteiro',
  corda: 'corda',
  ferramenta: 'ferramenta',
  mochila: 'mochila',
  'baralho ou dado': 'baralho-dado',
  amuleto: 'amuleto',
  'veneno ou oleo': 'veneno-oleo',
  comida: 'comida',
  bebida: 'bebida',
  erva: 'erva',
};

const keywordIcons = [
  [
    [/espada/, /cimitarra/, /rapiere/, /rapieira/, /lamina/, /katana/],
    'espada-longa',
  ],
  [[/machado/, /alabarda/], 'machado-batalha'],
  [[/arco/, /besta/, /flecha/, /aljava/], 'arco-longo'],
  [[/daga/, /punhal/, /faca/], 'adaga'],
  [[/martelo/, /maca/, /mangual/], 'martelo-guerra'],
  [[/cajado/, /cetro/, /varinha/], 'cajado'],
  [[/escudo/], 'escudo'],
  [[/armadura/, /cota/, /couraca/, /placas/], 'armadura'],
  [[/tunica/, /manto/, /capa/, /veste/], 'tunica-manto'],
  [[/bota/, /sapato/, /sandalia/], 'botas'],
  [[/luva/, /manopla/], 'luva'],
  [[/elmo/, /capacete/, /tiara/, /coroa/], 'elmo'],
  [[/pocao/, /elixir/, /frasco/, /tonico/, /soro/], 'pocao-vida'],
  [[/veneno/, /acido/, /oleo/], 'veneno-oleo'],
  [[/comida/, /racao/, /pao/, /fruta/, /carne/], 'comida'],
  [[/vinho/, /cerveja/, /agua/, /bebida/], 'bebida'],
  [[/erva/, /flor/, /raiz/], 'erva'],
  [[/anel/], 'anel-protecao'],
  [[/amuleto/, /colar/, /medalhao/, /pingente/], 'amuleto'],
  [[/ouro/, /moeda/, /po/, /pepita/], 'ouro-moedas'],
  [[/joia/, /gema/, /diamante/, /rubi/, /esmeralda/], 'joia-gema'],
  [[/chave/], 'chave'],
  [[/bau/, /caixa/], 'bau'],
  [[/pergaminho/, /papiro/], 'pergaminho'],
  [[/livro/, /grimorio/, /tomo/, /diario/], 'grimorio'],
  [[/mapa/, /carta/], 'mapa'],
  [[/pena/, /tinteiro/], 'pena-tinteiro'],
  [[/tocha/, /lanterna/, /vela/], 'tocha'],
  [[/corda/, /algemas/], 'corda'],
  [[/ferramenta/, /kit/, /gazua/], 'ferramenta'],
  [
    [
      /instrumento/,
      /lira/,
      /flauta/,
      /tambor/,
      /trombeta/,
      /violino/,
      /gaita/,
      /alaude/,
    ],
    'alaude',
  ],
  [[/mochila/, /bolsa/, /saco/], 'mochila'],
  [[/baralho/, /dado/, /jogo/], 'baralho-dado'],
];

export function getItemImage(itemName) {
  const itemIcon =
    itemName && typeof itemName === 'object' ? itemName.iconUrl : null;
  const legacyIcon =
    itemName && typeof itemName === 'object' ? itemName.icon : null;
  const iconUrl = itemIcon || legacyIcon;
  if (
    typeof iconUrl === 'string' &&
    (iconUrl.startsWith('https://') || iconUrl.startsWith('/icons/'))
  ) {
    return iconUrl;
  }
  const itemNameValue =
    itemName && typeof itemName === 'object' ? itemName.name : itemName;
  const normalized = normalizeItemName(itemNameValue);
  if (!normalized) return FALLBACK_ICON;
  if (exactNames[normalized]) return `/icons/${exactNames[normalized]}.webp`;

  for (const [patterns, iconId] of keywordIcons) {
    if (patterns.some((pattern) => pattern.test(normalized))) {
      return `/icons/${iconId}.webp`;
    }
  }
  return FALLBACK_ICON;
}
