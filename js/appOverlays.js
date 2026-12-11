import React from 'react';
import { lazyNamed } from './lazyLoad.js';
const DiceRoller = lazyNamed(() => import('./components/DiceRoller.js'), 'DiceRoller');
import { CreationMentor } from './components/CreationMentor.js';
const LibraryView = lazyNamed(() => import('./components/LibraryView.js'), 'LibraryView');
const BattlemapView = lazyNamed(() => import('./components/BattlemapView.js'), 'BattlemapView');
import { BARGAIN_EFFECTS } from './data/bargainEffects.js';
import { DevilsBargain } from './components/DevilsBargain.js';
import { LootChest } from './components/LootChest.js';
const WorldMapView = lazyNamed(() => import('./components/WorldMapView.js'), 'WorldMapView');
const CraftingView = lazyNamed(() => import('./components/CraftingView.js'), 'CraftingView');
import { TradingSystem } from './components/TradingSystem.js';
import { AudioSettingsModal } from './components/AudioSettingsModal.js';
const CommandPalette = lazyNamed(() => import('./components/CommandPalette.js'), 'CommandPalette');
import { ModernNavDock } from './components/ModernNavDock.js';
import { SystemSpellsModal } from './components/SystemSpellsModal.js';
import { RestNotificationOverlay } from './components/RestNotificationOverlay.js';
import { CampaignManual } from './components/CampaignManual.js';
const ItemWarehouse = lazyNamed(() => import('./components/ItemWarehouse.js'), 'ItemWarehouse');
import { AudioManager } from './AudioManager.js';

export function createAppOverlays({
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
  const LibraryOverlay = isLibraryOpen && (
    <LibraryView
      key={'lib'}
      mode={view === 'master' ? 'master' : 'player'}
      libraryData={sessionState.library || {}}
      updateSessionState={updateSessionState}
      onBack={() => setIsLibraryOpen(false)}
    />
  );
  const BattlemapOverlay = isBattlemapOpen && (
    <BattlemapView
      key={'map'}
      mode={view === 'master' ? 'master' : 'player'}
      battlemapData={sessionState.battlemap || {}}
      sessionState={sessionState}
      monsters={sessionState.monsters || []}
      libraryData={sessionState.library || {}}
      allCharacters={allCharacters}
      characterName={characterName}
      turnState={turnState}
      advanceTurn={advanceTurn}
      updateSessionState={updateSessionState}
      onBack={() => setIsBattlemapOpen(false)}
      updateCharacterHP={updateCharacterHP}
    />
  );
  const BargainOverlay = isBargainOpen && (
    <DevilsBargain
      key={'barg'}
      mode={view === 'master' ? 'master' : 'player'}
      bargainData={
        sessionState.devilsBargain || {
          categories: BARGAIN_EFFECTS,
          activeBargains: [],
        }
      }
      updateSessionState={updateSessionState}
      onBack={() => setIsBargainOpen(false)}
      allPlayers={allCharacters
        .filter((c) => c.name.toLowerCase() !== 'mestre')
        .map((c) => c.name)}
      characterName={characterName}
    />
  );
  const LetterOverlay = showLetter && (
    <div
      key={'let'}
      onClick={() => setShowLetter(false)}
      className={
        'fixed top-24 right-8 z-[500] cursor-pointer animate-bounce-in'
      }
    >
      <div
        className={
          'bg-[#fdf6e3] p-5 rounded-2xl shadow-2xl border-4 border-[#d35400]'
        }
      >
        {'✉️ Nova Carta'}
      </div>
    </div>
  );
  const LootOverlay = sessionState.activeLoot?.approved &&
    (sessionState.activeLoot.target === 'all' ||
      sessionState.activeLoot.target === characterName) && (
      <LootChest
        key={'loot'}
        loot={sessionState.activeLoot}
        characterName={characterName}
        onClaimItem={claimLootItem}
        onClaimGold={claimLootGold}
        onClose={clearLoot}
      />
    );
  const WorldMapOverlay = isWorldMapOpen && (
    <WorldMapView
      key={'wmap'}
      mode={view === 'master' ? 'master' : 'player'}
      worldMapData={sessionState.worldMap || {}}
      updateSessionState={updateSessionState}
      onBack={() => setIsWorldMapOpen(false)}
      battlemaps={sessionState.battlemap?.maps || []}
      onOpenBattlemap={(mid) => {
        updateSessionState({
          battlemap: { ...sessionState.battlemap, activeMapId: mid },
        });
        setIsWorldMapOpen(false);
        setIsBattlemapOpen(true);
      }}
    />
  );
  const CraftingOverlay = isCraftingOpen && (
    <CraftingView
      key={'craft'}
      sheetData={characterSheetData}
      sessionState={sessionState}
      updateSessionState={updateSessionState}
      campaignId={currentAppId}
      onUpdateSheet={(d) =>
        Object.keys(d).forEach((k) => updateSheetField(k, null, d[k]))
      }
      onBack={() => setIsCraftingOpen(false)}
      askGemini={askGemini}
      isMaster={view === 'master'}
    />
  );
  const ManualOverlay = isManualOpen && (
    <CampaignManual
      key={'camp-manual-ov'}
      campaignId={currentAppId}
      isMaster={view === 'master'}
      onBack={() => setIsManualOpen(false)}
    />
  );
  const WarehouseOverlay = isWarehouseOpen && (
    <ItemWarehouse
      key={'camp-warehouse-ov'}
      campaignId={currentAppId}
      allCharacters={allCharacters}
      onBack={() => setIsWarehouseOpen(false)}
      saveCharacter={saveCharacter}
    />
  );
  const ShopOverlay = isShopOpen &&
    (view === 'master' || sessionState.isShopEnabled) && (
      <TradingSystem
        key={'shop'}
        sheetData={characterSheetData}
        sessionState={sessionState}
        updateSessionState={updateSessionState}
        onUpdateSheet={(d) =>
          Object.keys(d).forEach((k) => updateSheetField(k, null, d[k]))
        }
        onBack={() => setIsShopOpen(false)}
        isMaster={view === 'master'}
        characterName={characterName}
        askGemini={askGemini}
      />
    );
  const DiceOverlay = (view === 'sheet' ||
    view === 'character' ||
    view === 'master') && (
    <DiceRoller
      key={'dice'}
      rollDice={rollDice}
      recentRolls={recentRolls}
      characterName={view === 'master' ? 'Mestre' : characterName}
      view={view}
      isRollingModalOpen={isRollingModalOpen}
      setRollingModalOpen={setRollingModalOpen}
      tabletopMode={true}
      externalRoll={externalRoll}
      isBattlemapOpen={isBattlemapOpen}
    />
  );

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
      return (
        <div
          key={'clock'}
          className={`fixed bottom-8 left-8 z-[100] p-2 rounded-2xl backdrop-blur-md border-2 ${night ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200' : 'bg-sky-900/40 border-sky-400 text-sky-100'}`}
        >
          {[
            <span key={'icon'}>{night ? '🌙 ' : '☀️ '}</span>,
            <span key={'day'}>{`Dia ${day} - ${h}:${m}`}</span>,
          ]}
        </div>
      );
    })();

  const AnnouncementOverlay = sessionState.announcement &&
    (sessionState.announcementTarget === 'all' ||
      sessionState.announcementTarget === characterName ||
      view === 'master') && (
      <div
        key={'ann'}
        className={
          'fixed top-0 left-0 right-0 z-[200] bg-indigo-800 text-white p-2 text-center'
        }
      >
        {sessionState.announcement}
      </div>
    );
  const HandoutOverlay = sessionState.handout &&
    showHandout &&
    (sessionState.handoutTarget === 'all' ||
      sessionState.handoutTarget === characterName ||
      view === 'master') && (
      <div
        key={'hand'}
        className={
          'fixed inset-0 z-[250] bg-black/90 flex items-center justify-center p-10'
        }
      >
        {[
          <img decoding="async"
            src={sessionState.handout}
            className={'max-h-full object-contain'}
          />,
          <button
            onClick={() => setShowHandout(false)}
            className={'absolute top-4 right-4 text-white text-4xl'}
          >
            {'×'}
          </button>,
        ]}
      </div>
    );
  const CutsceneOverlay = sessionState.cutscene?.url && (
    <div
      key={'cut'}
      className={
        'fixed inset-0 z-[2000] bg-black flex items-center justify-center'
      }
    >
      {[
        <img decoding="async"
          src={sessionState.cutscene.url}
          className={'w-full h-full object-contain animate-slow-zoom'}
        />,
        view === 'master' && (
          <button
            onClick={() => updateSessionState({ cutscene: null })}
            className={'absolute top-4 right-4 text-white text-4xl'}
          >
            {'×'}
          </button>
        ),
      ]}
    </div>
  );

  const MentorOverlay = isMentorOpen && (
    <CreationMentor
      key={'mentor'}
      sessionState={sessionState}
      characterSheetData={characterSheetData || creationDraft}
      onUpdateField={updateSheetField}
      askGemini={askGemini}
      rollDice={rollDice}
      recentRolls={recentRolls}
      onClose={() => setIsMentorOpen(false)}
      canEdit={
        view === 'login' ||
        creatingCharacter ||
        characterSheetData?.allowEditing ||
        view === 'master'
      }
    />
  );

  const AudioSettingsOverlay = showAudioSettings && (
    <AudioSettingsModal
      key={'audio-settings'}
      onClose={() => setShowAudioSettings(false)}
    />
  );

  const CommandPaletteOverlay = isCommandPaletteOpen && (
    <CommandPalette
      key={'cmd-palette'}
      isOpen={isCommandPaletteOpen}
      onClose={() => setIsCommandPaletteOpen(false)}
      sessionState={sessionState}
      updateSessionState={updateSessionState}
      characterName={view === 'master' ? 'Mestre' : characterName}
      characterSheetData={characterSheetData}
      onUpdateSheet={onUpdateSheet}
      rollDice={rollDice}
      isMaster={view === 'master'}
      navigation={{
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
          const pin = prompt(
            'Novo PIN de 4 dígitos:',
            characterData?.pin || ''
          );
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
      }}
    />
  );

  const SpellsModalOverlay = isSpellsModalOpen && (
    <SystemSpellsModal
      key={'sys-spells'}
      isOpen={isSpellsModalOpen}
      onClose={() => setIsSpellsModalOpen(false)}
    />
  );

  const RestNotification = (
    <RestNotificationOverlay
      key={'rest-notif'}
      triggerRest={sessionState?.triggerRest}
    />
  );

  const NavDockOverlay = view === 'character' && !isBattlemapOpen && (
    <ModernNavDock
      key={'modern-nav-dock'}
      isMaster={false}
      characterName={characterName}
      characterImageUrl={characterData?.imageUrl || ''}
      characterClass={characterSheetData?.info?.Classe || ''}
      onOpenSearch={() => setIsCommandPaletteOpen(true)}
      onOpenSpells={() => setIsSpellsModalOpen(true)}
      onOpenBattlemap={() => setIsBattlemapOpen(true)}
      onOpenWorldMap={() => setIsWorldMapOpen(true)}
      onOpenLibrary={() => setIsLibraryOpen(true)}
      onOpenCrafting={() => setIsCraftingOpen(true)}
      onOpenShop={() => setIsShopOpen(true)}
      onOpenDiceSettings={() => setRollingModalOpen(true)}
      onOpenMentor={() => setIsMentorOpen(true)}
      onOpenAudioSettings={() => setShowAudioSettings(true)}
      onOpenManual={() => setIsManualOpen(true)}
      onOpenWarehouse={() => setIsWarehouseOpen(true)}
      onBack={() => setView('sheet')}
      isShopEnabled={sessionState?.isShopEnabled || false}
    />
  );

  const AllOverlays = (
    <React.Fragment>
      {NavDockOverlay}
      {ClockOverlay}
      {AnnouncementOverlay}
      {HandoutOverlay}
      {LibraryOverlay}
      {BargainOverlay}
      {LetterOverlay}
      {LootOverlay}
      {CelestialOverlay}
      {WeatherOverlay}
      {BattlemapOverlay}
      {WorldMapOverlay}
      {CraftingOverlay}
      {ShopOverlay}
      {CutsceneOverlay}
      {DiceOverlay}
      {MentorOverlay}
      {AudioSettingsOverlay}
      {CommandPaletteOverlay}
      {SpellsModalOverlay}
      {ManualOverlay}
      {WarehouseOverlay}
      {RestNotification}
    </React.Fragment>
  );

  return { AllOverlays, MentorOverlay, AudioSettingsOverlay };
}
