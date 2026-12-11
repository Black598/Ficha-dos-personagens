const SheetView = lazyNamed(() => import('./components/SheetView.js'), 'SheetView');
import { lazyNamed } from './lazyLoad.js';
import { TreeView } from './components/TreeView.js';
const MasterView = lazyNamed(() => import('./components/MasterView.js'), 'MasterView');
import { LoginView } from './components/LoginView.js';
import { RawDataEditor } from './components/RawDataEditor.js';
import { TalentTooltip } from './components/TalentTooltip.js';
import { AuthModal } from './components/AuthModal.js';
import { LandingView } from './components/LandingView.js';
import { HeroShowcase } from './components/HeroShowcase.js';
import { PatchNotesModal } from './components/PatchNotesModal.js';
import {
  onApproveClaim,
  onRejectClaim,
  onUnlinkCharacter,
  onClaimCharacter,
  onUnclaimCharacter,
} from './heroes.js';
import { AudioManager } from './AudioManager.js';

export function renderAppScreens(app) {
  const {
    routerTarget,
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
    onEnterRoom,
    userProfile,
    setUserProfile,
    setIsMasterAuthenticated,
    selectCharacter,
    auth,
    db,
    allCharacters,
    rollHistory,
    updateCharacterXP,
    updateCharacterConditions,
    updateCharacterHP,
    advanceTurn,
    turnState,
    geminiApiKey,
    setGeminiApiKey,
    askGemini,
    updateInitiative,
    souls,
    updateSouls,
    updateEditPermission,
    setCharacterSheetData,
    setCharacterName,
    saveCharacter,
    rollDice,
    triggerExternalRoll,
    deleteCharacter,
    sessionState,
    updateSessionState,
    deleteCampaign,
    setIsShopOpen,
    generateLoot,
    approveLoot,
    clearLoot,
    generateNPC,
    setIsLibraryOpen,
    setIsBattlemapOpen,
    setIsWorldMapOpen,
    setIsBargainOpen,
    chatMessages,
    sendChatMessage,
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
    updateSheetField,
    characterSheetData,
    setIsNewCharacter,
    shareNote,
    deleteNote,
    onUpdateSheet,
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
  } = app;

  // ─── SHOWCASE (tela inicial antes de tudo) ───────────────────────────────────
  if (routerTarget === 'showcase')
    return (
      <div key={'showcase-base'}>
        {[
          <HeroShowcase
            key={'hero-showcase'}
            user={user}
            onEnter={() => setView('landing')}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenPatchNotes={() => setIsPatchNotesOpen(true)}
          />,
          <AuthModal
            key={'auth-modal-showcase'}
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onSuccess={() => {
              setIsAuthModalOpen(false);
              setView('landing');
            }}
            auth={auth}
            db={db}
          />,
          <PatchNotesModal
            key={'patch-notes-modal-showcase'}
            isOpen={isPatchNotesOpen}
            onClose={() => setIsPatchNotesOpen(false)}
          />,
        ]}
      </div>
    );

  // ─── LANDING (painel de campanhas) ──────────────────────────────────────────
  if (routerTarget === 'landing')
    return (
      <div key={'lw-base'}>
        {[
          <LandingView
            key={'landing'}
            campaigns={campaigns}
            currentAppId={currentAppId}
            setCurrentAppId={setCurrentAppId}
            createNewCampaign={createNewCampaign}
            importCampaign={importCampaign}
            onEnterRoom={onEnterRoom}
            onSync={() => window.location.reload()}
            user={user}
            userProfile={userProfile}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenPatchNotes={() => setIsPatchNotesOpen(true)}
            onLogout={async () => {
              await auth.signOut();
              setUserProfile(null);
              setView('showcase');
            }}
            onClaimMaster={async () => {
              const key = prompt('Chave Mestra Global:');
              if (!key) return;
              const snap = await db
                .collection('artifacts')
                .doc('global_directory')
                .collection('public')
                .doc('master_config')
                .get();
              const globalKey = snap.data()?.masterKey;
              if (!globalKey || key !== globalKey)
                return alert('Chave inválida.');
              if (user && !user.isAnonymous) {
                await db
                  .collection('users')
                  .doc(user.uid)
                  .set({ isGlobalMaster: true }, { merge: true });
              }
              localStorage.setItem('global_master_auth', 'true');
              setUserProfile((prev) => ({
                ...(prev || {}),
                isGlobalMaster: true,
              }));
              setIsMasterAuthenticated(true);
              alert(
                '👑 Privilégios de Master Global ativados com sucesso neste navegador!'
              );
            }}
            onRequestAccess={async (campId) => {
              const camp = campaigns.find((c) => c.id === campId);
              alert(
                `Solicitação enviada ao mestre da campanha "${camp?.name || campId}".`
              );
            }}
            onSelectHeroDirectly={(campId, charName) => {
              setCurrentAppId(campId);
              selectCharacter(charName);
            }}
          />,
          <AuthModal
            key={'auth-modal-landing'}
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onSuccess={() => setIsAuthModalOpen(false)}
            auth={auth}
            db={db}
          />,
          <PatchNotesModal
            key={'patch-notes-modal-landing'}
            isOpen={isPatchNotesOpen}
            onClose={() => setIsPatchNotesOpen(false)}
          />,
        ]}
      </div>
    );
  if (routerTarget === 'master')
    return (
      <div key={'mw'}>
        <MasterView
          allCharacters={allCharacters}
          rollHistory={rollHistory}
          onBack={() => setView('login')}
          campaigns={campaigns}
          onDisconnectMaster={() => {
            localStorage.removeItem('master_auth_' + currentAppId);
            setIsMasterAuthenticated(false);
            setView('login');
            alert('Sessão de Mestre desconectada deste navegador com sucesso.');
          }}
          updateCharacterXP={updateCharacterXP}
          updateCharacterConditions={updateCharacterConditions}
          updateCharacterHP={updateCharacterHP}
          advanceTurn={advanceTurn}
          turnState={turnState}
          geminiApiKey={geminiApiKey}
          setGeminiApiKey={(k) => {
            setGeminiApiKey(k);
            localStorage.setItem('gemini_api_key', k);
          }}
          askGemini={askGemini}
          updateInitiative={updateInitiative}
          souls={souls}
          updateSouls={updateSouls}
          updateEditPermission={updateEditPermission}
          onViewSheet={(c) => {
            setCharacterSheetData(c.sheetData);
            setCharacterName(c.name);
            setView('sheet');
          }}
          saveCharacter={saveCharacter}
          rollDice={rollDice}
          triggerExternalRoll={triggerExternalRoll}
          deleteCharacter={deleteCharacter}
          sessionState={sessionState}
          updateSessionState={updateSessionState}
          currentAppId={currentAppId}
          deleteCampaign={deleteCampaign}
          onOpenShop={() => setIsShopOpen(true)}
          generateLoot={generateLoot}
          approveLoot={approveLoot}
          clearLoot={clearLoot}
          generateNPC={generateNPC}
          updateMasterPassword={(p) =>
            db
              .collection('artifacts')
              .doc(currentAppId)
              .collection('public')
              .doc('data')
              .collection('global')
              .doc('vault')
              .set({ password: p }, { merge: true })
          }
          setIsLibraryOpen={setIsLibraryOpen}
          setIsBattlemapOpen={setIsBattlemapOpen}
          setIsWorldMapOpen={setIsWorldMapOpen}
          setIsBargainOpen={setIsBargainOpen}
          allPlayers={allCharacters
            .filter((c) => c.name.toLowerCase() !== 'mestre')
            .map((c) => c.name)}
          chatMessages={chatMessages}
          sendChatMessage={sendChatMessage}
          clearRollHistory={async () => {
            if (confirm('Limpar?')) {
              const snap = await db
                .collection('artifacts')
                .doc(currentAppId)
                .collection('public')
                .doc('data')
                .collection('rolls')
                .get();
              const b = db.batch();
              snap.forEach((d) => b.delete(d.ref));
              await b.commit();
            }
          }}
          hasNewMessage={hasNewMessage}
          setHasNewMessage={setHasNewMessage}
          onOpenAudioSettings={() => setShowAudioSettings(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenManual={() => setIsManualOpen(true)}
          onOpenWarehouse={() => setIsWarehouseOpen(true)}
          onApproveClaim={(char) =>
            onApproveClaim(char, { db, currentAppId, campaigns })
          }
          onRejectClaim={(char) => onRejectClaim(char, { db, currentAppId })}
          onUnlinkCharacter={(char) =>
            onUnlinkCharacter(char, { db, currentAppId })
          }
        />
        {AllOverlays}
      </div>
    );
  if (routerTarget === 'sheet')
    return (
      <div key={'sw'} className={envClass}>
        <SheetView
          characterName={characterName}
          characterSheetData={characterSheetData}
          characterImageUrl={characterData?.imageUrl}
          onUpdateImage={(newUrl) =>
            saveCharacter(characterName, { ...characterData, imageUrl: newUrl })
          }
          onBack={() => {
            setIsNewCharacter(false);
            setView('login');
          }}
          groupNotes={sessionState.groupNotes || []}
          shareNote={shareNote}
          deleteNote={deleteNote}
          onOpenCrafting={() => setIsCraftingOpen(true)}
          onRequestDelete={async () => {
            if (confirm('Excluir?')) {
              await saveCharacter(characterName, {
                ...characterData,
                pendingDeletion: true,
              });
              setView('login');
            }
          }}
          onToggleTree={() => setView('character')}
          rollDice={rollDice}
          iconMap={iconMap}
          updateSheetField={updateSheetField}
          onUpdateSheet={onUpdateSheet}
          turnState={turnState}
          updateInitiative={updateInitiative}
          sessionState={sessionState}
          updateSessionState={updateSessionState}
          handleDescansoLongo={async () => {
            if (confirm('Descanso?')) {
              const nextSheetData = JSON.parse(
                JSON.stringify(characterSheetData)
              );
              nextSheetData.recursos['PV Perdido'] = 0;
              nextSheetData.recursos['PV Temporário'] = 0;
              if (nextSheetData.magias?.slots)
                Object.keys(nextSheetData.magias.slots).forEach(
                  (circleKey) =>
                    (nextSheetData.magias.slots[circleKey].used = 0)
                );
              nextSheetData.recursos['PV Atual'] =
                parseInt(nextSheetData.recursos['PV Máximo']) || 0;
              await onUpdateSheet(nextSheetData);
              AudioManager.play('rest');
            }
          }}
          isRollingModalOpen={isRollingModalOpen}
          setRollingModalOpen={setRollingModalOpen}
          setEditableSheetData={setEditableSheetData}
          triggerExternalRoll={triggerExternalRoll}
          recentRolls={recentRolls}
          isNewCharacter={isNewCharacter}
          setIsLibraryOpen={setIsLibraryOpen}
          setIsBattlemapOpen={setIsBattlemapOpen}
          setIsWorldMapOpen={setIsWorldMapOpen}
          setIsBargainOpen={setIsBargainOpen}
          onOpenShop={() => setIsShopOpen(true)}
          sendChatMessage={sendChatMessage}
          chatMessages={chatMessages.filter(
            (msg) =>
              msg.sender === characterName ||
              (msg.sender === 'Mestre' &&
                (msg.recipient === characterName || !msg.recipient))
          )}
          onUpdatePIN={(pin) =>
            saveCharacter(characterName, { ...characterData, pin })
          }
          onOpenMentor={() => setIsMentorOpen(true)}
          onOpenAudioSettings={() => setShowAudioSettings(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenManual={() => setIsManualOpen(true)}
        />
        {editableSheetData && (
          <RawDataEditor
            key={'editor'}
            data={editableSheetData}
            onSave={onUpdateSheet}
            onClose={() => setEditableSheetData(null)}
          />
        )}
        {AllOverlays}
      </div>
    );
  if (routerTarget === 'character')
    return (
      <div key={'cw'} className={envClass}>
        <TreeView
          TALENT_TREES={TALENT_TREES}
          characterData={characterData}
          characterName={characterName}
          characterSheetData={characterSheetData}
          onBack={() => setView('login')}
          onToggleSheet={() => setView('sheet')}
          iconMap={iconMap}
          upgradeTalent={upgradeTalent}
          saveCharacter={saveCharacter}
          showTooltip={(e, n, l) =>
            e
              ? setTooltip({
                  show: true,
                  content: { talentName: n, ...l },
                  x: e.clientX,
                  y: e.clientY,
                  above: window.innerHeight - e.clientY < 250,
                })
              : setTooltip({ show: false })
          }
        />
        <TalentTooltip key={'tt'} tooltip={tooltip} />
        {AllOverlays}
      </div>
    );

  return (
    <div key={'lw-wrap'}>
      <LoginView
        allCharacters={allCharacters}
        onSelectCharacter={selectCharacter}
        onCreateCharacter={createNewCharacter}
        creatingCharacter={creatingCharacter}
        isCreating={isCreating}
        TALENT_TREES={TALENT_TREES}
        iconMap={iconMap}
        campaigns={campaigns}
        currentAppId={currentAppId}
        setCurrentAppId={setCurrentAppId}
        createNewCampaign={createNewCampaign}
        importCampaign={importCampaign}
        onBackToLanding={() => setView('landing')}
        onOpenMentor={() => setIsMentorOpen(true)}
        user={user}
        userProfile={userProfile}
        onClaimCharacter={(char) =>
          onClaimCharacter(char, { user, setIsAuthModalOpen, db, currentAppId })
        }
        onUnclaimCharacter={(char) =>
          onUnclaimCharacter(char, { user, userProfile, db, currentAppId })
        }
      />
      {MentorOverlay}
      {AudioSettingsOverlay}
      <AuthModal
        key={'auth-modal-login'}
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => setIsAuthModalOpen(false)}
        auth={auth}
        db={db}
      />
    </div>
  );
}
