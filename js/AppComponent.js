import firebase from './firebaseModular.js';
import React from 'react';
// 1. IMPORTAÇÕES
import {
  TALENT_TREES,
  firebaseConfig,
  DEFAULT_APP_ID,
  iconMap,
} from './data.js';
import { AudioManager } from './AudioManager.js';
import { BARGAIN_EFFECTS } from './data/bargainEffects.js';
import { getRandomLoot } from './data/LootTables.js';
import { getItemImage } from './itemIcons.js';
import { withItemIconUrl } from './itemIconGenerator.js';
import { getRouterTarget } from './router.js';
import { useUserProfile } from './userProfile.js';
import { useCharacterLoader } from './characterLoader.js';
import { renderAppScreens } from './appScreens.js';
import { createAppOverlays } from './appOverlays.js';
import { isTypingTarget, matchesAction, setKeybindingRole } from './keybindings.js';
import { useSessionEffects } from './sessionEffects.js';
import { useAudioChatEffects } from './audioChatEffects.js';
import { createCharacterActions } from './characterActions.js';
import { createCampaignHandlers } from './campaignHandlers.js';
import { useRemainingEffects } from './remainingEffects.js';
import { LoadingScreen } from './components/LoadingScreen.js';

if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
else firebase.app();
const auth = firebase.auth();
const db = firebase.firestore();

const { useState, useEffect, useRef } = React;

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

const DEFAULT_SESSION_STATE = {
  announcement: '',
  handout: '',
  environment: 'none',
  monsters: [],
  masterNotes: '',
  day: 1,
  library: { characters: [], books: [], bestiary: [] },
  devilsBargain: { categories: BARGAIN_EFFECTS, activeBargains: [] },
  battlemap: { activeMapId: null, maps: [], tokens: [] },
  announcementTarget: 'all',
  handoutTarget: 'all',
  groupNotes: [],
  activeLoot: null,
  attributeRule: 'Standard Array',
};

// Callback com identidade estavel que sempre chama a versao mais recente (perf rodada 2).
function useStableCallback(fn) {
  const ref = React.useRef(fn);
  ref.current = fn;
  return React.useCallback((...args) => ref.current(...args), []);
}

export function App() {
  // --- 1. ESTADOS ---
  const scriptWebhook =
    'https://script.google.com/macros/s/AKfycbyEW3GW4hV_BstFdzeuP-rMt4w67mgXza6XjYPezy1rGEnzB9u_yllzmmNHJLGVMuSTqA/exec';
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('showcase');
  const [allCharacters, setAllCharacters] = useState([]);
  const [characterName, setCharacterName] = useState('');
  const [characterData, setCharacterData] = useState(null);
  const [characterSheetData, setCharacterSheetData] = useState(null);
  const [creatingCharacter, setCreatingCharacter] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isNewCharacter, setIsNewCharacter] = useState(false);
  const [rollHistory, setRollHistory] = useState([]);
  const [recentRolls, setRecentRolls] = useState([]);
  const [tooltip, setTooltip] = useState({
    show: false,
    content: null,
    x: 0,
    y: 0,
  });
  const [showAudioSettings, setShowAudioSettings] = useState(false);
  const [editableSheetData, setEditableSheetData] = useState(null);
  const [isRollingModalOpen, setRollingModalOpen] = useState(false);
  const [turnState, setTurnState] = useState({ activeChar: '', round: 1 });
  const [souls, setSouls] = useState([]);
  const [geminiApiKey, setGeminiApiKey] = useState(
    localStorage.getItem('gemini_api_key') || ''
  );
  const [externalRoll, setExternalRoll] = useState(null);
  const [isCraftingOpen, setIsCraftingOpen] = useState(false);
  const [craftingInitialMode, setCraftingInitialMode] = useState('alchemy');
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [lastGlobalSFX, setLastGlobalSFX] = useState(null);
  const [currentAppId, setCurrentAppId] = useState(
    localStorage.getItem('selected_rpg') || DEFAULT_APP_ID
  );
  const [campaigns, setCampaigns] = useState([
    {
      id: DEFAULT_APP_ID,
      name: 'Dungeon Delvers (Original)',
      // Desconhecido no carregamento: mostrar como protegida
      // (fail-closed) até a lista real chegar.
      hasPassword: true,
      isPublic: true,
    },
  ]);
  const [sessionState, setSessionState] = useState(DEFAULT_SESSION_STATE);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isBattlemapOpen, setIsBattlemapOpen] = useState(false);
  const [isWorldMapOpen, setIsWorldMapOpen] = useState(false);
  const [isBargainOpen, setIsBargainOpen] = useState(false);
  const [lastTriggerSound, setLastTriggerSound] = useState(null);
  const [showHandout, setShowHandout] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [isMasterAuthenticated, setIsMasterAuthenticated] = useState(false);
  const [authenticatedCharacters, setAuthenticatedCharacters] = useState([]);
  const [isMentorOpen, setIsMentorOpen] = useState(false);
  const [creationDraft, setCreationDraft] = useState(null); // Draft para quando o mentor ajuda na criação
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isPatchNotesOpen, setIsPatchNotesOpen] = useState(false);
  const [isSpellsModalOpen, setIsSpellsModalOpen] = useState(false);
    const sessionRestoredRef = useRef(false); const prevViewRef = useRef(null);
    useEffect(() => {
        if (sessionRestoredRef.current || loading) return;
        sessionRestoredRef.current = true;
        try {
            const saved = JSON.parse(localStorage.getItem('dd_session') || 'null');
            if (saved && saved.currentAppId && (saved.view === 'login' || saved.view === 'sheet')) {
                setCurrentAppId(saved.currentAppId);
                if (saved.characterName) setCharacterName(saved.characterName);
                setView(saved.view === 'sheet' && saved.characterName ? 'sheet' : 'login');
            }
        } catch (e) {}
    }, [loading]);
    useEffect(() => {
        if (!sessionRestoredRef.current) return;
        try {
            if ((view === 'login' || view === 'sheet') && currentAppId) {
                localStorage.setItem('dd_session', JSON.stringify({ view, currentAppId, characterName }));
            } else if (view === 'showcase' && (prevViewRef.current === 'login' || prevViewRef.current === 'sheet')) {
                localStorage.removeItem('dd_session');
            }
            if (window.history && window.history.state?.ddView !== view) {
                window.history.pushState({ ddView: view }, '', window.location.href);
            }
        } catch (e) {}
        prevViewRef.current = view;
    }, [view, currentAppId, characterName]);
    useEffect(() => {
        const onPop = (e) => { if (e.state && e.state.ddView) setView(e.state.ddView); };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isWarehouseOpen, setIsWarehouseOpen] = useState(false);

  const lastHPs = useRef({});
  const lastDayRef = useRef(1);

  // --- 2. EFEITOS (Hooks) ---

  // Preferência de atalhos por papel, como o dock.
  useEffect(() => { setKeybindingRole(view === "master" || isMasterAuthenticated ? "mestre" : user && !user.isAnonymous ? "jogador" : "local"); }, [view, user, isMasterAuthenticated]);

  // Atalho global editável da paleta de comandos (padrão Ctrl + K / Cmd + K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isTypingTarget(e) && matchesAction(e, "commandPalette")) {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleOpenMentor = () => setIsMentorOpen(true);
    window.addEventListener('open-mentor', handleOpenMentor);
    return () => window.removeEventListener('open-mentor', handleOpenMentor);
  }, []);

  // Auth
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      if (u) {
        setUser(u);
        if (!u.isAnonymous) setView('landing');
      } else {
        auth.signInAnonymously();
      }
    });
    return () => unsub();
  }, []);

  useUserProfile(user, db, setUserProfile);

  useSessionEffects({
    db,
    DEFAULT_APP_ID,
    DEFAULT_SESSION_STATE,
    setCampaigns,
    currentAppId,
    userProfile,
    setIsMasterAuthenticated,
    setAuthenticatedCharacters,
    setSessionState,
    user,
    view,
    lastTriggerSound,
    setLastTriggerSound,
    AudioManager,
    setTurnState,
    setSouls,
  });

  const routerTarget = getRouterTarget(view, characterSheetData);
  useAudioChatEffects({
    AudioManager,
    routerTarget,
    view,
    characterName,
    setExternalRoll,
    sessionState,
    lastGlobalSFX,
    setLastGlobalSFX,
    user,
    setChatMessages,
    currentAppId,
    setHasNewMessage,
    db,
  });

  useCharacterLoader({
    user,
    currentAppId,
    DEFAULT_APP_ID,
    db,
    defaultPericias,
    setAllCharacters,
    setLoading,
  });

  // --- 3. FUNÇÕES DE LÓGICA ---

  const updateSessionState = async (updates) => {
    try {
      await db
        .collection('artifacts')
        .doc(currentAppId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('session')
        .set(updates, { merge: true });
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const {
    selectCharacter,
    createNewCharacter,
    saveCharacter,
    onUpdateSheet,
    updateSheetField,
    updateCharacterHP,
    deleteCharacter,
    updateCharacterConditions,
    updateCharacterXP,
  } = createCharacterActions({
    db,
    currentAppId,
    characterName,
    user,
    userProfile,
    allCharacters,
    isMasterAuthenticated,
    setIsMasterAuthenticated,
    authenticatedCharacters,
    setAuthenticatedCharacters,
    defaultPericias,
    scriptWebhook,
    setCharacterName,
    setView,
    setCharacterData,
    setCharacterSheetData,
    setCreationDraft,
    setCreatingCharacter,
    setIsCreating,
    setIsNewCharacter,
    creationDraft,
    creatingCharacter,
    view,
    characterSheetData,
    characterData,
  });

  const { onEnterRoom, createNewCampaign, importCampaign, deleteCampaign } =
    createCampaignHandlers({
      db,
      campaigns,
      currentAppId,
      DEFAULT_APP_ID,
      isMasterAuthenticated,
      userProfile,
      setCurrentAppId,
      setView,
      setCampaigns,
    });

  const rollDice = async (sidesRaw, force = null, label = '', secret = false) => { const sides=Math.min(1000,Math.max(2,parseInt(sidesRaw,10)||20));
    const res = force !== null ? force : Math.floor(Math.random() * sides) + 1;

    let finalLabel = label;
    // Automação de Alvo (Target Lock Reticle)
    if (sides === 20 && characterName) {
      const target = sessionState.targetLock?.[characterName];
      if (target) {
        // Encontra o token do alvo no mapa
        const targetToken = sessionState.battlemap?.tokens?.find(
          (tok) => tok.id === target.tokenId
        );
        let targetCA = 10;
        if (
          targetToken &&
          targetToken.ca !== undefined &&
          !isNaN(parseInt(targetToken.ca))
        ) {
          targetCA = parseInt(targetToken.ca);
        } else {
          // Busca no bestiário da biblioteca
          const library = sessionState.library || {};
          const bestiary = library.bestiary || [];
          const bestiaryItem = bestiary.find(
            (b) => b.name.toLowerCase() === target.tokenName.toLowerCase()
          );
          if (
            bestiaryItem &&
            bestiaryItem.ca !== undefined &&
            !isNaN(parseInt(bestiaryItem.ca))
          ) {
            targetCA = parseInt(bestiaryItem.ca);
          }
        }

        // Verifica se a label se refere a um teste de ataque ou conjuração
        const isAttack =
          label.toLowerCase().includes('ataque') ||
          label.toLowerCase().includes('cast') ||
          label.toLowerCase().includes('conjuração') ||
          label.toLowerCase().includes('magia') ||
          label.toLowerCase().includes('casting');

        if (isAttack) {
          const hit = res >= targetCA;
          finalLabel = `${label} [🎯 ${hit ? 'ACERTOU' : 'ERROU'} no alvo ${target.tokenName} (CA: ${targetCA})]`;
        }
      }
    }

    await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('rolls')
      .add({
        playerName: characterName || 'Anônimo',
        sides,
        result: res,
        label: finalLabel,
        secret,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      });
  };

  const upgradeTalent = (tid, lv) => {
    const cur = characterData?.unlocked || {};
    const nextU = { ...cur };
    if (lv === (cur[tid] || 0) + 1) nextU[tid] = lv;
    else if (lv === cur[tid]) nextU[tid] = lv - 1;
    if (nextU[tid] <= 0) delete nextU[tid];
    const full = { ...characterData, unlocked: nextU };
    setCharacterData(full);
    saveCharacter(characterName, full);
  };

  const advanceTurn = async (target) => {
    const ref = db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('turnState');
    if (!target || turnState?.activeChar === target)
      return await ref.set(
        { activeChar: null, lastUpdate: Date.now() },
        { merge: true }
      );
    await ref.set(
      { activeChar: target, lastUpdate: Date.now() },
      { merge: true }
    );
    const snap = await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('characters')
      .doc(target.toLowerCase())
      .get();
    if (snap.exists) {
      const charDocData = snap.data();
      let activeConditions = JSON.parse(
        charDocData.sheetData?.info?.['Condicoes'] || '[]'
      );
      if (activeConditions.length > 0) {
        const nextConditions = activeConditions
          .map((condition) => ({
            ...condition,
            turns: parseInt(condition.turns) - 1,
          }))
          .filter((condition) => condition.turns > 0);
        if (JSON.stringify(activeConditions) !== JSON.stringify(nextConditions))
          updateCharacterConditions(target, nextConditions);
      }
    }
    const activeBargainsList = sessionState.devilsBargain?.activeBargains || [];
    const nextBargains = activeBargainsList
      .map((bargainItem) =>
        bargainItem.player === target && bargainItem.unit === 'rounds'
          ? { ...bargainItem, duration: bargainItem.duration - 1 }
          : bargainItem
      )
      .filter(
        (bargainItem) =>
          bargainItem.unit === 'permanent' || bargainItem.duration > 0
      );
    if (JSON.stringify(activeBargainsList) !== JSON.stringify(nextBargains))
      updateSessionState({
        devilsBargain: {
          ...sessionState.devilsBargain,
          activeBargains: nextBargains,
        },
      });
  };

  const updateInitiative = async (order) => {
    await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('turnState')
      .set({ ...turnState, initiativeOrder: order }, { merge: true });
  };
  const updateSouls = async (list) => {
    await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('souls')
      .set({ list }, { merge: true });
  };
  const updateEditPermission = async (name, allow) => {
    await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('characters')
      .doc(name.toLowerCase())
      .set({ sheetData: { allowEditing: allow } }, { merge: true });
  };
  const triggerExternalRoll = (
    sides,
    secret = false,
    modifier = 0,
    mode = 'normal',
    quantity = 1,
    label = ''
  ) =>
    setExternalRoll({
      sides,
      secret,
      modifier,
      mode,
      quantity,
      label,
      timestamp: Date.now(),
    });
  const sendChatMessage = (text, sender, recipient = null) =>
    db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('messages')
      .add({
        text,
        sender,
        recipient,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      });
  const shareNote = async (text, sender) => {
    const newNote = {
      id: Date.now(),
      text,
      sender,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    const notes = [...(sessionState.groupNotes || []), newNote];
    await updateSessionState({ groupNotes: notes });
    AudioManager.play('page');
  };
  const deleteNote = async (id) =>
    updateSessionState({
      groupNotes: (sessionState.groupNotes || []).filter(
        (noteItem) => noteItem.id !== id
      ),
    });
  const generateLoot = (level) =>
    updateSessionState({
      activeLoot: { ...getRandomLoot(level), approved: false },
    });
  const approveLoot = () => {
    if (sessionState.activeLoot) {
      updateSessionState({
        activeLoot: { ...sessionState.activeLoot, approved: true },
      });
      AudioManager.play('chest_open');
    }
  };
  const clearLoot = () => updateSessionState({ activeLoot: null });
  const claimLootItem = async (item) => {
    const cur = characterSheetData.outros?.Equipamento || '';
    const itemEntry = withItemIconUrl(
      item.name,
      item.iconUrl || getItemImage(item)
    );
    const next = cur ? `${cur}, ${itemEntry}` : itemEntry;
    const sheet = {
      ...characterSheetData,
      outros: { ...characterSheetData.outros, Equipamento: next },
    };
    setCharacterSheetData(sheet);
    saveCharacter(characterName, { ...characterData, sheetData: sheet });
    updateSessionState({
      activeLoot: {
        ...sessionState.activeLoot,
        items: sessionState.activeLoot.items.filter((i) => i.id !== item.id),
      },
    });
    AudioManager.play('coins');
  };
  const claimLootGold = async (amt) => {
    const nextG = (
      parseInt(characterSheetData.outros?.PO || '0') + amt
    ).toString();
    const sheet = {
      ...characterSheetData,
      outros: { ...characterSheetData.outros, PO: String(Math.max(0, nextG)) },
    };
    setCharacterSheetData(sheet);
    saveCharacter(characterName, { ...characterData, sheetData: sheet });
    updateSessionState({
      activeLoot: {
        ...sessionState.activeLoot,
        gold: Math.max(0, sessionState.activeLoot.gold - amt),
      },
    });
    AudioManager.play('coins');
  };

  const askGemini = async (prompt) => {
    if (!geminiApiKey) throw new Error('Key faltante');
    const sys = 'Você é um mestre de RPG 5e brasileiro.';
    const models = [
      'gemini-2.5-flash',
      'gemini-flash-latest',
      'gemini-2.5-pro',
      'gemini-pro-latest',
    ];
    for (const m of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: sys }] },
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
            }),
          }
        );
        const data = await res.json();
        if (data.candidates?.[0]?.content)
          return data.candidates[0].content.parts[0].text;
      } catch (e) {
        console.error('Falha ao consultar o oráculo Gemini:', e);
      }
    }
    throw new Error('Falha no oráculo');
  };

  const generateNPC = async (theme) => {
    const p = `Gere um NPC de ${theme} em JSON: {name, race, class, appearance, personality, secret, stats: {HP, CA, Atributos: {FOR, DES, CON, INT, SAB, CAR}}}`;
    const res = await askGemini(p);
    return JSON.parse(res.replace(/```json|```/g, '').trim());
  };

  useRemainingEffects({
    characterName,
    allCharacters,
    setCharacterData,
    setCharacterSheetData,
    user,
    currentAppId,
    setRollHistory,
    setRecentRolls,
    setShowHandout,
    sessionState,
    lastDayRef,
    updateSessionState,
    lastHPs,
    db,
    updateSouls,
  });

  // --- Perf rodada 2: derivados memoizados e callbacks estaveis ---
  const activeEnvs = React.useMemo(() => { const env = sessionState.environment; return Array.isArray(env) ? env : env && env !== 'none' ? [env] : []; }, [sessionState.environment]);
  const sheetChatMessages = React.useMemo(() => chatMessages.filter((msg) => msg.sender === characterName || (msg.sender === 'Mestre' && (msg.recipient === characterName || !msg.recipient))), [chatMessages, characterName]);
  const stableNav = React.useMemo(() => ({
    isAuthModalOpenFalse: () => setIsAuthModalOpen(false),
    isAuthModalOpenTrue: () => setIsAuthModalOpen(true),
    isBargainOpenFalse: () => setIsBargainOpen(false),
    isBattlemapOpenFalse: () => setIsBattlemapOpen(false),
    isBattlemapOpenTrue: () => setIsBattlemapOpen(true),
    isCommandPaletteOpenFalse: () => setIsCommandPaletteOpen(false),
    isCommandPaletteOpenTrue: () => setIsCommandPaletteOpen(true),
    isCraftingOpenFalse: () => setIsCraftingOpen(false),
    isCraftingOpenTrue: (mode) => { setCraftingInitialMode(mode === 'forge' ? 'forge' : 'alchemy'); setIsCraftingOpen(true); },
    isLibraryOpenFalse: () => setIsLibraryOpen(false),
    isLibraryOpenTrue: () => setIsLibraryOpen(true),
    isManualOpenFalse: () => setIsManualOpen(false),
    isManualOpenTrue: () => setIsManualOpen(true),
    isMentorOpenFalse: () => setIsMentorOpen(false),
    isMentorOpenTrue: () => setIsMentorOpen(true),
    isPatchNotesOpenFalse: () => setIsPatchNotesOpen(false),
    isPatchNotesOpenTrue: () => setIsPatchNotesOpen(true),
    isShopOpenFalse: () => setIsShopOpen(false),
    isShopOpenTrue: () => setIsShopOpen(true),
    isSpellsModalOpenFalse: () => setIsSpellsModalOpen(false),
    isSpellsModalOpenTrue: () => setIsSpellsModalOpen(true),
    isWarehouseOpenFalse: () => setIsWarehouseOpen(false),
    isWarehouseOpenTrue: () => setIsWarehouseOpen(true),
    isWorldMapOpenFalse: () => setIsWorldMapOpen(false),
    isWorldMapOpenTrue: () => setIsWorldMapOpen(true),
    rollingModalOpenTrue: () => setRollingModalOpen(true),
    showAudioSettingsFalse: () => setShowAudioSettings(false),
    showAudioSettingsTrue: () => setShowAudioSettings(true),
    showHandoutFalse: () => setShowHandout(false),
    showLetterFalse: () => setShowLetter(false),
    viewCharacter: () => setView('character'),
    viewLanding: () => setView('landing'),
    viewLogin: () => setView('login'),
    viewSheet: () => setView('sheet'),
  }), []);
  const stableApproveLoot = useStableCallback(approveLoot);
  const stableAskGemini = useStableCallback(askGemini);
  const stableClaimLootGold = useStableCallback(claimLootGold);
  const stableClaimLootItem = useStableCallback(claimLootItem);
  const stableDeleteCampaign = useStableCallback(deleteCampaign);
  const stableDeleteCharacter = useStableCallback(deleteCharacter);
  const stableDeleteNote = useStableCallback(deleteNote);
  const stableOnEnterRoom = useStableCallback(onEnterRoom);
  const stableOnUpdateSheet = useStableCallback(onUpdateSheet);
  const stableRollDice = useStableCallback(rollDice);
  const stableSaveCharacter = useStableCallback(saveCharacter);
  const stableSendChatMessage = useStableCallback(sendChatMessage);
  const stableUpdateCharacterConditions = useStableCallback(updateCharacterConditions);
  const stableUpdateCharacterHP = useStableCallback(updateCharacterHP);
  const stableUpdateCharacterXP = useStableCallback(updateCharacterXP);
  const stableUpdateEditPermission = useStableCallback(updateEditPermission);
  const stableUpdateInitiative = useStableCallback(updateInitiative);
  const stableUpdateSessionState = useStableCallback(updateSessionState);
  const stableUpdateSheetField = useStableCallback(updateSheetField);
  const stableUpdateSouls = useStableCallback(updateSouls);
  const stableCloseCutscene = useStableCallback(() => updateSessionState({ cutscene: null }));
  const stableUpdatePIN = useStableCallback((pin) => saveCharacter(characterName, { ...characterData, pin }));
  const stableSaveCharacterImage = useStableCallback((img) => saveCharacter(characterName, { ...characterData, image: img }));
  const stableUpdateCharacterImageUrl = useStableCallback((newUrl) => saveCharacter(characterName, { ...characterData, imageUrl: newUrl }));
  const stableDisconnectMaster = useStableCallback(() => { localStorage.removeItem('master_auth_' + currentAppId); setIsMasterAuthenticated(false); setView('login'); alert('Sessão de Mestre desconectada deste navegador com sucesso.'); });
  const stableUpdateSheetFromObject = useStableCallback((d) => Object.keys(d).forEach(k => updateSheetField(k, null, d[k])));

  // --- 4. RENDERIZAÇÃO ---

  if (loading && view !== 'showcase' && view !== 'landing')
    return <LoadingScreen />;


  const WeatherOverlay = (() => {
    if (view !== 'sheet' && view !== 'character') return null;
    const parts = [];

    activeEnvs.forEach((env) => {
      if (env === 'rain') {
        for (let i = 0; i < 40; i++) {
          parts.push(
            <div
              key={`rain-${i}`}
              className={'drop'}
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 100}px`,
                '--duration': `${0.5 + Math.random() * 0.5}s`,
              }}
            />
          );
        }
      } else if (env === 'storm') {
        for (let i = 0; i < 50; i++) {
          parts.push(
            <div
              key={`storm-${i}`}
              className={'drop'}
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 100}px`,
                '--duration': `${0.4 + Math.random() * 0.4}s`,
              }}
            />
          );
        }
        parts.push(<div key={'lightning'} className={'lightning-effect'} />);
      } else if (env === 'snow') {
        for (let i = 0; i < 30; i++) {
          parts.push(
            <div
              key={`snow-${i}`}
              className={'snowflake'}
              style={{
                left: `${Math.random() * 100}%`,
                '--duration': `${3 + Math.random() * 5}s`,
              }}
            >
              {'❄'}
            </div>
          );
        }
      } else if (env === 'fog') {
        for (let i = 0; i < 4; i++) {
          parts.push(
            <div
              key={`fog-${i}`}
              className={'mist'}
              style={{
                top: `${Math.random() * 60}%`,
                opacity: 0.12 + Math.random() * 0.08,
                animationDelay: `${i * 3.5}s`,
              }}
            />
          );
        }
      } else if (env === 'fire') {
        for (let i = 0; i < 20; i++) {
          parts.push(
            <div
              key={`fire-${i}`}
              className={'ember'}
              style={{
                left: `${Math.random() * 100}%`,
                '--duration': `${2 + Math.random() * 3}s`,
                '--drift': `${-60 + Math.random() * 120}px`,
              }}
            />
          );
        }
      } else if (env === 'sandstorm') {
        for (let i = 0; i < 25; i++) {
          parts.push(
            <div
              key={`sand-${i}`}
              className={'sand'}
              style={{
                top: `${Math.random() * 100}%`,
                '--y': `${Math.random() * 100}px`,
                '--duration': `${0.8 + Math.random() * 1.2}s`,
              }}
            />
          );
        }
      } else if (env === 'petals') {
        for (let i = 0; i < 15; i++) {
          parts.push(
            <div
              key={`petal-${i}`}
              className={'petal'}
              style={{
                left: `${Math.random() * 100}%`,
                '--duration': `${4 + Math.random() * 6}s`,
              }}
            />
          );
        }
      } else if (env === 'poison') {
        for (let i = 0; i < 20; i++) {
          const size = 6 + Math.random() * 8;
          parts.push(
            <div
              key={`poison-${i}`}
              className={'poison-spore'}
              style={{
                left: `${Math.random() * 100}%`,
                width: `${size}px`,
                height: `${size}px`,
                '--duration': `${3 + Math.random() * 4}s`,
                '--drift': `${-80 + Math.random() * 160}px`,
              }}
            />
          );
        }
      }
    });

    return (
      <div key={'env'} className={'environment-overlay'}>
        {parts}
      </div>
    );
  })();

  const CelestialOverlay = (() => {
    if (view !== 'sheet' && view !== 'character') return null;
    const isNight = activeEnvs.includes('night');
    const isBloodMoon = activeEnvs.includes('blood-moon');
    if (!isNight && !isBloodMoon) return null;

    const timeMinutes =
      sessionState.timeMinutes !== undefined ? sessionState.timeMinutes : 480;
    const isVisibleTime = timeMinutes >= 1050 || timeMinutes <= 360;
    if (!isVisibleTime) return null;

    const elapsed =
      timeMinutes >= 1050 ? timeMinutes - 1050 : 390 + timeMinutes;
    const progress = elapsed / 750;

    const leftPercent = -15 + progress * 130;
    const topPercent = 15 + 4 * (progress - 0.5) * (progress - 0.5) * 60;

    const bg = isBloodMoon
      ? 'radial-gradient(circle, #ff4444 15%, #ef4444 60%, #7f1d1d 100%)'
      : 'radial-gradient(circle, #ffffff 15%, #f8fafc 60%, #cbd5e1 100%)';
    const shadow = isBloodMoon
      ? '0 0 60px rgba(239, 68, 68, 0.95), 0 0 120px rgba(239, 68, 68, 0.65), inset 0 0 15px rgba(255, 255, 255, 0.4)'
      : '0 0 60px rgba(255, 255, 255, 0.95), 0 0 120px rgba(255, 255, 255, 0.65), inset 0 0 15px rgba(255, 255, 255, 0.8)';

    return (
      <div
        key={'celestial-bg'}
        className={'fixed inset-0 pointer-events-none overflow-hidden'}
        style={{ zIndex: 1 }}
      >
        {[
          <div
            key={'celestial-body'}
            className={
              'absolute rounded-full pointer-events-none opacity-100 animate-pulse-soft'
            }
            style={{
              left: `${leftPercent}%`,
              top: `${topPercent}vh`,
              width: '120px',
              height: '120px',
              transform: 'translate(-50%, -50%)',
              background: bg,
              boxShadow: shadow,
              transition: 'left 1s linear, top 1s linear',
            }}
          />,
        ]}
      </div>
    );
  })();

  const envClass =
    view === 'sheet' || view === 'character'
      ? activeEnvs
          .map((env) => {
            if (env === 'night') return 'env-night';
            if (env === 'blood-moon') return 'env-blood-moon';
            if (env === 'poison') return 'env-poison';
            if (env === 'sandstorm') return 'env-sandstorm';
            return '';
          })
          .filter(Boolean)
          .join(' ')
      : '';

  const { AllOverlays, MentorOverlay, AudioSettingsOverlay } =
    createAppOverlays({
    stableNav, sheetChatMessages, stableCloseCutscene, stableUpdatePIN, stableSaveCharacterImage, stableUpdateSheetFromObject, stableUpdateCharacterImageUrl, stableDisconnectMaster,
      view,
      sessionState,
      WeatherOverlay,
      CelestialOverlay,
      isLibraryOpen,
      setIsLibraryOpen,
      isBattlemapOpen,
      setIsBattlemapOpen,
      isBargainOpen,
      setIsBargainOpen,
      showLetter,
      setShowLetter,
      characterName,
      claimLootItem: stableClaimLootItem,
      claimLootGold: stableClaimLootGold,
      clearLoot,
      isWorldMapOpen,
      setIsWorldMapOpen,
      updateSessionState: stableUpdateSessionState,
      isCraftingOpen,
      characterSheetData,
      currentAppId,
      updateSheetField: stableUpdateSheetField,
      askGemini: stableAskGemini,
      isManualOpen,
      setIsManualOpen,
      isWarehouseOpen,
      setIsWarehouseOpen,
      allCharacters,
      isShopOpen,
      setIsShopOpen,
      rollDice: stableRollDice,
      recentRolls,
      isRollingModalOpen,
      setRollingModalOpen,
      externalRoll,
      turnState,
      advanceTurn,
      updateCharacterHP: stableUpdateCharacterHP,
    updateCharacterConditions: stableUpdateCharacterConditions,
      showHandout,
      setShowHandout,
      isMentorOpen,
      creationDraft,
      setIsMentorOpen,
      showAudioSettings,
      setShowAudioSettings,
      isCommandPaletteOpen,
      setIsCommandPaletteOpen,
      onUpdateSheet: stableOnUpdateSheet,
      characterData,
      saveCharacter: stableSaveCharacter,
      setIsSpellsModalOpen,
      user,
      db,
      setUserProfile,
      setIsMasterAuthenticated,
      isSpellsModalOpen,
      creatingCharacter,
      setIsCraftingOpen,
      craftingInitialMode,
      setView,
    });

  return renderAppScreens({
    stableNav, sheetChatMessages, stableCloseCutscene, stableUpdatePIN, stableSaveCharacterImage, stableUpdateSheetFromObject, stableUpdateCharacterImageUrl, stableDisconnectMaster,
    routerTarget,
    view,
    user,
    isAuthModalOpen,
    setIsAuthModalOpen,
    setView,
    isPatchNotesOpen,
    setIsPatchNotesOpen,
    campaigns,
    currentAppId,
    setCurrentAppId,
    createNewCampaign,
    importCampaign,
    onEnterRoom: stableOnEnterRoom,
    userProfile,
    setUserProfile,
    setIsMasterAuthenticated,
    selectCharacter,
    auth,
    db,
    allCharacters,
    rollHistory,
    updateCharacterXP: stableUpdateCharacterXP,
    updateCharacterConditions: stableUpdateCharacterConditions,
    updateCharacterHP: stableUpdateCharacterHP,
    advanceTurn,
    turnState,
    geminiApiKey,
    setGeminiApiKey,
    askGemini: stableAskGemini,
    updateInitiative: stableUpdateInitiative,
    souls,
    updateSouls: stableUpdateSouls,
    updateEditPermission: stableUpdateEditPermission,
    setCharacterSheetData,
    setCharacterName,
    saveCharacter: stableSaveCharacter,
    rollDice: stableRollDice,
    triggerExternalRoll,
    deleteCharacter: stableDeleteCharacter,
    sessionState,
    updateSessionState: stableUpdateSessionState,
    deleteCampaign: stableDeleteCampaign,
    setIsShopOpen,
    generateLoot,
    approveLoot: stableApproveLoot,
    clearLoot,
    generateNPC,
    setIsLibraryOpen,
    setIsBattlemapOpen,
    setIsWorldMapOpen,
    setIsBargainOpen,
    chatMessages,
    sendChatMessage: stableSendChatMessage,
    hasNewMessage,
    setHasNewMessage,
    setShowAudioSettings,
    setIsCommandPaletteOpen,
    setIsManualOpen,
    setIsWarehouseOpen,
    envClass,
    characterData,
    characterName,
    setIsCraftingOpen,
    updateSheetField: stableUpdateSheetField,
    characterSheetData,
    setIsNewCharacter,
    shareNote,
    deleteNote: stableDeleteNote,
    onUpdateSheet: stableOnUpdateSheet,
    isRollingModalOpen,
    setRollingModalOpen,
    setEditableSheetData,
    recentRolls,
    isNewCharacter,
    upgradeTalent,
    setTooltip,
    tooltip,
    creatingCharacter,
    isCreating,
    createNewCharacter,
    iconMap,
    TALENT_TREES,
    MentorOverlay,
    AudioSettingsOverlay,
    AllOverlays,
    editableSheetData,
    setIsMentorOpen,
  });
}
