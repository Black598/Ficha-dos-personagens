import React from 'react';
// js/components/ModernNavDock.js
const { useState, useEffect, useRef } = React;
const el = React.createElement;

export function ModernNavDock({
  isMaster = false,
  characterName = '',
  characterImageUrl = '',
  characterClass = '',
  onUpdateImage = null,
  onBack,
  onOpenSearch,
  onOpenBattlemap,
  onOpenWorldMap,
  onOpenSpells,
  onOpenManual,
  onOpenLibrary,
  onOpenCrafting,
  onOpenShop,
  onOpenDiceSettings,
  onOpenMentor,
  onOpenAudioSettings,
  // Master specific:
  onOpenWarehouse,
  onOpenVault,
  onOpenSettings,
  onOpenChat,
  hasNewMessage = false,
  onOpenTutorial,
  onOpenBargain,
  onGenerateNPC,
  isShopEnabled = false,
  onToggleShopEnabled,
  // Player specific:
  onToggleTree,
  onOpenThemeModal,
  onOpenPin,
  onRequestDelete,
  onRest,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fecha o menu suspenso ao clicar fora
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  if (isCollapsed) {
    return el(
      'div',
      {
        className:
          'fixed top-3 left-1/2 -translate-x-1/2 z-[400] animate-fade-in',
      },
      [
        el(
          'button',
          {
            onClick: () => setIsCollapsed(false),
            className:
              'bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-500/40 backdrop-blur-xl px-4 py-2 rounded-full flex items-center gap-2 text-xs font-black uppercase tracking-wider shadow-[0_10px_30px_rgba(0,0,0,0.6)] hover:scale-105 transition-all',
          },
          [
            el('span', { className: 'text-base' }, '🧭'),
            el('span', null, 'Menu Rápido'),
            hasNewMessage &&
              el('span', {
                className: 'w-2 h-2 rounded-full bg-red-500 animate-pulse',
              }),
            el(
              'span',
              { className: 'text-[10px] text-slate-400 font-mono ml-1' },
              '▼'
            ),
          ]
        ),
      ]
    );
  }

  return el(
    'header',
    {
      className: `fixed top-2 md:top-3 left-1/2 -translate-x-1/2 z-[400] w-[98%] max-w-6xl transition-all duration-300 pointer-events-none`,
    },
    [
      el(
        'div',
        {
          className: `w-full bg-slate-900/90 hover:bg-slate-900/98 backdrop-blur-2xl border border-white/10 rounded-2xl md:rounded-[2rem] p-2 md:px-4 md:py-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.7)] flex items-center justify-between gap-2 md:gap-3 pointer-events-auto transition-all ${
            isScrolled
              ? 'border-amber-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.9)]'
              : ''
          }`,
        },
        [
          // ESQUERDA: Voltar + Avatar + Perfil
          el(
            'div',
            { className: 'flex items-center gap-2 md:gap-2.5 flex-shrink-0' },
            [
              el(
                'button',
                {
                  onClick: onBack,
                  className:
                    'w-8 h-8 md:w-9 md:h-9 bg-slate-800/80 hover:bg-red-600/20 hover:text-red-400 text-slate-300 rounded-xl border border-white/5 hover:border-red-500/40 flex items-center justify-center text-sm md:text-base transition-all hover:scale-105 active:scale-95 shadow-sm',
                  title: 'Sair / Voltar para Seleção',
                },
                '⬅️'
              ),

              el('div', { className: 'flex items-center gap-2' }, [
                isMaster
                  ? el(
                      'div',
                      {
                        className:
                          'w-8 h-8 md:w-9 md:h-9 rounded-xl bg-purple-950/60 border border-purple-500/50 flex items-center justify-center text-base md:text-lg shadow-inner cursor-default',
                      },
                      '👑'
                    )
                  : el(
                      'div',
                      {
                        onClick: () => {
                          if (onUpdateImage) {
                            const url = prompt(
                              'Cole o link da nova imagem do personagem (URL da Web ou Google Drive):',
                              characterImageUrl || ''
                            );
                            if (url !== null && url.trim()) {
                              onUpdateImage(url.trim());
                            }
                          }
                        },
                        className: `w-8 h-8 md:w-9 md:h-9 rounded-xl overflow-hidden border border-amber-500/40 shadow-inner flex items-center justify-center bg-slate-800 relative group/avatar ${onUpdateImage ? 'cursor-pointer hover:border-amber-400' : ''}`,
                        title: onUpdateImage
                          ? 'Clique para alterar a imagem do personagem'
                          : '',
                      },
                      [
                        characterImageUrl
                          ? el('img', {
                              src: characterImageUrl,
                              className: 'w-full h-full object-cover',
                            })
                          : el(
                              'span',
                              { className: 'text-xs md:text-sm' },
                              '👤'
                            ),
                        onUpdateImage &&
                          el(
                            'div',
                            {
                              className:
                                'absolute inset-0 bg-amber-500/30 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity',
                            },
                            el(
                              'span',
                              {
                                className:
                                  'text-[7px] font-black text-white uppercase tracking-tighter',
                              },
                              'Mudar'
                            )
                          ),
                      ]
                    ),
                el('div', { className: 'hidden sm:block text-left' }, [
                  el(
                    'p',
                    {
                      className:
                        'text-xs md:text-sm font-black text-white leading-tight uppercase tracking-tight truncate max-w-[120px]',
                    },
                    isMaster ? 'Mestre' : characterName || 'Herói'
                  ),
                  el(
                    'p',
                    {
                      className:
                        'text-[9px] font-bold text-amber-500/90 uppercase tracking-widest leading-none truncate max-w-[120px]',
                    },
                    isMaster ? 'Painel DM' : characterClass || 'Aventureiro'
                  ),
                ]),
              ]),
            ]
          ),

          // CENTRO: BARRA DE PESQUISA / COMMAND PALETTE (Ctrl + K)
          el('div', { className: 'flex-1 max-w-xs md:max-w-md mx-1' }, [
            el(
              'button',
              {
                onClick: onOpenSearch,
                className:
                  'w-full bg-slate-950/60 hover:bg-slate-950/90 border border-white/10 hover:border-amber-500/50 px-2.5 md:px-3 py-1.5 md:py-2 rounded-xl md:rounded-2xl flex items-center justify-between text-left transition-all group shadow-inner',
              },
              [
                el('div', { className: 'flex items-center gap-2 min-w-0' }, [
                  el(
                    'span',
                    {
                      className:
                        'text-amber-500 text-xs md:text-sm group-hover:scale-110 transition-transform',
                    },
                    '🔍'
                  ),
                  el(
                    'span',
                    {
                      className:
                        'text-slate-400 group-hover:text-slate-200 text-[11px] md:text-xs font-semibold truncate',
                    },
                    'Buscar magias, monstros, rolar dados...'
                  ),
                ]),
                el(
                  'div',
                  {
                    className:
                      'hidden md:flex items-center gap-1 text-[9px] font-black text-slate-400 bg-slate-900 border border-slate-700/80 px-1.5 py-0.5 rounded-lg flex-shrink-0',
                  },
                  [
                    el('span', null, 'Ctrl'),
                    el('span', null, '+'),
                    el('span', null, 'K'),
                  ]
                ),
              ]
            ),
          ]),

          // DIREITA: BOTÕES RÁPIDOS PRINCIPAIS + MENU SUSPENSO
          el(
            'div',
            {
              className:
                'flex items-center gap-1 md:gap-1.5 flex-shrink-0 relative',
              ref: menuRef,
            },
            [
              // Mapa de Batalha (VTT)
              onOpenBattlemap &&
                el(
                  'button',
                  {
                    onClick: onOpenBattlemap,
                    className:
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm',
                    title: 'Mapa de Batalha (VTT Tático)',
                  },
                  [
                    el('span', { className: 'text-sm md:text-base' }, '🗺️'),
                    el(
                      'span',
                      {
                        className:
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider',
                      },
                      'Mapa'
                    ),
                  ]
                ),

              // Atlas Mundial
              onOpenWorldMap &&
                el(
                  'button',
                  {
                    onClick: onOpenWorldMap,
                    className:
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-sky-950/40 hover:bg-sky-900/60 text-sky-400 border border-sky-500/30 hover:border-sky-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm',
                    title: 'Atlas Global do Mundo',
                  },
                  [
                    el('span', { className: 'text-sm md:text-base' }, '🌍'),
                    el(
                      'span',
                      {
                        className:
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider',
                      },
                      'Atlas'
                    ),
                  ]
                ),

              // Magias Oficiais do Sistema
              onOpenSpells &&
                el(
                  'button',
                  {
                    onClick: onOpenSpells,
                    className:
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 border border-purple-500/30 hover:border-purple-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm',
                    title: 'Grimório de Magias do Sistema',
                  },
                  [
                    el('span', { className: 'text-sm md:text-base' }, '📖'),
                    el(
                      'span',
                      {
                        className:
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider',
                      },
                      'Magias'
                    ),
                  ]
                ),

              // Biblioteca / Bestiário
              onOpenLibrary &&
                el(
                  'button',
                  {
                    onClick: onOpenLibrary,
                    className:
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 text-amber-400 border border-amber-500/30 hover:border-amber-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm',
                    title: 'Biblioteca, Bestiário e Lore',
                  },
                  [
                    el('span', { className: 'text-sm md:text-base' }, '📚'),
                    el(
                      'span',
                      {
                        className:
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider',
                      },
                      'Biblioteca'
                    ),
                  ]
                ),

              // Loja (se habilitada ou Mestre)
              (isMaster || isShopEnabled) &&
                onOpenShop &&
                el(
                  'button',
                  {
                    onClick: onOpenShop,
                    className:
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-yellow-950/40 hover:bg-yellow-900/60 text-yellow-400 border border-yellow-500/30 hover:border-yellow-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm',
                    title: 'Mercado & Loja de Itens',
                  },
                  [
                    el('span', { className: 'text-sm md:text-base' }, '🛒'),
                    el(
                      'span',
                      {
                        className:
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider',
                      },
                      'Loja'
                    ),
                  ]
                ),

              // Sons / Áudio
              onOpenAudioSettings &&
                el(
                  'button',
                  {
                    onClick: onOpenAudioSettings,
                    className:
                      'p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/5 flex items-center justify-center text-sm md:text-base transition-all hover:scale-105 active:scale-95 shadow-sm',
                    title: 'Configurações de Áudio e Som',
                  },
                  '🔊'
                ),

              // BOTÃO DROPDOWN "MAIS OPÇÕES / MENU COMPLETO"
              el('div', { className: 'relative' }, [
                el(
                  'button',
                  {
                    onClick: () => setIsMenuOpen((prev) => !prev),
                    className: `p-2 md:px-3 md:py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-black uppercase tracking-wider transition-all hover:scale-105 active:scale-95 shadow-sm relative ${
                      isMenuOpen
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-amber-500/20'
                        : 'bg-slate-800/80 hover:bg-slate-700 text-amber-400 border-amber-500/30 hover:border-amber-500/60'
                    }`,
                    title: 'Mais Opções e Ferramentas',
                  },
                  [
                    el('span', { className: 'text-sm md:text-base' }, '⚙️'),
                    el(
                      'span',
                      { className: 'hidden md:inline text-[10px]' },
                      'Mais'
                    ),
                    hasNewMessage &&
                      el('span', {
                        className:
                          'w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse absolute -top-1 -right-1 border-2 border-slate-900',
                      }),
                    el(
                      'span',
                      { className: 'text-[9px] font-mono' },
                      isMenuOpen ? '▲' : '▼'
                    ),
                  ]
                ),

                // MENU SUSPENSO (GLASSMORPHIC POPOVER)
                isMenuOpen &&
                  el(
                    'div',
                    {
                      className:
                        'absolute right-0 top-full mt-2 w-64 md:w-72 bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-2 z-[500] animate-slide-up flex flex-col gap-1 overflow-hidden',
                    },
                    [
                      el(
                        'div',
                        {
                          className:
                            'px-3 py-1.5 border-b border-slate-800 flex items-center justify-between',
                        },
                        [
                          el(
                            'span',
                            {
                              className:
                                'text-[9px] font-black uppercase tracking-widest text-slate-400',
                            },
                            isMaster
                              ? 'Ferramentas do Mestre'
                              : 'Ações do Personagem'
                          ),
                          el(
                            'span',
                            { className: 'text-[10px] text-amber-500' },
                            isMaster ? '👑 DM' : '🛡️ Herói'
                          ),
                        ]
                      ),

                      // --- ITENS DE MESTRE ---
                      isMaster && [
                        // Armazém e Arsenal do Mestre
                        onOpenWarehouse &&
                          el(
                            'button',
                            {
                              key: 'opt-warehouse',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenWarehouse();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '📦'),
                              'Armazém de Itens & Imagens',
                            ]
                          ),

                        // Manual de Regras da Campanha
                        onOpenManual &&
                          el(
                            'button',
                            {
                              key: 'opt-manual-master',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenManual();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-500/10 hover:text-indigo-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '📖'),
                              'Manual de Regras (D&D 5e)',
                            ]
                          ),

                        // Chat / Mensagens
                        onOpenChat &&
                          el(
                            'button',
                            {
                              key: 'opt-chat',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenChat();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-purple-500/10 hover:text-purple-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '💬'),
                              'Mensagens da Mesa',
                              hasNewMessage &&
                                el(
                                  'span',
                                  {
                                    className:
                                      'ml-auto px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9px] font-black animate-pulse',
                                  },
                                  'NOVA'
                                ),
                            ]
                          ),

                        // Cofre do Mestre
                        onOpenVault &&
                          el(
                            'button',
                            {
                              key: 'opt-vault',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenVault();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '🔒'),
                              'Cofre do Mestre',
                            ]
                          ),

                        // Configurações da Sala
                        onOpenSettings &&
                          el(
                            'button',
                            {
                              key: 'opt-settings',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenSettings();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '⚙️'),
                              'Configurações da Campanha',
                            ]
                          ),

                        // Barganha do Diabo
                        onOpenBargain &&
                          el(
                            'button',
                            {
                              key: 'opt-bargain-master',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenBargain();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '👿'),
                              'Barganha do Diabo',
                            ]
                          ),

                        // Gerar NPC Rápido
                        onGenerateNPC &&
                          el(
                            'button',
                            {
                              key: 'opt-npc',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onGenerateNPC();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-teal-500/10 hover:text-teal-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '👤'),
                              'Gerar NPC com IA',
                            ]
                          ),

                        // Toggle Loja de Jogadores
                        onToggleShopEnabled &&
                          el(
                            'button',
                            {
                              key: 'opt-toggle-shop',
                              onClick: () => {
                                onToggleShopEnabled();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-between transition-all border-t border-slate-800/80 mt-1 pt-2',
                            },
                            [
                              el(
                                'div',
                                { className: 'flex items-center gap-2' },
                                [
                                  el(
                                    'span',
                                    { className: 'text-base' },
                                    isShopEnabled ? '✅' : '❌'
                                  ),
                                  'Loja para Jogadores',
                                ]
                              ),
                              el(
                                'span',
                                {
                                  className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${isShopEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`,
                                },
                                isShopEnabled ? 'Ativada' : 'Desativada'
                              ),
                            ]
                          ),

                        // Tutorial do Mestre
                        onOpenTutorial &&
                          el(
                            'button',
                            {
                              key: 'opt-tutorial-master',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenTutorial();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-bold flex items-center gap-2.5 transition-all border-t border-slate-800/80 mt-1 pt-2',
                            },
                            [
                              el('span', { className: 'text-base' }, '❓'),
                              'Tutorial do Mestre',
                            ]
                          ),
                      ],

                      // --- ITENS DE JOGADOR / FICHA ---
                      !isMaster && [
                        // Manual de Regras da Campanha
                        onOpenManual &&
                          el(
                            'button',
                            {
                              key: 'opt-manual-player',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenManual();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-500/10 hover:text-indigo-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '📖'),
                              'Manual de Regras (D&D 5e)',
                            ]
                          ),

                        // O Mentor
                        onOpenMentor &&
                          el(
                            'button',
                            {
                              key: 'opt-mentor',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenMentor();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-purple-500/10 hover:text-purple-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '🧠'),
                              'O Mentor (Regras & D&D)',
                            ]
                          ),

                        // Árvore de Talentos
                        onToggleTree &&
                          el(
                            'button',
                            {
                              key: 'opt-tree',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onToggleTree();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '⭐'),
                              'Árvore de Talentos',
                            ]
                          ),

                        // Alquimia & Forja
                        onOpenCrafting &&
                          el(
                            'button',
                            {
                              key: 'opt-crafting',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenCrafting();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-teal-500/10 hover:text-teal-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '🧪'),
                              'Alquimia & Forja',
                            ]
                          ),

                        // Barganha do Diabo
                        onOpenBargain &&
                          el(
                            'button',
                            {
                              key: 'opt-bargain-player',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenBargain();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '👺'),
                              'Barganhas',
                            ]
                          ),

                        // Skins de Dados 3D
                        onOpenDiceSettings &&
                          el(
                            'button',
                            {
                              key: 'opt-dice-skin',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenDiceSettings();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-pink-500/10 hover:text-pink-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '🎲'),
                              'Skins de Dados 3D',
                            ]
                          ),

                        // Tema da Ficha
                        onOpenThemeModal &&
                          el(
                            'button',
                            {
                              key: 'opt-theme',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenThemeModal();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-pink-500/10 hover:text-pink-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '🎨'),
                              'Tema da Ficha',
                            ]
                          ),

                        // Descanso Longo
                        onRest &&
                          el(
                            'button',
                            {
                              key: 'opt-rest',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onRest();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-500/10 hover:text-indigo-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all border-t border-slate-800/80 mt-1 pt-2',
                            },
                            [
                              el('span', { className: 'text-base' }, '💤'),
                              'Descanso Longo',
                            ]
                          ),

                        // Definir PIN
                        onOpenPin &&
                          el(
                            'button',
                            {
                              key: 'opt-pin',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenPin();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '🔒'),
                              'Definir PIN de Bloqueio',
                            ]
                          ),

                        // Ajuda / Tutorial
                        onOpenTutorial &&
                          el(
                            'button',
                            {
                              key: 'opt-tutorial-player',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onOpenTutorial();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-bold flex items-center gap-2.5 transition-all',
                            },
                            [
                              el('span', { className: 'text-base' }, '❓'),
                              'Ajuda / Tutorial',
                            ]
                          ),

                        // Excluir Ficha
                        onRequestDelete &&
                          el(
                            'button',
                            {
                              key: 'opt-delete',
                              onClick: () => {
                                setIsMenuOpen(false);
                                onRequestDelete();
                              },
                              className:
                                'w-full text-left px-3 py-2 rounded-xl hover:bg-red-950/40 text-red-400 hover:text-red-300 text-xs font-bold flex items-center gap-2.5 transition-all border-t border-slate-800/80 mt-1 pt-2',
                            },
                            [
                              el('span', { className: 'text-base' }, '🗑️'),
                              'Solicitar Exclusão da Ficha',
                            ]
                          ),
                      ],
                    ]
                  ),
              ]),

              // Botão de Recolher Barra
              el(
                'button',
                {
                  onClick: () => setIsCollapsed(true),
                  className:
                    'p-2 rounded-xl bg-slate-800/40 hover:bg-slate-800 text-slate-500 hover:text-slate-300 text-xs transition-all',
                  title: 'Recolher Menu Rápido',
                },
                '▲'
              ),
            ]
          ),
        ]
      ),
    ]
  );
}
