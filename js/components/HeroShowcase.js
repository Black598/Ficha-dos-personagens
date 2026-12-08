import React from 'react';
// js/components/HeroShowcase.js
// Página inicial do VTT — Carrossel de features + CTA de login

export function HeroShowcase({ onEnter, onOpenAuth, onOpenPatchNotes, user }) {
  const el = React.createElement;
  const { useState, useEffect, useRef } = React;

  const isAnonymous = !user || user.isAnonymous;

  // ──────────────────────────────────────────────
  // SLIDES do carrossel (features do VTT)
  // ──────────────────────────────────────────────
  const FEATURES = [
    {
      id: 'battlemap',
      emoji: '🗺️',
      title: 'Mapa de Batalha VTT',
      subtitle: 'Virtual Tabletop completo',
      description:
        'Tokens arrastaveis, Fog of War dinâmico com Linha de Visão, auras, régua de distância, pings e Modo Cinema em tela cheia. Suporte a múltiplos mapas simultâneos.',
      tags: ['Fog of War', 'Tokens', 'Múltiplos Mapas', 'Modo Cinema'],
      gradient: 'from-indigo-900/80 to-slate-950',
      accent: '#6366f1',
      accentLight: 'text-indigo-300',
      border: 'border-indigo-500/40',
      glow: 'shadow-[0_0_60px_rgba(99,102,241,0.2)]',
      icon: '🗺️',
      preview: [
        { icon: '🎯', label: 'Target Lock Reticle' },
        { icon: '👁️', label: 'Linha de Visão' },
        { icon: '🌫️', label: 'Névoa de Guerra' },
        { icon: '📏', label: 'Régua Tática' },
      ],
    },
    {
      id: 'combat',
      emoji: '⚔️',
      title: 'Combate Avançado',
      subtitle: 'Iniciativa & Automação',
      description:
        'Iniciativa com Drag & Drop, rolagem em massa de NPCs, calculadora de condições com Vantagem/Desvantagem automática, XP em massa e integração com fichas em tempo real.',
      tags: ['Drag & Drop', 'Automação', 'Condições', 'Tempo Real'],
      gradient: 'from-red-950/80 to-slate-950',
      accent: '#ef4444',
      accentLight: 'text-red-300',
      border: 'border-red-500/40',
      glow: 'shadow-[0_0_60px_rgba(239,68,68,0.2)]',
      icon: '⚔️',
      preview: [
        { icon: '🎲', label: 'Iniciativa D&D 5e' },
        { icon: '⚡', label: 'Auto-Condições' },
        { icon: '💀', label: 'Grimório de Almas' },
        { icon: '🎯', label: 'CA Automática' },
      ],
    },
    {
      id: 'sound',
      emoji: '🔊',
      title: 'Soundboard Sincronizado',
      subtitle: 'Imersão sonora para todos',
      description:
        'Músicas de ambiente, SFX instantâneos, suporte a YouTube e upload de áudios customizados com corte por slider. Quando o Mestre toca, toca para todos em tempo real.',
      tags: ['Tempo Real', 'YouTube', 'SFX', 'Upload'],
      gradient: 'from-emerald-950/80 to-slate-950',
      accent: '#10b981',
      accentLight: 'text-emerald-300',
      border: 'border-emerald-500/40',
      glow: 'shadow-[0_0_60px_rgba(16,185,129,0.2)]',
      icon: '🔊',
      preview: [
        { icon: '🎵', label: 'Atmosferas em Loop' },
        { icon: '🎤', label: 'Soundpad do Jogador' },
        { icon: '✂️', label: 'Corte de Áudio' },
        { icon: '📡', label: 'Sync Global' },
      ],
    },
    {
      id: 'weather',
      emoji: '⛈️',
      title: 'Clima & Imersão',
      subtitle: '10 ambientes atmosféricos',
      description:
        'Chuva, Neve, Tempestade com relâmpagos, Fogo, Névoa, Lua de Sangue em órbita, Pétalas, Veneno, Areia e Noite. Efeitos visuais + áudio sincronizados automaticamente.',
      tags: ['10 Climas', 'Relâmpagos', 'Lua de Sangue', 'Multi-Clima'],
      gradient: 'from-sky-950/80 to-slate-950',
      accent: '#0ea5e9',
      accentLight: 'text-sky-300',
      border: 'border-sky-500/40',
      glow: 'shadow-[0_0_60px_rgba(14,165,233,0.2)]',
      icon: '⛈️',
      preview: [
        { icon: '🌧️', label: 'Chuva & Tempestade' },
        { icon: '🌙', label: 'Lua de Sangue' },
        { icon: '🌫️', label: 'Névoa & Noite' },
        { icon: '🌸', label: 'Pétalas & Veneno' },
      ],
    },
    {
      id: 'ai',
      emoji: '🤖',
      title: 'IA Integrada (Gemini)',
      subtitle: 'Assistência com inteligência artificial',
      description:
        'Gere NPCs completos com personalidade, segredos e stats. Alquimia inteligente com receitas, loja com itens únicos, Grimório de Almas com narrativas sombrias e mentor de criação de personagem.',
      tags: ['Gemini AI', 'NPCs', 'Alquimia', 'Mentor'],
      gradient: 'from-purple-950/80 to-slate-950',
      accent: '#a855f7',
      accentLight: 'text-purple-300',
      border: 'border-purple-500/40',
      glow: 'shadow-[0_0_60px_rgba(168,85,247,0.2)]',
      icon: '🤖',
      preview: [
        { icon: '🧙', label: 'Gerador de NPCs' },
        { icon: '🧪', label: 'Alquimia IA' },
        { icon: '🛒', label: 'Loja Dinâmica' },
        { icon: '🎓', label: 'Mentor Criação' },
      ],
    },
    {
      id: 'character',
      emoji: '📜',
      title: 'Ficha Completa D&D 5e',
      subtitle: 'Charactermancer assistido',
      description:
        'Criação de personagem passo a passo com dados do SRD 2014 e One D&D 2024, inventário visual em grid, árvore de talentos, magias com Quick-Cast, perícias automáticas e muito mais.',
      tags: ['SRD 2014', 'One D&D 2024', 'Inventário Visual', 'Magias'],
      gradient: 'from-amber-950/80 to-slate-950',
      accent: '#f59e0b',
      accentLight: 'text-amber-300',
      border: 'border-amber-500/40',
      glow: 'shadow-[0_0_60px_rgba(245,158,11,0.2)]',
      icon: '📜',
      preview: [
        { icon: '🎒', label: 'Inventário em Grid' },
        { icon: '🌳', label: 'Árvore de Talentos' },
        { icon: '🔮', label: 'Grimório & Magias' },
        { icon: '📊', label: 'Ficha Automática' },
      ],
    },
    {
      id: 'worldmap',
      emoji: '🌍',
      title: 'Mapa do Mundo (Atlas)',
      subtitle: 'Exploração e navegação',
      description:
        'Mapa mundi interativo com Pan/Zoom independente, pins de localidade com lore, Fast Travel para abrir o battlemap da região e integração com Google Drive para mapas em HD.',
      tags: ['Pan/Zoom', 'Pins de Lore', 'Fast Travel', 'Google Drive'],
      gradient: 'from-teal-950/80 to-slate-950',
      accent: '#14b8a6',
      accentLight: 'text-teal-300',
      border: 'border-teal-500/40',
      glow: 'shadow-[0_0_60px_rgba(20,184,166,0.2)]',
      icon: '🌍',
      preview: [
        { icon: '📌', label: 'Pins de Localidade' },
        { icon: '✈️', label: 'Fast Travel' },
        { icon: '🖼️', label: 'Mapas em HD' },
        { icon: '📖', label: 'Lore Integrada' },
      ],
    },
    {
      id: 'dice',
      emoji: '🎲',
      title: 'Dados 3D Customizáveis',
      subtitle: 'Skins premium & física real',
      description:
        'Dados 3D com skins de Metal, Cristal e Magma. Color picker livre, trilha de partículas brilhante, persistência local e integração nativa com todas as rolagens do sistema.',
      tags: ['3D Physics', 'Skins Premium', 'Partículas', 'Histórico'],
      gradient: 'from-orange-950/80 to-slate-950',
      accent: '#f97316',
      accentLight: 'text-orange-300',
      border: 'border-orange-500/40',
      glow: 'shadow-[0_0_60px_rgba(249,115,22,0.2)]',
      icon: '🎲',
      preview: [
        { icon: '💎', label: 'Cristal & Metal' },
        { icon: '🔥', label: 'Skins de Magma' },
        { icon: '✨', label: 'Partículas' },
        { icon: '📜', label: 'Histórico de Rolagens' },
      ],
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState('next');
  const autoPlayRef = useRef(null);
  const touchStartX = useRef(null);

  // Auto-play
  useEffect(() => {
    autoPlayRef.current = setInterval(() => {
      goToSlide((prev) => (prev + 1) % FEATURES.length, 'next');
    }, 5000);
    return () => clearInterval(autoPlayRef.current);
  }, [currentSlide]);

  const goToSlide = (indexOrFn, dir = 'next') => {
    if (isAnimating) return;
    setIsAnimating(true);
    setDirection(dir);
    const next =
      typeof indexOrFn === 'function' ? indexOrFn(currentSlide) : indexOrFn;
    setTimeout(() => {
      setCurrentSlide(next);
      setIsAnimating(false);
    }, 300);
  };

  const prevSlide = () => {
    clearInterval(autoPlayRef.current);
    goToSlide((prev) => (prev - 1 + FEATURES.length) % FEATURES.length, 'prev');
  };

  const nextSlide = () => {
    clearInterval(autoPlayRef.current);
    goToSlide((prev) => (prev + 1) % FEATURES.length, 'next');
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
    touchStartX.current = null;
  };

  const feature = FEATURES[currentSlide];

  // ──────────────────────────────────────────────
  // ESTATÍSTICAS de features do sistema
  // ──────────────────────────────────────────────
  const STATS = [
    { num: '32+', label: 'Funcionalidades', icon: '⚡' },
    { num: '10', label: 'Climas Atmosféricos', icon: '⛈️' },
    { num: '5e', label: 'D&D Compatível', icon: '📜' },
    { num: '∞', label: 'Campanhas', icon: '🏰' },
  ];

  return el(
    'div',
    {
      className: 'min-h-screen bg-slate-950 flex flex-col overflow-x-hidden',
      style: { fontFamily: 'system-ui, -apple-system, sans-serif' },
    },
    [
      // ─── PARTÍCULAS DE FUNDO ───────────────────
      el(
        'div',
        {
          key: 'bg-particles',
          className: 'fixed inset-0 pointer-events-none overflow-hidden',
          style: { zIndex: 0 },
        },
        [...Array(12)].map((_, i) =>
          el('div', {
            key: i,
            className: 'absolute rounded-full opacity-20 animate-pulse',
            style: {
              width: `${60 + Math.random() * 100}px`,
              height: `${60 + Math.random() * 100}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background:
                i % 3 === 0
                  ? 'rgba(245,158,11,0.3)'
                  : i % 3 === 1
                    ? 'rgba(99,102,241,0.3)'
                    : 'rgba(168,85,247,0.2)',
              filter: 'blur(30px)',
              animationDelay: `${i * 0.7}s`,
              animationDuration: `${3 + i}s`,
            },
          })
        )
      ),

      // ─── HEADER ───────────────────────────────
      el(
        'header',
        {
          key: 'header',
          className:
            'relative z-10 flex items-center justify-between px-4 md:px-8 py-4 border-b border-white/5 backdrop-blur-sm bg-slate-950/60',
        },
        [
          // Logo
          el('div', { key: 'logo', className: 'flex items-center gap-3' }, [
            el(
              'div',
              {
                className:
                  'w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-xl font-black shadow-lg shadow-amber-500/30',
              },
              '⚔️'
            ),
            el('div', null, [
              el(
                'div',
                {
                  className:
                    'text-white font-black text-lg uppercase tracking-tighter leading-none',
                },
                'Dungeon Delvers'
              ),
              el(
                'div',
                {
                  className:
                    'text-amber-500 text-[9px] font-black uppercase tracking-[0.2em]',
                },
                'VTT RPG System'
              ),
            ]),
          ]),

          // Botões de ação do header
          el(
            'div',
            { key: 'header-actions', className: 'flex items-center gap-2' },
            [
              onOpenPatchNotes &&
                el(
                  'button',
                  {
                    onClick: onOpenPatchNotes,
                    className:
                      'px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 rounded-xl hover:bg-slate-800 transition-all flex items-center gap-1.5',
                  },
                  [el('span', null, '📜'), el('span', null, 'Patch Notes')]
                ),
              isAnonymous &&
                el(
                  'button',
                  {
                    onClick: onOpenAuth,
                    className:
                      'px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-amber-400 border border-amber-500/40 rounded-xl hover:bg-amber-500/10 transition-all',
                  },
                  '🔐 Login'
                ),
              el(
                'button',
                {
                  onClick: onEnter,
                  className:
                    'px-4 py-2 text-[11px] font-black uppercase tracking-wider bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:scale-105 active:scale-95',
                },
                isAnonymous ? 'Entrar como Visitante →' : 'Entrar →'
              ),
            ]
          ),
        ]
      ),

      // ─── HERO SECTION ──────────────────────────
      el(
        'section',
        {
          key: 'hero',
          className:
            'relative z-10 text-center px-4 pt-12 pb-8 flex flex-col items-center gap-6',
        },
        [
          // Badge de status
          el(
            'div',
            {
              key: 'badge',
              className:
                'inline-flex items-center gap-2 px-4 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-full',
            },
            [
              el('span', {
                className: 'w-2 h-2 rounded-full bg-amber-400 animate-pulse',
              }),
              el(
                'span',
                {
                  className:
                    'text-amber-400 text-[11px] font-black uppercase tracking-widest',
                },
                'Sistema VTT Completo para D&D 5e'
              ),
            ]
          ),

          // Título principal
          el(
            'h1',
            {
              key: 'title',
              className:
                'text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none max-w-4xl',
            },
            [
              'Sua Mesa. ',
              el('br', { key: 'br1' }),
              el(
                'span',
                {
                  className:
                    'bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 bg-clip-text text-transparent',
                },
                'Reinventada.'
              ),
            ]
          ),

          // Subtítulo
          el(
            'p',
            {
              key: 'subtitle',
              className:
                'text-slate-400 text-base md:text-xl max-w-2xl leading-relaxed font-medium',
            },
            'VTT com Battlemap, Fog of War, Soundboard sincronizado, IA para NPCs, Alquimia, Clima atmosférico e ficha completa D&D 5e — tudo no navegador, sem instalar nada.'
          ),

          // CTAs
          el(
            'div',
            {
              key: 'ctas',
              className: 'flex flex-col sm:flex-row items-center gap-3 mt-2',
            },
            [
              el(
                'button',
                {
                  onClick: onOpenAuth,
                  className:
                    'px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black uppercase tracking-wider text-sm rounded-2xl shadow-xl shadow-amber-500/30 transition-all hover:scale-105 active:scale-95 flex items-center gap-2',
                },
                ['🛡️', ' Criar Conta Grátis']
              ),

              el(
                'button',
                {
                  onClick: onEnter,
                  className:
                    'px-8 py-4 bg-slate-900/80 hover:bg-slate-800 text-white border border-white/10 hover:border-amber-500/40 font-black uppercase tracking-wider text-sm rounded-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2',
                },
                ['⚔️', ' Explorar como Visitante']
              ),
            ]
          ),

          // Stats rápidas
          el(
            'div',
            {
              key: 'stats',
              className: 'flex flex-wrap justify-center gap-6 mt-4',
            },
            STATS.map((s) =>
              el('div', { key: s.label, className: 'text-center' }, [
                el(
                  'div',
                  { className: 'text-2xl font-black text-white' },
                  `${s.icon} ${s.num}`
                ),
                el(
                  'div',
                  {
                    className:
                      'text-[10px] text-slate-500 font-bold uppercase tracking-widest',
                  },
                  s.label
                ),
              ])
            )
          ),
        ]
      ),

      // ─── CARROSSEL DE FEATURES ─────────────────
      el(
        'section',
        {
          key: 'carousel',
          className: 'relative z-10 px-4 md:px-8 pb-8 max-w-6xl mx-auto w-full',
        },
        [
          // Título da seção
          el('div', { key: 'sec-title', className: 'text-center mb-6' }, [
            el(
              'p',
              {
                className:
                  'text-slate-500 text-[11px] font-black uppercase tracking-widest mb-1',
              },
              'Explore as funcionalidades'
            ),
            el(
              'h2',
              {
                className:
                  'text-2xl font-black text-white uppercase tracking-tight',
              },
              'O que o sistema oferece'
            ),
          ]),

          // Card do carrossel
          el(
            'div',
            {
              key: 'carousel-card',
              className: `relative rounded-[2.5rem] border overflow-hidden transition-all duration-500 ${feature.border} ${feature.glow}`,
              style: {
                background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                minHeight: '320px',
                opacity: isAnimating ? 0.5 : 1,
                transform: isAnimating
                  ? `translateX(${direction === 'next' ? '-20px' : '20px'})`
                  : 'translateX(0)',
                transition: 'opacity 0.3s ease, transform 0.3s ease',
              },
              onTouchStart: handleTouchStart,
              onTouchEnd: handleTouchEnd,
            },
            [
              // Gradiente de fundo do slide
              el('div', {
                key: 'slide-bg',
                className: `absolute inset-0 bg-gradient-to-br ${feature.gradient}`,
              }),
              el('div', {
                key: 'slide-glow',
                className:
                  'absolute top-0 right-0 w-64 h-64 rounded-full blur-[80px] opacity-20 pointer-events-none',
                style: { background: feature.accent },
              }),

              // Conteúdo
              el(
                'div',
                {
                  key: 'slide-content',
                  className:
                    'relative z-10 p-6 md:p-10 flex flex-col md:flex-row gap-8 items-start',
                },
                [
                  // Lado esquerdo — texto
                  el('div', { key: 'text-side', className: 'flex-1 min-w-0' }, [
                    el('div', { className: 'flex items-center gap-3 mb-4' }, [
                      el(
                        'div',
                        {
                          className:
                            'w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border',
                          style: {
                            background: `${feature.accent}20`,
                            borderColor: `${feature.accent}50`,
                          },
                        },
                        feature.emoji
                      ),
                      el('div', null, [
                        el(
                          'div',
                          {
                            className: `text-[11px] font-black uppercase tracking-widest mb-0.5 ${feature.accentLight}`,
                          },
                          feature.subtitle
                        ),
                        el(
                          'h3',
                          {
                            className:
                              'text-2xl md:text-3xl font-black text-white uppercase tracking-tight leading-tight',
                          },
                          feature.title
                        ),
                      ]),
                    ]),

                    el(
                      'p',
                      {
                        className:
                          'text-slate-300 text-sm md:text-base leading-relaxed mb-5 font-medium',
                      },
                      feature.description
                    ),

                    // Tags
                    el(
                      'div',
                      { className: 'flex flex-wrap gap-2' },
                      feature.tags.map((tag) =>
                        el(
                          'span',
                          {
                            key: tag,
                            className:
                              'px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wide border',
                            style: {
                              background: `${feature.accent}15`,
                              borderColor: `${feature.accent}40`,
                              color: feature.accent,
                            },
                          },
                          tag
                        )
                      )
                    ),
                  ]),

                  // Lado direito — mini preview
                  el(
                    'div',
                    {
                      key: 'preview-side',
                      className:
                        'w-full md:w-56 flex-shrink-0 grid grid-cols-2 gap-3',
                    },
                    feature.preview.map((item) =>
                      el(
                        'div',
                        {
                          key: item.label,
                          className:
                            'rounded-2xl p-3 flex flex-col items-center gap-1.5 border text-center',
                          style: {
                            background: `${feature.accent}10`,
                            borderColor: `${feature.accent}25`,
                          },
                        },
                        [
                          el('span', { className: 'text-2xl' }, item.icon),
                          el(
                            'span',
                            {
                              className:
                                'text-[10px] font-black text-slate-300 uppercase leading-tight',
                            },
                            item.label
                          ),
                        ]
                      )
                    )
                  ),
                ]
              ),

              // Contador de slide
              el(
                'div',
                {
                  key: 'slide-counter',
                  className:
                    'absolute bottom-4 right-6 text-[10px] font-black uppercase tracking-widest',
                  style: { color: `${feature.accent}80` },
                },
                `${currentSlide + 1} / ${FEATURES.length}`
              ),
            ]
          ),

          // Controles do carrossel
          el(
            'div',
            {
              key: 'carousel-controls',
              className: 'flex items-center justify-center gap-4 mt-5',
            },
            [
              // Botão anterior
              el(
                'button',
                {
                  onClick: prevSlide,
                  className:
                    'w-10 h-10 rounded-full bg-slate-900 border border-white/10 hover:border-amber-500/40 text-slate-400 hover:text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95',
                },
                '‹'
              ),

              // Dots
              el(
                'div',
                { className: 'flex items-center gap-1.5' },
                FEATURES.map((f, i) =>
                  el('button', {
                    key: f.id,
                    onClick: () => {
                      clearInterval(autoPlayRef.current);
                      goToSlide(i);
                    },
                    className: 'rounded-full transition-all',
                    style: {
                      width: i === currentSlide ? '24px' : '6px',
                      height: '6px',
                      background:
                        i === currentSlide
                          ? feature.accent
                          : 'rgba(255,255,255,0.2)',
                    },
                  })
                )
              ),

              // Botão próximo
              el(
                'button',
                {
                  onClick: nextSlide,
                  className:
                    'w-10 h-10 rounded-full bg-slate-900 border border-white/10 hover:border-amber-500/40 text-slate-400 hover:text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95',
                },
                '›'
              ),
            ]
          ),

          // Scroll horizontal de ícones de features (navegação rápida)
          el(
            'div',
            {
              key: 'feature-scroll',
              className: 'flex gap-2 justify-center flex-wrap mt-4',
            },
            FEATURES.map((f, i) =>
              el(
                'button',
                {
                  key: f.id,
                  onClick: () => {
                    clearInterval(autoPlayRef.current);
                    goToSlide(i);
                  },
                  className:
                    'w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all hover:scale-110',
                  style: {
                    background:
                      i === currentSlide
                        ? `${feature.accent}25`
                        : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${i === currentSlide ? feature.accent + '60' : 'rgba(255,255,255,0.08)'}`,
                  },
                  title: f.title,
                },
                f.emoji
              )
            )
          ),
        ]
      ),

      // ─── GRADE DE FUNCIONALIDADES ────────────────
      el(
        'section',
        {
          key: 'feature-grid',
          className:
            'relative z-10 px-4 md:px-8 pb-12 max-w-6xl mx-auto w-full',
        },
        [
          el('div', { key: 'grid-header', className: 'text-center mb-8' }, [
            el(
              'h2',
              {
                className:
                  'text-2xl font-black text-white uppercase tracking-tight',
              },
              'Tudo em Um Só Lugar'
            ),
            el(
              'p',
              { className: 'text-slate-500 text-sm mt-1' },
              'Sem plugins externos, sem instalação — funciona direto no navegador'
            ),
          ]),

          el(
            'div',
            {
              key: 'grid',
              className: 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3',
            },
            [
              ['🗺️', 'Battlemap VTT', 'Multi-mapas, tokens e zoom'],
              ['🌫️', 'Fog of War', 'Linha de visão dinâmica'],
              ['⚔️', 'Combate 5e', 'Iniciativa e automação'],
              ['📜', 'Ficha Completa', 'SRD 2014 e One D&D 2024'],
              ['🔊', 'Soundboard', 'Sync para todos os players'],
              ['⛈️', 'Clima Visual', '10 ambientes atmosféricos'],
              ['🤖', 'IA Gemini', 'NPCs, alquimia e mentor'],
              ['🎲', 'Dados 3D', 'Skins e física realista'],
              ['🌍', 'Mapa do Mundo', 'Atlas com pins e lore'],
              ['🧪', 'Alquimia', 'Caldeirão e bigorna'],
              ['🛒', 'Loja do Mestre', 'Itens gerados por IA'],
              ['💀', 'Grimório de Almas', 'Rastreamento de mortes'],
              ['🎒', 'Inventário Visual', 'Grid com slots e ícones'],
              ['🌳', 'Árvore de Talentos', 'Progressão do personagem'],
              ['🔮', 'Grimório de Magias', 'Quick-cast e filtros'],
              ['🏰', 'Multi-Campanhas', 'Salas separadas com senha'],
            ].map(([icon, title, desc]) =>
              el(
                'div',
                {
                  key: title,
                  className:
                    'bg-slate-900/60 border border-white/5 hover:border-amber-500/30 rounded-2xl p-4 transition-all group hover:bg-slate-900',
                },
                [
                  el('div', { className: 'text-2xl mb-2' }, icon),
                  el(
                    'div',
                    {
                      className:
                        'text-white font-black text-sm uppercase tracking-tight group-hover:text-amber-400 transition-colors',
                    },
                    title
                  ),
                  el(
                    'div',
                    { className: 'text-slate-500 text-[11px] mt-0.5' },
                    desc
                  ),
                ]
              )
            )
          ),
        ]
      ),

      // ─── CTA FINAL ────────────────────────────
      el(
        'section',
        {
          key: 'final-cta',
          className: 'relative z-10 px-4 pb-16 text-center',
        },
        [
          el(
            'div',
            {
              className:
                'max-w-2xl mx-auto bg-gradient-to-br from-amber-950/40 to-slate-900/80 border border-amber-500/30 rounded-[2.5rem] p-8 md:p-12 shadow-2xl',
            },
            [
              el('div', { className: 'text-5xl mb-4' }, '⚔️'),
              el(
                'h2',
                {
                  className:
                    'text-3xl font-black text-white uppercase tracking-tighter mb-3',
                },
                [
                  'Pronto para ',
                  el('span', { className: 'text-amber-400' }, 'Aventurar?'),
                ]
              ),
              el(
                'p',
                { className: 'text-slate-400 text-sm mb-6 max-w-md mx-auto' },
                'Crie uma conta grátis para salvar seus personagens e acessar de qualquer dispositivo, ou entre como visitante para explorar agora mesmo.'
              ),
              el(
                'div',
                {
                  className:
                    'flex flex-col sm:flex-row items-center justify-center gap-3',
                },
                [
                  el(
                    'button',
                    {
                      onClick: onOpenAuth,
                      className:
                        'px-8 py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase tracking-wider text-sm rounded-2xl shadow-xl shadow-amber-500/30 transition-all hover:scale-105 active:scale-95 w-full sm:w-auto',
                    },
                    '🛡️ Criar Conta Grátis'
                  ),
                  el(
                    'button',
                    {
                      onClick: onEnter,
                      className:
                        'px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white border border-white/10 font-black uppercase tracking-wider text-sm rounded-2xl transition-all hover:scale-105 active:scale-95 w-full sm:w-auto',
                    },
                    '⚔️ Entrar Agora'
                  ),
                ]
              ),
            ]
          ),
        ]
      ),

      // ─── FOOTER ───────────────────────────────
      el(
        'footer',
        {
          key: 'footer',
          className: 'relative z-10 border-t border-white/5 py-6 text-center',
        },
        [
          el(
            'p',
            {
              className:
                'text-slate-600 text-[11px] font-bold uppercase tracking-widest',
            },
            'Dungeon Delvers VTT • D&D 5e Virtual Tabletop • Feito com ❤️ para aventureiros'
          ),
        ]
      ),
    ]
  );
}
