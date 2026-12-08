// SRD5E data definitions
// Minimal sample data for the Charactermancer wizard. Expand as needed.
export const RACES = {
  humano: {
    id: 'humano',
    name: 'Humano',
    icon: '👤',
    speed: '9m',
    lore: 'Humanos são a raça mais adaptável e ambiciosa.',
    traits: ['Versatilidade: +1 em todos os atributos'],
    bonuses: { FOR: 1, DES: 1, CON: 1, INT: 1, SAB: 1, CAR: 1 },
    subraces: null,
  },
  elfo: {
    id: 'elfo',
    name: 'Elfo',
    icon: '🧝',
    speed: '9m',
    lore: 'Elfos são graciosos, ligados à magia e à natureza.',
    traits: [
      'Visão no Escuro (18m)',
      'Sentidos Aguçados',
      'Ancestralidade Feérica',
    ],
    bonuses: { DES: 2 },
    subraces: {
      alto_elfo: {
        id: 'alto_elfo',
        name: 'Alto Elfo',
        bonuses: { INT: 1 },
        traits: ['Proficiência em espadas longas e arcos'],
      },
      elfo_floresta: {
        id: 'elfo_floresta',
        name: 'Elfo da Floresta',
        bonuses: { SAB: 1 },
        traits: ['Proficiência em espadas longas e arcos', 'Velocidade +1,5m'],
      },
    },
  },
  anao: {
    id: 'anao',
    name: 'Anão',
    icon: '⛏️',
    speed: '7,5m',
    lore: 'Anões são resistentes e artesãos.',
    traits: [
      'Visão no Escuro (18m)',
      'Resiliência Anã (vantagem contra veneno)',
    ],
    bonuses: { CON: 2 },
    subraces: {
      anao_colina: {
        id: 'anao_colina',
        name: 'Anão da Colina',
        bonuses: { SAB: 1 },
        traits: ['+1 PV por nível'],
      },
      anao_montanha: {
        id: 'anao_montanha',
        name: 'Anão da Montanha',
        bonuses: { FOR: 2 },
        traits: ['Proficiência em armaduras leves e médias'],
      },
    },
  },
};

export const CLASSES = {
  guerreiro: {
    id: 'guerreiro',
    name: 'Guerreiro',
    icon: '⚔️',
    hitDice: 'd10',
    hpBase: 10,
    spellcastingAbility: null,
    savingThrows: ['FOR', 'CON'],
    proficiencies: ['Todas as armaduras e escudos', 'Armas simples e marciais'],
    skillsChoices: 2,
    skillsList: ['Acrobacia', 'Atletismo', 'Intimidação', 'Percepção'],
  },
  mago: {
    id: 'mago',
    name: 'Mago',
    icon: '🔮',
    hitDice: 'd6',
    hpBase: 6,
    spellcastingAbility: 'INT',
    savingThrows: ['INT', 'SAB'],
    proficiencies: ['Adagas', 'Varinhas', 'Cajados'],
    skillsChoices: 2,
    skillsList: ['Arcanismo', 'História', 'Investigação'],
  },
};

export const BACKGROUNDS = {
  acolit: {
    id: 'acolit',
    name: 'Acólito',
    icon: '🕊️',
    skills: ['Intuição', 'Religião'],
    tools: [],
    languages: 2,
    feature: 'Abrigo dos Fiéis',
    desc: 'Serviu a um templo.',
  },
  nobre: {
    id: 'nobre',
    name: 'Nobre',
    icon: '👑',
    skills: ['História', 'Persuasão'],
    tools: [],
    languages: 1,
    feature: 'Privilégio de Posição',
    desc: 'Vem de família rica.',
  },
};

export const SPELLS_BY_CLASS = {
  mago: {
    cantrip: [
      {
        id: 'acid_splash',
        name: 'Esguicho Ácido',
        school: 'Conjuração',
        castTime: '1 Ação',
        range: '18m',
        duration: 'Instantânea',
        desc: '1d6 de dano ácido.',
        damage: '1d6',
        damageType: 'Ácido',
        saveType: 'DES',
      },
    ],
    1: [
      {
        id: 'magic_missile',
        name: 'Míssil Mágico',
        school: 'Evocação',
        castTime: '1 Ação',
        range: '36m',
        duration: 'Instantânea',
        desc: '3 dardos que sempre acertam.',
        damage: '3d4+3',
        damageType: 'Força',
        saveType: null,
      },
    ],
  },
};

export const SRD5E = {
  races: RACES,
  classes: CLASSES,
  backgrounds: BACKGROUNDS,
  spellsByClass: SPELLS_BY_CLASS,
};
