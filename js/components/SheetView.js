import { cleanFeatureText, translateFeatureName } from "../utils/featureText.js";
import firebase from '../firebaseModular.js';
import React from 'react';
import { AudioManager } from '../AudioManager.js';
import { CharacterSetupModal } from './CharacterSetupModal.js';
import {
  PlayerTutorialPopup,
  PLAYER_TUTORIAL_VERSION,
} from './PlayerTutorialPopup.js';
import { safeParseJSON, parseImageUrl, cleanTraitText } from '../utils.js';
import { VisualInventory } from './VisualInventory.js';
import { PlayerSoundboard } from './PlayerSoundboard.js';
import DeathScreen from './DeathScreen.js';
import { getClassInfo, isAsiLevel, classFeaturesFor, raceNotesFor, mergeSpellSlots, profForLevel, clampNum } from "../progressao.js";
import { ModernNavDock } from './ModernNavDock.js';

const { useState, useEffect } = React;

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

const clampAttribute = (v) => { const n = parseInt(String(v).replace(/[^0-9]/g, ""), 10); if (Number.isNaN(n)) return ""; return String(Math.min(30, Math.max(1, n))); };
function SheetViewBase({
  characterName,
  characterSheetData,
  characterImageUrl,
  onUpdateImage,
  onBack,
  onToggleTree,
  onUpdateSheet: updateSheetData,
  rollDice,
  updateSheetField,
  turnState,
  updateInitiative,
  isNewCharacter,
  sessionState,
  updateSessionState,
  handleDescansoLongo,
  setEditableSheetData,
  triggerExternalRoll: rawTriggerExternalRoll,
  setIsBargainOpen,
  sendChatMessage,
  chatMessages,
  onRequestDelete,
  groupNotes,
  shareNote,
  deleteNote,
  setIsLibraryOpen,
  setIsBattlemapOpen,
  setIsWorldMapOpen,
  onOpenCrafting,
  onOpenShop,
  setRollingModalOpen,
  onUpdatePIN,
  onOpenMentor,
  onOpenAudioSettings,
  onOpenCommandPalette,
  onOpenManual,
}) {
  const charData = characterSheetData; // Alias para compatibilidade com código legado

  // --- AUTOMACÃO DE CONDIÇÕES (QoL Auto-Modifiers) ---
  const rawConds = characterSheetData?.info?.['Condicoes'] || '[]';
  const activeConditions = safeParseJSON(rawConds);

  const getAutoRollMode = (baseMode = 'normal') => {
    if (baseMode !== 'normal') return baseMode; // Respeita a escolha manual
    const hasDisadvantage = activeConditions.some((c) =>
      [
        'envenenado',
        'caído',
        'cego',
        'assustado',
        'frightened',
        'poisoned',
        'prone',
        'blinded',
      ].includes(c.name.toLowerCase())
    );
    const hasAdvantage = activeConditions.some((c) =>
      ['invisível', 'invisible'].includes(c.name.toLowerCase())
    );
    if (hasDisadvantage && hasAdvantage) return 'normal';
    if (hasDisadvantage) return 'disadvantage';
    if (hasAdvantage) return 'advantage';
    return 'normal';
  };

  const getAutoRollLabel = (baseLabel = '', resolvedMode = 'normal') => {
    if (resolvedMode === 'normal') return baseLabel;
    const activeCondNames = activeConditions
      .filter((c) => {
        const name = c.name.toLowerCase();
        if (resolvedMode === 'disadvantage') {
          return [
            'envenenado',
            'caído',
            'cego',
            'assustado',
            'frightened',
            'poisoned',
            'prone',
            'blinded',
          ].includes(name);
        } else {
          return ['invisível', 'invisible'].includes(name);
        }
      })
      .map((c) => c.name)
      .join(', ');

    if (activeCondNames) {
      return `${baseLabel} [Auto: ${resolvedMode === 'disadvantage' ? 'Desvantagem' : 'Vantagem'} (${activeCondNames})]`;
    }
    return baseLabel;
  };

  const triggerExternalRoll = (
    sides,
    secret = false,
    modifier = 0,
    mode = 'normal',
    quantity = 1,
    label = ''
  ) => {
    let finalMode = mode;
    let finalLabel = label;
    if (sides === 20 && mode === 'normal') {
      finalMode = getAutoRollMode(mode);
      finalLabel = getAutoRollLabel(label, finalMode);
    }
    rawTriggerExternalRoll(
      sides,
      secret,
      modifier,
      finalMode,
      quantity,
      finalLabel
    );
  };

  const [isEditingInventory, setIsEditingInventory] = useState(false);

  const [activeSpellPopup, setActiveSpellPopup] = useState(null);
  const [effectClass, setEffectClass] = useState(''); // Classe global (shake, sparkle, rest)
  const [bagEffect, setBagEffect] = useState(''); // Efeito local da mochila
  const [showSetupModal, setShowSetupModal] = useState(() => {
    if (!isNewCharacter) return false;
    const initialClass = characterSheetData.info?.['Classe'];
    return !initialClass || initialClass === '---';
  }); // Abre auto para novos SE estiver incompleto
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [journalTab, setJournalTab] = useState('private'); // 'private' ou 'group'
  const [showJournal, setShowJournal] = useState(false);
  const [journalPage, setJournalPage] = useState(1);
  const [pageAnimation, setPageAnimation] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [hiddenRollRequests, setHiddenRollRequests] = useState({});
  const [showTutorial, setShowTutorial] = useState(
    () =>
      localStorage.getItem('has_seen_player_tutorial') !==
      PLAYER_TUTORIAL_VERSION
  );
  const [useVisualInventory] = useState(true);
  const [showSoundboard, setShowSoundboard] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showProgression, setShowProgression] = useState(false);
  const [isDeathScreenOpen, setDeathScreenOpen] = useState(false);
  const [deathRollModifier] = useState(0);

  // --- CÁLCULO DE BÔNUS GLOBAIS (Inventário + Características) ---
  const getGlobalBonuses = () => {
    const bonuses = {
      CA: 0,
      Iniciativa: 0,
      Deslocamento: 0,
      FOR: 0,
      DES: 0,
      CON: 0,
      INT: 0,
      SAB: 0,
      CAR: 0,
      skills: {},
    };

    const getAttrModifier = (attr) => {
      const attrVal =
        parseInt(characterSheetData.atributos?.[attr.toUpperCase()]) || 10;
      return Math.floor((Math.max(1, Math.min(30, attrVal || 10)) - 10) / 2);
    };

    const addBonus = (rawKey, rawValStr) => {
      const keyUpper = rawKey.trim().toUpperCase();

      // Resolve rawValStr: pode ser um número (+1, -2) ou a chave de um atributo (INT, SAB, CAR, DES, etc.)
      let val = 0;
      const cleanValStr = String(rawValStr).trim().toUpperCase();
      if (['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'].includes(cleanValStr)) {
        val = getAttrModifier(cleanValStr);
      } else {
        val = parseInt(cleanValStr) || 0;
      }

      if (keyUpper === 'CA') {
        bonuses.CA += val;
      } else if (keyUpper === 'INICIATIVA' || keyUpper === 'INI') {
        bonuses.Iniciativa += val;
      } else if (keyUpper === 'DESLOCAMENTO' || keyUpper === 'DESLOC') {
        bonuses.Deslocamento += val;
      } else if (bonuses[keyUpper] !== undefined) {
        bonuses[keyUpper] += val;
      } else {
        bonuses.skills[keyUpper] = (bonuses.skills[keyUpper] || 0) + val;
      }
    };

    // 1. Bônus de Inventário {E} (Equipado)
    const items = (characterSheetData.outros?.['Equipamento'] || '')
      .split(',')
      .map((s) => s.trim());
    items.forEach((item) => {
      if (!item.includes('{E}')) return;
      const matches = [...item.matchAll(/\((.*?):(.*?)\)/g)];
      matches.forEach((m) => {
        addBonus(m[1], m[2]);
      });
    });

    // 2. Bônus de Características [TAG:VAL]
    let talentosAtuais = characterSheetData.outros?.['Talentos'] || [];
    if (!Array.isArray(talentosAtuais)) {
      talentosAtuais =
        typeof talentosAtuais === 'string'
          ? talentosAtuais.split('/').map((s) => s.trim())
          : [];
    }
    talentosAtuais.forEach((talent, idx) => {
      // Varre o título do talento
      const matchesTitle = [...talent.matchAll(/\[(.*?):(.*?)]/g)];
      matchesTitle.forEach((m) => {
        addBonus(m[1], m[2]);
      });

      // Varre a descrição do talento (desc_talento_${idx})
      const desc = characterSheetData.outros?.[`desc_talento_${idx}`] || '';
      const matchesDesc = [...desc.matchAll(/\[(.*?):(.*?)]/g)];
      matchesDesc.forEach((m) => {
        addBonus(m[1], m[2]);
      });
    });

    return bonuses;
  };
  const invBonuses = getGlobalBonuses();

  const getSpellcastingStats = () => {
    const rawClass = (characterSheetData.info?.['Classe'] || '')
      .toLowerCase()
      .trim();
    const level = parseInt(characterSheetData.info?.['Nivel']) || 1;
    const profBonus = Math.floor((level - 1) / 4) + 2;

    const intVal =
      (parseInt(characterSheetData.atributos?.['INT']) || 10) +
      (invBonuses.INT || 0);
    const intMod = Math.floor((intVal - 10) / 2);

    const sabVal =
      (parseInt(characterSheetData.atributos?.['SAB']) || 10) +
      (invBonuses.SAB || 0);
    const sabMod = Math.floor((sabVal - 10) / 2);

    const carVal =
      (parseInt(characterSheetData.atributos?.['CAR']) || 10) +
      (invBonuses.CAR || 0);
    const carMod = Math.floor((carVal - 10) / 2);

    let spellAttr = 'CAR';
    let spellMod = carMod;

    if (
      rawClass.includes('mago') ||
      rawClass.includes('wizard') ||
      rawClass.includes('artifi') ||
      rawClass.includes('trapaceiro') ||
      rawClass.includes('trickster') ||
      rawClass.includes('cavaleiro arcano') ||
      rawClass.includes('eldritch')
    ) {
      spellAttr = 'INT';
      spellMod = intMod;
    } else if (
      rawClass.includes('cleri') ||
      rawClass.includes('clerigo') ||
      rawClass.includes('druid') ||
      rawClass.includes('ranger') ||
      rawClass.includes('patrulheiro') ||
      rawClass.includes('monk') ||
      rawClass.includes('monge')
    ) {
      spellAttr = 'SAB';
      spellMod = sabMod;
    } else if (
      rawClass.includes('bard') ||
      rawClass.includes('feitice') ||
      rawClass.includes('sorcerer') ||
      rawClass.includes('bruxo') ||
      rawClass.includes('warlock') ||
      rawClass.includes('paladin')
    ) {
      spellAttr = 'CAR';
      spellMod = carMod;
    } else {
      if (intMod >= sabMod && intMod >= carMod) {
        spellAttr = 'INT';
        spellMod = intMod;
      } else if (sabMod >= intMod && sabMod >= carMod) {
        spellAttr = 'SAB';
        spellMod = sabMod;
      } else {
        spellAttr = 'CAR';
        spellMod = carMod;
      }
    }

    const saveDCBonus = invBonuses.spellSaveDC || 0;
    const attackBonusItem = invBonuses.spellAttack || 0;

    return {
      attribute: spellAttr,
      modifier: spellMod,
      saveDC: 8 + profBonus + spellMod + saveDCBonus,
      attackBonus: profBonus + spellMod + attackBonusItem,
    };
  };

  const triggerEffect = (type) => {
    if (type === 'bag') {
      setBagEffect('animate-bag');
      AudioManager.play('bag');
      setTimeout(() => setBagEffect(''), 500);
      return;
    }

    setEffectClass(`animate-${type}`);
    let soundName = '';
    if (type === 'shake') soundName = 'damage';
    else if (type === 'sparkle') soundName = 'heal';
    else if (type === 'shield') soundName = 'shield';
    else if (type === 'rest') soundName = 'rest';

    if (soundName) {
      AudioManager.play(soundName);
      if (updateSessionState) {
        updateSessionState({
          triggerSound: {
            type: soundName,
            timestamp: Date.now(),
          },
        });
      }
    }

    setTimeout(() => setEffectClass(''), 1000);
  };

  // --- LÓGICA DE HOTBAR (ATALHOS) ---
  const hotbarItems = safeParseJSON(
    characterSheetData.outros?.['Hotbar'] || '[]',
    []
  );

  const addToHotbar = (item) => {
    if (hotbarItems.some((i) => i.name === item.name && i.type === item.type))
      return;
    if (hotbarItems.length >= 8) return;
    const newHotbar = [...hotbarItems, { ...item, id: Date.now() }];
    updateSheetField('outros', 'Hotbar', JSON.stringify(newHotbar));
    AudioManager.play('click');
  };

  const removeFromHotbar = (id) => {
    const newHotbar = hotbarItems.filter((i) => i.id !== id);
    updateSheetField('outros', 'Hotbar', JSON.stringify(newHotbar));
  };

  // Nível Up
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [levelUpSummary, setLevelUpSummary] = useState(null);
  const [levelUpApplying, setLevelUpApplying] = useState(false);
  const [levelUpData, setLevelUpData] = useState({
    pointsToSpend: 2,
    attributes: { FOR: 0, DES: 0, CON: 0, INT: 0, SAB: 0, CAR: 0 },
    hitDie: '8', // Padrão
    hpChoice: 'roll', // 'roll' ou 'fixed'
    hpRolledValue: 0,
  });

  // Monitor de HP para feedback usando useRef para evitar inconsistências em re-renders
  const currentHP = parseInt(charData?.recursos?.['PV Atual']) || 0;
  const lastHPRef = React.useRef(currentHP);

  // Monitor de PV Temporário
  const currentTempHP = parseInt(charData?.recursos?.['PV Temporário']) || 0;
  const lastTempHPRef = React.useRef(currentTempHP);

  React.useEffect(() => {
    const lastHP = lastHPRef.current;

    // Se ambos são iguais, ou se for a montagem inicial/transição com valores inválidos, ignora
    if (currentHP === lastHP) return;

    // Só executa o feedback se tivermos um histórico válido e diferente de zero
    if (lastHP > 0 && currentHP < lastHP) {
      triggerEffect('shake');
      // Abre tela de morte quando HP cai efetivamente a zero ou menos
      if (currentHP <= 0) {
        setTimeout(() => setDeathScreenOpen(true), 800);
      }
    } else if (currentHP > lastHP) {
      if (lastHP <= 0) {
        // Se estava morto e curou, remove a tela de morte
        setDeathScreenOpen(false);
      }
      triggerEffect('sparkle');
    }
    lastHPRef.current = currentHP;
  }, [currentHP]);

  React.useEffect(() => {
    const lastTempHP = lastTempHPRef.current;
    if (currentTempHP === lastTempHP) return;
    triggerEffect('shield');
    lastTempHPRef.current = currentTempHP;
  }, [currentTempHP]);

  const [quickRollOpen, setQuickRollOpen] = useState(false);
  const [localModifier, setLocalModifier] = useState(0);
  const [localRollMode, setLocalRollMode] = useState('normal');
  const [localQuantity, setLocalQuantity] = useState(1);

  const openJournal = () => {
    AudioManager.play('page');
    setShowJournal(true);
  };

  const changePage = (next) => {
    if (next === journalPage) return;
    const anim =
      next > journalPage ? 'animate-flip-forward' : 'animate-flip-backward';
    setPageAnimation(anim);
    AudioManager.play('page');
    setTimeout(() => {
      setJournalPage(next);
      setPageAnimation('');
    }, 500);
  };

  // Função auxiliar para verificar com segurança se uma magia/truque é válido e não vazio
  const isSpellNotEmpty = (m) => {
    if (!m) return false;
    if (typeof m === 'string') return m.trim() !== '';
    if (typeof m === 'object' && m.name) return String(m.name).trim() !== '';
    return false;
  };

  // Rastreador de círculos de magia ativos
  const [activeCircles, setActiveCircles] = React.useState(() => {
    const circles = [];
    Object.keys(charData?.magias || {}).forEach((k) => {
      if (k !== 'temMagia' && Array.isArray(charData.magias[k])) {
        if (charData.magias[k].some(isSpellNotEmpty)) {
          circles.push(k);
        }
      }
    });
    return circles;
  });

  React.useEffect(() => {
    AudioManager.play('paper');
  }, []);

  React.useEffect(() => {
    const circlesToAdd = [];
    Object.keys(charData?.magias || {}).forEach((k) => {
      if (k !== 'temMagia' && Array.isArray(charData.magias[k])) {
        if (charData.magias[k].some(isSpellNotEmpty)) {
          circlesToAdd.push(k);
        }
      }
    });

    let needsUpdate = false;
    circlesToAdd.forEach((c) => {
      if (!activeCircles.includes(c)) needsUpdate = true;
    });

    if (needsUpdate) {
      setActiveCircles((prev) =>
        Array.from(new Set([...prev, ...circlesToAdd]))
      );
    }
  }, [charData?.magias]);

  // Efeito para tocar sons disparados pelo mestre
  useEffect(() => {
    if (
      sessionState?.triggerSound &&
      sessionState.triggerSound.timestamp > Date.now() - 5000
    ) {
      const soundType = sessionState.triggerSound.type;

      // Toca o som
      AudioManager.play(soundType);

      // Aciona efeito visual correspondente na tela do jogador
      const soundToEffect = {
        damage: 'shake',
        heal: 'sparkle',
        shield: 'shield',
        rest: 'rest',
      };

      if (soundToEffect[soundType]) {
        const effectName = soundToEffect[soundType];
        setEffectClass(`animate-${effectName}`);
        setTimeout(
          () => setEffectClass(''),
          effectName === 'rest' ? 3000 : 1000
        );
      }
    }
  }, [sessionState?.triggerSound?.timestamp]);

  if (!charData)
    return (
      <div className={'p-10 text-center text-slate-500'}>
        {'Carregando ficha...'}
      </div>
    );

  // Helper para formatar bônus
  const fmtNum = (n) => {
    const num = parseInt(n);
    if (isNaN(num)) return n;
    return num >= 0 ? `+${num}` : num;
  };

  // Lógica de Level Up
  const xpAtual = parseInt(charData.info?.['XP']) || 0;
  const nivelAtual = parseInt(charData.info?.['Nivel']) || 1;
  const xpNecessario = nivelAtual * 1000;
  const podeSubirNivel = xpAtual >= xpNecessario;

  const handleAttributeChange = (attr, delta) => {
    setLevelUpData((prev) => {
      const currentPointsSpent = Object.values(prev.attributes).reduce(
        (a, b) => a + b,
        0
      );
      const newValue = prev.attributes[attr] + delta;

      if (newValue < 0) return prev;
      if (delta > 0 && currentPointsSpent >= 2) return prev; // Acabou os pontos

      return {
        ...prev,
        pointsToSpend: 2 - (currentPointsSpent + delta),
        attributes: { ...prev.attributes, [attr]: newValue },
      };
    });
  };

  const prepareLevelUp = () => { const nivelAtualLocal = clampNum(parseInt(charData?.info?.["Nível"]) || 1, 1, 20, 1); if (nivelAtualLocal >= 20) { setLevelUpSummary({ titulo: "Nível máximo", linhas: ["Este herói já está no nível 20."], snapshot: null }); return; } const infoClasse = getClassInfo(charData?.info?.Classe); const novoNivel = nivelAtualLocal + 1; setLevelUpData({ pointsToSpend: isAsiLevel(charData?.info?.Classe, novoNivel) ? 2 : 0, attributes: { FOR: 0, DES: 0, CON: 0, INT: 0, SAB: 0, CAR: 0 }, hitDie: String(infoClasse ? infoClasse.hitDie : (levelUpData.hitDie || "8")), hpChoice: levelUpData.hpChoice || "fixed", hpRolledValue: 0 }); setShowLevelUpModal(true); };
  const handleLevelUpConfirm = () => {
    if (levelUpApplying || window.__ddLevelUpApplying) return; window.__ddLevelUpApplying = true; setLevelUpApplying(true); setTimeout(() => { window.__ddLevelUpApplying = false; setLevelUpApplying(false); }, 1800);
    const newNivel = nivelAtual + 1;
    // Aplica os novos atributos primeiro
    const newAtributos = { ...charData.atributos };
    Object.keys(levelUpData.attributes).forEach((attr) => {
      if (levelUpData.attributes[attr] > 0) {
        newAtributos[attr] =
          (parseInt(newAtributos[attr]) || 10) + levelUpData.attributes[attr];
      }
    });

    // Calcula os modificadores de Constituição antigo e novo
    const oldConMod =
      Math.floor((parseInt(charData.atributos?.['CON']) || 10) - 10) / 2;
    const newConMod =
      Math.floor((parseInt(newAtributos['CON']) || 10) - 10) / 2;

    // HP Retroativo (aplica a diferença do modificador aos níveis anteriores)
    const retroactiveHp = Math.max(0, newConMod - oldConMod) * nivelAtual;

    // Calcula o HP recebido pelo nível atual
    let levelUpHp = 0;
    if (levelUpData.hpChoice === 'fixed') {
      levelUpHp =
        Math.floor(parseInt(levelUpData.hitDie) / 2) +
        1 +
        Math.floor(newConMod);
    } else {
      const rolled =
        levelUpData.hpRolledValue ||
        Math.floor(Math.random() * parseInt(levelUpData.hitDie)) + 1;
      levelUpHp = rolled + Math.floor(newConMod);
    }
    if (levelUpHp < 1) levelUpHp = 1;

    const currentMaxHp = parseInt(charData.recursos?.['PV Máximo'] || '0');
    const newMaxHp = currentMaxHp + retroactiveHp + levelUpHp;

    // --- CÁLCULO DE PROFICIÊNCIA E ATRIBUTOS (PERÍCIAS, ATAQUES, MAGIAS) ---
    const baseOldProf = Math.floor((nivelAtual - 1) / 4) + 2;
    const baseNewProf = Math.floor((newNivel - 1) / 4) + 2;
    const profDiff = baseNewProf - baseOldProf;

    const currentProf =
      parseInt(charData.info?.['Proficiência']) || baseOldProf;
    const finalProf = currentProf + profDiff;

    // Mapeamento de Perícias para Atributos
    const periciaToAttr = {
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

    const newPericias = JSON.parse(JSON.stringify(charData.pericias || {}));
    Object.keys(newPericias).forEach((nomePericia) => {
      const isNewFormat =
        typeof newPericias[nomePericia] === 'object' &&
        newPericias[nomePericia] !== null;
      const prof = isNewFormat ? newPericias[nomePericia].prof : false;
      let val =
        parseInt(
          isNewFormat ? newPericias[nomePericia].val : newPericias[nomePericia]
        ) || 0;

      let change = 0;
      // 1. Aumento por Proficiência (se tiver proficiência)
      if (prof && profDiff > 0) {
        change += profDiff;
      }

      // 2. Aumento por Atributo
      const attrKey = periciaToAttr[nomePericia];
      if (attrKey) {
        const oldAttrMod =
          Math.floor((parseInt(charData.atributos?.[attrKey]) || 10) - 10) / 2;
        const newAttrMod =
          Math.floor((parseInt(newAtributos[attrKey]) || 10) - 10) / 2;
        if (newAttrMod > oldAttrMod) {
          change += newAttrMod - oldAttrMod;
        }
      }

      if (change > 0) {
        val += change;
        const finalStr = val >= 0 ? `+${val}` : `${val}`;
        if (isNewFormat) {
          newPericias[nomePericia].val = finalStr;
        } else {
          newPericias[nomePericia] = finalStr;
        }
      }
    });

    // Ataques (Assume que os ataques listados se beneficiam da proficiência base do personagem)
    const newAtaques = JSON.parse(JSON.stringify(charData.ataques || []));
    if (profDiff > 0) {
      newAtaques.forEach((atk) => {
        let b = parseInt(atk.bonus?.replace('+', '')) || 0;
        b += profDiff;
        atk.bonus = b >= 0 ? `+${b}` : `${b}`;
      });
    }

    // Magia
    const newStatsMagia = JSON.parse(JSON.stringify(charData.statsMagia || {}));
    if (profDiff > 0) {
      let bAtk =
        parseInt(newStatsMagia['Bônus de Ataque']?.replace('+', '')) || 0;
      bAtk += profDiff;
      newStatsMagia['Bônus de Ataque'] = bAtk >= 0 ? `+${bAtk}` : `${bAtk}`;

      let salv = parseInt(newStatsMagia['Salvaguarda']) || 8;
      salv += profDiff;
      newStatsMagia['Salvaguarda'] = salv.toString();
    }

    const newData = {
      ...charData,
      info: {
        ...charData.info,
        Nivel: newNivel.toString(),
        XP: '0',
        Proficiência: finalProf.toString(),
      },
      recursos: { ...charData.recursos, 'PV Máximo': newMaxHp.toString() },
      atributos: newAtributos,
      pericias: newPericias,
      ataques: newAtaques,
      statsMagia: newStatsMagia,
    };

    const snapshotAntes = JSON.parse(JSON.stringify(charData || {})); const ganhosClasse = classFeaturesFor(charData?.info?.Classe, newNivel); const notasRaca = raceNotesFor(charData?.info?.["Raça"], newNivel); const slotsMerge = mergeSpellSlots(charData?.magias?.slots, charData?.info?.Classe, newNivel); if (Object.keys(slotsMerge.slots).length) newData.magias = { ...(charData?.magias || {}), slots: slotsMerge.slots }; const talentosAtuais = Array.isArray(charData?.outros?.Talentos) ? charData.outros.Talentos : []; const novosTalentos = [...ganhosClasse, ...notasRaca].filter((t) => !talentosAtuais.includes(t)); if (novosTalentos.length) newData.outros = { ...(charData?.outros || {}), Talentos: [...talentosAtuais, ...novosTalentos] }; if (newData.recursos) { newData.recursos["PV Máximo"] = String(clampNum(parseInt(newData.recursos["PV Máximo"]) || newMaxHp, 1, 9999, newMaxHp)); newData.recursos["PV Atual"] = String(clampNum(parseInt(newData.recursos["PV Atual"]) || 0, 0, parseInt(newData.recursos["PV Máximo"]) || 9999, 0)); } const linhasResumo = ["Nível " + nivelAtual + " → " + newNivel, "PV máximo +" + (levelUpHp + (retroactiveHp || 0)) + " (dado d" + levelUpData.hitDie + " + Constituição)", "Bônus de proficiência: +" + profForLevel(newNivel)]; if (isAsiLevel(charData?.info?.Classe, newNivel)) linhasResumo.push("Aumento de atributo ou talento disponível neste nível"); ganhosClasse.forEach((g) => linhasResumo.push("Nova característica: " + g)); notasRaca.forEach((g) => linhasResumo.push("Traço racial: " + g)); slotsMerge.gains.forEach((g) => linhasResumo.push("Espaços de magia — " + g)); if (!ganhosClasse.length && !notasRaca.length && !slotsMerge.gains.length) linhasResumo.push("Sem característica nova automática para esta classe/raça neste nível; a ficha continua editável."); updateSheetData(newData); setLevelUpSummary({ titulo: "Subiu para o nível " + newNivel + "!", linhas: linhasResumo, snapshot: snapshotAntes });

    setShowLevelUpModal(false);
    setLevelUpData({
      pointsToSpend: 2,
      attributes: { FOR: 0, DES: 0, CON: 0, INT: 0, SAB: 0, CAR: 0 },
      hitDie: '8',
      hpChoice: 'roll',
      hpRolledValue: 0,
    });
  };

  // Renderiza a ficha

  const isMyTurn = turnState?.activeChar === characterName;

  // Handler do modal de setup
  const handleSetupSave = async (formData) => {
    const newData = JSON.parse(JSON.stringify(charData));
    if (!newData.info) newData.info = {};
    if (!newData.recursos) newData.recursos = {};

        newData.info['Nome do Personagem'] = formData['Nome do Personagem'];
    newData.info['Classe'] = formData['Classe'];
    newData.info['Raça'] = formData['Raça'];
    newData.info['Antecedente'] = formData['Antecedente'];
    newData.info['Alinhamento'] = formData['Alinhamento'];
    newData.info['Jogador'] = formData['Jogador'];
    newData.info['Nivel'] = formData['Nivel'] || '1';

    const maxHp = parseInt(formData['PV Máximo']) || 1;
    newData.recursos['PV Máximo'] = String(maxHp);
    newData.recursos['PV Atual'] = String(maxHp);
    newData.recursos['PV Perdido'] = '0';
    newData.recursos['CA'] = formData['CA'] || '10';

    await updateSheetData(newData);
    setShowSetupModal(false);
  };

  return (
    <div
      className={`min-h-screen ${charData.outros?.['Background'] ? 'bg-slate-950/70' : 'bg-slate-950/0'} text-slate-100 pb-32 animate-fade-in relative z-10 transition-all duration-500 ${isMyTurn ? 'ring-8 ring-amber-500/30' : ''} ${effectClass.replace('animate-bag', '')}`}
    >
      {[
        // --- BACKGROUND CUSTOMIZADO ---
        charData.outros?.['Background'] && (
          <div
            key={'custom-background'}
            className={'fixed inset-0 z-[-1] pointer-events-none'}
            style={{
              backgroundImage: `url('${parseImageUrl(charData.outros['Background'])}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundAttachment: 'fixed',
              opacity: 0.35,
              mixBlendMode: 'luminosity',
            }}
          />
        ),

        // --- TELA DE MORTE ---
        isDeathScreenOpen && (
          <DeathScreen
            key={'death-screen'}
            modifier={deathRollModifier}
            maxHP={parseInt(charData.recursos?.['PV Máximo']) || 10}
            onClose={() => setDeathScreenOpen(false)}
            onBargain={() => {
              setDeathScreenOpen(false);
              if (setIsBargainOpen) setIsBargainOpen(true);
            }}
            onRoll={(result, mod) => {
              rollDice &&
                rollDice(
                  20,
                  result,
                  `💀 Dado de Morte${mod !== 0 ? ` (${mod >= 0 ? '+' : ''}${mod})` : ''}`,
                  false
                );
            }}
            onRevive={(fraction) => {
              const max = parseInt(charData.recursos?.['PV Máximo']) || 10;
              const newHP = Math.max(1, Math.floor(max * fraction));
              const newPerdido = max - newHP;
              const newData = {
                ...charData,
                recursos: {
                  ...charData.recursos,
                  'PV Atual': String(newHP),
                  'PV Perdido': String(newPerdido),
                  'PV Temporário': '0',
                },
              };
              updateSheetData(newData);
              setTimeout(() => {
                setDeathScreenOpen(false);
                triggerEffect('sparkle');
              }, 1200);
            }}
          />
        ),

        showSetupModal && (
          <CharacterSetupModal
            key={'setup-modal'}
            initialName={characterName}
            onSave={handleSetupSave}
            onClose={() => setShowSetupModal(false)}
          />
        ),

        // --- MODAL DE PIN ---
        isPinModalOpen && (
          <div
            key={'pin-modal'}
            className={
              'fixed inset-0 z-[2000] bg-black/90 backdrop-blur-md p-6 flex items-center justify-center animate-fade-in'
            }
            onClick={(e) =>
              e.target === e.currentTarget && setIsPinModalOpen(false)
            }
          >
            <div
              className={
                'bg-slate-900 border-2 border-amber-500/50 p-6 md:p-8 rounded-[3rem] w-full max-w-sm shadow-[0_0_50px_rgba(245,158,11,0.3)] flex flex-col gap-6'
              }
            >
              {[
                <div className={'flex justify-between items-center'}>
                  {[
                    <h3
                      className={
                        'text-amber-500 text-xl font-black uppercase tracking-tighter italic flex items-center gap-3'
                      }
                    >
                      {['🔒', 'Definir PIN']}
                    </h3>,
                    <button
                      onClick={() => setIsPinModalOpen(false)}
                      className={
                        'text-slate-500 hover:text-white text-2xl font-black'
                      }
                    >
                      {'✕'}
                    </button>,
                  ]}
                </div>,
                <p className={'text-slate-400 text-xs leading-relaxed'}>
                  {
                    'Defina um PIN de 4 dígitos para proteger sua ficha contra edições indevidas. Deixe em branco para remover a proteção.'
                  }
                </p>,
                <input
                  id={'pin-input'}
                  type={'password'}
                  maxLength={4}
                  placeholder={'Ex: 1234'}
                  className={
                    'bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-2xl tracking-[1em] text-white outline-none focus:border-amber-500/50 font-mono'
                  }
                />,
                <div className={'flex justify-end gap-3 pt-2'}>
                  {[
                    <button
                      onClick={() => setIsPinModalOpen(false)}
                      className={
                        'px-4 py-2 text-slate-400 hover:text-white uppercase font-black text-[10px] tracking-widest'
                      }
                    >
                      {'Cancelar'}
                    </button>,
                    <button
                      onClick={() => {
                        const val = document.getElementById('pin-input').value;
                        if (onUpdatePIN) onUpdatePIN(val);
                        setIsPinModalOpen(false);
                      }}
                      className={
                        'px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl transition-colors shadow-lg'
                      }
                    >
                      {'Salvar PIN'}
                    </button>,
                  ]}
                </div>,
              ]}
            </div>
          </div>
        ),

        // --- MODAL DE TEMA ---
        showThemeModal &&
        (() => {
          const PREDEFINED_THEMES = [
            { name: 'Padrão (Nenhum)', url: '', icon: '🌑' },
            {
              name: 'Calabouço',
              url: 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2000&auto=format&fit=crop',
              icon: '🏰',
            },
            {
              name: 'Planície',
              url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2000&auto=format&fit=crop',
              icon: '🌿',
            },
            {
              name: 'Taverna',
              url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=2000&auto=format&fit=crop',
              icon: '🍺',
            },
            {
              name: 'Floresta Mágica',
              url: 'https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=2000&auto=format&fit=crop',
              icon: '🌲',
            },
            {
              name: 'Céu Estrelado',
              url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2000&auto=format&fit=crop',
              icon: '✨',
            },
          ];

          return (
            <div
              key={'theme-modal'}
              className={
                'fixed inset-0 z-[2000] bg-black/90 backdrop-blur-md p-6 flex items-center justify-center animate-fade-in'
              }
              onClick={(e) =>
                e.target === e.currentTarget && setShowThemeModal(false)
              }
            >
              <div
                className={
                  'bg-slate-900 border-2 border-pink-500/50 p-6 md:p-8 rounded-[3rem] w-full max-w-2xl shadow-[0_0_50px_rgba(236,72,153,0.3)] flex flex-col gap-6'
                }
              >
                {[
                  <div className={'flex justify-between items-center'}>
                    {[
                      <h3
                        className={
                          'text-pink-500 text-xl md:text-2xl font-black uppercase tracking-tighter italic flex items-center gap-3'
                        }
                      >
                        {['🎨', 'Personalizar Fundo']}
                      </h3>,
                      <button
                        onClick={() => setShowThemeModal(false)}
                        className={
                          'text-slate-500 hover:text-white text-2xl font-black'
                        }
                      >
                        {'✕'}
                      </button>,
                    ]}
                  </div>,
                  <p
                    className={
                      'text-slate-400 text-xs md:text-sm leading-relaxed'
                    }
                  >
                    {
                      'Escolha um dos temas padrão ou cole o link para um GIF / Imagem da internet. O fundo irá se mesclar automaticamente com as cores escuras da ficha para não atrapalhar a leitura.'
                    }
                  </p>,
                  <div
                    className={
                      'grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4'
                    }
                  >
                    {PREDEFINED_THEMES.map((theme) => (
                      <button
                        key={theme.name}
                        onClick={() =>
                          updateSheetField('outros', 'Background', theme.url)
                        }
                        className={`h-20 md:h-24 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 transition-all ${charData.outros?.['Background'] === theme.url ? 'border-pink-500 bg-pink-500/20 shadow-lg scale-105' : 'border-slate-800 bg-slate-950 hover:border-pink-500/50'}`}
                      >
                        {[
                          <span className={'text-xl md:text-2xl'}>
                            {theme.icon}
                          </span>,
                          <span
                            className={
                              'text-[8px] md:text-[9px] font-black uppercase text-slate-300 text-center px-2'
                            }
                          >
                            {theme.name}
                          </span>,
                        ]}
                      </button>
                    ))}
                  </div>,
                  <div className={'border-t border-slate-800 pt-6 mt-2'}>
                    {[
                      <label
                        className={
                          'text-[10px] text-slate-500 font-black uppercase tracking-widest mb-3 block'
                        }
                      >
                        {'URL Customizada (Imagem ou GIF)'}
                      </label>,
                      <div className={'flex gap-2 md:gap-3'}>
                        {[
                          <input
                            id={'custom-bg-input'}
                            defaultValue={
                              charData.outros?.['Background'] &&
                                !PREDEFINED_THEMES.some(
                                  (t) =>
                                    t.url === charData.outros?.['Background']
                                )
                                ? charData.outros?.['Background']
                                : ''
                            }
                            placeholder={
                              'Cole o link direto da imagem aqui...'
                            }
                            className={
                              'flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-pink-500/50'
                            }
                          />,
                          <button
                            onClick={() => {
                              const val =
                                document.getElementById(
                                  'custom-bg-input'
                                ).value;
                              updateSheetField(
                                'outros',
                                'Background',
                                parseImageUrl(val)
                              );
                            }}
                            className={
                              'bg-pink-600 hover:bg-pink-500 text-white font-black uppercase text-[10px] px-4 md:px-6 rounded-xl transition-colors shadow-lg'
                            }
                          >
                            {'Aplicar'}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>
            </div>
          );
        })(),

        // --- NÉVOA DE FUNDO ---
        activeConditions.length > 0 && (
          <div
            key={'mist'}
            className={
              'fixed inset-0 pointer-events-none z-0 opacity-60 transition-all duration-1000 animate-pulse-soft'
            }
            style={{
              background:
                activeConditions
                  .filter((c) => c.color)
                  .map((c, i) => {
                    const pos = [
                      'at center',
                      'at 20% 20%',
                      'at 80% 80%',
                      'at 80% 20%',
                      'at 20% 80%',
                    ][i % 5];
                    return `radial-gradient(circle ${pos}, transparent 20%, ${c.color}66 100%)`;
                  })
                  .join(', ') ||
                `radial-gradient(circle at center, transparent 30%, #a855f777 100%)`,
              boxShadow: activeConditions
                .filter((c) => c.color)
                .map((c) => `inset 0 0 200px 80px ${c.color}55`)
                .join(', '),
            }}
          />
        ),

        // --- CAMADA DE AMBIENTE (CLIMA MULTIPLO) ---
        (() => {
          const activeEnvs = Array.isArray(sessionState?.environment)
            ? sessionState.environment
            : sessionState?.environment && sessionState.environment !== 'none'
              ? [sessionState.environment]
              : [];
          if (activeEnvs.length === 0 || activeEnvs.includes('none'))
            return null;

          // Determina a classe de cor combinada do tint (sutil)
          let tintClass = '';
          if (activeEnvs.includes('rain')) tintClass = 'bg-blue-500/10';
          else if (activeEnvs.includes('fog')) tintClass = 'bg-slate-300/10';
          else if (activeEnvs.includes('storm')) tintClass = 'bg-indigo-900/20';
          else if (activeEnvs.includes('night')) tintClass = 'bg-slate-950/10';
          else if (activeEnvs.includes('cave')) tintClass = 'bg-black/10';
          else if (activeEnvs.includes('blood-moon')) tintClass = 'bg-red-950/10';
          else if (activeEnvs.includes('dawn')) tintClass = 'bg-amber-400/10';
          else if (activeEnvs.includes('underwater')) tintClass = 'bg-cyan-900/20';
          else if (activeEnvs.includes('magic-dust')) tintClass = 'bg-purple-500/10';

          const overlays = [];
          overlays.push(
            <div
              key={'env-tint'}
              className={`absolute inset-0 transition-all duration-[2000ms] ${tintClass} ${(activeEnvs.includes('night') || activeEnvs.includes('cave') || activeEnvs.includes('blood-moon')) ? 'sheet-env-dark' : ''}`}
            />
          );

          if (activeEnvs.includes('night') || activeEnvs.includes('cave') || activeEnvs.includes('blood-moon')) {
            const vignette = activeEnvs.includes('blood-moon') ? 'radial-gradient(ellipse at center, transparent 52%, rgba(69,10,10,0.42) 100%)' : 'radial-gradient(ellipse at center, transparent 52%, rgba(2,6,23,0.40) 100%)';
            overlays.push(<div key={'env-vignette'} className={'absolute inset-0 pointer-events-none'} style={{ background: vignette }} />);
            overlays.push(<style key={'env-night-glow'}>{`div:has(> .sheet-env-dark) { text-shadow: 0 0 7px rgba(147,197,253,0.40), 0 0 2px rgba(147,197,253,0.35); }`}</style>);
          }
          if (activeEnvs.includes('underwater')) {
            overlays.push(
              <div key={'env-bubbles'} className={'absolute inset-0 pointer-events-none overflow-hidden'}>
                {Array.from({ length: 18 }).map((_, i) => (
                  <span key={i} className={'env-bubble'} style={{ left: `${(i * 53) % 100}%`, width: 6 + (i % 5) * 4, height: 6 + (i % 5) * 4, animationDuration: `${9 + (i % 6) * 2.5}s`, animationDelay: `${-(i * 1.7) % 12}s` }} />
                ))}
              </div>
            );
          }
          if (activeEnvs.includes('storm')) {
            overlays.push(
              <div
                key={'lightning-effect'}
                className={'absolute inset-0 animate-lightning'}
              />
            );
          }

          if (
            activeEnvs.includes('night') ||
            activeEnvs.includes('blood-moon')
          ) {
            overlays.push(
              <div key={'stars-container'} className={'absolute inset-0'}>
                {Array.from({ length: 40 }).map((_, i) => (
                  <div
                    key={`star-${i}`}
                    className={'absolute bg-white rounded-full animate-twinkle'}
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      width: `${Math.random() * 3}px`,
                      height: Math.random() * 3 + 'px',
                      '--twinkle-duration': `${2 + Math.random() * 4}s`,
                      opacity: 0.1 + Math.random() * 0.5,
                    }}
                  />
                ))}
              </div>
            );
          }

          if (activeEnvs.includes('fog')) {
            overlays.push(
              <div
                key={'fog-extra'}
                className={
                  'absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-white/5 animate-pulse-soft'
                }
              />
            );
          }

          return (
            <div
              key={'env-overlay'}
              className={'fixed inset-0 pointer-events-none z-[1]'}
            >
              {overlays}
            </div>
          );
        })(),

        // --- BANNER DE TURNO ---
        isMyTurn && (
          <div
            key={'turn-banner'}
            className={
              'fixed top-20 md:top-24 left-1/2 -translate-x-1/2 z-[60] bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 text-slate-900 px-4 md:px-8 py-1 md:py-2 rounded-full font-black uppercase tracking-[0.2em] md:tracking-[0.3em] shadow-[0_0_30px_rgba(251,191,36,0.6)] animate-bounce text-[9px] md:text-xs border-2 border-amber-200 whitespace-nowrap'
            }
          >
            {'🔥 É a sua vez!'}
          </div>
        ),

        <div
          key={'status-icons'}
          className={
            'fixed top-20 md:top-24 right-4 md:right-8 z-50 flex flex-col gap-2 md:gap-4'
          }
        >
          {(activeConditions || []).map((cond) => (
            <div
              key={cond.name}
              className={
                'group relative w-14 h-14 bg-slate-900/95 border-[3px] border-amber-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.2),inset_0_0_10px_rgba(0,0,0,0.5)] backdrop-blur-md cursor-help transition-all hover:scale-110 active:scale-95'
              }
              style={{
                borderColor: '#d97706',
                boxShadow: `0 0 0 2px #451a03, 0 0 20px ${cond.color || '#f59e0b'}44`,
              }}
              title={`${cond.name}: ${cond.turns} turnos restantes`}
            >
              {[
                <span
                  key={'icon'}
                  className={'text-3xl drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]'}
                >
                  {cond.icon}
                </span>,
                <span
                  key={'turns'}
                  className={
                    'absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 text-[10px] font-black px-1.5 py-0.5 rounded border-2 border-slate-950 shadow-lg'
                  }
                >
                  {cond.turns}
                </span>,

                <div
                  key={'tooltip'}
                  className={
                    'absolute right-16 top-0 bg-slate-900/95 border-2 border-amber-600 p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 whitespace-nowrap pointer-events-none shadow-2xl z-[100]'
                  }
                >
                  {[
                    <p
                      key={'name'}
                      className={
                        'text-xs font-black uppercase text-amber-500 mb-1'
                      }
                    >
                      {cond.name}
                    </p>,
                    <p
                      key={'duration'}
                      className={'text-[9px] text-slate-400 font-bold'}
                    >
                      {[
                        <span className={'text-amber-600 mr-1'}>{'⏳'}</span>,
                        `${cond.turns} rodada(s) restantes`,
                      ]}
                    </p>,
                  ]}
                </div>,
              ]}
            </div>
          ))}
        </div>,

        <ModernNavDock
          key={'player-nav-dock'}
          isMaster={false}
          characterName={characterName}
          characterImageUrl={characterImageUrl}
          characterClass={characterSheetData?.info?.['Classe'] || 'Aventureiro'}
          onUpdateImage={
            onUpdateImage ? (url) => onUpdateImage(parseImageUrl(url)) : null
          }
          onBack={onBack}
          onOpenSearch={onOpenCommandPalette}
          onOpenManual={onOpenManual}
          onOpenBattlemap={() => setIsBattlemapOpen(true)}
          onOpenWorldMap={() => setIsWorldMapOpen(true)}
          onOpenSpells={() => {
            const elSpell =
              document.getElementById('secao-grimorio-magias') ||
              document.querySelector('[data-section="spells"]');
            if (elSpell) elSpell.scrollIntoView({ behavior: 'smooth' });
            else window.dispatchEvent(new CustomEvent('open-system-spells'));
          }}
          onOpenLibrary={() => setIsLibraryOpen(true)}
          onOpenCrafting={onOpenCrafting}
          onOpenShop={onOpenShop}
          onOpenDiceSettings={() => setRollingModalOpen(true)}
          onOpenMentor={onOpenMentor}
          onOpenAudioSettings={onOpenAudioSettings}
          onToggleTree={onToggleTree}
          onOpenThemeModal={() => setShowThemeModal(true)}
          onOpenPin={() => setIsPinModalOpen(true)}
          onRequestDelete={onRequestDelete}
          onRest={handleDescansoLongo}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenBargain={() => setIsBargainOpen(true)}
          isShopEnabled={sessionState?.isShopEnabled || false}
        />,

        <main
          key={'sheet-main'}
          className={
            'max-w-7xl mx-auto p-4 md:p-6 pt-20 md:pt-24 space-y-6 md:space-y-10'
          }
        >
          <div
            className={
              'bg-slate-900 border-2 border-slate-800 p-4 md:p-6 rounded-[2rem] md:rounded-[2.5rem] shadow-xl'
            }
          >
            <div className={'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start'}>
              <div
                className={
                  'flex flex-col items-center text-center justify-center gap-1 border-r border-slate-800 pr-4 col-span-2 md:col-span-1 pb-4 md:pb-0 border-b md:border-b-0'
                }
              >
                <p
                  className={
                    'text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1'
                  }
                >
<img src={parseImageUrl(characterImageUrl || (characterSheetData.info && (characterSheetData.info.avatarUrl || characterSheetData.info.imageUrl)) || characterSheetData.imageUrl || characterSheetData.avatarUrl || characterSheetData.info?.portraitUrl || "/favicon-192.png")} alt="" className="w-28 h-28 shrink-0 rounded-2xl object-cover mx-auto border-2 border-amber-500/50" />,
                </p>
                <p
                  className={
                    'text-xl md:text-2xl font-black text-amber-400 tracking-tighter'
                  }
                >
                  {characterSheetData.info?.['Nome do Personagem'] || '---'}
                </p><p className={'text-xs text-slate-400 mt-1'}>{characterSheetData.info?.['Jogador'] ? 'Jogador: ' + characterSheetData.info['Jogador'] : ''}</p>
              </div>
              <div className={'space-y-4'}>
                <div>
                  <p
                    className={
                      'text-[8px] font-black text-slate-500 uppercase mb-1'
                    }
                  >
                    {'Classe'}
                  </p>
                  <p className={'text-sm font-bold text-white'}>
                    {characterSheetData.info?.['Classe'] || '---'}
                  </p>
                </div>
                <div>
                  <p
                    className={
                      'text-[8px] font-black text-slate-500 uppercase mb-1'
                    }
                  >
                    {'Raça'}
                  </p>
                  <p className={'text-sm font-bold text-white'}>
                    {characterSheetData.info?.['Raça'] || '---'}
                  </p>
                </div>
              </div>
              <div className={'space-y-4'}>
                <div>
                  <p
                    className={
                      'text-[8px] font-black text-slate-500 uppercase mb-1'
                    }
                  >
                    {'Antecedente'}
                  </p>
                  <p className={'text-sm font-bold text-white'}>
                    {characterSheetData.info?.['Antecedente'] || '---'}
                  </p>
                </div>
                <div>
                  <p
                    className={
                      'text-[8px] font-black text-slate-500 uppercase mb-1'
                    }
                  >
                    {'Alinhamento'}
                  </p>
                  <p className={'text-sm font-bold text-white'}>
                    {characterSheetData.info?.['Alinhamento'] || '---'}
                  </p>
                </div>
              </div>
              <div
                className={
                  'space-y-3 bg-slate-950/50 p-3 rounded-2xl border border-slate-800'
                }
              >
                <div className={'flex justify-between'}>
                  <p
                    className={'text-[8px] font-black text-slate-500 uppercase'}
                  >
                    {'Jogador'}
                  </p>
                  <p className={'text-[10px] font-bold text-white'}>
                    {characterSheetData.info?.['Jogador'] || '---'}
                  </p>
                </div>
                <div
                  className={
                    'flex justify-between border-t border-slate-800 pt-2'
                  }
                >
                  <p
                    className={'text-[8px] font-black text-slate-500 uppercase'}
                  >
                    {'XP'}
                  </p>
                  <p className={'text-[10px] font-bold text-amber-500'}>
                    {characterSheetData.info?.['XP'] || '0'}
<div className="mt-2"><div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-amber-500" style={{ width: Math.min(100, Math.max(0, ((xpAtual - ([0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000][parseInt(characterSheetData.info && characterSheetData.info['Nível']) - 1] || 0)) / ((([0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000][parseInt(characterSheetData.info && characterSheetData.info['Nível'])] || xpAtual) - ([0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000][parseInt(characterSheetData.info && characterSheetData.info['Nível']) - 1] || 0)) || 1)) * 100)) + "%" }} /></div><p className="text-[11px] text-stone-400 mt-1">{xpAtual} XP{podeSubirNivel ? " — pronto para subir de nível!" : ""}</p>{podeSubirNivel ? <button type="button" onClick={() => prepareLevelUp()} className="mt-1 px-2 py-1 rounded bg-amber-500 text-black text-xs font-bold">⬆️ Subir de nível</button> : null}</div>,
                  </p>
                </div>
                <div
                  className={
                    'flex justify-between border-t border-slate-800 pt-2'
                  }
                >
                  <p
                    className={'text-[8px] font-black text-slate-500 uppercase'}
                  >
                    {'Nível'}
                  </p>
                  <p onClick={() => setShowProgression(true)} title={'Ver progressão'} className={'text-2xl font-black text-white bg-white/10 border border-white/20 rounded-xl px-3 py-1 cursor-pointer hover:border-amber-400'}>
                    {characterSheetData.info?.['Nivel'] || '1'}
                  </p>
                </div>
                <div
                  className={
                    'flex justify-between items-center border-t border-slate-800 pt-2'
                  }
                >
                  {[
                    <p
                      className={
                        'text-[8px] font-black text-amber-500 uppercase'
                      }
                    >
                      {'Proficiência'}
                    </p>,
                    <p onClick={() => setShowProgression(true)} title={'Ver progressão'} className={'cursor-pointer text-2xl font-black text-amber-300 bg-amber-500/10 border border-amber-500/40 rounded-xl px-3 py-1'}>
                      {(() => {
                        const level =
                          parseInt(characterSheetData.info?.['Nivel']) || 1;
                        const prof = Math.floor((level - 1) / 4) + 2;
                        return `+${prof}`;
                      })()}
                    </p>,
                  ]}
                </div>
              </div>
            </div>
            <div
              className={
                'mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-slate-800 pt-4'
              }
            >
              {[
                <div key={'gender'} className={characterSheetData.info?.['Gênero'] && characterSheetData.info['Gênero'] !== '---' ? '' : 'hidden'}>
                  <p
                    className={
                      'text-[8px] font-black text-slate-500 uppercase mb-1'
                    }
                  >
                    {'Gênero'}
                  </p>
                  <p className={'text-sm font-bold text-white'}>
                    {characterSheetData.info?.['Gênero'] || '---'}
                  </p>
                </div>,
                <div key={'skin'} className={'flex items-center gap-2' + (characterSheetData.info?.['Cor da pele'] && characterSheetData.info['Cor da pele'] !== '---' ? '' : ' hidden')}>
                  <span
                    className={
                      'h-5 w-5 rounded-full border border-white/30 shadow-inner'
                    }
                    style={{
                      backgroundColor:
                        characterSheetData.appearance?.skinColor || '#64748b',
                    }}
                    aria-hidden={true}
                  />
                  <div>
                    <p
                      className={
                        'text-[8px] font-black text-slate-500 uppercase mb-1'
                      }
                    >
                      {'Cor da pele'}
                    </p>
                    <p className={'text-sm font-bold text-white'}>
                      {characterSheetData.info?.['Cor da pele'] || '---'}
                    </p>
                  </div>
                </div>,
              ]}
            </div>
          </div>
          ﻿<div key="xp-wide" onClick={() => setShowProgression(true)} title="Ver progressão" className={'mt-4 cursor-pointer rounded-2xl border border-amber-500/30 bg-slate-950/60 p-4 hover:border-amber-400/60'}>
{(() => { const lim=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
const nv=Math.min(20,Math.max(1,parseInt(characterSheetData.info?.['Nível'])||1)); const xp=parseInt(String(characterSheetData.info?.['XP']||'0').replace(/[^0-9]/g,''))||0;
const atual=lim[nv-1]||0; const prox=nv>=20?null:lim[nv]; const pct=prox?Math.min(100,Math.max(0,((xp-atual)/(prox-atual))*100)):100;
return (<div><div className={'flex flex-wrap justify-between gap-2 text-xs font-bold text-slate-300 mb-2'}>
<span>{'Experiência — Nível '+nv}</span><span className={'text-amber-300'}>{prox?(xp.toLocaleString('pt-BR')+' / '+prox.toLocaleString('pt-BR')+' XP (faltam '+(prox-xp).toLocaleString('pt-BR')+')'):(xp.toLocaleString('pt-BR')+' XP — nível máximo')}</span></div>
<div className={'h-4 w-full rounded-full bg-white/10 overflow-hidden'}><div className={'h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all'} style={{width:pct+'%'}}></div></div>
<p className={'text-[10px] text-slate-500 mt-1'}>{'Clique para ver o que você ganha nos próximos níveis'}</p></div>); })()}</div>,

﻿{showProgression && (<div key="progression-modal" className={'fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4'} onClick={() => setShowProgression(false)}>
<div className={'max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-500/30 bg-slate-950 p-6'} onClick={(e)=>e.stopPropagation()}>
<div className={'mb-4 flex items-start justify-between gap-4'}><div><h3 className={'text-xl font-black text-white'}>{'Progressão — '+(characterSheetData.info?.['Classe']||'Classe')}</h3>
<p className={'text-xs text-slate-400'}>{'O que você ganha nos próximos níveis'}</p></div>
<button onClick={() => setShowProgression(false)} className={'text-2xl leading-none text-slate-400 hover:text-white'}>{'×'}</button></div>
{(() => { const nv=Math.min(20,Math.max(1,parseInt(characterSheetData.info?.['Nível'])||1)); const classe=characterSheetData.info?.['Classe']; const niveis=[];
for(let n=nv+1;n<=Math.min(20,nv+5);n++){ const feats=classFeaturesFor(classe,n)||[]; const slots=mergeSpellSlots(characterSheetData.magias?.slots,classe,n);
niveis.push(<div key={'prog-'+n} className={'mb-3 rounded-2xl border border-white/10 bg-white/5 p-4'}>
<p className={'font-black text-amber-300'}>{'Nível '+n+' — proficiência +'+profForLevel(n)+(isAsiLevel(classe,n)?' • Aumento de atributo ou talento':'')}</p>
{feats.length?<ul className={'mt-2 list-disc pl-5 text-sm text-slate-200'}>{feats.map((f,i)=><li key={i}>{f}</li>)}</ul>:<p className={'mt-1 text-sm text-slate-400'}>{'Sem característica nova automática neste nível.'}</p>}
{slots.gains?.length?<p className={'mt-2 text-sm text-cyan-300'}>{'Espaços de magia: '+slots.gains.join(', ')}</p>:null}</div>); }
return niveis.length?niveis:<p className={'text-slate-300'}>{'Você já está no nível máximo.'}</p>; })()}</div></div>)},

<div className={'grid grid-cols-1 lg:grid-cols-12 gap-8'}>
            <div
              className={
                'lg:col-span-4 bg-slate-900 border-2 border-amber-500/20 p-6 rounded-[2.5rem] shadow-xl flex flex-col justify-center'
              }
            >
              <h4
                className={
                  'text-amber-500 font-black mb-4 uppercase text-[10px] tracking-widest italic'
                }
              >
                {'⚔️ Modificador de Vitalidade'}
              </h4>
              <div className={'space-y-4'}>
                <input
                  type={'number'}
                  id={'hpModifierInput'}
                  placeholder={'Valor'}
                  className={
                    'w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-4 text-white font-black text-2xl outline-none focus:border-amber-500 transition-all'
                  }
                />
                <div className={'grid grid-cols-3 gap-2'}>
                  <button
                    className={
                      'bg-red-900/20 hover:bg-red-600 text-red-500 hover:text-white font-black py-3 rounded-xl border border-red-500/30 transition-all uppercase text-[10px]'
                    }
                    onClick={async () => {
                      const val =
                        parseInt(
                          document.getElementById('hpModifierInput').value
                        ) || 0;
                      if (val <= 0) return;

                      AudioManager.play('damage');
                      triggerEffect('damage');
                      const newData = JSON.parse(
                        JSON.stringify(characterSheetData)
                      );
                      let temp =
                        parseInt(newData.recursos['PV Temporário']) || 0;
                      let danoRestante = val;

                      if (temp > 0) {
                        if (temp >= val) {
                          temp -= val;
                          danoRestante = 0;
                        } else {
                          danoRestante = val - temp;
                          temp = 0;
                        }
                      }

                      const perdido =
                        parseInt(newData.recursos['PV Perdido']) || 0;
                      const max = parseInt(newData.recursos['PV Máximo']) || 0;

                      newData.recursos['PV Perdido'] = perdido + danoRestante;
                      newData.recursos['PV Temporário'] = temp;
                      newData.recursos['PV Atual'] =
                        max - (perdido + danoRestante);

                      await updateSheetData(newData); // Envia para a planilha correta
                      document.getElementById('hpModifierInput').value = '';
                    }}
                  >
                    {'Dano'}
                  </button>
                  <button
                    className={
                      'bg-green-900/20 hover:bg-green-600 text-green-500 hover:text-white font-black py-3 rounded-xl border border-green-500/30 transition-all uppercase text-[10px]'
                    }
                    onClick={async () => {
                      const val =
                        parseInt(
                          document.getElementById('hpModifierInput').value
                        ) || 0;
                      if (val <= 0) return;

                      AudioManager.play('damage');
                      triggerEffect('damage');
                      const newData = JSON.parse(
                        JSON.stringify(characterSheetData)
                      );
                      const perdido =
                        parseInt(newData.recursos['PV Perdido']) || 0;
                      const max = parseInt(newData.recursos['PV Máximo']) || 0;

                      const novoPerdido = Math.max(0, perdido - val);
                      newData.recursos['PV Perdido'] = novoPerdido;
                      newData.recursos['PV Atual'] = max - novoPerdido;

                      await updateSheetData(newData);
                      document.getElementById('hpModifierInput').value = '';
                    }}
                  >
                    {'Cura'}
                  </button>
                  <button
                    className={
                      'bg-blue-900/20 hover:bg-blue-600 text-blue-500 hover:text-white font-black py-3 rounded-xl border border-blue-500/30 transition-all uppercase text-[10px]'
                    }
                    onClick={async () => {
                      const val =
                        parseInt(
                          document.getElementById('hpModifierInput').value
                        ) || 0;
                      if (val <= 0) return;

                      AudioManager.play('damage');
                      triggerEffect('damage');
                      const newData = JSON.parse(
                        JSON.stringify(characterSheetData)
                      );
                      const tempAtual =
                        parseInt(newData.recursos['PV Temporário']) || 0;
                      newData.recursos['PV Temporário'] = tempAtual + val;

                      await updateSheetData(newData);
                      document.getElementById('hpModifierInput').value = '';
                    }}
                  >
                    {'Escudo'}
                  </button>
                </div>
              </div>
            </div>
            <div
              className={'lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-4'}
            >
              {
                // CA, Iniciativa, Deslocamento, PV Máximo
                (() => {
                  const dexVal =
                    (parseInt(characterSheetData.atributos?.['DES']) || 10) +
                    (invBonuses.DES || 0);
                  const dexMod = Math.floor((dexVal - 10) / 2);
                  const autoCA = 10 + dexMod + (invBonuses.CA || 0);
                  const autoIni = dexMod + (invBonuses.Iniciativa || 0);

                  return [
                    [
                      'CA',
                      autoCA,
                      'text-blue-400',
                      '🛡️',
                      invBonuses.CA,
                      (val) => updateSheetField('recursos', 'CA', val),
                    ],
                    [
                      'Iniciativa',
                      autoIni,
                      'text-amber-500',
                      '⚡',
                      invBonuses.Iniciativa,
                      (val) => updateSheetField('recursos', 'Iniciativa', val),
                    ],
                    [
                      'Deslocamento',
                      (parseFloat(characterSheetData.recursos?.['Deslocamento']) <= 3 ? ((/anão|anao|halfling|gnomo/i.test(characterSheetData.raca || "") ? '7,5m' : '9m')) : characterSheetData.recursos?.['Deslocamento']),
                      'text-emerald-400',
                      '👣',
                      invBonuses.Deslocamento,
                      (val) =>
                        updateSheetField('recursos', 'Deslocamento', val),
                    ],
                    [
                      'PV Máximo',
                      characterSheetData.recursos?.['PV Máximo'],
                      'text-green-500',
                      '❤️',
                      0,
                      (val) => updateSheetField('recursos', 'PV Máximo', val),
                    ],
                  ].map(([label, val, color, icon, bonus, onUpdate]) => (
                    <div
                      key={label}
                      className={
                        'bg-slate-900 border-2 border-slate-800 p-5 rounded-[2rem] text-center shadow-xl transition-all relative group'
                      }
                    >
                      {[
                        label === 'Iniciativa' ? (
                          <button
                            onClick={() => {
                              const roll = Math.floor(Math.random() * 20) + 1;
                              const dexVal =
                                (parseInt(
                                  characterSheetData.atributos?.['DES']
                                ) || 10) + (invBonuses.DES || 0);
                              const dexMod = Math.floor((dexVal - 10) / 2);
                              const autoIniVal =
                                dexMod + (invBonuses.Iniciativa || 0);
                              const modifierVal = parseInt(
                                characterSheetData.recursos?.['Iniciativa']
                              );
                              const finalModifier =
                                isNaN(modifierVal) || modifierVal === 0
                                  ? autoIniVal
                                  : modifierVal;

                              const totalVal = roll + finalModifier;

                              // Rola o dado de Iniciativa
                              rollDice(
                                20,
                                roll,
                                `Iniciativa (${finalModifier >= 0 ? '+' : ''}${finalModifier})`,
                                false
                              );

                              // Atualiza fila de iniciativa
                              const currentOrder =
                                turnState?.initiativeOrder || [];
                              let updated = false;
                              let nextOrder = currentOrder.map((item) => {
                                if (
                                  item.name.toLowerCase() ===
                                  characterName.toLowerCase()
                                ) {
                                  updated = true;
                                  return { ...item, value: totalVal };
                                }
                                return item;
                              });

                              if (!updated) {
                                nextOrder.push({
                                  id: Date.now() + Math.random(),
                                  name: characterName,
                                  value: totalVal,
                                });
                              }

                              nextOrder.sort((a, b) => b.value - a.value);
                              if (updateInitiative) {
                                updateInitiative(nextOrder);
                              }
                            }}
                            className={
                              'w-8 h-8 rounded-xl bg-amber-500/10 hover:bg-amber-500/30 text-amber-500 hover:scale-110 active:scale-95 transition-all flex items-center justify-center mx-auto mb-1 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.25)] animate-pulse'
                            }
                            title={
                              'Rolar Iniciativa (D20 + Modificador) e enviar para o Turno'
                            }
                          >
                            {'🎲'}
                          </button>
                        ) : (
                          <span className={`${color} text-xl`}>{icon}</span>
                        ),
                        <p
                          className={
                            'text-[9px] font-black text-slate-500 uppercase mt-1'
                          }
                        >
                          {label}
                        </p>,
                        onUpdate ? (
                          <input
                            key={`${label}-${val}-${characterSheetData.recursos?.[label]}`}
                            className={`bg-transparent text-center text-2xl font-black ${color} outline-none w-full hover:bg-slate-800 rounded transition-colors`}
                            defaultValue={(() => {
                              const saved =
                                characterSheetData.recursos?.[label];
                              const parsed = parseInt(saved);
                              if (label === 'CA') {
                                if (
                                  saved === undefined ||
                                  saved === '' ||
                                  isNaN(parsed) ||
                                  parsed === 10
                                ) {
                                  return val;
                                }
                              }
                              return saved !== undefined &&
                                saved !== '' &&
                                !isNaN(parsed) &&
                                parsed !== 0
                                ? saved
                                : val;
                            })()}
                            onBlur={(e) => onUpdate(e.target.value)}
                          />
                        ) : (
                          <p className={`text-2xl font-black ${color}`}>
                            {val}
                          </p>
                        ),
                        bonus !== 0 && (
                          <span
                            className={
                              'absolute top-2 right-4 text-[8px] font-black text-amber-500 animate-pulse'
                            }
                          >{`+${bonus}`}</span>
                        ),
                      ]}
                    </div>
                  ));
                })()
              }
              <div
                className={
                  'col-span-2 bg-slate-900 border-2 border-slate-800 p-5 rounded-[2rem] text-center shadow-xl relative overflow-hidden'
                }
              >
                <div className={'absolute inset-0 opacity-10 bg-green-600'} />
                <p
                  className={
                    'text-[9px] font-black text-slate-500 uppercase relative z-10'
                  }
                >
                  {'PV Atual'}
                </p>
                <p
                  className={'text-5xl font-black text-green-500 relative z-10'}
                >
                  {characterSheetData.recursos?.['PV Atual']}
                </p>
                <div
                  className={
                    'w-full h-1.5 bg-slate-800 rounded-full mt-3 relative z-10 overflow-hidden'
                  }
                >
                  <div
                    className={'h-full bg-green-500'}
                    style={{
                      width: `${(parseInt(characterSheetData.recursos?.['PV Atual']) / parseInt(characterSheetData.recursos?.['PV Máximo'])) * 100}%`,
                    }}
                  />
                </div>
              </div>
              <div
                className={
                  'col-span-2 bg-slate-900 border-2 border-slate-800 p-5 rounded-[2rem] text-center shadow-xl flex flex-col justify-center relative overflow-hidden'
                }
              >
                <div className={'absolute inset-0 opacity-5 bg-cyan-500'} />
                <p
                  className={
                    'text-[9px] font-black text-slate-500 uppercase relative z-10'
                  }
                >
                  {'PV Temporário'}
                </p>
                <p
                  className={'text-5xl font-black text-cyan-400 relative z-10'}
                >
                  {characterSheetData.recursos?.['PV Temporário'] || '0'}
                </p>
              </div>
            </div>
          </div>
          <div
            className={`grid grid-cols-3 ${Object.keys(characterSheetData.atributos || {}).length > 6 ? 'sm:grid-cols-4 md:grid-cols-8' : 'md:grid-cols-6'} gap-4`}
          >
            {(Object.keys(characterSheetData.atributos || {}).length > 0
              ? Object.keys(characterSheetData.atributos)
              : ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR']
            ).map((key) => {
              const valueStr = characterSheetData.atributos?.[key] || '10';
              const bonus = invBonuses[key] || 0;
              const value = (parseInt(valueStr) || 10) + bonus;

              // Cálculo dinâmico do modificador: (Atributo - 10) / 2 arredondado para baixo.
              const modNum = Math.floor((value - 10) / 2);
              const mod = fmtNum(modNum);

              const level = parseInt(characterSheetData.info?.['Nivel']) || 1;
              const currentProf =
                parseInt(characterSheetData.info?.['Proficiência']) ||
                Math.floor((level - 1) / 4) + 2;
              const salvaguardas = characterSheetData.salvaguardas || {};
              const isSaveProf = salvaguardas[key] || false;
              const saveModNum = modNum + (isSaveProf ? currentProf : 0);
              const saveMod = fmtNum(saveModNum);

              return (
                <div
                  key={key}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    try {
                      const data = JSON.parse(
                        e.dataTransfer.getData('text/plain')
                      );
                      if (data && data.val)
                        updateSheetField('atributos', key, clampAttribute(data.val));
                    } catch (err) {
                      // Fallback para texto puro se necessário
                      const val = e.dataTransfer.getData('text/plain');
                      if (val && !isNaN(val))
                        updateSheetField('atributos', key, val);
                    }
                  }}
                  onClick={() => {
                    // Rola o dado de atributo
                    triggerExternalRoll(
                      20,
                      false,
                      modNum,
                      'normal',
                      1,
                      `Teste de ${key}`
                    );
                  }}
                  className={`bg-slate-900 border-2 rounded-3xl text-center shadow-xl hover:border-amber-500 hover:bg-slate-800/80 cursor-pointer transition-all overflow-hidden flex flex-col group/attr active:scale-95 ${valueStr !== '10' ? 'border-amber-500/50 shadow-amber-500/10' : 'border-slate-800'}`}
                >
                  {[
                    <div className={'p-3 pb-2'}>
                      <p
                        className={
                          'text-[9px] font-black text-slate-500 uppercase mb-1 group-hover/attr:text-amber-500'
                        }
                      >
                        {key}
                      </p>
                      <p
                        className={`text-xs font-bold italic ${valueStr !== '10' ? 'text-amber-500' : 'text-slate-400'}`}
                      >
                        {valueStr}
                      </p>
                    </div>,
                    <div className={'border-t border-slate-800 w-full'} />,
                    <div
                      className={
                        'p-4 bg-slate-950/40 flex-grow flex items-center justify-center relative'
                      }
                    >
                      {[
                        <p
                          className={`text-4xl font-black ${modNum >= 0 ? 'text-amber-500' : 'text-red-500'} group-hover/attr:scale-110 transition-transform`}
                        >
                          {mod}
                        </p>,
                        <span
                          className={
                            'absolute bottom-1 right-2 text-[8px] text-slate-700 opacity-0 group-hover/attr:opacity-100 uppercase font-black'
                          }
                        >
                          {'Rolar 🎲'}
                        </span>,
                      ]}
                    </div>,
                    <div
                      className={
                        'bg-slate-950/60 p-2 flex items-center justify-between text-[10px] w-full cursor-pointer hover:bg-slate-900 transition-colors group/save border-t border-slate-800'
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerExternalRoll(
                          20,
                          false,
                          saveModNum,
                          'normal',
                          1,
                          `Resistência de ${key}`
                        );
                      }}
                    >
                      {[
                        <div className={'flex items-center gap-1.5'}>
                          {[
                            <button
                              className={`w-2 h-2 rounded-full transition-all flex-shrink-0 ${characterSheetData.allowEditing ? 'cursor-pointer hover:scale-150 hover:bg-amber-400' : 'cursor-default'} ${isSaveProf ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]' : 'border border-slate-700 bg-slate-900/50'}`}
                              title={
                                characterSheetData.allowEditing
                                  ? 'Clique para alternar proficiência em Salvaguarda'
                                  : ''
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!characterSheetData.allowEditing) return;
                                const newSalvaguardas = {
                                  ...salvaguardas,
                                  [key]: !isSaveProf,
                                };
                                updateSheetField(
                                  'salvaguardas',
                                  null,
                                  newSalvaguardas
                                );
                                AudioManager.play('click');
                              }}
                            />,
                            <span
                              className={
                                'text-slate-500 group-hover/save:text-slate-300 font-bold uppercase tracking-wider text-[8px]'
                              }
                            >
                              {'Salvaguarda'}
                            </span>,
                          ]}
                        </div>,
                        <span className={'text-amber-500 font-black'}>
                          {saveMod}
                        </span>,
                      ]}
                    </div>,
                  ]}
                </div>
              );
            })}
          </div>
          <div
            className={
              'bg-slate-900 border-2 border-slate-800 rounded-[2.5rem] overflow-hidden shadow-xl'
            }
          >
            <div
              className={
                'bg-slate-800/50 px-6 py-4 border-b border-slate-700 flex items-center justify-between'
              }
            >
              <h3
                className={
                  'text-sm font-black text-slate-200 uppercase tracking-widest italic flex items-center gap-2'
                }
              >
                {'⚔️ Ataques e Conjuração'}
              </h3>
              <span
                className={
                  'hidden md:block text-[10px] text-slate-500 font-bold uppercase tracking-widest'
                }
              >
                {'Tabela de Combate'}
              </span>
            </div>
            <div className={'p-4 md:p-6 space-y-3'}>
              <div
                className={
                  'hidden md:grid grid-cols-12 px-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]'
                }
              >
                <div className={'col-span-4'}>{'Arma/Ataque'}</div>
                <div className={'col-span-2 text-center'}>{'Bônus'}</div>
                <div className={'col-span-3 text-center'}>{'Dano'}</div>
                <div className={'col-span-3 text-right'}>{'Tipo'}</div>
              </div>
              {
                // Linhas de Ataque
                (characterSheetData.ataques || []).map((atk, idx) => {
                  const isAtkProf = !!atk.prof;
                  const currentNivel =
                    parseInt(characterSheetData.info?.['Nivel']) || 1;
                  const fallbackProf = Math.floor((currentNivel - 1) / 4) + 2;
                  const profBonus =
                    parseInt(characterSheetData.info?.['Proficiência']) ||
                    fallbackProf;

                  return (
                    <div
                      key={`atk-${idx}`}
                      className={
                        'flex flex-col md:grid md:grid-cols-12 items-center bg-slate-950/40 border border-slate-800 p-4 rounded-2xl group hover:border-amber-500/40 transition-all relative gap-3 md:gap-0'
                      }
                    >
                      {[
                        <button
                          key={'btn-del'}
                          className={
                            'absolute -top-2 -right-2 w-6 h-6 bg-red-900 border border-red-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10'
                          }
                          onClick={() => {
                            const novosAtaques = [
                              ...characterSheetData.ataques,
                            ];
                            novosAtaques.splice(idx, 1);
                            updateSheetField('ataques', null, novosAtaques);
                          }}
                        >
                          {'×'}
                        </button>,

                        <button
                          key={'btn-pin'}
                          className={`absolute -top-2 -left-2 w-6 h-6 border rounded-full flex items-center justify-center text-[8px] opacity-100 md:opacity-0 group-hover:opacity-100 transition-all z-10 ${hotbarItems.some((i) => i.name === atk.nome && i.type === 'ataque') ? 'bg-amber-500 border-amber-300 text-white' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-amber-600'}`}
                          onClick={() =>
                            addToHotbar({
                              type: 'ataque',
                              name: atk.nome,
                              bonus: atk.bonus,
                              dano: atk.dano,
                              icon: '⚔️',
                              prof: isAtkProf,
                            })
                          }
                          title={'Fixar nos Atalhos'}
                        >
                          {'📌'}
                        </button>,

                        <div
                          className={
                            'w-full md:col-span-4 md:pr-2 flex items-center gap-2'
                          }
                        >
                          {[
                            <button
                              key={'btn-prof'}
                              onClick={() => {
                                if (!characterSheetData.allowEditing) return;
                                const novosAtaques = [
                                  ...characterSheetData.ataques,
                                ];
                                novosAtaques[idx].prof = !isAtkProf;
                                updateSheetField('ataques', null, novosAtaques);
                                AudioManager.play('click');
                              }}
                              className={`w-3 h-3 rounded-full flex-shrink-0 border transition-all ${isAtkProf
                                  ? 'bg-amber-500 border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.7)]'
                                  : 'bg-slate-950 border-slate-700 hover:border-slate-500'
                                }`}
                              title={
                                characterSheetData.allowEditing
                                  ? 'Alternar Proficiência com esta Arma'
                                  : 'Proficiência com esta Arma'
                              }
                            />,
                            <input
                              className={
                                'bg-transparent text-slate-200 font-bold text-base md:text-sm truncate uppercase tracking-tight outline-none flex-grow focus:text-amber-500'
                              }
                              defaultValue={atk.nome}
                              onBlur={(e) => {
                                const novosAtaques = [
                                  ...characterSheetData.ataques,
                                ];
                                novosAtaques[idx].nome = e.target.value;
                                updateSheetField('ataques', null, novosAtaques);
                              }}
                            />,
                          ]}
                        </div>,
                        <div className={'flex w-full md:contents gap-2'}>
                          {[
                            <div
                              className={
                                'flex-1 md:col-span-2 text-center flex items-center justify-center gap-1.5 bg-slate-900/50 md:bg-transparent p-2 md:p-0 rounded-xl md:rounded-none'
                              }
                            >
                              {[
                                <span
                                  className={
                                    'md:hidden text-[8px] font-black text-slate-600 uppercase mr-1'
                                  }
                                >
                                  {'ATK:'}
                                </span>,
                                <input
                                  className={
                                    'bg-slate-900 px-2 py-1 rounded-lg text-amber-500 font-black text-xs border border-slate-800 shadow-inner w-10 text-center outline-none focus:border-amber-500'
                                  }
                                  defaultValue={atk.bonus}
                                  onBlur={(e) => {
                                    const novosAtaques = [
                                      ...characterSheetData.ataques,
                                    ];
                                    novosAtaques[idx].bonus = e.target.value;
                                    updateSheetField(
                                      'ataques',
                                      null,
                                      novosAtaques
                                    );
                                  }}
                                />,
                                isAtkProf && (
                                  <span
                                    className={
                                      'text-[8px] text-amber-500/80 font-black font-mono select-none'
                                    }
                                    title={`Proficiência aplicada (+${profBonus})`}
                                  >{`+${profBonus}`}</span>
                                ),
                                <button
                                  onClick={() => {
                                    const baseBonus = parseInt(atk.bonus) || 0;
                                    const finalBonus =
                                      baseBonus + (isAtkProf ? profBonus : 0);
                                    triggerExternalRoll(
                                      20,
                                      false,
                                      finalBonus,
                                      'normal',
                                      1,
                                      atk.nome
                                    );
                                  }}
                                  className={
                                    'text-lg md:text-xs hover:scale-125 transition-transform cursor-pointer'
                                  }
                                  title={`Rolar Ataque (1d20${isAtkProf ? ` + ${parseInt(atk.bonus) || 0} + ${profBonus} Prof.` : ` + ${parseInt(atk.bonus) || 0}`})`}
                                >
                                  {'🎲'}
                                </button>,
                              ]}
                            </div>,
                            <div
                              className={
                                'flex-1 md:col-span-3 text-center px-1 flex items-center justify-center gap-1 bg-slate-900/50 md:bg-transparent p-2 md:p-0 rounded-xl md:rounded-none'
                              }
                            >
                              {[
                                <span
                                  className={
                                    'md:hidden text-[8px] font-black text-slate-600 uppercase mr-1'
                                  }
                                >
                                  {'DMG:'}
                                </span>,
                                <input
                                  className={
                                    'bg-transparent text-blue-400 font-black text-sm drop-shadow-[0_0_8px_rgba(59,130,246,0.3)] text-center outline-none w-full focus:text-white'
                                  }
                                  defaultValue={atk.dano}
                                  onBlur={(e) => {
                                    const novosAtaques = [
                                      ...characterSheetData.ataques,
                                    ];
                                    novosAtaques[idx].dano = e.target.value;
                                    updateSheetField(
                                      'ataques',
                                      null,
                                      novosAtaques
                                    );
                                  }}
                                />,
                                <button
                                  onClick={() => {
                                    const formula = (atk.dano || '1d6')
                                      .toLowerCase()
                                      .replace(/\s/g, '');
                                    const match = formula.match(
                                      /^(\d+)d(\d+)([+-]\d+)?$/
                                    );
                                    if (match) {
                                      const qty = Math.min(100, parseInt(match[1]) || 1);
                                      const sides = parseInt(match[2]) || 6;
                                      const bonus = parseInt(match[3]) || 0;
                                      triggerExternalRoll(
                                        sides,
                                        false,
                                        bonus,
                                        'normal',
                                        qty,
                                        `Dano: ${atk.nome}`
                                      );
                                    } else {
                                      // Fallback simples
                                      triggerExternalRoll(
                                        6,
                                        false,
                                        0,
                                        'normal',
                                        1,
                                        `Dano: ${atk.nome}`
                                      );
                                    }
                                  }}
                                  className={
                                    'text-lg md:text-xs hover:scale-125 transition-transform text-blue-400'
                                  }
                                  title={'Rolar Dano'}
                                >
                                  {'💥'}
                                </button>,
                              ]}
                            </div>,
                          ]}
                        </div>,
                        <div className={'w-full md:col-span-3 text-right'}>
                          <input
                            className={
                              'text-[10px] text-slate-500 font-black uppercase italic tracking-tighter bg-slate-900/50 px-2 py-1 rounded-md border border-slate-800 text-right outline-none w-full focus:text-slate-200'
                            }
                            defaultValue={atk.tipo}
                            onBlur={(e) => {
                              const novosAtaques = [
                                ...characterSheetData.ataques,
                              ];
                              novosAtaques[idx].tipo = e.target.value;
                              updateSheetField('ataques', null, novosAtaques);
                            }}
                          />
                        </div>,
                      ]}
                    </div>
                  );
                })
              }
              <button
                className={
                  'w-full py-3 bg-slate-800/50 hover:bg-slate-700/50 border border-dashed border-slate-700 rounded-xl text-slate-500 hover:text-amber-500 text-[10px] font-black uppercase tracking-widest transition-all'
                }
                onClick={() => {
                  const novosAtaques = [...(characterSheetData.ataques || [])];
                  novosAtaques.push({
                    nome: 'NOVO ATAQUE',
                    bonus: '+0',
                    dano: '1d6',
                    tipo: 'DANO',
                  });
                  updateSheetField('ataques', null, novosAtaques);
                  AudioManager.play('click');
                }}
              >
                {'+ Adicionar Ataque ou Magia'}
              </button>
            </div>
          </div>
          <div
            className={'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8'}
          >
            <div
              className={
                'lg:col-span-4 bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] shadow-xl flex flex-col h-[500px]'
              }
            >
              <div
                className={
                  'flex justify-between items-center mb-6 border-b border-amber-900/20 pb-3'
                }
              >
                {[
                  <h4
                    key={'title'}
                    className={
                      'text-amber-500 font-black flex items-center gap-2 uppercase text-xs italic'
                    }
                  >
                    {'🎯 Perícias'}
                  </h4>,
                  characterSheetData.allowEditing && (
                    <button
                      key={'sync-btn'}
                      className={
                        'bg-amber-900/20 hover:bg-amber-600/50 text-amber-500 hover:text-amber-200 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border border-amber-500/30 transition-all flex items-center gap-1 cursor-pointer'
                      }
                      title={
                        'Recalcular e sincronizar todas as perícias com base nos atributos e proficiências atuais'
                      }
                      onClick={() => {
                        const currentProf =
                          parseInt(characterSheetData.info?.['Proficiência']) ||
                          Math.floor(
                            (parseInt(characterSheetData.info?.['Nivel'] || 1) -
                              1) /
                            4
                          ) + 2;
                        const periciaToAttr = {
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
                        const newPericias = JSON.parse(
                          JSON.stringify(characterSheetData.pericias || {})
                        );
                        Object.keys(defaultPericias).forEach((key) => {
                          if (
                            typeof newPericias[key] !== 'object' ||
                            newPericias[key] === null
                          ) {
                            newPericias[key] = { val: '+0', prof: false };
                          }
                          const attr = periciaToAttr[key];
                          const attrVal =
                            (parseInt(characterSheetData.atributos?.[attr]) ||
                              10) + (invBonuses[attr] || 0);
                          const attrMod = Math.floor((attrVal - 10) / 2);
                          const isProf = newPericias[key].prof;
                          const skillBonus =
                            invBonuses.skills[key.toUpperCase()] || 0;
                          const finalVal =
                            attrMod + (isProf ? currentProf : 0) + skillBonus;
                          newPericias[key].val =
                            finalVal >= 0 ? `+${finalVal}` : `${finalVal}`;
                        });
                        updateSheetData({
                          ...characterSheetData,
                          pericias: newPericias,
                        });
                        AudioManager.play('level_up');
                      }}
                    >
                      {'🔄 Recalcular'}
                    </button>
                  ),
                ]}
              </div>
              <div
                className={
                  'flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-1'
                }
              >
                {(() => {
                  const currentProf =
                    parseInt(characterSheetData.info?.['Proficiência']) ||
                    Math.floor(
                      (parseInt(characterSheetData.info?.['Nivel'] || 1) - 1) /
                      4
                    ) + 2;
                  const periciaToAttr = {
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

                  const currentPericias = {
                    ...defaultPericias,
                    ...(characterSheetData.pericias || {}),
                  };
                  const sortedPericias = Object.entries(currentPericias).sort(
                    (a, b) => a[0].localeCompare(b[0])
                  );

                  return sortedPericias.map(([key, data]) => {
                    // Suporte a compatibilidade: se for string, converte pra novo formato assumindo sem proficiência
                    const isNewFormat =
                      typeof data === 'object' && data !== null;
                    const value = isNewFormat ? data.val : data;
                    const isProficient = isNewFormat ? data.prof : false;

                    const attrKey = periciaToAttr[key];
                    const attrVal =
                      (parseInt(characterSheetData.atributos?.[attrKey]) ||
                        10) + (invBonuses[attrKey] || 0);
                    const attrMod = Math.floor((attrVal - 10) / 2);
                    const skillBonus =
                      invBonuses.skills[key.toUpperCase()] || 0;
                    const baseValue =
                      attrMod + (isProficient ? currentProf : 0) + skillBonus;
                    const baseValueStr =
                      baseValue >= 0 ? `+${baseValue}` : `${baseValue}`;

                    const rawVal = parseInt(value) || 0;
                    const finalVal = rawVal + skillBonus;
                    const finalValStr =
                      finalVal >= 0 ? `+${finalVal}` : `${finalVal}`;

                    return (
                      <div
                        key={key}
                        className={
                          'flex justify-between items-center text-[11px] border-b border-slate-800/30 py-2.5 hover:bg-white/5 px-2 rounded-lg group transition-colors cursor-pointer'
                        }
                        onClick={(e) => {
                          // Don't roll if clicking the checkbox or input
                          if (
                            e.target.tagName === 'BUTTON' ||
                            e.target.tagName === 'INPUT'
                          )
                            return;
                          triggerExternalRoll(
                            20,
                            false,
                            finalVal,
                            'normal',
                            1,
                            key
                          );
                        }}
                      >
                        <span
                          className={
                            'text-slate-400 font-bold uppercase group-hover:text-slate-200 flex items-center gap-2'
                          }
                        >
                          <button
                            className={`w-2 h-2 rounded-full transition-all flex-shrink-0 ${characterSheetData.allowEditing ? 'cursor-pointer hover:scale-150 hover:bg-emerald-400' : 'cursor-default'} ${isProficient ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'border border-slate-700 bg-slate-900/50'}`}
                            title={
                              characterSheetData.allowEditing
                                ? 'Clique para inverter proficiência'
                                : ''
                            }
                            onClick={(e) => {
                              e.stopPropagation(); // Prevents roll when toggling proficiency
                              if (!characterSheetData.allowEditing) return;
                              const newPericias = JSON.parse(
                                JSON.stringify(
                                  characterSheetData.pericias || {}
                                )
                              );
                              if (
                                typeof newPericias[key] !== 'object' ||
                                newPericias[key] === null
                              ) {
                                newPericias[key] = {
                                  val: newPericias[key] || '+0',
                                  prof: false,
                                };
                              }
                              const isNowProf = !isProficient;
                              newPericias[key].prof = isNowProf;

                              let numericVal =
                                parseInt(newPericias[key].val) || 0;
                              numericVal += isNowProf
                                ? currentProf
                                : -currentProf;
                              newPericias[key].val =
                                numericVal >= 0
                                  ? `+${numericVal}`
                                  : `${numericVal}`;

                              updateSheetData({
                                ...characterSheetData,
                                pericias: newPericias,
                              });
                            }}
                          />
                          {key}
                          {skillBonus !== 0 && (
                            <span
                              className={
                                'text-[9px] text-amber-400 ml-1 font-normal lowercase tracking-widest'
                              }
                              title={'Bônus de Equipamento'}
                            >{`(${skillBonus > 0 ? '+' + skillBonus : skillBonus})`}</span>
                          )}
                        </span>
                        <div className={'text-right flex items-center gap-2'}>
                          <span
                            className={
                              'text-[9px] text-slate-600 font-bold hidden group-hover:block transition-all'
                            }
                            title={'Valor base puro (Atributo + Proficiência)'}
                          >{`[${baseValueStr}]`}</span>
                          {characterSheetData.allowEditing ? (
                            <input
                              key={`input-${key}-${skillBonus}`}
                              className={
                                'bg-transparent text-amber-400 font-black w-8 text-right outline-none hover:bg-slate-800 focus:bg-slate-800 rounded transition-colors cursor-text'
                              }
                              defaultValue={finalValStr}
                              onClick={(e) => e.stopPropagation()}
                              onBlur={(e) => {
                                const newVal = parseInt(e.target.value) || 0;
                                const newBaseVal = newVal - skillBonus;
                                const newBaseValStr =
                                  newBaseVal >= 0
                                    ? `+${newBaseVal}`
                                    : `${newBaseVal}`;

                                const newPericias = JSON.parse(
                                  JSON.stringify(
                                    characterSheetData.pericias || {}
                                  )
                                );
                                if (
                                  typeof newPericias[key] !== 'object' ||
                                  newPericias[key] === null
                                ) {
                                  newPericias[key] = {
                                    val: newBaseValStr,
                                    prof: isProficient,
                                  };
                                } else {
                                  newPericias[key].val = newBaseValStr;
                                }
                                updateSheetData({
                                  ...characterSheetData,
                                  pericias: newPericias,
                                });
                              }}
                            />
                          ) : (
                            <span
                              className={
                                'text-amber-400 font-black w-6 text-right inline-block'
                              }
                            >
                              {finalValStr}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
            <div
              key={'talents-section'}
              className={
                'lg:col-span-8 bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] shadow-xl flex flex-col'
              }
            >
              {[
                <div
                  key={'talents-header'}
                  className={
                    'flex justify-between items-center mb-6 border-b border-purple-900/20 pb-3'
                  }
                >
                  {[
                    <h4
                      key={'talents-title'}
                      className={
                        'text-purple-400 font-black uppercase text-xs italic flex items-center gap-2 tracking-widest'
                      }
                    >
                      {'✨ Características e Talentos'}
                    </h4>,
                    <button
                      key={'add-talent-btn'}
                      className={
                        'bg-purple-900/30 hover:bg-purple-600 text-purple-400 hover:text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border border-purple-500/30 transition-all'
                      }
                      onClick={() => {
                        let talentosAtuais =
                          characterSheetData.outros?.['Talentos'] || [];
                        if (!Array.isArray(talentosAtuais)) {
                          talentosAtuais =
                            typeof talentosAtuais === 'string'
                              ? talentosAtuais.split('/').map((s) => s.trim())
                              : [];
                        }
                        const newTalents = [...talentosAtuais];
                        newTalents.push(''); // Adiciona espaço vazio
                        updateSheetField(
                          'outros',
                          'Talentos',
                          newTalents.join(' / ')
                        );
                      }}
                    >
                      {'+ ADICIONAR'}
                    </button>,
                  ]}
                </div>,

                <div
                  key={'talents-list'}
                  className={
                    'space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-grow h-[400px]'
                  }
                >
                  {
                    // Pega a lista atual ou um array de 4 itens como base mínima (por compatibilidade)
                    (() => {
                      let talentosAtuais =
                        characterSheetData.outros?.['Talentos'] || [];
                      if (!Array.isArray(talentosAtuais)) {
                        talentosAtuais =
                          typeof talentosAtuais === 'string'
                            ? talentosAtuais.split('/').map((s) => s.trim())
                            : [];
                      }

                      // Garante que tenha pelo menos 1 item na tela
                      if (talentosAtuais.length === 0) talentosAtuais = [''];

                      return talentosAtuais.map((talentTitle, idx) => {
                        const talentDesc =
                          characterSheetData.outros?.[`desc_talento_${idx}`] ||
                          '';

                        if (talentosAtuais.findIndex((t) => cleanTraitText(t).toLowerCase() === cleanTraitText(talentTitle).toLowerCase()) < idx) return null;
                        return (
                          <div
                            key={`talent-${idx}-${translateFeatureName(talentTitle)}`}
                            className={
                              'bg-slate-950/50 p-4 rounded-3xl border border-slate-800 group focus-within:border-purple-500/50 transition-all relative'
                            }
                          >
                            {[
                              <button
                                key={`delete-${idx}`}
                                className={
                                  'absolute top-3 right-4 text-[10px] text-slate-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 uppercase tracking-widest font-black'
                                }
                                onClick={() => {
                                  if (
                                    confirm(
                                      `Excluir a característica "${talentTitle || 'vazia'}"?`
                                    )
                                  ) {
                                    const newTalents = [...talentosAtuais];
                                    newTalents.splice(idx, 1);
                                    const fullData = JSON.parse(
                                      JSON.stringify(characterSheetData)
                                    );
                                    if (!fullData.outros) fullData.outros = {};
                                    fullData.outros['Talentos'] =
                                      newTalents.join(' / ');
                                    updateSheetData(fullData);
                                  }
                                }}
                              >
                                {'×'}
                              </button>,

                              <input
                                className={
                                  'bg-transparent text-slate-100 font-bold text-sm uppercase outline-none focus:text-purple-400 block w-full pr-10'
                                }
                                placeholder={'Nova Característica...'}
                                key={`input-${idx}-${translateFeatureName(talentTitle)}`}
                                defaultValue={cleanTraitText(talentTitle)}
                                onBlur={(e) => {
                                  const newValue = e.target.value;
                                  if (newValue === talentTitle) return;
                                  const newTalents = [...talentosAtuais];
                                  newTalents[idx] = newValue;
                                  updateSheetField(
                                    'outros',
                                    'Talentos',
                                    newTalents.join(' / ')
                                  );
                                }}
                              />,

                              <textarea
                                className={
                                  'w-full bg-transparent text-[11px] text-slate-400 italic leading-tight outline-none resize-none placeholder:text-slate-800 mt-2'
                                }
                                placeholder={
                                  'Clique para descrever o efeito...'
                                }
                                key={`desc-input-${idx}-${talentDesc}`}
                                rows={2}
                                defaultValue={cleanFeatureText(talentDesc)}
                                onBlur={(e) => {
                                  const newValue = e.target.value;
                                  if (newValue === talentDesc) return;
                                  updateSheetField(
                                    'outros',
                                    `desc_talento_${idx}`,
                                    newValue
                                  );
                                }}
                              />,
                            ]}
                          </div>
                        );
                      });
                    })()
                  }
                </div>,
              ]}
            </div>
          </div>
          <div className={'grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6'}>
            {Object.entries(characterSheetData.personalidade || {}).map(
              ([key, value]) => (
                <div
                  key={key}
                  className={
                    'bg-slate-900/50 border border-slate-800 p-5 rounded-3xl shadow-sm hover:bg-slate-900 transition-colors group'
                  }
                >
                  <h4
                    className={
                      'text-amber-600 font-black mb-2 uppercase text-[9px] tracking-[0.2em] italic flex items-center gap-1.5'
                    }
                  >
                    {key}
                  </h4>
                  <p
                    className={
                      'text-slate-400 text-[11px] leading-snug italic group-hover:text-slate-200 transition-colors'
                    }
                  >
                    {value || '---'}
                  </p>
                </div>
              )
            )}
          </div>
          <div
            key={'block-7'}
            className={'mt-12 space-y-8 border-t border-slate-800 pt-12'}
          >
            {[
              <h3
                key={'treasury-title'}
                className={
                  'text-3xl font-black text-amber-500 uppercase tracking-tighter italic flex items-center gap-4'
                }
              >
                {'🔨 Bolsa de Tesouros e Itens'}
              </h3>,

              <div
                key={'treasury-grid'}
                className={'grid grid-cols-1 lg:grid-cols-12 gap-8'}
              >
                {[
                  <div className={'lg:col-span-4 grid grid-cols-1 gap-4'}>
                    {[
                      ['PO', 'Ouro', 'bg-amber-500/20 text-amber-500'],
                      ['PP', 'Prata', 'bg-slate-400/20 text-slate-400'],
                      ['PC', 'Cobre', 'bg-orange-700/20 text-orange-700'],
                    ].map(([sigla, nome, colorClass]) => (
                      <div
                        key={sigla}
                        className={
                          'bg-slate-900 border-2 border-slate-800 p-6 rounded-[2rem] flex items-center justify-between shadow-xl group hover:border-amber-500/30 transition-all'
                        }
                      >
                        {[
                          <div className={'flex items-center gap-4'}>
                            {[
                              <div
                                className={`${colorClass} w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner`}
                              >
                                {sigla}
                              </div>,
                              <p
                                className={
                                  'text-sm font-black text-slate-500 uppercase tracking-widest'
                                }
                              >
                                {nome}
                              </p>,
                            ]}
                          </div>,
                          <input
                            key={`${sigla}-${characterSheetData.outros?.[sigla] || '0'}`}
                            type={'text'}
                            className={
                              'bg-transparent text-3xl font-black text-white text-right w-24 outline-none focus:text-amber-500 transition-colors'
                            }
                            defaultValue={
                              characterSheetData.outros?.[sigla] || '0'
                            }
                            onBlur={(e) => {
                              if (
                                characterSheetData.outros?.[sigla] !==
                                e.target.value
                              ) {
                                AudioManager.play('coins');
                                updateSheetField(
                                  'outros',
                                  sigla,
                                  e.target.value
                                );
                              }
                            }}
                          />,
                        ]}
                      </div>
                    ))}
                  </div>,

                  <div
                    key={'bag-section'}
                    className={`lg:col-span-8 bg-slate-900 border-2 border-slate-800 p-8 rounded-[3rem] shadow-xl flex flex-col transition-transform ${bagEffect}`}
                  >
                    {[
                      <div
                        key={'bag-header'}
                        className={'flex justify-between items-center mb-6'}
                      >
                        {[
                          <h4
                            key={'bag-title'}
                            className={
                              'text-slate-400 font-black uppercase text-xs tracking-widest flex items-center gap-2 italic'
                            }
                          >
                            {'🎒 Mochila de Itens'}
                          </h4>,
                          <span
                            key={'bag-hint'}
                            className={
                              'text-[10px] text-slate-600 font-bold uppercase'
                            }
                          >
                            {isEditingInventory
                              ? 'Editando...'
                              : 'Clique para editar'}
                          </span>,
                        ]}
                      </div>,

                      <div
                        className={`bg-slate-950/40 border-2 border-slate-800 rounded-3xl p-6 flex-grow min-h-[160px] transition-all ${isEditingInventory ? 'border-amber-500/50 ring-2 ring-amber-500/10' : 'hover:border-slate-700 hover:bg-slate-950/60'}`}
                      >
                        {useVisualInventory && !isEditingInventory ? (
                          <VisualInventory
                            itemsString={
                              characterSheetData.outros?.['Equipamento'] || ''
                            }
                            onUpdate={(newVal) =>
                              updateSheetField('outros', 'Equipamento', newVal)
                            }
                            onToggleClassic={() => setIsEditingInventory(true)}
                          />
                        ) : isEditingInventory ? (
                          <textarea
                            autoFocus={true}
                            className={
                              'w-full h-40 bg-transparent text-slate-300 font-medium text-sm outline-none resize-none leading-relaxed'
                            }
                            placeholder={'Item 1, Item 2, Item 3...'}
                            defaultValue={
                              characterSheetData.outros?.['Equipamento'] || ''
                            }
                            onBlur={(e) => {
                              setIsEditingInventory(false);
                              updateSheetField(
                                'outros',
                                'Equipamento',
                                e.target.value
                              );
                            }}
                          />
                        ) : (
                          <div
                            className={
                              'flex flex-wrap gap-2.5 content-start cursor-pointer'
                            }
                            onClick={() => setIsEditingInventory(true)}
                          >
                            {[
                              (characterSheetData.outros?.['Equipamento'] || '')
                                .split(',')
                                .map((item, idx) => {
                                  const cleanItem = item.trim();
                                  if (!cleanItem || cleanItem === '-')
                                    return null;
                                  return (
                                    <span
                                      key={`item-${idx}-${cleanItem}`}
                                      className={
                                        'bg-amber-600/10 text-amber-400 px-4 py-1.5 rounded-full text-[10px] font-black border border-amber-600/20 shadow-sm transition-all hover:scale-105 hover:bg-amber-600/20 uppercase tracking-tight'
                                      }
                                    >
                                      {cleanItem}
                                    </span>
                                  );
                                })
                                .filter(Boolean),
                              (characterSheetData.outros?.['Equipamento'] || '')
                                .split(',')
                                .filter(
                                  (item) =>
                                    item.trim() !== '' && item.trim() !== '-'
                                ).length === 0 && (
                                <p className={'text-slate-700 italic text-sm'}>
                                  {
                                    'Mochila vazia... Clique para adicionar itens.'
                                  }
                                </p>
                              ),
                            ]}
                          </div>
                        )}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
          <div
            key={'grimoire-section'}
            className={'mt-12 space-y-8 border-t border-slate-800 pt-12'}
          >
            {[
              <div
                key={'grimoire-header'}
                className={
                  'flex flex-col md:flex-row items-center justify-between gap-6'
                }
              >
                {[
                  (() => {
                    const stats = getSpellcastingStats();
                    return (
                      <h3
                        key={'grimoire-title'}
                        className={
                          'text-3xl font-black text-blue-500 uppercase tracking-tighter italic flex items-center gap-4'
                        }
                      >
                        {[
                          '🧙🏾‍♂️ Grimório Arcano',
                          <span
                            className={
                              'text-[9px] font-black bg-blue-950/60 border border-blue-500/30 text-blue-400 px-3 py-1 rounded-full uppercase tracking-wider not-italic'
                            }
                          >{`Conjurador: ${stats.attribute}`}</span>,
                        ]}
                      </h3>
                    );
                  })(),

                  <div className={'flex gap-4'}>
                    {(() => {
                      const stats = getSpellcastingStats();
                      const displayedStats = {
                        Salvaguarda: stats.saveDC,
                        Modificador:
                          stats.modifier >= 0
                            ? `+${stats.modifier}`
                            : stats.modifier,
                        'Bônus de Ataque':
                          stats.attackBonus >= 0
                            ? `+${stats.attackBonus}`
                            : stats.attackBonus,
                      };
                      return Object.entries(displayedStats).map(
                        ([key, value]) => (
                          <div
                            key={key}
                            className={
                              'bg-blue-950/20 border border-blue-500/30 px-6 py-3 rounded-2xl text-center shadow-lg animate-fade-in'
                            }
                          >
                            {[
                              <p
                                className={
                                  'text-[8px] font-black text-blue-400 uppercase tracking-widest mb-1'
                                }
                              >
                                {key}
                              </p>,
                              <p className={'text-xl font-black text-blue-50'}>
                                {value}
                              </p>,
                            ]}
                          </div>
                        )
                      );
                    })()}
                  </div>,

                  <select
                    className={
                      'bg-slate-800 text-blue-400 text-[10px] font-black uppercase p-2 rounded-xl border border-blue-500/30 outline-none cursor-pointer'
                    }
                    onChange={(e) => {
                      const nivel = e.target.value;
                      if (!nivel) return;

                      // Mostra no UI
                      setActiveCircles((prev) =>
                        Array.from(new Set([...prev, nivel]))
                      );

                      const novaMagia = {
                        ...characterSheetData.magias,
                        temMagia: true,
                      };
                      if (!novaMagia[nivel])
                        novaMagia[nivel] = ['', '', '', ''];
                      updateSheetField('magias', nivel, novaMagia[nivel]);
                      e.target.value = ''; // Reseta o select
                    }}
                  >
                    {[
                      <option value={''}>{'+ ADICIONAR CÍRCULO'}</option>,
                      [
                        'Infusões',
                        'Círculo 0 (Truques)',
                        'Círculo 1',
                        'Círculo 2',
                        'Círculo 3',
                        'Círculo 4',
                        'Círculo 5',
                        'Círculo 6',
                        'Círculo 7',
                        'Círculo 8',
                        'Círculo 9',
                      ].map((n, i) => (
                        <option key={'opt-' + n + '-' + i} value={n}>
                          {n}
                        </option>
                      )),
                    ]}
                  </select>,
                ]}
              </div>,

              <div className={'grid grid-cols-1 xl:grid-cols-2 gap-10'}>
                {Object.keys(characterSheetData.magias || {})
                  .filter(
                    (k) =>
                      k !== 'temMagia' &&
                      Array.isArray(characterSheetData.magias[k])
                  )
                  .filter((k) => activeCircles.includes(k)) // Oculta ciclos apagados
                  .sort()
                  .map((nivel) => {
                    const lista = characterSheetData.magias[nivel];
                    // Lógica para esconder círculo se estiver totalmente vazio (opcional)
                    // Se quiser que ele suma ao apagar tudo, descomente a linha abaixo:
                    // if (lista.every(m => !m || m === "")) return null;

                    return (
                      <div
                        key={nivel}
                        className={
                          'bg-slate-900 border-2 border-slate-800 p-8 rounded-[3.5rem] shadow-2xl relative group'
                        }
                      >
                        {[
                          <button
                            className={
                              'absolute top-6 right-6 text-slate-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100'
                            }
                            onClick={() => {
                              if (confirm(`Deseja apagar todo o ${nivel}?`)) {
                                // 1. Oculta no UI local
                                setActiveCircles((prev) =>
                                  prev.filter((c) => c !== nivel)
                                );

                                // 2. Prepara dados vazios para sobescrever células na planilha
                                AudioManager.play('damage');
                                triggerEffect('damage');
                                const newData = JSON.parse(
                                  JSON.stringify(characterSheetData)
                                );
                                if (!newData.magias) newData.magias = {};
                                newData.magias[nivel] = ['', '', '', ''];

                                if (!newData.outros) newData.outros = {};
                                [0, 1, 2, 3].forEach((idx) => {
                                  newData.outros[`spell_desc_${nivel}_${idx}`] =
                                    '';
                                });

                                newData.magias.temMagia = Object.keys(
                                  newData.magias
                                ).some(
                                  (k) =>
                                    k !== 'temMagia' &&
                                    Array.isArray(newData.magias[k]) &&
                                    newData.magias[k].some(isSpellNotEmpty)
                                );

                                // 3. Salva e envia à planilha (as strings vazias limparão as células lá)
                                updateSheetData(newData);
                              }
                            }}
                          >
                            {'🗑️'}
                          </button>,

                          <h4
                            key={'title-' + nivel}
                            className={
                              'text-blue-400 font-black uppercase text-xl italic mb-4 border-b border-blue-900/30 pb-5'
                            }
                          >
                            {nivel}
                          </h4>,

                          // --- CONTADOR DE SLOTS (O NOVO RECURSO) ---
                          (() => {
                            const slots = characterSheetData.magias.slots || {};
                            const slotInfo = slots[nivel] || {
                              max: 0,
                              used: 0,
                            };
                            const maxSlots = parseInt(slotInfo.max) || 0;
                            const usedSlots = parseInt(slotInfo.used) || 0;

                            return (
                              <div
                                key={'slots-ctrl-' + nivel}
                                className={
                                  'flex items-center justify-between mb-8 bg-blue-950/20 p-4 rounded-3xl border border-blue-500/20'
                                }
                              >
                                {[
                                  <div
                                    className={
                                      'flex items-center gap-3 overflow-hidden'
                                    }
                                  >
                                    {[
                                      <span
                                        className={
                                          'text-[10px] font-black text-blue-400 uppercase tracking-widest whitespace-nowrap'
                                        }
                                      >
                                        {'Slots:'}
                                      </span>,
                                      <div className={'flex flex-wrap gap-2'}>
                                        {Array.from({ length: maxSlots }).map(
                                          (_, i) => (
                                            <button
                                              key={'slot-' + i}
                                              onClick={() => {
                                                const newUsed =
                                                  i + 1 === usedSlots
                                                    ? i
                                                    : i + 1;
                                                const newSlots = {
                                                  ...slots,
                                                  [nivel]: {
                                                    ...slotInfo,
                                                    used: newUsed,
                                                  },
                                                };
                                                updateSheetField(
                                                  'magias',
                                                  'slots',
                                                  newSlots
                                                );
                                                AudioManager.play('click');
                                              }}
                                              className={`w-5 h-5 rounded-full border-2 transition-all ${i < usedSlots ? 'bg-blue-500 border-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'border-blue-900/50 hover:border-blue-500/40'}`}
                                            />
                                          )
                                        )}
                                      </div>,
                                    ]}
                                  </div>,
                                  <div
                                    className={
                                      'flex items-center gap-2 bg-black/10 px-3 py-1.5 rounded-2xl border border-slate-800'
                                    }
                                  >
                                    {[
                                      <button
                                        onClick={() => {
                                          const newMax = Math.max(
                                            0,
                                            maxSlots - 1
                                          );
                                          const newSlots = {
                                            ...slots,
                                            [nivel]: {
                                              ...slotInfo,
                                              max: newMax,
                                              used: Math.min(usedSlots, newMax),
                                            },
                                          };
                                          updateSheetField(
                                            'magias',
                                            'slots',
                                            newSlots
                                          );
                                        }}
                                        className={
                                          'text-blue-400 hover:text-white font-bold w-6 h-6 flex items-center justify-center bg-slate-800 rounded-lg transition-colors'
                                        }
                                      >
                                        {'−'}
                                      </button>,
                                      <p
                                        className={
                                          'text-[10px] font-black text-blue-100 min-w-[3rem] text-center uppercase'
                                        }
                                      >{`Max: ${maxSlots}`}</p>,
                                      <button
                                        onClick={() => {
                                          const newMax = maxSlots + 1;
                                          const newSlots = {
                                            ...slots,
                                            [nivel]: {
                                              ...slotInfo,
                                              max: newMax,
                                            },
                                          };
                                          updateSheetField(
                                            'magias',
                                            'slots',
                                            newSlots
                                          );
                                        }}
                                        className={
                                          'text-blue-400 hover:text-white font-bold w-6 h-6 flex items-center justify-center bg-slate-800 rounded-lg transition-colors'
                                        }
                                      >
                                        {'+'}
                                      </button>,
                                    ]}
                                  </div>,
                                ]}
                              </div>
                            );
                          })(),

                          <div
                            className={
                              'space-y-5 overflow-y-auto pr-2 custom-scrollbar max-h-[500px]'
                            }
                          >
                            {
                              // Adicionamos dinamicamente novos campos, garantindo que "lista" cresça
                              // Mapeamos pelos índices até o tamanho atual da lista, mais 1 se quisermos o botão "Adicionar Magia"
                              lista.map((nomeMagiaOriginal, idx) => {
                                const nomeMagia = nomeMagiaOriginal || '';
                                const descMagia =
                                  characterSheetData.outros?.[
                                  `spell_desc_${nivel}_${idx}`
                                  ] || '';
                                // Esconde as magias vazias da tela para não poluir
                                // Apenas deixamos o 1º slot vazio amostra pra poder adicionar uma magia nele
                                const isSlotEmpty =
                                  !isSpellNotEmpty(nomeMagiaOriginal);
                                const firstEmptyIndex = lista.findIndex(
                                  (m) => !isSpellNotEmpty(m)
                                );

                                if (isSlotEmpty && idx !== firstEmptyIndex)
                                  return null;

                                return (
                                  <div
                                    key={idx}
                                    className={
                                      'bg-slate-950/60 border border-slate-800 rounded-[2rem] p-6 focus-within:border-blue-500/50 relative group/spell'
                                    }
                                    onMouseMove={(e) => {
                                      if (!nomeMagia) return;
                                      const isMobile =
                                        window.innerWidth < 768 ||
                                        'ontouchstart' in window;
                                      if (isMobile) return; // Hover behavior only on desktop
                                      setActiveSpellPopup((prev) => {
                                        if (prev && prev.isMobile) return prev; // Do not close if modal is open
                                        return {
                                          name: nomeMagia,
                                          nivel,
                                          desc: descMagia,
                                          x: e.clientX + window.scrollX + 20,
                                          y: e.clientY + window.scrollY - 20,
                                          isMobile: false,
                                        };
                                      });
                                    }}
                                    onMouseLeave={() => {
                                      // Only clear if it's the hover tooltip, keep modal open if clicked
                                      setActiveSpellPopup((prev) =>
                                        prev && prev.isMobile ? prev : null
                                      );
                                    }}
                                  >
                                    {[
                                      // Botão para EXCLUIR a Magia do slot
                                      nomeMagia && (
                                        <button
                                          className={
                                            'absolute top-2 right-4 text-[10px] text-slate-700 hover:text-red-400 opacity-0 group-hover/spell:opacity-100 transition-opacity z-10 flex items-center gap-1'
                                          }
                                          onClick={() => {
                                            const novaLista = lista.filter(
                                              (_, i) => i !== idx
                                            );
                                            updateSheetField(
                                              'magias',
                                              nivel,
                                              novaLista
                                            );
                                            updateSheetField(
                                              'outros',
                                              `spell_desc_${nivel}_${idx}`,
                                              ''
                                            );
                                            updateSheetField(
                                              'outros',
                                              `spell_bonus_${nivel}_${idx}`,
                                              ''
                                            );
                                            updateSheetField(
                                              'outros',
                                              `spell_damage_${nivel}_${idx}`,
                                              ''
                                            );
                                            updateSheetField(
                                              'outros',
                                              `spell_range_${nivel}_${idx}`,
                                              ''
                                            );
                                            updateSheetField(
                                              'outros',
                                              `spell_format_${nivel}_${idx}`,
                                              ''
                                            );
                                          }}
                                        >
                                          {[
                                            <span>{'🗑️'}</span>,
                                            <span>{'excluir'}</span>,
                                          ]}
                                        </button>
                                      ),

                                      <div className={'flex flex-col gap-3'}>
                                        {[
                                          <div
                                            className={
                                              'flex justify-between items-center'
                                            }
                                          >
                                            {[
                                              <input
                                                type={'text'}
                                                className={
                                                  'bg-transparent text-blue-50 text-base font-black uppercase outline-none flex-grow'
                                                }
                                                placeholder={'Nome da Magia...'}
                                                defaultValue={nomeMagia}
                                                onBlur={(e) => {
                                                  const novaLista = [...lista];
                                                  novaLista[idx] =
                                                    e.target.value;
                                                  updateSheetField(
                                                    'magias',
                                                    nivel,
                                                    novaLista
                                                  );
                                                }}
                                              />,
                                              nomeMagia && (
                                                <button
                                                  key={'btn-info-spell'}
                                                  className={
                                                    'text-[10px] md:text-xs font-black text-blue-300 hover:text-white bg-blue-900/40 hover:bg-blue-600/60 px-2 py-1 md:px-3 md:py-1.5 rounded-xl transition-all ml-2 cursor-pointer shadow-sm border border-blue-500/30 flex items-center gap-1 uppercase tracking-widest'
                                                  }
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveSpellPopup({
                                                      name: nomeMagia,
                                                      nivel,
                                                      desc: descMagia,
                                                      isMobile: true, // Force modal centered mode on click for max readability
                                                    });
                                                  }}
                                                  title={
                                                    'Ver Detalhes da Magia'
                                                  }
                                                >
                                                  {[
                                                    <span
                                                      className={
                                                        'text-sm md:text-base'
                                                      }
                                                    >
                                                      {'📖'}
                                                    </span>,
                                                    <span
                                                      className={
                                                        'hidden md:inline'
                                                      }
                                                    >
                                                      {'Detalhes'}
                                                    </span>,
                                                  ]}
                                                </button>
                                              ),
                                              nomeMagia && (
                                                <button
                                                  key={'btn-pin-spell'}
                                                  className={`text-[12px] transition-all ml-2 ${hotbarItems.some((i) => i.name === nomeMagia && i.type === 'magia') ? 'text-amber-500' : 'text-slate-600 hover:text-amber-500'}`}
                                                  onClick={() =>
                                                    addToHotbar({
                                                      type: 'magia',
                                                      name: nomeMagia,
                                                      nivel,
                                                      desc: descMagia,
                                                      bonus:
                                                        characterSheetData
                                                          .outros?.[
                                                        `spell_bonus_${nivel}_${idx}`
                                                        ] || '',
                                                      dano:
                                                        characterSheetData
                                                          .outros?.[
                                                        `spell_damage_${nivel}_${idx}`
                                                        ] || '',
                                                      icon: '🪄',
                                                    })
                                                  }
                                                  title={'Fixar nos Atalhos'}
                                                >
                                                  {'📌'}
                                                </button>
                                              ),
                                            ]}
                                          </div>,

                                          // Casting, Dano, Alcance e Formato (Grid de 2 colunas, 2 por linha)
                                          nomeMagia && (
                                            <div
                                              className={
                                                'grid grid-cols-2 gap-4 bg-slate-900/40 p-3 rounded-2xl border border-slate-800/80 mt-1'
                                              }
                                            >
                                              {[
                                                <div
                                                  className={
                                                    'flex items-center justify-center gap-2'
                                                  }
                                                >
                                                  {[
                                                    <span
                                                      className={
                                                        'text-[8px] font-black text-slate-500 uppercase tracking-wider'
                                                      }
                                                    >
                                                      {'CASTING:'}
                                                    </span>,
                                                    <input
                                                      className={
                                                        'bg-slate-900 px-2 py-1 rounded-lg text-blue-400 font-black text-xs border border-slate-800 shadow-inner w-12 text-center outline-none focus:border-blue-500'
                                                      }
                                                      placeholder={(() => {
                                                        const attackBonus =
                                                          getSpellcastingStats()
                                                            .attackBonus;
                                                        return attackBonus >= 0
                                                          ? `+${attackBonus}`
                                                          : attackBonus;
                                                      })()}
                                                      defaultValue={
                                                        characterSheetData
                                                          .outros?.[
                                                        `spell_bonus_${nivel}_${idx}`
                                                        ] || ''
                                                      }
                                                      onBlur={(e) =>
                                                        updateSheetField(
                                                          'outros',
                                                          `spell_bonus_${nivel}_${idx}`,
                                                          e.target.value
                                                        )
                                                      }
                                                    />,
                                                    <button
                                                      onClick={() => {
                                                        const rawVal =
                                                          characterSheetData
                                                            .outros?.[
                                                          `spell_bonus_${nivel}_${idx}`
                                                          ];
                                                        const bonusVal =
                                                          rawVal &&
                                                            rawVal.trim() !== ''
                                                            ? parseInt(rawVal)
                                                            : getSpellcastingStats()
                                                              .attackBonus;
                                                        triggerExternalRoll(
                                                          20,
                                                          false,
                                                          isNaN(bonusVal)
                                                            ? 0
                                                            : bonusVal,
                                                          'normal',
                                                          1,
                                                          `Cast: ${nomeMagia}`
                                                        );
                                                      }}
                                                      className={
                                                        'text-lg md:text-sm hover:scale-125 transition-transform text-blue-400 cursor-pointer'
                                                      }
                                                      title={
                                                        'Rolar Conjuração (1d20 + Bônus)'
                                                      }
                                                    >
                                                      {'🎲'}
                                                    </button>,
                                                  ]}
                                                </div>,
                                                <div
                                                  className={
                                                    'flex items-center justify-center gap-2'
                                                  }
                                                >
                                                  {[
                                                    <span
                                                      className={
                                                        'text-[8px] font-black text-slate-500 uppercase tracking-wider'
                                                      }
                                                    >
                                                      {'DANO/EFEITO:'}
                                                    </span>,
                                                    <input
                                                      className={
                                                        'bg-slate-900 px-2 py-1 rounded-lg text-blue-400 font-black text-xs border border-slate-800 shadow-inner w-16 text-center outline-none focus:border-blue-500'
                                                      }
                                                      placeholder={'1d6'}
                                                      defaultValue={
                                                        characterSheetData
                                                          .outros?.[
                                                        `spell_damage_${nivel}_${idx}`
                                                        ] || ''
                                                      }
                                                      onBlur={(e) =>
                                                        updateSheetField(
                                                          'outros',
                                                          `spell_damage_${nivel}_${idx}`,
                                                          e.target.value
                                                        )
                                                      }
                                                    />,
                                                    <button
                                                      onClick={() => {
                                                        const dmgFormula = (
                                                          characterSheetData
                                                            .outros?.[
                                                          `spell_damage_${nivel}_${idx}`
                                                          ] || '1d6'
                                                        )
                                                          .toLowerCase()
                                                          .replace(/\s/g, '');
                                                        const match =
                                                          dmgFormula.match(
                                                            /^(\d+)d(\d+)([+-]\d+)?$/
                                                          );
                                                        if (match) {
                                                          const qty =
                                                            parseInt(
                                                              match[1]
                                                            ) || 1;
                                                          const sides =
                                                            parseInt(
                                                              match[2]
                                                            ) || 6;
                                                          const bonus =
                                                            parseInt(
                                                              match[3]
                                                            ) || 0;
                                                          triggerExternalRoll(
                                                            sides,
                                                            false,
                                                            bonus,
                                                            'normal',
                                                            qty,
                                                            `Dano: ${nomeMagia}`
                                                          );
                                                        } else {
                                                          triggerExternalRoll(
                                                            6,
                                                            false,
                                                            0,
                                                            'normal',
                                                            1,
                                                            `Dano: ${nomeMagia}`
                                                          );
                                                        }
                                                      }}
                                                      className={
                                                        'text-lg md:text-sm hover:scale-125 transition-transform text-blue-400 cursor-pointer'
                                                      }
                                                      title={
                                                        'Rolar Dano/Efeito da Magia'
                                                      }
                                                    >
                                                      {'💥'}
                                                    </button>,
                                                  ]}
                                                </div>,
                                                <div
                                                  className={
                                                    'flex items-center justify-center gap-2'
                                                  }
                                                >
                                                  {[
                                                    <span
                                                      className={
                                                        'text-[8px] font-black text-slate-500 uppercase tracking-wider'
                                                      }
                                                    >
                                                      {'ALCANCE:'}
                                                    </span>,
                                                    <input
                                                      className={
                                                        'bg-slate-900 px-2 py-1 rounded-lg text-blue-400 font-black text-xs border border-slate-800 shadow-inner w-16 text-center outline-none focus:border-blue-500'
                                                      }
                                                      placeholder={'Melee'}
                                                      defaultValue={
                                                        characterSheetData
                                                          .outros?.[
                                                        `spell_range_${nivel}_${idx}`
                                                        ] || ''
                                                      }
                                                      onBlur={(e) =>
                                                        updateSheetField(
                                                          'outros',
                                                          `spell_range_${nivel}_${idx}`,
                                                          e.target.value
                                                        )
                                                      }
                                                    />,
                                                  ]}
                                                </div>,
                                                <div
                                                  className={
                                                    'flex items-center justify-center gap-2'
                                                  }
                                                >
                                                  {[
                                                    <span
                                                      className={
                                                        'text-[8px] font-black text-slate-500 uppercase tracking-wider'
                                                      }
                                                    >
                                                      {'FORMATO:'}
                                                    </span>,
                                                    <input
                                                      className={
                                                        'bg-slate-900 px-2 py-1 rounded-lg text-blue-400 font-black text-xs border border-slate-800 shadow-inner w-16 text-center outline-none focus:border-blue-500'
                                                      }
                                                      placeholder={'Alvo Único'}
                                                      defaultValue={
                                                        characterSheetData
                                                          .outros?.[
                                                        `spell_format_${nivel}_${idx}`
                                                        ] || ''
                                                      }
                                                      onBlur={(e) =>
                                                        updateSheetField(
                                                          'outros',
                                                          `spell_format_${nivel}_${idx}`,
                                                          e.target.value
                                                        )
                                                      }
                                                    />,
                                                  ]}
                                                </div>,
                                              ]}
                                            </div>
                                          ),

                                          // Descrição (Sempre visível quando há nome de magia)
                                          nomeMagia && (
                                            <textarea
                                              className={
                                                'w-full bg-slate-900/40 border border-slate-800 rounded-xl text-sm text-slate-400 italic mt-2 outline-none resize-none leading-relaxed min-h-[60px] p-2 focus:border-blue-500/50 focus:text-slate-300 transition-colors'
                                              }
                                              placeholder={
                                                'Descrição da magia... (efeitos, notas, etc)'
                                              }
                                              defaultValue={descMagia}
                                              onBlur={(e) =>
                                                updateSheetField(
                                                  'outros',
                                                  `spell_desc_${nivel}_${idx}`,
                                                  e.target.value
                                                )
                                              }
                                            />
                                          ),
                                        ]}
                                      </div>,
                                    ]}
                                  </div>
                                );
                              })
                            }
                          </div>,
                          <button
                            className={
                              'w-full mt-4 bg-blue-900/20 hover:bg-blue-600 text-blue-500 hover:text-white text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-2xl border border-blue-500/30 transition-all shadow-md group'
                            }
                            onClick={() => {
                              const novaLista = [...lista];
                              novaLista.push(''); // Adiciona espaço vazio extra
                              updateSheetField('magias', nivel, novaLista);
                            }}
                          >
                            {'+ ADICIONAR MAGIA'}
                          </button>,
                        ]}
                      </div>
                    );
                  })}
              </div>,
            ]}
          </div>
        </main>,
        <div
          className={
            'fixed bottom-10 md:bottom-0 left-0 w-full p-3 md:p-6 z-[60] pointer-events-none'
          }
        >
          <div
            className={
              'max-w-7xl mx-auto flex items-end justify-center gap-3 md:gap-4 pointer-events-auto'
            }
          >
            {[
              <div
                key={'footer-controls'}
                className={'flex flex-col items-center gap-3'}
              >
                {[
                  // MENU QUICK ROLL (FLUTUANTE SOBRE O DADO)
                  quickRollOpen && (
                    <div
                      key={'qr-menu'}
                      className={
                        'bg-slate-900/95 backdrop-blur-2xl border-2 border-purple-500/40 p-5 rounded-[2.5rem] shadow-2xl animate-slide-up mb-2 flex flex-col gap-4 min-w-[300px]'
                      }
                    >
                      {[
                        <div
                          key={'top-opts'}
                          className={
                            'flex flex-col gap-3 border-b border-slate-800 pb-4'
                          }
                        >
                          {[
                            <div
                              className={'flex items-center justify-between'}
                            >
                              {[
                                <div key={'modes'} className={'flex gap-1'}>
                                  {[
                                    <button
                                      onClick={() => setLocalRollMode('normal')}
                                      className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${localRollMode === 'normal' ? 'bg-purple-600 text-white shadow-[0_0_10px_rgba(147,51,234,0.4)]' : 'bg-slate-800 text-slate-500 hover:text-slate-300'}`}
                                    >
                                      {'Normal'}
                                    </button>,
                                    <button
                                      onClick={() =>
                                        setLocalRollMode('vantagem')
                                      }
                                      className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${localRollMode === 'vantagem' ? 'bg-amber-600 text-white shadow-[0_0_10px_rgba(217,119,6,0.4)]' : 'bg-slate-800 text-slate-500 hover:text-amber-500'}`}
                                    >
                                      {'Vant.'}
                                    </button>,
                                    <button
                                      onClick={() =>
                                        setLocalRollMode('desvantagem')
                                      }
                                      className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${localRollMode === 'desvantagem' ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.4)]' : 'bg-slate-800 text-slate-500 hover:text-red-500'}`}
                                    >
                                      {'Desv.'}
                                    </button>,
                                  ]}
                                </div>,
                                <div
                                  key={'mod'}
                                  className={
                                    'flex items-center bg-slate-950 rounded-xl border border-slate-800 p-1'
                                  }
                                >
                                  {[
                                    <button
                                      onClick={() =>
                                        setLocalModifier((m) => m - 1)
                                      }
                                      className={
                                        'px-2 text-white font-bold hover:text-red-400'
                                      }
                                    >
                                      {'-'}
                                    </button>,
                                    <div
                                      className={
                                        'flex flex-col items-center px-1'
                                      }
                                    >
                                      {[
                                        <span
                                          className={
                                            'text-[7px] text-slate-600 font-black uppercase leading-none'
                                          }
                                        >
                                          {'Bônus'}
                                        </span>,
                                        <span
                                          className={
                                            'text-xs font-black text-amber-500 leading-tight'
                                          }
                                        >
                                          {localModifier >= 0
                                            ? `+${localModifier}`
                                            : localModifier}
                                        </span>,
                                      ]}
                                    </div>,
                                    <button
                                      onClick={() =>
                                        setLocalModifier((m) => m + 1)
                                      }
                                      className={
                                        'px-2 text-white font-bold hover:text-green-400'
                                      }
                                    >
                                      {'+'}
                                    </button>,
                                  ]}
                                </div>,
                              ]}
                            </div>,
                            <div
                              key={'qty-row'}
                              className={
                                'flex items-center justify-between bg-slate-950/50 p-2 rounded-xl border border-slate-800/50'
                              }
                            >
                              {[
                                <span
                                  className={
                                    'text-[8px] font-black text-slate-500 uppercase tracking-widest'
                                  }
                                >
                                  {'Quantidade:'}
                                </span>,
                                <div className={'flex gap-1'}>
                                  {[1, 2, 3, 4, 5, 6].map((n) => (
                                    <button
                                      key={n}
                                      onClick={() => setLocalQuantity(n)}
                                      className={`w-7 h-7 rounded-lg font-black text-[10px] transition-all border ${localQuantity === n ? 'bg-amber-500 border-amber-400 text-slate-900 shadow-[0_0_8px_rgba(245,158,11,0.3)]' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                                    >
                                      {n}
                                    </button>
                                  ))}
                                </div>,
                              ]}
                            </div>,
                          ]}
                        </div>,
                        <div
                          key={'dice-grid'}
                          className={'grid grid-cols-4 gap-2'}
                        >
                          {[4, 6, 8, 10, 12, 20, 100].map((sides) => (
                            <button
                              key={sides}
                              onClick={() => {
                                triggerExternalRoll(
                                  sides,
                                  false,
                                  localModifier,
                                  localRollMode,
                                  localQuantity
                                );
                                setQuickRollOpen(false);
                              }}
                              className={
                                'h-12 bg-slate-800 hover:bg-amber-600 text-white font-black text-xs rounded-xl border border-slate-700 hover:border-amber-400 transition-all flex flex-col items-center justify-center group'
                              }
                            >
                              {[
                                <span
                                  className={
                                    'text-[8px] text-slate-500 group-hover:text-amber-200'
                                  }
                                >
                                  {'D'}
                                </span>,
                                sides,
                              ]}
                            </button>
                          ))}
                        </div>,
                      ]}
                    </div>
                  ),

                  <div
                    className={
                      'flex flex-col lg:flex-row items-center justify-center gap-3 md:gap-4 max-w-full'
                    }
                  >
                    {[
                      // --- HOTBAR (BARRA DE ATALHOS) ---
                      hotbarItems.length > 0 && (
                        <div
                          key={'hotbar'}
                          className={
                            'bg-slate-900/80 backdrop-blur-xl border border-slate-700 p-2 md:p-3 rounded-3xl md:rounded-full shadow-2xl flex items-center gap-2 md:gap-3 pointer-events-auto max-w-[95vw] overflow-x-auto hide-scrollbar'
                          }
                        >
                          {[
                            hotbarItems.map((item) => (
                              <div
                                key={item.id}
                                className={
                                  'group relative flex flex-col items-center gap-1 min-w-[50px] md:min-w-[60px] cursor-pointer'
                                }
                                onClick={() => {
                                  if (item.type === 'ataque') {
                                    triggerExternalRoll(
                                      20,
                                      false,
                                      parseInt(item.bonus) || 0,
                                      'normal',
                                      1,
                                      item.name
                                    );
                                  } else {
                                    sendChatMessage(
                                      `${characterName} conjura **${item.name}**!`,
                                      'all'
                                    );
                                    AudioManager.play('magic');
                                    // Se tiver bônus de casting (ou fallback automático de classe), rola o d20 de casting!
                                    const bonusVal =
                                      item.bonus && item.bonus.trim() !== ''
                                        ? parseInt(item.bonus)
                                        : getSpellcastingStats().attackBonus;
                                    triggerExternalRoll(
                                      20,
                                      false,
                                      isNaN(bonusVal) ? 0 : bonusVal,
                                      'normal',
                                      1,
                                      `Cast: ${item.name}`
                                    );
                                    // Se tiver dano, rola o dano em seguida com stagger de 1 segundo!
                                    if (item.dano && item.dano.trim() !== '') {
                                      const formula = item.dano
                                        .toLowerCase()
                                        .replace(/\s/g, '');
                                      const match = formula.match(
                                        /^(\d+)d(\d+)([+-]\d+)?$/
                                      );
                                      if (match) {
                                        const qty = Math.min(100, parseInt(match[1]) || 1);
                                        const sides = parseInt(match[2]) || 6;
                                        const bonus = parseInt(match[3]) || 0;
                                        setTimeout(() => {
                                          triggerExternalRoll(
                                            sides,
                                            false,
                                            bonus,
                                            'normal',
                                            qty,
                                            `Dano: ${item.name}`
                                          );
                                        }, 1200);
                                      }
                                    }
                                  }
                                }}
                              >
                                {[
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removeFromHotbar(item.id);
                                    }}
                                    className={
                                      'absolute -top-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-slate-950 border border-slate-700 text-slate-500 rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-all z-10 hover:text-red-500 hover:border-red-500 shadow-md'
                                    }
                                  >
                                    {'×'}
                                  </button>,

                                  <div
                                    className={
                                      'w-10 h-10 md:w-14 md:h-14 bg-slate-950 border-2 border-slate-800 rounded-xl md:rounded-2xl flex items-center justify-center text-lg md:text-2xl shadow-inner group-hover:border-amber-500/50 group-hover:scale-110 transition-all relative overflow-hidden'
                                    }
                                  >
                                    {[
                                      <span className={'z-10 drop-shadow-md'}>
                                        {item.icon}
                                      </span>,
                                      <div
                                        className={
                                          'absolute inset-0 bg-gradient-to-t from-black/60 to-transparent'
                                        }
                                      />,
                                    ]}
                                  </div>,
                                  <span
                                    className={
                                      'text-[7px] md:text-[8px] font-black text-slate-500 uppercase tracking-tighter truncate w-14 md:w-16 text-center group-hover:text-amber-500'
                                    }
                                  >
                                    {item.name}
                                  </span>,
                                ]}
                              </div>
                            )),
                          ]}
                        </div>
                      ),

                      <div
                        key={'main-bar'}
                        className={
                          'bg-slate-900/80 backdrop-blur-xl border border-slate-700 p-3 md:p-4 rounded-full shadow-2xl flex items-center gap-3 overflow-x-auto hide-scrollbar max-w-[95vw] lg:max-w-full'
                        }
                      >
                        {[
                          <button
                            onClick={() => setQuickRollOpen(!quickRollOpen)}
                            className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 border-4 shrink-0 ${quickRollOpen ? 'bg-red-600 border-red-400 rotate-45' : 'bg-amber-600 border-amber-400 hover:scale-110'}`}
                          >
                            {quickRollOpen ? (
                              <span className={'text-3xl font-bold text-white'}>
                                {'+'}
                              </span>
                            ) : (
                              '🎲'
                            )}
                          </button>,

                          <button
                            onClick={openJournal}
                            className={
                              'w-12 h-12 md:w-14 md:h-14 bg-slate-800 hover:bg-orange-900 text-orange-400 hover:text-white rounded-full flex items-center justify-center transition-all border border-slate-700 shadow-xl shrink-0'
                            }
                          >
                            {'📖'}
                          </button>,

                          <button
                            onClick={onOpenCrafting}
                            className={
                              'w-12 h-12 md:w-14 md:h-14 bg-slate-800 hover:bg-emerald-900 text-emerald-400 hover:text-white rounded-full flex items-center justify-center transition-all border border-slate-700 shadow-xl shrink-0'
                            }
                            title={'Alquimia e Crafting'}
                          >
                            {'⚗️'}
                          </button>,

                          <button
                            onClick={() => {
                              if (sessionState.isShopEnabled) onOpenShop();
                              else AudioManager.play('error');
                            }}
                            className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all border shadow-xl shrink-0 ${sessionState.isShopEnabled
                                ? 'bg-slate-800 hover:bg-amber-900 text-amber-500 hover:text-white border-slate-700'
                                : 'bg-slate-900 text-slate-700 border-slate-800 cursor-not-allowed opacity-50'
                              }`}
                            title={
                              sessionState.isShopEnabled
                                ? 'Mercado e Trocas'
                                : 'A loja está fechada no momento'
                            }
                          >
                            {'🛒'}
                          </button>,

                          <button
                            onClick={() => setShowSoundboard(!showSoundboard)}
                            className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all border shadow-xl shrink-0 ${showSoundboard
                                ? 'bg-indigo-600 text-white border-indigo-400'
                                : 'bg-slate-800 hover:bg-indigo-900 text-indigo-400 hover:text-white border-slate-700'
                              }`}
                            title={'Seu Soundpad'}
                          >
                            {'🔊'}
                          </button>,

                          <button
                            onClick={() => {
                              triggerEffect('rest');
                              handleDescansoLongo();
                            }}
                            className={
                              'w-12 h-12 md:w-14 md:h-14 bg-slate-800 hover:bg-purple-900 text-purple-400 hover:text-white rounded-full flex items-center justify-center transition-all border border-slate-700 shadow-xl shrink-0'
                            }
                          >
                            {'🌙'}
                          </button>,

                          // Botão Editar (Apenas se o Mestre permitir)
                          characterSheetData.allowEditing && (
                            <button
                              onClick={() =>
                                setEditableSheetData(characterSheetData)
                              }
                              className={
                                'w-12 h-12 md:w-14 md:h-14 bg-slate-800 hover:bg-amber-600 text-amber-500 hover:text-white rounded-full flex items-center justify-center transition-all border border-slate-700 shadow-xl shrink-0'
                              }
                            >
                              {'✏️'}
                            </button>
                          ),

                          // Botão Level Up (Condicional)
                          podeSubirNivel && (
                            <button
                              onClick={() => prepareLevelUp()}
                              className={
                                'h-12 md:h-14 bg-amber-500 hover:bg-amber-400 text-black px-4 md:px-6 rounded-full font-black text-[10px] md:text-xs uppercase transition-all shadow-xl animate-bounce shrink-0'
                              }
                            >
                              {'🚀 Level Up!'}
                            </button>
                          ),
                        ]}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        </div>,

        // --- MODAL: CADERNO DE AVENTURAS ---
        showJournal && (
          <div
            key={'journal-overlay'}
            className={'fixed inset-0 journal-modal animate-fade-in'}
          >
            <div key={'journal-paper'} className={'notebook-container'}>
              {[
                <div key={'notebook-tabs'} className={'notebook-tabs'}>
                  {[
                    <button
                      onClick={() => setJournalTab('private')}
                      className={`notebook-tab ${journalTab === 'private' ? 'active' : ''}`}
                    >
                      {[
                        <span className={'text-lg mr-2'}>{'🔒'}</span>,
                        'Meu Diário',
                      ]}
                    </button>,
                    <button
                      onClick={() => setJournalTab('group')}
                      className={`notebook-tab ${journalTab === 'group' ? 'active' : ''}`}
                    >
                      {[
                        <span className={'text-lg mr-2'}>{'👥'}</span>,
                        'Notas do Grupo',
                        groupNotes.length > 0 && (
                          <span
                            className={
                              'ml-2 bg-red-500 text-white text-[8px] px-1.5 py-0.5 rounded-full'
                            }
                          >
                            {groupNotes.length}
                          </span>
                        ),
                      ]}
                    </button>,
                  ]}
                </div>,

                <div key={'journal-header-wrap'} className={'notebook-header'}>
                  {[
                    <button
                      key={'journal-close'}
                      onClick={() => setShowJournal(false)}
                      className={
                        'text-[#fab1a0] hover:text-white transition-colors text-xl'
                      }
                    >
                      {'✕'}
                    </button>,
                    <h2 key={'journal-title'} className={'text-lg font-bold'}>
                      {journalTab === 'private'
                        ? journalPage === 1
                          ? '📜 Minha História'
                          : `📖 Diário de Aventuras - Página ${journalPage}`
                        : '👥 Memórias do Grupo'}
                    </h2>,
                    journalTab === 'private' ? (
                      <div key={'journal-pagination'} className={'flex gap-4'}>
                        {[
                          <button
                            key={'prev-page'}
                            disabled={journalPage === 1}
                            onClick={() => changePage(journalPage - 1)}
                            className={`px-3 py-1 bg-black/10 rounded-lg ${journalPage === 1 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-black/10'}`}
                          >
                            {'← Anterior'}
                          </button>,
                          <button
                            key={'next-page'}
                            disabled={journalPage === 10}
                            onClick={() => changePage(journalPage + 1)}
                            className={`px-3 py-1 bg-black/10 rounded-lg ${journalPage === 10 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-black/10'}`}
                          >
                            {'Próxima →'}
                          </button>,
                        ]}
                      </div>
                    ) : (
                      <div key={'empty-spacer'} />
                    ),
                  ]}
                </div>,

                <div className={`paper-page ${pageAnimation} custom-scrollbar`}>
                  {journalTab === 'private' ? (
                    [
                      journalPage === 1 ? (
                        <textarea
                          key={'bg-text'}
                          className={
                            'w-full h-full bg-transparent border-none outline-none resize-none scroll-hide'
                          }
                          defaultValue={
                            characterSheetData.outros?.['Background'] ||
                            'O herói ainda não registrou sua origem...'
                          }
                          onBlur={(e) =>
                            updateSheetField(
                              'outros',
                              'Background',
                              e.target.value
                            )
                          }
                        />
                      ) : (
                        <textarea
                          key={`journal-page-${journalPage}`}
                          className={
                            'w-full h-full bg-transparent border-none outline-none resize-none scroll-hide'
                          }
                          defaultValue={
                            characterSheetData.outros?.[
                            `journal_page_${journalPage}`
                            ] || ''
                          }
                          onBlur={(e) =>
                            updateSheetField(
                              'outros',
                              `journal_page_${journalPage}`,
                              e.target.value
                            )
                          }
                        />
                      ),
                      <button
                        key={'btn-share'}
                        onClick={() => {
                          const text =
                            journalPage === 1
                              ? characterSheetData.outros?.['Background']
                              : characterSheetData.outros?.[
                              `journal_page_${journalPage}`
                              ];
                          if (text && text.trim()) {
                            shareNote(text);
                            alert('📜 Nota selada e enviada para o grupo!');
                          } else {
                            alert('Página vazia não pode ser enviada.');
                          }
                        }}
                        className={
                          'absolute bottom-6 right-8 bg-[#d35400] text-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-[#e67e22] transition-all flex items-center gap-2'
                        }
                      >
                        {[
                          <span className={'text-lg'}>{'✉️'}</span>,
                          'Compartilhar',
                        ]}
                      </button>,
                    ]
                  ) : (
                    <div className={'space-y-8'}>
                      {[
                        groupNotes.length === 0 ? (
                          <div
                            className={
                              'flex flex-col items-center justify-center py-20 opacity-40 grayscale'
                            }
                          >
                            {[
                              <span className={'text-6xl mb-4'}>{'📭'}</span>,
                              <p
                                className={
                                  'font-bold uppercase tracking-widest'
                                }
                              >
                                {'Nenhuma nota compartilhada ainda...'}
                              </p>,
                            ]}
                          </div>
                        ) : (
                          groupNotes.map((note) => (
                            <div
                              key={note.id}
                              className={
                                'bg-white/40 p-6 rounded-3xl border-2 border-[#d35400]/20 shadow-sm relative group/note'
                              }
                            >
                              {[
                                <div
                                  className={
                                    'flex justify-between items-start mb-3'
                                  }
                                >
                                  {[
                                    <div className={'flex items-center gap-2'}>
                                      {[
                                        <span
                                          className={
                                            'bg-[#d35400] text-white text-[8px] font-black uppercase px-2 py-1 rounded-lg'
                                          }
                                        >
                                          {note.sender}
                                        </span>,
                                        note.sender === characterName && (
                                          <button
                                            onClick={() =>
                                              confirm(
                                                'Deseja apagar esta nota do grupo?'
                                              ) && deleteNote(note.id)
                                            }
                                            className={
                                              'text-[10px] text-red-500 hover:text-red-700 transition-colors ml-2'
                                            }
                                            title={'Apagar minha nota'}
                                          >
                                            {'🗑️'}
                                          </button>
                                        ),
                                      ]}
                                    </div>,
                                    <span
                                      className={
                                        'text-[9px] text-slate-500 font-bold'
                                      }
                                    >
                                      {note.timestamp}
                                    </span>,
                                  ]}
                                </div>,
                                <p className={'text-sm leading-relaxed'}>
                                  {note.text}
                                </p>,
                                <div
                                  className={
                                    'absolute -bottom-2 -right-2 opacity-0 group-hover/note:opacity-100 transition-opacity'
                                  }
                                >
                                  {'📜'}
                                </div>,
                              ]}
                            </div>
                          ))
                        ),
                      ]}
                    </div>
                  )}
                </div>,
              ]}
            </div>
          </div>
        ),

        // --- MODAL DE LEVEL UP ---
        levelUpSummary && (<div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-label="Resumo do level up"><div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-zinc-900 p-5 text-zinc-100 shadow-2xl"><h3 className="text-xl font-bold text-amber-300">✨ {levelUpSummary.titulo}</h3><ul className="mt-3 space-y-1 text-sm">{levelUpSummary.linhas.map((l, i) => (<li key={i}>• {l}</li>))}</ul><p className="mt-3 text-xs text-zinc-400">Você pode corrigir qualquer valor direto na ficha depois.</p><div className="mt-4 flex gap-2"><button className="flex-1 rounded-lg bg-amber-500 px-4 py-2 font-bold text-black" onClick={() => setLevelUpSummary(null)}>Beleza!</button>{levelUpSummary.snapshot && (<button className="rounded-lg border border-zinc-600 px-4 py-2" onClick={() => { updateSheetData(levelUpSummary.snapshot); setLevelUpSummary(null); }}>Desfazer</button>)}</div></div></div>),
        showLevelUpModal && (
          <div
            key={'level-up-modal'}
            className={
              'fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in'
            }
          >
            <div
              className={
                'bg-slate-900 border-2 border-amber-500 rounded-3xl max-w-lg w-full overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.2)]'
              }
            >
              <div className={'bg-amber-500 p-6 text-center'}>
                <h2
                  className={
                    'text-3xl font-black text-slate-900 uppercase tracking-tighter'
                  }
                >
                  {'🚀 Subiu de Nível!'}
                </h2>
              </div>
              <div className={'p-8 space-y-8'}>
                <div className={'space-y-4'}>
                  {(() => { const nn = clampNum((parseInt(charData?.info?.["Nível"]) || 1) + 1, 1, 20, 2); const feats = classFeaturesFor(charData?.info?.Classe, nn); const notas = raceNotesFor(charData?.info?.["Raça"], nn); return (<div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-left text-xs text-amber-100"><strong>Ganhos do nível {nn}:</strong> proficiência +{profForLevel(nn)}{isAsiLevel(charData?.info?.Classe, nn) ? ", aumento de atributo/talento" : ""}{feats.length ? ", " + feats.join(", ") : ""}{notas.length ? ". " + notas.join(". ") : ""}</div>); })()}
                  <div
                    className={
                      'flex justify-between items-end border-b border-slate-700 pb-2'
                    }
                  >
                    <h3
                      className={
                        'text-amber-500 font-black uppercase tracking-widest text-sm'
                      }
                    >
                      {levelUpData.pointsToSpend > 0 ? "💪 Atributos (+2)" : "💪 Atributos (sem ponto neste nível)"}
                    </h3>
                    <span
                      className={
                        'text-[10px] font-bold text-slate-400 uppercase tracking-widest'
                      }
                    >{`Pontos restantes: ${levelUpData.pointsToSpend}`}</span>
                  </div>
                  <div className={'grid grid-cols-3 gap-3'}>
                    {Object.keys(levelUpData.attributes).map((attr) => (
                      <div
                        key={attr}
                        className={
                          'bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col items-center gap-2'
                        }
                      >
                        <span
                          key={'attr-name'}
                          className={
                            'text-[11px] font-black tracking-widest text-slate-400 uppercase'
                          }
                        >
                          {attr}
                        </span>
                        <div
                          key={'attr-controls'}
                          className={'flex items-center gap-3'}
                        >
                          {[
                            <button
                              key={'attr-dec'}
                              onClick={() => handleAttributeChange(attr, -1)}
                              disabled={levelUpData.attributes[attr] === 0}
                              className={
                                'w-6 h-6 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center font-bold text-slate-300 disabled:opacity-30 transition-all font-sans'
                              }
                            >
                              {'-'}
                            </button>,
                            <span
                              key={'attr-val'}
                              className={`font-black text-lg ${levelUpData.attributes[attr] > 0 ? 'text-amber-400' : 'text-white'}`}
                            >
                              {levelUpData.attributes[attr] > 0
                                ? `+${levelUpData.attributes[attr]}`
                                : '0'}
                            </span>,
                            <button
                              key={'attr-inc'}
                              onClick={() => handleAttributeChange(attr, 1)}
                              disabled={levelUpData.pointsToSpend === 0}
                              className={
                                'w-6 h-6 rounded-full bg-amber-500/20 hover:bg-amber-500 text-amber-500 hover:text-white flex items-center justify-center font-bold border border-amber-500/50 disabled:opacity-30 transition-all font-sans'
                              }
                            >
                              {'+'}
                            </button>,
                          ]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={'space-y-4'}>
                  <h3
                    className={
                      'text-amber-500 font-black uppercase text-sm tracking-widest border-b border-slate-700 pb-2'
                    }
                  >
                    {'❤️ Nova Vida Máxima'}
                  </h3>
                  <div className={'flex items-start gap-4'}>
                    <div className={'flex-1'}>
                      <label
                        className={
                          'text-[9px] text-slate-500 font-black uppercase tracking-widest mb-2 block'
                        }
                      >
                        {'Dado da Classe'}
                      </label>
                      <select
                        value={levelUpData.hitDie}
                        onChange={(e) =>
                          setLevelUpData((prev) => ({
                            ...prev,
                            hitDie: e.target.value,
                            hpChoice: 'roll',
                            hpRolledValue: 0,
                          }))
                        }
                        className={
                          'w-full bg-slate-950 border-2 border-slate-700 text-white p-3 rounded-xl font-black outline-none focus:border-amber-500 transition-all cursor-pointer'
                        }
                      >
                        {['6', '8', '10', '12'].map((d) => (
                          <option key={d} value={d}>{`1d${d}`}</option>
                        ))}
                      </select>
                    </div>
                    <div className={'flex-1 flex flex-col gap-2'}>
                      <button
                        onClick={() => {
                          const roll =
                            Math.floor(
                              Math.random() * parseInt(levelUpData.hitDie)
                            ) + 1;
                          setLevelUpData((prev) => ({
                            ...prev,
                            hpChoice: 'roll',
                            hpRolledValue: roll,
                          }));
                        }}
                        className={`w-full p-2 rounded-xl border-2 font-black transition-all text-xs uppercase tracking-widest ${levelUpData.hpChoice === 'roll' && levelUpData.hpRolledValue > 0 ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)] scale-105' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'} `}
                      >
                        {levelUpData.hpChoice === 'roll' &&
                          levelUpData.hpRolledValue > 0
                          ? `🎲 Caiu: ${levelUpData.hpRolledValue}`
                          : '🎲 Rolar Média'}
                      </button>
                      <button
                        onClick={() =>
                          setLevelUpData((prev) => ({
                            ...prev,
                            hpChoice: 'fixed',
                            hpRolledValue: 0,
                          }))
                        }
                        className={`w-full p-2 rounded-xl border-2 font-black transition-all text-xs uppercase tracking-widest ${levelUpData.hpChoice === 'fixed' ? 'bg-amber-500/20 border-amber-500 text-amber-400 scale-105 shadow-[0_0_10px_rgba(245,158,11,0.2)]' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
                      >{`📌 Fixo: ${Math.floor(parseInt(levelUpData.hitDie) / 2) + 1}`}</button>
                    </div>
                  </div>
                  <p
                    className={
                      'text-[10px] text-slate-500 italic text-center mt-2 leading-relaxed'
                    }
                  >{`Ao confirmar, o aplicativo automaticamente somará ao valor acima seu modificador de Constituição (+${Math.floor((parseInt(characterSheetData.atributos?.['CON']) || 10) - 10) / 2}).`}</p>
                </div>
              </div>
              <div className={'bg-slate-950 p-6 flex gap-4'}>
                <button
                  onClick={() => setShowLevelUpModal(false)}
                  className={
                    'flex-1 border border-slate-700 hover:bg-slate-800 text-slate-400 p-4 justify-center font-black uppercase text-xs tracking-widest rounded-xl transition-colors'
                  }
                >
                  {'Cancelar'}
                </button>
                <button
                  onClick={handleLevelUpConfirm}
                  disabled={levelUpData.pointsToSpend > 0 || levelUpApplying}
                  className={
                    'flex-1 bg-amber-500 hover:bg-amber-400 text-slate-900 p-4 justify-center font-black uppercase text-xs tracking-widest rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all disabled:opacity-30 disabled:grayscale'
                  }
                >
                  {'🌟 Confirmar'}
                </button>
              </div>
            </div>
          </div>
        ),

        <div
          key={'chat-floating-node'}
          className={'hidden md:flex fixed bottom-24 right-6 z-[300] font-sans'}
        >
          {[
            !isChatOpen && (
              <button
                key={'chat-toggle'}
                onClick={() => setIsChatOpen(true)}
                className={
                  'relative w-16 h-16 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl flex items-center justify-center text-3xl shadow-2xl transition-all active:scale-95 group'
                }
              >
                {[
                  '💬',
                  chatMessages && chatMessages.length > 0 && (
                    <span
                      className={
                        'absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-slate-900 animate-pulse'
                      }
                    />
                  ),
                ]}
              </button>
            ),
          ]}
        </div>,
        isChatOpen && (
          <div
            key={'chat-window'}
            className={
              'fixed inset-0 md:inset-auto md:bottom-24 md:right-6 md:w-80 md:h-[28rem] z-[500] bg-slate-900 border-2 border-purple-500/30 md:rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-slide-up'
            }
          >
            {[
              <div
                className={
                  'p-5 bg-gradient-to-r from-purple-700 to-indigo-800 flex justify-between items-center text-white'
                }
              >
                {[
                  <div className={'flex flex-col'}>
                    {[
                      <h4
                        className={
                          'text-[10px] font-black uppercase tracking-[0.2em]'
                        }
                      >
                        {'Chat com o Mestre'}
                      </h4>,
                      <span
                        className={
                          'text-[8px] text-purple-200 uppercase font-bold'
                        }
                      >
                        {'🔒 Mensagens Privadas'}
                      </span>,
                    ]}
                  </div>,
                  <button
                    onClick={() => setIsChatOpen(false)}
                    className={
                      'w-8 h-8 rounded-full bg-black/10 text-white flex items-center justify-center hover:bg-red-500 transition-colors'
                    }
                  >
                    {'×'}
                  </button>,
                ]}
              </div>,
              <div
                className={
                  'flex-1 overflow-y-auto p-5 space-y-4 bg-slate-950/50 flex flex-col custom-scrollbar'
                }
              >
                {!chatMessages || chatMessages.length === 0 ? (
                  <div
                    className={
                      'h-full flex flex-col items-center justify-center text-slate-600 space-y-2 opacity-50'
                    }
                  >
                    {[
                      <span className={'text-4xl'}>{'🕯️'}</span>,
                      <p
                        className={
                          'text-[9px] font-black uppercase tracking-widest'
                        }
                      >
                        {'Silêncio na Masmorra...'}
                      </p>,
                    ]}
                  </div>
                ) : (
                  chatMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.sender === 'Mestre' ? 'items-start' : 'items-end'}`}
                    >
                      {[
                        <div
                          className={`max-w-[90%] min-w-0 break-words [overflow-wrap:anywhere] [word-break:break-word] whitespace-pre-wrap p-3 rounded-2xl text-[11px] shadow-sm ${m.sender === 'Mestre' ? 'bg-slate-800 text-slate-200 border-l-2 border-purple-500' : 'bg-purple-600 text-white'}`}
                        >
                          {m.text}
                        </div>,
                        <span
                          className={
                            'text-[7px] font-black text-slate-600 uppercase mt-1 px-1'
                          }
                        >
                          {m.sender}
                        </span>,
                      ]}
                    </div>
                  ))
                )}
              </div>,
              <div className={'p-4 bg-slate-900 flex gap-2'}>
                {[
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' &&
                      chatInput.trim() &&
                      (sendChatMessage(chatInput, characterName),
                        setChatInput(''))
                    }
                    placeholder={'Sussurre ao mestre...'}
                    className={
                      'flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white outline-none'
                    }
                  />,
                  <button
                    onClick={() => {
                      if (chatInput.trim()) {
                        sendChatMessage(chatInput, characterName);
                        setChatInput('');
                      }
                    }}
                    className={
                      'w-10 h-10 bg-purple-600 hover:bg-purple-500 text-white rounded-xl flex items-center justify-center transition-all shadow-lg text-lg'
                    }
                  >
                    {'➔'}
                  </button>,
                ]}
              </div>,
            ]}
          </div>
        ),

        // --- 5. ROLAGEM SECRETA (FORÇADA PELO MESTRE) ---
        sessionState?.rollRequests?.[characterName.toLowerCase()] &&
        !hiddenRollRequests[characterName.toLowerCase()] && (
          <div
            key={'secret-roll-modal'}
            className={
              'fixed inset-0 z-[1000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in'
            }
          >
            {[
              <div
                className={
                  'bg-slate-900 border-4 border-red-600 rounded-[3rem] p-10 max-w-lg w-full text-center shadow-[0_0_100px_rgba(220,38,38,0.5)] animate-pulse-soft flex flex-col items-center relative overflow-hidden'
                }
              >
                {[
                  <div
                    className={
                      "absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20"
                    }
                  />,
                  <div
                    className={'text-6xl mb-4 animate-bounce relative z-10'}
                  >
                    {'🎲'}
                  </div>,
                  <h2
                    className={
                      'text-3xl font-black text-red-500 uppercase tracking-tighter mb-2 relative z-10'
                    }
                  >
                    {'Teste Oculto Exigido!'}
                  </h2>,
                  <p className={'text-slate-300 text-lg mb-8 relative z-10'}>
                    {[
                      'O Mestre exige que você role ',
                      <strong
                        className={'text-amber-400 uppercase font-black px-2'}
                      >
                        {
                          sessionState.rollRequests[
                            characterName.toLowerCase()
                          ].skill
                        }
                      </strong>,
                      '.',
                    ]}
                  </p>,
                  <p
                    className={
                      'text-xs text-slate-500 font-bold uppercase tracking-widest mb-8 relative z-10'
                    }
                  >
                    {
                      'Os dados cairão às cegas. Apenas o mestre verá o resultado.'
                    }
                  </p>,
                  <button
                    onClick={() => {
                      const skill =
                        sessionState.rollRequests[characterName.toLowerCase()]
                          .skill;
                      let bonus = 0;
                      if (charData?.pericias?.[skill])
                        bonus = parseInt(charData.pericias[skill].val) || 0;
                      else if (
                        ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'].includes(
                          skill.toUpperCase()
                        )
                      ) {
                        bonus = Math.floor(
                          ((parseInt(
                            charData?.atributos?.[skill.toUpperCase()]
                          ) || 10) -
                            10) /
                          2
                        );
                      } else if (charData?.modificadores?.[skill]) {
                        bonus = parseInt(charData.modificadores[skill]) || 0;
                      }

                      const roll = Math.floor(Math.random() * 20) + 1;
                      const total = roll + bonus;

                      const dbRef = firebase
                        .firestore()
                        .collection('artifacts')
                        .doc(
                          localStorage.getItem('current_rpg_app_id') ||
                          'rpg-mega-trees-v7'
                        );

                      dbRef
                        .collection('public')
                        .doc('data')
                        .collection('rolls')
                        .add({
                          charName: characterName,
                          type: `Teste Oculto (${skill})`,
                          formula: `1d20 + ${bonus}`,
                          result: total,
                          details: `[?] + ${bonus}`,
                          secret: true,
                          timestamp:
                            firebase.firestore.FieldValue.serverTimestamp(),
                        });

                      // Hide instantly locally
                      setHiddenRollRequests((prev) => ({
                        ...prev,
                        [characterName.toLowerCase()]: true,
                      }));

                      // Delete safely in firebase
                      const newRequests = { ...sessionState.rollRequests };
                      delete newRequests[characterName.toLowerCase()];

                      dbRef
                        .collection('public')
                        .doc('data')
                        .collection('global')
                        .doc('session')
                        .set({ rollRequests: newRequests }, { merge: true });

                      triggerEffect('bag');
                    }}
                    className={
                      'bg-red-600 hover:bg-red-500 text-white w-full py-4 rounded-2xl text-xl font-black uppercase tracking-widest shadow-[0_0_30px_rgba(220,38,38,0.4)] transition-all active:scale-95 relative z-10'
                    }
                  >
                    {'Rolar Dados'}
                  </button>,
                ]}
              </div>,
            ]}
          </div>
        ),
        showTutorial && (
          <PlayerTutorialPopup
            key={'player-tutorial'}
            onClose={() => setShowTutorial(false)}
          />
        ),

        // --- MODAL SOUNDBOARD ---
        showSoundboard && (
          <div
            key={'soundboard-modal'}
            className={
              'fixed inset-0 z-[100] flex items-center justify-center p-6 animate-fade-in'
            }
          >
            {[
              <div
                key={'sb-bg'}
                className={'absolute inset-0 bg-slate-950/80 backdrop-blur-md'}
                onClick={() => setShowSoundboard(false)}
              />,
              <div
                key={'sb-content'}
                className={
                  'relative w-full max-w-2xl bg-slate-900 border-2 border-indigo-500/30 rounded-[3rem] shadow-2xl overflow-hidden'
                }
              >
                {[
                  <div
                    key={'sb-header'}
                    className={
                      'p-8 border-b border-slate-800 flex justify-between items-center bg-indigo-900/10'
                    }
                  >
                    {[
                      <h3
                        className={
                          'text-2xl font-black uppercase italic text-white tracking-tighter'
                        }
                      >
                        {'🔊 Soundpad Personalizado'}
                      </h3>,
                      <button
                        onClick={() => setShowSoundboard(false)}
                        className={
                          'text-slate-500 hover:text-white text-2xl transition-colors'
                        }
                      >
                        {'×'}
                      </button>,
                    ]}
                  </div>,
                  <div
                    key={'sb-body'}
                    className={
                      'p-8 overflow-y-auto max-h-[60vh] custom-scrollbar'
                    }
                  >
                    {[
                      <PlayerSoundboard
                        characterSheetData={characterSheetData}
                        onUpdateSheet={updateSheetData}
                        sessionState={sessionState}
                        updateSessionState={updateSessionState}
                        characterName={characterName}
                        isMaster={false}
                      />,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ),

        // --- POPUP DE DETALHES DE MAGIA ---
        activeSpellPopup &&
        (activeSpellPopup.isMobile ? (
          <div
            key={'spell-modal'}
            className={
              'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in'
            }
          >
            {[
              <div
                className={
                  'bg-slate-950 border-2 border-blue-500/30 p-6 rounded-[2.5rem] w-full max-w-md shadow-2xl relative animate-scale-up'
                }
              >
                {[
                  <button
                    onClick={() => setActiveSpellPopup(null)}
                    className={
                      'absolute top-5 right-5 text-slate-400 hover:text-white font-bold text-lg cursor-pointer'
                    }
                  >
                    {'✕'}
                  </button>,

                  <div className={'space-y-4'}>
                    {[
                      <div>
                        {[
                          <span
                            className={
                              'text-[9px] font-black text-blue-400 uppercase tracking-widest'
                            }
                          >
                            {activeSpellPopup.nivel}
                          </span>,
                          <h3
                            className={
                              'text-2xl font-black text-white uppercase tracking-tighter mt-1'
                            }
                          >
                            {activeSpellPopup.name}
                          </h3>,
                        ]}
                      </div>,

                      <div className={'border-t border-slate-800 pt-4'}>
                        {[
                          <div
                            className={
                              'text-slate-200 text-sm italic leading-relaxed max-h-[300px] overflow-y-auto pr-2 custom-scrollbar min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] [word-break:break-word] min-w-0 break-words [overflow-wrap:anywhere] [word-break:break-word] [overflow-wrap:anywhere] min-w-0 max-w-full'
                            }
                          >
                            {activeSpellPopup.desc || 'Sem descrição.'}
                          </div>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ) : (
          <div
            key={'spell-tooltip'}
            style={{
              position: 'absolute',
              left: `${activeSpellPopup.x}px`,
              top: `${activeSpellPopup.y}px`,
              transform: 'translate(-50%, -100%)',
              zIndex: 9999,
              pointerEvents: 'none',
            }}
            className={
              'bg-slate-950/95 border border-blue-500/30 p-5 rounded-[2rem] w-[400px] shadow-2xl backdrop-blur-xl animate-fade-in'
            }
          >
            {[
              <div className={'space-y-3'}>
                {[
                  <div>
                    {[
                      <span
                        className={
                          'text-[8px] font-black text-blue-400 uppercase tracking-widest'
                        }
                      >
                        {activeSpellPopup.nivel}
                      </span>,
                      <h3
                        className={
                          'text-base font-black text-white uppercase tracking-tighter'
                        }
                      >
                        {activeSpellPopup.name}
                      </h3>,
                    ]}
                  </div>,

                  <div className={'border-t border-slate-800 pt-2'}>
                    {[
                      <p
                        className={
                          'text-slate-300 text-sm italic leading-normal min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] [word-break:break-word] min-w-0 break-words [overflow-wrap:anywhere] [word-break:break-word] [overflow-wrap:anywhere] min-w-0 max-w-full'
                        }
                      >
                        {activeSpellPopup.desc || 'Sem descrição.'}
                      </p>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        )),
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const SheetView = React.memo(SheetViewBase);
