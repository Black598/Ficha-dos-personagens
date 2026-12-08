import React from 'react';
// js/components/LoginView.js
import { CharacterCreatorWizard } from './CharacterCreatorWizard.js';
import { GenericCharacterCreatorModal } from './GenericCharacterCreatorModal.js';

export function LoginView({
  allCharacters = [],
  onSelectCharacter,
  onCreateCharacter,
  creatingCharacter,
  isCreating,
  TALENT_TREES,
  iconMap,
  campaigns = [],
  currentAppId,
  setCurrentAppId,
  createNewCampaign,
  importCampaign,
  onBackToLanding,
  onOpenMentor,
  user = null,
  userProfile = null,
  onClaimCharacter,
  onUnclaimCharacter,
}) {
  const el = React.createElement;
  const { useState } = React;

  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
  const [isSystemChoiceModalOpen, setIsSystemChoiceModalOpen] = useState(false);
  const [isGenericCreatorOpen, setIsGenericCreatorOpen] = useState(false);

  const isMaster = userProfile?.isGlobalMaster || false;

  // Componentes de ícone seguros
  const Crown = iconMap?.Crown ? iconMap.Crown({}) : '👑';
  const Users = iconMap?.Users ? iconMap.Users({}) : '👥';
  const Zap = iconMap?.Zap ? iconMap.Zap({}) : '⚡';

  return el(
    'div',
    { className: 'min-h-screen bg-slate-950 text-slate-100 animate-fade-in' },
    // --- HEADER ---
    el(
      'header',
      {
        className:
          'bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 p-4 md:p-6 sticky top-0 z-40',
      },
      el(
        'div',
        {
          className:
            'max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4',
        },
        el(
          'div',
          { className: 'flex items-center gap-4' },
          el(
            'button',
            {
              onClick: onBackToLanding,
              className:
                'p-3 bg-slate-950 border border-slate-800 rounded-2xl hover:bg-slate-800 text-slate-400 hover:text-white transition-all shadow-md',
              title: 'Voltar para o Painel de Campanhas',
            },
            '⬅️'
          ),
          el(
            'div',
            null,
            el('div', { className: 'flex items-center gap-2' }, [
              el(
                'h1',
                {
                  className:
                    'text-2xl md:text-3xl font-black text-white tracking-tighter uppercase italic',
                },
                'Selecione seu Herói'
              ),
              isMaster &&
                el(
                  'span',
                  {
                    className:
                      'text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shadow-sm',
                  },
                  '👑 Master Global'
                ),
            ]),
            el(
              'p',
              {
                className:
                  'text-[10px] text-amber-500 font-bold uppercase tracking-[0.2em] mt-0.5',
              },
              currentAppId.replace('rpg-', '').toUpperCase()
            )
          )
        ),
        el('div', { className: 'flex items-center gap-3' }, [
          el(
            'button',
            {
              onClick: () => onSelectCharacter('mestre'),
              className:
                'bg-purple-950/40 border-2 border-purple-500/60 hover:border-purple-500 rounded-2xl p-3 md:p-4 transition-all group shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95',
            },
            el(
              'span',
              {
                className:
                  'hidden md:inline text-[10px] font-black uppercase text-purple-400',
              },
              'Painel do Mestre'
            ),
            Crown
          ),
          el(
            'button',
            {
              onClick: onOpenMentor,
              className:
                'bg-indigo-600/20 border-2 border-indigo-500/50 hover:border-indigo-500 rounded-2xl p-3 md:p-4 transition-all shadow-lg flex items-center gap-2 animate-pulse-soft hover:scale-105 active:scale-95',
            },
            el(
              'span',
              {
                className:
                  'hidden md:inline text-[10px] font-black uppercase text-indigo-400',
              },
              '🧠 Mentor'
            ),
            el('span', { className: 'text-xl' }, '🧠')
          ),
        ])
      )
    ),

    // --- LISTA DE PERSONAGENS ---
    el(
      'main',
      { className: 'max-w-7xl mx-auto p-4 md:p-6 pb-20' },
      el(
        'div',
        {
          className:
            'flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6',
        },
        [
          el(
            'h2',
            {
              className:
                'text-xl md:text-2xl font-black text-white uppercase tracking-tight italic flex items-center gap-3',
            },
            el('span', { className: 'text-amber-500' }, Users),
            ' Heróis da Campanha'
          ),
          el(
            'p',
            { className: 'text-xs text-slate-400 font-medium' },
            user && !user.isAnonymous
              ? 'Personagens vinculados ficam protegidos e salvos na sua conta.'
              : 'Dica: faça login para vincular seus personagens permanentemente.'
          ),
        ]
      ),

      el(
        'div',
        {
          className:
            'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6',
        },
        // Botão Criar Novo
        el(
          'button',
          {
            onClick: () => setIsSystemChoiceModalOpen(true),
            className:
              'bg-gradient-to-br from-amber-900/40 to-slate-900 border-2 border-dashed border-amber-500/60 rounded-[2rem] p-6 hover:border-amber-500 transition-all h-full min-h-[240px] flex flex-col items-center justify-center gap-4 group shadow-lg cursor-pointer hover:scale-[1.02] active:scale-95',
          },
          el(
            'div',
            {
              className: 'text-4xl group-hover:scale-110 transition-transform',
            },
            '✨'
          ),
          el(
            'p',
            {
              className:
                'text-white font-black uppercase tracking-widest text-center text-sm',
            },
            'Criar',
            el('br'),
            'Novo Herói'
          )
        ),

        // Map de Personagens
        allCharacters.map((char) => {
          if (!char || !char.name) return null;
          if (char.name.toLowerCase() === 'mestre') return null;
          if (char.pendingDeletion) return null;

          const tree = char.selectedTree
            ? TALENT_TREES[char.selectedTree]
            : null;
          const classLabel =
            char.senda || char.sheetData?.info?.Classe || tree?.title;
          const talentsCount = char.unlocked
            ? Object.values(char.unlocked).filter((v) => v > 0).length
            : 0;

          const isOwner =
            user && !user.isAnonymous && char.ownerUid === user.uid;
          const hasOwner = Boolean(char.ownerUid);
          const isOtherUser = hasOwner && !isOwner;
          const isPendingMyClaim =
            char.claimRequest && user && char.claimRequest.uid === user.uid;
          const isPendingOtherClaim =
            char.claimRequest && (!user || char.claimRequest.uid !== user.uid);

          return el(
            'div',
            {
              key: char.name,
              onClick: () => {
                if (isOtherUser) {
                  alert(
                    `Este herói pertence a ${char.ownerName || 'outro aventureiro'} e está bloqueado para seu acesso.`
                  );
                  return;
                }
                onSelectCharacter(char.name);
              },
              className: `relative bg-slate-900 border-2 rounded-[2rem] p-6 transition-all duration-200 h-full min-h-[240px] flex flex-col justify-between group shadow-lg cursor-pointer hover:scale-[1.02] active:scale-95 ${
                isOtherUser
                  ? 'opacity-60 border-slate-800/80 cursor-not-allowed hover:scale-100'
                  : isOwner
                    ? 'border-emerald-500/60 shadow-[0_0_25px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30'
                    : tree
                      ? `${tree.border} hover:shadow-[0_0_40px_rgba(0,0,0,0.6)]`
                      : 'border-slate-800 hover:border-amber-500/50'
              }`,
            },
            [
              el('div', { className: 'text-left' }, [
                el(
                  'div',
                  { className: 'flex justify-between items-start mb-4' },
                  [
                    el(
                      'div',
                      {
                        className: `${tree?.color || 'bg-slate-800'} w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-2xl border border-white/10 group-hover:scale-110 transition-transform overflow-hidden shadow-lg`,
                      },
                      char.imageUrl
                        ? el('img', {
                            src: char.imageUrl,
                            className: 'w-full h-full object-cover',
                          })
                        : char.name[0].toUpperCase()
                    ),
                    el(
                      'div',
                      { className: 'flex flex-col items-end gap-1.5' },
                      [
                        char.pin &&
                          el(
                            'span',
                            {
                              className:
                                'text-amber-500 bg-amber-500/10 p-1.5 rounded-xl border border-amber-500/20 text-xs shadow-sm',
                              title: 'Personagem Protegido por PIN',
                            },
                            '🔒'
                          ),
                        isOwner &&
                          el(
                            'span',
                            {
                              className:
                                'text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
                            },
                            '✨ Seu Herói'
                          ),
                        isOtherUser &&
                          el(
                            'span',
                            {
                              className:
                                'text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-red-950/60 text-red-300 border border-red-800/60 truncate max-w-[120px]',
                              title: `Pertence a ${char.ownerName || char.ownerEmail || 'outro usuário'}`,
                            },
                            `🔒 ${char.ownerName || 'Ocupado'}`
                          ),
                        isPendingMyClaim &&
                          el(
                            'span',
                            {
                              className:
                                'text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse',
                            },
                            '⏳ Aguardando Mestre'
                          ),
                        !hasOwner &&
                          isPendingOtherClaim &&
                          el(
                            'span',
                            {
                              className:
                                'text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-indigo-950/60 text-indigo-300 border border-indigo-700/50',
                            },
                            '⏳ Em Análise'
                          ),
                      ]
                    ),
                  ]
                ),
                el(
                  'h3',
                  {
                    className:
                      'text-lg font-black text-white uppercase tracking-tight mb-1 group-hover:text-amber-400 transition-colors',
                  },
                  char.name
                ),
                el(
                  'p',
                  {
                    className:
                      'text-xs font-bold text-amber-500 uppercase tracking-widest mb-3',
                  },
                  classLabel || '⚠️ Sem classe'
                ),
                el('div', { className: 'flex items-center gap-2 flex-wrap' }, [
                  el(
                    'div',
                    {
                      className:
                        'bg-slate-950/60 px-2 py-1 rounded-lg border border-slate-800/50 w-fit',
                    },
                    el(
                      'p',
                      {
                        className:
                          'text-[10px] text-slate-400 font-bold uppercase',
                      },
                      el(
                        'span',
                        { className: 'inline mr-1 text-amber-500' },
                        Zap
                      ),
                      ` ${talentsCount} Talentos`
                    )
                  ),
                ]),
              ]),

              // Rodapé do card: Ações
              el(
                'div',
                {
                  className:
                    'mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2',
                },
                [
                  // Botão de Vincular / Desvincular / Status
                  isOwner
                    ? el(
                        'button',
                        {
                          onClick: (e) => {
                            e.stopPropagation();
                            onUnclaimCharacter && onUnclaimCharacter(char);
                          },
                          className:
                            'text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-500/30 transition-all flex items-center gap-1 hover:scale-105 active:scale-95',
                          title: 'Desvincular este herói da sua conta',
                        },
                        ['✕', 'Desvincular']
                      )
                    : !hasOwner &&
                        !char.claimRequest &&
                        user &&
                        !user.isAnonymous
                      ? el(
                          'button',
                          {
                            onClick: (e) => {
                              e.stopPropagation();
                              onClaimCharacter(char);
                            },
                            className:
                              'text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 transition-all flex items-center gap-1 shadow-sm hover:scale-105 active:scale-95',
                          },
                          ['🔗', 'Solicitar Vínculo']
                        )
                      : isPendingMyClaim
                        ? el(
                            'span',
                            {
                              className: 'text-[9px] text-amber-400 font-bold',
                            },
                            'Solicitado'
                          )
                        : el(
                            'span',
                            {
                              className:
                                'text-[9px] text-slate-500 uppercase font-bold',
                            },
                            isOtherUser ? 'Bloqueado' : 'Disponível'
                          ),

                  !isOtherUser &&
                    el(
                      'span',
                      {
                        className:
                          'text-amber-500/40 group-hover:text-amber-400 transition-colors text-sm font-bold',
                      },
                      'Jogar ▶'
                    ),
                ]
              ),
            ]
          );
        })
      )
    ),

    // --- MODAL DE ESCOLHA DE SISTEMA DE REGRAS ---
    isSystemChoiceModalOpen &&
      el(
        'div',
        {
          key: 'modal-system-choice',
          className:
            'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in',
          onClick: (e) => {
            if (e.target === e.currentTarget) setIsSystemChoiceModalOpen(false);
          },
        },
        [
          el(
            'div',
            {
              className:
                'bg-slate-900 border-2 border-amber-500/40 rounded-[2.5rem] p-6 md:p-8 max-w-lg w-full shadow-[0_25px_80px_rgba(0,0,0,0.9)] animate-slide-up',
            },
            [
              el('div', { className: 'text-center mb-6' }, [
                el(
                  'div',
                  {
                    className:
                      'w-14 h-14 rounded-3xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-3xl mx-auto mb-3',
                  },
                  '✨'
                ),
                el(
                  'h3',
                  {
                    className:
                      'text-2xl font-black text-white uppercase italic tracking-tight',
                  },
                  'Criar Novo Personagem'
                ),
                el(
                  'p',
                  { className: 'text-xs text-slate-400 font-medium mt-1' },
                  'Qual sistema de RPG você irá jogar nesta ficha?'
                ),
              ]),

              el('div', { className: 'space-y-3 mb-6' }, [
                // Opção 1: D&D 5e (Wizard Completo)
                el(
                  'button',
                  {
                    onClick: () => {
                      setIsSystemChoiceModalOpen(false);
                      onCreateCharacter(null); // Abre o Charactermancer 5e
                    },
                    className:
                      'w-full p-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border-2 border-amber-500/40 hover:border-amber-500 text-left transition-all flex items-center gap-4 group hover:scale-[1.01]',
                  },
                  [
                    el(
                      'div',
                      {
                        className:
                          'w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform',
                      },
                      '🐉'
                    ),
                    el('div', null, [
                      el(
                        'h4',
                        {
                          className:
                            'text-sm font-black text-white group-hover:text-amber-400 uppercase tracking-tight',
                        },
                        'D&D 5ª Edição (2014 & 2024)'
                      ),
                      el(
                        'p',
                        {
                          className:
                            'text-[11px] text-slate-400 leading-tight mt-0.5',
                        },
                        'Charactermancer completo com classes, raças, magias, cálculos de bônus e antecedentes oficiais.'
                      ),
                    ]),
                  ]
                ),

                // Opção 2: Outros Sistemas & Genérico
                el(
                  'button',
                  {
                    onClick: () => {
                      setIsSystemChoiceModalOpen(false);
                      setIsGenericCreatorOpen(true);
                    },
                    className:
                      'w-full p-4 rounded-2xl bg-indigo-950/30 hover:bg-indigo-900/40 border-2 border-indigo-500/40 hover:border-indigo-400 text-left transition-all flex items-center gap-4 group hover:scale-[1.01]',
                  },
                  [
                    el(
                      'div',
                      {
                        className:
                          'w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform',
                      },
                      '📜'
                    ),
                    el('div', null, [
                      el(
                        'h4',
                        {
                          className:
                            'text-sm font-black text-white group-hover:text-indigo-300 uppercase tracking-tight',
                        },
                        'Outros Sistemas / Ficha Livre'
                      ),
                      el(
                        'p',
                        {
                          className:
                            'text-[11px] text-slate-400 leading-tight mt-0.5',
                        },
                        'Ordem Paranormal, Tormenta20, Chamado de Cthulhu, 3D&T ou Sistema Universal Genérico.'
                      ),
                    ]),
                  ]
                ),
              ]),

              el(
                'button',
                {
                  onClick: () => setIsSystemChoiceModalOpen(false),
                  className:
                    'w-full py-2.5 text-slate-500 hover:text-slate-300 font-bold uppercase text-[10px] tracking-wider transition-colors',
                },
                'Cancelar'
              ),
            ]
          ),
        ]
      ),

    // --- MODAL DE FICHA PARA OUTROS SISTEMAS (GENÉRICO) ---
    isGenericCreatorOpen &&
      el(GenericCharacterCreatorModal, {
        onClose: () => setIsGenericCreatorOpen(false),
        onCreate: async (charData) => {
          await onCreateCharacter(charData);
          setIsGenericCreatorOpen(false);
        },
        isCreating,
      }),

    // --- MODAL DE CRIAÇÃO DE PERSONAGEM (CHARACTERMANCER 5E) ---
    creatingCharacter &&
      el(CharacterCreatorWizard, {
        onClose: () => onCreateCharacter(false), // Função para fechar (passando null/false para o estado no app.js)
        onCreate: (name) => onCreateCharacter(name), // Função para realmente criar
        isCreating: isCreating,
      }),

    // --- MODAL DE CRIAÇÃO DE CAMPANHA ---
    isCreatingCampaign &&
      el(
        'div',
        {
          className:
            'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in',
        },
        el(
          'div',
          {
            className:
              'bg-slate-900 border border-slate-700 rounded-3xl p-8 max-w-sm w-full shadow-2xl relative animate-slide-up',
          },
          el(
            'h3',
            {
              className:
                'text-2xl font-black text-white uppercase italic tracking-tighter mb-4',
            },
            'Nova Campanha'
          ),
          el(
            'p',
            { className: 'text-slate-400 text-sm mb-6' },
            'Dê um nome para a nova sala de RPG. Todos que acessarem essa sala terão um novo conjunto de personagens, chat e grimório.'
          ),
          el(
            'form',
            {
              onSubmit: (e) => {
                e.preventDefault();
                const name = e.target.campaignName.value.trim();
                if (name) {
                  createNewCampaign(name);
                  setIsCreatingCampaign(false);
                }
              },
            },
            el('input', {
              name: 'campaignName',
              autoFocus: true,
              placeholder: 'Ex: Cyberpunk 2077',
              className:
                'w-full bg-slate-950 border-2 border-slate-800 rounded-xl p-4 text-white font-bold mb-6 focus:outline-none focus:border-amber-500 transition-colors',
            }),
            el(
              'div',
              { className: 'flex gap-3' },
              el(
                'button',
                {
                  type: 'button',
                  onClick: () => setIsCreatingCampaign(false),
                  className:
                    'flex-1 px-4 py-3 bg-slate-800 text-slate-300 font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-slate-700 transition-colors',
                },
                'Cancelar'
              ),
              el(
                'button',
                {
                  type: 'submit',
                  className:
                    'flex-1 px-4 py-3 bg-amber-600 text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-amber-500 hover:shadow-[0_0_20px_rgba(217,119,6,0.4)] transition-all',
                },
                'Criar Sala'
              )
            )
          )
        )
      )
  );
}
