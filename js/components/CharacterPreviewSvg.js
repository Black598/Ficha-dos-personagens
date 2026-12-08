export const CHARACTER_SKIN_TONES = [
  { id: 'porcelain', label: 'Porcelana', color: '#f4d5c0' },
  { id: 'light', label: 'Clara', color: '#e9b995' },
  { id: 'peach', label: 'Pêssego', color: '#d99a70' },
  { id: 'bronze', label: 'Bronze', color: '#b97850' },
  { id: 'cinnamon', label: 'Canela', color: '#925d42' },
  { id: 'deep', label: 'Ébano', color: '#59372f' },
  { id: 'olive', label: 'Oliva', color: '#a58362' },
  { id: 'fantasy', label: 'Jade', color: '#86a987' },
];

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

export function CharacterPreviewSvg({
  gender = 'male',
  raceId,
  skinColor = CHARACTER_SKIN_TONES[2].color,
  classId,
}) {
  const moldKey = RACE_MOLD_BY_ID[raceId] || 'human';
  const mold = BODY_MOLDS[moldKey] || BODY_MOLDS.human;
  const outfit = CLASS_OUTFITS[classId] || {
    primary: '#475569',
    secondary: '#334155',
    trim: '#fbbf24',
    style: 'tunic',
  };
  const bodyPath =
    gender === 'female'
      ? 'M108 112 Q140 105 172 112 L185 150 Q174 177 169 203 L178 263 Q169 292 160 306 L120 306 Q111 292 102 263 L111 203 Q106 177 95 150 Z'
      : 'M94 112 Q140 100 186 112 L199 154 Q184 179 178 203 L184 263 Q173 292 161 306 L119 306 Q107 292 96 263 L102 203 Q96 179 81 154 Z';
  const clothPath =
    gender === 'female'
      ? 'M101 127 Q119 116 140 120 Q161 116 179 127 L190 155 L171 175 L164 210 L178 292 Q160 315 140 315 Q120 315 102 292 L116 210 L109 175 L90 155 Z'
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
          'M103 128 Q88 131 83 151 L68 245 Q65 260 75 263 Q85 265 90 251 L110 177 Z',
          'M177 128 Q192 131 197 151 L212 245 Q215 260 205 263 Q195 265 190 251 L170 177 Z',
        ]
      : [
          'M91 130 Q76 132 70 154 L55 245 Q52 260 63 264 Q74 267 80 251 L103 177 Z',
          'M189 130 Q204 132 210 154 L225 245 Q228 260 217 264 Q206 267 200 251 L177 177 Z',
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
                ...skinArms.map((path, index) => (
                  <path key={`arm-${index}`} d={path} />
                )),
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
                <path
                  key={'left-glove'}
                  d={'M56 246 Q65 239 77 246 L78 263 Q68 274 57 264 Z'}
                  fill={outfit.secondary}
                  stroke={adjustColor(outfit.secondary, -0.25)}
                  strokeWidth={2}
                />,
                <path
                  key={'right-glove'}
                  d={'M224 246 Q215 239 203 246 L202 263 Q212 274 223 264 Z'}
                  fill={outfit.secondary}
                  stroke={adjustColor(outfit.secondary, -0.25)}
                  strokeWidth={2}
                />,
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
                />,
                <path
                  key={'eyes'}
                  d={'M119 63 Q124 60 129 63 M151 63 Q156 60 161 63'}
                  stroke={'#37251f'}
                  strokeWidth={3}
                />,
                <path
                  key={'nose'}
                  d={'M140 65 L137 74 L142 75'}
                  stroke={adjustColor(skinColor, -0.32)}
                  strokeWidth={2}
                />,
                <path
                  key={'mouth'}
                  d={'M132 84 Q140 88 148 84'}
                  stroke={'#713f37'}
                  strokeWidth={2}
                />,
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
    </svg>
  );
}
