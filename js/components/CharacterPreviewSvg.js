import React from 'react';
import { DOLLS, GEARS, DOLL_SKIN_ID, withSkin } from './CharacterDolls.js';

const tone = (id, label, color, subtype) => ({
  id,
  label: subtype ? `${subtype}: ${label}` : label,
  color,
  ...(subtype ? { subtype } : {}),
});

const makeTones = (prefix, entries, subtype) =>
  entries.map(([label, color], index) =>
    tone(`${prefix}-${index}`, label, color, subtype)
  );

export const RACE_SKIN_TONES = {
  human: [
    ...makeTones('human', [
      ['Pele clara', '#F5D7B0'],
      ['Morena clara', '#E8B98A'],
      ['Morena', '#C68E5E'],
      ['Morena escura', '#8D5524'],
      ['Escura', '#5C3A21'],
      ['Bem escura', '#3B2214'],
    ]),
    ...makeTones('changeling', [
      ['Cinza-pálido', '#C9C9C9'],
      ['Branco-acinzentado', '#D9D9D9'],
    ]),
    ...makeTones('genasi-air', [['Azul-céu', '#A8D8EA'], ['Alabastro', '#E8E8E8']], 'Ar'),
    ...makeTones('genasi-earth', [['Marrom-pedra', '#6B4F3A'], ['Cinza-pedra', '#8C8C8C'], ['Obsidiana', '#3D3D3D']], 'Terra'),
    ...makeTones('genasi-fire', [['Carvão', '#2B2B2B'], ['Vermelho-brasa', '#C0392B'], ['Laranja-brasa', '#E67E22']], 'Fogo'),
    ...makeTones('genasi-water', [['Azul-mar', '#2E86AB'], ['Verde-água', '#1E8449']], 'Água'),
    ...makeTones('flamekin', [['Branco', '#FFFFFF'], ['Amarelo-chama', '#FFD23F'], ['Laranja-chama', '#FF7A1A'], ['Vermelho-chama', '#E6391F']]),
    // Rimekin tones are inferred from frost imagery; no official source has been confirmed.
    ...makeTones('rimekin', [['Branco-neve', '#FFFFFF'], ['Azul-gelo claro', '#D6EAF8'], ['Azul-gelo', '#AED6F1'], ['Azul-profundo', '#7FB3D5']]),
    ...makeTones('simic', [['Base', '#E8B98A'], ['Verde-crustáceo', '#1E8449'], ['Azul-carapaça', '#2E86AB']]),
  ],
  elf: [
    ...makeTones('elf', [['Pele clara', '#F5D7B0'], ['Cobreado', '#C68E5E'], ['Drow Obsidiana', '#1A1A2E'], ['Cinza-azulado', '#2C3E50']]),
    ...makeTones('sea-elf', [['Azul-esverdeado', '#2E86AB'], ['Verde-azulado', '#48C9B0']]),
    ...makeTones('eladrin-spring', [['Primavera', '#7FB069']], 'Primavera'),
    ...makeTones('eladrin-summer', [['Verão', '#F4D03F']], 'Verão'),
    ...makeTones('eladrin-autumn', [['Outono', '#C0392B']], 'Outono'),
    ...makeTones('eladrin-winter', [['Inverno', '#D6EAF8']], 'Inverno'),
    ...makeTones('shadar-kai', [['Cinza', '#B8B8B8'], ['Pálida', '#D9D9D9']]),
    ...makeTones('astral-elf', [['Estelar', '#F8F9FA'], ['Lilás', '#E8DAEF']]),
  ],
  dwarf: makeTones('dwarf', [['Clara', '#E8B98A'], ['Morena', '#C68E5E'], ['Escura', '#8D5524'], ['Avermelhada', '#A0522D']])
    .concat(makeTones('duergar', [['Cinza-claro', '#808080'], ['Cinza-escuro', '#696969']])),
  small: [
    ...makeTones('gnome', [['Clara', '#F0C8A0'], ['Morena clara', '#E8B98A'], ['Morena', '#C68E5E']]),
    ...makeTones('deep-gnome', [['Terrosa', '#8D7B68'], ['Escura', '#6E6259']]),
    ...makeTones('halfling', [['Morena clara', '#E8B98A'], ['Morena', '#C68E5E'], ['Bronzeada', '#D2A679']]),
    ...makeTones('goblin', [['Verde-musgo', '#8FAE5C'], ['Amarelo-terroso', '#D98E2B'], ['Verde-oliva', '#6B8E23']]),
    ...makeTones('dankwood', [['Verde-floresta', '#556B2F']]),
    ...makeTones('boggart', [['Verde-pálido', '#7A8B6F'], ['Verde-musgo', '#5B7A4A']]),
    ...makeTones('faerie', [['Pêssego', '#F5CBA7'], ['Amarelo-pastel', '#F9E79F'], ['Azul-pastel', '#AED6F1'], ['Rosa-pastel', '#F5B7B1'], ['Lilás-pastel', '#D2B4DE']]),
    ...makeTones('grung-warrior', [['Guerreiro', '#2ECC40']], 'Guerreiro'),
    ...makeTones('grung-artisan', [['Artesão', '#0074D9']], 'Artesão'),
    ...makeTones('grung-supervisor', [['Supervisor', '#7D3C98']], 'Supervisor'),
    ...makeTones('grung-scholar', [['Erudito', '#FF4136']], 'Erudito'),
    ...makeTones('grung-elite', [['Elite', '#FF851B']], 'Elite'),
    ...makeTones('grung-monarch', [['Monarca', '#FFDC00']], 'Monarca'),
    ...makeTones('harengon', [['Castanho', '#8B6F47'], ['Branco', '#F5F5F5'], ['Preto', '#2B2B2B'], ['Cinza', '#808080'], ['Avermelhado', '#A0522D']]),
    ...makeTones('verdan', [['Verde', '#2ECC71'], ['Verde-claro', '#A9DFBF'], ['Verde-escuro', '#1E8449'], ['Pálido', '#F8F9FA'], ['Preto', '#1A1A1A']]),
  ],
  orc: [
    ...makeTones('orc', [['Verde', '#4A7C3A'], ['Verde-musgo', '#556B2F'], ['Cinza', '#808080']]),
    ...makeTones('half-orc', [['Verde-oliva', '#6B8E23'], ['Cinza', '#808080']]),
    ...makeTones('hobgoblin', [['Avermelhado', '#C65D21'], ['Castanho-avermelhado', '#8B4513']]),
    ...makeTones('bugbear', [['Castanho', '#8B7355'], ['Castanho-claro', '#A0825A']]),
    ...makeTones('gnoll', [['Ocre', '#8B6914'], ['Areia', '#C2B280']]),
    ...makeTones('grimlock', [['Cinza', '#808080'], ['Cinza-escuro', '#696969']]),
  ],
  tall: [
    ...makeTones('firbolg', [['Rosa-terroso', '#C98A7A'], ['Terracota', '#B5654A']]),
    ...makeTones('giff', [['Cinza', '#808080'], ['Cinza-escuro', '#696969']]),
    ...makeTones('gith', [['Amarelo', '#E8D44D'], ['Verde-amarelado', '#B8C25E'], ['Castanho', '#8B7355']]),
    ...makeTones('goliath', [['Cinza', '#808080'], ['Azul-ardósia', '#5D6D7E'], ['Azul-profundo', '#2C3E50']]),
    ...makeTones('loxodon', [['Cinza', '#808080'], ['Cinza-claro', '#A9A9A9']]),
    ...makeTones('minotaur', [['Castanho', '#6B4226'], ['Preto', '#2B2B2B'], ['Areia', '#D2B48C']]),
    ...makeTones('vedalken', [['Azul', '#2E5AAC'], ['Azul-claro', '#3D7EA6'], ['Azul-profundo', '#1F3A5F']]),
  ],
  dragonkin: [
    ...makeTones('dragonkin', [['Castanho-avermelhado', '#8B4513'], ['Terracota', '#A0522D']]),
    ...makeTones('dragon-chromatic', [['Preto', '#1A1A1A'], ['Azul', '#1F4E79'], ['Verde', '#1E8449'], ['Vermelho', '#922B21'], ['Branco', '#F8F9FA']], 'Cromático'),
    ...makeTones('dragon-metallic', [['Latão', '#B7950B'], ['Bronze', '#6E5108'], ['Cobre', '#B87333'], ['Ouro', '#D4AF37'], ['Prata', '#C0C0C0']], 'Metálico'),
    ...makeTones('dragon-gem', [['Ametista', '#7D3C98'], ['Cristal', '#F8F9FA'], ['Esmeralda', '#1E8449'], ['Safira', '#1F4E79'], ['Topázio', '#D4A017']], 'Gema'),
  ],
  infernal: [
    ...makeTones('tiefling', [['Vermelho-escuro', '#922B21'], ['Vermelho', '#C0392B'], ['Violeta', '#7D3C98'], ['Azul-profundo', '#1F4E79'], ['Preto', '#1A1A1A']]),
    ...makeTones('dhampir', [['Pálida', '#E8DCC8'], ['Cinza-pálido', '#D5C6B2'], ['Cinza-quente', '#C9B8A3']]),
    ...makeTones('hexblood-sea', [['Mar', '#5DA88A']], 'Mar'),
    ...makeTones('hexblood-green', [['Verde', '#4A7C3A']], 'Verde'),
    ...makeTones('hexblood-annis', [['Annis', '#1F2A44']], 'Annis'),
  ],
  celestial: makeTones('aasimar', [['Morena clara', '#E8B98A'], ['Morena', '#C68E5E'], ['Dourada', '#F4D03F'], ['Prateada', '#C0C0C0'], ['Luminosa', '#F8F9FA']]),
  avian: [
    ...makeTones('aarakocra', [['Vermelho', '#C0392B'], ['Laranja', '#E67E22'], ['Amarelo', '#F4D03F'], ['Ocre', '#8B6914'], ['Cinza', '#808080']]),
    ...makeTones('hadozee', [['Castanho', '#6B4226'], ['Cinza', '#808080']]),
    ...makeTones('kenku', [['Castanho', '#6B4226'], ['Azul-profundo', '#1F4E79'], ['Preto', '#1A1A1A']]),
    ...makeTones('owlin', [['Ocre', '#8B6914'], ['Branco', '#F5F5F5'], ['Cinza', '#808080']]),
  ],
  aquatic: [
    ...makeTones('bullywug', [['Verde', '#4A7C3A'], ['Castanho', '#6B4226']]),
    ...makeTones('kuo-toa', [['Verde-acinzentado', '#7A8B8B'], ['Cinza-claro', '#A9A9A9'], ['Azul-ardósia', '#5D6D7E']]),
    ...makeTones('locathah', [['Azul-acinzentado', '#5D7A8C'], ['Azul-mar', '#2E86AB']]),
    ...makeTones('merfolk', [['Azul-mar', '#2E86AB'], ['Verde-mar', '#48C9B0'], ['Verde', '#1E8449']]),
    ...makeTones('triton', [['Azul-profundo', '#1F618D'], ['Azul-mar', '#2E86AB'], ['Verde-mar', '#48C9B0']]),
  ],
  reptilian: [
    ...makeTones('kobold', [['Terracota', '#A0522D'], ['Castanho-avermelhado', '#8B4513'], ['Verde-oliva', '#6B8E23']]),
    ...makeTones('lizardfolk', [['Verde', '#4A7C3A'], ['Castanho', '#6B4226'], ['Verde-musgo', '#556B2F']]),
    ...makeTones('thri-kreen', [['Areia', '#C2B280'], ['Verde-oliva', '#6B8E23'], ['Ocre', '#8B6914']]),
    ...makeTones('tortle', [['Verde', '#4A7C3A'], ['Ocre', '#8B6914']]),
    ...makeTones('troglodyte', [['Terroso', '#8D7B68'], ['Cinza-claro', '#A9A9A9'], ['Terracota', '#B5654A']]),
    ...makeTones('yuan-ti', [['Verde', '#1E8449'], ['Ocre', '#8B6914'], ['Dourado', '#D4A017']]),
    ...makeTones('yuan-ti-pureblood', [['Base', '#E8B98A'], ['Manchas', '#1E8449']]),
  ],
  beastfolk: [
    ...makeTones('leonin', [['Areia', '#D2A679'], ['Dourado', '#C9A227'], ['Ocre', '#8B6914']]),
    ...makeTones('satyr', [['Cobreado', '#C68E5E'], ['Castanho', '#6B4226']]),
    ...makeTones('shifter', [['Base', '#E8B98A'], ['Fera castanha', '#6B4226'], ['Fera cinza', '#808080'], ['Fera arenosa', '#D2A679'], ['Fera negra', '#2B2B2B']]),
    ...makeTones('tabaxi', [['Laranja', '#E67E22'], ['Ocre', '#8B6914'], ['Preto', '#1A1A1A'], ['Branco', '#F5F5F5']]),
  ],
  centaur: [
    ...makeTones('centaur-base', [['Base clara', '#E8B98A'], ['Base cobreada', '#C68E5E']]),
    ...makeTones('centaur-coat', [['Pelagem castanha', '#6B4226'], ['Pelagem avermelhada', '#A0522D'], ['Pelagem negra', '#1A1A1A'], ['Pelagem branca', '#F5F5F5'], ['Pelagem dourada', '#D4A017']]),
  ],
  construct: [
    ...makeTones('warforged', [['Aço', '#7A7A7A'], ['Bronze-escuro', '#5D4037'], ['Latão-escuro', '#6E5108'], ['Obsidiana', '#3D3D3D']]),
    ...makeTones('autognome', [['Prata', '#C0C0C0'], ['Cobre', '#B87333'], ['Ocre', '#8B6914'], ['Aço', '#808080']]),
  ],
  undead: [
    ...makeTones('reborn', [['Cinza', '#B8B8B8'], ['Pálida', '#D5C6B2']]),
    ...makeTones('zombie', [['Verde-pálido', '#7A8B6F'], ['Verde-oliva', '#6B8E23'], ['Cinza', '#808080']]),
    ...makeTones('skeleton', [['Osso claro', '#F5F0DC'], ['Osso médio', '#E8DCC8'], ['Osso antigo', '#D2C49A']]),
  ],
  ooze: makeTones('plasmoid', [['Cinza', '#A9A9A9'], ['Azul-pastel', '#AED6F1'], ['Verde-pastel', '#A9DFBF'], ['Rosa-pastel', '#F5B7B1'], ['Amarelo-pastel', '#F9E79F']]),
};

const UNIVERSAL_SKIN_TONES = [
  ...new Map(
    Object.values(RACE_SKIN_TONES)
      .flat()
      .map((entry) => [entry.color, entry])
  ).values(),
];

export const CHARACTER_SKIN_TONES = RACE_SKIN_TONES.human;

export function getRaceSkinTones(raceId) {
  if (raceId === 'skeleton') {
    return RACE_SKIN_TONES.undead.filter((entry) =>
      entry.id.startsWith('skeleton-')
    );
  }
  if (raceId === 'changeling' || raceId === 'plasmoid') return UNIVERSAL_SKIN_TONES;
  const moldKey = RACE_MOLD_GROUPS[raceId] ? raceId : RACE_MOLD_BY_ID[raceId] || 'human';
  const dragonbornSubtype = {
    'dragonborn--chromatic-': 'dragon-chromatic-',
    'dragonborn--metallic-': 'dragon-metallic-',
    'dragonborn--gem-': 'dragon-gem-',
  }[raceId];
  if (dragonbornSubtype) {
    return RACE_SKIN_TONES.dragonkin.filter((entry) =>
      entry.id.startsWith(dragonbornSubtype)
    );
  }
  const raceTones = RACE_SKIN_TONES[moldKey].filter(
    (entry) =>
      entry.id.startsWith(`${raceId}-`) ||
      (raceId === 'simic-hybrid' && entry.id.startsWith('simic-')) ||
      (raceId === 'dragonborn' &&
        entry.id.startsWith('dragon-')) ||
      (raceId === 'yuan-ti' &&
        entry.id.startsWith('yuan-ti-') &&
        !entry.id.startsWith('yuan-ti-pureblood-'))
  );
  return raceTones.length ? raceTones : RACE_SKIN_TONES[moldKey];
}

export const RACE_MOLD_GROUPS = {
  human: [
    'human',
    'changeling',
    'custom-lineage',
    'kalashtar',
    'khoravar',
    'kithkin',
    'lorwyn-changeling',
    'flamekin',
    'genasi',
    'rimekin',
    'simic-hybrid',
  ],
  elf: ['astral-elf', 'eladrin', 'elf', 'half-elf', 'sea-elf', 'shadar-kai'],
  dwarf: ['dwarf', 'duergar'],
  small: [
    'boggart',
    'deep-gnome',
    'faerie',
    'fairy',
    'gnome',
    'gnome--deep-',
    'goblin',
    'goblin--dankwood-',
    'grung',
    'halfling',
    'harengon',
    'kender',
    'verdan',
  ],
  orc: ['bugbear', 'gnoll', 'grimlock', 'half-orc', 'hobgoblin', 'orc'],
  tall: [
    'firbolg',
    'giff',
    'gith',
    'githyanki',
    'githzerai',
    'goliath',
    'loxodon',
    'minotaur',
    'vedalken',
  ],
  dragonkin: [
    'dragonborn',
    'dragonborn--chromatic-',
    'dragonborn--gem-',
    'dragonborn--metallic-',
  ],
  infernal: ['dhampir', 'hexblood', 'tiefling'],
  celestial: ['aasimar'],
  avian: ['aarakocra', 'hadozee', 'kenku', 'owlin'],
  aquatic: ['bullywug', 'kuo-toa', 'locathah', 'merfolk', 'triton'],
  reptilian: [
    'kobold',
    'lizardfolk',
    'thri-kreen',
    'tortle',
    'troglodyte',
    'yuan-ti',
    'yuan-ti-pureblood',
  ],
  beastfolk: ['leonin', 'satyr', 'shifter', 'tabaxi'],
  centaur: ['centaur'],
  construct: ['autognome', 'warforged'],
  undead: ['reborn', 'skeleton', 'zombie'],
  ooze: ['plasmoid'],
};

export const RACE_MOLD_BY_ID = Object.freeze(
  Object.fromEntries(
    Object.entries(RACE_MOLD_GROUPS).flatMap(([mold, ids]) =>
      ids.map((id) => [id, mold])
    )
  )
);

const BODY_MOLDS = {
  human: { scaleX: 1, scaleY: 1, feature: 'human' },
  elf: { scaleX: 0.9, scaleY: 1.05, feature: 'pointed-ears' },
  dwarf: { scaleX: 1.1, scaleY: 0.88, feature: 'dwarf' },
  small: { scaleX: 0.84, scaleY: 0.83, feature: 'small' },
  orc: { scaleX: 1.13, scaleY: 1.02, feature: 'tusks' },
  tall: { scaleX: 1.08, scaleY: 1.1, feature: 'tall' },
  dragonkin: { scaleX: 1.06, scaleY: 1.02, feature: 'dragon' },
  infernal: { scaleX: 1, scaleY: 1, feature: 'horns-tail' },
  celestial: { scaleX: 1, scaleY: 1.02, feature: 'wings' },
  avian: { scaleX: 0.98, scaleY: 1.02, feature: 'avian' },
  aquatic: { scaleX: 1, scaleY: 1, feature: 'fins' },
  reptilian: { scaleX: 1.02, scaleY: 1, feature: 'reptile' },
  beastfolk: { scaleX: 1.02, scaleY: 1, feature: 'beast' },
  centaur: { scaleX: 1.06, scaleY: 1.04, feature: 'centaur' },
  construct: { scaleX: 1.02, scaleY: 1, feature: 'construct' },
  undead: { scaleX: 0.98, scaleY: 1, feature: 'undead' },
  skeleton: { scaleX: 0.98, scaleY: 1, feature: 'skeleton' },
  ooze: { scaleX: 1, scaleY: 1, feature: 'ooze' },
};

const CLASS_OUTFITS = {
  artificer: {
    primary: '#344e53',
    secondary: '#aa7048',
    trim: '#e3b36a',
    style: 'tech',
  },
  barbarian: {
    primary: '#7f3329',
    secondary: '#80512e',
    trim: '#e5b45b',
    style: 'hide',
  },
  bard: {
    primary: '#7f294d',
    secondary: '#b45b60',
    trim: '#f0ce84',
    style: 'tunic',
  },
  cleric: {
    primary: '#c9c7b9',
    secondary: '#8f7138',
    trim: '#f5e7b5',
    style: 'robe',
  },
  druid: {
    primary: '#345b42',
    secondary: '#788446',
    trim: '#c5d3a4',
    style: 'robe',
  },
  fighter: {
    primary: '#536578',
    secondary: '#8b2c37',
    trim: '#e5b34d',
    style: 'plate',
  },
  monk: {
    primary: '#9c552d',
    secondary: '#d6a86a',
    trim: '#f5d0a6',
    style: 'wrap',
  },
  paladin: {
    primary: '#d8d5c6',
    secondary: '#b7953e',
    trim: '#f8e6a8',
    style: 'plate',
  },
  ranger: {
    primary: '#425b3d',
    secondary: '#805a39',
    trim: '#c5a36d',
    style: 'leather',
  },
  rogue: {
    primary: '#263548',
    secondary: '#45556a',
    trim: '#a7b3c2',
    style: 'leather',
  },
  sorcerer: {
    primary: '#563a78',
    secondary: '#9879bc',
    trim: '#efbf78',
    style: 'robe',
  },
  warlock: {
    primary: '#302b4d',
    secondary: '#7f416e',
    trim: '#c2a2d0',
    style: 'coat',
  },
  wizard: {
    primary: '#253a69',
    secondary: '#5b7ebb',
    trim: '#ebc96f',
    style: 'robe',
  },
};

const adjustColor = (hex, amount) => {
  const raw = hex.replace('#', '');
  if (!/^[\da-f]{6}$/i.test(raw)) return hex;
  const channels = [0, 2, 4].map((index) =>
    parseInt(raw.slice(index, index + 2), 16)
  );
  const adjusted = channels.map((channel) =>
    Math.round(
      channel + (amount > 0 ? 255 - channel : -channel) * Math.abs(amount)
    )
  );
  return `#${adjusted.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
};

function CharacterPreviewSvgBase({
  gender = 'male',
  raceId,
  skinColor: selectedSkinColor = CHARACTER_SKIN_TONES[2].color,
  classId,
}) {
  const isSkeleton = raceId === 'skeleton';
  const boneTones = ['#F5F0DC', '#E8DCC8', '#D2C49A'];
  const skinColor = isSkeleton
    ? boneTones.includes(selectedSkinColor)
      ? selectedSkinColor
      : boneTones[1]
    : selectedSkinColor;
  const moldKey = RACE_MOLD_GROUPS[raceId] ? raceId : RACE_MOLD_BY_ID[raceId] || 'human';
  const dollEntry = DOLLS[moldKey] || DOLLS.human;
  const dollRaw = dollEntry ? dollEntry[gender] || dollEntry.male : null;
  const dollSkinIds = DOLL_SKIN_ID[moldKey] || DOLL_SKIN_ID.human || {};
  const dollSkinId = dollSkinIds[gender] || dollSkinIds.male;
  const dollSvg =
    dollRaw && dollSkinId && !isSkeleton
      ? withSkin(
          dollRaw,
          dollSkinId,
          adjustColor(skinColor, 0.16),
          skinColor,
          adjustColor(skinColor, -0.18),
        )
      : dollRaw;
  const gearSvg = classId && GEARS[classId] ? GEARS[classId] : null;
  const hasDoll = Boolean(dollSvg);
  const mold = isSkeleton
    ? BODY_MOLDS.skeleton
    : BODY_MOLDS[moldKey] || BODY_MOLDS.human;
  const outfit = CLASS_OUTFITS[classId] || {
    primary: '#475569',
    secondary: '#334155',
    trim: '#fbbf24',
    style: 'tunic',
  };
  const bodyPath =
    gender === 'female'
      ? 'M99 118 Q113 112 127 119 Q140 124 153 119 Q167 112 181 118 L190 148 Q183 166 171 181 L166 208 Q166 232 173 263 Q170 286 158 306 L122 306 Q110 286 107 263 Q114 232 114 208 L109 181 Q97 166 90 148 Z'
      : 'M88 118 Q104 108 122 115 Q140 122 158 115 Q176 108 192 118 L201 149 Q192 169 179 183 L174 210 Q174 236 183 263 Q177 286 161 306 L119 306 Q103 286 97 263 Q106 236 106 210 L101 183 Q88 169 79 149 Z';
  const clothPath =
    gender === 'female'
      ? 'M99 127 Q118 116 140 120 Q162 116 181 127 L190 155 L171 175 L164 210 L178 292 Q160 315 140 315 Q120 315 102 292 L116 210 L109 175 L90 155 Z'
      : 'M88 128 Q111 115 140 119 Q169 115 192 128 L203 157 L181 175 L174 211 L183 292 Q161 312 140 312 Q119 312 97 292 L106 211 L99 175 L77 157 Z';
  const skinFill = 'url(#ccw-preview-skin)';
  const featuresBack = [];
  const featuresFront = [];

  if (['dragon', 'horns-tail'].includes(mold.feature)) {
    featuresBack.push(
      <path
        key={'tail'}
        d={'M169 284 C218 296 221 333 190 350 C176 358 183 372 201 365'}
        fill={'none'}
        stroke={adjustColor(skinColor, -0.15)}
        strokeWidth={13}
        strokeLinecap={'round'}
      />
    );
    featuresBack.push(
      <path
        key={'tail-tip'}
        d={'M197 358 L215 366 L199 377 Z'}
        fill={adjustColor(skinColor, -0.08)}
      />
    );
  }

  if (['wings', 'avian'].includes(mold.feature)) {
    const wingColor = mold.feature === 'avian' ? '#94a3b8' : '#cbd5e1';
    featuresBack.push(
      <path
        key={'left-wing'}
        d={
          'M105 145 C77 116 49 111 34 129 C50 132 58 143 64 159 C48 154 38 159 32 170 C52 170 69 180 81 194 L104 184 Z'
        }
        fill={wingColor}
        fillOpacity={0.68}
        stroke={'#64748b'}
        strokeWidth={2}
      />,
      <path
        key={'right-wing'}
        d={
          'M175 145 C203 116 231 111 246 129 C230 132 222 143 216 159 C232 154 242 159 248 170 C228 170 211 180 199 194 L176 184 Z'
        }
        fill={wingColor}
        fillOpacity={0.68}
        stroke={'#64748b'}
        strokeWidth={2}
      />
    );
  }

  if (mold.feature === 'centaur') {
    featuresBack.push(
      <path
        key={'centaur-body'}
        d={
          'M77 265 C86 246 111 239 142 246 L184 266 C199 283 203 315 192 337 L177 399 L161 399 L153 335 L126 335 L119 399 L102 399 L97 337 L78 320 C67 303 67 283 77 265 Z'
        }
        fill={skinFill}
        stroke={adjustColor(skinColor, -0.18)}
        strokeWidth={3}
      />,
      <path
        key={'centaur-hooves'}
        d={
          'M97 390 L120 390 L122 416 L93 416 Z M157 390 L179 390 L185 416 L155 416 Z'
        }
        fill={'#3f3028'}
      />
    );
  }

  if (mold.feature === 'beast') {
    featuresBack.push(
      <path
        key={'beast-tail'}
        d={'M170 287 C205 302 204 331 186 345 C176 352 176 361 188 368'}
        fill={'none'}
        stroke={adjustColor(skinColor, -0.12)}
        strokeWidth={10}
        strokeLinecap={'round'}
      />
    );
    featuresFront.push(
      <path
        key={'animal-ear-left'}
        d={'M111 49 L103 17 L128 36 Z'}
        fill={skinFill}
        stroke={adjustColor(skinColor, -0.2)}
        strokeWidth={2}
      />,
      <path
        key={'animal-ear-right'}
        d={'M169 49 L177 17 L152 36 Z'}
        fill={skinFill}
        stroke={adjustColor(skinColor, -0.2)}
        strokeWidth={2}
      />
    );
  }

  if (['dragon', 'horns-tail', 'tusks'].includes(mold.feature)) {
    featuresFront.push(
      <path
        key={'horn-left'}
        d={'M111 43 C99 34 99 23 104 13 C116 22 121 29 120 40 Z'}
        fill={adjustColor(skinColor, -0.2)}
        stroke={'#3f3028'}
        strokeWidth={2}
      />,
      <path
        key={'horn-right'}
        d={'M169 43 C181 34 181 23 176 13 C164 22 159 29 160 40 Z'}
        fill={adjustColor(skinColor, -0.2)}
        stroke={'#3f3028'}
        strokeWidth={2}
      />
    );
  }

  if (mold.feature === 'pointed-ears') {
    featuresFront.push(
      <path
        key={'pointed-ears'}
        d={'M108 56 L77 43 L101 72 Z M172 56 L203 43 L179 72 Z'}
        fill={skinFill}
        stroke={adjustColor(skinColor, -0.2)}
        strokeWidth={2}
      />
    );
  }

  if (mold.feature === 'tusks') {
    featuresFront.push(
      <path
        key={'tusks'}
        d={'M119 78 Q123 87 126 78 M154 78 Q157 87 161 78'}
        fill={'#fff7ed'}
        stroke={'#fff7ed'}
        strokeWidth={4}
        strokeLinecap={'round'}
      />
    );
  }

  if (mold.feature === 'avian') {
    featuresFront.push(
      <path
        key={'beak'}
        d={'M139 60 L157 68 L140 79 L132 69 Z'}
        fill={'#d6a34a'}
        stroke={'#704b22'}
        strokeWidth={1.5}
      />
    );
  }

  if (mold.feature === 'fins') {
    featuresFront.push(
      <path
        key={'ear-fins'}
        d={'M109 59 L87 38 L99 68 Z M171 59 L193 38 L181 68 Z'}
        fill={'#7dd3c7'}
        fillOpacity={0.8}
        stroke={'#2b7a78'}
        strokeWidth={2}
      />,
      <path
        key={'gills'}
        d={'M105 83 L115 87 M103 91 L113 95 M175 83 L165 87 M177 91 L167 95'}
        fill={'none'}
        stroke={'#8fe0d1'}
        strokeWidth={2}
        strokeLinecap={'round'}
      />
    );
  }

  if (mold.feature === 'reptile') {
    featuresBack.push(
      <path
        key={'reptile-tail'}
        d={'M168 285 C209 296 221 324 199 344 L183 356'}
        fill={'none'}
        stroke={adjustColor(skinColor, -0.12)}
        strokeWidth={14}
        strokeLinecap={'round'}
      />
    );
    featuresFront.push(
      <path
        key={'reptile-crest'}
        d={'M116 36 L122 22 L130 32 L139 18 L148 32 L158 22 L164 39'}
        fill={'#6b8e63'}
        stroke={'#334e35'}
        strokeWidth={2}
      />
    );
  }

  if (mold.feature === 'construct') {
    featuresFront.push(
      <path
        key={'construct-face'}
        d={'M119 61 L130 61 M150 61 L161 61 M123 80 L157 80'}
        fill={'none'}
        stroke={'#60a5a8'}
        strokeWidth={3}
        strokeLinecap={'round'}
      />,
      <circle
        key={'construct-core'}
        cx={140}
        cy={186}
        r={8}
        fill={outfit.trim}
        stroke={'#f8fafc'}
        strokeWidth={2}
      />
    );
  }

  if (mold.feature === 'undead') {
    featuresFront.push(
      <path
        key={'undead-cracks'}
        d={'M119 46 L125 57 L119 66 M157 48 L151 58 L158 68 M124 90 L133 86'}
        fill={'none'}
        stroke={'#475569'}
        strokeWidth={2.5}
        strokeLinecap={'round'}
      />
    );
  }

  if (mold.feature === 'ooze') {
    featuresFront.push(
      <path
        key={'ooze-gloss'}
        d={'M106 47 C116 26 147 25 162 41'}
        fill={'none'}
        stroke={'#c4b5fd'}
        strokeWidth={5}
        strokeLinecap={'round'}
        opacity={0.8}
      />
    );
  }

  if (mold.feature === 'dwarf') {
    featuresFront.push(
      <path
        key={'dwarf-beard'}
        d={
          'M111 76 Q140 93 169 76 L163 105 Q151 120 140 116 Q129 120 117 105 Z'
        }
        fill={gender === 'female' ? 'none' : '#684632'}
        stroke={gender === 'female' ? 'none' : '#3f3028'}
        strokeWidth={2}
      />
    );
  }

  const pantsPath =
    mold.feature === 'centaur'
      ? 'M104 285 L176 285 L174 320 L106 320 Z'
      : 'M101 275 L179 275 L173 432 L148 432 L140 330 L132 432 L107 432 Z';
  const skinArms =
    gender === 'female'
      ? [
          'M101 128 Q85 131 81 151 L67 242 Q64 257 73 263 Q83 267 89 251 L108 177 Z',
          'M179 128 Q195 131 199 151 L213 242 Q216 257 207 263 Q197 267 191 251 L172 177 Z',
        ]
      : [
          'M90 128 Q73 131 68 153 L54 242 Q51 257 61 264 Q72 268 79 251 L102 177 Z',
          'M190 128 Q207 131 212 153 L226 242 Q229 257 219 264 Q208 268 201 251 L178 177 Z',
        ];
  const skeletonBody = [
    <path
      key={'skull'}
      d={'M112 58 Q110 31 140 29 Q170 31 168 58 L165 76 Q159 89 140 91 Q121 89 115 76 Z'}
      fill={'url(#ccw-preview-skin)'}
      stroke={'#9B8F72'}
      strokeWidth={3}
    />,
    <path
      key={'skull-orbits'}
      d={'M119 57 Q128 48 135 57 L133 69 Q126 75 119 68 Z M145 57 Q152 48 161 57 L161 68 Q154 75 147 69 Z'}
      fill={'#302B25'}
      stroke={'#9B8F72'}
      strokeWidth={2}
    />,
    <path
      key={'skull-nasal-cavity'}
      d={'M137 69 L140 65 L143 69 L140 76 Z'}
      fill={'#302B25'}
    />,
    <path
      key={'jaw'}
      d={'M122 77 Q140 84 158 77 L155 88 Q140 96 125 88 Z'}
      fill={'url(#ccw-preview-skin)'}
      stroke={'#9B8F72'}
      strokeWidth={2}
    />,
    <path
      key={'spine'}
      d={'M140 112 L140 281'}
      fill={'none'}
      stroke={'#E8DCC8'}
      strokeWidth={9}
      strokeLinecap={'round'}
    />,
    <path
      key={'neck-bones'}
      d={'M133 94 L133 113 M140 94 L140 113 M147 94 L147 113 M96 135 Q115 123 134 137 M184 135 Q165 123 146 137'}
      fill={'none'}
      stroke={'#E8DCC8'}
      strokeWidth={5}
      strokeLinecap={'round'}
    />,
    <path
      key={'ribs'}
      d={'M140 139 C121 129 108 136 111 149 Q118 160 140 157 M140 139 C159 129 172 136 169 149 Q162 160 140 157 M140 154 C119 147 108 155 112 168 Q120 179 140 174 M140 154 C161 147 172 155 168 168 Q160 179 140 174 M140 171 C120 164 112 173 116 185 Q124 193 140 190 M140 171 C160 164 168 173 164 185 Q156 193 140 190 M140 187 C124 183 118 191 123 201 Q130 207 140 205 M140 187 C156 183 162 191 157 201 Q150 207 140 205'}
      fill={'none'}
      stroke={'#E8DCC8'}
      strokeWidth={5}
      strokeLinecap={'round'}
    />,
    <path
      key={'pelvis'}
      d={'M119 214 Q140 224 161 214 L158 236 L147 247 L140 237 L133 247 L122 236 Z'}
      fill={'#E8DCC8'}
      stroke={'#9B8F72'}
      strokeWidth={2}
    />,
    <path
      key={'arm-bones'}
      d={'M97 137 L84 179 L73 232 M183 137 L196 179 L207 232 M84 179 L73 232 M196 179 L207 232 M72 238 L65 252 M72 238 L76 254 M208 238 L215 252 M208 238 L204 254'}
      fill={'none'}
      stroke={'#E8DCC8'}
      strokeWidth={8}
      strokeLinecap={'round'}
      strokeLinejoin={'round'}
    />,
    <path
      key={'arm-joints'}
      d={'M80 177 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M190 177 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M68 235 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M202 235 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0'}
      fill={'#D2C49A'}
    />,
    <path
      key={'leg-bones'}
      d={'M130 245 L119 320 L125 394 M150 245 L161 320 L155 394 M119 320 L125 394 M161 320 L155 394 M124 395 L109 406 L132 407 M156 395 L171 406 L148 407'}
      fill={'none'}
      stroke={'#E8DCC8'}
      strokeWidth={10}
      strokeLinecap={'round'}
      strokeLinejoin={'round'}
    />,
    <path
      key={'leg-joints'}
      d={'M114 318 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M155 318 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M120 393 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M150 393 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0'}
      fill={'#D2C49A'}
    />,
    <path
      key={'hands'}
      d={'M64 252 L59 262 M68 253 L67 266 M72 253 L75 264 M216 252 L221 262 M212 253 L213 266 M208 253 L205 264'}
      fill={'none'}
      stroke={'#E8DCC8'}
      strokeWidth={3}
      strokeLinecap={'round'}
    />,
  ];

  const outfitDetails =
    outfit.style === 'plate'
      ? [
          <path
            key={'breastplate'}
            d={'M103 132 Q140 117 177 132 L167 195 L140 216 L113 195 Z'}
            fill={adjustColor(outfit.primary, 0.18)}
            stroke={outfit.trim}
            strokeWidth={3}
          />,
          <path
            key={'plate-ridge'}
            d={'M140 130 L140 202 M117 158 L163 158'}
            fill={'none'}
            stroke={outfit.trim}
            strokeWidth={2}
          />,
        ]
      : outfit.style === 'robe'
        ? [
            <path
              key={'robe-panel'}
              d={'M122 143 L140 163 L158 143 L154 292 L140 307 L126 292 Z'}
              fill={outfit.secondary}
              stroke={outfit.trim}
              strokeWidth={2}
            />,
            <path
              key={'robe-neck'}
              d={'M123 127 L140 151 L157 127'}
              fill={'none'}
              stroke={outfit.trim}
              strokeWidth={3}
            />,
          ]
        : outfit.style === 'leather'
          ? [
              <path
                key={'leather-harness'}
                d={'M111 126 L137 190 L151 184 L125 123 M166 126 L141 190'}
                fill={'none'}
                stroke={outfit.trim}
                strokeWidth={7}
                strokeLinecap={'round'}
              />,
            ]
          : outfit.style === 'wrap'
            ? [
                <path
                  key={'wrap-sash'}
                  d={'M110 139 L169 196 L160 207 L103 151 Z'}
                  fill={outfit.secondary}
                  stroke={outfit.trim}
                  strokeWidth={2}
                />,
              ]
            : outfit.style === 'tech'
              ? [
                  <path
                    key={'tech-plate'}
                    d={'M105 135 L175 135 L164 202 L116 202 Z'}
                    fill={outfit.secondary}
                    stroke={outfit.trim}
                    strokeWidth={3}
                  />,
                  <path
                    key={'tech-lines'}
                    d={'M119 151 L160 151 M119 163 L151 163 M119 175 L160 175'}
                    fill={'none'}
                    stroke={'#8dd4c4'}
                    strokeWidth={2}
                  />,
                ]
              : [
                  <path
                    key={'tunic-seam'}
                    d={'M110 137 L140 157 L170 137'}
                    fill={'none'}
                    stroke={outfit.trim}
                    strokeWidth={3}
                  />,
                ];

  return (
    <svg
      className={'ccw-character-svg'}
      viewBox={'0 0 280 530'}
      role={'img'}
      aria-label={`Prévia de corpo inteiro: ${gender === 'female' ? 'mulher' : 'homem'}, molde ${moldKey}, roupa de ${classId || 'aventureiro'}`}
      preserveAspectRatio={'xMidYMax meet'}
      style={{ height: '100%', maxHeight: '100%' }}
    >
      {hasDoll ? (
        <>
          <g key={'chibi-doll'} dangerouslySetInnerHTML={{ __html: dollSvg }} />
          {gearSvg ? (
            <g key={'chibi-gear'} dangerouslySetInnerHTML={{ __html: gearSvg }} />
          ) : null}
        </>
      ) : (
        <>
      {[
        <defs key={'defs'}>
          {[
            <linearGradient
              id={'ccw-preview-skin'}
              key={'skin-gradient'}
              x1={'0%'}
              y1={'0%'}
              x2={'100%'}
              y2={'80%'}
            >
              {[
                <stop
                  key={'light'}
                  offset={'0%'}
                  stopColor={adjustColor(skinColor, 0.16)}
                />,
                <stop key={'base'} offset={'52%'} stopColor={skinColor} />,
                <stop
                  key={'shade'}
                  offset={'100%'}
                  stopColor={adjustColor(skinColor, -0.18)}
                />,
              ]}
            </linearGradient>,
            <linearGradient
              id={'ccw-preview-cloth'}
              key={'cloth-gradient'}
              x1={'0%'}
              y1={'0%'}
              x2={'100%'}
              y2={'100%'}
            >
              {[
                <stop
                  key={'light'}
                  offset={'0%'}
                  stopColor={adjustColor(outfit.primary, 0.16)}
                />,
                <stop key={'base'} offset={'60%'} stopColor={outfit.primary} />,
                <stop
                  key={'shade'}
                  offset={'100%'}
                  stopColor={adjustColor(outfit.primary, -0.2)}
                />,
              ]}
            </linearGradient>,
          ]}
        </defs>,
        <ellipse
          key={'ground-shadow'}
          cx={140}
          cy={496}
          rx={66}
          ry={10}
          fill={'#020617'}
          opacity={0.65}
        />,
        <g
          key={'character-layers'}
          transform={`translate(140 ${mold.scaleY > 1 ? 0 : 488}) scale(${mold.scaleX} ${mold.scaleY}) translate(-140 ${mold.scaleY > 1 ? 0 : -488})`}
        >
          {[
            <g key={'race-back'} data-layer={'race-silhouette'}>
              {featuresBack}
            </g>,
            <g
              key={'body'}
              data-layer={'body-and-skin'}
              fill={skinFill}
              stroke={adjustColor(skinColor, -0.2)}
              strokeWidth={3}
              strokeLinejoin={'round'}
            >
              {[
                ...(!isSkeleton
                  ? skinArms.map((path, index) => (
                      <path key={`arm-${index}`} d={path} />
                    ))
                  : []),
                ...(isSkeleton
                  ? skeletonBody
                  : [
                      <path key={'torso'} d={bodyPath} />,
                      <path
                        key={'neck'}
                        d={'M124 84 L124 119 Q140 130 156 119 L156 84 Z'}
                      />,
                      <path
                        key={'left-ear'}
                        d={'M104 56 Q94 53 96 66 Q97 77 108 74 Z'}
                      />,
                      <path
                        key={'right-ear'}
                        d={'M176 56 Q186 53 184 66 Q183 77 172 74 Z'}
                      />,
                      <path
                        key={'face'}
                        d={
                          'M105 60 Q105 31 140 29 Q175 31 175 60 L171 77 Q163 96 140 99 Q117 96 109 77 Z'
                        }
                      />,
                    ]),
              ]}
            </g>,
            <g
              key={'outfit'}
              data-layer={'class-outfit'}
              strokeLinejoin={'round'}
            >
              {[
                mold.feature !== 'centaur' && (
                  <path
                    key={'trousers'}
                    d={pantsPath}
                    fill={outfit.secondary}
                    stroke={adjustColor(outfit.secondary, -0.25)}
                    strokeWidth={3}
                  />
                ),
                <path
                  key={'left-boot'}
                  d={'M104 420 L132 420 L131 463 Q126 473 95 471 L88 464 Z'}
                  fill={'#352b2a'}
                  stroke={'#1e293b'}
                  strokeWidth={3}
                />,
                <path
                  key={'right-boot'}
                  d={'M148 420 L176 420 L192 463 Q186 473 155 471 L149 464 Z'}
                  fill={'#352b2a'}
                  stroke={'#1e293b'}
                  strokeWidth={3}
                />,
                <path
                  key={'tunic'}
                  d={clothPath}
                  fill={'url(#ccw-preview-cloth)'}
                  stroke={adjustColor(outfit.primary, -0.25)}
                  strokeWidth={3}
                />,
                <path
                  key={'shoulders'}
                  d={
                    'M91 133 Q101 116 119 121 L112 151 Q98 157 85 148 Z M189 133 Q179 116 161 121 L168 151 Q182 157 195 148 Z'
                  }
                  fill={outfit.primary}
                  stroke={outfit.trim}
                  strokeWidth={2}
                />,
                ...outfitDetails,
                <path
                  key={'belt'}
                  d={'M105 273 Q140 281 175 273 L177 289 Q140 299 103 289 Z'}
                  fill={outfit.secondary}
                  stroke={outfit.trim}
                  strokeWidth={3}
                />,
                <rect
                  key={'belt-buckle'}
                  x={132}
                  y={277}
                  width={16}
                  height={12}
                  rx={2}
                  fill={outfit.trim}
                  stroke={'#49351f'}
                  strokeWidth={1.5}
                />,
                !isSkeleton && (
                  <path
                    key={'left-glove'}
                    d={'M56 246 Q65 239 77 246 L78 263 Q68 274 57 264 Z'}
                    fill={outfit.secondary}
                    stroke={adjustColor(outfit.secondary, -0.25)}
                    strokeWidth={2}
                  />
                ),
                !isSkeleton && (
                  <path
                    key={'right-glove'}
                    d={'M224 246 Q215 239 203 246 L202 263 Q212 274 223 264 Z'}
                    fill={outfit.secondary}
                    stroke={adjustColor(outfit.secondary, -0.25)}
                    strokeWidth={2}
                  />
                ),
              ]}
            </g>,
            <g
              key={'face-and-racial-details'}
              data-layer={'race-details'}
              fill={'none'}
              strokeLinecap={'round'}
              strokeLinejoin={'round'}
            >
              {[
                !isSkeleton && (
                  <path
                    key={'hair'}
                    d={
                      gender === 'female'
                        ? 'M105 60 Q101 28 140 24 Q179 28 175 60 L172 98 Q165 109 161 89 L160 50 Q140 38 120 50 L119 89 Q115 109 108 98 Z'
                        : 'M105 57 Q101 25 140 24 Q179 25 175 57 L164 47 Q140 35 116 47 Z'
                    }
                    fill={'#30251f'}
                    stroke={'#211a17'}
                    strokeWidth={2}
                  />
                ),
                !isSkeleton && (
                  <path
                    key={'eyes'}
                    d={'M119 63 Q124 60 129 63 M151 63 Q156 60 161 63'}
                    stroke={'#37251f'}
                    strokeWidth={3}
                  />
                ),
                !isSkeleton && (
                  <path
                    key={'nose'}
                    d={'M140 65 L137 74 L142 75'}
                    stroke={adjustColor(skinColor, -0.32)}
                    strokeWidth={2}
                  />
                ),
                !isSkeleton && (
                  <path
                    key={'mouth'}
                    d={'M132 84 Q140 88 148 84'}
                    stroke={'#713f37'}
                    strokeWidth={2}
                  />
                ),
                mold.feature === 'construct' && (
                  <path
                    key={'construct-seams'}
                    d={
                      'M91 158 L101 174 M189 158 L179 174 M120 250 L134 250 M160 250 L174 250'
                    }
                    stroke={'#60a5a8'}
                    strokeWidth={3}
                  />
                ),
              ]}
            </g>,
            <g
              key={'race-front'}
              data-layer={'race-features'}
              strokeLinecap={'round'}
              strokeLinejoin={'round'}
            >
              {featuresFront}
            </g>,
          ]}
        </g>,
      ]}
            </>
      )}
    </svg>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const CharacterPreviewSvg = React.memo(CharacterPreviewSvgBase);

export function CharacterPortrait({ character, className = '' }) {
  const ap = {gender:character?.gender,skinColor:character?.skinColor,...(character?.appearance||{})};
  if (!ap.skinColor && !ap.gender) return null;
  return (<div className={`relative overflow-hidden ${className}`} aria-label="Retrato do herói">
    <div style={{width:'230%',transform:'translate(-28%,-4%)'}}>
      <CharacterPreviewSvg gender={ap.gender||'male'} raceId={character.race==='custom'?(ap.raceMold||'human'):character.race} classId={character.class||character.classe} skinColor={ap.skinColor} />
    </div></div>);
}
