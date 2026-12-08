import React from 'react';
// js/components/LandingView.js
import { OnboardingModal } from './OnboardingModal.js';
import { parseImageUrl } from '../utils.js';

export function LandingView({
  campaigns = [],
  currentAppId,
  setCurrentAppId,
  createNewCampaign,
  importCampaign,
  onEnterRoom,
  onSync,
  user = null,
  userProfile = null,
  onOpenAuth,
  onLogout,
  onClaimMaster,
  onRequestAccess,
  onSelectHeroDirectly,
  onBackToShowcase,
  onOpenPatchNotes,
}) {
  const el = React.createElement;
  const { useState, useEffect, useRef } = React;
  const [activeTab, setActiveTab] = useState('campaigns'); // 'campaigns' ou 'my-heroes'
  const [isCreating, setIsCreating] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinCampId, setJoinCampId] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [passwordModalCamp, setPasswordModalCamp] = useState(null); // Campanha aguardando senha ao clicar
  const [enteredPassword, setEnteredPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return localStorage.getItem('has_seen_onboarding_tour_v1') !== 'true';
  });
  const titleClickCountRef = useRef(0);
  const titleClickTimerRef = useRef(null);

  const isAnonymous = !user || user.isAnonymous;
  const isMaster = userProfile?.isGlobalMaster || false;
  const myCharacters = userProfile?.myCharacters || [];

  // Atalho Secreto no Teclado: Ctrl + Shift + M para reivindicar Chave Mestra
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'm'
      ) {
        e.preventDefault();
        onClaimMaster?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClaimMaster]);

  // Gatilho secreto: 3 cliques rápidos no título da Landing abrem o prompt de Chave Mestra
  const handleSecretTitleClick = () => {
    titleClickCountRef.current += 1;
    if (titleClickTimerRef.current) clearTimeout(titleClickTimerRef.current);
    if (titleClickCountRef.current >= 3) {
      titleClickCountRef.current = 0;
      onClaimMaster?.();
    } else {
      titleClickTimerRef.current = setTimeout(() => {
        titleClickCountRef.current = 0;
      }, 800);
    }
  };

  const handleCopyId = (e, id) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Agrupa heróis por campanha
  const heroesByCampaign = myCharacters.reduce((acc, hero) => {
    const cId = hero.campaignId || 'rpg-default';
    if (!acc[cId]) {
      acc[cId] = {
        campaignId: cId,
        campaignName: hero.campaignName || 'Campanha Desconhecida',
        heroes: [],
      };
    }
    acc[cId].heroes.push(hero);
    return acc;
  }, {});

  // Filtra campanhas visíveis:
  // - Master Global vê todas as salas (públicas e privadas).
  // - Usuários comuns/visitantes veem todas as campanhas públicas (isPublic !== false).
  // - Salas privadas só aparecem para quem já possui herói nela ou pelo Mestre.
  const visibleCampaigns = campaigns.filter((camp) => {
    if (isMaster) return true;
    const userHasChar = myCharacters.some((h) => h.campaignId === camp.id);
    if (userHasChar) return true;
    return camp.isPublic !== false;
  });

  return el(
    'div',
    {
      className:
        'min-h-screen bg-slate-950 flex flex-col items-center justify-start p-4 md:p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/15 via-slate-950 to-slate-950 relative overflow-x-hidden text-slate-100',
    },
    [
      // Brilho místico de fundo
      el('div', {
        key: 'ambient-glow-1',
        className:
          'absolute -top-40 -left-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none',
      }),
      el('div', {
        key: 'ambient-glow-2',
        className:
          'absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none',
      }),

      // --- BARRA SUPERIOR DE CONTA & PERFIL DO USUÁRIO ---
      el(
        'header',
        {
          key: 'user-bar',
          className:
            'w-full max-w-5xl bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-3 md:px-6 md:py-3.5 mb-8 flex flex-wrap items-center justify-between gap-4 shadow-2xl relative z-20',
        },
        [
          // Identificação do Usuário
          el('div', { className: 'flex items-center gap-3.5' }, [
            el(
              'div',
              {
                className:
                  'w-11 h-11 rounded-2xl bg-slate-800 border border-amber-500/40 flex items-center justify-center text-xl overflow-hidden shadow-inner flex-shrink-0',
              },
              user?.photoURL || userProfile?.photoURL
                ? el('img', {
                    src: parseImageUrl(user?.photoURL || userProfile?.photoURL),
                    className: 'w-full h-full object-cover',
                  })
                : isMaster
                  ? '👑'
                  : '👤'
            ),

            el('div', { className: 'text-left' }, [
              el('div', { className: 'flex items-center gap-2' }, [
                el(
                  'h3',
                  {
                    className:
                      'text-sm md:text-base font-black text-white leading-tight uppercase tracking-tight',
                  },
                  isAnonymous
                    ? 'Convidado (Visitante)'
                    : user.displayName ||
                        user.email?.split('@')[0] ||
                        'Aventureiro'
                ),
                isMaster
                  ? el(
                      'span',
                      {
                        className:
                          'text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shadow-sm flex items-center gap-1',
                      },
                      ['👑', 'Master Global']
                    )
                  : !isAnonymous &&
                    el(
                      'span',
                      {
                        className:
                          'text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/40',
                      },
                      'Jogador'
                    ),
              ]),
              el(
                'p',
                {
                  className:
                    'text-[10px] text-slate-400 font-medium truncate max-w-[200px] md:max-w-xs',
                },
                isAnonymous
                  ? 'Faça login para salvar seus personagens permanentemente'
                  : user.email
              ),
            ]),
          ]),

          // Botões de Ação da Conta
          el('div', { className: 'flex items-center gap-2 flex-wrap' }, [
            // Botão de Como Usar (Tutorial Interativo)
            el(
              'button',
              {
                onClick: () => setShowOnboarding(true),
                className:
                  'px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm hover:scale-105 active:scale-95',
                title: 'Ver passo a passo de como usar o VTT',
              },
              [
                el('span', null, '🧭'),
                el('span', { className: 'hidden sm:inline' }, 'Como'),
                'Usar',
              ]
            ),

            // Botão de Patch Notes
            onOpenPatchNotes &&
              el(
                'button',
                {
                  onClick: onOpenPatchNotes,
                  className:
                    'px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm hover:scale-105 active:scale-95',
                  title: 'Ver notas de atualização e novidades',
                },
                [
                  el('span', null, '📜'),
                  el('span', { className: 'hidden sm:inline' }, 'Patch'),
                  'Notes',
                ]
              ),

            // Botão Login / Criar Conta (se for anônimo)
            isAnonymous
              ? el(
                  'button',
                  {
                    onClick: onOpenAuth,
                    className:
                      'px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2',
                  },
                  [el('span', null, '🔐'), 'Entrar / Criar Conta']
                )
              : el(
                  'button',
                  {
                    onClick: onLogout,
                    className:
                      'px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-500/40 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5',
                    title: 'Sair da conta atual',
                  },
                  [el('span', null, '🚪'), 'Sair']
                ),
          ]),
        ]
      ),

      // --- CONTEÚDO PRINCIPAL ---
      el(
        'main',
        {
          key: 'main-hub',
          className: 'max-w-5xl w-full flex flex-col gap-8 relative z-10',
        },
        [
          // Header e Seletor de Abas
          el(
            'div',
            {
              className:
                'flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4',
            },
            [
              el(
                'div',
                {
                  onClick: handleSecretTitleClick,
                  className: 'cursor-pointer select-none',
                  title: 'Painel de Aventuras',
                },
                [
                  el(
                    'div',
                    {
                      className:
                        'inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-500/10 rounded-full border border-amber-500/30 mb-2',
                    },
                    [
                      el('span', {
                        className:
                          'w-2 h-2 rounded-full bg-amber-400 animate-pulse',
                      }),
                      el(
                        'span',
                        {
                          className:
                            'text-amber-400 text-xs font-black uppercase tracking-widest',
                        },
                        'VTT RPG SYSTEM v3.5'
                      ),
                    ]
                  ),
                  el(
                    'h1',
                    {
                      className:
                        'text-3xl md:text-5xl font-black text-white italic uppercase tracking-tighter',
                    },
                    [
                      'Painel de ',
                      el(
                        'span',
                        {
                          className:
                            'bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent',
                        },
                        'Aventuras'
                      ),
                    ]
                  ),
                ]
              ),

              // Abas Modernas (Campanhas vs Meus Personagens)
              el(
                'div',
                {
                  className:
                    'flex p-1 bg-slate-900 border border-slate-800 rounded-2xl self-start sm:self-auto',
                },
                [
                  el(
                    'button',
                    {
                      onClick: () => setActiveTab('campaigns'),
                      className: `px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
                        activeTab === 'campaigns'
                          ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                          : 'text-slate-400 hover:text-white'
                      }`,
                    },
                    [
                      el('span', null, '🏰'),
                      'Campanhas',
                      el(
                        'span',
                        {
                          className: `text-[10px] px-1.5 py-0.2 rounded-md ${activeTab === 'campaigns' ? 'bg-slate-900/30 text-slate-950' : 'bg-slate-800 text-slate-400'}`,
                        },
                        visibleCampaigns.length
                      ),
                    ]
                  ),
                  el(
                    'button',
                    {
                      onClick: () => setActiveTab('my-heroes'),
                      className: `px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
                        activeTab === 'my-heroes'
                          ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                          : 'text-slate-400 hover:text-white'
                      }`,
                    },
                    [
                      el('span', null, '👤'),
                      'Meus Heróis',
                      el(
                        'span',
                        {
                          className: `text-[10px] px-1.5 py-0.2 rounded-md ${activeTab === 'my-heroes' ? 'bg-slate-900/30 text-slate-950' : 'bg-slate-800 text-slate-400'}`,
                        },
                        myCharacters.length
                      ),
                    ]
                  ),
                ]
              ),
            ]
          ),

          // ================= ABA 1: CAMPANHAS =================
          activeTab === 'campaigns' &&
            el(
              'div',
              { key: 'tab-campaigns', className: 'space-y-6 animate-fade-in' },
              [
                // Barra de Ações Rápidas de Campanha
                el(
                  'div',
                  {
                    className:
                      'flex flex-wrap items-center justify-between gap-3 bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80',
                  },
                  [
                    el(
                      'p',
                      { className: 'text-xs font-bold text-slate-400' },
                      isMaster
                        ? '👑 Visualização Master Global: Você possui acesso irrestrito a todas as salas do servidor.'
                        : 'Selecione uma campanha para entrar ou insira o ID de uma nova sala.'
                    ),
                    el('div', { className: 'flex items-center gap-2' }, [
                      el(
                        'button',
                        {
                          onClick: () => setIsJoinModalOpen(true),
                          className:
                            'p-2.5 px-4 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-500/30 hover:border-indigo-500/60 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm',
                        },
                        ['📥', 'Entrar por ID / Senha']
                      ),
                      el(
                        'button',
                        {
                          onClick: () => setIsCreating(true),
                          className:
                            'p-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20',
                        },
                        ['✨', '+ Nova Campanha']
                      ),
                    ]),
                  ]
                ),

                // Grid de Campanhas
                el(
                  'div',
                  {
                    className:
                      'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6',
                  },
                  [
                    ...visibleCampaigns.map((camp) => {
                      const isCurrent = currentAppId === camp.id;
                      // Conta quantos heróis o usuário tem nessa sala
                      const userHeroesInCamp = myCharacters.filter(
                        (h) => h.campaignId === camp.id
                      );

                      const handleCardClick = () => {
                        if (camp.hasPassword) {
                          setPasswordModalCamp(camp);
                          setEnteredPassword('');
                          setPasswordError('');
                        } else {
                          onEnterRoom(camp.id);
                        }
                      };

                      return el(
                        'div',
                        {
                          key: camp.id,
                          onClick: handleCardClick,
                          className: `relative overflow-hidden bg-slate-900/80 hover:bg-slate-900 border rounded-3xl p-5 md:p-6 transition-all duration-300 shadow-xl flex flex-col justify-between group cursor-pointer hover:border-amber-500/70 hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_20px_50px_rgba(245,158,11,0.2)] ${
                            isCurrent
                              ? 'border-amber-500/80 shadow-[0_0_35px_rgba(245,158,11,0.25)] ring-1 ring-amber-500/50 bg-gradient-to-b from-amber-950/20 to-slate-900'
                              : 'border-white/10 hover:border-slate-700'
                          }`,
                        },
                        [
                          // Imagem de Fundo / Banner da Campanha
                          camp.imageUrl &&
                            el(
                              'div',
                              {
                                className:
                                  'absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-3xl',
                              },
                              [
                                el('img', {
                                  src: parseImageUrl(camp.imageUrl),
                                  className:
                                    'w-full h-full object-cover opacity-20 group-hover:opacity-40 group-hover:scale-105 transition-all duration-500 filter brightness-90',
                                }),
                                el('div', {
                                  className:
                                    'absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/40',
                                }),
                              ]
                            ),

                          // Efeito de brilho de gradiente no topo do card ao passar o mouse
                          el('div', {
                            className:
                              'absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10',
                          }),

                          el('div', { className: 'relative z-10' }, [
                            el(
                              'div',
                              {
                                className:
                                  'flex justify-between items-start mb-3',
                              },
                              [
                                camp.imageUrl
                                  ? el(
                                      'div',
                                      {
                                        className: `w-12 h-12 rounded-2xl overflow-hidden border transition-all duration-300 group-hover:scale-110 shrink-0 shadow-lg ${
                                          isCurrent
                                            ? 'border-amber-400 shadow-amber-500/20'
                                            : 'border-slate-700 group-hover:border-amber-500/40'
                                        }`,
                                      },
                                      el('img', {
                                        src: parseImageUrl(camp.imageUrl),
                                        className: 'w-full h-full object-cover',
                                      })
                                    )
                                  : el(
                                      'div',
                                      {
                                        className: `w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border transition-all duration-300 group-hover:scale-110 ${
                                          isCurrent
                                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-inner'
                                            : 'bg-slate-800/80 text-slate-400 border-slate-700 group-hover:border-amber-500/30'
                                        }`,
                                      },
                                      camp.id === 'rpg-default' ? '⚔️' : '🏰'
                                    ),

                                el(
                                  'div',
                                  {
                                    className:
                                      'flex flex-wrap items-center gap-1.5 justify-end',
                                  },
                                  [
                                    camp.isPublic === false &&
                                      el(
                                        'span',
                                        {
                                          className:
                                            'text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-purple-950/40 text-purple-300 border border-purple-500/30 flex items-center gap-1 shadow-sm',
                                          title:
                                            'Campanha Oculta do Hub Público',
                                        },
                                        ['👁️‍🗨️', 'Oculta']
                                      ),

                                    camp.hasPassword
                                      ? el(
                                          'span',
                                          {
                                            className:
                                              'text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1 shadow-sm',
                                            title:
                                              'Campanha Protegida por Senha',
                                          },
                                          ['🔒', 'Com Senha']
                                        )
                                      : el(
                                          'span',
                                          {
                                            className:
                                              'text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 shadow-sm',
                                            title: 'Entrada Livre (Sem Senha)',
                                          },
                                          ['🌐', 'Aberta']
                                        ),

                                    el(
                                      'span',
                                      {
                                        className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border ${
                                          camp.id === 'rpg-default'
                                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                            : 'bg-slate-800 text-slate-400 border-slate-700'
                                        }`,
                                      },
                                      camp.id === 'rpg-default'
                                        ? 'Oficial'
                                        : 'Campanha'
                                    ),
                                  ]
                                ),
                              ]
                            ),

                            el(
                              'h3',
                              {
                                className:
                                  'text-lg font-black text-white group-hover:text-amber-400 transition-colors uppercase tracking-tight line-clamp-1 mt-1',
                              },
                              camp.name
                            ),

                            el(
                              'div',
                              { className: 'flex items-center gap-2 mt-1.5' },
                              [
                                el(
                                  'button',
                                  {
                                    onClick: (e) => handleCopyId(e, camp.id),
                                    className:
                                      'text-[10px] font-mono text-slate-400 hover:text-white bg-slate-950/60 px-2 py-0.5 rounded-md border border-slate-800 transition-all flex items-center gap-1 active:scale-95',
                                    title: 'Clique para copiar o ID da sala',
                                  },
                                  [
                                    el(
                                      'span',
                                      { className: 'text-slate-500' },
                                      'ID:'
                                    ),
                                    el(
                                      'span',
                                      { className: 'font-bold' },
                                      camp.id
                                    ),
                                    el(
                                      'span',
                                      { className: 'text-[10px] ml-0.5' },
                                      copiedId === camp.id ? '✅' : '📋'
                                    ),
                                  ]
                                ),
                              ]
                            ),

                            // Indicador de heróis do jogador nesta campanha
                            userHeroesInCamp.length > 0 &&
                              el(
                                'div',
                                {
                                  className:
                                    'mt-3.5 p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex items-center gap-2.5 shadow-sm',
                                },
                                [
                                  el('span', { className: 'text-base' }, '👤'),
                                  el(
                                    'div',
                                    { className: 'flex flex-col text-left' },
                                    [
                                      el(
                                        'span',
                                        {
                                          className:
                                            'text-[10px] font-black text-emerald-300 uppercase tracking-wide leading-tight',
                                        },
                                        `${userHeroesInCamp.length} herói(s) seu(s)`
                                      ),
                                      el(
                                        'span',
                                        {
                                          className:
                                            'text-[9px] text-emerald-400/80 font-medium truncate max-w-[180px]',
                                        },
                                        userHeroesInCamp
                                          .map((h) => h.characterName)
                                          .join(', ')
                                      ),
                                    ]
                                  ),
                                ]
                              ),
                          ]),

                          // Botão Entrar
                          el(
                            'div',
                            {
                              className:
                                'mt-5 pt-3.5 border-t border-slate-800/80 flex items-center justify-between',
                            },
                            [
                              el(
                                'span',
                                {
                                  className:
                                    'text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5',
                                },
                                [
                                  el('span', {
                                    className: `w-2 h-2 rounded-full ${isCurrent ? 'bg-amber-400 animate-ping' : camp.hasPassword ? 'bg-amber-500' : 'bg-emerald-400'}`,
                                  }),
                                  isCurrent
                                    ? 'Sala Selecionada'
                                    : camp.hasPassword
                                      ? 'Requer Senha'
                                      : 'Pronta para Jogar',
                                ]
                              ),
                              el(
                                'button',
                                {
                                  onClick: (e) => {
                                    e.stopPropagation();
                                    handleCardClick();
                                  },
                                  className:
                                    'px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 hover:scale-105 active:scale-95',
                                },
                                [
                                  el('span', null, 'Entrar'),
                                  el('span', null, '▶'),
                                ]
                              ),
                            ]
                          ),
                        ]
                      );
                    }),
                  ]
                ),
              ]
            ),

          // ================= ABA 2: MEUS HERÓIS =================
          activeTab === 'my-heroes' &&
            el(
              'div',
              { key: 'tab-heroes', className: 'space-y-8 animate-fade-in' },
              [
                myCharacters.length === 0
                  ? el(
                      'div',
                      {
                        className:
                          'py-16 text-center bg-slate-900/50 rounded-3xl border border-slate-800 space-y-4',
                      },
                      [
                        el(
                          'div',
                          {
                            className:
                              'w-20 h-20 mx-auto rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-4xl',
                          },
                          '🧙‍♂️'
                        ),
                        el('div', null, [
                          el(
                            'h3',
                            {
                              className:
                                'text-xl font-black text-white uppercase italic tracking-tight',
                            },
                            'Nenhum Herói Vinculado'
                          ),
                          el(
                            'p',
                            {
                              className:
                                'text-xs text-slate-400 max-w-md mx-auto mt-1',
                            },
                            'Quando você criar um herói em uma campanha ou vincular um personagem existente à sua conta, ele aparecerá aqui organizado por sala para acesso rápido!'
                          ),
                        ]),
                        el(
                          'button',
                          {
                            onClick: () => setActiveTab('campaigns'),
                            className:
                              'px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg',
                          },
                          'Explorar Campanhas →'
                        ),
                      ]
                    )
                  : Object.values(heroesByCampaign).map((campGroup) =>
                      el(
                        'div',
                        {
                          key: campGroup.campaignId,
                          className: 'space-y-4',
                        },
                        [
                          // Cabeçalho da Campanha
                          el(
                            'div',
                            {
                              className:
                                'flex items-center justify-between border-b border-slate-800 pb-2',
                            },
                            [
                              el(
                                'div',
                                { className: 'flex items-center gap-2.5' },
                                [
                                  el('span', { className: 'text-xl' }, '🏰'),
                                  el(
                                    'h3',
                                    {
                                      className:
                                        'text-base font-black text-white uppercase tracking-wider',
                                    },
                                    campGroup.campaignName
                                  ),
                                  el(
                                    'span',
                                    {
                                      className:
                                        'text-[10px] font-mono text-slate-500',
                                    },
                                    `(${campGroup.campaignId})`
                                  ),
                                ]
                              ),
                              el(
                                'button',
                                {
                                  onClick: () =>
                                    onEnterRoom(campGroup.campaignId),
                                  className:
                                    'text-[10px] font-black text-amber-500 hover:text-white uppercase tracking-widest transition-colors',
                                },
                                'Abrir Sala →'
                              ),
                            ]
                          ),

                          // Lista de heróis daquela campanha
                          el(
                            'div',
                            {
                              className:
                                'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
                            },
                            campGroup.heroes.map((hero) =>
                              el(
                                'div',
                                {
                                  key: hero.characterName,
                                  className:
                                    'bg-slate-900 border border-white/10 hover:border-amber-500/60 rounded-3xl p-4 transition-all duration-200 shadow-lg flex items-center justify-between gap-3 group',
                                },
                                [
                                  el(
                                    'div',
                                    {
                                      className:
                                        'flex items-center gap-3 min-w-0',
                                    },
                                    [
                                      el(
                                        'div',
                                        {
                                          className:
                                            'w-12 h-12 rounded-2xl bg-slate-800 border border-amber-500/40 flex items-center justify-center text-xl overflow-hidden shadow-inner flex-shrink-0',
                                        },
                                        hero.imageUrl
                                          ? el('img', {
                                              src: parseImageUrl(hero.imageUrl),
                                              className:
                                                'w-full h-full object-cover',
                                            })
                                          : '👤'
                                      ),
                                      el('div', { className: 'min-w-0' }, [
                                        el(
                                          'h4',
                                          {
                                            className:
                                              'text-sm font-black text-white group-hover:text-amber-400 transition-colors uppercase tracking-tight truncate',
                                          },
                                          hero.characterName
                                        ),
                                        el(
                                          'p',
                                          {
                                            className:
                                              'text-[10px] font-bold text-amber-500 uppercase tracking-widest truncate',
                                          },
                                          `${hero.className || 'Aventureiro'} • Nível ${hero.level || '1'}`
                                        ),
                                      ]),
                                    ]
                                  ),
                                  el(
                                    'button',
                                    {
                                      onClick: () =>
                                        onSelectHeroDirectly(
                                          campGroup.campaignId,
                                          hero.characterName
                                        ),
                                      className:
                                        'px-3 py-1.5 rounded-xl bg-amber-500/20 group-hover:bg-amber-500 text-amber-300 group-hover:text-slate-950 font-black text-[10px] uppercase tracking-wider transition-all flex-shrink-0 shadow-sm',
                                    },
                                    'Jogar ▶'
                                  ),
                                ]
                              )
                            )
                          ),
                        ]
                      )
                    ),
              ]
            ),

          // Rodapé minimalista com atalho discreto para o Mestre
          el(
            'footer',
            {
              className:
                'mt-8 pt-4 border-t border-slate-900/80 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-600 select-none',
            },
            [
              el(
                'span',
                null,
                'VTT RPG System • Todas as salas salvas em nuvem'
              ),
              el(
                'button',
                {
                  onClick: onClaimMaster,
                  className:
                    'hover:text-slate-400 transition-colors font-mono flex items-center gap-1.5 opacity-30 hover:opacity-100',
                  title: 'Chave Mestra Global (ou use Ctrl + Shift + M)',
                },
                [
                  el('span', { className: 'text-xs' }, '🗝️'),
                  el('span', null, 'Acesso Master'),
                ]
              ),
            ]
          ),
        ]
      ),

      // ================= MODAL: ENTRAR POR ID OU SOLICITAR ACESSO =================
      isJoinModalOpen &&
        el(
          'div',
          {
            key: 'modal-join',
            className:
              'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in',
            onClick: (e) => {
              if (e.target === e.currentTarget) setIsJoinModalOpen(false);
            },
          },
          [
            el(
              'div',
              {
                className:
                  'bg-slate-900 border border-indigo-500/40 rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-[0_20px_70px_rgba(0,0,0,0.9)] animate-slide-up',
              },
              [
                el('div', { className: 'flex items-center gap-3 mb-6' }, [
                  el(
                    'div',
                    {
                      className:
                        'w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-2xl',
                    },
                    '📥'
                  ),
                  el('div', null, [
                    el(
                      'h3',
                      {
                        className:
                          'text-xl font-black text-white uppercase italic tracking-tighter',
                      },
                      'Entrar em Campanha'
                    ),
                    el(
                      'p',
                      {
                        className:
                          'text-[10px] text-slate-400 font-bold uppercase',
                      },
                      'Por ID da Sala ou Senha'
                    ),
                  ]),
                ]),
                el('div', { className: 'space-y-4 mb-6' }, [
                  el('div', null, [
                    el(
                      'label',
                      {
                        className:
                          'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block',
                      },
                      'ID da Campanha'
                    ),
                    el('input', {
                      type: 'text',
                      value: joinCampId,
                      onChange: (e) => setJoinCampId(e.target.value),
                      placeholder: 'ex: rpg-aventura-maldita',
                      className:
                        'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white font-mono text-sm outline-none transition-colors',
                    }),
                  ]),
                  el('div', null, [
                    el(
                      'label',
                      {
                        className:
                          'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block',
                      },
                      'Senha da Sala (Se houver)'
                    ),
                    el('input', {
                      type: 'password',
                      value: joinPassword,
                      onChange: (e) => setJoinPassword(e.target.value),
                      placeholder: 'Vazio se a sala for pública',
                      className:
                        'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white font-semibold text-sm outline-none transition-colors',
                    }),
                  ]),
                ]),
                el('div', { className: 'space-y-2.5' }, [
                  el(
                    'button',
                    {
                      onClick: () => {
                        if (!joinCampId.trim())
                          return alert('Digite o ID da campanha.');
                        importCampaign(joinCampId.trim(), joinPassword);
                        setIsJoinModalOpen(false);
                      },
                      className:
                        'w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95',
                    },
                    'Entrar na Campanha ▶'
                  ),

                  el(
                    'button',
                    {
                      onClick: () => {
                        if (!joinCampId.trim())
                          return alert(
                            'Digite o ID da campanha para solicitar acesso.'
                          );
                        onRequestAccess(joinCampId.trim());
                        setIsJoinModalOpen(false);
                      },
                      className:
                        'w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 font-black uppercase text-[10px] rounded-xl transition-all',
                    },
                    '✉️ Solicitar Acesso ao Mestre'
                  ),

                  el(
                    'button',
                    {
                      onClick: () => setIsJoinModalOpen(false),
                      className:
                        'w-full py-2 text-slate-500 hover:text-slate-300 font-bold uppercase text-[10px] transition-colors',
                    },
                    'Cancelar'
                  ),
                ]),
              ]
            ),
          ]
        ),

      // ================= MODAL: CRIAR NOVA CAMPANHA =================
      isCreating &&
        el(
          'div',
          {
            key: 'modal-create',
            className:
              'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in',
            onClick: (e) => {
              if (e.target === e.currentTarget) setIsCreating(false);
            },
          },
          [
            el(
              'div',
              {
                className:
                  'bg-slate-900 border border-amber-500/30 rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-[0_20px_70px_rgba(0,0,0,0.9)] animate-slide-up',
              },
              [
                el('div', { className: 'flex items-center gap-3 mb-6' }, [
                  el(
                    'div',
                    {
                      className:
                        'w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl',
                    },
                    '🏰'
                  ),
                  el('div', null, [
                    el(
                      'h3',
                      {
                        className:
                          'text-xl font-black text-white uppercase italic tracking-tighter',
                      },
                      'Nova Campanha'
                    ),
                    el(
                      'p',
                      {
                        className:
                          'text-[10px] text-slate-500 font-bold uppercase',
                      },
                      'Crie um novo reino para sua mesa'
                    ),
                  ]),
                ]),
                el(
                  'form',
                  {
                    onSubmit: (e) => {
                      e.preventDefault();
                      const name = e.target.campName.value;
                      const pass = e.target.campPass.value;
                      if (name) {
                        createNewCampaign(name, pass);
                        setIsCreating(false);
                      }
                    },
                  },
                  [
                    el('div', { className: 'space-y-4 mb-6' }, [
                      el('div', null, [
                        el(
                          'label',
                          {
                            className:
                              'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block',
                          },
                          'Nome da Campanha'
                        ),
                        el('input', {
                          name: 'campName',
                          required: true,
                          placeholder: 'ex: A Maldição de Strahd',
                          className:
                            'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-bold text-sm outline-none transition-colors',
                        }),
                      ]),
                      el('div', null, [
                        el(
                          'label',
                          {
                            className:
                              'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block',
                          },
                          'Senha da Sala (Opcional)'
                        ),
                        el('input', {
                          name: 'campPass',
                          type: 'password',
                          placeholder: 'Vazio para sala aberta',
                          className:
                            'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-bold text-sm outline-none transition-colors',
                        }),
                      ]),
                    ]),
                    el('div', { className: 'flex gap-3' }, [
                      el(
                        'button',
                        {
                          key: 'btn-cancel',
                          type: 'button',
                          onClick: () => setIsCreating(false),
                          className:
                            'flex-1 p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black uppercase text-xs rounded-xl transition-colors',
                        },
                        'Cancelar'
                      ),
                      el(
                        'button',
                        {
                          key: 'btn-create',
                          type: 'submit',
                          className:
                            'flex-1 p-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-95',
                        },
                        'Criar Sala'
                      ),
                    ]),
                  ]
                ),
              ]
            ),
          ]
        ),

      // ================= MODAL: SENHA DA CAMPANHA SELECIONADA =================
      passwordModalCamp &&
        el(
          'div',
          {
            key: 'modal-room-password',
            className:
              'fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in',
            onClick: (e) => {
              if (e.target === e.currentTarget) setPasswordModalCamp(null);
            },
          },
          [
            el(
              'div',
              {
                className:
                  'bg-slate-900 border border-amber-500/40 rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-[0_25px_80px_rgba(0,0,0,0.95)] animate-slide-up',
              },
              [
                el('div', { className: 'flex items-center gap-3.5 mb-6' }, [
                  el(
                    'div',
                    {
                      className:
                        'w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl text-amber-400',
                    },
                    '🔒'
                  ),
                  el('div', null, [
                    el(
                      'h3',
                      {
                        className:
                          'text-lg font-black text-white uppercase italic tracking-tight line-clamp-1',
                      },
                      passwordModalCamp.name
                    ),
                    el(
                      'p',
                      {
                        className:
                          'text-[10px] text-amber-400 font-bold uppercase tracking-wider',
                      },
                      'Sala Protegida por Senha'
                    ),
                  ]),
                ]),

                el(
                  'form',
                  {
                    onSubmit: async (e) => {
                      e.preventDefault();
                      setPasswordError('');
                      const pass = enteredPassword;
                      const res = await onEnterRoom(passwordModalCamp.id, pass);
                      if (res === false) {
                        setPasswordError('Senha incorreta. Tente novamente.');
                      } else {
                        setPasswordModalCamp(null);
                      }
                    },
                  },
                  [
                    el('div', { className: 'space-y-2 mb-6' }, [
                      el(
                        'label',
                        {
                          className:
                            'text-[10px] font-black text-slate-400 uppercase tracking-widest block',
                        },
                        'Digite a Senha da Sala'
                      ),
                      el('input', {
                        type: 'password',
                        autoFocus: true,
                        required: true,
                        value: enteredPassword,
                        onChange: (ev) => {
                          setEnteredPassword(ev.target.value);
                          setPasswordError('');
                        },
                        placeholder: '••••••••',
                        className:
                          'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3.5 text-white font-semibold text-sm outline-none transition-colors text-center tracking-widest',
                      }),
                      passwordError &&
                        el(
                          'p',
                          {
                            className:
                              'text-xs text-red-400 font-bold text-center mt-2 animate-fade-in',
                          },
                          passwordError
                        ),
                    ]),

                    el('div', { className: 'flex gap-2.5' }, [
                      el(
                        'button',
                        {
                          type: 'button',
                          onClick: () => setPasswordModalCamp(null),
                          className:
                            'flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black uppercase text-xs rounded-xl transition-colors',
                        },
                        'Cancelar'
                      ),
                      el(
                        'button',
                        {
                          type: 'submit',
                          className:
                            'flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-95',
                        },
                        'Entrar ▶'
                      ),
                    ]),
                  ]
                ),
              ]
            ),
          ]
        ),

      // ================= MODAL: PASSO A PASSO / ONBOARDING =================
      el(OnboardingModal, {
        key: 'onboarding-modal',
        isOpen: showOnboarding,
        onClose: () => setShowOnboarding(false),
      }),
    ]
  );
}
