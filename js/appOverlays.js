import React from 'react';
import { DiceRoller } from './components/DiceRoller.js';
import { CreationMentor } from './components/CreationMentor.js';
import { LibraryView } from './components/LibraryView.js';
import { BattlemapView } from './components/BattlemapView.js';
import { BARGAIN_EFFECTS } from './data/bargainEffects.js';
import { DevilsBargain } from './components/DevilsBargain.js';
import { LootChest } from './components/LootChest.js';
import { WorldMapView } from './components/WorldMapView.js';
import { CraftingView } from './components/CraftingView.js';
import { TradingSystem } from './components/TradingSystem.js';
import { AudioSettingsModal } from './components/AudioSettingsModal.js';
import { CommandPalette } from './components/CommandPalette.js';
import { ModernNavDock } from './components/ModernNavDock.js';
import { SystemSpellsModal } from './components/SystemSpellsModal.js';
import { RestNotificationOverlay } from './components/RestNotificationOverlay.js';
import { CampaignManual } from './components/CampaignManual.js';
import { ItemWarehouse } from './components/ItemWarehouse.js';
import { AudioManager } from './AudioManager.js';

export function createAppOverlays({
  el,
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
  claimLootItem,
  claimLootGold,
  clearLoot,
  isWorldMapOpen,
  setIsWorldMapOpen,
  updateSessionState,
  isCraftingOpen,
  setIsCraftingOpen,
  characterSheetData,
  currentAppId,
  updateSheetField,
  askGemini,
  isManualOpen,
  setIsManualOpen,
  isWarehouseOpen,
  setIsWarehouseOpen,
  allCharacters,
  isShopOpen,
  setIsShopOpen,
  rollDice,
  recentRolls,
  isRollingModalOpen,
  setRollingModalOpen,
  externalRoll,
  turnState,
  advanceTurn,
  updateCharacterHP,
  showHandout,
  setShowHandout,
  isMentorOpen,
  creationDraft,
  creatingCharacter,
  setIsMentorOpen,
  showAudioSettings,
  setShowAudioSettings,
  isCommandPaletteOpen,
  setIsCommandPaletteOpen,
  onUpdateSheet,
  characterData,
  saveCharacter,
  setIsSpellsModalOpen,
  user,
  db,
  setView,
  setUserProfile,
  setIsMasterAuthenticated,
  isSpellsModalOpen,
}) {
  const LibraryOverlay =
    isLibraryOpen &&
    el(LibraryView, {
      key: 'lib',
      mode: view === 'master' ? 'master' : 'player',
      libraryData: sessionState.library || {},
      updateSessionState,
      onBack: () => setIsLibraryOpen(false),
    });
  const BattlemapOverlay =
    isBattlemapOpen &&
    el(BattlemapView, {
      key: 'map',
      mode: view === 'master' ? 'master' : 'player',
      battlemapData: sessionState.battlemap || {},
      sessionState,
      monsters: sessionState.monsters || [],
      libraryData: sessionState.library || {},
      allCharacters,
      characterName,
      turnState,
      advanceTurn,
      updateSessionState,
      onBack: () => setIsBattlemapOpen(false),
      updateCharacterHP,
    });
  const BargainOverlay =
    isBargainOpen &&
    el(DevilsBargain, {
      key: 'barg',
      mode: view === 'master' ? 'master' : 'player',
      bargainData: sessionState.devilsBargain || {
        categories: BARGAIN_EFFECTS,
        activeBargains: [],
      },
      updateSessionState,
      onBack: () => setIsBargainOpen(false),
      allPlayers: allCharacters
        .filter((c) => c.name.toLowerCase() !== 'mestre')
        .map((c) => c.name),
      characterName,
    });
  const LetterOverlay =
    showLetter &&
    el(
      'div',
      {
        key: 'let',
        onClick: () => setShowLetter(false),
        className:
          'fixed top-24 right-8 z-[500] cursor-pointer animate-bounce-in',
      },
      el(
        'div',
        {
          className:
            'bg-[#fdf6e3] p-5 rounded-2xl shadow-2xl border-4 border-[#d35400]',
        },
        '✉️ Nova Carta'
      )
    );
  const LootOverlay =
    sessionState.activeLoot?.approved &&
    (sessionState.activeLoot.target === 'all' ||
      sessionState.activeLoot.target === characterName) &&
    el(LootChest, {
      key: 'loot',
      loot: sessionState.activeLoot,
      characterName,
      onClaimItem: claimLootItem,
      onClaimGold: claimLootGold,
      onClose: clearLoot,
    });
  const WorldMapOverlay =
    isWorldMapOpen &&
    el(WorldMapView, {
      key: 'wmap',
      mode: view === 'master' ? 'master' : 'player',
      worldMapData: sessionState.worldMap || {},
      updateSessionState,
      onBack: () => setIsWorldMapOpen(false),
      battlemaps: sessionState.battlemap?.maps || [],
      onOpenBattlemap: (mid) => {
        updateSessionState({
          battlemap: { ...sessionState.battlemap, activeMapId: mid },
        });
        setIsWorldMapOpen(false);
        setIsBattlemapOpen(true);
      },
    });
  const CraftingOverlay =
    isCraftingOpen &&
    el(CraftingView, {
      key: 'craft',
      sheetData: characterSheetData,
      sessionState,
      updateSessionState,
      campaignId: currentAppId,
      onUpdateSheet: (d) =>
        Object.keys(d).forEach((k) => updateSheetField(k, null, d[k])),
      onBack: () => setIsCraftingOpen(false),
      askGemini,
      isMaster: view === 'master',
    });
  const ManualOverlay =
    isManualOpen &&
    el(CampaignManual, {
      key: 'camp-manual-ov',
      campaignId: currentAppId,
      isMaster: view === 'master',
      onBack: () => setIsManualOpen(false),
    });
  const WarehouseOverlay =
    isWarehouseOpen &&
    el(ItemWarehouse, {
      key: 'camp-warehouse-ov',
      campaignId: currentAppId,
      allCharacters,
      onBack: () => setIsWarehouseOpen(false),
      saveCharacter,
    });
  const ShopOverlay =
    isShopOpen &&
    (view === 'master' || sessionState.isShopEnabled) &&
    el(TradingSystem, {
      key: 'shop',
      sheetData: characterSheetData,
      sessionState,
      updateSessionState,
      onUpdateSheet: (d) =>
        Object.keys(d).forEach((k) => updateSheetField(k, null, d[k])),
      onBack: () => setIsShopOpen(false),
      isMaster: view === 'master',
      characterName,
      askGemini,
    });
  const DiceOverlay =
    (view === 'sheet' || view === 'character' || view === 'master') &&
    el(DiceRoller, {
      key: 'dice',
      rollDice,
      recentRolls,
      characterName: view === 'master' ? 'Mestre' : characterName,
      view,
      isRollingModalOpen,
      setRollingModalOpen,
      tabletopMode: true,
      externalRoll,
      isBattlemapOpen,
    });

  const ClockOverlay =
    (view === 'sheet' || view === 'character' || view === 'master') &&
    (() => {
      const day = sessionState.day || 1;
      const time = sessionState.timeMinutes || 480;
      const h = Math.floor(time / 60)
        .toString()
        .padStart(2, '0');
      const m = (time % 60).toString().padStart(2, '0');
      const night = time < 360 || time >= 1080;
      return el(
        'div',
        {
          key: 'clock',
          className: `fixed bottom-8 left-8 z-[100] p-2 rounded-2xl backdrop-blur-md border-2 ${night ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200' : 'bg-sky-900/40 border-sky-400 text-sky-100'}`,
        },
        [
          el('span', { key: 'icon' }, night ? '🌙 ' : '☀️ '),
          el('span', { key: 'day' }, `Dia ${day} - ${h}:${m}`),
        ]
      );
    })();

  const AnnouncementOverlay =
    sessionState.announcement &&
    (sessionState.announcementTarget === 'all' ||
      sessionState.announcementTarget === characterName ||
      view === 'master') &&
    el(
      'div',
      {
        key: 'ann',
        className:
          'fixed top-0 left-0 right-0 z-[200] bg-indigo-800 text-white p-2 text-center',
      },
      sessionState.announcement
    );
  const HandoutOverlay =
    sessionState.handout &&
    showHandout &&
    (sessionState.handoutTarget === 'all' ||
      sessionState.handoutTarget === characterName ||
      view === 'master') &&
    el(
      'div',
      {
        key: 'hand',
        className:
          'fixed inset-0 z-[250] bg-black/90 flex items-center justify-center p-10',
      },
      [
        el('img', {
          src: sessionState.handout,
          className: 'max-h-full object-contain',
        }),
        el(
          'button',
          {
            onClick: () => setShowHandout(false),
            className: 'absolute top-4 right-4 text-white text-4xl',
          },
          '×'
        ),
      ]
    );
  const CutsceneOverlay =
    sessionState.cutscene?.url &&
    el(
      'div',
      {
        key: 'cut',
        className:
          'fixed inset-0 z-[2000] bg-black flex items-center justify-center',
      },
      [
        el('img', {
          src: sessionState.cutscene.url,
          className: 'w-full h-full object-contain animate-slow-zoom',
        }),
        view === 'master' &&
          el(
            'button',
            {
              onClick: () => updateSessionState({ cutscene: null }),
              className: 'absolute top-4 right-4 text-white text-4xl',
            },
            '×'
          ),
      ]
    );

  const MentorOverlay =
    isMentorOpen &&
    el(CreationMentor, {
      key: 'mentor',
      sessionState,
      characterSheetData: characterSheetData || creationDraft,
      onUpdateField: updateSheetField,
      askGemini,
      rollDice,
      recentRolls,
      onClose: () => setIsMentorOpen(false),
      canEdit:
        view === 'login' ||
        creatingCharacter ||
        characterSheetData?.allowEditing ||
        view === 'master',
    });

  const AudioSettingsOverlay =
    showAudioSettings &&
    el(AudioSettingsModal, {
      key: 'audio-settings',
      onClose: () => setShowAudioSettings(false),
    });

  const CommandPaletteOverlay = el(CommandPalette, {
    key: 'cmd-palette',
    isOpen: isCommandPaletteOpen,
    onClose: () => setIsCommandPaletteOpen(false),
    sessionState,
    updateSessionState,
    characterName: view === 'master' ? 'Mestre' : characterName,
    characterSheetData,
    onUpdateSheet,
    rollDice,
    isMaster: view === 'master',
    navigation: {
      openSpells: () => setIsSpellsModalOpen(true),
      openBattlemap: () => setIsBattlemapOpen(true),
      openWorldMap: () => setIsWorldMapOpen(true),
      openLibrary: () => setIsLibraryOpen(true),
      openCrafting: () => setIsCraftingOpen(true),
      openShop: () => setIsShopOpen(true),
      openDiceSettings: () => setRollingModalOpen(true),
      openMentor: () => setIsMentorOpen(true),
      openAudioSettings: () => setShowAudioSettings(true),
      openBargains: () => setIsBargainOpen(true),
      handleDescansoLongo: async () => {
        if (confirm('Deseja realizar um Descanso Longo?')) {
          const updatedSheet = JSON.parse(JSON.stringify(characterSheetData));
          updatedSheet.recursos['PV Perdido'] = 0;
          updatedSheet.recursos['PV Temporário'] = 0;
          if (updatedSheet.magias?.slots)
            Object.keys(updatedSheet.magias.slots).forEach(
              (circleKey) => (updatedSheet.magias.slots[circleKey].used = 0)
            );
          updatedSheet.recursos['PV Atual'] =
            parseInt(updatedSheet.recursos['PV Máximo']) || 0;
          await onUpdateSheet(updatedSheet);
          AudioManager.play('rest');
        }
      },
      openPinModal: () => {
        const pin = prompt('Novo PIN de 4 dígitos:', characterData?.pin || '');
        if (pin !== null && /^\d{4}$/.test(pin)) {
          saveCharacter(characterName, { ...characterData, pin });
          alert('PIN atualizado com sucesso!');
        }
      },
      claimMaster: async () => {
        const key = prompt('Chave Mestra Global:');
        if (!key) return;
        const snap = await db
          .collection('artifacts')
          .doc('global_directory')
          .collection('public')
          .doc('master_config')
          .get();
        const globalKey = snap.data()?.masterKey;
        if (!globalKey || key !== globalKey) return alert('Chave inválida.');
        if (user && !user.isAnonymous) {
          await db
            .collection('users')
            .doc(user.uid)
            .set({ isGlobalMaster: true }, { merge: true });
        }
        localStorage.setItem('global_master_auth', 'true');
        setUserProfile((prev) => ({ ...(prev || {}), isGlobalMaster: true }));
        setIsMasterAuthenticated(true);
        alert(
          '👑 Privilégios de Master Global ativados com sucesso neste navegador!'
        );
      },
    },
  });

  const SpellsModalOverlay =
    isSpellsModalOpen &&
    el(SystemSpellsModal, {
      key: 'sys-spells',
      isOpen: isSpellsModalOpen,
      onClose: () => setIsSpellsModalOpen(false),
    });

  const RestNotification = el(RestNotificationOverlay, {
    key: 'rest-notif',
    triggerRest: sessionState?.triggerRest,
  });

  const NavDockOverlay =
    view === 'character' &&
    !isBattlemapOpen &&
    el(ModernNavDock, {
      key: 'modern-nav-dock',
      isMaster: false,
      characterName: characterName,
      characterImageUrl: characterData?.imageUrl || '',
      characterClass: characterSheetData?.info?.Classe || '',
      onOpenSearch: () => setIsCommandPaletteOpen(true),
      onOpenSpells: () => setIsSpellsModalOpen(true),
      onOpenBattlemap: () => setIsBattlemapOpen(true),
      onOpenWorldMap: () => setIsWorldMapOpen(true),
      onOpenLibrary: () => setIsLibraryOpen(true),
      onOpenCrafting: () => setIsCraftingOpen(true),
      onOpenShop: () => setIsShopOpen(true),
      onOpenDiceSettings: () => setRollingModalOpen(true),
      onOpenMentor: () => setIsMentorOpen(true),
      onOpenAudioSettings: () => setShowAudioSettings(true),
      onOpenManual: () => setIsManualOpen(true),
      onOpenWarehouse: () => setIsWarehouseOpen(true),
      onBack: () => setView('sheet'),
      isShopEnabled: sessionState?.isShopEnabled || false,
    });

  const AllOverlays = el(
    React.Fragment,
    null,
    NavDockOverlay,
    ClockOverlay,
    AnnouncementOverlay,
    HandoutOverlay,
    LibraryOverlay,
    BargainOverlay,
    LetterOverlay,
    LootOverlay,
    CelestialOverlay,
    WeatherOverlay,
    BattlemapOverlay,
    WorldMapOverlay,
    CraftingOverlay,
    ShopOverlay,
    CutsceneOverlay,
    DiceOverlay,
    MentorOverlay,
    AudioSettingsOverlay,
    CommandPaletteOverlay,
    SpellsModalOverlay,
    ManualOverlay,
    WarehouseOverlay,
    RestNotification
  );

  return { AllOverlays, MentorOverlay, AudioSettingsOverlay };
}
