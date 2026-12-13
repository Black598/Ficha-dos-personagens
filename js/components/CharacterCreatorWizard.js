import { cleanFeatureText, translateFeatureName } from "../utils/featureText.js";
import React from 'react';
import { parseImageUrl } from '../utils.js';
import { SRD2014 } from '../data/srd2014.js';
import { SRD2024 } from '../data/srd2024.js';
import {
  GENERIC_CHARACTERISTICS,
  CHARACTERISTICS_DB,
} from '../data/backgroundCharacteristics.js';
import { AudioManager } from '../AudioManager.js';
import { getItemImage } from '../itemIcons.js';
import {
  CHARACTER_SKIN_TONES, getRaceSkinTones, RACE_MOLD_GROUPS,
  CharacterPreviewSvg,
} from './CharacterPreviewSvg.js';

const { useState, useEffect } = React;

if (typeof document !== 'undefined') {
  const styleId = 'character-creator-wizard-styles';
  if (!document.getElementById(styleId)) {
    const styleTag = document.createElement('style');
    styleTag.id = styleId;
    styleTag.textContent = `
      /* =====================================================
         CharacterCreatorWizard — Estilos Globais e Responsivos
         ===================================================== */

      /* --- Layout geral do wizard em todas as resoluções (desktop e mobile) --- */
      #ccw-root {
        display: flex !important;
        flex-direction: column !important;
        width: 100% !important;
        min-width: 0 !important;
        height: 100vh !important;
        height: 100dvh !important;  /* dynamic viewport height */
        overflow: hidden !important;
        position: relative !important;
      }

      /* O contêiner principal ocupa o centro sem margens, restaurando a visualização desktop antiga */
      #ccw-main {
        flex: 1 1 0% !important;
        overflow: hidden !important;
        margin-bottom: 0 !important;
      }

      /* Painel de formulário interno com rolagem interna no desktop e margem de segurança inferior */
      #ccw-section {
        overflow-y: auto !important;
        padding-bottom: 6rem !important; /* Espaçamento de segurança até o fim da página para rolar acima dos botões flutuantes */
      }

      /* Rodapé transparente e invisível, mantendo APENAS os botões visíveis e flutuando no fundo físico */
      #ccw-footer {
        position: absolute !important;
        bottom: 1.5rem !important; /* Espaçamento confortável até o fim da página */
        left: 0 !important;
        right: 0 !important;
        z-index: 100 !important;
        background: transparent !important; /* Sem a barra escura de rodapé */
        border: none !important; /* Sem linhas de divisão */
        height: auto !important;
        padding: 0 2rem !important;
        pointer-events: none !important; /* Permite cliques em elementos que estejam por trás */
        display: flex !important;
        align-items: center !important;
      }

      /* Div limitador de largura interno do footer */
      #ccw-footer > div {
        width: 100% !important;
        pointer-events: none !important;
      }

      /* Habilita cliques e adiciona sombra premium e borda nos botões flutuantes acrílicos */
      #ccw-footer button {
        pointer-events: auto !important;
        box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.7), 0 8px 15px -6px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255,255,255,0.06) !important;
        backdrop-filter: blur(10px) !important;
        -webkit-backdrop-filter: blur(10px) !important;
      }

      /* --- Estilos específicos para Mobile (Telas menores) --- */
      @media (max-width: 768px) {

        /* Main rola verticalmente no mobile para empilhar conteúdo e sumário */
        #ccw-main {
          overflow: hidden !important;
          -webkit-overflow-scrolling: touch !important;
          padding: 0.75rem !important;
          gap: 0.75rem !important;
          flex-direction: column !important;
          padding-bottom: 0 !important;
        }

        /* Mantém a prévia visível e limita a rolagem ao formulário */
        #ccw-section {
          flex: 1 1 0% !important;
          overflow: visible !important;
          padding: 1rem !important;
          border-radius: 1.5rem !important;
          height: auto !important;
          min-height: 0 !important;
          overflow-y: auto !important;
          padding-bottom: 6rem !important;
        }

        #ccw-footer {
          position: fixed !important;
          bottom: 1rem !important;
          padding: 0 1.25rem !important;
        }

        #ccw-footer button {
          padding: 0.75rem 1.25rem !important;
          font-size: 0.75rem !important;
        }

        /* --- Stepper --- */
        .ccw-stepper-circle {
          width: 2rem !important;
          height: 2rem !important;
          border-width: 1.5px !important;
        }
        .ccw-stepper-circle .ccw-step-icon {
          font-size: 0.8rem !important;
        }
        .ccw-stepper-label {
          display: none !important;
        }

        /* --- Layouts internos de cada step --- */

        /* Empilha containers horizontais (flex com gap) */
        .ccw-step-cols {
          flex-direction: column !important;
          height: auto !important;
          overflow: visible !important;
          gap: 1rem !important;
        }

        /* Larguras de coluna → 100% no mobile */
        .ccw-col-half, .ccw-col-third, .ccw-col-twothirds {
          width: 100% !important;
          height: auto !important;
          border-right: none !important;
          border-bottom: 1px solid rgba(51,65,85,0.3) !important;
          padding-right: 0 !important;
          padding-bottom: 1rem !important;
          overflow: visible !important;
          max-height: none !important;
        }

        /* Alturas fixas → automáticas */
        .ccw-fixed-height {
          height: auto !important;
          max-height: none !important;
          overflow: visible !important;
        }

        /* Grid de atributos: 2 colunas para melhor leitura (ou 1 coluna em telas mini) */
        .ccw-attrs-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          gap: 0.75rem !important;
        }
        @media (max-width: 480px) {
          .ccw-attrs-grid {
            grid-template-columns: 1fr !important;
          }
        }

        /* Grids de seleção (raças, classes, etc.) → 1 coluna de fato para evitar truncar texto */
        .ccw-select-grid {
          grid-template-columns: 1fr !important;
        }

        /* Títulos dos steps */
        .ccw-step-title {
          font-size: 1.1rem !important;
          margin-bottom: 0.75rem !important;
        }

        /* Painéis auxiliares laterais (pointbuy info, etc.) */
        .ccw-side-panel {
          width: 100% !important;
          height: auto !important;
        }

        /* Botões de método de atributos empilhados */
        .ccw-method-btns {
          flex-wrap: wrap !important;
          gap: 0.5rem !important;
        }
        .ccw-method-btns button {
          flex: 1 1 45% !important;
          min-width: 100px !important;
          padding: 0.6rem 0.5rem !important;
          font-size: 0.75rem !important;
        }
      }
    `;
    document.head.appendChild(styleTag);
  }
}

const normalizeSpeedMeters = (raw) => { const v = parseFloat(raw && typeof raw === 'object' ? (raw.walk ?? raw.value ?? raw.speed) : raw); if (!v || v <= 3) return '9m'; if (v > 15) return String(Math.round(v * 0.3 * 2) / 2).replace('.0','"') + 'm'; return String(v).replace('.0','"') + 'm'; };
function CharacterCreatorWizardBase({ onClose, onCreate, isCreating }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Main wizard state
  const [currentStep, setCurrentStep] = useState(0);
  const [charData, setCharData] = useState({
    ruleset: '2014', // 2014 | 2024
    gender: 'male',
    skinColor: CHARACTER_SKIN_TONES[2].color,
    race: null,
    subrace: null,
    className: null,
    level: 1,
    abilityMethod: 'pointbuy', // pointbuy | roll
    abilityScores: { FOR: 10, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 },
    abilityBonuses: { FOR: 0, DES: 0, CON: 0, INT: 0, SAB: 0, CAR: 0 },
    background: null,
    skills: [],
    hpMethod: 'average', // average | rolled
    hp: 0,
    subclass: null,
    equipmentChoice: 'pack', // pack | gold
    goldAmount: 0,
    spells: [],
    personalityTraits: '',
    ideals: '',
    bonds: '',
    flaws: '',
    identity: { name: '', playerName: '', avatarUrl: '', alignment: 'N' },
  });

  useEffect(() => {
    const main = document.getElementById('ccw-main');
    const section = document.getElementById('ccw-section');
    if (main) main.scrollTop = 0;
    if (section) section.scrollTop = 0;
  }, [currentStep]);

  const [showToast, setShowToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [charLanguage, setCharLanguage] = useState('pt');
  const [activeCharTab, setActiveCharTab] = useState('traits');
  const [bgDetailsOpen, setBgDetailsOpen] = useState(false);
  const [rollPool, setRollPool] = useState([]);
  const [dndItems, setDndItems] = useState([]);
  const [hitDiceRolls, setHitDiceRolls] = useState([]);
  const [spellSearch, setSpellSearch] = useState('');
  const [spellLevelTab, setSpellLevelTab] = useState('cantrip');
  const [selectedSpellPreview, setSelectedSpellPreview] = useState(null);
  const [spellScope, setSpellScope] = useState('class');
  const [translatedTraits, setTranslatedTraits] = useState({});
  const [isTranslatingTraits, setIsTranslatingTraits] = useState(false);
  const [translatedBg, setTranslatedBg] = useState({
    id: null,
    traits: [],
    ideals: [],
    bonds: [],
    flaws: [],
  });
  const [isTranslatingBg, setIsTranslatingBg] = useState(false);
  const SUBCLASSES_DETAILS_PT = {
    berserker: [
      {
        level: 3,
        name: 'Frenesi (Frenzy)',
        desc: 'Ao entrar em fúria, você pode fazer um ataque adicional como ação bônus em cada um de seus turnos.',
      },
      {
        level: 6,
        name: 'Fúria Sem Mente (Mindless Rage)',
        desc: 'Você se torna imune a ser enfeitiçado ou amedrontado enquanto estiver em fúria.',
      },
      {
        level: 10,
        name: 'Presença Intimidadora (Intimidating Presence)',
        desc: 'Você pode usar sua ação para amedrontar uma criatura a até 9 metros de você.',
      },
      {
        level: 14,
        name: 'Retaliação (Retaliation)',
        desc: 'Quando sofrer dano de uma criatura a até 1,5 metro de você, pode usar sua reação para atacá-la.',
      },
    ],
    life: [
      {
        level: 1,
        name: 'Discípulo da Vida (Disciple of Life)',
        desc: 'Seus feitiços de cura restauram 2 + nível do feitiço PVs adicionais.',
      },
      {
        level: 2,
        name: 'Canalizar Divindade: Preservar a Vida (Channel Divinity: Preserve Life)',
        desc: 'Você cura aliados caídos em uma explosão de energia divina.',
      },
      {
        level: 6,
        name: 'Cura Abençoada (Blessed Healer)',
        desc: 'Quando você conjura um feitiço de cura em outra criatura, você também recupera PVs.',
      },
      {
        level: 8,
        name: 'Golpe Divino (Divine Strike)',
        desc: 'Uma vez em cada um de seus turnos, você pode causar dano radiante adicional com um ataque físico.',
      },
      {
        level: 17,
        name: 'Cura Suprema (Supreme Healing)',
        desc: 'Ao rolar dados para feitiços de cura, use o valor máximo possível de cada dado.',
      },
    ],
    champion: [
      {
        level: 3,
        name: 'Crítico Aprimorado (Improved Critical)',
        desc: 'Seus ataques com armas causam acertos críticos com rolagens de 19 ou 20.',
      },
      {
        level: 7,
        name: 'Atleta Extraordinário (Remarkable Athlete)',
        desc: 'Adicione metade do seu bônus de proficiência a testes físicos que não usem sua proficiência.',
      },
      {
        level: 10,
        name: 'Estilo de Combate Adicional (Additional Fighting Style)',
        desc: 'Você pode escolher um segundo Estilo de Combate da classe Guerreiro.',
      },
      {
        level: 15,
        name: 'Crítico Superior (Superior Critical)',
        desc: 'Seus ataques com armas causam acertos críticos com rolagens de 18, 19 ou 20.',
      },
      {
        level: 18,
        name: 'Sobrevivente (Survivor)',
        desc: 'No início de cada um de seus turnos, você recupera PVs se tiver menos da metade de seus PV máximos.',
      },
    ],
    thief: [
      {
        level: 3,
        name: 'Mãos Rápidas (Fast Hands)',
        desc: 'Você pode usar a ação bônus concedida por sua Ação Ardilosa para fazer um teste de Destreza (Prestidigitação), usar suas ferramentas para abrir trancas ou desarmar armadilhas, ou usar um objeto.',
      },
      {
        level: 3,
        name: 'Trabalho em Telhados (Second-Story Work)',
        desc: 'Subir não custa movimento adicional para você e você salta distâncias maiores.',
      },
      {
        level: 9,
        name: 'Furtividade Suprema (Supreme Sneak)',
        desc: 'Você tem vantagem em testes de Destreza (Furtividade) se mover-se no máximo metade do seu deslocamento.',
      },
      {
        level: 13,
        name: 'Usar Dispositivo Mágico (Use Magic Device)',
        desc: 'Você ignora todos os requisitos de classe, raça e nível para o uso de itens mágicos.',
      },
      {
        level: 17,
        name: "Reflexos de Ladrão (Thief's Reflexes)",
        desc: 'Você pode realizar dois turnos durante a primeira rodada de qualquer combate.',
      },
    ],
    evocation: [
      {
        level: 2,
        name: 'Esculpir Feitiços (Sculpt Spells)',
        desc: 'Você cria bolsões de segurança relativos para seus aliados contra suas magias de área nocivas.',
      },
      {
        level: 2,
        name: 'Truque Potente (Potent Cantrip)',
        desc: 'Seus truques causam metade do dano mesmo se a criatura passar no teste de salvaguarda.',
      },
      {
        level: 6,
        name: 'Evocação Potente (Empowered Evocation)',
        desc: 'Adicione seu modificador de Inteligência ao dano de qualquer magia de evocação que você conjurar.',
      },
      {
        level: 10,
        name: 'Sobrecarga (Overchannel)',
        desc: 'Você pode maximizar o dano de magias de 1º a 5º nível de mago, sofrendo dano necrótico nas utilizações subsequentes.',
      },
    ],
  };

  const COMMON_TRAIT_NAMES_PT = {
    Age: 'Idade',
    Size: 'Tamanho',
    Darkvision: 'Visão no Escuro',
    Languages: 'Idiomas',
    'Creature Type': 'Tipo de Criatura',
    Speed: 'Deslocamento',
    Flight: 'Voo',
    Talons: 'Garras',
    Skills: 'Perícias',
    Senses: 'Sentidos',
  };

  useEffect(() => {
    if (charData.race && charData.race !== 'custom') {
      const SRD = charData.ruleset === '2024' ? SRD2024 : SRD2014;
      const activeRace = getEnrichedRace(
        charData.race,
        SRD.races[charData.race]
      );
      if (activeRace && activeRace.traits) {
        const toTranslate = activeRace.traits.filter((t) => {
          if (typeof t !== 'object' || !t.desc) return false;
          const cacheKey = `$charData.race}_${t.name}`;
          return !TRAITS_PT[t.name] && !translatedTraits[cacheKey];
        });

        if (toTranslate.length > 0) {
          setIsTranslatingTraits(true);
          Promise.all(
            toTranslate.map(async (t) => {
              try {
                // Traduzir o Nome do Traço (se não for comum)
                let ptName = COMMON_TRAIT_NAMES_PT[t.name];
                if (!ptName) {
                  const nameUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(t.name)}`;
                  const nameRes = await fetch(nameUrl);
                  const nameData = await nameRes.json();
                  ptName = nameData[0].map((item) => item[0]).join('');
                }

                // Traduzir a Descrição
                const descUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(t.desc)}`;
                const descRes = await fetch(descUrl);
                const descData = await descRes.json();
                const ptDesc = descData[0].map((item) => item[0]).join('');

                return {
                  cacheKey: `${charData.race}_${t.name}`,
                  ptName,
                  ptDesc,
                };
              } catch (e) {
                return null;
              }
            })
          ).then((results) => {
            const newDict = { ...translatedTraits };
            results.forEach((r) => {
              if (r) newDict[r.cacheKey] = { name: r.ptName, desc: r.ptDesc };
            });
            setTranslatedTraits(newDict);
            setIsTranslatingTraits(false);
          });
        }
      }
    }
  }, [charData.race, charData.ruleset]);

  // Tradução automática on-the-fly de características de antecedente (Background)
  useEffect(() => {
    if (!charData.background || charData.background === 'custom') {
      setTranslatedBg({
        id: null,
        traits: [],
        ideals: [],
        bonds: [],
        flaws: [],
      });
      return;
    }

    if (charLanguage !== 'pt') {
      setTranslatedBg({
        id: null,
        traits: [],
        ideals: [],
        bonds: [],
        flaws: [],
      });
      return;
    }

    // Identificar ID mapeado no banco estático
    const bgId = charData.background.toLowerCase();
    let mappedId = bgId;
    if (bgId.includes('acolyte')) mappedId = 'acolyte';
    else if (bgId.includes('artisan')) mappedId = 'artisan';
    else if (bgId.includes('charlatan')) mappedId = 'charlatan';
    else if (bgId.includes('criminal')) mappedId = 'criminal';
    else if (bgId.includes('entertainer')) mappedId = 'entertainer';
    else if (bgId.includes('farmer')) mappedId = 'farmer';
    else if (bgId.includes('guard')) mappedId = 'guard';
    else if (bgId.includes('guide')) mappedId = 'guide';
    else if (bgId.includes('hermit')) mappedId = 'hermit';
    else if (bgId.includes('merchant')) mappedId = 'merchant';
    else if (bgId.includes('noble')) mappedId = 'noble';
    else if (bgId.includes('sailor')) mappedId = 'sailor';
    else if (bgId.includes('scribe')) mappedId = 'scribe';
    else if (bgId.includes('soldier')) mappedId = 'soldier';
    else if (bgId.includes('wayfarer') || bgId.includes('urchin'))
      mappedId = 'wayfarer';
    else if (bgId.includes('sage')) mappedId = 'sage';

    const dbMatch = CHARACTERISTICS_DB[mappedId];
    if (dbMatch) {
      // Já existe tradução estática impecável no banco
      return;
    }

    // Se caímos aqui, precisamos puxar as características em inglês do SRD e traduzir!
    const SRD = charData.ruleset === '2024' ? SRD2024 : SRD2014;
    const activeBg = SRD.backgrounds[charData.background];

    let rawTraits = [];
    let rawIdeals = [];
    let rawBonds = [];
    let rawFlaws = [];

    const parsed = parseCharacteristicsFromHtml(activeBg?.desc);
    if (parsed) {
      rawTraits = parsed.traits || [];
      rawIdeals = parsed.ideals || [];
      rawBonds = parsed.bonds || [];
      rawFlaws = parsed.flaws || [];
    } else if (activeBg?.characteristics) {
      rawTraits = activeBg.characteristics.traits || [];
      rawIdeals = activeBg.characteristics.ideals || [];
      rawBonds = activeBg.characteristics.bonds || [];
      rawFlaws = activeBg.characteristics.flaws || [];
    } else {
      const alternateSRD = charData.ruleset === '2024' ? SRD2014 : SRD2024;
      const altBg =
        alternateSRD.backgrounds[charData.background] ||
        Object.values(alternateSRD.backgrounds).find(
          (b) => b.name.toLowerCase() === charData.background.toLowerCase()
        );

      const parsedAlt = parseCharacteristicsFromHtml(altBg?.desc);
      if (parsedAlt) {
        rawTraits = parsedAlt.traits || [];
        rawIdeals = parsedAlt.ideals || [];
        rawBonds = parsedAlt.bonds || [];
        rawFlaws = parsedAlt.flaws || [];
      } else if (altBg?.characteristics) {
        rawTraits = altBg.characteristics.traits || [];
        rawIdeals = altBg.characteristics.ideals || [];
        rawBonds = altBg.characteristics.bonds || [];
        rawFlaws = altBg.characteristics.flaws || [];
      }
    }

    if (
      rawTraits.length > 0 ||
      rawIdeals.length > 0 ||
      rawBonds.length > 0 ||
      rawFlaws.length > 0
    ) {
      if (translatedBg.id === charData.background) return;

      setIsTranslatingBg(true);

      const translateArray = async (arr) => {
        return Promise.all(
          arr.map(async (str) => {
            try {
              const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(str)}`;
              const res = await fetch(url);
              const data = await res.json();
              return data[0].map((item) => item[0]).join('');
            } catch (e) {
              return str;
            }
          })
        );
      };

      Promise.all([
        translateArray(rawTraits),
        translateArray(rawIdeals),
        translateArray(rawBonds),
        translateArray(rawFlaws),
      ]).then(([ptTraits, ptIdeals, ptBonds, ptFlaws]) => {
        setTranslatedBg({
          id: charData.background,
          traits: ptTraits,
          ideals: ptIdeals,
          bonds: ptBonds,
          flaws: ptFlaws,
        });
        setIsTranslatingBg(false);
      });
    }
  }, [charData.background, charLanguage, charData.ruleset]);

  // Enrichment data for races
  const RACE_IMAGES = {
    aarakocra: 'https://5e.tools/img/races/MPMM/Aarakocra.webp',
    aasimar: 'https://5e.tools/img/races/XPHB/Aasimar.webp',
    dragonborn: 'https://5e.tools/img/races/XPHB/Dragonborn.webp',
    dwarf: 'https://5e.tools/img/races/XPHB/Dwarf.webp',
    elf: 'https://5e.tools/img/races/XPHB/Elf.webp',
    gnome: 'https://5e.tools/img/races/XPHB/Gnome.webp',
    'half-elf': 'https://5e.tools/img/races/PHB/Half-Elf.webp',
    'half-orc': 'https://5e.tools/img/races/PHB/Half-Orc.webp',
    halfling: 'https://5e.tools/img/races/XPHB/Halfling.webp',
    human: 'https://5e.tools/img/races/XPHB/Human.webp',
    tiefling: 'https://5e.tools/img/races/XPHB/Tiefling.webp',
    orc: 'https://5e.tools/img/races/XPHB/Orc.webp',
    tabaxi: 'https://5e.tools/img/races/MPMM/Tabaxi.webp',
    goliath: 'https://5e.tools/img/races/XPHB/Goliath.webp',
  };

  const TRAITS_PT = {
    Darkvision:
      'Você pode enxergar na penumbra a até 18 metros como se fosse luz plena, e no escuro como se fosse penumbra.',
    'Fey Ancestry':
      'Você tem vantagem nos testes de resistência para não ser enfeitiçado e magias não podem colocá-lo para dormir.',
    Trance:
      'Elfos não precisam dormir. Em vez disso, meditam profundamente por 4 horas.',
    'Keen Senses': 'Você tem proficiência na perícia Percepção.',
    'Dwarven Resilience':
      'Você tem vantagem em testes contra veneno e resistência a dano de veneno.',
    'Dwarven Combat Training':
      'Você tem proficiência com machados de batalha, machadinhas, martelos leves e de guerra.',
    'Tool Proficiency':
      'Você ganha proficiência com as ferramentas de artesão de sua escolha.',
    Stonecunning:
      'O dobro do bônus de proficiência em testes de História relacionados a trabalhos em pedra.',
    Lucky:
      'Quando rolar 1 no d20 (ataque, teste ou resistência), pode rolar novamente.',
    Brave: 'Vantagem em testes de resistência contra ficar apavorado.',
    'Halfling Nimbleness':
      'Pode passar pelo espaço de criaturas maiores que você.',
    'Draconic Ancestry':
      'Ancestralidade dracônica define sua arma de sopro e resistência.',
    'Breath Weapon':
      'Exala energia destrutiva (Dano e área dependem da ancestralidade).',
    'Damage Resistance': 'Resistência ao dano associado à ancestralidade.',
    'Hellish Resistance': 'Resistência a dano de fogo.',
    'Infernal Legacy':
      'Truque Taumaturgia. Acesso a Repreensão Infernal (nv 3) e Escuridão (nv 5).',
    'Relentless Endurance':
      'Ao cair a 0 PV (não morte instantânea), cai para 1 PV (1/descanso longo).',
    'Savage Attacks':
      'Em acertos críticos com ataques corpo a corpo, rola um dado extra de dano.',
    Flight:
      'Deslocamento de voo igual ao de caminhada (não utilizável com armadura pesada ou média).',
    Talons: 'Ataque desarmado causa 1d6 + For de dano cortante.',
    'Wind Caller': 'Lufada de Vento no nv 3 (1/descanso longo).',
    'Celestial Resistance': 'Resistência a dano necrótico e radiante.',
    'Healing Hands':
      'Ação: toca a criatura e cura PV igual ao seu nível (1/descanso longo).',
    'Light Bearer': 'Truque Luz.',
  };

  const getEnrichedRace = (raceId, baseRace) => {
    if (!baseRace) return null;
    const enriched = { ...baseRace };

    // Limpa o nome para a URL (ex: "Astral Elf" -> "Astral%20Elf") e garante Capitalização
    const cleanName = baseRace.name
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('%20');

    // Tenta pegar a imagem predefinida. Se não tiver, usa a URL padrão do XPHB
    enriched.imageUrl =
      RACE_IMAGES[raceId] ||
      `https://5e.tools/img/races/XPHB/${cleanName}.webp`;
    enriched.cleanName = cleanName; // Guarda para o fallback

    if (enriched.traits) {
      enriched.traits = enriched.traits.map((t) => {
        if (typeof t === 'string') {
          return {
            name: t,
            desc:
              TRAITS_PT[t] ||
              'A tradução completa deste talento será adicionada em breve à base de dados.',
          };
        }
        return {
          name: t.name,
          desc: TRAITS_PT[t.name] || t.desc,
        };
      });
    }
    const __speedNorm=parseFloat(enriched.speed?.walk??enriched.speed); enriched.speed=(!__speedNorm||__speedNorm<=3)?'9m':(__speedNorm>15?Math.round(__speedNorm*0.3)+'m':__speedNorm+'m'); return enriched;
  };

  // Helpers ------------------------------------------------------------
  const hasSpellcasting = (className) => {
    if (!className) return false;
    const lower = className.toLowerCase();
    // Classes que NÃO possuem conjuração de magias por padrão no D&D 5e:
    const nonSpellcasters = [
      'barbarian',
      'fighter',
      'rogue',
      'monk',
      'bárbaro',
      'guerreiro',
      'ladino',
      'monge',
    ];
    return !nonSpellcasters.includes(lower);
  };

  const SKILL_TRANSLATIONS = {
    acrobatics: 'Acrobacia',
    'animal handling': 'Adestrar Animais',
    arcana: 'Arcanismo',
    athletics: 'Atletismo',
    deception: 'Enganação',
    history: 'História',
    insight: 'Intuição',
    intimidation: 'Intimidação',
    investigation: 'Investigação',
    medicine: 'Medicina',
    nature: 'Natureza',
    perception: 'Percepção',
    performance: 'Atuação',
    persuasion: 'Persuasão',
    religion: 'Religião',
    'sleight of hand': 'Prestidigitação',
    stealth: 'Furtividade',
    survival: 'Sobrevivência',
  };

  const translateSkill = (skillStr) => {
    if (!skillStr) return '';
    const cleaned = skillStr
      .replace(/Skill:\s*/i, '')
      .replace(/Perícia:\s*/i, '')
      .trim()
      .toLowerCase();
    return (
      SKILL_TRANSLATIONS[cleaned] ||
      cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
    );
  };

  const getClassEquipment = (className) => {
    const lower = className?.toLowerCase();
    switch (lower) {
      case 'barbarian':
        return [
          'Machado de Batalha {E}',
          'Machadinha de Arremesso {E}',
          'Machadinha de Arremesso',
          'Pacote de Explorador',
          'Azagaia',
          'Azagaia',
          'Azagaia',
          'Azagaia',
        ];
      case 'bard':
        return [
          'Rapieira {E}',
          'Instrumento Musical (Alaúde) {E}',
          'Armadura de Couro (CA:11) {E}',
          'Adaga',
          'Pacote de Artista',
        ];
      case 'cleric':
        return [
          'Maça {E}',
          'Cota de Escamas (CA:14) {E}',
          'Besta Leve',
          'Escudo (CA:+2) {E}',
          'Símbolo Sagrado {E}',
          'Pacote de Sacerdote',
        ];
      case 'druid':
        return [
          'Cimitarra {E}',
          'Escudo (CA:+2) {E}',
          'Armadura de Couro (CA:11) {E}',
          'Foco Druídico {E}',
          'Pacote de Explorador',
        ];
      case 'fighter':
        return [
          'Cota de Malha (CA:16) {E}',
          'Espada Longa {E}',
          'Escudo (CA:+2) {E}',
          'Besta Leve',
          'Pacote de Masmorra',
        ];
      case 'monk':
        return ['Espada Curta {E}', 'Pacote de Explorador', '10x Dardos'];
      case 'paladin':
        return [
          'Espada Longa {E}',
          'Escudo (CA:+2) {E}',
          'Azagaia',
          'Azagaia',
          'Azagaia',
          'Azagaia',
          'Azagaia',
          'Pacote de Explorador',
          'Cota de Malha (CA:16) {E}',
          'Símbolo Sagrado',
        ];
      case 'ranger':
        return [
          'Armadura de Couro Batido (CA:12) {E}',
          'Espada Curta {E}',
          'Espada Curta',
          'Pacote de Explorador',
          'Arco Longo {E}',
        ];
      case 'rogue':
        return [
          'Rapieira {E}',
          'Arco Curto {E}',
          'Pacote de Explorador',
          'Armadura de Couro (CA:11) {E}',
          'Adaga {E}',
          'Adaga',
          'Ferramentas de Ladrão',
        ];
      case 'sorcerer':
        return [
          'Besta Leve',
          'Foco Arcano {E}',
          'Pacote de Explorador',
          'Adaga {E}',
          'Adaga',
        ];
      case 'warlock':
        return [
          'Besta Leve',
          'Foco Arcano {E}',
          'Pacote de Masmorra',
          'Armadura de Couro (CA:11) {E}',
          'Adaga {E}',
          'Adaga',
        ];
      case 'wizard':
        return [
          'Bordão {E}',
          'Foco Arcano {E}',
          'Pacote de Estudioso',
          'Grimório',
        ];
      default:
        return ['Roupas comuns {E}', 'Algumas moedas'];
    }
  };

  const getBackgroundEquipmentText = (backgroundId, SRD) => {
    if (!backgroundId || backgroundId === 'custom')
      return ['Kit de ferramentas, roupas e itens de lore.'];
    const bg = SRD.backgrounds[backgroundId];
    if (!bg) return [];

    const translations = {
      acolyte: [
        'Símbolo Sagrado',
        'Livro de Preces',
        '5x Varetas de Incenso',
        'Vestes de Vestuário',
        '15 PO',
      ],
      criminal: ['Pé de Cabra', 'Roupas Comuns Escuras', 'Algibeira com 15 PO'],
      entertainer: [
        'Instrumento Musical',
        'Favor de Admirador',
        'Roupas de Artista',
        '15 PO',
      ],
      folk_hero: [
        'Ferramentas de Artesão',
        'Pá de Ferro',
        'Vaso de Argila',
        'Roupas Comuns',
        '10 PO',
      ],
      noble: [
        'Anel de Sinete',
        'Pergaminho de Linhagem',
        'Roupas Finas',
        'Algibeira com 25 PO',
      ],
      sage: [
        'Tinteiro',
        'Pena',
        'Faca Pequena',
        'Carta de Colega',
        'Roupas Comuns',
        '10 PO',
      ],
      soldier: [
        'Insígnia de Patente',
        'Troféu de Inimigo',
        'Jogo de Cartas (ou Dados)',
        'Roupas Comuns',
        '10 PO',
      ],
      urchin: [
        'Faca Pequena',
        'Mapa da Cidade Natal',
        'Rato de Estimação',
        'Roupas Comuns',
        '10 PO',
      ],
    };

    return (
      translations[backgroundId.toLowerCase()] || [
        'Itens iniciais e vestes do antecedente',
        'Algibeira com 10 PO',
      ]
    );
  };

  const SIMPLE_WEAPONS = [
    { value: 'Adaga', label: 'Adaga (1d4 perfurante, leve, arremesso)' },
    { value: 'Azagaia', label: 'Azagaia (1d6 perfurante, arremesso)' },
    { value: 'Besta Leve', label: 'Besta Leve (1d8 perfurante, duas mãos)' },
    { value: 'Bordão', label: 'Bordão (1d6 concussivo, versátil)' },
    {
      value: 'Clava Grande',
      label: 'Clava Grande (1d8 concussivo, duas mãos)',
    },
    { value: 'Dardo', label: 'Dardo (1d4 perfurante, arremesso)' },
    { value: 'Lança', label: 'Lança (1d6 perfurante, versátil)' },
    {
      value: 'Machadinha',
      label: 'Machadinha (1d6 cortante, leve, arremesso)',
    },
    {
      value: 'Martelo Leve',
      label: 'Martelo Leve (1d4 concussivo, leve, arremesso)',
    },
    { value: 'Maça', label: 'Maça (1d6 concussivo)' },
    { value: 'Arco Curto', label: 'Arco Curto (1d6 perfurante, duas mãos)' },
    { value: 'Foice', label: 'Foice (1d4 cortante, leve)' },
    { value: 'Funda', label: 'Funda (1d4 concussivo)' },
  ];

  const MARTIAL_WEAPONS = [
    {
      value: 'Espada Longa',
      label: 'Espada Longa (1d8 cortante, versátil)',
    },
    { value: 'Rapieira', label: 'Rapieira (1d8 perfurante, acuidade)' },
    {
      value: 'Espada Grande',
      label: 'Espada Grande (2d6 cortante, duas mãos)',
    },
    {
      value: 'Machado de Batalha',
      label: 'Machado de Batalha (1d8 cortante, versátil)',
    },
    {
      value: 'Martelo de Guerra',
      label: 'Martelo de Guerra (1d8 concussivo, versátil)',
    },
    {
      value: 'Alabarda',
      label: 'Alabarda (1d10 cortante, alcance, duas mãos)',
    },
    {
      value: 'Cimitarra',
      label: 'Cimitarra (1d6 cortante, leve, acuidade)',
    },
    { value: 'Chicote', label: 'Chicote (1d4 cortante, alcance, acuidade)' },
    { value: 'Glaive', label: 'Glaive (1d10 cortante, alcance, duas mãos)' },
    {
      value: 'Tridente',
      label: 'Tridente (1d6 perfurante, arremesso, versátil)',
    },
    { value: 'Mangual', label: 'Mangual (1d8 concussivo)' },
    { value: 'Maça Estrela', label: 'Maça Estrela (1d8 perfurante)' },
    { value: 'Arco Longo', label: 'Arco Longo (1d8 perfurante, duas mãos)' },
    { value: 'Besta de Mão', label: 'Besta de Mão (1d6 perfurante, leve)' },
    {
      value: 'Besta Pesada',
      label: 'Besta Pesada (1d10 perfurante, duas mãos)',
    },
  ];

  const MUSICAL_INSTRUMENTS = [
    { value: 'Alaúde', label: 'Alaúde' },
    { value: 'Flauta', label: 'Flauta' },
    { value: 'Lira', label: 'Lira' },
    { value: 'Tambor', label: 'Tambor' },
    { value: 'Trombeta', label: 'Trombeta' },
    { value: 'Violino', label: 'Violino' },
    { value: 'Gaita de Foles', label: 'Gaita de Foles' },
  ];

  const ARTISAN_TOOLS = [
    { value: 'Ferramentas de Ferreiro', label: 'Ferramentas de Ferreiro' },
    {
      value: 'Ferramentas de Marceneiro',
      label: 'Ferramentas de Marceneiro',
    },
    { value: 'Ferramentas de Alfaiate', label: 'Ferramentas de Alfaiate' },
    {
      value: 'Ferramentas de Alquimista',
      label: 'Ferramentas de Alquimista',
    },
    { value: 'Ferramentas de Pedreiro', label: 'Ferramentas de Pedreiro' },
    { value: 'Ferramentas de Oleiro', label: 'Ferramentas de Oleiro' },
    { value: 'Utensílios de Calígrafo', label: 'Utensílios de Calígrafo' },
    { value: 'Utensílios de Cozinheiro', label: 'Utensílios de Cozinheiro' },
    { value: 'Ferramentas de Coureiro', label: 'Ferramentas de Coureiro' },
  ];

  const renderInteractiveEquipmentItem = (eq, uniqueKey) => {
    const currentChoice = charData.selectedEquips?.[uniqueKey] || '';
    const equipmentName = eq.replace(/\s*\{E\}/g, '').trim();
    const equipmentStatus = eq.includes('{E}') ? ' (Equipado)' : '';

    const handleSelectEquip = (key, val) => {
      setCharData((prev) => ({
        ...prev,
        selectedEquips: {
          ...(prev.selectedEquips || {}),
          [key]: val,
        },
      }));
    };

    if (eq.includes('Arma Simples')) {
      return (
        <li
          key={uniqueKey}
          className={
            'flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 animate-fade-in'
          }
        >
          <span
            className={
              'text-slate-400 text-[10px] font-bold uppercase tracking-wider'
            }
          >
            <span className={'inline-flex items-center gap-2'}>
              <img loading="lazy" decoding="async"
                src={getItemImage(currentChoice || equipmentName)}
                alt={currentChoice || equipmentName}
                className={'w-5 h-5 object-contain'}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/icons/bau.webp';
                }}
              />
              {equipmentName + equipmentStatus}
            </span>
          </span>
          <select
            value={currentChoice}
            onChange={(e) => handleSelectEquip(uniqueKey, e.target.value)}
            className={
              'bg-slate-950 border border-slate-800 rounded p-1.5 text-white text-xs outline-none focus:border-amber-500 w-full font-medium'
            }
          >
            <option key={'default-simple'} value={''}>
              {'-- Escolha uma Arma Simples --'}
            </option>
            {SIMPLE_WEAPONS.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </li>
      );
    }

    if (eq.includes('Arma Marcial')) {
      return (
        <li
          key={uniqueKey}
          className={
            'flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 animate-fade-in'
          }
        >
          <span
            className={
              'text-slate-400 text-[10px] font-bold uppercase tracking-wider'
            }
          >
            <span className={'inline-flex items-center gap-2'}>
              <img loading="lazy" decoding="async"
                src={getItemImage(currentChoice || equipmentName)}
                alt={currentChoice || equipmentName}
                className={'w-5 h-5 object-contain'}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/icons/bau.webp';
                }}
              />
              {equipmentName + equipmentStatus}
            </span>
          </span>
          <select
            value={currentChoice}
            onChange={(e) => handleSelectEquip(uniqueKey, e.target.value)}
            className={
              'bg-slate-950 border border-slate-800 rounded p-1.5 text-white text-xs outline-none focus:border-amber-500 w-full font-medium'
            }
          >
            <option key={'default-martial'} value={''}>
              {'-- Escolha uma Arma Marcial --'}
            </option>
            {MARTIAL_WEAPONS.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </li>
      );
    }

    if (eq.includes('Instrumento Musical')) {
      return (
        <li
          key={uniqueKey}
          className={
            'flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 animate-fade-in'
          }
        >
          <span
            className={
              'text-slate-400 text-[10px] font-bold uppercase tracking-wider'
            }
          >
            <span className={'inline-flex items-center gap-2'}>
              <img loading="lazy" decoding="async"
                src={getItemImage(currentChoice || equipmentName)}
                alt={currentChoice || equipmentName}
                className={'w-5 h-5 object-contain'}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/icons/bau.webp';
                }}
              />
              {equipmentName + equipmentStatus}
            </span>
          </span>
          <select
            value={currentChoice}
            onChange={(e) => handleSelectEquip(uniqueKey, e.target.value)}
            className={
              'bg-slate-950 border border-slate-800 rounded p-1.5 text-white text-xs outline-none focus:border-amber-500 w-full font-medium'
            }
          >
            <option key={'default-music'} value={''}>
              {'-- Escolha um Instrumento --'}
            </option>
            {MUSICAL_INSTRUMENTS.map((ins) => (
              <option key={ins.value} value={ins.value}>
                {ins.label}
              </option>
            ))}
          </select>
        </li>
      );
    }

    if (eq.includes('Ferramentas de Artesão')) {
      return (
        <li
          key={uniqueKey}
          className={
            'flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 animate-fade-in'
          }
        >
          <span
            className={
              'text-slate-400 text-[10px] font-bold uppercase tracking-wider'
            }
          >
            <span className={'inline-flex items-center gap-2'}>
              <img loading="lazy" decoding="async"
                src={getItemImage(currentChoice || equipmentName)}
                alt={currentChoice || equipmentName}
                className={'w-5 h-5 object-contain'}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/icons/bau.webp';
                }}
              />
              {equipmentName + equipmentStatus}
            </span>
          </span>
          <select
            value={currentChoice}
            onChange={(e) => handleSelectEquip(uniqueKey, e.target.value)}
            className={
              'bg-slate-950 border border-slate-800 rounded p-1.5 text-white text-xs outline-none focus:border-amber-500 w-full font-medium'
            }
          >
            <option key={'default-artisan'} value={''}>
              {'-- Escolha uma Ferramenta --'}
            </option>
            {ARTISAN_TOOLS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </li>
      );
    }

    return (
      <li
        key={uniqueKey}
        className={'flex items-center gap-1.5 py-0.5 text-slate-300'}
      >
        <img loading="lazy" decoding="async"
          src={getItemImage(equipmentName)}
          alt={equipmentName}
          className={'w-5 h-5 object-contain'}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/icons/bau.webp';
          }}
        />
        <span>{equipmentName + equipmentStatus}</span>
      </li>
    );
  };

  const buildSheetData = () => {
    const SRD = charData.ruleset === '2024' ? SRD2024 : SRD2014;

    // Safely retrieve custom / SRD objects to prevent homebrew options crashes
    const raceObj =
      charData.race && charData.race !== 'custom'
        ? SRD.races[charData.race]
        : {
            name: charData.customRaceName || 'Raça Personalizada',
            speed: '9m',
            traits: [],
          };
    const classObj =
      charData.className && charData.className !== 'custom'
        ? SRD.classes[charData.className]
        : {
            id: 'custom',
            name: charData.customClassName || 'Classe Personalizada',
            hitDice: charData.customClassHitDice || 'd8',
            savingThrows: ['FOR', 'DES'],
            features: [],
          };
    const bgObj =
      charData.background && charData.background !== 'custom'
        ? SRD.backgrounds[charData.background]
        : {
            name: charData.customBackgroundName || 'Antecedente Personalizado',
          };

    const raceName = raceObj.name || 'Sem raça';
    const className = classObj.name || 'Sem classe';
    const subclassName = charData.subclass
      ? charData.subclass === 'custom'
        ? charData.customSubclassName || 'Subclasse Personalizada'
        : classObj.subclasses?.[charData.subclass]?.name || '---'
      : '---';
    const backgroundName = bgObj.name || 'Sem antecedente';

    // Atributos - Sum of ability scores + origin ability bonuses
    const getAttrVal = (attr) => {
      const base = charData.abilityScores[attr] || 10;
      const bonus = charData.abilityBonuses?.[attr] || 0;
      return (base + bonus).toString();
    };

    const atributos = {
      FOR: getAttrVal('FOR'),
      DES: getAttrVal('DES'),
      CON: getAttrVal('CON'),
      INT: getAttrVal('INT'),
      SAB: getAttrVal('SAB'),
      CAR: getAttrVal('CAR'),
    };

    // Iniciativa based on total DES modifier
    const totalDES = parseInt(atributos.DES) || 10;
    const desMod = Math.floor((totalDES - 10) / 2);
    const iniciativaStr = (desMod >= 0 ? '+' : '') + desMod;

    // HP
    const hpVal = (charData.hp || 10).toString();

    // CA based on class and DES modifier
    let caVal = 10 + desMod;
    const clLower = charData.className?.toLowerCase();
    if (clLower === 'barbarian') {
      const conVal = parseInt(atributos.CON) || 10;
      const conMod = Math.floor((conVal - 10) / 2);
      caVal = 10 + desMod + conMod;
    } else if (clLower === 'monk') {
      const sabVal = parseInt(atributos.SAB) || 10;
      const sabMod = Math.floor((sabVal - 10) / 2);
      caVal = 10 + desMod + sabMod;
    } else if (['fighter', 'paladin', 'cleric'].includes(clLower)) {
      caVal = 16;
    } else if (['rogue', 'bard', 'ranger', 'druid'].includes(clLower)) {
      caVal = 11 + desMod;
    } else if (['wizard', 'sorcerer', 'warlock'].includes(clLower)) {
      caVal = 10 + desMod;
    }

    // Perícias
    const defaultPericias = {
      Acrobacia: { val: '+0', prof: false },
      Arcanismo: { val: '+0', prof: false },
      Atletismo: { val: '+0', prof: false },
      Atuação: { val: '+0', prof: false },
      Enganação: { val: '+0', prof: false },
      Furtividade: { val: '+0', prof: false },
      História: { val: '+0', prof: false },
      Intimidação: { val: '+0', prof: false },
      Intuição: { val: '+0', prof: false },
      Investigação: { val: '+0', prof: false },
      'Lidar com Animais': { val: '+0', prof: false },
      Medicina: { val: '+0', prof: false },
      Natureza: { val: '+0', prof: false },
      Percepção: { val: '+0', prof: false },
      Persuasão: { val: '+0', prof: false },
      Prestidigitação: { val: '+0', prof: false },
      Religião: { val: '+0', prof: false },
      Sobrevivência: { val: '+0', prof: false },
    };

    const attrMap = {
      Acrobacia: 'DES',
      Arcanismo: 'INT',
      Atletismo: 'FOR',
      Atuação: 'CAR',
      Enganação: 'CAR',
      Furtividade: 'DES',
      História: 'INT',
      Intimidação: 'CAR',
      Intuição: 'SAB',
      Investigação: 'INT',
      'Lidar com Animais': 'SAB',
      Medicina: 'SAB',
      Natureza: 'INT',
      Percepção: 'SAB',
      Persuasão: 'CAR',
      Prestidigitação: 'DES',
      Religião: 'INT',
      Sobrevivência: 'SAB',
    };

    const resolvedPericias = { ...defaultPericias };
    Object.keys(resolvedPericias).forEach((skillName) => {
      const attr = attrMap[skillName] || 'FOR';
      const score = parseInt(atributos[attr]) || 10;
      const mod = Math.floor((score - 10) / 2);

      const isTrained = charData.skills.some(
        (s) => translateSkill(s) === skillName
      );
      const pb = isTrained ? 2 : 0;
      const total = mod + pb;

      resolvedPericias[skillName] = {
        val: (total >= 0 ? '+' : '') + total,
        prof: isTrained,
      };
    });

    // Equipamento e PO
    let finalPO = (charData.goldAmount || 0).toString();
    if (charData.equipmentChoice === 'pack') {
      const isNoble = charData.background === 'noble';
      finalPO = isNoble ? '25' : '15';
    }

    let equipList = '';
    const goldWalletString = `Algibeira contendo ${finalPO} PO`;
    if (charData.className && charData.equipmentChoice === 'pack') {
      const standardItems = getClassEquipment(charData.className);
      equipList = [
        ...standardItems.map((item) => {
          const equipmentName = item.replace(/\s*\{E\}/g, '').trim();
          return item.includes('{E}')
            ? `${equipmentName} (Equipado)`
            : equipmentName;
        }),
        goldWalletString,
      ].join(', ');
    } else {
      equipList = goldWalletString;
    }

    if (/escudo|shield/i.test(equipList)) caVal += 2;

    // Magias
    const spellSlots = {
      level_1: { max: 0, used: 0 },
      level_2: { max: 0, used: 0 },
      level_3: { max: 0, used: 0 },
    };

    if (['wizard', 'cleric', 'bard', 'druid', 'sorcerer'].includes(clLower)) {
      spellSlots.level_1.max = 2;
    } else if (clLower === 'warlock') {
      spellSlots.level_1.max = 1;
    }

    const ALIGNMENT_LABELS = {
      LB: 'Leal e Bom',
      NB: 'Neutro e Bom',
      CB: 'Caótico e Bom',
      LN: 'Leal e Neutro',
      N: 'Neutro Absoluto',
      CN: 'Caótico e Neutro',
      LM: 'Leal e Mau',
      NM: 'Neutro e Mau',
      CM: 'Caótico e Mau',
    };
    const alignmentName =
      ALIGNMENT_LABELS[charData.identity.alignment] || 'Neutro Absoluto';

    // Magias
    const spellsByCircle = {};
    (charData.spells || []).forEach((sp) => {
      let lvl = sp.level;
      if (lvl === 'cantrip') lvl = 0;
      lvl = parseInt(lvl) || 0;

      const circleName = lvl === 0 ? 'Círculo 0 (Truques)' : `Círculo ${lvl}`;
      if (!spellsByCircle[circleName]) {
        spellsByCircle[circleName] = [];
      }
      spellsByCircle[circleName].push(sp);
    });

    const finalMagias = {
      temMagia: (charData.spells || []).length > 0,
      slots: {
        'Círculo 1': { max: 0, used: 0 },
        'Círculo 2': { max: 0, used: 0 },
        'Círculo 3': { max: 0, used: 0 },
      },
    };

    if (
      ['wizard', 'cleric', 'bard', 'druid', 'sorcerer'].includes(clLower) ||
      ['mago', 'clérigo', 'bardo', 'druida', 'feiticeiro'].includes(clLower)
    ) {
      finalMagias.slots['Círculo 1'] = { max: 2, used: 0 };
    } else if (clLower === 'warlock' || clLower === 'bruxo') {
      finalMagias.slots['Círculo 1'] = { max: 1, used: 0 };
    }

    Object.keys(spellsByCircle).forEach((circleName) => {
      const spellNames = spellsByCircle[circleName].map((sp) => sp.name);
      while (spellNames.length < 4) {
        spellNames.push('');
      }
      finalMagias[circleName] = spellNames;
    });

    const descricoesMagias = {};
    Object.keys(spellsByCircle).forEach((circleName) => {
      spellsByCircle[circleName].forEach((sp, idx) => {
        descricoesMagias[`spell_desc_${circleName}_${idx}`] =
          `${sp.desc || sp.description || ''}\n\nConjur.: ${sp.castTime || 'Ação'} | Alcance: ${sp.range || '18m'} | Dur.: ${sp.duration || 'Inst.'}`;
        if (sp.damage) {
          descricoesMagias[`spell_damage_${circleName}_${idx}`] = sp.damage;
        }
        if (sp.range || sp.target) {
          descricoesMagias[`spell_format_${circleName}_${idx}`] =
            sp.target || sp.range || 'Alvo Único';
        }
      });
    });

    // Compilation and translation of racial, class, subclass and background features
    const enrichedRace = getEnrichedRace(charData.race, raceObj);
    const racialTraits = enrichedRace?.traits || [];

    const classTraits = [];
    if (classObj.features) {
      classObj.features.forEach((f) => {
        if (f.level <= (charData.level || 1)) classTraits.push(f);
      });
    }

    const subclassTraits = [];
    if (charData.subclass && SUBCLASSES_DETAILS_PT[charData.subclass]) {
      SUBCLASSES_DETAILS_PT[charData.subclass].forEach((feat) => {
        if (feat.level <= (charData.level || 1)) {
          subclassTraits.push({
            name: feat.name,
            desc: feat.desc,
          });
        }
      });
    }

    const allTraits = [
      ...racialTraits,
      ...classTraits,
      ...subclassTraits,
      charData.background
        ? {
            name: `Antecedente: ${backgroundName}`,
            desc: `Bônus e características herdadas de seu antecedente ${backgroundName}.`,
          }
        : null,
    ].filter(Boolean);
    const speed = normalizeSpeedMeters((enrichedRace && enrichedRace.speed) || raceObj.speed);

    const translatedTalentsList = [];
    allTraits.forEach((trait, idx) => {
      const rawName = typeof trait === 'string' ? trait : trait.name;
      const rawDesc =
        typeof trait === 'object'
          ? trait.desc || trait.description || 'Habilidade.'
          : 'Habilidade.';

      // Clean SRD prefixes for accurate translation dictionary matches
      const cleanNameKey = rawName
        .replace('Race: ', '')
        .replace('Class: ', '')
        .trim();
      const translatedName =
        TRAITS_PT[cleanNameKey] ||
        COMMON_TRAIT_NAMES_PT[cleanNameKey] ||
        cleanNameKey;
      const translatedDesc = TRAITS_PT[cleanNameKey + '_desc'] || rawDesc;

      translatedTalentsList.push(translatedName);
      descricoesMagias[`desc_talento_${idx}`] = translatedDesc;
    });

    // Make weapons attack list
    const weaponAttacks = [];
    if (charData.equipmentChoice === 'pack' && charData.className) {
      const items = getClassEquipment(charData.className);
      items.forEach((item) => {
        if (item.includes('{E}')) {
          const lowerName = item.toLowerCase();
          if (
            lowerName.includes('espada') ||
            lowerName.includes('machado') ||
            lowerName.includes('arco') ||
            lowerName.includes('besta') ||
            lowerName.includes('adaga') ||
            lowerName.includes('rapier') ||
            lowerName.includes('maça') ||
            lowerName.includes('cimitarra') ||
            lowerName.includes('bordão') ||
            lowerName.includes('azagaia') ||
            lowerName.includes('rapieira')
          ) {
            const cleanName = item.replace('{E}', '').trim();
            weaponAttacks.push({
              nome: cleanName,
              bonus: iniciativaStr,
              dano:
                lowerName.includes('espada longa') ||
                lowerName.includes('machado de batalha')
                  ? '1d8'
                  : lowerName.includes('adaga')
                    ? '1d4'
                    : '1d6',
              tipo: lowerName.includes('machado')
                ? 'Corte'
                : lowerName.includes('adaga') ||
                    lowerName.includes('arco') ||
                    lowerName.includes('besta')
                  ? 'Perfuração'
                  : 'Golpe',
            });
          }
        }
      });
    }

    const resolvedSalvaguardas = {
      FOR: false,
      DES: false,
      CON: false,
      INT: false,
      SAB: false,
      CAR: false,
    };
    if (classObj && classObj.savingThrows) {
      classObj.savingThrows.forEach((attr) => {
        if (resolvedSalvaguardas[attr] !== undefined) {
          resolvedSalvaguardas[attr] = true;
        }
      });
    }

    return {
      allowEditing: true,
      info: {
        'Nome do Personagem': charData.identity.name.trim() || 'Herói Sem Nome',
        Jogador: charData.identity.playerName?.trim() || '',
        Classe: className,
        Subclasse: subclassName,
        Raça: raceName,
        Gênero: charData.gender === 'female' ? 'Mulher' : 'Homem',
        'Cor da pele':
          CHARACTER_SKIN_TONES.find((tone) => tone.color === charData.skinColor)
            ?.label || 'Personalizada',
        Antecedente: backgroundName,
        Nivel: (charData.level || 1).toString(),
        XP: '0',
        Alinhamento: alignmentName,
        Deslocamento: speed,
      },
      atributos,
      recursos: {
        CA: caVal.toString(),
        Iniciativa: iniciativaStr,
        'PV Máximo': hpVal,
        'PV Atual': hpVal,
        'PV Temporário': '0',
        'PV Perdido': '0',
        Deslocamento: speed,
      },
      ataques: weaponAttacks,
      outros: {
        Talentos: translatedTalentsList,
        PO: finalPO,
        Equipamento: equipList,
        ...descricoesMagias,
      },
      appearance: {
        gender: charData.gender,
        skinColor: charData.skinColor,
      },
      pericias: resolvedPericias,
      magias: finalMagias,
      salvaguardas: resolvedSalvaguardas,
    };
  };

  const roll4d6DropLowest = () => {
    const rolls = Array.from(
      { length: 4 },
      () => Math.floor(Math.random() * 6) + 1
    );
    rolls.sort((a, b) => a - b);
    // drop the lowest
    return rolls.slice(1).reduce((s, r) => s + r, 0);
  };

  const parseCharacteristicsFromHtml = (html) => {
    if (!html) return null;
    try {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;

      const tables = tempDiv.querySelectorAll('table');
      const characteristics = { traits: [], ideals: [], bonds: [], flaws: [] };
      let foundAny = false;

      tables.forEach((table) => {
        const headers = Array.from(table.querySelectorAll('th')).map((th) =>
          th.textContent.toLowerCase()
        );
        const isTrait = headers.some((h) => h.includes('trait'));
        const isIdeal = headers.some((h) => h.includes('ideal'));
        const isBond = headers.some((h) => h.includes('bond'));
        const isFlaw = headers.some((h) => h.includes('flaw'));

        if (isTrait || isIdeal || isBond || isFlaw) {
          const rows = table.querySelectorAll('tbody tr');
          const items = [];
          rows.forEach((row) => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 2) {
              const text = cells[1].textContent.trim();
              if (text) items.push(text);
            }
          });

          if (items.length > 0) {
            foundAny = true;
            if (isTrait) characteristics.traits = items;
            if (isIdeal) characteristics.ideals = items;
            if (isBond) characteristics.bonds = items;
            if (isFlaw) characteristics.flaws = items;
          }
        }
      });

      return foundAny ? characteristics : null;
    } catch (e) {
      console.error('Error parsing characteristics HTML:', e);
      return null;
    }
  };

  const SRD = charData.ruleset === '2024' ? SRD2024 : SRD2014;

  const currentClass = charData.className
    ? charData.className === 'custom'
      ? {
          id: 'custom',
          name: charData.customClassName || 'Classe Personalizada',
          skillsChoices: 2,
          skillsList: [
            'Skill: acrobatics',
            'Skill: arcana',
            'Skill: athletics',
            'Skill: performance',
            'Skill: deception',
            'Skill: stealth',
            'Skill: history',
            'Skill: intimidation',
            'Skill: insight',
            'Skill: investigation',
            'Skill: animal handling',
            'Skill: medicine',
            'Skill: nature',
            'Skill: perception',
            'Skill: persuasion',
            'Skill: sleight of hand',
            'Skill: religion',
            'Skill: survival',
          ],
          hpBase:
            charData.customClassHitDice === 'd6'
              ? 6
              : charData.customClassHitDice === 'd10'
                ? 10
                : charData.customClassHitDice === 'd12'
                  ? 12
                  : 8,
          subclassLevel: 3,
          subclasses: {
            'custom-subclass': {
              id: 'custom-subclass',
              name: '+ Subclasse Personalizada',
            },
          },
        }
      : SRD.classes[charData.className]
    : null;

  // Auto-calculate HP based on level, ruleset and class rules
  useEffect(() => {
    if (!charData.className) return;

    const conModifier = Math.floor((charData.abilityScores.CON - 10) / 2);
    const hpBase = currentClass?.hpBase || 8;
    const level = charData.level || 1;

    if (charData.hpMethod === 'average') {
      const averageGain = Math.floor(hpBase / 2) + 1;
      const totalAverageHp =
        hpBase + conModifier + (level - 1) * (averageGain + conModifier);

      if (charData.hp !== totalAverageHp) {
        setCharData((prev) => ({ ...prev, hp: totalAverageHp }));
      }
    } else if (charData.hpMethod === 'rolled') {
      // If we don't have enough rolled elements, pre-fill them so it doesn't stay 0
      if (hitDiceRolls.length !== level - 1) {
        const newRolls = Array.from(
          { length: level - 1 },
          () => Math.floor(hpBase / 2) + 1
        );
        setHitDiceRolls(newRolls);
        const sumRolls = newRolls.reduce((sum, r) => sum + r, 0);
        const totalRolledHp =
          hpBase + conModifier + sumRolls + (level - 1) * conModifier;
        setCharData((prev) => ({ ...prev, hp: totalRolledHp }));
      } else {
        const sumRolls = hitDiceRolls.reduce((sum, r) => sum + r, 0);
        const totalRolledHp =
          hpBase + conModifier + sumRolls + (level - 1) * conModifier;
        if (charData.hp !== totalRolledHp) {
          setCharData((prev) => ({ ...prev, hp: totalRolledHp }));
        }
      }
    }
  }, [
    charData.hpMethod,
    charData.className,
    charData.level,
    charData.abilityScores.CON,
    hitDiceRolls,
    currentClass?.hpBase,
  ]);

  const canAdvance = (step) => {
    switch (step) {
      case 0:
        return !!charData.ruleset;
      case 1:
        return !!charData.race && (charData.race !== 'custom' || !!(charData.customRaceName || '').trim());
      case 2:
        return !!charData.className;
      case 3:
        return !!currentClass;
      case 5:
        return (
          !!charData.background &&
          charData.skills.length >= (currentClass?.skillsChoices || 0)
        );
      case 6:
        return (
          charData.hpMethod === 'average' ||
          (charData.hpMethod === 'rolled' && typeof charData.hp === 'number')
        );
      case 9:
        return !!charData.identity.name.trim();
      default:
        return true;
    }
  };

  const handleNext = () => {
    setSearchQuery('');
    setCurrentStep((prev) => {
      let next = prev + 1;
      if (next === 7 && !hasSpellcasting(charData.className)) {
        next = 8; // Pula o passo de magias (Passo 7)
      }
      return Math.min(next, STEPS.length);
    });
  };

  const handlePrev = () => {
    setSearchQuery('');
    setCurrentStep((prev) => {
      let next = prev - 1;
      if (next === 7 && !hasSpellcasting(charData.className)) {
        next = 6; // Volta pulando o passo de magias (Passo 7)
      }
      return Math.max(next, 0);
    });
  };

  // --------------------------------------------------------------------
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className={'text-slate-300 animate-fade-in'}>
            <h3 className={'text-xl font-black text-amber-500 mb-4'}>
              {'0. Livro de Regras'}
            </h3>
            <p className={'mb-6'}>
              {
                'Escolha qual edição das regras você deseja usar para este personagem. Isso mudará raças, classes, magias e mecânicas disponíveis.'
              }
            </p>
            <div className={'flex gap-4'}>
              <button
                onClick={() =>
                  setCharData({
                    ...charData,
                    ruleset: '2014',
                    race: null,
                    className: null,
                    background: null,
                    spells: [],
                  })
                }
                className={`p-6 flex-1 border-2 rounded-xl transition-all ${charData.ruleset === '2014' ? 'bg-amber-900/50 border-amber-500 shadow-lg shadow-amber-900/20' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
              >
                <strong className={'text-white text-lg block mb-2'}>
                  {'Legado (2014)'}
                </strong>
                <span className={'text-sm text-slate-400'}>
                  {'Regras base clássicas da 5ª Edição.'}
                </span>
              </button>
              <button
                onClick={() =>
                  setCharData({
                    ...charData,
                    ruleset: '2024',
                    race: null,
                    className: null,
                    background: null,
                    spells: [],
                  })
                }
                className={`p-6 flex-1 border-2 rounded-xl transition-all ${charData.ruleset === '2024' ? 'bg-amber-900/50 border-amber-500 shadow-lg shadow-amber-900/20' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
              >
                <strong className={'text-white text-lg block mb-2'}>
                  {'Atualizado (2024)'}
                </strong>
                <span className={'text-sm text-slate-400'}>
                  {'Regras expandidas e balanceadas (One D&D).'}
                </span>
              </button>
            </div>
          </div>
        );
      case 1:
        return (
          <div
            className={'text-slate-300 animate-fade-in h-full flex flex-col'}
          >
            <h3 className={'text-xl font-black text-amber-500 mb-4'}>
              {'1. Escolha sua Raça'}
            </h3>
            <section
              className={'ccw-appearance-control'}
              aria-label={'Gênero do personagem'}
            >
              {[
                <p className={'ccw-appearance-label'} key={'label'}>
                  {'Gênero do corpo'}
                </p>,
                <div
                  className={'ccw-gender-options'}
                  role={'radiogroup'}
                  aria-label={'Gênero do corpo'}
                  key={'options'}
                >
                  {[
                    { id: 'male', label: 'Homem' },
                    { id: 'female', label: 'Mulher' },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type={'button'}
                      role={'radio'}
                      aria-checked={charData.gender === option.id}
                      className={`ccw-gender-option ${charData.gender === option.id ? 'is-selected' : ''}`}
                      onClick={() =>
                        setCharData((prev) => ({
                          ...prev,
                          gender: option.id,
                        }))
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>,
              ]}
            </section>
            <div className={'ccw-step-cols flex gap-6 h-[500px]'}>
              <div className={'ccw-col-half w-1/2 flex flex-col'}>
                <input
                  type={'text'}
                  placeholder={'Buscar raça...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={
                    'mb-4 p-2 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-amber-500'
                  }
                />
                <div
                  className={
                    'ccw-select-grid overflow-y-auto pr-2 grid grid-cols-2 gap-3 pb-4'
                  }
                >
                  {Object.values(SRD.races)
                    .filter((r) =>
                      r.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((race) => (
                      <button
                        key={race.id}
                        onClick={() =>
                          setCharData({ ...charData, race: race.id })
                        }
                        className={`p-3 border-2 rounded-xl text-left transition-all ${charData.race === race.id ? 'bg-amber-900/50 border-amber-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                      >
                        <strong className={'text-white block truncate'}>
                          {race.name}
                        </strong>
                      </button>
                    ))}
                  <button
                    onClick={() => setCharData({ ...charData, race: 'custom' })}
                    className={`p-3 border-2 rounded-xl text-left transition-all ${charData.race === 'custom' ? 'bg-indigo-900/50 border-indigo-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                  >
                    <strong className={'text-white block'}>
                      {'+ Personalizado'}
                    </strong>
                  </button>
                </div>
              </div>
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 bg-slate-800/50 rounded-xl p-4 border border-slate-700 overflow-y-auto custom-scrollbar'
                }
              >
                {charData.race === 'custom' ? (
                  <div className={'animate-fade-in'}>
                    <label className={'block text-sm text-slate-400 mb-2'}>
                      {'Nome da Raça Personalizada:'}
                    </label>
                    <input
                      type={'text'}
                      value={charData.customRaceName || ''}
                      onChange={(e) =>
                        setCharData({
                          ...charData,
                          customRaceName: e.target.value,
                        })
                      }
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-indigo-500'
                      }
                      placeholder={'Ex: Meio-Dragão'}
                    />
                  </div>
                ) : charData.race ? (
                  (() => {
                    const activeRace = getEnrichedRace(
                      charData.race,
                      SRD.races[charData.race]
                    );
                    return (
                      <div className={'animate-fade-in'}>
                        <div className={'flex justify-between items-start'}>
                          <h4
                            className={'text-2xl font-bold text-amber-500 mb-2'}
                          >
                            {activeRace.name}
                          </h4>
                          {activeRace.imageUrl && (
                            <img loading="lazy" decoding="async"
                              src={activeRace.imageUrl}
                              onError={(e) => {
                                if (e.target.dataset.fallback === 'true') {
                                  e.target.style.display = 'none';
                                  return;
                                }

                                if (!RACE_IMAGES[charData.race]) {
                                  const attempts = parseInt(
                                    e.target.dataset.attempts || '0'
                                  );
                                  const sources = [
                                    'MPMM',
                                    'PHB',
                                    'TCE',
                                    'VRGR',
                                    'EGW',
                                    'AAG',
                                    'LFL',
                                    'SCAG',
                                    'FTD',
                                  ];
                                  if (attempts < sources.length) {
                                    e.target.dataset.attempts = (
                                      attempts + 1
                                    ).toString();
                                    e.target.src = `https://5e.tools/img/races/${sources[attempts]}/${activeRace.cleanName}.webp`;
                                  } else {
                                    e.target.dataset.fallback = 'true';
                                    e.target.src = `https://image.pollinations.ai/prompt/Dungeons%20and%20Dragons%20${activeRace.cleanName}%20character%20portrait%20rpg?width=400&height=400&nologo=true`;
                                  }
                                } else {
                                  e.target.dataset.fallback = 'true';
                                  e.target.src = `https://image.pollinations.ai/prompt/Dungeons%20and%20Dragons%20${activeRace.cleanName}%20character%20portrait%20rpg?width=400&height=400&nologo=true`;
                                }
                              }}
                              className={
                                'w-24 h-24 object-cover rounded-xl border border-slate-700 bg-slate-900/50'
                              }
                            />
                          )}
                        </div>
                        <p
                          className={'text-slate-400 mb-4'}
                        >{`Deslocamento: ${activeRace.speed}`}</p>
                        <h5
                          className={
                            'font-bold text-slate-300 mb-2 flex items-center justify-between'
                          }
                        >
                          {'Características:'}
                          {isTranslatingTraits && (
                            <span
                              className={
                                'text-[10px] text-indigo-400 font-bold uppercase tracking-widest animate-pulse flex items-center gap-1'
                              }
                            >
                              {'✨ Traduzindo IA...'}
                            </span>
                          )}
                        </h5>
                        <ul
                          className={
                            'list-disc pl-5 text-sm space-y-1 text-slate-300'
                          }
                        >
                          {(activeRace.traits || []).map((t) => {
                            const tName = typeof t === 'string' ? t : t.name;
                            const originalDesc =
                              typeof t === 'object' && t.desc ? t.desc : null;
                            const cacheKey = `${charData.race}_${tName}`;

                            const translatedObj =
                              translatedTraits[cacheKey] || {};
                            const finalName =
                              COMMON_TRAIT_NAMES_PT[tName] ||
                              translatedObj.name ||
                              tName;
                            const finalDesc =
                              translatedObj.desc || originalDesc;

                            return (
                              <li key={tName}>
                                <strong className={'text-amber-400'}>
                                  {finalName}
                                </strong>
                                {finalDesc ? (
                                  <div
                                    className={
                                      'text-xs text-slate-400 mt-1 mb-2 leading-relaxed'
                                    }
                                    dangerouslySetInnerHTML={{
                                      __html: finalDesc,
                                    }}
                                  />
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })()
                ) : (
                  <div
                    className={
                      'flex items-center justify-center h-full text-slate-500 text-center p-4'
                    }
                  >
                    {
                      'Selecione uma raça na lista para ver seus detalhes e habilidades.'
                    }
                  </div>
                )}
              </div>
            </div>
            <section
              className={'ccw-skin-control'}
              aria-label={'Cor da pele do personagem'}
            >
              {[
                <div className={'ccw-skin-heading'} key={'heading'}>
                  {[
                    <p className={'ccw-appearance-label'} key={'label'}>
                      {'Cor da pele'}
                    </p>,
                    <span className={'ccw-skin-current'} key={'current'}>
                      {CHARACTER_SKIN_TONES.find(
                        (tone) => tone.color === charData.skinColor
                      )?.label || 'Personalizada'}
                    </span>,
                  ]}
                </div>,
charData.race === 'custom' && (<div className="mb-4"><p className="text-xs font-bold text-amber-200 mb-2">Molde do boneco da raça personalizada</p><div className="flex flex-wrap gap-2">{Object.keys(RACE_MOLD_GROUPS).map((m)=>(<button key={m} type="button" onClick={()=>setCharData(prev=>({...prev,skinColor:((getRaceSkinTones(m)[2]||getRaceSkinTones(m)[0])?.color||prev.skinColor),appearance:{...prev.appearance,raceMold:m,skinColor:((getRaceSkinTones(m)[2]||getRaceSkinTones(m)[0])?.color||prev.appearance.skinColor)}}))} className={`px-3 py-2 rounded-xl text-xs font-bold border ${(charData.appearance?.raceMold||'human')===m?'bg-amber-600 text-white border-amber-300':'bg-slate-800 text-slate-200 border-white/10'}`}>{{human:'Humano',elf:'Elfo',dwarf:'Anão',small:'Pequeno',orc:'Orc',tall:'Alto',dragonkin:'Dracônico',infernal:'Infernal',celestial:'Celestial',avian:'Ave',aquatic:'Aquático',reptilian:'Réptil',beastfolk:'Fera',centaur:'Centauro',construct:'Construto',undead:'Morto-vivo',ooze:'Gosma'}[m]||m}</button>))}</div></div>),
                  <div className={'ccw-skin-palette'}
                  role={'radiogroup'}
                  aria-label={'Paleta de cores da pele'}
                  key={'palette'}
                >
                  {getRaceSkinTones(charData.race === 'custom' ? (charData.appearance?.raceMold || 'human') : charData.race).map((tone) => (
                    <button
                      key={tone.id}
                      type={'button'}
                      role={'radio'}
                      aria-label={`Tom de pele ${tone.label}`}
                      aria-checked={charData.skinColor === tone.color}
                      title={tone.label}
                      className={`ccw-skin-swatch ${charData.skinColor === tone.color ? 'is-selected' : ''}`}
                      onClick={() =>
                        setCharData((prev) => ({
                          ...prev,
                          skinColor: tone.color, appearance:{...(prev.appearance||{}),skinColor:tone.color},
                        }))
                      }
                    >
                      <span
                        className={'ccw-skin-swatch-color'}
                        style={{ backgroundColor: tone.color }}
                      />
                      <span className={'ccw-skin-swatch-label'}>
                        {tone.label}
                      </span>
                    </button>
                  ))}
                </div>,
              ]}
            </section>
          </div>
        );
      case 2: {
        const currentClass = charData.className
          ? charData.className === 'custom'
            ? {
                id: 'custom',
                name: charData.customClassName || 'Classe Personalizada',
                skillsChoices: 2,
                skillsList: [
                  'Skill: acrobatics',
                  'Skill: arcana',
                  'Skill: athletics',
                  'Skill: performance',
                  'Skill: deception',
                  'Skill: stealth',
                  'Skill: history',
                  'Skill: intimidation',
                  'Skill: insight',
                  'Skill: investigation',
                  'Skill: animal handling',
                  'Skill: medicine',
                  'Skill: nature',
                  'Skill: perception',
                  'Skill: persuasion',
                  'Skill: sleight of hand',
                  'Skill: religion',
                  'Skill: survival',
                ],
                hpBase:
                  charData.customClassHitDice === 'd6'
                    ? 6
                    : charData.customClassHitDice === 'd10'
                      ? 10
                      : charData.customClassHitDice === 'd12'
                        ? 12
                        : 8,
                savingThrows: ['FOR', 'DES'],
              }
            : SRD.classes[charData.className]
          : null;
        const level = Math.min(20, Math.max(1, Number(charData.level) || 1));
        const hpBase = currentClass?.hpBase || 8;
        const conModifier = Math.floor((charData.abilityScores.CON - 10) / 2);
        const averageHpGain = Math.floor(hpBase / 2) + 1;
        const estimatedHp =
          hpBase + conModifier + (level - 1) * (averageHpGain + conModifier);
        const proficiencyBonus = Math.floor((level - 1) / 4) + 2;
        const levelFeatures = (currentClass?.features || []).filter(
          (feature) => Number(feature.level ?? feature.lvl) === level
        );
        const levelUnlocks = levelFeatures.map((feature) => {
          const description =
            TRAITS_PT[`${feature.name}_desc`] || feature.desc || '';
          const cleanDescription =
            typeof description === 'string'
              ? description
                  .replace(/<[^>]*>/g, ' ')
                  .replace(/&[^;\s]+;/g, ' ')
                  .replace(/\s+/g, ' ')
                  .trim()
              : '';

          return {
            name: TRAITS_PT[feature.name] || feature.name,
            description:
              cleanDescription.length > 140
                ? `${cleanDescription.slice(0, 137)}...`
                : cleanDescription,
          };
        });
        const hasSubclassFeature = levelFeatures.some((feature) =>
          /subclass|subclasse/i.test(feature.name || '')
        );
        const subclassLevelByClass = {
          cleric: 1,
          druid: 2,
          sorcerer: 1,
          warlock: 1,
          wizard: 2,
        };
        const subclassLevel =
          currentClass?.subclassLevel ||
          (charData.ruleset === '2014'
            ? subclassLevelByClass[charData.className] || 3
            : 3);
        const hasSubclasses =
          Object.keys(currentClass?.subclasses || {}).length > 0;
        if (hasSubclasses && level === subclassLevel && !hasSubclassFeature) {
          levelUnlocks.push({
            name: 'Escolha de subclasse disponível',
            description:
              'Desbloqueia a escolha de uma especialização da classe.',
          });
        }
        const hasAbilityScoreImprovement = levelFeatures.some((feature) =>
          /ability score improvement/i.test(feature.name || '')
        );
        const abilityScoreImprovementLevels = [4, 8, 12, 16, 19];
        const extraAbilityScoreLevels =
          charData.className === 'fighter'
            ? [6, 14]
            : charData.className === 'rogue'
              ? [10]
              : [];
        if (
          charData.ruleset === '2014' &&
          (abilityScoreImprovementLevels.includes(level) ||
            extraAbilityScoreLevels.includes(level)) &&
          !hasAbilityScoreImprovement
        ) {
          levelUnlocks.push({
            name: 'Aumento no Valor de Habilidade ou Talento',
            description: 'Aprimore um atributo ou escolha um talento.',
          });
        }
        if (
          level === 1 &&
          levelUnlocks.length === 0 &&
          charData.ruleset === '2014'
        ) {
          levelUnlocks.push({
            name: 'Características iniciais da classe',
            description: 'Recursos iniciais descritos para esta classe.',
          });
        }
        const updateLevel = (value) => {
          const nextLevel = Math.min(20, Math.max(1, Number(value) || 1));
          if (nextLevel === level) return;
          AudioManager.play('click');
          setCharData((prev) => ({ ...prev, level: nextLevel }));
        };

        return (
          <div
            className={'text-slate-300 animate-fade-in h-full flex flex-col'}
          >
            <h3 className={'text-xl font-black text-amber-500 mb-4'}>
              {'2. Classe e Nível'}
            </h3>
            <div className={'ccw-step-cols flex gap-6 h-[500px]'}>
              <div className={'ccw-col-half w-1/2 flex flex-col'}>
                <input
                  type={'text'}
                  placeholder={'Buscar classe...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={
                    'mb-4 p-2 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-amber-500'
                  }
                />
                <div
                  className={
                    'ccw-select-grid overflow-y-auto pr-2 grid grid-cols-2 gap-3 pb-4'
                  }
                >
                  {Object.values(SRD.classes)
                    .filter((c) =>
                      c.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((cls) => (
                      <button
                        key={cls.id}
                        onClick={() => {
                          AudioManager.play('click');
                          setCharData({
                            ...charData,
                            className: cls.id,
                            level: charData.level || 1,
                          });
                        }}
                        className={`p-3 border-2 rounded-xl text-left transition-all ${charData.className === cls.id ? 'bg-amber-900/50 border-amber-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                      >
                        <strong className={'text-white block truncate'}>
                          {cls.name}
                        </strong>
                      </button>
                    ))}
                  <button
                    onClick={() => {
                      AudioManager.play('click');
                      setCharData({
                        ...charData,
                        className: 'custom',
                        level: charData.level || 1,
                      });
                    }}
                    className={`p-3 border-2 rounded-xl text-left transition-all ${charData.className === 'custom' ? 'bg-indigo-900/50 border-indigo-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                  >
                    <strong className={'text-white block'}>
                      {'+ Personalizado'}
                    </strong>
                  </button>
                </div>
                {charData.className && (
                  <div
                    className={
                      'ccw-level-picker mt-4 pt-4 border-t border-slate-700'
                    }
                  >
                    {[
                      <div className={'ccw-level-picker-heading'}>
                        {[
                          <div>
                            {[
                              <span className={'ccw-level-eyebrow'}>
                                {'Progressão do personagem'}
                              </span>,
                              <p className={'ccw-level-helper'}>
                                {'Arraste, clique ou use as setas do teclado'}
                              </p>,
                            ]}
                          </div>,
                          <span className={'ccw-level-cap'}>
                            {'NÍVEL 1–20'}
                          </span>,
                        ]}
                      </div>,
                      <div className={'ccw-level-readout'}>
                        {[
                          <button
                            type={'button'}
                            className={'ccw-level-neighbor'}
                            disabled={level <= 1}
                            aria-label={
                              level > 1
                                ? `Selecionar nível ${level - 1}`
                                : 'Nível mínimo'
                            }
                            onClick={() => updateLevel(level - 1)}
                          >
                            {[
                              <span>{'ANTERIOR'}</span>,
                              <strong>{level > 1 ? level - 1 : '—'}</strong>,
                            ]}
                          </button>,
                          <div
                            className={'ccw-level-current'}
                            aria-live={'polite'}
                          >
                            {[
                              <span>{'NÍVEL ATUAL'}</span>,
                              <strong>{level}</strong>,
                              <small>{'de 20'}</small>,
                            ]}
                          </div>,
                          <button
                            type={'button'}
                            className={'ccw-level-neighbor'}
                            disabled={level >= 20}
                            aria-label={
                              level < 20
                                ? `Selecionar nível ${level + 1}`
                                : 'Nível máximo'
                            }
                            onClick={() => updateLevel(level + 1)}
                          >
                            {[
                              <span>{'PRÓXIMO'}</span>,
                              <strong>{level < 20 ? level + 1 : '—'}</strong>,
                            ]}
                          </button>,
                        ]}
                      </div>,
                      <input
                        type={'range'}
                        min={1}
                        max={20}
                        step={1}
                        value={level}
                        aria-label={'Nível do personagem'}
                        aria-valuetext={`Nível ${level} de 20`}
                        className={'ccw-level-range'}
                        style={{
                          '--ccw-level-progress': `${((level - 1) / 19) * 100}%`,
                        }}
                        onChange={(event) => updateLevel(event.target.value)}
                      />,
                      <div className={'ccw-level-ticks'} aria-hidden={'true'}>
                        {[1, 5, 10, 15, 20].map((milestone) => (
                          <span
                            key={milestone}
                            className={
                              level >= milestone ? 'is-reached' : undefined
                            }
                          >
                            {milestone}
                          </span>
                        ))}
                      </div>,
                      <div className={'ccw-level-impact'}>
                        {[
                          <div className={'ccw-level-stat'}>
                            {[
                              <span>{'PONTOS DE VIDA'}</span>,
                              <strong>{`${estimatedHp} HP`}</strong>,
                              <small>{'estimativa pela média'}</small>,
                            ]}
                          </div>,
                          <div className={'ccw-level-stat'}>
                            {[
                              <span>{'PROFICIÊNCIA'}</span>,
                              <strong>{`+${proficiencyBonus}`}</strong>,
                              <small>{'bônus do personagem'}</small>,
                            ]}
                          </div>,
                        ]}
                      </div>,
                      <div className={'ccw-level-unlocks'} aria-live={'polite'}>
                        {[
                          <span
                            className={'ccw-level-unlocks-label'}
                          >{`DESTAQUES DO NÍVEL ${level}`}</span>,
                          levelUnlocks.length > 0 ? (
                            <ul>
                              {levelUnlocks.slice(0, 3).map((unlock, index) => (
                                <li key={`${unlock.name}-${index}`}>
                                  {[
                                    <strong>{unlock.name}</strong>,
                                    unlock.description && (
                                      <small>{unlock.description}</small>
                                    ),
                                  ]}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p>
                              {
                                'Nenhuma característica específica deste nível está detalhada para esta classe.'
                              }
                            </p>
                          ),
                        ]}
                      </div>,
                    ]}
                  </div>
                )}
              </div>
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 bg-slate-800/50 rounded-xl p-4 border border-slate-700 overflow-y-auto custom-scrollbar flex flex-col justify-between'
                }
              >
                {charData.className === 'custom' ? (
                  <div className={'animate-fade-in'}>
                    <label className={'block text-sm text-slate-400 mb-2'}>
                      {'Nome da Classe Personalizada:'}
                    </label>
                    <input
                      type={'text'}
                      value={charData.customClassName || ''}
                      onChange={(e) =>
                        setCharData({
                          ...charData,
                          customClassName: e.target.value,
                        })
                      }
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white mb-4 outline-none focus:border-indigo-500'
                      }
                      placeholder={'Ex: Invocador Místico'}
                    />
                    <label className={'block text-sm text-slate-400 mb-2'}>
                      {'Dado de Vida (Hit Dice):'}
                    </label>
                    <select
                      value={charData.customClassHitDice || 'd8'}
                      onChange={(e) =>
                        setCharData({
                          ...charData,
                          customClassHitDice: e.target.value,
                        })
                      }
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-indigo-500'
                      }
                    >
                      {['d6', 'd8', 'd10', 'd12'].map((hd) => (
                        <option key={hd} value={hd}>
                          {hd}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : currentClass ? (
                  <div
                    className={
                      'animate-fade-in flex flex-col justify-between h-full'
                    }
                  >
                    {[
                      <div>
                        {[
                          <div className={'flex justify-between items-start'}>
                            <h4
                              className={
                                'text-2xl font-bold text-amber-500 mb-2'
                              }
                            >
                              {currentClass.name}
                            </h4>
                            {currentClass.imageUrl && (
                              <img loading="lazy" decoding="async"
                                src={currentClass.imageUrl}
                                onError={(e) => {
                                  if (e.target.dataset.fallback === 'true') {
                                    e.target.style.display = 'none';
                                    return;
                                  }
                                  e.target.dataset.fallback = 'true';
                                  const cleanName = currentClass.name
                                    .split(' ')
                                    .join('%20');
                                  e.target.src = `https://image.pollinations.ai/prompt/Dungeons%20and%20Dragons%20${cleanName}%20class%20character%20portrait%20rpg?width=400&height=400&nologo=true`;
                                }}
                                className={
                                  'w-24 h-24 object-cover rounded-xl border border-slate-700 bg-slate-900/50'
                                }
                              />
                            )}
                          </div>,
                          <p
                            className={'text-slate-400 mb-4'}
                          >{`Dado de Vida: ${currentClass.hitDice || `d${currentClass.hpBase}`}`}</p>,
                          <h5 className={'font-bold text-slate-300 mb-1'}>
                            {'Salvaguardas:'}
                          </h5>,
                          <p className={'text-sm text-slate-400 mb-4'}>
                            {(currentClass.savingThrows || []).join(', ')}
                          </p>,
                          <h5
                            className={'font-bold text-slate-300 mb-1'}
                          >{`Perícias (${currentClass.skillsChoices || 2}):`}</h5>,
                          <ul
                            className={
                              'list-disc pl-5 text-sm text-slate-400 space-y-1'
                            }
                          >
                            {(currentClass.skillsList || []).map((sk) => (
                              <li key={sk}>{sk.replace('Skill: ', '')}</li>
                            ))}
                          </ul>,
                        ]}
                      </div>,
                      currentClass.features && (
                        <div
                          className={'mt-4 pt-4 border-t border-slate-700/60'}
                        >
                          {[
                            <h5
                              className={
                                'font-black text-amber-500 text-xs uppercase tracking-widest mb-3 flex items-center justify-between'
                              }
                            >
                              {[
                                <span>
                                  {
                                    '✨ Progressão de Características (Nível 1 a 20)'
                                  }
                                </span>,
                                <span
                                  className={
                                    'text-[10px] text-slate-500 font-bold'
                                  }
                                >
                                  {'Arraste para o lado ↔️'}
                                </span>,
                              ]}
                            </h5>,
                            <div
                              className={
                                'flex gap-3 overflow-x-hidden pb-3 pt-1 custom-scrollbar scroll-smooth'
                              }
                            >
                              {Array.from({ length: 20 }, (_, i) => {
                                const lvl = i + 1;
                                const lvlFeats = (
                                  currentClass.features || []
                                ).filter(
                                  (f) => f.level === lvl || f.lvl === lvl
                                );
                                const isCurrentLvl = charData.level === lvl;

                                return (
                                  <div
                                    key={lvl}
                                    className={`flex-shrink-0 w-[200px] p-3 rounded-xl border-2 transition-all flex flex-col justify-between ${
                                      isCurrentLvl
                                        ? 'bg-amber-900/35 border-amber-500 shadow-md shadow-amber-950/40'
                                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                                    }`}
                                  >
                                    {[
                                      <div
                                        className={
                                          'flex justify-between items-center border-b border-slate-800 pb-1.5 mb-2'
                                        }
                                      >
                                        {[
                                          <span
                                            className={`text-[10px] font-black uppercase tracking-wider ${isCurrentLvl ? 'text-amber-400' : 'text-slate-500'}`}
                                          >{`Nível ${lvl}`}</span>,
                                          isCurrentLvl && (
                                            <span
                                              className={
                                                'text-[8px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-black uppercase'
                                              }
                                            >
                                              {'Ativo'}
                                            </span>
                                          ),
                                        ]}
                                      </div>,
                                      <div
                                        className={
                                          'space-y-2 flex-1 overflow-y-auto max-h-[100px] custom-scrollbar pr-1 text-left'
                                        }
                                      >
                                        {lvlFeats.length === 0 ? (
                                          <span
                                            className={
                                              'text-[10px] text-slate-600 italic block py-4'
                                            }
                                          >
                                            {'Sem novas características'}
                                          </span>
                                        ) : (
                                          lvlFeats.map((f) => {
                                            const translatedName =
                                              TRAITS_PT[f.name] || f.name;
                                            const translatedDesc =
                                              TRAITS_PT[f.name + '_desc'] ||
                                              f.desc ||
                                              'Habilidade de classe.';
                                            return (
                                              <div
                                                key={f.name}
                                                className={
                                                  'group/feat relative'
                                                }
                                              >
                                                {[
                                                  <strong
                                                    className={
                                                      'text-slate-200 text-[10.5px] block font-bold leading-tight'
                                                    }
                                                  >
                                                    {translatedName}
                                                  </strong>,
                                                  <p
                                                    className={
                                                      'text-[9.5px] text-slate-450 leading-relaxed mt-0.5'
                                                    }
                                                  >
                                                    {translatedDesc}
                                                  </p>,
                                                ]}
                                              </div>
                                            );
                                          })
                                        )}
                                      </div>,
                                    ]}
                                  </div>
                                );
                              })}
                            </div>,
                          ]}
                        </div>
                      ),
                    ]}
                  </div>
                ) : (
                  <div
                    className={
                      'flex items-center justify-center h-full text-slate-500 text-center p-4'
                    }
                  >
                    {'Selecione uma classe para ver suas características base.'}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 3: {
        const level3 = Math.min(20, Math.max(1, Number(charData.level) || 1));
        const prof3 = 2 + Math.floor((level3 - 1) / 4);
        const hitDie3 = (currentClass && (currentClass.hitDie || currentClass.hpBase)) || 8;
        const hp3 = hitDie3 + Math.max(0, level3 - 1) * (Math.floor(hitDie3 / 2) + 1);
        const feats3 = ((currentClass && currentClass.features) || []).filter((f) => Number(f.level) === level3);
        const setLevel3 = (v) => setCharData((prev) => ({ ...prev, level: Math.min(20, Math.max(1, Number(v) || 1)) }));
        return (<div className="ccw-level-step">
          <h3 className="ccw-step-title">📈 Nível do personagem</h3>
          <p className="ccw-step-sub">Mova a barra e veja o que você ganha a cada nível em {(currentClass && (currentClass.namePt || currentClass.name)) || "sua classe"}.</p>
          <div className="ccw-level-hero"><span className="ccw-level-big">{level3}</span><input type="range" min="1" max="20" step="1" value={level3} onChange={(e) => setLevel3(e.target.value)} className="ccw-level-range" /></div>
          <div className="ccw-level-stats"><div><span>PV estimado</span><strong>{hp3}</strong></div><div><span>Proficiência</span><strong>+{prof3}</strong></div><div><span>Dado de vida</span><strong>d{hitDie3}</strong></div><div><span>Classe</span><strong>{(currentClass && (currentClass.namePt || currentClass.name)) || "—"}</strong></div></div>
          <h4 className="ccw-level-h4">Você ganha no nível {level3}</h4>
          {feats3.length ? feats3.map((f, i) => (<div key={i} className="ccw-feature-card"><strong>{translateFeatureName(f.name || f.title || "Característica")}</strong>{(f.description || f.desc) ? <p>{cleanFeatureText(f.description || f.desc)}</p> : null}</div>)) : <p className="ccw-step-sub">Nenhuma característica nova neste nível — você ganha PV e avança na progressão.</p>}
          <h4 className="ccw-level-h4">Progressão 1–20 · arraste para o lado</h4>
          <div className="ccw-progression" onPointerDown={(e) => { const el = e.currentTarget; el.dataset.dragX = e.clientX; el.dataset.dragScroll = el.scrollLeft; el.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { const el = e.currentTarget; if (el.dataset.dragX) el.scrollLeft = Number(el.dataset.dragScroll) - (e.clientX - Number(el.dataset.dragX)); }} onPointerUp={(e) => { delete e.currentTarget.dataset.dragX; }} onPointerCancel={(e) => { delete e.currentTarget.dataset.dragX; }}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((lv) => { const fs = ((currentClass && currentClass.features) || []).filter((f) => Number(f.level) === lv); return (<button key={lv} type="button" onClick={() => setLevel3(lv)} className={lv === level3 ? "ccw-prog-card active" : "ccw-prog-card"}><span>Nível {lv}</span><strong>+{2 + Math.floor((lv - 1) / 4)} prof.</strong>{fs.slice(0, 3).map((f, i) => <small key={i}>{translateFeatureName(f.name || f.title || "")}</small>)}</button>); })}
          </div>
        </div>);
      }
      case 4: {
        const getPointBuyCost = (score) => {
          if (score <= 8) return 0;
          if (score === 9) return 1;
          if (score === 10) return 2;
          if (score === 11) return 3;
          if (score === 12) return 4;
          if (score === 13) return 5;
          if (score === 14) return 7;
          if (score >= 15) return 9;
          return 0;
        };
        const totalPointsSpent = Object.values(charData.abilityScores).reduce(
          (acc, val) => acc + getPointBuyCost(val),
          0
        );
        const pointsRemaining = 27 - totalPointsSpent;

        const handleRollAll = () => {
          AudioManager.play('dice');
          const newRolls = [];
          for (let i = 0; i < 6; i++) {
            newRolls.push(roll4d6DropLowest());
          }
          newRolls.sort((a, b) => b - a);
          setRollPool(newRolls);
          setupDnd(newRolls);
        };

        const handleStandardArray = () => {
          AudioManager.play('click');
          const vals = [15, 14, 13, 12, 10, 8];
          setRollPool(vals);
          setCharData({ ...charData, abilityMethod: 'standard' });
          setupDnd(vals);
        };

        const setAbilityMethod = (method) => setCharData((prev) => ({ ...prev, abilityMethod: method }));
        const originApplies = charData.originBonusApplicable !== false && !(charData.raceAbilityBonuses && Object.keys(charData.raceAbilityBonuses).length);
        const roll4d6Top = () => { const d = [0,0,0,0].map(() => 1 + Math.floor(Math.random() * 6)).sort((a, b) => a - b); return d[1] + d[2] + d[3]; };
        const genMethod = (method) => { setAbilityMethod(method); if (method === 'roll8') setupDnd(Array.from({ length: 8 }, roll4d6Top).sort((a, b) => b - a).slice(0, 6)); if (method === '4d6') setupDnd(Array.from({ length: 6 }, roll4d6Top)); };
        const setupDnd = (values) => {
          const items = values.map((v, i) => ({
            id: `dnd-${i}`,
            val: v,
            location: 'pool',
          }));
          setDndItems(items);
          setCharData((prev) => ({
            ...prev,
            abilityScores: { FOR: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8 },
          }));
        };

        const handleDragStart = (e, id) => {
          e.dataTransfer.setData('text/plain', id);
          e.currentTarget.classList.add('opacity-50');
        };

        const handleDragEnd = (e) => {
          e.currentTarget.classList.remove('opacity-50');
        };

        const handleDrop = (e, targetLocation) => {
          e.preventDefault();
          const draggedId = e.dataTransfer.getData('text/plain');
          const draggedItem = dndItems.find((i) => i.id === draggedId);
          if (!draggedItem) return;

          const targetItem = dndItems.find(
            (i) => i.location === targetLocation
          );

          const newDndItems = dndItems.map((item) => {
            if (item.id === draggedId)
              return { ...item, location: targetLocation };
            if (targetItem && item.id === targetItem.id)
              return { ...item, location: draggedItem.location };
            return item;
          });

          setDndItems(newDndItems);

          // Sincronizar com charData
          const newScores = { FOR: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8 };
          newDndItems.forEach((item) => {
            if (item.location !== 'pool') {
              newScores[item.location] = item.val;
            }
          });
          setCharData((prev) => ({ ...prev, abilityScores: newScores }));
        };

        const handleDragOver = (e) => {
          e.preventDefault();
        };

        const ATTR_NAMES = {
          FOR: 'Força',
          DES: 'Destreza',
          CON: 'Constituição',
          INT: 'Inteligência',
          SAB: 'Sabedoria',
          CAR: 'Carisma',
        };

        return (
          <div className={'text-slate-300 animate-fade-in flex flex-col'}>
            <h3
              className={
                'ccw-step-title text-xl font-black text-amber-500 mb-4'
              }
            >
              {'3. Valores de Habilidade'}
            </h3>
            <div className={'ccw-method-btns flex gap-4 mb-6'}>
              <button
                onClick={() => {
                  setCharData({
                    ...charData,
                    abilityMethod: 'pointbuy',
                    abilityScores: {
                      FOR: 8,
                      DES: 8,
                      CON: 8,
                      INT: 8,
                      SAB: 8,
                      CAR: 8,
                    },
                  });
                  setRollPool([]);
                  setDndItems([]);
                }}
                className={`flex-1 py-3 border-2 rounded-xl font-bold transition-all ${charData.abilityMethod === 'pointbuy' ? 'border-amber-500 bg-amber-900/50 shadow-lg shadow-amber-900/20 text-white' : 'bg-slate-800 border-slate-700 hover:border-slate-500 text-slate-400'}`}
              >
                {'Compra de Pontos'}
              </button>
              <button
                onClick={() => {
                  handleStandardArray();
                }}
                className={`flex-1 py-3 border-2 rounded-xl font-bold transition-all ${charData.abilityMethod === 'standard' ? 'border-amber-500 bg-amber-900/50 shadow-lg shadow-amber-900/20 text-white' : 'bg-slate-800 border-slate-700 hover:border-slate-500 text-slate-400'}`}
              >
                {'Valores Padrão'}
              </button>
              <button
                onClick={() => {
                  setCharData({ ...charData, abilityMethod: 'roll' });
                  if (rollPool.length === 0) handleRollAll();
                }}
                className={`flex-1 py-3 border-2 rounded-xl font-bold transition-all ${['roll', 'roll8', '4d6'].includes(charData.abilityMethod) ? 'border-amber-500 bg-amber-900/50 shadow-lg shadow-amber-900/20 text-white' : 'bg-slate-800 border-slate-700 hover:border-slate-500 text-slate-400'}`}
              >
                {'Rolar Dados'}
              </button>
<button type="button" onClick={() => genMethod('roll8')} className={charData.abilityMethod === 'roll8' ? "px-3 py-2 rounded-lg text-sm font-bold bg-amber-500 text-black" : "px-3 py-2 rounded-lg text-sm bg-white/10 text-stone-300"}>🎲 Rola 8, tira os 2 menores</button>,<button type="button" onClick={() => genMethod('4d6')} className={charData.abilityMethod === '4d6' ? "px-3 py-2 rounded-lg text-sm font-bold bg-amber-500 text-black" : "px-3 py-2 rounded-lg text-sm bg-white/10 text-stone-300"}>🎲 4d6 descarta o menor</button>,<p className="text-sm text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">Método ativo: <strong>{{ pointbuy: "Compra de pontos", standard: "Valores padrão", roll: "Rolar dados", roll8: "Rola 8, tira os 2 menores", '4d6': "4d6 descarta o menor" }[charData.abilityMethod] || charData.abilityMethod}</strong> — arraste os valores para redistribuir entre os atributos.</p>,
            </div>
            <div className={'ccw-step-cols flex gap-8'}>
              <div className={'ccw-attrs-grid flex-1 grid grid-cols-2 gap-4'}>
                {Object.keys(charData.abilityScores).map((attr) => {
                  const assignedItem = dndItems.find(
                    (i) => i.location === attr
                  );
        const isDndMode =
                    ['roll', 'roll8', '4d6'].includes(charData.abilityMethod) ||
                    charData.abilityMethod === 'standard';
                  const bonus = charData.abilityBonuses?.[attr] || 0;
                  const totalScore = charData.abilityScores[attr] + bonus;

                  return (
                    <div
                      key={attr}
                      className={`bg-slate-800/50 border-2 ${isDndMode && !assignedItem ? 'border-dashed border-slate-600 bg-slate-800/30' : 'border-slate-700'} rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden transition-all`}
                      onDrop={
                        isDndMode ? (e) => handleDrop(e, attr) : undefined
                      }
                      onDragOver={isDndMode ? handleDragOver : undefined}
                    >
                      <span
                        className={
                          'text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5 pointer-events-none'
                        }
                      >
                        {ATTR_NAMES[attr]}
                      </span>
                      {
                        // Display Origin Bonus badge if any
                        bonus > 0 && (
                          <span
                            className={
                              'absolute top-1 left-2 text-[8px] bg-amber-500 text-slate-950 font-black px-1 py-0.2 rounded-full uppercase'
                            }
                          >{`+${bonus} Origem`}</span>
                        )
                      }
                      {
                        // Remove button for DnD mode
                        isDndMode && assignedItem && (
                          <button
                            onClick={() => {
                              AudioManager.play('click');
                              const newItems = dndItems.map((i) =>
                                i.location === attr
                                  ? { ...i, location: 'pool' }
                                  : i
                              );
                              setDndItems(newItems);
                              const newScores = { ...charData.abilityScores };
                              newScores[attr] = 8;
                              setCharData((prev) => ({
                                ...prev,
                                abilityScores: newScores,
                              }));
                            }}
                            className={
                              'absolute top-1 right-1 text-[8.5px] text-slate-400 hover:text-red-400 bg-slate-900 hover:bg-slate-800 h-4 w-4 rounded-full flex items-center justify-center font-bold'
                            }
                          >
                            {'✕'}
                          </button>
                        )
                      }
                      <div className={'flex flex-col items-center gap-1.5'}>
                        <div className={'flex items-center gap-3'}>
                          {charData.abilityMethod === 'pointbuy' && (
                            <button
                              onClick={() => {
                                AudioManager.play('click');
                                const current = charData.abilityScores[attr];
                                if (current > 8)
                                  setCharData({
                                    ...charData,
                                    abilityScores: {
                                      ...charData.abilityScores,
                                      [attr]: current - 1,
                                    },
                                  });
                              }}
                              className={
                                'w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white hover:bg-slate-600 transition-colors font-bold'
                              }
                            >
                              {'-'}
                            </button>
                          )}
                          {isDndMode ? (
                            // DnD Assigned Block
                            assignedItem ? (
                              <div
                                draggable={true}
                                onDragStart={(e) =>
                                  handleDragStart(e, assignedItem.id)
                                }
                                onDragEnd={handleDragEnd}
                                className={
                                  'w-16 h-16 bg-amber-500 border-2 border-amber-300 rounded-2xl flex items-center justify-center text-2xl font-black text-slate-900 shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-grab active:cursor-grabbing transition-transform hover:scale-105'
                                }
                              >
                                {assignedItem.val}
                              </div>
                            ) : (
                              <div
                                className={
                                  'w-16 h-16 rounded-2xl border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-600 text-sm font-bold'
                                }
                              >
                                {'Solte'}
                              </div>
                            )
                          ) : (
                            <input
                              type={'number'}
                              min={8}
                              max={15}
                              value={charData.abilityScores[attr]}
                              onChange={(e) => {
                                let val = parseInt(e.target.value) || 0;
                                val = Math.max(8, Math.min(15, val));
                                setCharData({
                                  ...charData,
                                  abilityScores: {
                                    ...charData.abilityScores,
                                    [attr]: val,
                                  },
                                });
                              }}
                              className={
                                'w-16 h-16 bg-slate-900 border-2 border-slate-700 rounded-2xl text-center text-2xl font-black text-white outline-none focus:border-amber-500 transition-colors'
                              }
                            />
                          )}
                          {charData.abilityMethod === 'pointbuy' && (
                            <button
                              onClick={() => {
                                AudioManager.play('click');
                                const current = charData.abilityScores[attr];
                                if (
                                  current < 15 &&
                                  pointsRemaining >=
                                    getPointBuyCost(current + 1) -
                                      getPointBuyCost(current)
                                ) {
                                  setCharData({
                                    ...charData,
                                    abilityScores: {
                                      ...charData.abilityScores,
                                      [attr]: current + 1,
                                    },
                                  });
                                }
                              }}
                              className={
                                'w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white hover:bg-slate-600 transition-colors font-bold'
                              }
                            >
                              {'+'}
                            </button>
                          )}
                        </div>
                        {
                          // Quick-assign dropdown for Dnd Mode on mobile
                          isDndMode &&
                            !assignedItem &&
                            dndItems.filter((i) => i.location === 'pool')
                              .length > 0 && (
                              <select
                                value={''}
                                onChange={(e) => {
                                  AudioManager.play('click');
                                  const itemId = e.target.value;
                                  if (itemId) {
                                    const newItems = dndItems.map((i) =>
                                      i.id === itemId
                                        ? { ...i, location: attr }
                                        : i
                                    );
                                    setDndItems(newItems);
                                    const newScores = {
                                      ...charData.abilityScores,
                                    };
                                    newScores[attr] = dndItems.find(
                                      (i) => i.id === itemId
                                    ).val;
                                    setCharData((prev) => ({
                                      ...prev,
                                      abilityScores: newScores,
                                    }));
                                  }
                                }}
                                className={
                                  'bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-indigo-300 outline-none cursor-pointer w-20 text-center'
                                }
                              >
                                {[
                                  <option value={''}>{'Selecionar'}</option>,
                                  ...dndItems
                                    .filter((i) => i.location === 'pool')
                                    .map((item) => (
                                      <option
                                        key={item.id}
                                        value={item.id}
                                      >{`${item.val}`}</option>
                                    )),
                                ]}
                              </select>
                            )
                        }
                      </div>
                      <div
                        className={
                          'absolute bottom-0 w-full text-center bg-slate-950/80 py-0.5 text-[10px] font-bold text-amber-500 pointer-events-none'
                        }
                      >{`Total: ${totalScore} (${Math.floor((totalScore - 10) / 2) >= 0 ? '+' : ''}${Math.floor((totalScore - 10) / 2)})`}</div>
                    </div>
                  );
                })}
              </div>
              <div className={'ccw-side-panel w-1/3 flex flex-col gap-4'}>
                {charData.abilityMethod === 'pointbuy' && (
                  <div
                    className={
                      'bg-slate-800/80 border border-slate-700 rounded-xl p-6 text-center'
                    }
                  >
                    <h4
                      className={
                        'text-slate-400 font-bold mb-2 uppercase text-sm tracking-wider'
                      }
                    >
                      {'Pontos Restantes'}
                    </h4>
                    <div
                      className={`text-5xl font-black ${pointsRemaining === 0 ? 'text-emerald-500' : pointsRemaining < 0 ? 'text-red-500' : 'text-amber-500'}`}
                    >
                      {pointsRemaining}
                    </div>
                    <p className={'text-xs text-slate-500 mt-4'}>
                      {
                        'Todos os atributos começam em 8. Máximo de 15 antes de modificadores raciais.'
                      }
                    </p>
                  </div>
                )}
                {(['roll', 'roll8', '4d6'].includes(charData.abilityMethod) ||
                  charData.abilityMethod === 'standard') && (
                  <div
                    className={
                      'bg-slate-800/80 border border-slate-700 rounded-xl p-6 flex flex-col items-center min-h-[200px]'
                    }
                    onDrop={(e) => handleDrop(e, 'pool')}
                    onDragOver={handleDragOver}
                  >
                    <h4
                      className={
                        'text-slate-400 font-bold mb-4 uppercase text-sm tracking-wider'
                      }
                    >
                      {['roll', 'roll8', '4d6'].includes(charData.abilityMethod)
                        ? 'Valores Rolados'
                        : 'Conjunto Padrão'}
                    </h4>
                    <div
                      className={
                        'flex flex-wrap gap-3 justify-center mb-6 min-h-[50px] w-full bg-slate-900/50 p-3 rounded-xl border border-slate-700/50'
                      }
                    >
                      {dndItems.filter((i) => i.location === 'pool').length ===
                      0 ? (
                        <span
                          className={'text-slate-600 text-sm flex items-center'}
                        >
                          {'Todos os valores distribuídos!'}
                        </span>
                      ) : (
                        dndItems
                          .filter((i) => i.location === 'pool')
                          .map((item) => (
                            <div
                              key={item.id}
                              draggable={true}
                              onDragStart={(e) => handleDragStart(e, item.id)}
                              onDragEnd={handleDragEnd}
                              className={
                                'w-12 h-12 bg-slate-800 border-2 border-indigo-500/50 hover:border-indigo-400 rounded-xl flex items-center justify-center font-black text-indigo-300 shadow-lg cursor-grab active:cursor-grabbing hover:scale-110 transition-transform'
                              }
                            >
                              {item.val}
                            </div>
                          ))
                      )}
                    </div>
                    {['roll', 'roll8', '4d6'].includes(charData.abilityMethod) && (
                      <button
                        onClick={handleRollAll}
                        className={
                          'w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold transition-colors uppercase tracking-widest text-sm'
                        }
                      >
                        {'Rolar Novamente (4d6)'}
                      </button>
                    )}
                    <p
                      className={
                        'text-xs text-slate-500 mt-4 text-center pointer-events-none'
                      }
                    >
                      {
                        'Arraste e solte os valores acima para os espaços de atributos à esquerda.'
                      }
                    </p>
                  </div>
                )}
                <div style={{ display: originApplies ? undefined : 'none' }}                   className={
                    'bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex flex-col gap-3'
                  }
                >
                  {[
                    <h4
                      className={
                        'text-amber-500 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5'
                      }
                    >
                      {'⚡ Bônus de Origem (+2 / +1)'}
                    </h4>,
                    <p className={'text-[10px] text-slate-400 leading-normal'}>
                      {
                        'Escolha onde aplicar seus bônus de criação (+2 em um atributo e +1 em outro) para o cálculo final.'
                      }
                    </p>,

                    <div className={'grid grid-cols-2 gap-3'}>
                      {[
                        <div>
                          {[
                            <label
                              className={
                                'block text-[9px] text-slate-500 font-black uppercase mb-1'
                              }
                            >
                              {'Aplicar +2 em:'}
                            </label>,
                            <select
                              value={
                                Object.entries(
                                  charData.abilityBonuses || {}
                                ).find(([, v]) => v === 2)?.[0] || ''
                              }
                              onChange={(e) => {
                                AudioManager.play('click');
                                const targetAttr = e.target.value;
                                const newBonuses = {
                                  ...charData.abilityBonuses,
                                };
                                // Clear old +2
                                Object.keys(newBonuses).forEach((k) => {
                                  if (newBonuses[k] === 2) newBonuses[k] = 0;
                                });
                                if (targetAttr) {
                                  if (newBonuses[targetAttr] === 1)
                                    newBonuses[targetAttr] = 0;
                                  newBonuses[targetAttr] = 2;
                                }
                                setCharData((prev) => ({
                                  ...prev,
                                  abilityBonuses: newBonuses,
                                }));
                              }}
                              className={
                                'w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white outline-none focus:border-amber-500 cursor-pointer'
                              }
                            >
                              {[
                                <option value={''}>{'Nenhum'}</option>,
                                ...Object.keys(charData.abilityScores).map(
                                  (k) => (
                                    <option
                                      key={k}
                                      value={k}
                                    >{`${ATTR_NAMES[k]} (${k})`}</option>
                                  )
                                ),
                              ]}
                            </select>,
                          ]}
                        </div>,
                        <div>
                          {[
                            <label
                              className={
                                'block text-[9px] text-slate-500 font-black uppercase mb-1'
                              }
                            >
                              {'Aplicar +1 em:'}
                            </label>,
                            <select
                              value={
                                Object.entries(
                                  charData.abilityBonuses || {}
                                ).find(([, v]) => v === 1)?.[0] || ''
                              }
                              onChange={(e) => {
                                AudioManager.play('click');
                                const targetAttr = e.target.value;
                                const newBonuses = {
                                  ...charData.abilityBonuses,
                                };
                                // Clear old +1
                                Object.keys(newBonuses).forEach((k) => {
                                  if (newBonuses[k] === 1) newBonuses[k] = 0;
                                });
                                if (targetAttr) {
                                  if (newBonuses[targetAttr] === 2)
                                    newBonuses[targetAttr] = 0;
                                  newBonuses[targetAttr] = 1;
                                }
                                setCharData((prev) => ({
                                  ...prev,
                                  abilityBonuses: newBonuses,
                                }));
                              }}
                              className={
                                'w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white outline-none focus:border-amber-500 cursor-pointer'
                              }
                            >
                              {[
                                <option value={''}>{'Nenhum'}</option>,
                                ...Object.keys(charData.abilityScores).map(
                                  (k) => (
                                    <option
                                      key={k}
                                      value={k}
                                    >{`${ATTR_NAMES[k]} (${k})`}</option>
                                  )
                                ),
                              ]}
                            </select>,
                          ]}
                        </div>,
                      ]}
                    </div>,

                    charData.race && (
                      <div className={'mt-2 pt-2 border-t border-slate-700/50'}>
                        {[
                          <button
                            onClick={() => {
                              AudioManager.play('click');
                              const bonuses =
                                SRD.races[charData.race]?.bonuses || {};
                              const newScores = { ...charData.abilityScores };
                              let applied = false;
                              Object.entries(bonuses).forEach(([k, v]) => {
                                if (newScores[k] !== undefined) {
                                  newScores[k] = newScores[k] + v;
                                  applied = true;
                                }
                              });
                              if (applied)
                                setCharData({
                                  ...charData,
                                  abilityScores: newScores,
                                });
                              else
                                alert(
                                  'Esta raça não tem bônus predefinidos nesta versão das regras. Adicione manualmente.'
                                );
                            }}
                            className={
                              'w-full py-1.5 bg-amber-600/80 hover:bg-amber-500 text-white rounded-lg font-bold transition-colors text-[10px] uppercase tracking-wider'
                            }
                          >
                            {'Aplicar Bônus Raciais Legados'}
                          </button>,
                        ]}
                      </div>
                    ),
                  ]}
                </div>
              </div>
            </div>
          </div>
        );
      }
      case 5: {
        // Puxa as características com base no idioma e antecedente selecionados
        let bgCharacteristics = {
          traits: [],
          ideals: [],
          bonds: [],
          flaws: [],
        };
        if (charData.background && charData.background !== 'custom') {
          if (
            charLanguage === 'pt' &&
            translatedBg.id === charData.background
          ) {
            bgCharacteristics = translatedBg;
          } else {
            const bgId = charData.background.toLowerCase();
            let mappedId = bgId;
            if (bgId.includes('acolyte')) mappedId = 'acolyte';
            else if (bgId.includes('artisan')) mappedId = 'artisan';
            else if (bgId.includes('charlatan')) mappedId = 'charlatan';
            else if (bgId.includes('criminal')) mappedId = 'criminal';
            else if (bgId.includes('entertainer')) mappedId = 'entertainer';
            else if (bgId.includes('farmer')) mappedId = 'farmer';
            else if (bgId.includes('guard')) mappedId = 'guard';
            else if (bgId.includes('guide')) mappedId = 'guide';
            else if (bgId.includes('hermit')) mappedId = 'hermit';
            else if (bgId.includes('merchant')) mappedId = 'merchant';
            else if (bgId.includes('noble')) mappedId = 'noble';
            else if (bgId.includes('sailor')) mappedId = 'sailor';
            else if (bgId.includes('scribe')) mappedId = 'scribe';
            else if (bgId.includes('soldier')) mappedId = 'soldier';
            else if (bgId.includes('wayfarer') || bgId.includes('urchin'))
              mappedId = 'wayfarer';
            else if (bgId.includes('sage')) mappedId = 'sage';

            const dbMatch = CHARACTERISTICS_DB[mappedId];
            if (dbMatch) {
              bgCharacteristics = {
                traits: dbMatch.traits[charLanguage] || dbMatch.traits.en,
                ideals: dbMatch.ideals[charLanguage] || dbMatch.ideals.en,
                bonds: dbMatch.bonds[charLanguage] || dbMatch.bonds.en,
                flaws: dbMatch.flaws[charLanguage] || dbMatch.flaws.en,
              };
            } else {
              // Tenta achar no SRD ativo e extrair de lá (pelo characteristics ou pela descrição HTML)
              const activeBg = SRD.backgrounds[charData.background];
              const parsedCharacteristics = parseCharacteristicsFromHtml(
                activeBg?.desc
              );

              if (parsedCharacteristics) {
                bgCharacteristics = parsedCharacteristics;
              } else if (activeBg?.characteristics) {
                bgCharacteristics = {
                  traits: activeBg.characteristics.traits || [],
                  ideals: activeBg.characteristics.ideals || [],
                  bonds: activeBg.characteristics.bonds || [],
                  flaws: activeBg.characteristics.flaws || [],
                };
              } else {
                // Tenta achar no SRD alternativo e extrair
                const alternateSRD =
                  charData.ruleset === '2024' ? SRD2014 : SRD2024;
                const altBg =
                  alternateSRD.backgrounds[charData.background] ||
                  Object.values(alternateSRD.backgrounds).find(
                    (b) =>
                      b.name.toLowerCase() === charData.background.toLowerCase()
                  );

                const parsedAltCharacteristics = parseCharacteristicsFromHtml(
                  altBg?.desc
                );
                if (parsedAltCharacteristics) {
                  bgCharacteristics = parsedAltCharacteristics;
                } else if (altBg?.characteristics) {
                  bgCharacteristics = {
                    traits: altBg.characteristics.traits || [],
                    ideals: altBg.characteristics.ideals || [],
                    bonds: altBg.characteristics.bonds || [],
                    flaws: altBg.characteristics.flaws || [],
                  };
                }
              }
            }
          }
        }

        // Fallback genérico se não tiver preenchido
        if (
          !bgCharacteristics.traits ||
          bgCharacteristics.traits.length === 0
        ) {
          bgCharacteristics = {
            traits: GENERIC_CHARACTERISTICS.traits[charLanguage],
            ideals: GENERIC_CHARACTERISTICS.ideals[charLanguage],
            bonds: GENERIC_CHARACTERISTICS.bonds[charLanguage],
            flaws: GENERIC_CHARACTERISTICS.flaws[charLanguage],
          };
        }

        const generateBackgroundCharacteristics = () => {
          const pick = (arr) =>
            arr && arr.length > 0
              ? arr[Math.floor(Math.random() * arr.length)]
              : '';
          setCharData((prev) => ({
            ...prev,
            personalityTraits: pick(bgCharacteristics.traits),
            ideals: pick(bgCharacteristics.ideals),
            bonds: pick(bgCharacteristics.bonds),
            flaws: pick(bgCharacteristics.flaws),
          }));
        };

        return (
          <div
            className={'text-slate-300 animate-fade-in h-full flex flex-col'}
          >
            <h3 className={'text-xl font-black text-amber-500 mb-4'}>
              {'4. Antecedente, Perícias & Personalidade'}
            </h3>
            <div
              className={
                'ccw-step-cols ccw-background-step flex gap-6 h-[520px]'
              }
            >
              <div
                className={
                  'ccw-col-third w-[28%] flex flex-col border-r border-slate-700 pr-4'
                }
              >
                <input
                  type={'text'}
                  placeholder={'Buscar antecedente...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={
                    'mb-4 p-2 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-amber-500 text-sm'
                  }
                />
                <div
                  className={
                    'overflow-y-auto pr-2 flex flex-col gap-3 pb-4 custom-scrollbar'
                  }
                >
                  {Object.values(SRD.backgrounds)
                    .filter((b) =>
                      b.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((bg) => (
                      <button
                        key={bg.id}
                        onClick={() =>
                          setCharData({
                            ...charData,
                            background: bg.id,
                            skills: [],
                          })
                        }
                        className={`p-3 border-2 rounded-xl text-left transition-all ${charData.background === bg.id ? 'bg-amber-900/50 border-amber-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                      >
                        <strong className={'text-white block truncate text-sm'}>
                          {bg.name}
                        </strong>
                      </button>
                    ))}
                  <button
                    onClick={() =>
                      setCharData({
                        ...charData,
                        background: 'custom',
                        skills: [],
                      })
                    }
                    className={`p-3 border-2 rounded-xl text-left transition-all ${charData.background === 'custom' ? 'bg-indigo-900/50 border-indigo-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                  >
                    <strong className={'text-white block text-sm'}>
                      {'+ Personalizado'}
                    </strong>
                  </button>
                </div>
              </div>
              <div
                className={
                  'ccw-col-third w-[32%] flex flex-col gap-4 border-r border-slate-700 pr-4 h-full'
                }
              >
                <div
                  className={
                    'bg-slate-800/50 rounded-xl p-4 border border-slate-700 overflow-y-auto custom-scrollbar flex-none'
                  }
                >
                  {charData.background === 'custom' ? (
                    <div className={'animate-fade-in'}>
                      <label className={'block text-xs text-slate-400 mb-2'}>
                        {'Nome do Antecedente:'}
                      </label>
                      <input
                        type={'text'}
                        value={charData.customBackgroundName || ''}
                        onChange={(e) =>
                          setCharData({
                            ...charData,
                            customBackgroundName: e.target.value,
                          })
                        }
                        className={
                          'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-indigo-500 text-sm'
                        }
                        placeholder={'Ex: Viajante'}
                      />
                    </div>
                  ) : charData.background ? (
                    <div className={'animate-fade-in flex flex-col gap-2.5'}>
                      <h4 className={'text-lg font-bold text-amber-500'}>
                        {SRD.backgrounds[charData.background].name}
                      </h4>
                      {SRD.backgrounds[charData.background].skills &&
                        SRD.backgrounds[charData.background].skills.length >
                          0 && (
                          <div>
                            <h5
                              className={
                                'font-bold text-slate-350 text-xs mb-1'
                              }
                            >
                              {'Perícias Concedidas:'}
                            </h5>
                            <ul
                              className={
                                'list-disc pl-5 text-xs space-y-1 text-slate-400'
                              }
                            >
                              {SRD.backgrounds[charData.background].skills.map(
                                (s) => (
                                  <li key={s}>{translateSkill(s)}</li>
                                )
                              )}
                            </ul>
                          </div>
                        )}
                      {SRD.backgrounds[charData.background].desc && (
                        <div
                          className={
                            'border-t border-slate-700/50 pt-2 flex flex-col gap-2'
                          }
                        >
                          <button
                            onClick={() => setBgDetailsOpen(true)}
                            className={
                              'w-full bg-amber-500 hover:bg-amber-450 text-slate-950 font-black uppercase text-[10px] tracking-wider py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 active:scale-95'
                            }
                          >
                            {'📖 Ver Detalhes & Tabelas'}
                          </button>
                          <p
                            className={
                              'text-[10px] text-slate-400 text-center leading-normal'
                            }
                          >
                            {
                              'Clique para ver todas as características, equipamentos, idiomas e tabelas de lore detalhadas em tela cheia.'
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className={
                        'flex items-center justify-center p-4 text-slate-500 text-center text-xs'
                      }
                    >
                      {'Selecione um antecedente para ver detalhes.'}
                    </div>
                  )}
                </div>
                {
                  // Card inferior: Perícias de Classe (Vertical List - NO TRUNCATION!)
                  charData.className && currentClass && (
                    <div
                      className={
                        'bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex flex-col flex-1 overflow-hidden'
                      }
                    >
                      <p
                        className={
                          'font-bold text-amber-500 mb-2.5 text-xs flex-shrink-0'
                        }
                      >{`Perícias de Classe (${charData.skills.length}/${currentClass.skillsChoices}):`}</p>
                      <div
                        className={
                          'overflow-y-auto pr-2 custom-scrollbar flex-1'
                        }
                      >
                        <div className={'flex flex-col gap-2.5 w-full'}>
                          {(() => {
                            const bgSkills =
                              (charData.background &&
                                SRD.backgrounds[charData.background]?.skills) ||
                              [];
                            const cleanSkillName = (s) =>
                              s
                                .replace(/Skill:\s*/i, '')
                                .replace(/Perícia:\s*/i, '')
                                .trim()
                                .toLowerCase();
                            const isSkillGrantedByBg = (skillStr) => {
                              const cleaned = cleanSkillName(skillStr);
                              return bgSkills.some(
                                (bgS) => cleanSkillName(bgS) === cleaned
                              );
                            };

                            return currentClass.skillsList.map((skill) => {
                              const isGranted = isSkillGrantedByBg(skill);
                              return (
                                <label
                                  key={skill}
                                  className={`flex items-center p-1.5 rounded-lg transition-colors w-full border ${isGranted ? 'bg-amber-950/10 border-amber-500/15 cursor-not-allowed opacity-90' : 'cursor-pointer hover:bg-slate-800/30 border-transparent'}`}
                                >
                                  <input
                                    type={'checkbox'}
                                    checked={
                                      isGranted ||
                                      charData.skills.includes(skill)
                                    }
                                    disabled={
                                      isGranted ||
                                      (!charData.skills.includes(skill) &&
                                        charData.skills.length >=
                                          currentClass.skillsChoices)
                                    }
                                    onChange={(e) => {
                                      if (isGranted) return;
                                      const newSkills = e.target.checked
                                        ? [...charData.skills, skill]
                                        : charData.skills.filter(
                                            (s) => s !== skill
                                          );
                                      setCharData({
                                        ...charData,
                                        skills: newSkills,
                                      });
                                    }}
                                    className={
                                      'mr-3 accent-amber-500 cursor-pointer flex-shrink-0 w-4 h-4'
                                    }
                                  />
                                  <span
                                    className={`text-xs font-medium leading-none ${isGranted || charData.skills.includes(skill) ? 'text-amber-400 font-bold' : 'text-slate-350'}`}
                                  >
                                    {translateSkill(skill)}
                                  </span>
                                  {isGranted && (
                                    <span
                                      className={
                                        'text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-500 font-bold px-1.5 py-0.5 rounded-md ml-auto'
                                      }
                                    >
                                      {'Antecedente'}
                                    </span>
                                  )}
                                </label>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    </div>
                  )
                }
              </div>
              <div
                className={
                  'ccw-col-third w-[40%] flex flex-col bg-slate-800/30 rounded-xl p-4 border border-slate-700 h-full overflow-hidden'
                }
              >
                <div
                  className={
                    'flex justify-between items-center mb-3 flex-shrink-0'
                  }
                >
                  <h4
                    className={
                      'font-black text-amber-500 uppercase tracking-wider text-sm flex items-center gap-1.5'
                    }
                  >
                    {'📜 Personalidade'}
                    {isTranslatingBg && (
                      <span
                        className={
                          'text-[9px] text-indigo-400 font-bold uppercase tracking-widest animate-pulse ml-2'
                        }
                      >
                        {'Traduzindo...'}
                      </span>
                    )}
                  </h4>
                  <div className={'flex gap-1.5 items-center'}>
                    <button
                      onClick={() =>
                        setCharLanguage(charLanguage === 'pt' ? 'en' : 'pt')
                      }
                      title={'Alternar idioma das sugestões (PT-BR / EN)'}
                      className={
                        'text-[10px] bg-slate-800 hover:bg-slate-700 text-amber-500 px-2 py-1 rounded font-bold border border-slate-700 transition-colors cursor-pointer'
                      }
                    >
                      {charLanguage === 'pt' ? 'PT' : 'EN'}
                    </button>
                    <button
                      onClick={generateBackgroundCharacteristics}
                      className={
                        'text-[10px] bg-indigo-650 hover:bg-indigo-550 text-white px-2.5 py-1 rounded font-bold transition-colors cursor-pointer'
                      }
                    >
                      {'🎲 Rolar'}
                    </button>
                  </div>
                </div>
                <div
                  className={
                    'flex bg-slate-900/60 p-1 rounded-xl mb-4 border border-slate-750/50 w-full flex-shrink-0'
                  }
                >
                  {[
                    { id: 'traits', name: 'Traços' },
                    { id: 'ideals', name: 'Ideais' },
                    { id: 'bonds', name: 'Vínculos' },
                    { id: 'flaws', name: 'Defeitos' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveCharTab(tab.id)}
                      className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer text-center ${activeCharTab === tab.id ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md' : 'text-slate-400 hover:text-white'}`}
                    >
                      {tab.name}
                    </button>
                  ))}
                </div>
                {
                  // Conteúdo da Aba Ativa
                  activeCharTab === 'traits' && (
                    <div
                      className={
                        'flex flex-col gap-2 animate-fade-in flex-1 overflow-hidden h-full'
                      }
                    >
                      <label
                        className={
                          'text-[11px] text-slate-400 uppercase font-black tracking-wider'
                        }
                      >
                        {'Traços de Personalidade'}
                      </label>
                      {bgCharacteristics.traits &&
                        bgCharacteristics.traits.length > 0 && (
                          <select
                            onChange={(e) => {
                              if (e.target.value)
                                setCharData({
                                  ...charData,
                                  personalityTraits: e.target.value,
                                });
                            }}
                            value={
                              bgCharacteristics.traits.includes(
                                charData.personalityTraits
                              )
                                ? charData.personalityTraits
                                : ''
                            }
                            className={
                              'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-300 outline-none focus:border-amber-500 transition-colors'
                            }
                          >
                            {[
                              <option
                                key={'default-trait'}
                                value={''}
                                disabled={true}
                              >
                                {'-- Selecionar Traço Sugerido --'}
                              </option>,
                              ...bgCharacteristics.traits.map((t, idx) => (
                                <option
                                  key={idx}
                                  value={t}
                                >{`${idx + 1}. ${t.substring(0, 50)}${t.length > 50 ? '...' : ''}`}</option>
                              )),
                            ]}
                          </select>
                        )}
                      <textarea
                        value={charData.personalityTraits || ''}
                        onChange={(e) =>
                          setCharData({
                            ...charData,
                            personalityTraits: e.target.value,
                          })
                        }
                        placeholder={
                          'Escreva ou selecione os traços de personalidade do seu personagem...'
                        }
                        className={
                          'w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500 resize-none flex-1 mt-1 custom-scrollbar min-h-[160px]'
                        }
                      />
                    </div>
                  )
                }
                {activeCharTab === 'ideals' && (
                  <div
                    className={
                      'flex flex-col gap-2 animate-fade-in flex-1 overflow-hidden h-full'
                    }
                  >
                    <label
                      className={
                        'text-[11px] text-slate-400 uppercase font-black tracking-wider'
                      }
                    >
                      {'Ideais'}
                    </label>
                    {bgCharacteristics.ideals &&
                      bgCharacteristics.ideals.length > 0 && (
                        <select
                          onChange={(e) => {
                            if (e.target.value)
                              setCharData({
                                ...charData,
                                ideals: e.target.value,
                              });
                          }}
                          value={
                            bgCharacteristics.ideals.includes(charData.ideals)
                              ? charData.ideals
                              : ''
                          }
                          className={
                            'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-300 outline-none focus:border-amber-500 transition-colors'
                          }
                        >
                          {[
                            <option
                              key={'default-ideal'}
                              value={''}
                              disabled={true}
                            >
                              {'-- Selecionar Ideal Sugerido --'}
                            </option>,
                            ...bgCharacteristics.ideals.map((t, idx) => (
                              <option
                                key={idx}
                                value={t}
                              >{`${idx + 1}. ${t.substring(0, 50)}${t.length > 50 ? '...' : ''}`}</option>
                            )),
                          ]}
                        </select>
                      )}
                    <textarea
                      value={charData.ideals || ''}
                      onChange={(e) =>
                        setCharData({ ...charData, ideals: e.target.value })
                      }
                      placeholder={
                        'Escreva ou selecione os ideais do seu personagem...'
                      }
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500 resize-none flex-1 mt-1 custom-scrollbar min-h-[160px]'
                      }
                    />
                  </div>
                )}
                {activeCharTab === 'bonds' && (
                  <div
                    className={
                      'flex flex-col gap-2 animate-fade-in flex-1 overflow-hidden h-full'
                    }
                  >
                    <label
                      className={
                        'text-[11px] text-slate-400 uppercase font-black tracking-wider'
                      }
                    >
                      {'Vínculos'}
                    </label>
                    {bgCharacteristics.bonds &&
                      bgCharacteristics.bonds.length > 0 && (
                        <select
                          onChange={(e) => {
                            if (e.target.value)
                              setCharData({
                                ...charData,
                                bonds: e.target.value,
                              });
                          }}
                          value={
                            bgCharacteristics.bonds.includes(charData.bonds)
                              ? charData.bonds
                              : ''
                          }
                          className={
                            'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-300 outline-none focus:border-amber-500 transition-colors'
                          }
                        >
                          {[
                            <option
                              key={'default-bond'}
                              value={''}
                              disabled={true}
                            >
                              {'-- Selecionar Vínculo Sugerido --'}
                            </option>,
                            ...bgCharacteristics.bonds.map((t, idx) => (
                              <option
                                key={idx}
                                value={t}
                              >{`${idx + 1}. ${t.substring(0, 50)}${t.length > 50 ? '...' : ''}`}</option>
                            )),
                          ]}
                        </select>
                      )}
                    <textarea
                      value={charData.bonds || ''}
                      onChange={(e) =>
                        setCharData({ ...charData, bonds: e.target.value })
                      }
                      placeholder={
                        'Escreva ou selecione os vínculos do seu personagem...'
                      }
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500 resize-none flex-1 mt-1 custom-scrollbar min-h-[160px]'
                      }
                    />
                  </div>
                )}
                {activeCharTab === 'flaws' && (
                  <div
                    className={
                      'flex flex-col gap-2 animate-fade-in flex-1 overflow-hidden h-full'
                    }
                  >
                    <label
                      className={
                        'text-[11px] text-slate-400 uppercase font-black tracking-wider'
                      }
                    >
                      {'Defeitos'}
                    </label>
                    {bgCharacteristics.flaws &&
                      bgCharacteristics.flaws.length > 0 && (
                        <select
                          onChange={(e) => {
                            if (e.target.value)
                              setCharData({
                                ...charData,
                                flaws: e.target.value,
                              });
                          }}
                          value={
                            bgCharacteristics.flaws.includes(charData.flaws)
                              ? charData.flaws
                              : ''
                          }
                          className={
                            'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-300 outline-none focus:border-amber-500 transition-colors'
                          }
                        >
                          {[
                            <option
                              key={'default-flaw'}
                              value={''}
                              disabled={true}
                            >
                              {'-- Selecionar Defeito Sugerido --'}
                            </option>,
                            ...bgCharacteristics.flaws.map((t, idx) => (
                              <option
                                key={idx}
                                value={t}
                              >{`${idx + 1}. ${t.substring(0, 50)}${t.length > 50 ? '...' : ''}`}</option>
                            )),
                          ]}
                        </select>
                      )}
                    <textarea
                      value={charData.flaws || ''}
                      onChange={(e) =>
                        setCharData({ ...charData, flaws: e.target.value })
                      }
                      placeholder={
                        'Escreva ou selecione os defeitos do seu personagem...'
                      }
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500 resize-none flex-1 mt-1 custom-scrollbar min-h-[160px]'
                      }
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 6: {
        const conModifier = Math.floor((charData.abilityScores.CON - 10) / 2);
        const hpBase = currentClass?.hpBase || 8;
        const level = charData.level || 1;
        const conModifierText =
          conModifier >= 0 ? `+${conModifier}` : `${conModifier}`;

        // Calculate average HP
        const averageGain = Math.floor(hpBase / 2) + 1;

        // Action to roll hit dice
        const handleRollHitDice = () => {
          if (level <= 1) return;
          AudioManager.play('dice');
          // Roll (level - 1) times 1d[hpBase]
          const rolls = Array.from(
            { length: level - 1 },
            () => Math.floor(Math.random() * hpBase) + 1
          );
          setHitDiceRolls(rolls);
        };

        return (
          <div
            className={'text-slate-300 animate-fade-in h-full flex flex-col'}
          >
            <h3
              className={'text-xl font-black text-amber-500 mb-4 flex-shrink-0'}
            >
              {'5. HP & Subclasse'}
            </h3>
            <div
              className={'ccw-step-cols flex gap-6 h-[400px] overflow-hidden'}
            >
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex flex-col overflow-y-auto custom-scrollbar h-full gap-4'
                }
              >
                <div>
                  <h4 className={'text-base font-bold text-amber-400 mb-1'}>
                    {'Cálculo de Pontos de Vida (HP)'}
                  </h4>
                  <p
                    className={'text-xs text-slate-400'}
                  >{`Seu HP total é calculado com base no nível (${level}), dado de vida da classe (d${hpBase}) e modificador de Constituição (${conModifierText}).`}</p>
                </div>
                <div
                  className={
                    'bg-slate-900/60 p-3 rounded-lg border border-slate-800'
                  }
                >
                  <label
                    className={
                      'block text-xs font-bold text-slate-350 mb-2 uppercase tracking-wider'
                    }
                  >
                    {'Método de Cálculo:'}
                  </label>
                  <div className={'flex gap-3'}>
                    <button
                      onClick={() =>
                        setCharData({ ...charData, hpMethod: 'average' })
                      }
                      className={`flex-1 py-2 px-3 border-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                        charData.hpMethod === 'average'
                          ? 'bg-amber-900/50 border-amber-500 text-amber-400 shadow-md shadow-amber-900/20'
                          : 'bg-slate-900 border-slate-850 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {'🏆 Média Fixa'}
                    </button>
                    <button
                      onClick={() =>
                        setCharData({ ...charData, hpMethod: 'rolled' })
                      }
                      className={`flex-1 py-2 px-3 border-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                        charData.hpMethod === 'rolled'
                          ? 'bg-amber-900/50 border-amber-500 text-amber-400 shadow-md shadow-amber-900/20'
                          : 'bg-slate-900 border-slate-850 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {'🎲 Rolar Dados'}
                    </button>
                  </div>
                </div>
                <div
                  className={
                    'flex-1 bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 flex flex-col justify-between gap-3 min-h-[140px]'
                  }
                >
                  {charData.hpMethod === 'average' ? (
                    <div
                      className={
                        'animate-fade-in text-xs flex flex-col gap-2.5 w-full'
                      }
                    >
                      <div
                        className={
                          'flex justify-between items-center border-b border-slate-800 pb-1.5'
                        }
                      >
                        <span className={'text-slate-400'}>
                          {'Nível 1 (Máximo do Dado):'}
                        </span>
                        <strong
                          className={'text-white'}
                        >{`${hpBase} ${conModifierText} = ${hpBase + conModifier} HP`}</strong>
                      </div>
                      {level > 1 && (
                        <div
                          className={
                            'flex justify-between items-center border-b border-slate-800 pb-1.5'
                          }
                        >
                          <span
                            className={'text-slate-400'}
                          >{`Níveis 2 a ${level} (${level - 1} níveis):`}</span>
                          <strong
                            className={'text-white'}
                          >{`${level - 1} x (Média ${averageGain} + ${conModifierText}) = ${(level - 1) * (averageGain + conModifier)} HP`}</strong>
                        </div>
                      )}
                      <div className={'flex justify-between items-center pt-1'}>
                        <span className={'text-amber-500 font-bold'}>
                          {'Total por Média:'}
                        </span>
                        <strong
                          className={'text-amber-400 text-base'}
                        >{`${charData.hp} HP`}</strong>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={
                        'animate-fade-in text-xs flex flex-col gap-2.5 h-full justify-between w-full'
                      }
                    >
                      <div className={'flex flex-col gap-2'}>
                        <div
                          className={
                            'flex justify-between items-center border-b border-slate-800 pb-1.5'
                          }
                        >
                          <span className={'text-slate-400'}>
                            {'Nível 1 (Fixo):'}
                          </span>
                          <strong
                            className={'text-white'}
                          >{`${hpBase} ${conModifierText} = ${hpBase + conModifier} HP`}</strong>
                        </div>
                        {level > 1 && (
                          <div className={'flex flex-col gap-1.5'}>
                            <div
                              className={'flex justify-between items-center'}
                            >
                              <span
                                className={'text-slate-400'}
                              >{`Rolagens para lvls 2 a ${level} (${level - 1}d${hpBase}):`}</span>
                              <strong
                                className={'text-white'}
                              >{`[ ${hitDiceRolls.join(', ')} ] = ${hitDiceRolls.reduce((sum, r) => sum + r, 0)}`}</strong>
                            </div>
                            <div
                              className={
                                'flex justify-between items-center border-b border-slate-800 pb-1.5'
                              }
                            >
                              <span className={'text-slate-400'}>
                                {'Mod. CON acumulado:'}
                              </span>
                              <strong
                                className={'text-white'}
                              >{`${level - 1} x ${conModifierText} = ${(level - 1) * conModifier}`}</strong>
                            </div>
                          </div>
                        )}
                      </div>
                      {level > 1 && (
                        <button
                          onClick={handleRollHitDice}
                          className={
                            'w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-900/20 active:scale-95 flex items-center justify-center gap-1.5 mt-2'
                          }
                        >
                          {'🎲 Rolar Novos Dados de Vida'}
                        </button>
                      )}
                      <div
                        className={
                          'flex justify-between items-center pt-2 border-t border-slate-800'
                        }
                      >
                        <span className={'text-amber-500 font-bold'}>
                          {'Total Rolado:'}
                        </span>
                        <strong
                          className={'text-amber-400 text-base'}
                        >{`${charData.hp} HP`}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex flex-col overflow-y-auto custom-scrollbar h-full gap-4'
                }
              >
                <div>
                  <h4 className={'text-base font-bold text-amber-400 mb-1'}>
                    {'Especialização de Subclasse'}
                  </h4>
                  <p className={'text-xs text-slate-400'}>
                    {charData.ruleset === '2024'
                      ? 'No D&D 2024, todas as classes escolhem sua subclasse no nível 3 para manter o equilíbrio.'
                      : 'Sua subclasse define suas habilidades de arquétipo especializado.'}
                  </p>
                </div>
                {
                  // Se tiver nível suficiente
                  charData.className &&
                  level >= (currentClass?.subclassLevel || 3) ? (
                    <div className={'flex flex-col gap-3 flex-1 w-full'}>
                      {[
                        <label
                          className={
                            'block text-xs font-bold text-slate-350 uppercase tracking-wider'
                          }
                        >
                          {'Escolha sua Subclasse:'}
                        </label>,
                        <div className={'grid grid-cols-1 gap-2.5'}>
                          {Object.values(currentClass?.subclasses || {}).map(
                            (sc) => (
                              <button
                                key={sc.id}
                                onClick={() => {
                                  AudioManager.play('click');
                                  setCharData({ ...charData, subclass: sc.id });
                                }}
                                className={`p-3.5 border-2 rounded-xl text-left transition-all cursor-pointer flex flex-col ${
                                  charData.subclass === sc.id
                                    ? 'bg-amber-900/50 border-amber-500 shadow-md shadow-amber-900/10'
                                    : 'bg-slate-900 border-slate-850 hover:border-slate-700'
                                }`}
                              >
                                <strong
                                  className={`text-sm font-bold ${charData.subclass === sc.id ? 'text-amber-400' : 'text-white'}`}
                                >
                                  {sc.name}
                                </strong>
                                <span
                                  className={
                                    'text-[10px] text-slate-400 mt-1 leading-normal'
                                  }
                                >
                                  {sc.id === 'custom-subclass'
                                    ? 'Adicione uma subclasse customizada com suas próprias regras.'
                                    : 'Especialização oficial de regras da D&D Beyond.'}
                                </span>
                              </button>
                            )
                          )}
                        </div>,
                        charData.subclass === 'custom-subclass' && (
                          <div
                            className={
                              'mt-2 p-3.5 bg-slate-900 border border-slate-800 rounded-xl animate-fade-in flex flex-col gap-2'
                            }
                          >
                            <label
                              className={
                                'block text-xs font-bold text-slate-400'
                              }
                            >
                              {'Nome da Subclasse Personalizada:'}
                            </label>
                            <input
                              type={'text'}
                              value={charData.customSubclassName || ''}
                              onChange={(e) =>
                                setCharData({
                                  ...charData,
                                  customSubclassName: e.target.value,
                                })
                              }
                              className={
                                'w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none text-xs focus:border-indigo-500'
                              }
                              placeholder={'Ex: Domínio do Tempo'}
                            />
                          </div>
                        ),
                        charData.subclass &&
                          SUBCLASSES_DETAILS_PT[charData.subclass] && (
                            <div
                              className={
                                'mt-4 p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3'
                              }
                            >
                              {[
                                <span
                                  className={
                                    'block text-[10px] font-black text-amber-500 uppercase tracking-widest border-b border-slate-800 pb-1'
                                  }
                                >
                                  {'✨ Linha do Tempo da Subclasse'}
                                </span>,
                                <div
                                  className={
                                    'space-y-2 max-h-[140px] overflow-y-auto custom-scrollbar pr-1'
                                  }
                                >
                                  {SUBCLASSES_DETAILS_PT[charData.subclass].map(
                                    (feat) => (
                                      <div
                                        key={feat.name}
                                        className={
                                          'flex gap-2 text-xs border-l-2 border-indigo-500/50 pl-2 py-0.5'
                                        }
                                      >
                                        {[
                                          <div
                                            className={'flex flex-col flex-1'}
                                          >
                                            {[
                                              <div
                                                className={
                                                  'flex justify-between items-center'
                                                }
                                              >
                                                {[
                                                  <strong
                                                    className={
                                                      'text-slate-200 text-[11px]'
                                                    }
                                                  >
                                                    {feat.name}
                                                  </strong>,
                                                  <span
                                                    className={
                                                      'text-[9px] font-bold text-indigo-400 bg-indigo-950/65 px-1.5 py-0.2 rounded-full'
                                                    }
                                                  >{`Nível ${feat.level}`}</span>,
                                                ]}
                                              </div>,
                                              <p
                                                className={
                                                  'text-[10px] text-slate-400 leading-normal mt-0.5'
                                                }
                                              >
                                                {feat.desc}
                                              </p>,
                                            ]}
                                          </div>,
                                        ]}
                                      </div>
                                    )
                                  )}
                                </div>,
                              ]}
                            </div>
                          ),
                      ]}
                    </div>
                  ) : (
                    <div
                      className={
                        'flex-1 bg-slate-950/20 p-5 rounded-xl border border-slate-800/60 flex flex-col items-center justify-center text-center gap-3 w-full'
                      }
                    >
                      <span className={'text-3xl filter grayscale opacity-70'}>
                        {'🔒'}
                      </span>
                      <h5
                        className={
                          'font-black text-slate-300 text-sm uppercase tracking-wide'
                        }
                      >{`Subclasse Bloqueada (Nível ${level})`}</h5>
                      <p
                        className={
                          'text-xs text-slate-400 max-w-xs leading-relaxed'
                        }
                      >
                        {`Seu personagem é Nível ${level}. No D&D, classes selecionam suas subclasses apenas no `}
                        <strong
                          className={'text-amber-400'}
                        >{`Nível ${currentClass?.subclassLevel || 3}`}</strong>
                        {`. Avance o nível no passo "Classe" para liberar esta escolha!`}
                      </p>
                      {currentClass?.subclasses && (
                        <div
                          className={
                            'w-full mt-2 pt-3 border-t border-slate-800/80 text-left'
                          }
                        >
                          <span
                            className={
                              'block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5'
                            }
                          >
                            {'Subclasses Disponíveis Futuramente:'}
                          </span>
                          <div className={'flex flex-wrap gap-1.5'}>
                            {Object.values(currentClass.subclasses).map(
                              (sc) => (
                                <span
                                  key={sc.id}
                                  className={
                                    'text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700/60'
                                  }
                                >
                                  {sc.name}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                }
              </div>
            </div>
          </div>
        );
      }
      case 7: {
        const className = charData.className || 'Fighter';
        const classTitle = currentClass?.name || 'Classe';
        const bgTitle =
          charData.background === 'custom'
            ? charData.customBackgroundName || 'Antecedente'
            : SRD.backgrounds[charData.background]?.name || 'Antecedente';

        // Define gold formulas per class
        const CLASS_GOLD_FORMULAS = {
          barbarian: { dice: '2d4', mult: 10, pt: '2d4 x 10 PO (20 - 80 PO)' },
          bard: { dice: '5d4', mult: 10, pt: '5d4 x 10 PO (50 - 200 PO)' },
          cleric: { dice: '5d4', mult: 10, pt: '5d4 x 10 PO (50 - 200 PO)' },
          druid: { dice: '2d4', mult: 10, pt: '2d4 x 10 PO (20 - 80 PO)' },
          fighter: { dice: '5d4', mult: 10, pt: '5d4 x 10 PO (50 - 200 PO)' },
          monk: { dice: '5d4', mult: 1, pt: '5d4 PO (5 - 20 PO)' },
          paladin: { dice: '5d4', mult: 10, pt: '5d4 x 10 PO (50 - 200 PO)' },
          ranger: { dice: '5d4', mult: 10, pt: '5d4 x 10 PO (50 - 200 PO)' },
          rogue: { dice: '4d4', mult: 10, pt: '4d4 x 10 PO (40 - 160 PO)' },
          sorcerer: { dice: '3d4', mult: 10, pt: '3d4 x 10 PO (30 - 120 PO)' },
          warlock: { dice: '4d4', mult: 10, pt: '4d4 x 10 PO (40 - 160 PO)' },
          wizard: { dice: '4d4', mult: 10, pt: '4d4 x 10 PO (40 - 160 PO)' },
        };

        const formulaObj = CLASS_GOLD_FORMULAS[className.toLowerCase()] || {
          dice: '4d4',
          mult: 10,
          pt: '4d4 x 10 PO',
        };

        const handleRollGold = () => {
          const [num, sides] = formulaObj.dice.split('d').map(Number);
          const rolls = Array.from(
            { length: num },
            () => Math.floor(Math.random() * sides) + 1
          );
          const sum = rolls.reduce((a, b) => a + b, 0);
          const total = sum * formulaObj.mult;

          setCharData((prev) => ({
            ...prev,
            goldAmount: total,
            goldRollDetails: `[ ${rolls.join(' + ')} ] x ${formulaObj.mult}`,
          }));
        };

        // Compile standard class equipment preview
        const classEquips = getClassEquipment(className);

        // Compile standard background equipment preview
        const bgEquips = getBackgroundEquipmentText(charData.background, SRD);

        return (
          <div
            className={'text-slate-300 animate-fade-in h-full flex flex-col'}
          >
            <h3
              className={'text-xl font-black text-amber-500 mb-4 flex-shrink-0'}
            >
              {'6. Equipamento & Mochila'}
            </h3>
            <div
              className={'ccw-step-cols flex gap-6 h-[400px] overflow-hidden'}
            >
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex flex-col justify-between h-full gap-4'
                }
              >
                <div className={'flex flex-col gap-2'}>
                  <h4 className={'text-base font-bold text-amber-400'}>
                    {'Como deseja obter seu equipamento inicial?'}
                  </h4>
                  <p className={'text-xs text-slate-400 leading-relaxed'}>
                    {
                      'Escolha entre carregar a mochila oficial pré-fabricada de sua classe ou rolar riqueza para comprar suas peças individualmente.'
                    }
                  </p>
                </div>
                <div className={'flex flex-col gap-3 flex-1 justify-center'}>
                  <button
                    onClick={() =>
                      setCharData((prev) => ({
                        ...prev,
                        equipmentChoice: 'pack',
                      }))
                    }
                    className={`p-4 border-2 rounded-xl text-left transition-all cursor-pointer flex items-center gap-4 ${
                      charData.equipmentChoice === 'pack'
                        ? 'bg-amber-900/50 border-amber-500 shadow-md shadow-amber-900/10'
                        : 'bg-slate-900 border-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <img loading="lazy" decoding="async"
                      src={'/icons/mochila.webp'}
                      alt={'Mochila'}
                      className={'w-8 h-8 object-contain'}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = '/icons/bau.webp';
                      }}
                    />
                    <div className={'flex flex-col'}>
                      <strong
                        className={`text-sm font-bold ${charData.equipmentChoice === 'pack' ? 'text-amber-400' : 'text-white'}`}
                      >
                        {'Mochila Completa de Aventuras'}
                      </strong>
                      <span
                        className={
                          'text-[10px] text-slate-400 mt-0.5 leading-normal'
                        }
                      >{`Receba armas, armaduras e o kit padrão da classe ${classTitle}.`}</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setCharData((prev) => ({
                        ...prev,
                        equipmentChoice: 'gold',
                      }));
                      if (!charData.goldAmount) handleRollGold();
                    }}
                    className={`p-4 border-2 rounded-xl text-left transition-all cursor-pointer flex items-center gap-4 ${
                      charData.equipmentChoice === 'gold'
                        ? 'bg-amber-900/50 border-amber-500 shadow-md shadow-amber-900/10'
                        : 'bg-slate-900 border-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <img loading="lazy" decoding="async"
                      src={'/icons/ouro-moedas.webp'}
                      alt={'Ouro'}
                      className={'w-8 h-8 object-contain'}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = '/icons/bau.webp';
                      }}
                    />
                    <div className={'flex flex-col'}>
                      <strong
                        className={`text-sm font-bold ${charData.equipmentChoice === 'gold' ? 'text-amber-400' : 'text-white'}`}
                      >
                        {'Riqueza / Ouro Inicial'}
                      </strong>
                      <span
                        className={
                          'text-[10px] text-slate-400 mt-0.5 leading-normal'
                        }
                      >{`Role dados de riqueza para iniciar com moedas de ouro e comprar suas coisas.`}</span>
                    </div>
                  </button>
                </div>
                <div
                  className={'text-[10px] text-slate-500 italic text-center'}
                >
                  {
                    'Nota: Os equipamentos selecionados serão carregados diretamente na sua ficha final.'
                  }
                </div>
              </div>
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex flex-col h-full overflow-hidden'
                }
              >
                {charData.equipmentChoice === 'pack' ? (
                  <div
                    className={
                      'flex flex-col h-full overflow-hidden animate-fade-in gap-3'
                    }
                  >
                    <div>
                      <h4 className={'text-sm font-bold text-amber-400 mb-0.5'}>
                        {'Conteúdo da Sua Mochila'}
                      </h4>
                      <p
                        className={'text-[10px] text-slate-400'}
                      >{`Itens automáticos que você carrega ao iniciar a campanha como ${classTitle}:`}</p>
                    </div>
                    <div
                      className={
                        'flex-1 overflow-y-auto pr-1.5 custom-scrollbar flex flex-col gap-3'
                      }
                    >
                      <div
                        className={
                          'bg-slate-900/60 p-3 rounded-lg border border-slate-850'
                        }
                      >
                        <span
                          className={
                            'flex items-center gap-2 text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1.5'
                          }
                        >
                          <img loading="lazy" decoding="async"
                            src={getItemImage('Espada')}
                            alt={'Equipamento'}
                            className={'w-4 h-4 object-contain'}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = '/icons/bau.webp';
                            }}
                          />
                          {`Equipamentos de Classe (${classTitle})`}
                        </span>
                        <ul className={'flex flex-col gap-2 pl-1'}>
                          {classEquips.map((eq, i) =>
                            renderInteractiveEquipmentItem(eq, `class-eq-${i}`)
                          )}
                        </ul>
                      </div>
                      <div
                        className={
                          'bg-slate-900/60 p-3 rounded-lg border border-slate-850'
                        }
                      >
                        <span
                          className={
                            'flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1.5'
                          }
                        >
                          <img loading="lazy" decoding="async"
                            src={getItemImage('Livro')}
                            alt={'Antecedente'}
                            className={'w-4 h-4 object-contain'}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = '/icons/bau.webp';
                            }}
                          />
                          {`Equipamentos de Antecedente (${bgTitle})`}
                        </span>
                        <ul className={'flex flex-col gap-2 pl-1'}>
                          {bgEquips.map((eq, i) =>
                            renderInteractiveEquipmentItem(eq, `bg-eq-${i}`)
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={
                      'flex flex-col h-full justify-between animate-fade-in gap-4'
                    }
                  >
                    <div>
                      <h4 className={'text-sm font-bold text-amber-400 mb-0.5'}>
                        {'💰 Rolar Fortuna Inicial'}
                      </h4>
                      <p
                        className={'text-[10px] text-slate-400'}
                      >{`Sua classe de prestígio (${classTitle}) possui a seguinte fórmula de riqueza:`}</p>
                    </div>
                    <div
                      className={
                        'flex-1 bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 flex flex-col justify-center items-center text-center gap-3.5 min-h-[160px]'
                      }
                    >
                      <span
                        className={
                          'text-xs font-bold text-slate-455 uppercase tracking-wider'
                        }
                      >
                        {'Fórmula de Classe:'}
                      </span>
                      <strong className={'text-lg text-indigo-400 font-black'}>
                        {formulaObj.pt}
                      </strong>
                      {charData.goldRollDetails && (
                        <div
                          className={
                            'animate-scale-in text-[10px] text-slate-400 bg-slate-900 border border-slate-850 py-1.5 px-3 rounded-lg font-mono'
                          }
                        >{`Dados: ${charData.goldRollDetails}`}</div>
                      )}
                      <div
                        className={'flex flex-col items-center gap-1.5 mt-1'}
                      >
                        <span
                          className={
                            'text-amber-400 text-3xl font-black font-mono tracking-wide'
                          }
                        >{`${charData.goldAmount || 0} PO`}</span>
                        <span
                          className={
                            'text-[9px] text-slate-500 uppercase tracking-widest'
                          }
                        >
                          {'Peças de Ouro (GP)'}
                        </span>
                      </div>
                      <button
                        onClick={handleRollGold}
                        className={
                          'py-2 px-5 bg-indigo-650 hover:bg-indigo-600 text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-950/30 active:scale-95 flex items-center justify-center gap-1.5'
                        }
                      >
                        {'🎲 Rolar Riqueza da Classe'}
                      </button>
                    </div>
                    <div
                      className={
                        'bg-slate-900/60 p-3 rounded-lg border border-slate-850 flex items-center justify-between'
                      }
                    >
                      <label className={'text-xs font-bold text-slate-400'}>
                        {'Ajustar Ouro Manualmente:'}
                      </label>
                      <input
                        type={'number'}
                        min={0}
                        value={charData.goldAmount || 0}
                        onChange={(e) =>
                          setCharData((prev) => ({
                            ...prev,
                            goldAmount: parseInt(e.target.value) || 0,
                          }))
                        }
                        className={
                          'w-24 bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-center text-white outline-none text-xs font-bold focus:border-indigo-500'
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 8: {
        const SPELL_TRANSLATIONS = {
          'acid-splash': 'Esguicho Ácido',
          'chill-touch': 'Toque Gelado',
          'dancing-lights': 'Luzes Dançantes',
          'fire-bolt': 'Raio de Fogo',
          light: 'Luz',
          'mage-hand': 'Mãos Mágicas',
          mending: 'Consertar',
          message: 'Mensagem',
          'minor-illusion': 'Ilusão Menor',
          'poison-spray': 'Borrifada de Veneno',
          prestidigitation: 'Prestidigitação',
          'ray-of-frost': 'Raio de Gelo',
          'shocking-grasp': 'Toque Chocante',
          'true-strike': 'Golpe Certeiro',
          guidance: 'Orientação',
          resistance: 'Resistência',
          'sacred-flame': 'Chama Sagrada',
          'spare-the-dying': 'Poupar os Moribundos',
          thaumaturgy: 'Taumaturgia',
          'vicious-mockery': 'Zombaria Viciosa',
          'eldritch-blast': 'Rajada Mística',
          'blade-ward': 'Proteção contra Lâminas',
          friends: 'Amigos',
          druidcraft: 'Artifício Druídico',
          'produce-flame': 'Produzir Chama',
          shillelagh: 'Bordão Mágico',
          'thorn-whip': 'Chicote de Espinhos',
          'magic-missile': 'Mísseis Mágicos',
          'cure-wounds': 'Curar Ferimentos',
          'healing-word': 'Palavra Curativa',
          shield: 'Escudo Mágico',
          thunderwave: 'Onda de Trovão',
          sleep: 'Sono',
          identify: 'Identificar',
          'detect-magic': 'Detectar Magia',
          'burning-hands': 'Mãos Ardentes',
          'charm-person': 'Enfeitiçar Pessoa',
          'disguise-self': 'Disfarçar-se',
          'feather-fall': 'Queda Suave',
          'fog-cloud': 'Nuvem de Névoa',
          grease: 'Área Escorregadia',
          'inflict-wounds': 'Infligir Ferimentos',
          bless: 'Bênção',
          command: 'Comando',
          'divine-favor': 'Favor Divino',
          heróism: 'Heroísmo',
          'searing-smite': 'Punição Ardente',
          'wrathful-smite': 'Punição Irada',
          entangle: 'Emaranhar',
          goodberry: 'Fruta de Bom Fruto',
          'hunter-s-mark': 'Marca do Caçador',
          'faerie-fire': 'Fogo Feérico',
          'compelled-duel': 'Duelo Compelido',
          sanctuary: 'Santuário',
          'silent-image': 'Imagem Silenciosa',
          'unseen-servant': 'Servo Invisível',
          'expeditious-retreat': 'Recuo Acelerado',
          'false-life': 'Vida Falsa',
          'mage-armor': 'Armadura Arcana',
          shatter: 'Despedaçar',
          'scorching-ray': 'Raio Ardente',
          'misty-step': 'Passo Nevoado',
          'hold-person': 'Imobilizar Pessoa',
          invisibility: 'Invisibilidade',
          'lesser-restoration': 'Restauração Menor',
          web: 'Teia',
          'mirror-image': 'Reflexos',
          suggestion: 'Sugestão',
          'spiritual-weapon': 'Arma Espiritual',
          aid: 'Ajuda',
          darkness: 'Escuridão',
          'find-steed': 'Encontrar Montaria',
          'heat-metal': 'Aquecer Metal',
          'pass-without-trace': 'Passos Sem Pegadas',
          levitate: 'Levitação',
          knock: 'Arrombar',
          'detect-thoughts': 'Detectar Pensamentos',
          fireball: 'Bola de Fogo',
          'lightning-bolt': 'Relâmpago',
          fly: 'Voo',
          counterspell: 'Contramagia',
          'dispel-magic': 'Dissipar Magia',
          revivify: 'Reviver',
          haste: 'Velocidade',
          slow: 'Lentidão',
          'spirit-guardians': 'Guardiões Espirituais',
          'mass-healing-word': 'Palavra Curativa em Massa',
          tongues: 'Idiomas',
          'water-breathing': 'Respirar na Água',
          'major-image': 'Imagem Maior',
          fear: 'Medo',
          'hypnotic-pattern': 'Padrão Hipnótico',
        };

        const SCHOOL_TRANSLATIONS = {
          Abjuration: 'Abjuração',
          Conjuration: 'Conjuração',
          Divination: 'Adivinhação',
          Enchantment: 'Encantamento',
          Evocation: 'Evocação',
          Illusion: 'Ilusão',
          Necromancy: 'Necromancia',
          Transmutation: 'Transmutação',
        };

        const getSpellcastingDetails = (className) => {
          if (!className) return null;
          const lower = className.toLowerCase();
          const CASTING_DETAILS = {
            wizard: {
              ability: 'INT',
              abilityName: 'Inteligência',
              label: 'Mago',
            },
            mago: {
              ability: 'INT',
              abilityName: 'Inteligência',
              label: 'Mago',
            },
            cleric: {
              ability: 'SAB',
              abilityName: 'Sabedoria',
              label: 'Clérigo',
            },
            clerigo: {
              ability: 'SAB',
              abilityName: 'Sabedoria',
              label: 'Clérigo',
            },
            druid: {
              ability: 'SAB',
              abilityName: 'Sabedoria',
              label: 'Druida',
            },
            druida: {
              ability: 'SAB',
              abilityName: 'Sabedoria',
              label: 'Druida',
            },
            bard: { ability: 'CAR', abilityName: 'Carisma', label: 'Bardo' },
            bardo: { ability: 'CAR', abilityName: 'Carisma', label: 'Bardo' },
            sorcerer: {
              ability: 'CAR',
              abilityName: 'Carisma',
              label: 'Feiticeiro',
            },
            feiticeiro: {
              ability: 'CAR',
              abilityName: 'Carisma',
              label: 'Feiticeiro',
            },
            warlock: { ability: 'CAR', abilityName: 'Carisma', label: 'Bruxo' },
            bruxo: { ability: 'CAR', abilityName: 'Carisma', label: 'Bruxo' },
            paladin: {
              ability: 'CAR',
              abilityName: 'Carisma',
              label: 'Paladino',
            },
            paladino: {
              ability: 'CAR',
              abilityName: 'Carisma',
              label: 'Paladino',
            },
            ranger: {
              ability: 'SAB',
              abilityName: 'Sabedoria',
              label: 'Patrulheiro',
            },
            patrulheiro: {
              ability: 'SAB',
              abilityName: 'Sabedoria',
              label: 'Patrulheiro',
            },
            artificer: {
              ability: 'INT',
              abilityName: 'Inteligência',
              label: 'Artífice',
            },
            artifice: {
              ability: 'INT',
              abilityName: 'Inteligência',
              label: 'Artífice',
            },
          };
          return CASTING_DETAILS[lower] || null;
        };

        const getSpellcastingLimits = (
          className,
          level,
          abilityScores,
          ruleset
        ) => {
          if (!className)
            return { maxCantrips: 0, maxSpells: 0, isCaster: false };
          const lower = className.toLowerCase();

          const getMod = (ability) => {
            const score = abilityScores?.[ability] || 10;
            return Math.floor((score - 10) / 2);
          };

          const intMod = getMod('INT');
          const wisMod = getMod('SAB');
          const chaMod = getMod('CAR');

          let maxCantrips = 0;
          let maxSpells = 0;
          let isCaster = true;

          if (['wizard', 'mago'].includes(lower)) {
            if (level >= 10) maxCantrips = 5;
            else if (level >= 4) maxCantrips = 4;
            else maxCantrips = 3;

            if (ruleset === '2024') {
              const table = [
                4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19,
                20, 21, 22,
              ];
              maxSpells = table[Math.min(level, 20) - 1] || 4;
            } else {
              maxSpells = Math.max(1, intMod + level);
            }
          } else if (['cleric', 'clerigo'].includes(lower)) {
            if (level >= 10) maxCantrips = 5;
            else if (level >= 4) maxCantrips = 4;
            else maxCantrips = 3;

            if (ruleset === '2024') {
              const table = [
                4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19,
                20, 21, 22,
              ];
              maxSpells = table[Math.min(level, 20) - 1] || 4;
            } else {
              maxSpells = Math.max(1, wisMod + level);
            }
          } else if (['druid', 'druida'].includes(lower)) {
            if (level >= 10) maxCantrips = 4;
            else if (level >= 4) maxCantrips = 3;
            else maxCantrips = 2;

            if (ruleset === '2024') {
              const table = [
                4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19,
                20, 21, 22,
              ];
              maxSpells = table[Math.min(level, 20) - 1] || 4;
            } else {
              maxSpells = Math.max(1, wisMod + level);
            }
          } else if (['bard', 'bardo'].includes(lower)) {
            if (level >= 10) maxCantrips = 4;
            else if (level >= 4) maxCantrips = 3;
            else maxCantrips = 2;

            const table = [
              4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22,
              22, 22,
            ];
            maxSpells = table[Math.min(level, 20) - 1] || 4;
          } else if (['sorcerer', 'feiticeiro'].includes(lower)) {
            if (level >= 10) maxCantrips = 6;
            else if (level >= 4) maxCantrips = 5;
            else maxCantrips = 4;

            if (ruleset === '2024') {
              const table = [
                4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19,
                20, 21, 22,
              ];
              maxSpells = table[Math.min(level, 20) - 1] || 4;
            } else {
              const table = [
                2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15,
                15, 15,
              ];
              maxSpells = table[Math.min(level, 20) - 1] || 2;
            }
          } else if (['warlock', 'bruxo'].includes(lower)) {
            if (level >= 10) maxCantrips = 4;
            else if (level >= 4) maxCantrips = 3;
            else maxCantrips = 2;

            const table = [
              2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14,
              15, 15,
            ];
            maxSpells = table[Math.min(level, 20) - 1] || 2;
          } else if (['paladin', 'paladino'].includes(lower)) {
            maxCantrips = ruleset === '2024' ? 2 : 0;
            if (level < 2) {
              maxSpells = 0;
            } else if (ruleset === '2024') {
              const table = [
                0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11,
              ];
              maxSpells = table[Math.min(level, 20) - 1] || 2;
            } else {
              maxSpells = Math.max(1, chaMod + Math.floor(level / 2));
            }
          } else if (['ranger', 'patrulheiro'].includes(lower)) {
            maxCantrips = ruleset === '2024' ? 2 : 0;
            if (level < 2) {
              maxSpells = 0;
            } else {
              const table = [
                0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11,
              ];
              maxSpells = table[Math.min(level, 20) - 1] || 2;
            }
          } else if (['artificer', 'artifice'].includes(lower)) {
            if (level >= 14) maxCantrips = 4;
            else if (level >= 10) maxCantrips = 3;
            else maxCantrips = 2;

            maxSpells = Math.max(1, intMod + Math.floor(level / 2));
          } else {
            isCaster = false;
            maxCantrips = 0;
            maxSpells = 0;
          }

          return { maxCantrips, maxSpells, isCaster };
        };

        const getMaxSpellLevel = (className, level) => {
          if (!className) return 0;
          const lower = className.toLowerCase();

          if (
            [
              'wizard',
              'mago',
              'sorcerer',
              'feiticeiro',
              'cleric',
              'clerigo',
              'druid',
              'druida',
              'bard',
              'bardo',
            ].includes(lower)
          ) {
            if (level >= 17) return 9;
            if (level >= 15) return 8;
            if (level >= 13) return 7;
            if (level >= 11) return 6;
            if (level >= 9) return 5;
            if (level >= 7) return 4;
            if (level >= 5) return 3;
            if (level >= 3) return 2;
            return 1;
          }

          if (['warlock', 'bruxo'].includes(lower)) {
            if (level >= 9) return 5;
            if (level >= 7) return 4;
            if (level >= 5) return 3;
            if (level >= 3) return 2;
            return 1;
          }

          if (
            [
              'paladin',
              'paladino',
              'ranger',
              'patrulheiro',
              'artificer',
              'artifice',
            ].includes(lower)
          ) {
            if (level >= 17) return 5;
            if (level >= 13) return 4;
            if (level >= 9) return 3;
            if (level >= 5) return 2;
            if (level >= 2) return 1;
            return 0;
          }
          return 0;
        };

        const findSpellLevel = (spellId) => {
          if (!spellId) return 1;
          if (SRD.spellsByClass) {
            for (const classSpells of Object.values(SRD.spellsByClass)) {
              for (const [lvl, list] of Object.entries(classSpells || {})) {
                if (Array.isArray(list) && list.some((s) => s.id === spellId)) {
                  return lvl === 'cantrip' ? 0 : parseInt(lvl) || 0;
                }
              }
            }
          }
          if (SRD2014.spellsByClass) {
            for (const classSpells of Object.values(SRD2014.spellsByClass)) {
              for (const [lvl, list] of Object.entries(classSpells || {})) {
                if (Array.isArray(list) && list.some((s) => s.id === spellId)) {
                  return lvl === 'cantrip' ? 0 : parseInt(lvl) || 0;
                }
              }
            }
          }
          return 1;
        };

        const getSpellLevel = (s) => {
          if (s.isCustom) {
            return s.level === 'cantrip' ? 0 : parseInt(s.level) || 0;
          }
          if (s.level !== undefined) {
            return s.level === 'cantrip' ? 0 : parseInt(s.level) || 0;
          }
          return findSpellLevel(s.id);
        };

        const activeClassKey = charData.className
          ? charData.className.toLowerCase()
          : '';
        const casterInfo = getSpellcastingDetails(charData.className);
        const maxSpellLevel = getMaxSpellLevel(
          charData.className,
          charData.level || 1
        );
        const profBonus = Math.floor(((charData.level || 1) - 1) / 4) + 2;

        const limits = getSpellcastingLimits(
          charData.className,
          charData.level || 1,
          charData.abilityScores,
          charData.ruleset
        );

        // Categorize selected spells
        const selectedCantrips = charData.spells.filter(
          (s) => getSpellLevel(s) === 0
        );
        const selectedLevelSpells = charData.spells.filter(
          (s) => getSpellLevel(s) > 0
        );

        let classSpellsObj = SRD.spellsByClass?.[activeClassKey];
        if (
          !classSpellsObj ||
          Object.values(classSpellsObj).every((arr) => !arr || arr.length === 0)
        ) {
          classSpellsObj = SRD2014.spellsByClass?.[activeClassKey] || null;
        }

        // Fix cantrips for classes that might not have them natively but are allowed to pick them
        if (classSpellsObj && limits.maxCantrips > 0) {
          if (
            !classSpellsObj['cantrip'] ||
            classSpellsObj['cantrip'].length === 0
          ) {
            classSpellsObj['cantrip'] =
              SRD.spellsByClass?.cleric?.cantrip ||
              SRD2014.spellsByClass?.cleric?.cantrip ||
              [];
          }
        }

        const getGlobalSpellsList = () => {
          const sourceSpells = SRD2014.spellsByClass;
          const compiled = {};
          Object.values(sourceSpells || {}).forEach((classSpells) => {
            Object.entries(classSpells || {}).forEach(([lvl, list]) => {
              if (!compiled[lvl]) compiled[lvl] = [];
              list.forEach((sp) => {
                if (!compiled[lvl].some((s) => s.id === sp.id)) {
                  compiled[lvl].push(sp);
                }
              });
            });
          });
          return compiled;
        };

        const globalSpells = getGlobalSpellsList();

        let availableSpells = [];
        const currentTabKey = spellLevelTab;

        if (spellScope === 'class' && classSpellsObj) {
          availableSpells = classSpellsObj[currentTabKey] || [];
        } else {
          availableSpells = globalSpells[currentTabKey] || [];
        }

        // Apply search query
        const filteredSpells = availableSpells.filter((sp) => {
          const ptName = SPELL_TRANSLATIONS[sp.id] || sp.name;
          return (
            ptName.toLowerCase().includes(spellSearch.toLowerCase()) ||
            sp.name.toLowerCase().includes(spellSearch.toLowerCase())
          );
        });

        // Stats calculation
        let abilityModifier = 0;
        let abilityScoreVal = 10;
        if (casterInfo) {
          abilityScoreVal = charData.abilityScores[casterInfo.ability] || 10;
          abilityModifier = Math.floor((abilityScoreVal - 10) / 2);
        }
        const spellSaveDC = 8 + profBonus + abilityModifier;
        const spellAttackMod = profBonus + abilityModifier;

        const getSchoolColor = (school) => {
          switch (school) {
            case 'Evocation':
              return 'bg-red-950/40 text-red-400 border-red-800/60';
            case 'Abjuration':
              return 'bg-blue-950/40 text-blue-400 border-blue-800/60';
            case 'Conjuration':
              return 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60';
            case 'Necromancy':
              return 'bg-purple-950/40 text-purple-400 border-purple-800/60';
            case 'Enchantment':
              return 'bg-pink-950/40 text-pink-400 border-pink-800/60';
            case 'Divination':
              return 'bg-amber-950/40 text-amber-400 border-amber-800/60';
            case 'Illusion':
              return 'bg-indigo-950/40 text-indigo-400 border-indigo-800/60';
            case 'Transmutation':
              return 'bg-cyan-950/40 text-cyan-400 border-cyan-800/60';
            default:
              return 'bg-slate-900 text-slate-400 border-slate-700/60';
          }
        };

        const tabsToRender = [{ id: 'cantrip', label: 'Truques' }];
        for (let i = 1; i <= Math.max(1, maxSpellLevel); i++) {
          tabsToRender.push({ id: String(i), label: `${i}º Círculo` });
        }

        // Toggle spell selection with strict limit checks
        const handleSpellToggle = (sp) => {
          const isChecked = charData.spells.some((s) => s.id === sp.id);
          const spellLvl = getSpellLevel(sp);
          const spWithLevel = { ...sp, level: spellLvl };
          const isCantrip = spellLvl === 0;

          if (isChecked) {
            const updated = charData.spells.filter((s) => s.id !== sp.id);
            setCharData((prev) => ({ ...prev, spells: updated }));
          } else {
            if (isCantrip) {
              if (
                limits.isCaster &&
                selectedCantrips.length >= limits.maxCantrips
              ) {
                alert(
                  `Limite Atingido! Você já conhece o máximo de Truques (${limits.maxCantrips}) permitidos para um ${casterInfo?.label || 'conjurador'} de Nível ${charData.level}.`
                );
                return;
              }
            } else {
              if (
                limits.isCaster &&
                selectedLevelSpells.length >= limits.maxSpells
              ) {
                alert(
                  `Limite Atingido! Você já preparou o máximo de Magias (${limits.maxSpells}) permitidas para um ${casterInfo?.label || 'conjurador'} de Nível ${charData.level}.`
                );
                return;
              }
            }
            const updated = [...charData.spells, spWithLevel];
            setCharData((prev) => ({ ...prev, spells: updated }));
          }
        };

        // Homebrew helper to add spell with limit checks
        const handleAddCustomSpell = (e) => {
          e.preventDefault();
          const nameInput = document.getElementById('customSpellName');
          const circleSelect = document.getElementById('customSpellCircle');

          const name = nameInput?.value?.trim();
          const levelVal = circleSelect?.value || 'cantrip';
          const isCantrip = levelVal === 'cantrip';

          if (name) {
            if (isCantrip) {
              if (
                limits.isCaster &&
                selectedCantrips.length >= limits.maxCantrips
              ) {
                alert(
                  `Limite Atingido! Você já conhece o máximo de Truques (${limits.maxCantrips}) permitidos.`
                );
                return;
              }
            } else {
              if (
                limits.isCaster &&
                selectedLevelSpells.length >= limits.maxSpells
              ) {
                alert(
                  `Limite Atingido! Você já preparou o máximo de Magias (${limits.maxSpells}) permitidas.`
                );
                return;
              }
            }

            const newSpell = {
              id: 'custom-' + Date.now(),
              name: name,
              isCustom: true,
              level: levelVal === 'cantrip' ? 0 : parseInt(levelVal),
              school: 'Homebrew',
              castTime: '1 Ação',
              range: 'Pessoal',
              duration: 'Instantânea',
              desc: 'Esta é uma magia personalizada (Homebrew) adicionada manualmente.',
            };
            setCharData((prev) => ({
              ...prev,
              spells: [...prev.spells, newSpell],
            }));
            nameInput.value = '';
          }
        };

        // Calculate progress bars width
        const cantripPct =
          limits.maxCantrips > 0
            ? (selectedCantrips.length / limits.maxCantrips) * 100
            : 0;
        const spellsPct =
          limits.maxSpells > 0
            ? (selectedLevelSpells.length / limits.maxSpells) * 100
            : 0;

        return (
          <div
            className={'text-slate-300 animate-fade-in h-full flex flex-col'}
          >
            <h3
              className={'text-xl font-black text-amber-500 mb-4 flex-shrink-0'}
            >
              {'7. Grimório de Magias'}
            </h3>
            <div
              className={'ccw-step-cols flex gap-6 h-[460px] overflow-hidden'}
            >
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 flex flex-col h-full bg-slate-800/40 border border-slate-750 rounded-xl p-4 overflow-hidden justify-between'
                }
              >
                <div
                  className={
                    'flex-shrink-0 flex gap-1 bg-slate-950 p-1 rounded-lg mb-3 overflow-x-hidden custom-scrollbar'
                  }
                >
                  {tabsToRender.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSpellLevelTab(t.id)}
                      className={`px-3 py-1.5 rounded-md text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                        spellLevelTab === t.id
                          ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className={'flex-shrink-0 flex gap-2 mb-3'}>
                  <input
                    type={'text'}
                    placeholder={'🔎 Buscar magia pelo nome...'}
                    value={spellSearch}
                    onChange={(e) => setSpellSearch(e.target.value)}
                    className={
                      'flex-1 bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-amber-500'
                    }
                  />
                  <div
                    className={
                      'flex bg-slate-900 border border-slate-700 rounded-lg p-0.5'
                    }
                  >
                    <button
                      onClick={() => setSpellScope('class')}
                      className={`px-3 py-1 text-[10px] font-bold rounded cursor-pointer transition-all ${
                        spellScope === 'class'
                          ? 'bg-amber-900/50 text-amber-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {'Classe'}
                    </button>
                    <button
                      onClick={() => setSpellScope('all')}
                      className={`px-3 py-1 text-[10px] font-bold rounded cursor-pointer transition-all ${
                        spellScope === 'all'
                          ? 'bg-amber-900/50 text-amber-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {'Geral'}
                    </button>
                  </div>
                </div>
                <div
                  className={
                    'flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-2 mb-3 h-[250px]'
                  }
                >
                  {filteredSpells.length === 0 ? (
                    <div className={'text-center text-slate-500 text-xs py-8'}>
                      {'Nenhuma magia encontrada neste círculo.'}
                    </div>
                  ) : (
                    filteredSpells.map((sp) => {
                      const ptName = SPELL_TRANSLATIONS[sp.id] || sp.name;
                      const isChecked = charData.spells.some(
                        (s) => s.id === sp.id
                      );
                      const schoolPt =
                        SCHOOL_TRANSLATIONS[sp.school] || sp.school;

                      return (
                        <div
                          key={sp.id}
                          onClick={() => handleSpellToggle(sp)}
                          className={`flex items-center justify-between p-2.5 border-2 rounded-xl transition-all cursor-pointer select-none group ${
                            isChecked
                              ? 'bg-amber-950/20 border-amber-500/80 shadow-sm'
                              : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div
                            className={
                              'flex items-center gap-3 overflow-hidden flex-1'
                            }
                          >
                            <input
                              type={'checkbox'}
                              checked={isChecked}
                              readOnly={true}
                              className={'accent-amber-500 h-3.5 w-3.5'}
                            />
                            <div
                              className={
                                'flex flex-col overflow-hidden text-left'
                              }
                            >
                              <strong
                                className={`text-xs font-bold leading-snug truncate ${isChecked ? 'text-amber-400' : 'text-white group-hover:text-amber-400'}`}
                              >
                                {ptName}
                              </strong>
                              <span
                                className={
                                  'text-[9px] text-slate-500 italic truncate'
                                }
                              >
                                {sp.name}
                              </span>
                            </div>
                          </div>
                          <div className={'flex items-center gap-2'}>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase border ${getSchoolColor(sp.school)}`}
                            >
                              {schoolPt}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSpellPreview(sp);
                              }}
                              className={
                                'p-1 rounded bg-slate-800 border border-slate-750 hover:border-amber-500 text-slate-400 hover:text-amber-400 transition-colors cursor-pointer'
                              }
                            >
                              {'👁️'}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                {
                  // Alerta de Não Conjurador
                  !casterInfo && (
                    <div
                      className={
                        'flex-shrink-0 text-[10px] bg-slate-900/80 text-slate-400 p-2.5 rounded-lg border border-slate-800'
                      }
                    >
                      {
                        "⚠️ Sua classe base não possui conjuração nativa. Use o escopo 'Geral' ou crie magias personalizadas para adivinhar truques de talentos."
                      }
                    </div>
                  )
                }
              </div>
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 flex flex-col h-full gap-4 overflow-hidden'
                }
              >
                {
                  // Painel de Estatísticas de Conjuração
                  casterInfo ? (
                    <div className={'grid grid-cols-3 gap-2 flex-shrink-0'}>
                      <div
                        className={
                          'bg-slate-800/40 border border-slate-700/60 rounded-xl p-2.5 text-center flex flex-col justify-center align-middle'
                        }
                      >
                        <span
                          className={
                            'text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5'
                          }
                        >{`Habilidade`}</span>
                        <strong
                          className={'text-amber-400 text-xs font-black block'}
                        >{`${casterInfo.ability} (${casterInfo.abilityName})`}</strong>
                        <span
                          className={'text-[9px] text-slate-500 mt-0.5'}
                        >{`${abilityScoreVal} (${abilityModifier >= 0 ? '+' : ''}${abilityModifier})`}</span>
                      </div>
                      <div
                        className={
                          'bg-slate-800/40 border border-slate-700/60 rounded-xl p-2.5 text-center flex flex-col justify-center align-middle'
                        }
                      >
                        <span
                          className={
                            'text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5'
                          }
                        >
                          {'CD Magia'}
                        </span>
                        <strong
                          className={
                            'text-amber-500 text-sm font-black block leading-none'
                          }
                        >
                          {spellSaveDC}
                        </strong>
                        <span
                          className={'text-[8px] text-slate-500 mt-1'}
                        >{`8 + ${profBonus} (prof) + ${abilityModifier >= 0 ? '+' : ''}${abilityModifier}`}</span>
                      </div>
                      <div
                        className={
                          'bg-slate-800/40 border border-slate-700/60 rounded-xl p-2.5 text-center flex flex-col justify-center align-middle'
                        }
                      >
                        <span
                          className={
                            'text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5'
                          }
                        >
                          {'Mod de Ataque'}
                        </span>
                        <strong
                          className={
                            'text-amber-500 text-sm font-black block leading-none'
                          }
                        >{`${spellAttackMod >= 0 ? '+' : ''}${spellAttackMod}`}</strong>
                        <span
                          className={'text-[8px] text-slate-500 mt-1'}
                        >{`${profBonus} (prof) + ${abilityModifier >= 0 ? '+' : ''}${abilityModifier}`}</span>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={
                        'bg-slate-800/20 border border-slate-800 rounded-xl p-3 text-center text-xs text-slate-400 flex items-center justify-center h-[52px] flex-shrink-0'
                      }
                    >
                      {'Ficha sem canalização mágica nativa.'}
                    </div>
                  )
                }
                <div
                  className={
                    'flex-1 bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col overflow-hidden'
                  }
                >
                  {
                    // Gauges visual / Progress bars for spellbook slots
                    limits.isCaster && (
                      <div
                        className={
                          'grid grid-cols-2 gap-3 mb-3 bg-slate-950/40 p-2.5 border border-slate-800/60 rounded-lg flex-shrink-0'
                        }
                      >
                        {limits.maxCantrips > 0 && (
                          <div>
                            <input type="search" placeholder="🔍 Buscar magia por nome ou escola..." className="w-full px-3 py-2 rounded-lg bg-black/40 border border-amber-500/40 text-stone-100 mb-3" onChange={(e) => { const q = e.target.value.toLowerCase(); document.querySelectorAll("button").forEach((el) => { if (el.closest(".ccw-spells") && el.textContent.length > 20) el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none"; }); }} />,
<div
                              className={
                                'flex justify-between text-[8px] font-bold uppercase tracking-wider'
                              }
                            >
                              <span className={'text-slate-450'}>
                                {'Truques Conhecidos'}
                              </span>
                              <span
                                className={
                                  selectedCantrips.length >= limits.maxCantrips
                                    ? 'text-emerald-400'
                                    : 'text-amber-500'
                                }
                              >{`${selectedCantrips.length}/${limits.maxCantrips}`}</span>
                            </div>
                            <div
                              className={
                                'w-full h-1 bg-slate-900 rounded-full overflow-hidden mt-1'
                              }
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${selectedCantrips.length >= limits.maxCantrips ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-amber-500'}`}
                                style={{
                                  width: `${Math.min(100, cantripPct)}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                        {limits.maxSpells > 0 && (
                          <div>
                            <div
                              className={
                                'flex justify-between text-[8px] font-bold uppercase tracking-wider'
                              }
                            >
                              <span className={'text-slate-450'}>
                                {'Magias Conhecidas'}
                              </span>
                              <span
                                className={
                                  selectedLevelSpells.length >= limits.maxSpells
                                    ? 'text-emerald-400'
                                    : 'text-amber-500'
                                }
                              >{`${selectedLevelSpells.length}/${limits.maxSpells}`}</span>
                            </div>
                            <div
                              className={
                                'w-full h-1 bg-slate-900 rounded-full overflow-hidden mt-1'
                              }
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${selectedLevelSpells.length >= limits.maxSpells ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-amber-500'}`}
                                style={{
                                  width: `${Math.min(100, spellsPct)}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  }
                  <h4
                    className={
                      'text-xs font-black text-amber-500 uppercase tracking-widest mb-2 flex-shrink-0 flex justify-between'
                    }
                  >
                    <span>{'📖 Magias Preparadas'}</span>
                    <span
                      className={'text-[10px] text-slate-400'}
                    >{`${charData.spells.length} selecionadas`}</span>
                  </h4>
                  <div
                    className={
                      'flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-3'
                    }
                  >
                    {charData.spells.length === 0 ? (
                      <div
                        className={
                          'text-center text-slate-600 text-xs py-8 italic'
                        }
                      >
                        {'Nenhuma magia selecionada no grimório.'}
                      </div>
                    ) : (
                      <div className={'flex flex-wrap gap-2 align-start'}>
                        {charData.spells.map((s) => {
                          const ptName = SPELL_TRANSLATIONS[s.id] || s.name;
                          const spellLvl = getSpellLevel(s);
                          const lvlBadge = s.isCustom
                            ? 'HB'
                            : spellLvl === 0
                              ? 'Truque'
                              : `${spellLvl}º`;

                          return (
                            <div
                              key={s.id}
                              className={
                                'inline-flex items-center gap-1.5 bg-slate-800 border border-slate-700/60 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-300 animate-fade-in'
                              }
                            >
                              <span
                                className={
                                  'text-[9px] font-bold text-amber-500 uppercase bg-slate-950/80 px-1.5 py-0.5 rounded-full'
                                }
                              >
                                {lvlBadge}
                              </span>
                              <span className={'truncate max-w-[100px]'}>
                                {ptName}
                              </span>
                              <button
                                onClick={() =>
                                  setCharData((prev) => ({
                                    ...prev,
                                    spells: prev.spells.filter(
                                      (sp) => sp.id !== s.id
                                    ),
                                  }))
                                }
                                className={
                                  'text-[10px] text-red-500 hover:text-red-400 font-bold ml-1 cursor-pointer select-none'
                                }
                              >
                                {'✕'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                <div
                  className={
                    'bg-slate-800/40 border border-slate-750 rounded-xl p-3 flex-shrink-0'
                  }
                >
                  <span
                    className={
                      'text-[9.5px] font-black text-indigo-400 uppercase tracking-wider block mb-2'
                    }
                  >
                    {'🧙‍♂️ Criar Magia Homebrew (Personalizada)'}
                  </span>
                  <div className={'flex gap-2'}>
                    <input
                      type={'text'}
                      id={'customSpellName'}
                      placeholder={'Nome da magia customizada...'}
                      className={
                        'flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-[11px] text-white outline-none focus:border-indigo-500'
                      }
                    />
                    <select
                      id={'customSpellCircle'}
                      className={
                        'bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-[11px] text-slate-300 outline-none focus:border-indigo-500'
                      }
                    >
                      <option value={'cantrip'}>{'Truque'}</option>
                      <option value={'1'}>{'1º Nível'}</option>
                      <option value={'2'}>{'2º Nível'}</option>
                      <option value={'3'}>{'3º Nível'}</option>
                    </select>
                    <button
                      onClick={handleAddCustomSpell}
                      className={
                        'px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black rounded-lg transition-colors cursor-pointer'
                      }
                    >
                      {'+ Criar'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {
              // Modal Glassmorphic de Detalhes da Magia
              selectedSpellPreview && (
                <div
                  className={
                    'fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[9999] flex items-center justify-center animate-fade-in p-4'
                  }
                >
                  <div
                    className={
                      'bg-slate-900/90 border border-slate-700 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative animate-scale-up'
                    }
                  >
                    <button
                      onClick={() => setSelectedSpellPreview(null)}
                      className={
                        'absolute top-4 right-4 text-slate-400 hover:text-white text-lg font-black cursor-pointer bg-slate-800 hover:bg-slate-700 h-8 w-8 rounded-full flex items-center justify-center'
                      }
                    >
                      {'✕'}
                    </button>
                    <div className={'flex items-start gap-4 mb-4 mt-2'}>
                      <div className={'flex-1'}>
                        <h4 className={'text-xl font-black text-amber-500'}>
                          {SPELL_TRANSLATIONS[selectedSpellPreview.id] ||
                            selectedSpellPreview.name}
                        </h4>
                        <span className={'text-xs text-slate-500 italic'}>
                          {selectedSpellPreview.name}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${getSchoolColor(selectedSpellPreview.school)}`}
                      >
                        {SCHOOL_TRANSLATIONS[selectedSpellPreview.school] ||
                          selectedSpellPreview.school}
                      </span>
                    </div>
                    <div
                      className={
                        'grid grid-cols-3 gap-2 bg-slate-950/60 p-3 rounded-xl mb-4 text-center'
                      }
                    >
                      <div>
                        <span
                          className={
                            'text-[9px] text-slate-500 uppercase font-bold block'
                          }
                        >
                          {'Conjuração'}
                        </span>
                        <span
                          className={
                            'text-[11px] text-slate-200 font-bold block mt-0.5'
                          }
                        >
                          {selectedSpellPreview.castTime || '1 Ação'}
                        </span>
                      </div>
                      <div>
                        <span
                          className={
                            'text-[9px] text-slate-500 uppercase font-bold block'
                          }
                        >
                          {'Alcance'}
                        </span>
                        <span
                          className={
                            'text-[11px] text-slate-200 font-bold block mt-0.5'
                          }
                        >
                          {selectedSpellPreview.range || 'Pessoal'}
                        </span>
                      </div>
                      <div>
                        <span
                          className={
                            'text-[9px] text-slate-500 uppercase font-bold block'
                          }
                        >
                          {'Duração'}
                        </span>
                        <span
                          className={
                            'text-[11px] text-slate-200 font-bold block mt-0.5'
                          }
                        >
                          {selectedSpellPreview.duration || 'Instantânea'}
                        </span>
                      </div>
                    </div>
                    <div
                      className={
                        'bg-slate-950/40 p-4 rounded-xl border border-slate-800'
                      }
                    >
                      <span
                        className={
                          'text-[10px] text-amber-500 font-black uppercase tracking-wider block mb-2'
                        }
                      >
                        {'Descrição:'}
                      </span>
                      <div
                        className={
                          'text-slate-350 text-xs leading-relaxed overflow-y-auto pr-1 max-h-[180px] custom-scrollbar space-y-2'
                        }
                        dangerouslySetInnerHTML={{
                          __html:
                            selectedSpellPreview.desc ||
                            'Nenhuma descrição detalhada disponível.',
                        }}
                      />
                    </div>
                  </div>
                </div>
              )
            }
          </div>
        );
      }
      case 9: {
        const AVATARS = [
          {
            id: 'wizard',
            name: 'Mago',
            url: 'https://images.unsplash.com/photo-1519074002996-a69e7ac46a42?w=150&auto=format&fit=crop&q=60',
          },
          {
            id: 'warrior',
            name: 'Guerreiro',
            url: 'https://images.unsplash.com/photo-1559893088-c0787ebfc084?w=150&auto=format&fit=crop&q=60',
          },
          {
            id: 'ranger',
            name: 'Arqueira',
            url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=60',
          },
          {
            id: 'rogue',
            name: 'Ladino',
            url: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=150&auto=format&fit=crop&q=60',
          },
          {
            id: 'cleric',
            name: 'Clérigo',
            url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=150&auto=format&fit=crop&q=60',
          },
          {
            id: 'bard',
            name: 'Bardo',
            url: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=150&auto=format&fit=crop&q=60',
          },
        ];

        const handleSetAvatar = (url) => {
          setCharData((prev) => ({
            ...prev,
            identity: { ...prev.identity, avatarUrl: url },
          }));
        };

        const handleSetName = (name) => {
          setCharData((prev) => ({
            ...prev,
            identity: { ...prev.identity, name: name },
          }));
        };

        const handleSetAlignment = (al) => {
          setCharData((prev) => ({
            ...prev,
            identity: { ...prev.identity, alignment: al },
          }));
        };

        const ALIGNMENT_LABELS = {
          LB: 'Leal e Bom',
          NB: 'Neutro e Bom',
          CB: 'Caótico e Bom',
          LN: 'Leal e Neutro',
          N: 'Neutro Absoluto',
          CN: 'Caótico e Neutro',
          LM: 'Leal e Mau',
          NM: 'Neutro e Mau',
          CM: 'Caótico e Mau',
        };

        const raceName = charData.race
          ? charData.race === 'custom'
            ? charData.customRaceName || 'Raça Personalizada'
            : SRD.races[charData.race]?.name
          : 'Sem raça';
        const className = charData.className
          ? charData.className === 'custom'
            ? charData.customClassName || 'Classe Personalizada'
            : SRD.classes[charData.className]?.name
          : 'Sem classe';
        const bgName = charData.background
          ? charData.background === 'custom'
            ? charData.customBackgroundName || 'Antecedente Personalizado'
            : SRD.backgrounds[charData.background]?.name
          : 'Sem antecedente';

        const ATTR_LABELS = {
          FOR: 'FOR',
          DES: 'DES',
          CON: 'CON',
          INT: 'INT',
          SAB: 'SAB',
          CAR: 'CAR',
        };

        return (
          <div
            className={'text-slate-300 animate-fade-in h-full flex flex-col'}
          >
            <h3
              className={'text-xl font-black text-amber-500 mb-4 flex-shrink-0'}
            >
              {'8. Identidade e Conclusão'}
            </h3>
            <div
              className={'ccw-step-cols flex gap-6 h-[400px] overflow-hidden'}
            >
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 flex flex-col bg-slate-800/40 border border-slate-750 rounded-xl p-4 overflow-y-auto custom-scrollbar h-full gap-4'
                }
              >
                <div className={'flex flex-col gap-3 flex-shrink-0'}>
                  <div>
                    <label
                      className={
                        'block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1'
                      }
                    >
                      {'Nome do Personagem'}
                    </label>
                    <input
                      value={charData.identity.name || ''}
                      onChange={(e) => handleSetName(e.target.value)}
                      placeholder={'Ex: Geralt de Rívia'}
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white outline-none focus:border-amber-500 font-bold mb-2'
                      }
                    />
                    <label
                      className={
                        'block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1'
                      }
                    >
                      {'Nome do Jogador'}
                    </label>
                    <input
                      value={charData.identity.playerName || ''}
                      onChange={(e) =>
                        setCharData((prev) => ({
                          ...prev,
                          identity: {
                            ...prev.identity,
                            playerName: e.target.value,
                          },
                        }))
                      }
                      placeholder={'Seu nome'}
                      className={
                        'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white outline-none focus:border-amber-500 font-bold'
                      }
                    />
                  </div>
                </div>
                <div className={'flex flex-col gap-1.5 flex-shrink-0'}>
                  <label
                    className={
                      'block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1'
                    }
                  >
                    {'Tendência (Alinhamento)'}
                  </label>
                  <div
                    className={
                      'grid grid-cols-3 gap-1.5 bg-slate-950/45 p-2 border border-slate-800/80 rounded-xl'
                    }
                  >
                    {[
                      { id: 'LB', name: 'Leal/Bom', desc: 'LB' },
                      { id: 'NB', name: 'Neutro/Bom', desc: 'NB' },
                      { id: 'CB', name: 'Caótico/Bom', desc: 'CB' },
                      { id: 'LN', name: 'Leal/Neutro', desc: 'LN' },
                      { id: 'N', name: 'Neutro Abs.', desc: 'N' },
                      { id: 'CN', name: 'Caótico/Neutro', desc: 'CN' },
                      { id: 'LM', name: 'Leal/Mau', desc: 'LM' },
                      { id: 'NM', name: 'Neutro/Mau', desc: 'NM' },
                      { id: 'CM', name: 'Caótico/Mau', desc: 'CM' },
                    ].map((al) => {
                      const isSelected =
                        charData.identity.alignment === al.id ||
                        (!charData.identity.alignment && al.id === 'N');
                      return (
                        <button
                          key={al.id}
                          onClick={() => handleSetAlignment(al.id)}
                          className={`flex flex-col items-center justify-center p-1.5 rounded-lg border text-center transition-all cursor-pointer select-none active:scale-95 ${
                            isSelected
                              ? 'bg-amber-900/40 border-amber-500 text-amber-400 shadow-md shadow-amber-950/30'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-350'
                          }`}
                        >
                          <strong
                            className={
                              'text-[9px] font-black uppercase tracking-tighter'
                            }
                          >
                            {al.desc}
                          </strong>
                          <span
                            className={
                              'text-[7.5px] leading-tight mt-0.5 whitespace-nowrap block'
                            }
                          >
                            {al.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className={'flex flex-col flex-1 min-h-[140px]'}>
                  <label
                    className={
                      'block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-2'
                    }
                  >
                    {'Escolha um Retrato ou Insira uma URL'}
                  </label>
                  <div className="ccw-portrait-default"><p><strong>Retrato padrão:</strong> o boneco montado nas suas escolhas. Imagem customizada é opcional.</p><button type="button" className="px-3 py-2 rounded-lg bg-amber-500 text-black font-bold" onClick={() => { const svg = document.querySelector(".ccw-preview-stage svg"); if (svg) { const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg)); setCharData((prev) => ({ ...prev, identity: { ...prev.identity, avatarUrl: url } })); } }}>Usar o boneco como retrato</button></div>,
<div className={'grid grid-cols-6 gap-2 mb-3'}>
                    {AVATARS.map((av) => (
                      <button
                        key={av.id}
                        onClick={() => handleSetAvatar(av.url)}
                        className={`relative rounded-lg overflow-hidden h-11 border-2 transition-all cursor-pointer ${
                          charData.identity.avatarUrl === av.url
                            ? 'border-amber-500 scale-105 shadow-md shadow-amber-950/40'
                            : 'border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <img loading="lazy" decoding="async"
                          src={av.url}
                          className={'w-full h-full object-cover'}
                        />
                        <span
                          className={
                            'absolute bottom-0 inset-x-0 bg-slate-950/80 text-[7px] text-slate-300 truncate text-center py-0.5'
                          }
                        >
                          {av.name}
                        </span>
                      </button>
                    ))}
                  </div>
                  <input
                    type={'text'}
                    value={charData.identity.avatarUrl || ''}
                    onChange={(e) => handleSetAvatar(e.target.value)}
                    placeholder={
                      'Ou cole uma URL personalizada de imagem aqui...'
                    }
                    className={
                      'w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-[10px] text-slate-350 outline-none focus:border-amber-500'
                    }
                  />
                </div>
              </div>
              <div
                className={
                  'ccw-col-half ccw-fixed-height w-1/2 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between overflow-hidden h-full relative'
                }
              >
                <div
                  className={
                    'absolute top-2 right-2 text-2xl select-none opacity-20'
                  }
                >
                  {'📜'}
                </div>
                <div
                  className={
                    'flex gap-3 items-center border-b border-slate-800 pb-3 flex-shrink-0'
                  }
                >
                  <div
                    className={
                      'w-12 h-12 rounded-full overflow-hidden border border-amber-500/80 bg-slate-950 flex-shrink-0 flex items-center justify-center'
                    }
                  >
                    {charData.identity.avatarUrl ? (
                      <img decoding="async"
                        src={parseImageUrl(charData.identity.avatarUrl)}
                        className={'w-full h-full object-cover'}
                      />
                    ) : (
                      <span className={'text-xl'}>{'🎭'}</span>
                    )}
                  </div>
                  <div className={'flex-1 overflow-hidden'}>
                    <h4
                      className={
                        'text-sm font-black text-amber-400 truncate leading-tight'
                      }
                    >
                      {charData.identity.name || 'Herói Sem Nome'}
                    </h4>
                    <div
                      className={'flex items-center gap-2 mt-1 leading-none'}
                    >
                      <span
                        className={
                          'text-[8px] bg-amber-500/10 border border-amber-500/30 text-amber-400 px-1.5 py-0.5 rounded font-black uppercase tracking-wider'
                        }
                      >
                        {ALIGNMENT_LABELS[charData.identity.alignment] ||
                          'Neutro Absoluto'}
                      </span>
                    </div>
                  </div>
                </div>
                <div
                  className={
                    'flex-1 overflow-y-auto py-2 custom-scrollbar space-y-2 text-xs'
                  }
                >
                  <div className={'grid grid-cols-2 gap-2'}>
                    <div>
                      <span
                        className={
                          'text-[9px] text-slate-500 uppercase block font-bold'
                        }
                      >
                        {'Linhagem'}
                      </span>
                      <strong className={'text-slate-200'}>{raceName}</strong>
                    </div>
                    <div>
                      <span
                        className={
                          'text-[9px] text-slate-500 uppercase block font-bold'
                        }
                      >
                        {'Classe & Nível'}
                      </span>
                      <strong
                        className={'text-slate-200'}
                      >{`${className} Nível ${charData.level}`}</strong>
                    </div>
                    <div>
                      <span
                        className={
                          'text-[9px] text-slate-500 uppercase block font-bold'
                        }
                      >
                        {'Antecedente'}
                      </span>
                      <strong className={'text-slate-200'}>{bgName}</strong>
                    </div>
                    <div>
                      <span
                        className={
                          'text-[9px] text-slate-500 uppercase block font-bold'
                        }
                      >
                        {'Pontos de Vida (HP)'}
                      </span>
                      <strong
                        className={'text-slate-250 font-bold'}
                      >{`${charData.hp} HP`}</strong>
                    </div>
                  </div>
                  <div className={'border-t border-slate-850 pt-2'}>
                    <span
                      className={
                        'text-[9px] text-slate-500 uppercase block font-bold mb-1.5'
                      }
                    >
                      {'Valores de Atributos (Total c/ Bônus)'}
                    </span>
                    <div className={'grid grid-cols-6 gap-1'}>
                      {Object.entries(charData.abilityScores).map(
                        ([key, val]) => {
                          const bonus = charData.abilityBonuses?.[key] || 0;
                          const totalVal = val + bonus;
                          const mod = Math.floor((totalVal - 10) / 2);
                          return (
                            <div
                              key={key}
                              className={`bg-slate-900 border ${bonus > 0 ? 'border-amber-500/50 shadow-sm shadow-amber-500/5' : 'border-slate-800'} rounded p-1 text-center`}
                            >
                              <span
                                className={
                                  'text-[7.5px] text-slate-500 font-bold block'
                                }
                              >
                                {ATTR_LABELS[key] || key}
                              </span>
                              <strong
                                className={'text-slate-200 text-[10px] block'}
                              >
                                {totalVal}
                              </strong>
                              <span
                                className={`text-[8px] ${bonus > 0 ? 'text-amber-400 font-black' : 'text-slate-400'} block`}
                              >{`${mod >= 0 ? '+' : ''}${mod}`}</span>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                  <div
                    className={
                      'border-t border-slate-850 pt-2 grid grid-cols-2 gap-3'
                    }
                  >
                    <div>
                      <span
                        className={
                          'text-[9px] text-slate-500 uppercase block font-bold mb-0.5'
                        }
                      >
                        {'Perícias Treinadas'}
                      </span>
                      <div
                        className={
                          'text-[9.5px] text-slate-400 space-y-0.5 truncate max-h-[50px] overflow-hidden'
                        }
                      >
                        {charData.skills.length === 0
                          ? 'Nenhuma perícia.'
                          : charData.skills
                              .map((sk) => translateSkill(sk))
                              .join(', ')}
                      </div>
                    </div>
                    <div>
                      <span
                        className={
                          'text-[9px] text-slate-500 uppercase block font-bold mb-0.5'
                        }
                      >
                        {'Equipamento & Magias'}
                      </span>
                      <div
                        className={'text-[9.5px] text-slate-400 leading-tight'}
                      >
                        <span className={'block truncate'}>
                          {charData.equipmentChoice === 'pack'
                            ? 'Mochila Padrão'
                            : `Riqueza: ${charData.goldAmount || 0} PO`}
                        </span>
                        <span
                          className={'block mt-0.5 text-amber-500/80 font-bold'}
                        >{`🔮 ${charData.spells.length} magias preparadas`}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className={
                    'bg-slate-950/60 p-2.5 rounded-lg border border-slate-850 text-center flex-shrink-0'
                  }
                >
                  <span
                    className={'text-[9px] text-slate-400 leading-tight block'}
                  >
                    {
                      'Tudo pronto! Clique no botão de forjar abaixo para materializar seu aventureiro na mesa de RPG.'
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      }
      case 10: {
        const finalSheet = buildSheetData();
        const reviewItem = (label, value) => (
          <div key={label} className={'ccw-review-item'}>
            <span>{label}</span>
            <strong>{value || '—'}</strong>
          </div>
        );
        const reviewCard = (title, content) => (
          <section key={title} className={'ccw-review-card'}>
            <h4>{title}</h4>
            {content}
          </section>
        );
        const abilityItems = Object.entries(finalSheet.atributos).map(
          ([ability, score]) => {
            const modifier = Math.floor((Number(score) - 10) / 2);
            return (
              <div key={ability} className={'ccw-review-ability'}>
                <span>{ability}</span>
                <strong>{score}</strong>
                <small>{`${modifier >= 0 ? '+' : ''}${modifier}`}</small>
              </div>
            );
          }
        );
        const characteristics = [
          ['Traços', charData.personalityTraits],
          ['Ideais', charData.ideals],
          ['Vínculos', charData.bonds],
          ['Defeitos', charData.flaws],
        ];

        return (
          <div className={'ccw-review animate-fade-in'}>
            {[
              <div className={'ccw-review-hero'} key={'hero'}>
                {[
                  <div className={'ccw-review-avatar'} key={'avatar'}>
                    {charData.identity.avatarUrl ? (
                      <img decoding="async"
                        src={parseImageUrl(charData.identity.avatarUrl)}
                        alt={`Retrato de ${charData.identity.name || 'personagem'}`}
                      />
                    ) : (
                      '🎭'
                    )}
                  </div>,
                  <div className={'min-w-0'} key={'identity'}>
                    {[
                      <p className={'ccw-review-eyebrow'} key={'eyebrow'}>
                        {[
                          'Revisão final',
                          <span key={'alignment'}>
                            {finalSheet.info.Alinhamento}
                          </span>,
                        ]}
                      </p>,
                      <h3 className={'ccw-review-name'} key={'name'}>
                        {finalSheet.info['Nome do Personagem']}
                      </h3>,
                      <p
                        className={'ccw-review-subtitle'}
                        key={'subtitle'}
                      >{`${finalSheet.info.Classe} · ${finalSheet.info.Raça} · Nível ${finalSheet.info.Nivel}`}</p>,
                    ]}
                  </div>,
                ]}
              </div>,
              <div className={'ccw-review-grid'} key={'grid'}>
                {[
                  reviewCard(
                    'Identidade',
                    <div className={'ccw-review-items'}>
                      {[
                        reviewItem('Jogador', charData.identity.playerName),
                        reviewItem('Gênero', finalSheet.info.Gênero),
                        reviewItem(
                          'Cor da pele',
                          finalSheet.info['Cor da pele']
                        ),
                        reviewItem('Antecedente', finalSheet.info.Antecedente),
                        reviewItem('Tendência', finalSheet.info.Alinhamento),
                        reviewItem(
                          'Deslocamento',
                          finalSheet.info.Deslocamento
                        ),
                      ]}
                    </div>
                  ),
                  reviewCard(
                    'Atributos',
                    <div className={'ccw-review-abilities'}>{abilityItems}</div>
                  ),
                  reviewCard(
                    'Combate',
                    <div className={'ccw-review-items'}>
                      {[
                        reviewItem(
                          'Pontos de vida',
                          `${finalSheet.recursos['PV Máximo']} PV`
                        ),
                        reviewItem(
                          'Classe de armadura',
                          finalSheet.recursos.CA
                        ),
                        reviewItem(
                          'Iniciativa',
                          finalSheet.recursos.Iniciativa
                        ),
                        reviewItem('Nível', finalSheet.info.Nivel),
                      ]}
                    </div>
                  ),
                  reviewCard(
                    'Perícias treinadas',
                    <p className={'ccw-review-copy'}>
                      {charData.skills.length
                        ? charData.skills
                            .map((skill) => translateSkill(skill))
                            .join(', ')
                        : 'Nenhuma perícia selecionada.'}
                    </p>
                  ),
                  reviewCard(
                    'Equipamento e magias',
                    <div className={'ccw-review-items'}>
                      {[
                        <div key={'equipment'} className={'ccw-review-item'}>
                          <span>{'Equipamento'}</span>
                          <div
                            className={
                              'flex flex-wrap items-center justify-end gap-2'
                            }
                          >
                            {finalSheet.outros.Equipamento.split(',')
                              .map((itemName) => itemName.trim())
                              .filter(Boolean)
                              .map((itemName, index) => (
                                <span
                                  key={`${itemName}-${index}`}
                                  className={'inline-flex items-center gap-1'}
                                >
                                  <img loading="lazy" decoding="async"
                                    src={getItemImage(itemName)}
                                    alt={itemName}
                                    className={'w-5 h-5 object-contain'}
                                    onError={(event) => {
                                      event.currentTarget.onerror = null;
                                      event.currentTarget.src =
                                        '/icons/bau.webp';
                                    }}
                                  />
                                  <strong>{itemName}</strong>
                                </span>
                              ))}
                          </div>
                        </div>,
                        reviewItem('Ouro', `${finalSheet.outros.PO} PO`),
                        reviewItem(
                          'Magias',
                          charData.spells.length
                            ? charData.spells
                                .map((spell) => spell.name || spell.id)
                                .join(', ')
                            : 'Nenhuma magia selecionada.'
                        ),
                      ]}
                    </div>
                  ),
                  reviewCard(
                    'Personalidade',
                    <div className={'ccw-review-items'}>
                      {characteristics.map(([label, value]) =>
                        reviewItem(label, value?.trim())
                      )}
                    </div>
                  ),
                ]}
              </div>,
            ]}
          </div>
        );
      }
      default:
        return <div>{'Em construção...'}</div>;
    }
  };

  // --------------------------------------------------------------------
  const STEPS = [
    { id: 0, title: 'Livro de Regras', icon: '📚' },
    { id: 1, title: 'Raça & Linhagem', icon: '🧬' },
    { id: 2, title: 'Classe', icon: '⚔️' },
    { id: 3, label: "Nível", icon: "📈", subtitle: "Progressão da classe" },
    { id: 4, title: 'Atributos', icon: '🎲' },
    { id: 5, title: 'Antecedentes', icon: '📜' },
    { id: 6, title: 'Evolução', icon: '⚡' },
    { id: 7, title: 'Mochila', icon: '🎒' },
    { id: 8, title: 'Magias', icon: '🔮' },
    { id: 9, title: 'Identidade', icon: '🎭' },
  ];

  const activeSteps = STEPS.filter(
    (step) => step.id !== 8 || hasSpellcasting(charData.className)
  );
  const isReviewStep = currentStep >= STEPS.length;
  const currentStepInfo = isReviewStep
    ? { title: 'Revisão final' }
    : STEPS.find((step) => step.id === currentStep);
  const currentStepPosition = isReviewStep
    ? activeSteps.length
    : activeSteps.findIndex((step) => step.id === currentStep) + 1;

  return (
    <div
      className={
        'vtt-modal-overlay ccw-modal-overlay bg-slate-950/95 backdrop-blur-xl animate-fade-in overflow-hidden'
      }
    >
      <div
        id={'ccw-root'}
        role={'dialog'}
        aria-modal={true}
        aria-labelledby={'ccw-title'}
        className={'bg-slate-950 flex flex-col z-50 overflow-hidden w-full'}
      >
        <header
          id={'ccw-header'}
          className={
            'bg-slate-900 border-b border-slate-800 p-4 md:px-8 flex-shrink-0'
          }
        >
          <div className={'max-w-6xl mx-auto flex flex-col gap-4'}>
            <div className={'flex justify-between items-center'}>
              <div className={'min-w-0'}>
                {[
                  <h2
                    id={'ccw-title'}
                    className={
                      'text-xl md:text-2xl font-black text-white uppercase italic tracking-tighter'
                    }
                  >
                    {'Charactermancer '}
                    <span className={'text-amber-500'}>{'5e'}</span>
                  </h2>,
                  <p
                    className={
                      'mt-1 text-xs md:text-sm text-slate-400 font-semibold'
                    }
                  >
                    {isReviewStep
                      ? `Revisão final · ${activeSteps.length} etapas concluídas`
                      : `Passo ${currentStepPosition} de ${activeSteps.length} · ${currentStepInfo?.title || 'Criação'}`}
                  </p>,
                ]}
              </div>
              <button
                onClick={onClose}
                className={
                  'ccw-close-button min-h-11 min-w-11 px-3 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors font-bold'
                }
              >
                {'✖ Fechar'}
              </button>
            </div>
            {
              // Progress bar
              (() => {
                const currentStepIndex = activeSteps.findIndex(
                  (step) => step.id === currentStep
                );
                const progressWidth = isReviewStep
                  ? '100%'
                  : currentStepIndex >= 0
                    ? `${(currentStepIndex / (activeSteps.length - 1)) * 100}%`
                    : '0%';

                return (
                  <div
                    className={
                      'ccw-progress flex justify-between items-center relative'
                    }
                  >
                    {[
                      <div
                        key={'bg-bar'}
                        className={
                          'absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-800 rounded-full z-0'
                        }
                      />,
                      <div
                        key={'progress-bar'}
                        className={
                          'absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-amber-500 rounded-full z-0 transition-all duration-500'
                        }
                        style={{ width: progressWidth }}
                      />,
                      activeSteps.map((step) => (
                        <div
                          key={step.id}
                          className={`ccw-stepper-circle relative z-10 w-10 h-10 rounded-full flex flex-col items-center justify-center border-2 transition-all duration-300 ${
                            currentStep === step.id
                              ? 'bg-amber-500 border-amber-300 scale-110 shadow-[0_0_15px_rgba(245,158,11,0.5)]'
                              : currentStep > step.id
                                ? 'bg-slate-700 border-amber-500 text-amber-500'
                                : 'bg-slate-900 border-slate-700 text-slate-500'
                          }`}
                        >
                          {[
                            <span
                              key={'icon'}
                              className={'ccw-step-icon text-lg'}
                            >
                              {isReviewStep || currentStep > step.id
                                ? '✓'
                                : step.icon}
                            </span>,
                            <span
                              key={'title'}
                              className={`ccw-stepper-label absolute top-12 text-[9px] font-black uppercase tracking-wider whitespace-nowrap ${currentStep === step.id ? 'text-amber-500' : 'text-slate-500'}`}
                            >
                              {step.title}
                            </span>,
                          ]}
                        </div>
                      )),
                    ]}
                  </div>
                );
              })()
            }
          </div>
        </header>
        <main
          id={'ccw-main'}
          className={
            'flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 flex gap-8 overflow-hidden'
          }
        >
          <aside
            className={'ccw-preview-panel'}
            aria-label={'Prévia visual do personagem'}
          >
            <div className={'ccw-preview-heading'}>
              {[
                <div key={'title'}>
                  {[
                    <span className={'ccw-preview-eyebrow'} key={'eyebrow'}>
                      {'Montagem em tempo real'}
                    </span>,
                    <h3 className={'ccw-preview-title'} key={'heading'}>
                      {'Prévia do aventureiro'}
                    </h3>,
                  ]}
                </div>,
                <span className={'ccw-preview-live'} key={'live'}>
                  {'AO VIVO'}
                </span>,
              ]}
            </div>
            <div className={'ccw-preview-stage'}>
              <CharacterPreviewSvg
                gender={charData.gender}
                raceId={charData.race==='custom'?(charData.appearance?.raceMold||'human'):charData.race}
                skinColor={charData.skinColor}
                classId={charData.className}
              />
            </div>
            <div className={'ccw-preview-caption'}>
              {[
                <strong key={'name'}>
                  {charData.identity.name || 'Aventureiro'}
                </strong>,
                <span
                  key={'details'}
                >{`${charData.gender === 'female' ? 'Mulher' : 'Homem'} · ${
                  charData.race
                    ? charData.race === 'custom'
                      ? charData.customRaceName || 'Raça personalizada'
                      : SRD.races[charData.race]?.name || 'Raça'
                    : 'Raça'
                } · ${
                  charData.className
                    ? charData.className === 'custom'
                      ? charData.customClassName || 'Classe personalizada'
                      : SRD.classes[charData.className]?.name || 'Classe'
                    : 'Classe'
                }`}</span>,
              ]}
            </div>
          </aside>
          <section
            id={'ccw-section'}
            className={
              'flex-1 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 overflow-y-auto'
            }
          >
            <div key={currentStep} className={'ccw-step-content'}>
              {renderStepContent()}
            </div>
          </section>
        </main>
        <footer
          id={'ccw-footer'}
          className={'bg-slate-900 border-t border-slate-800 p-4 flex-shrink-0'}
        >
          <div
            className={'max-w-6xl mx-auto flex justify-between items-center'}
          >
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={
                'ccw-back-button px-6 py-3 bg-slate-800 text-slate-300 font-black uppercase tracking-widest rounded-xl hover:bg-slate-700 disabled:opacity-50 transition-all'
              }
            >
              {'← Voltar'}
            </button>
            {currentStep < STEPS.length ? (
              <button
                onClick={() => {
                  if (canAdvance(currentStep)) handleNext();
                }}
                disabled={!canAdvance(currentStep)}
                className={`ccw-next-button px-8 py-3 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-900/50 ${!canAdvance(currentStep) ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {'Avançar'}
              </button>
            ) : (
              <button
                onClick={() => {
                  if (!charData.identity.name.trim())
                    return alert('Dê um nome ao seu herói no Passo 8!');
                  const finalSheet = buildSheetData();
                  onCreate({
                    name: charData.identity.name.trim(),
                    imageUrl: parseImageUrl(charData.identity.avatarUrl) || '',
                    senda: finalSheet.info.Classe,
                    sheetData: finalSheet,
                  });
                  setShowToast(true);
                  setTimeout(() => setShowToast(false), 3000);
                }}
                disabled={isCreating}
                className={
                  'ccw-forge-button ' +
                  'px-8 py-3 bg-amber-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-amber-500 transition-all shadow-[0_0_20px_rgba(217,119,6,0.5)]'
                }
              >
                {isCreating ? 'Forjando...' : '🔥 Forjar Personagem'}
              </button>
            )}
          </div>
        </footer>
        {
          // Toast notification
          showToast && (
            <div
              className={
                'fixed bottom-4 right-4 bg-emerald-600 text-white px-4 py-2 rounded-lg shadow-lg z-[110]'
              }
            >
              {'Personagem criado!'}
            </div>
          )
        }
        {
          // Modal de Detalhes Completos do Antecedente
          bgDetailsOpen &&
            charData.background &&
            SRD.backgrounds[charData.background] && (
              <div
                className={
                  'fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-fade-in-fast'
                }
              >
                <div
                  className={
                    'bg-slate-900 border border-slate-750 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up'
                  }
                >
                  <header
                    className={
                      'bg-slate-850 border-b border-slate-750/80 px-6 py-4 flex justify-between items-center flex-shrink-0'
                    }
                  >
                    <h3
                      className={
                        'text-sm font-black text-amber-500 uppercase tracking-wider flex items-center gap-2'
                      }
                    >
                      <span className={'text-lg'}>{'📖'}</span>
                      {`Detalhes: ${SRD.backgrounds[charData.background].name}`}
                    </h3>
                    <button
                      onClick={() => setBgDetailsOpen(false)}
                      className={
                        'text-slate-400 hover:text-white transition-colors font-bold text-sm w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center cursor-pointer'
                      }
                    >
                      {'✕'}
                    </button>
                  </header>
<div
                    className={
                      'p-6 overflow-y-auto custom-scrollbar text-sm text-slate-300 leading-relaxed flex-1 bg-slate-900/60 bg-desc-details'
                    }
                    dangerouslySetInnerHTML={{
                      __html: SRD.backgrounds[charData.background].desc,
                    }}
                  />
                  <footer
                    className={
                      'bg-slate-850 px-6 py-4 border-t border-slate-750/80 flex justify-end flex-shrink-0'
                    }
                  >
                    <button
                      onClick={() => setBgDetailsOpen(false)}
                      className={
                        'px-5 py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-black uppercase text-xs tracking-wider rounded-xl transition-all cursor-pointer shadow-md shadow-amber-500/10 active:scale-95 animate-pulse-soft'
                      }
                    >
                      {'Entendido'}
                    </button>
                  </footer>
                </div>
              </div>
            )
        }
      </div>
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const CharacterCreatorWizard = React.memo(CharacterCreatorWizardBase);
