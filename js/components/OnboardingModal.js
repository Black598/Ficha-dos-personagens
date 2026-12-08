import React from 'react';
// js/components/OnboardingModal.js
const { useState, useEffect } = React;
const el = React.createElement;

export function OnboardingModal({ isOpen, onClose }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  if (!isOpen) return null;

  const steps = [
    {
      title: 'Bem-vindo ao VTT RPG System!',
      badge: '🏰 VISÃO GERAL',
      icon: '⚔️',
      color: 'from-amber-500/20 to-purple-600/20 border-amber-500/40',
      iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      description:
        'Uma plataforma de mesa virtual moderna, fluida e completa feita sob medida para Mestres e Jogadores de D&D 5e e sistemas universais.',
      highlights: [
        {
          icon: '🎲',
          label: 'Física 3D Real',
          desc: 'Dados tridimensionais que rolam na tela sincronizados para todos.',
        },
        {
          icon: '🗺️',
          label: 'Battlemap & Atlas',
          desc: 'Mapas táticos com tokens de heróis e monstros, névoa de guerra e medição.',
        },
        {
          icon: '🎵',
          label: 'Áudio & Climas 3D',
          desc: 'Música de fundo, soundboard imersivo e esferas lunares/climas combinados.',
        },
      ],
    },
    {
      title: 'Salas & Campanhas',
      badge: '🗺️ PASSO 1: ENTRAR EM UMA AVENTURA',
      icon: '🚪',
      color: 'from-emerald-500/20 to-teal-600/20 border-emerald-500/40',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      description:
        'No Painel Principal (Landing), você tem controle total sobre suas salas de jogo.',
      highlights: [
        {
          icon: '🌐',
          label: 'Campanhas Públicas',
          desc: 'Clique em qualquer card listado para entrar diretamente na sala com 1 clique.',
        },
        {
          icon: '🔑',
          label: 'Entrar por ID / Senha',
          desc: 'Use o botão superior para digitar o código de uma campanha privada ou sala com senha fornecida pelo mestre.',
        },
        {
          icon: '✨',
          label: 'Criar Nova Campanha',
          desc: 'Mestres podem criar um reino exclusivo em segundos com nome e senha personalizados.',
        },
      ],
    },
    {
      title: 'Crie ou Escolha seu Herói',
      badge: '🛡️ PASSO 2: PERSONAGENS & VÍNCULO',
      icon: '👤',
      color: 'from-purple-500/20 to-indigo-600/20 border-purple-500/40',
      iconBg: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      description:
        'Dentro da sala, você pode assumir o papel de herói ou gerenciar o reino como Mestre.',
      highlights: [
        {
          icon: '📜',
          label: 'Ficha D&D 5e e Universal',
          desc: 'Atributos com cálculo automático de modificadores, perícias, magias, inventário e talentos.',
        },
        {
          icon: '🔗',
          label: 'Vínculo de Conta',
          desc: 'Faça login com sua conta Google para vincular seus heróis e salvá-los permanentemente.',
        },
        {
          icon: '🔒',
          label: 'Proteção por PIN',
          desc: 'Defina um PIN de 4 dígitos na sua ficha para que apenas você possa alterá-la na mesa.',
        },
      ],
    },
    {
      title: 'Dock Flutuante de Ferramentas',
      badge: '🧭 PASSO 3: NAVEGAÇÃO RÁPIDA',
      icon: '⚡',
      color: 'from-sky-500/20 to-blue-600/20 border-sky-500/40',
      iconBg: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
      description:
        'Uma barra flutuante translúcida no topo da tela reúne tudo o que você precisa sem ocupar espaço da ficha ou do grid.',
      highlights: [
        {
          icon: '🗺️',
          label: 'Mapa & Atlas',
          desc: 'Abra o VTT de batalha ou o mapa-múndi instantaneamente durante a sessão.',
        },
        {
          icon: '📖',
          label: 'Grimório de Magias',
          desc: 'Consulte todas as magias do sistema organizadas por círculo, escola e classe.',
        },
        {
          icon: '⚙️',
          label: 'Menu Mais Opções',
          desc: 'Acesse o Mentor de Regras, Descanso Longo, Áudio, Barganhas e Configurações.',
        },
      ],
    },
    {
      title: 'Atalhos Pro & Super Poderes',
      badge: '⌨️ PASSO 4: PRO TIPS',
      icon: '🎯',
      color: 'from-amber-500/20 to-rose-600/20 border-amber-500/40',
      iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      description:
        'Maximize sua produtividade e imersão na mesa com estes atalhos rápidos:',
      highlights: [
        {
          icon: '🔍',
          label: 'Ctrl + K / Cmd + K',
          desc: 'Command Palette global: pesquise qualquer magia, monstro ou digite /rolar 1d20+5.',
        },
        {
          icon: '📺',
          label: 'Tecla F (Modo Cinema)',
          desc: 'No Mapa de Batalha, oculte todos os menus e barras para projetar na TV ou tela limpa.',
        },
        {
          icon: '👑',
          label: 'Acesso de Mestre',
          desc: 'Mestres autenticam uma única vez nesta máquina e têm acesso direto contínuo.',
        },
      ],
    },
  ];

  const current = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  const handleFinish = () => {
    if (dontShowAgain) {
      localStorage.setItem('has_seen_onboarding_tour_v1', 'true');
    }
    onClose();
  };

  return el(
    'div',
    {
      className:
        'fixed inset-0 z-[6000] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in',
    },
    [
      el(
        'div',
        {
          className: `bg-slate-900 border border-slate-800 rounded-3xl md:rounded-[2.5rem] max-w-2xl w-full p-6 md:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col gap-6 bg-gradient-to-br ${current.color} transition-all duration-300`,
        },
        [
          // Efeito de iluminação decorativa
          el('div', {
            className:
              'absolute -top-24 -right-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none',
          }),

          // Topo: Badge + Botão Fechar
          el('div', { className: 'flex items-center justify-between z-10' }, [
            el(
              'span',
              {
                className:
                  'px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-slate-950/80 border border-white/10 text-amber-400 shadow-sm',
              },
              current.badge
            ),

            el(
              'button',
              {
                onClick: handleFinish,
                className:
                  'w-8 h-8 rounded-full bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-sm transition-all',
              },
              '✕'
            ),
          ]),

          // Cabeçalho da Etapa
          el('div', { className: 'flex items-start gap-4 z-10' }, [
            el(
              'div',
              {
                className: `w-14 h-14 md:w-16 md:h-16 rounded-2xl border flex items-center justify-center text-2xl md:text-3xl shadow-xl flex-shrink-0 ${current.iconBg}`,
              },
              current.icon
            ),
            el('div', null, [
              el(
                'h2',
                {
                  className:
                    'text-xl md:text-2xl font-black text-white uppercase tracking-tight',
                },
                current.title
              ),
              el(
                'p',
                {
                  className:
                    'text-xs md:text-sm text-slate-300 mt-1 leading-relaxed',
                },
                current.description
              ),
            ]),
          ]),

          // Destaques / Cards do Passo
          el(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-3 gap-3 z-10 my-1' },
            current.highlights.map((h, i) =>
              el(
                'div',
                {
                  key: i,
                  className:
                    'bg-slate-950/70 border border-white/5 rounded-2xl p-4 flex flex-col gap-2 hover:border-amber-500/30 transition-all shadow-inner',
                },
                [
                  el('div', { className: 'flex items-center gap-2' }, [
                    el('span', { className: 'text-xl' }, h.icon),
                    el(
                      'span',
                      {
                        className:
                          'text-xs font-black text-white uppercase tracking-wide truncate',
                      },
                      h.label
                    ),
                  ]),
                  el(
                    'p',
                    { className: 'text-[11px] text-slate-400 leading-relaxed' },
                    h.desc
                  ),
                ]
              )
            )
          ),

          // Rodapé: Indicadores de Progresso + Botões
          el(
            'div',
            {
              className:
                'pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 z-10',
            },
            [
              // Indicadores de bolinha
              el(
                'div',
                { className: 'flex items-center gap-2' },
                steps.map((_, idx) =>
                  el('button', {
                    key: idx,
                    onClick: () => setCurrentStep(idx),
                    className: `h-2 rounded-full transition-all duration-300 ${
                      idx === currentStep
                        ? 'w-8 bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                        : 'w-2 bg-slate-700 hover:bg-slate-500'
                    }`,
                  })
                )
              ),

              // Checkbox "Não mostrar novamente"
              el(
                'label',
                {
                  className:
                    'flex items-center gap-2 text-slate-400 text-[11px] cursor-pointer select-none',
                },
                [
                  el('input', {
                    type: 'checkbox',
                    checked: dontShowAgain,
                    onChange: (e) => setDontShowAgain(e.target.checked),
                    className:
                      'rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-0 w-3.5 h-3.5',
                  }),
                  el('span', null, 'Entendi, não exibir novamente'),
                ]
              ),

              // Botões de Ação
              el(
                'div',
                { className: 'flex items-center gap-2 w-full sm:w-auto' },
                [
                  currentStep > 0 &&
                    el(
                      'button',
                      {
                        onClick: () => setCurrentStep((prev) => prev - 1),
                        className:
                          'flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all uppercase tracking-wider',
                      },
                      'Anterior'
                    ),

                  el(
                    'button',
                    {
                      onClick: () => {
                        if (isLast) {
                          handleFinish();
                        } else {
                          setCurrentStep((prev) => prev + 1);
                        }
                      },
                      className: `flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-1.5 ${
                        isLast
                          ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black shadow-amber-500/20'
                          : 'bg-slate-100 hover:bg-white text-slate-950'
                      }`,
                    },
                    [
                      isLast ? 'Entrar na Mesa! ⚔️' : 'Próximo Passo',
                      !isLast && el('span', null, '→'),
                    ]
                  ),
                ]
              ),
            ]
          ),
        ]
      ),
    ]
  );
}
