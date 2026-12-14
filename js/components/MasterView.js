import { setRoomPasswordOnServer } from '../roomPasswordServer.js';
import { VaultImportButton } from './CharacterVault.js';
import { uploadMediaFile } from '../mediaUpload.js';
﻿import firebase from '../firebaseModular.js';
import { lazyNamed } from '../lazyLoad.js';
import React from 'react';
import { safeParseJSON, parseImageUrl } from '../utils.js';
const SoulGrimoire = lazyNamed(() => import('./SoulGrimoire.js'), 'SoulGrimoire');
import { OracleMural } from './OracleMural.js';
import { MasterControls } from './MasterControls.js';
import { MonsterManager } from './MonsterManager.js';
import { ConditionModal } from './ConditionModal.js';
import {
  MasterTutorialPopup,
  MASTER_TUTORIAL_VERSION,
} from './MasterTutorialPopup.js';
import { MasterVault } from './MasterVault.js';
import { LootManager } from './LootManager.js';
import { ModernNavDock } from './ModernNavDock.js';
import { MasterMessagePopup } from "./MasterMessagePopup.js";
import { ImageUrlDialog } from './ImageUrlDialog.js';
import { AudioManager } from '../AudioManager.js';

const { useState } = React;

const ALL_BLOCKS = [
  { id: 'pending-claims-section', label: '🔗 Solicitações de Vínculo' },
  { id: 'oracle-mural', label: '📢 Mural e Handouts' },
  { id: 'monster-manager', label: '👹 Gerenciador de Monstros' },
  { id: 'loot-manager', label: '💰 Distribuidor de Tesouros' },
  { id: 'pending-deletions-section', label: '🗑️ Solicitações de Exclusão' },
  { id: 'players-section', label: '🏰 Heróis no Reino (Fichas)' },
  { id: 'master-controls', label: '⚙️ Painel de Controle de Sessão' },
  { id: 'initiative-section', label: '⚔️ Lista de Iniciativa' },
  { id: 'history-section', label: '🎲 Histórico de Rolagens' },
  { id: 'master-grimoire', label: '💀 Contador de Almas' },
];

const DEFAULT_LAYOUT = {
  left: [
    'pending-claims-section',
    'oracle-mural',
    'monster-manager',
    'loot-manager',
    'pending-deletions-section',
    'players-section',
  ],
  right: ['master-controls', 'initiative-section', 'history-section'],
  bottom: ['master-grimoire'],
  visible: {
    'pending-claims-section': true,
    'oracle-mural': true,
    'monster-manager': true,
    'loot-manager': true,
    'pending-deletions-section': true,
    'players-section': true,
    'master-controls': true,
    'initiative-section': true,
    'history-section': true,
    'master-grimoire': true,
  },
};

// Atualiza uma entrada do índice público de campanhas em transação,
// preservando os campos das outras entradas (e os desta, salvo o patch).
async function updateCampaignListEntry(campaignId, patch, fallbackEntry) {
  const ref = firebase
    .firestore()
    .collection('artifacts')
    .doc('global_directory')
    .collection('public')
    .doc('campaign_list');
  await firebase.firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const list = snap.exists ? snap.data().list || [] : [];
    let found = false;
    const updated = list.map((entry) => {
      if (entry.id !== campaignId) return entry;
      found = true;
      const p = typeof patch === 'function' ? patch(entry) : patch;
      return { ...entry, ...p };
    });
    if (!found && fallbackEntry) {
      const p = typeof patch === 'function' ? patch(fallbackEntry) : patch;
      updated.push({ ...fallbackEntry, ...p });
    }
    tx.set(ref, { list: updated }, { merge: true });
  });
}

function MasterViewBase({
  allCharacters,
  rollHistory,
  onBack,
  onViewSheet,
  updateCharacterXP,
  updateCharacterConditions,
  updateCharacterHP,
  advanceTurn,
  turnState,
  geminiApiKey,
  setGeminiApiKey,
  askGemini,
  saveCharacter,
  sessionState,
  updateSessionState,
  updateSouls,
  updateEditPermission,
  deleteCharacter,
  updateInitiative,
  souls,
  rollDice,
  triggerExternalRoll,
  setIsLibraryOpen,
  setIsBattlemapOpen,
  setIsWorldMapOpen,
  setIsBargainOpen,
  allPlayers,
  chatMessages,
  sendChatMessage,
  hasNewMessage,
  setHasNewMessage,
  clearRollHistory,
  generateLoot,
  approveLoot,
  clearLoot,
  generateNPC,
  updateMasterPassword,
  db,
  user,
  currentAppId,
  deleteCampaign,
  onOpenShop,
  campaigns = [],
  onDisconnectMaster,
  onOpenAudioSettings,
  onOpenCommandPalette,
  onOpenManual,
  onOpenWarehouse,
  onApproveClaim,
  onRejectClaim,
  onUnlinkCharacter,
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState("campanha");
  React.useEffect(() => { document.querySelectorAll("[data-settings-tab]").forEach((el) => { el.style.display = settingsTab === "todas" || el.getAttribute("data-settings-tab") === settingsTab ? "" : "none"; }); }, [settingsTab]);
  const [showTutorial, setShowTutorial] = useState(
    () =>
      localStorage.getItem('has_seen_master_tutorial') !==
      MASTER_TUTORIAL_VERSION
  );
  const [showVault, setShowVault] = useState(false);
  const [oracleOpen, setOracleOpen] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [selectedChatPlayer, setSelectedChatPlayer] = useState(
    allPlayers[0] || 'all'
  );
  const [chatInput, setChatInput] = useState('');
  const [oracleInput, setOracleInput] = useState('');
  const [oracleMessages, setOracleMessages] = useState([]);
  const [oracleLoading, setOracleLoading] = useState(false);
  const [secretMode, setSecretMode] = useState(false);
  const [localModifier, setLocalModifier] = useState(0);
  const [localRollMode] = useState('normal');
  const [localQuantity, setLocalQuantity] = useState(1);
  const [showCondModalFor, setShowCondModalFor] = useState(null);
  const [selectedChars, setSelectedChars] = useState([]);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [guiEditMode, setGuiEditMode] = useState(false);
  const [characterImageDialog, setCharacterImageDialog] = useState(null);

  const handleDragStartBlock = (e, blockId) => {
    e.dataTransfer.setData('text/plain', blockId);
  };

  const handleDropBlock = (e, targetCol, targetIndex) => {
    e.preventDefault();
    const blockId = e.dataTransfer.getData('text/plain');
    if (!blockId) return;

    const layout = sessionState.masterLayout || DEFAULT_LAYOUT;
    let left = [...(layout.left || DEFAULT_LAYOUT.left)].filter(
      (id) => id !== blockId
    );
    let right = [...(layout.right || DEFAULT_LAYOUT.right)].filter(
      (id) => id !== blockId
    );
    let bottom = [...(layout.bottom || DEFAULT_LAYOUT.bottom)].filter(
      (id) => id !== blockId
    );

    if (targetCol === 'left') {
      if (targetIndex !== undefined) {
        left.splice(targetIndex, 0, blockId);
      } else {
        left.push(blockId);
      }
    } else if (targetCol === 'right') {
      if (targetIndex !== undefined) {
        right.splice(targetIndex, 0, blockId);
      } else {
        right.push(blockId);
      }
    } else if (targetCol === 'bottom') {
      if (targetIndex !== undefined) {
        bottom.splice(targetIndex, 0, blockId);
      } else {
        bottom.push(blockId);
      }
    }

    updateSessionState({
      masterLayout: {
        ...layout,
        left,
        right,
        bottom,
      },
    });
  };

  const renderBlock = (blockId) => {
    const layout = sessionState.masterLayout || DEFAULT_LAYOUT;
    if (layout.visible && layout.visible[blockId] === false) return null;

    switch (blockId) {
      case 'oracle-mural':
        return (
          <OracleMural
            key={'oracle-mural'}
            sessionState={sessionState}
            updateSessionState={updateSessionState}
            allPlayers={allPlayers}
          />
        );
      case 'monster-manager':
        return (
          <MonsterManager
            key={'monster-manager'}
            sessionState={sessionState}
            updateSessionState={updateSessionState}
            geminiApiKey={geminiApiKey}
            updateInitiative={updateInitiative}
            turnState={turnState}
          />
        );
      case 'loot-manager':
        return (
          <LootManager
            key={'loot-manager'}
            sessionState={sessionState}
            generateLoot={generateLoot}
            approveLoot={approveLoot}
            clearLoot={clearLoot}
            askGemini={askGemini}
            allPlayers={allPlayers}
            updateSessionState={updateSessionState}
          />
        );
      case 'pending-claims-section': {
        const pendingClaims = allCharacters.filter((c) => c.claimRequest);
        if (pendingClaims.length === 0) return null;
        return (
          <div key={'pending-claims-section'} className={'space-y-6'}>
            {[
              <div
                key={'claims-header'}
                className={
                  'flex justify-between items-end border-b border-indigo-900/50 pb-4'
                }
              >
                {[
                  <h2
                    key={'title'}
                    className={
                      'text-xs font-black uppercase tracking-[0.4em] text-indigo-400 flex items-center gap-2'
                    }
                  >
                    {[
                      <span key="k275-23">{'🔗'}</span>,
                      'Solicitações de Vínculo de Heróis',
                      <span key="k277-23"
                        className={
                          'px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] border border-indigo-500/40'
                        }
                      >
                        {pendingClaims.length}
                      </span>,
                    ]}
                  </h2>,
                ]}
              </div>,
              <div
                key={'claims-grid'}
                className={'grid grid-cols-1 md:grid-cols-2 gap-6'}
              >
                {pendingClaims.map((char) => (
                  <div
                    key={char.name}
                    className={
                      'bg-indigo-950/20 border border-indigo-500/30 p-6 rounded-[2.5rem] shadow-xl flex items-center justify-between'
                    }
                  >
                    {[
                      <div
                        key={'char-box'}
                        className={'flex items-center gap-4 min-w-0'}
                      >
                        {[
                          <div
                            key={'avatar-box'}
                            className={
                              'w-12 h-12 rounded-xl bg-slate-950 border border-indigo-500/40 flex items-center justify-center overflow-hidden shrink-0 shadow-lg'
                            }
                          >
                            {[
                              char.imageUrl ? (
                                <img loading="lazy" decoding="async"
                                  key={'img'}
                                  src={parseImageUrl(char.imageUrl)}
                                  className={'w-full h-full object-cover'}
                                />
                              ) : (
                                <span key={'icon'} className={'text-xl'}>
                                  {'👤'}
                                </span>
                              ),
                            ]}
                          </div>,
                          <div key={'info-box'} className={'min-w-0'}>
                            {[
                              <h3
                                key={'name'}
                                className={
                                  'text-lg font-black uppercase text-white tracking-tighter truncate'
                                }
                              >
                                {char.name}
                              </h3>,
                              <p
                                key={'status'}
                                className={
                                  'text-[11px] text-indigo-300 font-bold truncate'
                                }
                              >
                                {[
                                  'Quer vincular a: ',
                                  <span key="k343-35" className={'text-amber-400 font-black'}>
                                    {char.claimRequest?.name ||
                                      char.claimRequest?.email}
                                  </span>,
                                ]}
                              </p>,
                              char.claimRequest?.email && (
                                <p
                                  key={'email'}
                                  className={
                                    'text-[9px] text-slate-500 font-mono truncate'
                                  }
                                >
                                  {char.claimRequest.email}
                                </p>
                              ),
                            ]}
                          </div>,
                        ]}
                      </div>,
                      <div
                        key={'actions-box'}
                        className={'flex gap-2 shrink-0 ml-3'}
                      >
                        {[
                          <button
                            key={'btn-approve'}
                            onClick={() =>
                              onApproveClaim && onApproveClaim(char)
                            }
                            className={
                              'px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-600/30 font-black uppercase text-xs flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95'
                            }
                            title={'Aprovar Vínculo'}
                          >
                            {['✓', 'Aprovar']}
                          </button>,
                          <button
                            key={'btn-reject'}
                            onClick={() => onRejectClaim && onRejectClaim(char)}
                            className={
                              'px-3 py-2 bg-slate-800 hover:bg-red-900/60 text-slate-300 hover:text-red-300 rounded-xl border border-slate-700 hover:border-red-500/40 font-black uppercase text-xs transition-all'
                            }
                            title={'Recusar Vínculo'}
                          >
                            {'Recusar'}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>
                ))}
              </div>,
            ]}
          </div>
        );
      }
      case 'pending-deletions-section': {
        const pendingDeletions = allCharacters.filter(
          (c) => c.pendingDeletion === true
        );
        if (pendingDeletions.length === 0) return null;
        return (
          <div key={'pending-deletions-section'} className={'space-y-6'}>
            {[
              <div
                key={'pending-header'}
                className={
                  'flex justify-between items-end border-b border-red-900/50 pb-4'
                }
              >
                {[
                  <h2
                    key={'title'}
                    className={
                      'text-xs font-black uppercase tracking-[0.4em] text-red-500'
                    }
                  >
                    {'🗑️ Solicitações de Exclusão'}
                  </h2>,
                ]}
              </div>,
              <div
                key={'pending-grid'}
                className={'grid grid-cols-1 md:grid-cols-2 gap-6'}
              >
                {pendingDeletions.map((char) => (
                  <div
                    key={char.name}
                    className={
                      'bg-red-950/20 border border-red-900/50 p-6 rounded-[2.5rem] shadow-xl flex items-center justify-between'
                    }
                  >
                    {[
                      <div
                        key={'char-box'}
                        className={'flex items-center gap-4'}
                      >
                        {[
                          <div
                            key={'avatar-box'}
                            className={
                              'w-12 h-12 rounded-xl bg-slate-950 border border-red-900 flex items-center justify-center overflow-hidden shrink-0 shadow-lg opacity-50'
                            }
                          >
                            {[
                              char.imageUrl ? (
                                <img loading="lazy" decoding="async"
                                  key={'img'}
                                  src={parseImageUrl(char.imageUrl)}
                                  className={
                                    'w-full h-full object-cover grayscale'
                                  }
                                />
                              ) : (
                                <span
                                  key={'icon'}
                                  className={'text-xl grayscale'}
                                >
                                  {'👤'}
                                </span>
                              ),
                            ]}
                          </div>,
                          <div key={'info-box'}>
                            {[
                              <h3
                                key={'name'}
                                className={
                                  'text-lg font-black uppercase text-red-400 tracking-tighter'
                                }
                              >
                                {char.name}
                              </h3>,
                              <p
                                key={'status'}
                                className={
                                  'text-[10px] text-red-500/70 font-bold uppercase tracking-widest'
                                }
                              >
                                {'Solicitou Exclusão'}
                              </p>,
                            ]}
                          </div>,
                        ]}
                      </div>,
                      <div key={'actions-box'} className={'flex gap-2'}>
                        {[
                          <button
                            key={'btn-restore'}
                            onClick={() =>
                              saveCharacter(char.name, {
                                ...char,
                                pendingDeletion: false,
                              })
                            }
                            className={
                              'p-2 bg-emerald-900/20 hover:bg-emerald-600 text-emerald-500 hover:text-white rounded-xl border border-emerald-900/50 transition-all text-sm'
                            }
                            title={'Restaurar Ficha'}
                          >
                            {'↩️'}
                          </button>,
                          <button
                            key={'btn-confirm'}
                            onClick={() => deleteCharacter(char.name)}
                            className={
                              'p-2 bg-red-900/20 hover:bg-red-600 text-red-500 hover:text-white rounded-xl border border-red-900/50 transition-all text-sm'
                            }
                            title={'Confirmar Exclusão'}
                          >
                            {'☠️'}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>
                ))}
              </div>,
            ]}
          </div>
        );
      }
      case 'players-section':
        return (
          <div key={'players-section'} className={'space-y-6'}>
            {[
              <div
                key={'players-header'}
                className={
                  'flex justify-between items-end border-b border-slate-800 pb-4'
                }
              >
                {[
                  <h2
                    key={'players-title'}
                    className={
                      'text-xs font-black uppercase tracking-[0.4em] text-slate-500'
                    }
                  >
                    {'🏰 Heróis no Reino'}
                  </h2>,
                  <div key={'players-actions'} className={'flex gap-2'}>
                    {[
                      <button
                        key={'btn-short-rest'}
                        onClick={() => {
                          const amount = parseInt(
                            prompt(
                              'Quantos PV cada jogador vai recuperar no Descanso Curto?'
                            )
                          );
                          if (!isNaN(amount) && amount > 0) {
                            allCharacters
                              .filter((c) => c.name.toLowerCase() !== 'mestre')
                              .forEach((c) => {
                                updateCharacterHP(c.name, amount);
                              });
                            updateSessionState({
                              triggerRest: {
                                type: 'short',
                                timestamp: Date.now(),
                              },
                            });
                            AudioManager.play('rest');
                          }
                        }}
                        className={
                          'bg-slate-900 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-emerald-900 hover:bg-emerald-600 transition-all text-emerald-500 hover:text-white'
                        }
                      >
                        {'Descanso Curto'}
                      </button>,
                      <button
                        key={'btn-long-rest'}
                        onClick={() => {
                          if (
                            confirm(
                              'Curar todos os PVs e remover todas as condições de todos os jogadores?'
                            )
                          ) {
                            allCharacters
                              .filter((c) => c.name.toLowerCase() !== 'mestre')
                              .forEach((c) => {
                                updateCharacterHP(c.name, 9999);
                                updateCharacterConditions(c.name, []);
                              });
                            updateSessionState({
                              triggerRest: {
                                type: 'long',
                                timestamp: Date.now(),
                              },
                            });
                            AudioManager.play('rest');
                          }
                        }}
                        className={
                          'bg-slate-900 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-emerald-900 hover:bg-emerald-600 transition-all text-emerald-500 hover:text-white'
                        }
                      >
                        {'Descanso Longo'}
                      </button>,
                      <button
                        key={'btn-clear-turns'}
                        onClick={() => advanceTurn(null)}
                        className={
                          'bg-slate-900 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-amber-900 hover:bg-amber-600 transition-all text-amber-500 hover:text-slate-900 ml-4'
                        }
                      >
                        {'Limpar Turnos'}
                      </button>,
                    ]}
                  </div>,
                ]}
              </div>,
              <div
                key={'players-grid'}
                className={'grid grid-cols-1 md:grid-cols-2 gap-6'}
              >
                {allCharacters
                  .filter(
                    (c) =>
                      c.name.toLowerCase() !== 'mestre' && !c.pendingDeletion
                  )
                  .map((char) => {
                    const maxPV =
                      parseInt(char.sheetData?.recursos?.['PV Máximo']) || 10;
                    const perdido =
                      parseInt(char.sheetData?.recursos?.['PV Perdido']) || 0;
                    const temp =
                      parseInt(char.sheetData?.recursos?.['PV Temporário']) ||
                      0;
                    const atualPV = maxPV - perdido + temp;
                    const percentPV = Math.min(
                      ((maxPV - perdido) / maxPV) * 100,
                      100
                    );
                    return (
                      <div
                        key={char.name}
                        className={
                          'bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] shadow-xl hover:border-purple-500/30 transition-all group relative'
                        }
                      >
                        {[
                          <div
                            key={'char-header-container'}
                            className={'space-y-4 mb-6'}
                          >
                            {[
                              <div
                                key={'char-info-row'}
                                className={'flex items-center gap-4'}
                              >
                                {[
                                  <div
                                    key={'avatar-container'}
                                    onClick={() => {
                                      setCharacterImageDialog({
                                        name: char.name,
                                        imageUrl: char.imageUrl || '',
                                        character: char,
                                      });
                                    }}
                                    className={
                                      'w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden cursor-pointer hover:border-purple-500 transition-all shrink-0 group/avatar relative shadow-lg'
                                    }
                                  >
                                    {[
                                      char.imageUrl ? (
                                        <img loading="lazy" decoding="async"
                                          src={parseImageUrl(char.imageUrl)}
                                          className={
                                            'w-full h-full object-cover'
                                          }
                                        />
                                      ) : (
                                        <span className={'text-2xl'}>
                                          {'👤'}
                                        </span>
                                      ),
                                      <div
                                        key={'overlay'}
                                        className={
                                          'absolute inset-0 bg-purple-600/20 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity'
                                        }
                                      >
                                        <span
                                          key={'label'}
                                          className={
                                            'text-[8px] font-black text-white uppercase'
                                          }
                                        >
                                          {'Mudar'}
                                        </span>
                                      </div>,
                                    ]}
                                  </div>,
                                  <button
                                    key={'bulk-select'}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedChars((prev) =>
                                        prev.includes(char.name)
                                          ? prev.filter((n) => n !== char.name)
                                          : [...prev, char.name]
                                      );
                                    }}
                                    className={`absolute -top-2 -left-2 w-7 h-7 rounded-xl border-2 z-10 flex items-center justify-center transition-all ${selectedChars.includes(char.name) ? 'bg-amber-500 border-amber-400 scale-110 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-slate-950 border-slate-700 hover:border-slate-500'}`}
                                  >
                                    {selectedChars.includes(char.name) ? (
                                      <span
                                        className={'text-slate-900 font-bold'}
                                      >
                                        {'✓'}
                                      </span>
                                    ) : null}
                                  </button>,
                                  <div
                                    key={'name-stack'}
                                    className={'min-w-0 flex-1'}
                                  >
                                    {[
                                      <h3
                                        key={'char-name'}
                                        className={
                                          'text-xl font-black uppercase text-white tracking-tighter leading-tight'
                                        }
                                      >
                                        {char.name}
                                      </h3>,
                                      <div
                                        key={'class-row'}
                                        className={
                                          'flex items-center gap-2 mt-1 flex-wrap'
                                        }
                                      >
                                        {[
                                          <p
                                            key={'char-class'}
                                            className={
                                              'text-[11px] text-purple-400 font-bold uppercase tracking-widest'
                                            }
                                          >
                                            {char.sheetData?.info?.['Classe'] ||
                                              char.Player ||
                                              'Aventureiro'}
                                          </p>,
                                          <span
                                            key={'passive-perc'}
                                            className={
                                              'text-[10px] font-bold text-slate-400 bg-slate-950 px-2 py-1 rounded-lg flex items-center gap-1.5 border border-slate-800 whitespace-nowrap shadow-inner'
                                            }
                                            title={'Percepção Passiva'}
                                          >
                                            {[
                                              <span key={'eye'}>{'👁️'}</span>,
                                              10 +
                                                parseInt(
                                                  char.sheetData?.pericias?.[
                                                    'Percepção'
                                                  ]?.val ||
                                                    Math.floor(
                                                      ((parseInt(
                                                        char.sheetData
                                                          ?.atributos?.['SAB']
                                                      ) || 10) -
                                                        10) /
                                                        2
                                                    )
                                                ),
                                            ]}
                                          </span>,
                                          // Informação do dono do personagem
                                          char.ownerUid ? (
                                            <div
                                              key={'owner-badge'}
                                              className={
                                                'flex items-center gap-1.5 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-lg'
                                              }
                                            >
                                              {[
                                                <span key="k785-49"
                                                  className={
                                                    'text-[9px] text-emerald-300 font-bold'
                                                  }
                                                >{`👤 ${char.ownerName || 'Vinculado'}`}</span>,
                                                <button
                                                  key={'btn-unlink-char'}
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    onUnlinkCharacter &&
                                                      onUnlinkCharacter(char);
                                                  }}
                                                  className={
                                                    'text-[9px] text-red-400 hover:text-red-200 hover:underline font-bold ml-1'
                                                  }
                                                  title={
                                                    'Desvincular deste jogador'
                                                  }
                                                >
                                                  {'✕ Desvincular'}
                                                </button>,
                                              ]}
                                            </div>
                                          ) : (
                                            <span
                                              key={'unclaimed-badge'}
                                              className={
                                                'text-[9px] text-slate-500 font-bold uppercase tracking-wider bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800'
                                              }
                                            >
                                              {'Sem Dono'}
                                            </span>
                                          ),
                                        ]}
                                      </div>,
                                    ]}
                                  </div>,
                                ]}
                              </div>,

                              // Banner de Solicitação de Vínculo do Herói (quando o jogador pede para assumir a ficha)
                              char.claimRequest && (
                                <div
                                  key={'claim-req-banner'}
                                  className={
                                    'w-full bg-gradient-to-r from-indigo-950 via-purple-950/60 to-indigo-950 border-2 border-indigo-500/60 rounded-2xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl animate-pulse'
                                  }
                                >
                                  {[
                                    <div key="k834-37" className={'min-w-0'}>
                                      {[
                                        <p key="k836-41"
                                          className={
                                            'text-[9px] font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5'
                                          }
                                        >
                                          {[
                                            <span key="k842-45">{'⚡'}</span>,
                                            'Solicitação de Vínculo Pendente',
                                          ]}
                                        </p>,
                                        <p key="k846-41"
                                          className={
                                            'text-xs font-black text-white truncate mt-0.5'
                                          }
                                        >
                                          {char.claimRequest.name ||
                                            char.claimRequest.email ||
                                            'Jogador Solicitante'}
                                        </p>,
                                        char.claimRequest.email && (
                                          <p
                                            className={
                                              'text-[9px] text-indigo-300 font-mono truncate'
                                            }
                                          >
                                            {char.claimRequest.email}
                                          </p>
                                        ),
                                      ]}
                                    </div>,
                                    <div key="k866-37"
                                      className={
                                        'flex items-center gap-2 shrink-0 self-end sm:self-auto'
                                      }
                                    >
                                      {[
                                        <button key="k872-41"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            onApproveClaim &&
                                              onApproveClaim(char);
                                          }}
                                          className={
                                            'px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 active:scale-95 flex items-center gap-1'
                                          }
                                          title={
                                            'Aprovar vínculo deste jogador a este herói'
                                          }
                                        >
                                          {['✓', 'Aprovar']}
                                        </button>,
                                        <button key="k887-41"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            onRejectClaim &&
                                              onRejectClaim(char);
                                          }}
                                          className={
                                            'px-3 py-1.5 bg-slate-800 hover:bg-red-900/60 text-slate-300 hover:text-red-300 rounded-xl text-[10px] font-black uppercase border border-slate-700 hover:border-red-500/40 transition-all'
                                          }
                                          title={'Recusar vínculo'}
                                        >
                                          {'Recusar'}
                                        </button>,
                                      ]}
                                    </div>,
                                  ]}
                                </div>
                              ),

                              <div
                                key={'char-actions-row'}
                                className={
                                  'flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/50'
                                }
                              >
                                {[
                                  <button
                                    key={'btn-turn'}
                                    onClick={() => advanceTurn(char.name)}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border shadow-md ${(turnState?.activeChar || '').toLowerCase() === char.name.toLowerCase() ? 'bg-amber-500 text-slate-950 border-amber-400 scale-105' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-700'}`}
                                  >
                                    {'Dar Vez'}
                                  </button>,
                                  <button
                                    key={'btn-sheet'}
                                    onClick={() => onViewSheet(char)}
                                    className={
                                      'p-2 bg-slate-800/50 rounded-xl hover:bg-purple-600 text-base border border-slate-700 transition-all shadow-md'
                                    }
                                    title={'Abrir Ficha'}
                                  >
                                    {'📜'}
                                  </button>,

                                  <button
                                    key={'btn-lock-toggle'}
                                    onClick={() =>
                                      updateEditPermission(
                                        char.name,
                                        !char.sheetData?.allowEditing
                                      )
                                    }
                                    className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase border transition-all shadow-md flex items-center gap-1.5 ${
                                      char.sheetData?.allowEditing
                                        ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 hover:bg-amber-500 hover:text-slate-950'
                                        : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400 hover:bg-emerald-600 hover:text-white'
                                    }`}
                                    title={
                                      char.sheetData?.allowEditing
                                        ? 'Ficha em modo de edição livre pelo jogador. Clique para APROVAR e bloquear edição.'
                                        : 'Ficha aprovada e bloqueada para o jogador. Clique para liberar edição.'
                                    }
                                  >
                                    {[
                                      <span key="k951-39">
                                        {char.sheetData?.allowEditing
                                          ? '🔓'
                                          : '✓'}
                                      </span>,
                                      char.sheetData?.allowEditing
                                        ? 'Aprovar Ficha'
                                        : 'Ficha Aprovada',
                                    ]}
                                  </button>,

                                  <button
                                    key={'btn-secret-roll'}
                                    onClick={() => {
                                      const stat = prompt(
                                        `Qual perícia ou atributo testar ocultamente para ${char.name}? (Ex: Percepção)`
                                      );
                                      if (stat) {
                                        let bonus = 0;
                                        if (char.sheetData?.pericias?.[stat])
                                          bonus =
                                            parseInt(
                                              char.sheetData.pericias[stat].val
                                            ) || 0;
                                        else if (
                                          [
                                            'FOR',
                                            'DES',
                                            'CON',
                                            'INT',
                                            'SAB',
                                            'CAR',
                                          ].includes(stat.toUpperCase())
                                        ) {
                                          bonus = Math.floor(
                                            ((parseInt(
                                              char.sheetData?.atributos?.[
                                                stat.toUpperCase()
                                              ]
                                            ) || 10) -
                                              10) /
                                              2
                                          );
                                        } else if (
                                          char.sheetData?.modificadores?.[stat]
                                        ) {
                                          bonus =
                                            parseInt(
                                              char.sheetData.modificadores[stat]
                                            ) || 0;
                                        }
                                        const roll =
                                          Math.floor(Math.random() * 20) + 1;
                                        const total = roll + bonus;
                                        firebase
                                          .firestore()
                                          .collection('artifacts')
                                          .doc(
                                            localStorage.getItem(
                                              'current_rpg_app_id'
                                            ) || 'rpg-mega-trees-v7'
                                          )
                                          .collection('public')
                                          .doc('data')
                                          .collection('rolls')
                                          .add({
                                            charName: char.name,
                                            type: `Teste Oculto (${stat})`,
                                            formula: `1d20 + ${bonus}`,
                                            result: total,
                                            details: `[${roll}] + ${bonus}`,
                                            secret: true,
                                            timestamp:
                                              firebase.firestore.FieldValue.serverTimestamp(),
                                          });
                                      }
                                    }}
                                    className={
                                      'p-2 bg-slate-800/50 rounded-xl hover:bg-amber-600 text-base border border-slate-700 transition-all text-slate-400 hover:text-white shadow-md'
                                    }
                                    title={
                                      'Mestre rola ocultamente por este jogador'
                                    }
                                  >
                                    {'🎲'}
                                  </button>,
                                  <button
                                    key={'btn-ask-roll'}
                                    onClick={() => {
                                      const stat = prompt(
                                        `Qual teste você quer obrigar ${char.name} a rolar ocultamente?`
                                      );
                                      if (stat) {
                                        updateSessionState({
                                          rollRequests: {
                                            ...(sessionState.rollRequests ||
                                              {}),
                                            [char.name.toLowerCase()]: {
                                              skill: stat,
                                              id: Date.now(),
                                            },
                                          },
                                        });
                                      }
                                    }}
                                    className={
                                      'p-2 bg-slate-800/50 rounded-xl hover:bg-red-600 text-base border border-slate-700 transition-all text-slate-400 hover:text-white shadow-md'
                                    }
                                    title={'Solicitar Rolagem Oculta'}
                                  >
                                    {'🔔'}
                                  </button>,
                                  <button
                                    key={'btn-pin-reset'}
                                    onClick={() => {
                                      const newPin = prompt(
                                        `Definir novo PIN para ${char.name} (4 dígitos):`,
                                        char.pin || ''
                                      );
                                      if (newPin !== null) {
                                        saveCharacter(char.name, {
                                          ...char,
                                          pin: newPin,
                                        });
                                        alert(
                                          `PIN de ${char.name} atualizado!`
                                        );
                                      }
                                    }}
                                    className={
                                      'p-2 bg-slate-800/50 rounded-xl hover:bg-indigo-600 text-base border border-slate-700 transition-all text-slate-400 hover:text-white shadow-md'
                                    }
                                    title={'Resetar PIN do Jogador'}
                                  >
                                    {'🔑'}
                                  </button>,
                                  <button
                                    key={'btn-delete'}
                                    onClick={() => {
                                      if (
                                        confirm(
                                          `Tem certeza que deseja excluir ${char.name} permanentemente?`
                                        )
                                      ) {
                                        deleteCharacter(char.name);
                                      }
                                    }}
                                    className={
                                      'p-2 bg-slate-800/50 rounded-xl hover:bg-red-900 text-base border border-slate-700 transition-all text-slate-500 hover:text-white shadow-md opacity-0 group-hover:opacity-100'
                                    }
                                    title={'Excluir Personagem'}
                                  >
                                    {'🗑️'}
                                  </button>,
                                ]}
                              </div>,
                            ]}
                          </div>,
                          <div key={'hp-section'} className={'space-y-2 mb-6'}>
                            {[
                              <div
                                key={'hp-label-row'}
                                className={
                                  'flex justify-between items-center text-[9px] font-black uppercase tracking-widest'
                                }
                              >
                                {[
                                  <span
                                    key={'hp-label'}
                                    className={'text-slate-500'}
                                  >
                                    {'Vitalidade'}
                                  </span>,
                                  <div
                                    key={'hp-controls'}
                                    className={'flex items-center gap-2'}
                                  >
                                    {[
                                      <input
                                        key={`hp-input-${char.name}`}
                                        className={
                                          'bg-slate-950 border border-slate-700 rounded px-1 py-0.5 w-12 text-center text-white focus:border-red-500 outline-none text-[8px]'
                                        }
                                        placeholder={'- Dano / + Cura'}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            const val = parseInt(
                                              e.target.value
                                            );
                                            if (!isNaN(val))
                                              updateCharacterHP(char.name, val);
                                            e.target.value = '';
                                          }
                                        }}
                                      />,
                                      <span
                                        key={'hp-value'}
                                        className={
                                          percentPV < 30
                                            ? 'text-red-500 text-xs'
                                            : 'text-slate-300 text-xs'
                                        }
                                      >{`${atualPV} / ${maxPV}`}</span>,
                                    ]}
                                  </div>,
                                ]}
                              </div>,
                              <div
                                key={'hp-bar-outer'}
                                className={
                                  'h-2 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800'
                                }
                              >
                                {[
                                  <div
                                    key={'hp-bar-fill'}
                                    className={`h-full transition-all duration-700 ${percentPV < 30 ? 'bg-red-600' : 'bg-emerald-500'}`}
                                    style={{
                                      width: `${Math.max(0, percentPV)}%`,
                                    }}
                                  />,
                                  temp > 0 && (
                                    <div
                                      key={'hp-bar-temp'}
                                      className={'h-full bg-blue-500'}
                                      style={{
                                        width: `${(temp / maxPV) * 100}%`,
                                      }}
                                    />
                                  ),
                                ]}
                              </div>,
                            ]}
                          </div>,
                          <div
                            key={'stats-grid'}
                            className={'grid grid-cols-2 gap-4 mb-4'}
                          >
                            {[
                              <div
                                key={'attrs'}
                                className={'grid grid-cols-3 gap-1'}
                              >
                                {['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map(
                                  (attr) => {
                                    const attrValue =
                                      parseInt(
                                        char.sheetData?.atributos?.[attr]
                                      ) || 10;
                                    const modNum = Math.floor(
                                      (attrValue - 10) / 2
                                    );
                                    const modText =
                                      modNum >= 0 ? `+${modNum}` : `${modNum}`;
                                    return (
                                      <div
                                        key={attr}
                                        className={
                                          'bg-slate-950 p-1 rounded-lg border border-slate-800 text-center flex flex-col items-center justify-center'
                                        }
                                      >
                                        {[
                                          <p
                                            key={`label-${attr}`}
                                            className={
                                              'text-[6px] text-slate-500 font-bold'
                                            }
                                          >
                                            {attr}
                                          </p>,
                                          <p
                                            key={`value-${attr}`}
                                            className={
                                              'text-[10px] font-black text-white leading-none mt-0.5'
                                            }
                                          >
                                            {char.sheetData?.atributos?.[
                                              attr
                                            ] || '10'}
                                          </p>,
                                          <p
                                            key={`mod-${attr}`}
                                            className={`text-[7px] font-black mt-0.5 ${modNum >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
                                          >
                                            {modText}
                                          </p>,
                                        ]}
                                      </div>
                                    );
                                  }
                                )}
                              </div>,
                              <div
                                key={'gold'}
                                className={
                                  'bg-amber-900/5 border border-amber-500/10 p-2 rounded-2xl flex flex-col justify-center'
                                }
                              >
                                {[
                                  <div
                                    key={'gold-header'}
                                    className={
                                      'flex justify-between text-[7px] font-black text-amber-600 uppercase mb-1 px-1'
                                    }
                                  >
                                    {[
                                      <span key={'gold-label'}>
                                        {'Tesouro'}
                                      </span>,
                                      <span key={'gold-icon'}>{'💰'}</span>,
                                    ]}
                                  </div>,
                                  <div
                                    key={'gold-values'}
                                    className={'flex justify-between gap-1'}
                                  >
                                    {['PO', 'PP', 'PC'].map((coin) => (
                                      <div
                                        key={coin}
                                        className={'text-center flex-grow'}
                                      >
                                        {[
                                          <p
                                            key={'val'}
                                            className={
                                              'text-[9px] font-black text-white'
                                            }
                                          >
                                            {char.sheetData?.outros?.[coin] ||
                                              '0'}
                                          </p>,
                                          <p
                                            key={'lbl'}
                                            className={
                                              'text-[6px] text-slate-500 font-bold'
                                            }
                                          >
                                            {coin}
                                          </p>,
                                        ]}
                                      </div>
                                    ))}
                                  </div>,
                                ]}
                              </div>,
                            ]}
                          </div>,
                        ]}
                      </div>
                    );
                  })}
              </div>,
            ]}
          </div>
        );
      case 'master-controls':
        return (
          <MasterControls
            key={'master-controls'}
            sessionState={sessionState}
            updateSessionState={updateSessionState}
          />
        );
      case 'initiative-section':
        return (
          <section
            key={'initiative-section'}
            className={
              'bg-slate-900 border-2 border-amber-500/20 rounded-[3rem] overflow-hidden shadow-2xl'
            }
          >
            {[
              <div
                key={'ini-header'}
                className={
                  'bg-amber-900/10 p-6 border-b border-amber-500/20 flex justify-between items-center'
                }
              >
                {[
                  <h3
                    key={'title'}
                    className={
                      'text-xs font-black uppercase text-amber-500 tracking-widest'
                    }
                  >
                    {'⚔️ Inic.'}
                  </h3>,
                  <button
                    key={'clear-btn'}
                    onClick={() => updateInitiative([])}
                    className={'text-[9px] text-red-500 uppercase'}
                  >
                    {'Limpar'}
                  </button>,
                ]}
              </div>,
              <div key={'ini-content'} className={'p-4 space-y-4'}>
                {[
                  <div key={'add-row'} className={'flex gap-2'}>
                    {[
                      <input
                        key={'name'}
                        id={'ini-name'}
                        placeholder={'Nome ou NPC'}
                        className={
                          'flex-grow bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500/50'
                        }
                      />,
                      <input
                        key={'val'}
                        id={'ini-val'}
                        type={'number'}
                        placeholder={'0'}
                        className={
                          'w-16 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-center text-amber-500 font-bold outline-none focus:border-amber-500/50'
                        }
                      />,
                      <button
                        key={'roll-gm-ini'}
                        onClick={() => {
                          const roll = Math.floor(Math.random() * 20) + 1;
                          const modifier =
                            parseInt(
                              document.getElementById('ini-val').value
                            ) || 0;
                          document.getElementById('ini-val').value =
                            roll + modifier;
                          rollDice(20, roll, 'Iniciativa NPC', false);
                        }}
                        className={
                          'bg-slate-800 hover:bg-slate-700 text-amber-500 font-bold px-3 rounded-xl border border-slate-700 transition-all active:scale-95 flex items-center justify-center text-sm'
                        }
                        title={'Rolar D20 + Modificador para o NPC'}
                      >
                        {'🎲'}
                      </button>,
                      <button
                        key={'btn'}
                        onClick={() => {
                          const n = document
                            .getElementById('ini-name')
                            .value.trim();
                          const v =
                            parseInt(
                              document.getElementById('ini-val').value
                            ) || 0;
                          if (n) {
                            updateInitiative(
                              [
                                ...(turnState?.initiativeOrder || []),
                                { id: Date.now(), name: n, value: v },
                              ].sort((a, b) => b.value - a.value)
                            );
                            document.getElementById('ini-name').value = '';
                            document.getElementById('ini-val').value = '';
                          }
                        }}
                        className={
                          'bg-amber-600 hover:bg-amber-500 px-4 rounded-xl font-black text-white transition-all shadow-lg'
                        }
                      >
                        {'+'}
                      </button>,
                    ]}
                  </div>,
                  <div
                    key={'ini-actions-grid'}
                    className={'grid grid-cols-2 gap-2 mb-2'}
                  >
                    {[
                      <button key="k1421-23"
                        onClick={() => {
                          const players = allCharacters
                            .filter(
                              (c) =>
                                c.name.toLowerCase() !== 'mestre' &&
                                !c.pendingDeletion
                            )
                            .map((c) => ({
                              id: Date.now() + Math.random(),
                              name: c.name,
                              value: 0,
                            }));

                          const current = turnState?.initiativeOrder || [];
                          const filteredPlayers = players.filter(
                            (p) => !current.some((c) => c.name === p.name)
                          );
                          updateInitiative([...current, ...filteredPlayers]);
                        }}
                        className={
                          'bg-slate-800 hover:bg-slate-700 text-[8px] font-black uppercase tracking-widest py-2 rounded-xl border border-slate-700 transition-all text-slate-300'
                        }
                      >
                        {'🧙 Add Jogadores'}
                      </button>,
                      <button key="k1447-23"
                        onClick={() => {
                          const activeTokens =
                            sessionState.battlemap?.tokens || [];
                          const npcTokens = activeTokens.filter(
                            (t) => t.type === 'monster' || t.type === 'npc'
                          );
                          if (npcTokens.length === 0) {
                            alert('Nenhum Monstro ou NPC encontrado no mapa!');
                            return;
                          }
                          const current = turnState?.initiativeOrder || [];
                          const rolledNPCs = npcTokens.map((t) => {
                            const d20 = Math.floor(Math.random() * 20) + 1;
                            return {
                              id: `npc_ini_${t.id}`,
                              name: t.name,
                              value: d20,
                            };
                          });
                          // Remove duplicados de NPCs e mescla com a iniciativa atual
                          const cleanCurrent = current.filter(
                            (c) => !npcTokens.some((n) => n.name === c.name)
                          );
                          updateInitiative(
                            [...cleanCurrent, ...rolledNPCs].sort(
                              (a, b) => b.value - a.value
                            )
                          );
                          AudioManager.play('dice');
                        }}
                        className={
                          'bg-amber-950/40 hover:bg-amber-900/60 text-amber-500 border border-amber-500/30 text-[8px] font-black uppercase tracking-widest py-2 rounded-xl transition-all'
                        }
                      >
                        {'👹 Rolar Inic. NPCs'}
                      </button>,
                    ]}
                  </div>,

                  <div
                    key={'ini-list'}
                    className={
                      'space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-1'
                    }
                    onDragOver={(e) => e.preventDefault()}
                  >
                    {(turnState?.initiativeOrder || []).map((item, idx) => (
                      <div
                        key={item.id}
                        draggable={true}
                        onDragStart={() => setDraggedIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (draggedIndex === null || draggedIndex === idx)
                            return;
                          const newOrder = [...turnState.initiativeOrder];
                          const draggedItem = newOrder.splice(
                            draggedIndex,
                            1
                          )[0];
                          newOrder.splice(idx, 0, draggedItem);
                          updateInitiative(newOrder);
                          setDraggedIndex(null);
                        }}
                        className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-move group ${turnState?.activeChar === item.name ? 'border-amber-500 bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'}`}
                      >
                        {[
                          <div
                            key={'name-box'}
                            className={'flex items-center gap-3'}
                          >
                            {[
                              <span
                                key={'drag-icon'}
                                className={
                                  'text-slate-700 group-hover:text-amber-500 transition-colors'
                                }
                              >
                                {'☰'}
                              </span>,
                              <button
                                key={'btn-pass-turn'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  advanceTurn(item.name);
                                }}
                                className={`text-[10px] px-2 py-0.5 rounded-lg border font-black uppercase transition-all ${turnState?.activeChar === item.name ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'}`}
                              >
                                {turnState?.activeChar === item.name
                                  ? 'Vez'
                                  : 'Dar Vez'}
                              </button>,
                              <span
                                key={'name-label'}
                                className={`text-xs font-bold uppercase ${turnState?.activeChar === item.name ? 'text-amber-500' : 'text-slate-300'}`}
                              >
                                {item.name}
                              </span>,
                            ]}
                          </div>,
                          <div
                            key={'val-box'}
                            className={'flex items-center gap-2'}
                          >
                            {[
                              <input
                                key={'val-input'}
                                type={'number'}
                                defaultValue={item.value}
                                onBlur={(e) => {
                                  const newVal = parseInt(e.target.value) || 0;
                                  if (newVal !== item.value) {
                                    const newOrder = [
                                      ...turnState.initiativeOrder,
                                    ];
                                    newOrder[idx].value = newVal;
                                    updateInitiative(newOrder);
                                  }
                                }}
                                className={
                                  'w-10 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-black text-center text-amber-500 focus:border-amber-500 outline-none'
                                }
                              />,
                              <button key="k1571-31"
                                onClick={() => {
                                  const newOrder = (
                                    turnState?.initiativeOrder || []
                                  ).filter((_, i) => i !== idx);
                                  updateInitiative(newOrder);
                                }}
                                className={
                                  'text-slate-700 hover:text-red-500 transition-colors text-xs px-1'
                                }
                              >
                                {'×'}
                              </button>,
                            ]}
                          </div>,
                        ]}
                      </div>
                    ))}
                  </div>,
                ]}
              </div>,
            ]}
          </section>
        );
      case 'history-section':
        return (
          <section
            key={'history-section'}
            className={
              'bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden'
            }
          >
            {[
              <div key="k1604-15"
                className={
                  'p-5 border-b border-slate-800 flex justify-between items-center'
                }
              >
                {[
                  <span key="k1610-19"
                    className={
                      'text-[10px] text-slate-500 uppercase font-black'
                    }
                  >
                    {'🎲 Rolagens'}
                  </span>,
                  <button key="k1617-19"
                    onClick={clearRollHistory}
                    className={
                      'text-[9px] text-red-500 uppercase font-bold hover:text-red-400 transition-colors'
                    }
                  >
                    {'Limpar Tudo'}
                  </button>,
                ]}
              </div>,
              <div key="k1627-15" className={'max-h-[250px] overflow-y-auto'}>
                {(Array.isArray(rollHistory) ? rollHistory : []).map((roll) => (
                  <div
                    key={roll.id}
                    className={
                      'p-3 border-b border-slate-800/30 flex justify-between text-[11px]'
                    }
                  >
                    {[
                      <span key="k1636-23" className={'font-bold text-slate-400'}>
                        {roll.playerName}
                      </span>,
                      <span key="k1639-23" className={'font-black text-white'}>
                        {roll.result}
                      </span>,
                    ]}
                  </div>
                ))}
              </div>,
            ]}
          </section>
        );
      case 'master-grimoire':
        return (
          <SoulGrimoire
            souls={souls}
            updateSouls={updateSouls}
            sessionState={sessionState}
            updateSessionState={updateSessionState}
            geminiApiKey={geminiApiKey}
            askGemini={askGemini}
          />
        );
      default:
        return null;
    }
  };

  const handleQuickRoll = (sides) => {
    if (triggerExternalRoll) {
      triggerExternalRoll(
        sides,
        secretMode,
        localModifier,
        localRollMode,
        localQuantity
      );
    } else {
      rollDice(sides, null, '', secretMode);
    }
  };

  const handleOracleSearch = async () => {
    if (!oracleInput.trim() || oracleLoading) return;
    const userMsg = { role: 'user', text: oracleInput };
    setOracleMessages((prev) => [...prev, userMsg]);
    const currentInput = oracleInput;
    setOracleInput('');
    setOracleLoading(true);
    try {
      const res = await askGemini(currentInput);
      setOracleMessages((prev) => [...prev, { role: 'ai', text: res }]);
    } catch (e) {
      setOracleMessages((prev) => [
        ...prev,
        { role: 'ai', text: `❌ Erro: ${e.message}` },
      ]);
    } finally {
      setOracleLoading(false);
    }
  };

  return (
    <div className={'min-h-screen bg-slate-950 text-slate-100 animate-fade-in'}>
      {[
        characterImageDialog && (
          <ImageUrlDialog
            key={'character-image-dialog'}
            open={true}
            title={`Alterar imagem de ${characterImageDialog.name}`}
            currentUrl={characterImageDialog.imageUrl}
            onClose={() => setCharacterImageDialog(null)}
            onSave={(url) => {
              saveCharacter(characterImageDialog.name, {
                ...characterImageDialog.character,
                imageUrl: url,
              });
              setCharacterImageDialog(null);
            }}
          />
        ),
        <ModernNavDock campaignImageUrl={(sessionState && sessionState.campaignImageUrl) || ""}
          key={'master-nav-dock'}
          isMaster={true}
          characterName={'Mestre'}
          characterClass={'Painel DM'}
          onBack={onBack}
          onOpenSearch={onOpenCommandPalette}
          onOpenManual={onOpenManual}
          onOpenWarehouse={onOpenWarehouse}
          onOpenBattlemap={() => setIsBattlemapOpen(true)}
          onOpenWorldMap={() => setIsWorldMapOpen(true)}
          onOpenLibrary={() => setIsLibraryOpen(true)}
          onOpenShop={() => onOpenShop()}
          onOpenAudioSettings={onOpenAudioSettings}
          onOpenVault={() => setShowVault(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenChat={() => {
            setHasNewMessage(false);
            setShowChat(true);
          }}
          hasNewMessage={hasNewMessage}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenBargain={() => setIsBargainOpen(true)}
          onGenerateNPC={async () => {
            const theme = prompt(
              'Tema do NPC (ex: Taverneiro suspeito, Guarda corrupto):',
              'Cidadão comum'
            );
            if (!theme) return;
            try {
              const npc = await generateNPC(theme);
              const npcText = `\n\n--- NPC: ${npc.name} ---\nRaça/Classe: ${npc.race} ${npc.class}\nAparência: ${npc.appearance || ''}\nPersonalidade: ${npc.personality || ''}\nSegredo: ${npc.secret || ''}\nStats: HP ${npc.stats?.HP || '?'}, CA ${npc.stats?.CA || '?'}\n`;
              const currentNotes = sessionState.masterNotes || '';
              updateSessionState({ masterNotes: currentNotes + npcText });
              alert(
                `NPC Gerado: ${npc.name}\nDados enviados para suas "Notas do Mestre (Privado)"!`
              );
            } catch (e) {
              alert('Erro ao gerar NPC: ' + e.message);
            }
          }}
          isShopEnabled={sessionState?.isShopEnabled || false}
          onToggleShopEnabled={() =>
            updateSessionState({ isShopEnabled: !sessionState.isShopEnabled })
          }
        />,

        <MasterMessagePopup key={'master-msg-popup'} messages={chatMessages} chatOpen={showChat} onOpen={() => { setShowChat(true); setHasNewMessage(false); }} />,
      <main
          key={'master-main-grid'}
          className={
            'max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 p-4 md:p-6 pt-20 md:pt-24 mb-24'
          }
        >
          {[
            <div
              key={'master-left-col'}
              className={'lg:col-span-8 space-y-12 min-h-[150px]'}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropBlock(e, 'left')}
            >
              {[
                // Garantia de emergência: se houver solicitações de vínculo pendentes e o bloco não estiver na coluna, renderiza no topo
                !(
                  (sessionState.masterLayout || DEFAULT_LAYOUT).left || []
                ).includes('pending-claims-section') &&
                allCharacters.some((c) => c.claimRequest)
                  ? renderBlock('pending-claims-section')
                  : null,

                ...(
                  (sessionState.masterLayout || DEFAULT_LAYOUT).left || []
                ).map((blockId, index) => {
                  const content = renderBlock(blockId);
                  if (!content) return null;
                  return (
                    <div
                      key={`wrap-${blockId}`}
                      draggable={guiEditMode}
                      onDragStart={(e) => handleDragStartBlock(e, blockId)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.stopPropagation();
                        handleDropBlock(e, 'left', index);
                      }}
                      className={
                        guiEditMode
                          ? 'relative border-2 border-dashed border-purple-500/50 p-6 rounded-[2.5rem] bg-purple-950/5 cursor-move hover:border-purple-400 transition-all'
                          : ''
                      }
                    >
                      {[
                        guiEditMode && (
                          <div
                            className={
                              'absolute top-2 left-6 bg-purple-600 text-white text-[8px] font-black uppercase px-2.5 py-1 rounded-full z-10 select-none flex items-center gap-1.5 shadow'
                            }
                          >
                            {[
                              <span key="k1817-31">{'☰ Arrastar:'}</span>,
                              ALL_BLOCKS.find((b) => b.id === blockId)?.label ||
                                blockId,
                            ]}
                          </div>
                        ),
                        <div key="k1823-25"
                          className={
                            guiEditMode
                              ? 'pointer-events-none opacity-60 mt-4'
                              : ''
                          }
                        >
                          {content}
                        </div>,
                      ]}
                    </div>
                  );
                }),
              ]}
            </div>,
            <div
              key={'master-right-col'}
              className={'lg:col-span-4 space-y-12 min-h-[150px]'}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropBlock(e, 'right')}
            >
              {(sessionState.masterLayout || DEFAULT_LAYOUT).right.map(
                (blockId, index) => {
                  const content = renderBlock(blockId);
                  if (!content) return null;
                  return (
                    <div
                      key={`wrap-${blockId}`}
                      draggable={guiEditMode}
                      onDragStart={(e) => handleDragStartBlock(e, blockId)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.stopPropagation();
                        handleDropBlock(e, 'right', index);
                      }}
                      className={
                        guiEditMode
                          ? 'relative border-2 border-dashed border-purple-500/50 p-6 rounded-[2.5rem] bg-purple-950/5 cursor-move hover:border-purple-400 transition-all'
                          : ''
                      }
                    >
                      {[
                        guiEditMode && (
                          <div
                            className={
                              'absolute top-2 left-6 bg-purple-600 text-white text-[8px] font-black uppercase px-2.5 py-1 rounded-full z-10 select-none flex items-center gap-1.5 shadow'
                            }
                          >
                            {[
                              <span key="k1872-31">{'☰ Arrastar:'}</span>,
                              ALL_BLOCKS.find((b) => b.id === blockId)?.label ||
                                blockId,
                            ]}
                          </div>
                        ),
                        <div key="k1878-25"
                          className={
                            guiEditMode
                              ? 'pointer-events-none opacity-60 mt-4'
                              : ''
                          }
                        >
                          {content}
                        </div>,
                      ]}
                    </div>
                  );
                }
              )}
            </div>,
          ]}
        </main>,

        <div
          key={'master-bottom-row'}
          className={'max-w-6xl mx-auto mb-32 space-y-12 min-h-[100px]'}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDropBlock(e, 'bottom')}
        >
          {(sessionState.masterLayout || DEFAULT_LAYOUT).bottom.map(
            (blockId, index) => {
              const content = renderBlock(blockId);
              if (!content) return null;
              return (
                <div
                  key={`wrap-${blockId}`}
                  draggable={guiEditMode}
                  onDragStart={(e) => handleDragStartBlock(e, blockId)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.stopPropagation();
                    handleDropBlock(e, 'bottom', index);
                  }}
                  className={
                    guiEditMode
                      ? 'relative border-2 border-dashed border-purple-500/50 p-6 rounded-[2.5rem] bg-purple-950/5 cursor-move hover:border-purple-400 transition-all'
                      : ''
                  }
                >
                  {[
                    guiEditMode && (
                      <div
                        className={
                          'absolute top-2 left-6 bg-purple-600 text-white text-[8px] font-black uppercase px-2.5 py-1 rounded-full z-10 select-none flex items-center gap-1.5 shadow'
                        }
                      >
                        {[
                          <span key="k1930-27">{'☰ Arrastar:'}</span>,
                          ALL_BLOCKS.find((b) => b.id === blockId)?.label ||
                            blockId,
                        ]}
                      </div>
                    ),
                    <div key="k1936-21"
                      className={
                        guiEditMode ? 'pointer-events-none opacity-60 mt-4' : ''
                      }
                    >
                      {content}
                    </div>,
                  ]}
                </div>
              );
            }
          )}
        </div>,

        <div
          key={'oracle-widget'}
          className={`fixed bottom-8 right-8 z-[100] transition-all ${oracleOpen ? 'w-[350px]' : 'w-16 h-16'}`}
        >
          {[
            !oracleOpen ? (
              <button
                onClick={() => setOracleOpen(true)}
                className={
                  'w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-3xl flex items-center justify-center text-3xl shadow-2xl'
                }
              >
                {'🔮'}
              </button>
            ) : (
              <div
                className={
                  'bg-slate-900 border-2 border-purple-500/40 rounded-[2.5rem] shadow-3xl overflow-hidden flex flex-col h-[500px]'
                }
              >
                {[
                  <div key="k1971-19"
                    className={
                      'bg-purple-900/40 p-5 flex justify-between items-center'
                    }
                  >
                    {[
                      <h3 key="k1977-23"
                        className={
                          'text-purple-300 font-black uppercase text-[10px]'
                        }
                      >
                        {'🔮 Oráculo'}
                      </h3>,
                      <button key="k1984-23"
                        onClick={() => setOracleOpen(false)}
                        className={'text-purple-400 text-2xl'}
                      >
                        {'×'}
                      </button>,
                    ]}
                  </div>,
                  <div key="k1992-19" className={'flex-grow overflow-y-auto p-5 space-y-4'}>
                    {oracleMessages.map((m, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl text-[11px] ${m.role === 'user' ? 'bg-purple-900/20 ml-6' : 'bg-slate-950 mr-6 italic text-amber-100'}`}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>,
                  <div key="k2002-19" className={'p-4 bg-slate-950'}>
                    <input
                      value={oracleInput}
                      onChange={(e) => setOracleInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === 'Enter' && handleOracleSearch()
                      }
                      className={
                        'w-full bg-slate-900 border border-purple-500/20 rounded-xl px-4 py-3 text-xs text-white outline-none'
                      }
                    />
                  </div>,
                ]}
              </div>
            ),
          ]}
        </div>,

        <div
          key={'quick-dice-bar'}
          className={
            'fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2'
          }
        >
          {[
            <div key="k2027-13"
              className={
                'bg-slate-900/90 backdrop-blur border border-purple-500/20 px-4 py-1.5 rounded-xl shadow-lg flex items-center gap-3'
              }
            >
              {[
                <span key="k2033-17"
                  className={
                    'text-purple-400 text-[9px] font-black uppercase tracking-widest'
                  }
                >
                  {'Bônus:'}
                </span>,
                <button key="k2040-17"
                  onClick={() => setLocalModifier((m) => m - 1)}
                  className={
                    'w-6 h-6 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-lg border border-slate-700 text-xs'
                  }
                >
                  {'-'}
                </button>,
                <span key="k2048-17"
                  className={'text-white font-black text-sm w-8 text-center'}
                >
                  {localModifier >= 0 ? `+${localModifier}` : localModifier}
                </span>,
                <button key="k2053-17"
                  onClick={() => setLocalModifier((m) => m + 1)}
                  className={
                    'w-6 h-6 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-lg border border-slate-700 text-xs'
                  }
                >
                  {'+'}
                </button>,
                <button key="k2061-17"
                  onClick={() => setLocalModifier(0)}
                  className={
                    'text-[8px] text-slate-500 hover:text-white ml-2 uppercase font-bold'
                  }
                >
                  {'Reset'}
                </button>,
              ]}
            </div>,

            <div key="k2072-13"
              className={
                'bg-slate-900/90 backdrop-blur border border-amber-500/20 px-3 py-2 rounded-2xl shadow-lg flex items-center gap-2'
              }
            >
              {[
                <span key="k2078-17"
                  className={
                    'text-amber-500 text-[9px] font-black uppercase tracking-widest mr-1'
                  }
                >
                  {'Qtd:'}
                </span>,
                [1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <button
                    key={n}
                    onClick={() => setLocalQuantity(n)}
                    className={`w-7 h-7 rounded-lg font-black text-[10px] border-2 transition-all ${
                      localQuantity === n
                        ? 'bg-amber-500 border-amber-400 text-slate-900 shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-amber-500/50'
                    }`}
                  >
                    {n}
                  </button>
                )),
              ]}
            </div>,

            <div key="k2101-13"
              className={
                'bg-slate-900 border-2 border-amber-500/40 p-4 rounded-[2rem] shadow-2xl flex items-center gap-3'
              }
            >
              {[
                <button key="k2107-17"
                  onClick={() => setSecretMode(!secretMode)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${secretMode ? 'bg-red-600' : 'bg-slate-800'}`}
                  title={'Alternar modo secreto'}
                >
                  {secretMode ? '🕵️' : '👁️'}
                </button>,
                [4, 6, 8, 10, 12, 20, 100].map((s) => (
                  <button
                    key={s}
                    onClick={() => handleQuickRoll(s)}
                    className={
                      'relative w-10 h-10 bg-slate-800 hover:bg-amber-600 rounded-xl font-black text-[10px] border border-slate-700 hover:border-amber-400 transition-all flex flex-col items-center justify-center'
                    }
                  >
                    {[
                      localQuantity > 1 ? (
                        <span
                          key={'q'}
                          className={
                            'text-amber-400 text-[8px] font-black leading-none'
                          }
                        >
                          {localQuantity + 'x'}
                        </span>
                      ) : null,
                      <span key={'v'}>{s}</span>,
                    ]}
                  </button>
                )),
              ]}
            </div>,
          ]}
        </div>,

        showChat && (
          <div
            key={'chat-modal'}
            className={
              'vtt-modal-overlay bg-slate-950/60 backdrop-blur-md p-4 animate-fade-in'
            }
          >
            {[
              <div key="k2150-15"
                className={
                  'w-full max-w-4xl h-[38rem] bg-slate-900/95 backdrop-blur-md border-2 border-purple-500/30 rounded-[3rem] shadow-3xl flex overflow-hidden'
                }
              >
                {[
                  <div key="k2156-19"
                    className={
                      'w-64 bg-slate-950/50 border-r border-slate-800 flex flex-col'
                    }
                  >
                    {[
                      <div key="k2162-23" className={'p-6 border-b border-slate-800'}>
                        {[
                          <h3 key="k2164-27"
                            className={
                              'text-[10px] font-black uppercase tracking-widest text-slate-500'
                            }
                          >
                            {'Conversas'}
                          </h3>,
                        ]}
                      </div>,
                      <div key="k2173-23" className={'flex-1 overflow-y-auto p-2 space-y-1'}>
                        {[
                          <button key="k2175-27"
                            onClick={() => setSelectedChatPlayer('all')}
                            className={`w-full p-4 rounded-2xl text-left transition-all flex items-center gap-3 ${selectedChatPlayer === 'all' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
                          >
                            {[
                              <span key="k2180-31" className={'text-lg'}>{'🌍'}</span>,
                              <div key="k2181-31">
                                {[
                                  <p key="k2183-35" className={'text-xs font-black uppercase'}>
                                    {'Todos'}
                                  </p>,
                                  <p key="k2186-35" className={'text-[8px] opacity-70'}>
                                    {'Mensagem Geral'}
                                  </p>,
                                ]}
                              </div>,
                            ]}
                          </button>,
                          // Lista de Jogadores
                          ...allPlayers.map((player) => {
                            const lastMsg = chatMessages
                              .filter((m) => m.sender === player)
                              .pop();
                            return (
                              <button
                                key={player}
                                onClick={() => {
                                  setSelectedChatPlayer(player);
                                  setHasNewMessage(false);
                                }}
                                className={`w-full p-4 rounded-2xl text-left transition-all flex items-center gap-3 ${selectedChatPlayer === player ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}
                              >
                                {[
                                  <span key="k2208-35" className={'text-lg'}>{'👤'}</span>,
                                  <div key="k2209-35" className={'flex-1 min-w-0'}>
                                    {[
                                      <p key="k2211-39"
                                        className={
                                          'text-xs font-black uppercase truncate'
                                        }
                                      >
                                        {player}
                                      </p>,
                                      lastMsg && (
                                        <p
                                          className={
                                            'text-[8px] opacity-70 truncate'
                                          }
                                        >
                                          {lastMsg.text}
                                        </p>
                                      ),
                                    ]}
                                  </div>,
                                ]}
                              </button>
                            );
                          }),
                        ]}
                      </div>,
                    ]}
                  </div>,

                  <div key="k2238-19" className={'flex-1 flex flex-col bg-slate-900'}>
                    {[
                      <div key="k2240-23"
                        className={
                          'p-6 bg-gradient-to-r from-purple-700 to-indigo-800 flex justify-between items-center text-white'
                        }
                      >
                        {[
                          <div key="k2246-27">
                            {[
                              <h3 key="k2248-31"
                                className={
                                  'font-black uppercase tracking-widest text-sm'
                                }
                              >{`Chat: ${selectedChatPlayer === 'all' ? 'TODOS' : selectedChatPlayer}`}</h3>,
                              <p key="k2253-31"
                                className={
                                  'text-[8px] font-bold text-purple-200 uppercase'
                                }
                              >
                                {'🔒 Canal de Comunicação Seguro'}
                              </p>,
                            ]}
                          </div>,
                          <button key="k2262-27"
                            onClick={() => setShowChat(false)}
                            className={
                              'w-10 h-10 rounded-full bg-black/20 hover:bg-red-500 transition-colors flex items-center justify-center'
                            }
                          >
                            {'×'}
                          </button>,
                        ]}
                      </div>,
                      <div key="k2272-23"
                        className={
                          'flex-1 overflow-y-auto p-6 space-y-4 bg-slate-950/20 flex flex-col custom-scrollbar'
                        }
                      >
                        {chatMessages
                          .filter(
                            (m) =>
                              selectedChatPlayer === 'all' ||
                              m.sender === selectedChatPlayer ||
                              m.recipient === selectedChatPlayer
                          )
                          .map((m) => (
                            <div
                              key={m.id}
                              className={`flex flex-col ${m.sender === 'Mestre' ? 'items-end' : 'items-start'}`}
                            >
                              {[
                                <div key="k2290-33"
                                  className={`max-w-[85%] p-4 rounded-3xl text-xs ${m.sender === 'Mestre' ? 'bg-purple-600 text-white rounded-tr-none shadow-lg shadow-purple-900/20' : 'bg-slate-800 text-slate-200 border-l-4 border-purple-500 rounded-tl-none'}`}
                                >
                                  {m.text}
                                </div>,
                                <span key="k2295-33"
                                  className={
                                    'text-[8px] text-slate-600 uppercase mt-2 font-black px-2'
                                  }
                                >
                                  {m.sender}
                                </span>,
                              ]}
                            </div>
                          ))}
                      </div>,
                      <div key="k2306-23"
                        className={
                          'p-6 bg-slate-950 border-t border-slate-800 flex gap-3'
                        }
                      >
                        {[
                          <input key="k2312-27"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === 'Enter' &&
                              chatInput.trim() &&
                              (sendChatMessage(
                                chatInput,
                                'Mestre',
                                selectedChatPlayer === 'all'
                                  ? null
                                  : selectedChatPlayer
                              ),
                              setChatInput(''))
                            }
                            placeholder={
                              selectedChatPlayer === 'all'
                                ? 'Enviar para todos...'
                                : `Responder para ${selectedChatPlayer}...`
                            }
                            className={
                              'flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-xs text-white outline-none focus:border-purple-500/50 transition-all shadow-inner'
                            }
                          />,
                          <button key="k2336-27"
                            onClick={() => {
                              if (chatInput.trim()) {
                                sendChatMessage(
                                  chatInput,
                                  'Mestre',
                                  selectedChatPlayer === 'all'
                                    ? null
                                    : selectedChatPlayer
                                );
                                setChatInput('');
                              }
                            }}
                            className={
                              'w-16 h-16 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl flex items-center justify-center transition-all shadow-xl text-xl active:scale-90'
                            }
                          >
                            {'➔'}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ),

        // --- MODAL DE CONDIÇÕES ---
        showCondModalFor && (
          <ConditionModal
            characterName={showCondModalFor}
            onClose={() => setShowCondModalFor(null)}
            onSave={(newCond) => {
              const char = allCharacters.find(
                (c) => c.name === showCondModalFor
              );
              if (char) {
                const currentConds = safeParseJSON(
                  char.sheetData?.info?.['Condicoes']
                );
                updateCharacterConditions(showCondModalFor, [
                  ...currentConds,
                  newCond,
                ]);
              }
              setShowCondModalFor(null);
            }}
          />
        ),

        // --- 5. TUTORIAL POPUP ---
        showTutorial && (
          <MasterTutorialPopup
            key={'master-tutorial'}
            onClose={() => {
              localStorage.setItem('has_seen_master_tutorial', 'true');
              setShowTutorial(false);
            }}
          />
        ),

        // --- 6. THE VAULT ---
        showVault && (
          <MasterVault
            key={'master-vault'}
            onClose={() => setShowVault(false)}
            geminiApiKey={geminiApiKey}
            setGeminiApiKey={setGeminiApiKey}
            currentAppId={currentAppId}
          />
        ),

        // --- 7. CONFIGURAÇÕES DA CAMPANHA ---
        showSettings && (
          <div
            key={'settings-modal'}
            className={
              'vtt-modal-overlay bg-slate-950/60 backdrop-blur-md p-6 animate-fade-in'
            }
          >
            {[
              <div key="k2419-15"
                className={
                  'bg-slate-900/95 backdrop-blur-md border-2 border-slate-800 rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-3xl max-h-[90vh] overflow-y-auto custom-scrollbar flex flex-col'
                }
              >
                {[
                  <div key="k2425-19"
                    className={
                      'flex flex-col gap-4 mb-6 shrink-0 relative'
                    }
                  >
                    {[
                      <h2 key="k2431-23"
                        className={
                          'text-2xl font-black uppercase italic tracking-tighter text-white'
                        }
                      >
                        {'⚙️ Configurações'}
                      </h2>,
<div className="flex flex-wrap gap-1 border-b border-amber-500/30">{[["campanha","🏰 Campanha"],["visibilidade","👁️ Visibilidade"],["jogadores","🧙 Jogadores e Ações"],["todas","📋 Todas"]].map(([id, label]) => (<button key={id} type="button" onClick={() => setSettingsTab(id)} className={settingsTab === id ? "px-4 py-2.5 rounded-t-lg text-xs font-black uppercase tracking-wider bg-amber-500 text-black" : "px-4 py-2.5 rounded-t-lg text-xs font-bold uppercase tracking-wider bg-white/5 text-stone-300 hover:bg-white/15"}>{label}</button>))}</div>,
                      <button key="k2438-23"
                        onClick={() => setShowSettings(false)}
                        className={'absolute top-0 right-0 text-slate-500 hover:text-white text-3xl leading-none'}
                      >
                        {'×'}
                      </button>,
                    ]}
                  </div>,

                  <div key="k2447-19" className={'space-y-8 flex-1 overflow-y-auto pr-1 max-h-[62vh]'}>
                    {[
                      <div data-settings-tab="campanha" key="k2449-23"
                        className={
                          'bg-slate-950/50 p-6 rounded-2xl border border-slate-800'
                        }
                      >
                        {[
                          <p key="k2455-27"
                            className={
                              'text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2'
                            }
                          >
                            {'Regra de Geração de Atributos'}
                          </p>,
                          <div key="k2462-27" className={'flex gap-2'}>
                            {[
                              <input key="k2464-31"
                                id={'attr-rule-input'}
                                placeholder={'Ex: 8d20 descarta 2 menores...'}
                                defaultValue={sessionState.attributeRule}
                                className={
                                  'flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-amber-500/50'
                                }
                              />,
                              <button key="k2472-31"
                                onClick={() => {
                                  const rule =
                                    document.getElementById(
                                      'attr-rule-input'
                                    ).value;
                                  updateSessionState({ attributeRule: rule });
                                  alert('Regra de atributos atualizada!');
                                }}
                                className={
                                  'bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all'
                                }
                              >
                                {'Salvar'}
                              </button>,
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div data-settings-tab="campanha" key="k2492-23"
                        className={
                          'bg-slate-950/50 p-6 rounded-2xl border border-slate-800 flex items-center justify-between animate-fade-in'
                        }
                      >
                        {[
                          <div key="k2498-27">
                            {[
                              <p key="k2500-31"
                                className={
                                  'text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1'
                                }
                              >
                                {'Edição de Interface (GUI)'}
                              </p>,
                              <p key="k2507-31" className={'text-[9px] text-slate-400'}>
                                {
                                  'Habilitar arrastar e soltar para reorganizar os blocos.'
                                }
                              </p>,
                            ]}
                          </div>,
                          <button key="k2514-27"
                            onClick={() => setGuiEditMode(!guiEditMode)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${guiEditMode ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)]' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                          >
                            {guiEditMode ? 'Ativado' : 'Desativado'}
                          </button>,
                        ]}
                      </div>,

                      <div data-settings-tab="campanha" key="k2523-23"
                        className={
                          'bg-slate-950/50 p-6 rounded-2xl border border-slate-800 space-y-4 animate-fade-in'
                        }
                      >
                        {[
                          <p key="k2529-27"
                            className={
                              'text-[10px] font-black text-slate-500 uppercase tracking-widest'
                            }
                          >
                            {'Módulos Ativos na Tela'}
                          </p>,
                          <div key="k2536-27" className={'grid grid-cols-2 gap-2'}>
                            {ALL_BLOCKS.map((block) => {
                              const layout =
                                sessionState.masterLayout || DEFAULT_LAYOUT;
                              const isVisible =
                                (layout.visible
                                  ? layout.visible[block.id]
                                  : DEFAULT_LAYOUT.visible[block.id]) !== false;
                              return (
                                <label
                                  key={block.id}
                                  className={
                                    'flex items-center gap-2 p-2 rounded-lg hover:bg-slate-900 cursor-pointer transition-colors'
                                  }
                                >
                                  {[
                                    <input key="k2552-37"
                                      type={'checkbox'}
                                      checked={isVisible}
                                      onChange={() => {
                                        const visible = {
                                          ...(layout.visible ||
                                            DEFAULT_LAYOUT.visible),
                                        };
                                        visible[block.id] = !isVisible;
                                        updateSessionState({
                                          masterLayout: {
                                            ...layout,
                                            visible,
                                          },
                                        });
                                      }}
                                      className={
                                        'rounded border-slate-800 text-purple-600 focus:ring-purple-500 bg-slate-900'
                                      }
                                    />,
                                    <span key="k2572-37"
                                      className={
                                        'text-[9px] font-bold text-slate-300 uppercase tracking-wider'
                                      }
                                    >
                                      {block.label}
                                    </span>,
                                  ]}
                                </label>
                              );
                            })}
                          </div>,
                        ]}
                      </div>,

                      <div data-settings-tab="campanha" key="k2587-23"
                        className={
                          'bg-slate-950/50 p-6 rounded-2xl border border-slate-800 flex items-center justify-between'
                        }
                      >
                        {[
                          <div key="k2593-27">
                            {[
                              <p key="k2595-31"
                                className={
                                  'text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1'
                                }
                              >
                                {'ID da Campanha Atual'}
                              </p>,
                              <p key="k2602-31"
                                className={
                                  'text-xs font-mono text-amber-500 font-bold'
                                }
                              >
                                {currentAppId}
                              </p>,
                            ]}
                          </div>,
                          <button key="k2611-27"
                            onClick={() => {
                              navigator.clipboard.writeText(currentAppId);
                              alert(
                                'ID da campanha copiado para a área de transferência!'
                              );
                            }}
                            className={
                              'px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-[10px] font-bold border border-slate-800 transition-all flex items-center gap-1.5'
                            }
                          >
                            {['📋', 'Copiar ID']}
                          </button>,
            <VaultImportButton key={'vault-import'} db={db} user={user} campaignId={currentAppId} />,
                        ]}
                      </div>,

                      // 1. IDENTIDADE VISUAL DA CAMPANHA (NOME E BANNER / IMAGEM)
                      (() => {
                        const currentCamp =
                          (campaigns || []).find(
                            (c) => c.id === currentAppId
                          ) || {};
                        const initialCampName =
                          currentCamp.name ||
                          sessionState.campaignName ||
                          'Minha Campanha';
                        const initialCampImage =
                          currentCamp.imageUrl ||
                          sessionState.campaignImageUrl ||
                          '';

                        return (
                          <div data-settings-tab="campanha"
                            className={
                              'bg-slate-950/60 p-6 rounded-2xl border border-amber-500/30 space-y-4'
                            }
                          >
                            {[
                              <div key="k2649-31">
                                {[
                                  <p key="k2651-35"
                                    className={
                                      'text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5'
                                    }
                                  >
                                    {[
                                      <span key="k2657-39">{'🎨'}</span>,
                                      'Identidade Visual da Campanha',
                                    ]}
                                  </p>,
                                  <p key="k2661-35"
                                    className={
                                      'text-[9px] text-slate-400 mt-0.5'
                                    }
                                  >
                                    {
                                      'Personalize o nome de exibição e a imagem de capa (banner) da sua mesa.'
                                    }
                                  </p>,
                                ]}
                              </div>,
                              <div key="k2672-31" className={'space-y-3'}>
                                {[
                                  <div key="k2674-35" className={'space-y-1'}>
                                    {[
                                      <label key="k2676-39"
                                        className={
                                          'text-[9px] font-black text-slate-400 uppercase tracking-wider'
                                        }
                                      >
                                        {'Nome da Campanha'}
                                      </label>,
                                      <input key="k2683-39"
                                        id={'campaign-name-input-field'}
                                        type={'text'}
                                        defaultValue={initialCampName}
                                        placeholder={
                                          'Ex: A Maldição de Strahd, As Minas de Phandelver...'
                                        }
                                        className={
                                          'w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-amber-500/50'
                                        }
                                      />,
                                    ]}
                                  </div>,
                                  <div key="k2696-35" className={'space-y-1'}>
                                    {[
                                      <label key="k2698-39"
                                        className={
                                          'text-[9px] font-black text-slate-400 uppercase tracking-wider'
                                        }
                                      >
                                        {'URL da Imagem / Banner da Campanha'}
                                      </label>,
                                      initialCampImage ? (
                                        <div className={'mb-2'}>
                                          <img loading="lazy" decoding="async"
                                            src={parseImageUrl(initialCampImage)}
                                            alt={'Imagem atual da campanha'}
                                            className={'w-12 h-12 rounded-lg object-cover border border-slate-700'}
                                          />
                                        </div>
                                      ) : null,
                                      <div key="k2714-39" className={'flex gap-2'}>
                                        {[
                                          <input key="k2716-43"
                                            id={'campaign-image-input-field'}
                                            type={'text'}
                                            defaultValue={''}
                                            placeholder={
                                              'Cole o link da nova imagem ou envie um arquivo'
                                            }
                                            autoComplete={'off'}
                                            name={'new-campaign-image-url'}
                                            onCopy={(event) => event.preventDefault()}
                                            onCut={(event) => event.preventDefault()}
                                            className={
                                              'flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-amber-500/50'
                                            }
                                          />,
                                          <input key="k2731-43"
                                            type={'file'}
                                            accept={'image/*'}
                                            autoComplete={'off'}
                                            onChange={(event) => {
                                              const file = event.target.files?.[0];
                                              if (!file) return;
                                              
                                              const __onMedia = (url) => {
                                                const imgInput =
                                                  document.getElementById(
                                                    'campaign-image-input-field'
                                                  );
                                                if (imgInput)
                                                  imgInput.value = String(
                                                    url || ''
                                                  );
                                              };
                                              uploadMediaFile(file).then(__onMedia).catch((e)=>alert(e.message));
                                            }}
                                            className={'max-w-32 text-[10px] text-slate-400 file:mr-2 file:border-0 file:rounded-lg file:bg-slate-800 file:px-2 file:py-2 file:text-slate-200'}
                                          />,
                                          <button key="k2753-43"
                                            onClick={async () => {
                                              const nameInput =
                                                document.getElementById(
                                                  'campaign-name-input-field'
                                                );
                                              const imgInput =
                                                document.getElementById(
                                                  'campaign-image-input-field'
                                                );
                                              const newName =
                                                (
                                                  nameInput?.value || ''
                                                ).trim() || initialCampName;
                                              const rawUrl = (
                                                imgInput?.value || ''
                                              ).trim();
                                              const newImgUrl = rawUrl
                                                ? parseImageUrl(rawUrl)
                                                : initialCampImage;

                                              await updateSessionState({
                                                campaignName: newName,
                                                campaignImageUrl: newImgUrl,
                                              });
                                              try {
                                                await updateCampaignListEntry(
                                                  currentAppId,
                                                  (entry) => ({
                                                    name: newName,
                                                    imageUrl: newImgUrl, campaignImageUrl: newImgUrl,
                                                    hasPassword: entry.hasPassword ?? currentCamp?.hasPassword ?? true,
                                                  }),
                                                  {
                                                    id: currentAppId,
                                                    name: newName,
                                                    imageUrl: newImgUrl, campaignImageUrl: newImgUrl,
                                                    hasPassword: currentCamp?.hasPassword ?? true,
                                                  },
                                                );
                                              } catch (err) {
                                                console.error(
                                                  'Erro ao sincronizar nome e imagem da campanha:',
                                                  err
                                                );
                                              }
                                              alert(
                                                'Nome e imagem da campanha salvos com sucesso!'
                                              );
                                            }}
                                            className={
                                              'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-[10px] uppercase transition-all shadow-md shrink-0 flex items-center gap-1.5'
                                            }
                                          >
                                            {['💾', 'Salvar']}
                                          </button>,
                                        ]}
                                      </div>,
                                    ]}
                                  </div>,
                                  initialCampImage && (
                                    <div
                                      className={
                                        'relative w-full h-24 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 mt-2'
                                      }
                                    >
                                      {[
                                        <img key="k2820-41" loading="lazy" decoding="async"
                                          src={parseImageUrl(initialCampImage)}
                                          className={
                                            'w-full h-full object-cover opacity-80'
                                          }
                                        />,
                                        <span key="k2826-41"
                                          className={
                                            'absolute bottom-1.5 left-2 text-[8px] font-black uppercase bg-slate-950/80 px-2 py-0.5 rounded text-amber-400 border border-amber-500/30'
                                          }
                                        >
                                          {'Prévia da Imagem Atual'}
                                        </span>,
                                      ]}
                                    </div>
                                  ),
                                ]}
                              </div>,
                            ]}
                          </div>
                        );
                      })(),

                      // 2. CONTROLE DE VISIBILIDADE NO HUB PRINCIPAL (PÚBLICA vs PRIVADA / OCULTA)
                      (() => {
                        const currentCamp = (campaigns || []).find(
                          (c) => c.id === currentAppId
                        );
                        const isPublic = currentCamp?.isPublic !== false;
                        const updateCampaignVisibility = async (visible) => {
                          try {
                            await updateCampaignListEntry(
                              currentAppId,
                              (entry) => ({
                                isPublic: visible,
                                // Nunca derrubar o hasPassword ao mexer na visibilidade:
                                // desconhecido continua tratado como protegido.
                                hasPassword: entry.hasPassword ?? currentCamp?.hasPassword ?? true,
                              }),
                              {
                                id: currentAppId,
                                name: currentCamp?.name || currentAppId,
                                hasPassword: currentCamp?.hasPassword ?? true,
                                isPublic: visible,
                              },
                            );
      await db.collection("artifacts").doc(currentAppId).collection("public").doc("data").collection("global").doc("session").set({ isPublic: visible }, { merge: true });

                            alert(
                              visible
                                ? 'Campanha definida como PÚBLICA (visível para todos na Landing)!'
                                : 'Campanha definida como PRIVADA / OCULTA (não aparece na Landing para visitantes)!'
                            );
                          } catch (err) {
                            console.error(err);
                            alert('Erro ao alterar visibilidade.');
                          }
                        };

                        return (
                          <div data-settings-tab="visibilidade"
                            className={
                              'bg-slate-950/60 p-6 rounded-2xl border border-slate-800 space-y-4'
                            }
                          >
                            {[
                              <div key="k2885-31"
                                className={'flex items-center justify-between'}
                              >
                                {[
                                  <div key="k2889-35">
                                    {[
                                      <p key="k2891-39"
                                        className={
                                          'text-[10px] font-black text-amber-400 uppercase tracking-widest'
                                        }
                                      >
                                        {'Visibilidade no Painel Principal'}
                                      </p>,
                                      <p key="k2898-39"
                                        className={
                                          'text-[9px] text-slate-400 mt-0.5'
                                        }
                                      >
                                        {isPublic
                                          ? 'Campanha pública: qualquer visitante vê o card na Landing.'
                                          : 'Campanha oculta: apenas jogadores que digitarem o ID ou já estiverem na sala entram.'}
                                      </p>,
                                    ]}
                                  </div>,
                                  <span key="k2909-35"
                                    className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border ${
                                      isPublic
                                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                        : 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                                    }`}
                                  >
                                    {isPublic
                                      ? '🌐 Pública'
                                      : '👁️‍🗨️ Privada / Oculta'}
                                  </span>,
                                ]}
                              </div>,

                              <div key="k2923-31" className={'flex gap-2'}>
                                {[
                                  <button key="k2925-35"
                                    onClick={() =>
                                      updateCampaignVisibility(true)
                                    }
                                    className={`flex-1 py-2.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5 ${
                                      isPublic
                                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-800 hover:text-white'
                                    }`}
                                  >
                                    {['🌐', 'Tornar Pública']}
                                  </button>,

                                  <button key="k2938-35"
                                    onClick={() =>
                                      updateCampaignVisibility(false)
                                    }
                                    className={`flex-1 py-2.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5 ${
                                      !isPublic
                                        ? 'bg-purple-600 text-white border-purple-500 shadow-md'
                                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-800 hover:text-white'
                                    }`}
                                  >
                                    {['👁️‍🗨️', 'Tornar Privada (Oculta)']}
                                  </button>,
                                ]}
                              </div>,
                            ]}
                          </div>
                        );
                      })(),

                      <div key="k2957-23"
                        className={
                          'bg-slate-950/60 p-6 rounded-2xl border border-slate-800 space-y-4'
                        }
                      >
                        {[
                          <div key="k2963-27" className={'flex items-center justify-between'}>
                            {[
                              <div key="k2965-31">
                                {[
                                  <p key="k2967-35"
                                    className={
                                      'text-[10px] font-black text-amber-400 uppercase tracking-widest'
                                    }
                                  >
                                    {'Proteção por Senha da Sala (Jogadores)'}
                                  </p>,
                                  <p key="k2974-35"
                                    className={
                                      'text-[9px] text-slate-400 mt-0.5'
                                    }
                                  >
                                    {sessionState.roomPassword
                                      ? 'Sala protegida: jogadores devem digitar a senha para entrar.'
                                      : 'Entrada livre: jogadores entram com 1 clique sem senha.'}
                                  </p>,
                                ]}
                              </div>,
                              <span key="k2985-31"
                                className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border ${
                                  sessionState.roomPassword
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                }`}
                              >
                                {sessionState.roomPassword
                                  ? '🔒 Com Senha'
                                  : '🌐 Sem Senha'}
                              </span>,
                            ]}
                          </div>,

                          <div key="k2999-27" className={'flex gap-2'}>
                            {[
                              <input
                                id={'room-pass-input-unique'}
                                type={'password'}
                                placeholder={
                                  sessionState.roomPassword
                                    ? 'Digite nova senha da sala...'
                                    : 'Digite para definir uma senha...'
                                }
                                key={'room-pass-' + currentAppId + '-' + (sessionState.roomPassword ? 'set' : 'unset')}
                                defaultValue=""
                                className={
                                  'flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-amber-500/50'
                                }
                              />,
                              <button key="k3015-31"
                                onClick={async () => {
                                  const input = document.getElementById(
                                    'room-pass-input-unique'
                                  );
                                  const pass = (input?.value || '').trim();
                                  if (!pass) {
                                    alert(
                                      'Digite uma senha para salvar. Para tirar a senha da sala, use o botão Remover Senha.',
                                    );
                                    return;
                                  }
                                  const __pwSet=await setRoomPasswordOnServer(currentAppId,pass); if(!__pwSet.ok){alert('Nao foi possivel gravar a senha no servidor. Faca login (nao visitante) e tente apos o deploy do Worker.');return;} await updateSessionState({ hasPassword: !!pass,
                                  });
                                  try {
                                    await updateCampaignListEntry(currentAppId, { hasPassword: true }, {
                                      id: currentAppId,
                                      name: (campaigns || []).find((c) => c.id === currentAppId)?.name || currentAppId,
                                    });
                                  } catch (err) {
                                    console.error(
                                      'Erro ao sincronizar diretório global:',
                                      err
                                    );
                                  }
                                  alert(
                                    pass
                                      ? 'Senha da sala definida e ativada!'
                                      : 'Senha removida! A sala agora é de entrada livre.'
                                  );
                                }}
                                className={
                                  'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2 rounded-xl text-[10px] uppercase transition-all'
                                }
                              >
                                {'Salvar'}
                              </button>,
                              (sessionState.hasPassword || sessionState.roomPassword) && (
                                <button
                                  onClick={async () => {
                                    if (
                                      !confirm(
                                        'Deseja desligar a senha e tornar esta sala pública e sem senha?'
                                      )
                                    )
                                      return;
                                    await setRoomPasswordOnServer(currentAppId,''); await updateSessionState({ hasPassword: false,
                                    });
                                    try {
                                      await updateCampaignListEntry(currentAppId, { hasPassword: false }, {
                                        id: currentAppId,
                                        name: (campaigns || []).find((c) => c.id === currentAppId)?.name || currentAppId,
                                      });
                                    } catch (err) {
                                      console.error(err);
                                    }
                                    const input = document.getElementById(
                                      'room-pass-input-unique'
                                    );
                                    if (input) input.value = '';
                                    alert(
                                      'Senha desativada! Sala agora não requer senha dos jogadores.'
                                    );
                                  }}
                                  className={
                                    'bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/40 font-black px-3 py-2 rounded-xl text-[10px] uppercase transition-all'
                                  }
                                >
                                  {'Desligar Senha'}
                                </button>
                              ),
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div key="k3091-23"
                        className={
                          'bg-slate-950/60 p-6 rounded-2xl border border-amber-500/30 space-y-3'
                        }
                      >
                        {[
                          <div key="k3097-27" className={'flex items-center justify-between'}>
                            {[
                              <div key="k3099-31">
                                {[
                                  <p key="k3101-35"
                                    className={
                                      'text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5'
                                    }
                                  >
                                    {[
                                      <span key="k3107-39">{'👑'}</span>,
                                      'Mestre Desta Campanha (Sessão Automática)',
                                    ]}
                                  </p>,
                                  <p key="k3111-35"
                                    className={
                                      'text-[9px] text-slate-400 mt-0.5'
                                    }
                                  >
                                    {
                                      'Seu acesso de Mestre está ativo e lembrado neste navegador. Você entra direto sem precisar digitar a senha novamente.'
                                    }
                                  </p>,
                                ]}
                              </div>,
                              onDisconnectMaster && (
                                <button
                                  onClick={() => {
                                    if (
                                      confirm(
                                        'Deseja desconectar sua credencial de Mestre deste navegador? Na próxima vez, será necessário digitar a senha de Mestre.'
                                      )
                                    ) {
                                      onDisconnectMaster();
                                    }
                                  }}
                                  className={
                                    'px-3 py-1.5 bg-slate-900 hover:bg-red-950/50 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-500/40 rounded-xl text-[9px] font-black uppercase transition-all'
                                  }
                                >
                                  {'Desconectar Mestre'}
                                </button>
                              ),
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div key="k3145-23"
                        className={
                          'bg-slate-950/50 p-6 rounded-2xl border border-slate-800'
                        }
                      >
                        {[
                          <p key="k3151-27"
                            className={
                              'text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1'
                            }
                          >
                            {'Alterar Senha de Mestre'}
                          </p>,
                          <p key="k3158-27" className={'text-[9px] text-slate-400 mb-4'}>
                            {
                              'Senha usada para autenticar novos mestres ou computadores nesta sala.'
                            }
                          </p>,
                          <div key="k3163-27" className={'flex gap-2'}>
                            {[
                              <input key="k3165-31"
                                id={'master-pass-input'}
                                type={'password'}
                                autoComplete={'new-password'}
                                placeholder={'Nova Senha de Mestre...'}
                                className={
                                  'flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-amber-500/50'
                                }
                              />,
                              <button key="k3174-31"
                                onClick={() => {
                                  const pass =
                                    document.getElementById(
                                      'master-pass-input'
                                    ).value;
                                  if (pass) {
                                    updateMasterPassword(pass);
                                    alert(
                                      'Senha de MESTRE atualizada com sucesso!'
                                    );
                                    document.getElementById(
                                      'master-pass-input'
                                    ).value = '';
                                  }
                                }}
                                className={
                                  'bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all'
                                }
                              >
                                {'Salvar'}
                              </button>,
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div key="k3201-23" className={'border-t border-slate-800 pt-8'}>
                        {[
                          <h3 key="k3203-27"
                            className={
                              'text-red-500 font-black uppercase text-[10px] tracking-widest mb-4'
                            }
                          >
                            {'☢️ Zona de Perigo'}
                          </h3>,
                          <button key="k3210-27"
                            onClick={() => deleteCampaign(currentAppId)}
                            className={
                              'w-full bg-red-900/20 hover:bg-red-600 text-red-500 hover:text-white font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest transition-all border border-red-500/30'
                            }
                          >
                            {'🗑️ Apagar Campanha Permanentemente'}
                          </button>,
                        ]}
                      </div>,

                      <button key="k3221-23"
                        onClick={() => setShowSettings(false)}
                        className={
                          'w-full bg-slate-800 hover:bg-slate-700 text-slate-400 font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest transition-all'
                        }
                      >
                        {'Voltar'}
                      </button>,
                    ]}
                  </div>,
                ]}
              </div>,
            <div key="settings-footer" className={'flex justify-end gap-3 pt-4 mt-4 border-t border-white/10 shrink-0'}>{[<button key="settings-close" onClick={() => setShowSettings(false)} className={'px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase tracking-wider'}>{'Fechar'}</button>]}</div>,
        ]}
          </div>
        ),

        // --- BARRA DE AÇÕES EM MASSA ---
        selectedChars.length > 0 && (
          <div
            key={'bulk-actions-bar'}
            className={
              'fixed bottom-10 left-1/2 -translate-x-1/2 z-[400] bg-slate-900/95 backdrop-blur-xl border border-amber-500/50 p-4 rounded-[2rem] shadow-3xl animate-slide-up flex flex-wrap items-center justify-center gap-6'
            }
          >
            {[
              <div key="k3246-15"
                className={
                  'px-4 border-r border-slate-800 flex flex-col items-center'
                }
              >
                {[
                  <span key="k3252-19"
                    className={
                      'text-[8px] font-black text-slate-500 uppercase tracking-widest'
                    }
                  >
                    {'Selecionados'}
                  </span>,
                  <span key="k3259-19"
                    className={'text-lg font-black text-amber-500'}
                  >{`${selectedChars.length} Heróis`}</span>,
                ]}
              </div>,
              <div key="k3264-15" className={'flex gap-2'}>
                {[
                  <button key="k3266-19"
                    onClick={() => {
                      const val = prompt(
                        'Valor de DANO para aplicar a todos selecionados:'
                      );
                      if (val) {
                        const damage = parseInt(val);
                        selectedChars.forEach((name) =>
                          updateCharacterHP(name, -damage)
                        );
                        AudioManager.play('damage');
                        setSelectedChars([]);
                      }
                    }}
                    className={
                      'bg-red-950 border border-red-500/30 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-red-400 hover:bg-red-600 hover:text-white transition-all'
                    }
                  >
                    {'💥 Dano em Massa'}
                  </button>,
                  <button key="k3286-19"
                    onClick={() => {
                      const val = prompt(
                        'Valor de CURA para aplicar a todos selecionados:'
                      );
                      if (val) {
                        const heal = parseInt(val);
                        selectedChars.forEach((name) =>
                          updateCharacterHP(name, heal)
                        );
                        AudioManager.play('heal');
                        setSelectedChars([]);
                      }
                    }}
                    className={
                      'bg-emerald-950 border border-emerald-500/30 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all'
                    }
                  >
                    {'✨ Cura em Massa'}
                  </button>,
                  <button key="k3306-19"
                    onClick={() => {
                      const val = prompt('Quanto de XP para todos?');
                      if (val) {
                        selectedChars.forEach((name) =>
                          updateCharacterXP(name, val)
                        );
                        setSelectedChars([]);
                      }
                    }}
                    className={
                      'bg-purple-950 border border-purple-500/30 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-purple-400 hover:bg-purple-600 hover:text-white transition-all'
                    }
                  >
                    {'💎 Dar XP'}
                  </button>,
                  <button key="k3322-19"
                    onClick={() => setSelectedChars([])}
                    className={
                      'bg-slate-800 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:bg-slate-700 transition-all'
                    }
                  >
                    {'Cancelar'}
                  </button>,
                ]}
              </div>,
            ]}
          </div>
        ),
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const MasterView = React.memo(MasterViewBase);

