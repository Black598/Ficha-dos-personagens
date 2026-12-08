import React from 'react';
// js/components/SystemSpellsModal.js
import {
  ALL_SYSTEM_SPELLS,
  SPELL_SCHOOLS,
  CLASS_LABELS,
} from '../data/allSpells.js';

const { useState, useMemo } = React;
const el = React.createElement;

export function SystemSpellsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all'); // 'all', '0', '1', ... '9'
  const [selectedSchool, setSelectedSchool] = useState('all');
  const [selectedClass, setSelectedClass] = useState('all');
  const [activeSpell, setActiveSpell] = useState(null);

  // Filtra as magias
  const filteredSpells = useMemo(() => {
    const query = search.trim().toLowerCase();
    return ALL_SYSTEM_SPELLS.filter((spell) => {
      if (selectedLevel !== 'all' && spell.level.toString() !== selectedLevel)
        return false;
      if (selectedSchool !== 'all' && spell.school !== selectedSchool)
        return false;
      if (selectedClass !== 'all' && !spell.classes.includes(selectedClass))
        return false;
      if (query) {
        const matchName = spell.name.toLowerCase().includes(query);
        const matchDesc =
          spell.desc && spell.desc.toLowerCase().includes(query);
        const matchSchool =
          spell.school && spell.school.toLowerCase().includes(query);
        if (!matchName && !matchDesc && !matchSchool) return false;
      }
      return true;
    });
  }, [search, selectedLevel, selectedSchool, selectedClass]);

  const activeSchoolInfo = activeSpell
    ? SPELL_SCHOOLS[activeSpell.school] || {
        name: activeSpell.school,
        icon: '✨',
        color: 'text-amber-400',
        bg: 'bg-slate-800',
      }
    : null;

  return el(
    'div',
    {
      className:
        'fixed inset-0 z-[600] flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in',
    },
    [
      el(
        'div',
        {
          className:
            'w-full max-w-6xl h-[92vh] bg-slate-900 border border-amber-500/30 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden text-slate-100',
        },
        [
          // --- CABEÇALHO ---
          el(
            'header',
            {
              className:
                'p-4 md:px-6 md:py-4 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-4',
            },
            [
              el('div', { className: 'flex items-center gap-3' }, [
                el(
                  'div',
                  {
                    className:
                      'w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xl shadow-inner',
                  },
                  '📖'
                ),
                el('div', null, [
                  el(
                    'h2',
                    {
                      className:
                        'text-base md:text-lg font-black uppercase tracking-wider text-amber-400 flex items-center gap-2',
                    },
                    [
                      'Grimório do Sistema',
                      el(
                        'span',
                        {
                          className:
                            'text-xs font-mono font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700',
                        },
                        `${filteredSpells.length} magias`
                      ),
                    ]
                  ),
                  el(
                    'p',
                    { className: 'text-[11px] text-slate-400' },
                    'Catálogo oficial de magias D&D 5e e regras de conjuração do sistema'
                  ),
                ]),
              ]),
              el(
                'button',
                {
                  onClick: onClose,
                  className:
                    'w-9 h-9 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-500/40 flex items-center justify-center transition-all text-base font-bold',
                  title: 'Fechar Grimório (ESC)',
                },
                '✕'
              ),
            ]
          ),

          // --- BARRA DE FILTROS & BUSCA ---
          el(
            'div',
            {
              className:
                'p-3 md:px-6 md:py-3 bg-slate-950/40 border-b border-slate-800/80 flex flex-wrap items-center gap-2.5',
            },
            [
              // Input de Busca
              el('div', { className: 'relative flex-1 min-w-[200px]' }, [
                el(
                  'span',
                  {
                    className:
                      'absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm',
                  },
                  '🔍'
                ),
                el('input', {
                  type: 'text',
                  value: search,
                  onChange: (e) => setSearch(e.target.value),
                  placeholder: 'Buscar por nome, efeito ou escola de magia...',
                  className:
                    'w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:border-amber-500 outline-none transition-all',
                }),
              ]),

              // Filtro de Nível
              el(
                'select',
                {
                  value: selectedLevel,
                  onChange: (e) => setSelectedLevel(e.target.value),
                  className:
                    'bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500 outline-none',
                },
                [
                  el('option', { value: 'all' }, 'Todos os Círculos'),
                  el('option', { value: '0' }, 'Truques (Nível 0)'),
                  el('option', { value: '1' }, '1º Círculo'),
                  el('option', { value: '2' }, '2º Círculo'),
                  el('option', { value: '3' }, '3º Círculo'),
                  el('option', { value: '4' }, '4º Círculo'),
                  el('option', { value: '5' }, '5º Círculo'),
                  el('option', { value: '6' }, '6º Círculo'),
                  el('option', { value: '7' }, '7º Círculo'),
                  el('option', { value: '8' }, '8º Círculo'),
                  el('option', { value: '9' }, '9º Círculo'),
                ]
              ),

              // Filtro de Escola
              el(
                'select',
                {
                  value: selectedSchool,
                  onChange: (e) => setSelectedSchool(e.target.value),
                  className:
                    'bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500 outline-none',
                },
                [
                  el('option', { value: 'all' }, 'Todas as Escolas'),
                  ...Object.entries(SPELL_SCHOOLS).map(([schoolKey, info]) =>
                    el(
                      'option',
                      { key: schoolKey, value: schoolKey },
                      `${info.icon} ${info.name}`
                    )
                  ),
                ]
              ),

              // Filtro de Classe
              el(
                'select',
                {
                  value: selectedClass,
                  onChange: (e) => setSelectedClass(e.target.value),
                  className:
                    'bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500 outline-none',
                },
                [
                  el('option', { value: 'all' }, 'Todas as Classes'),
                  ...Object.entries(CLASS_LABELS).map(([classKey, info]) =>
                    el(
                      'option',
                      { key: classKey, value: classKey },
                      `${info.icon} ${info.name}`
                    )
                  ),
                ]
              ),

              (search ||
                selectedLevel !== 'all' ||
                selectedSchool !== 'all' ||
                selectedClass !== 'all') &&
                el(
                  'button',
                  {
                    onClick: () => {
                      setSearch('');
                      setSelectedLevel('all');
                      setSelectedSchool('all');
                      setSelectedClass('all');
                    },
                    className:
                      'px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs transition-all font-bold',
                  },
                  'Limpar'
                ),
            ]
          ),

          // --- CORPO PRINCIPAL (LISTA + DETALHES) ---
          el(
            'div',
            {
              className:
                'flex-1 flex overflow-hidden divide-x divide-slate-800',
            },
            [
              // Coluna Esquerda: Lista de Magias
              el(
                'div',
                {
                  className:
                    'w-full md:w-5/12 overflow-y-auto p-3 space-y-2 custom-scrollbar',
                },
                [
                  filteredSpells.length === 0
                    ? el(
                        'div',
                        {
                          className: 'text-center py-12 text-slate-500 text-xs',
                        },
                        'Nenhuma magia encontrada com esses filtros.'
                      )
                    : filteredSpells.map((spell) => {
                        const isSelected = activeSpell?.name === spell.name;
                        const school = SPELL_SCHOOLS[spell.school] || {
                          name: spell.school,
                          icon: '✨',
                          color: 'text-slate-400',
                        };

                        return el(
                          'div',
                          {
                            key: spell.id || spell.name,
                            onClick: () => setActiveSpell(spell),
                            className: `p-3 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                              isSelected
                                ? 'bg-amber-500/10 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/40'
                                : 'bg-slate-950/40 hover:bg-slate-800/60 border-slate-800/80 hover:border-slate-700'
                            }`,
                          },
                          [
                            el(
                              'div',
                              {
                                className:
                                  'flex items-center justify-between gap-2',
                              },
                              [
                                el(
                                  'h4',
                                  {
                                    className: `text-xs md:text-sm font-black uppercase tracking-tight ${isSelected ? 'text-amber-400' : 'text-white'}`,
                                  },
                                  spell.name
                                ),
                                el(
                                  'span',
                                  {
                                    className:
                                      'text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-800 text-amber-300/90 border border-slate-700 flex-shrink-0',
                                  },
                                  spell.level === 0
                                    ? 'Truque'
                                    : `Nv. ${spell.level}`
                                ),
                              ]
                            ),
                            el(
                              'div',
                              {
                                className:
                                  'flex items-center gap-2 text-[10px] text-slate-400',
                              },
                              [
                                el(
                                  'span',
                                  { className: `font-bold ${school.color}` },
                                  `${school.icon} ${school.name}`
                                ),
                                el(
                                  'span',
                                  { className: 'text-slate-600' },
                                  '•'
                                ),
                                el(
                                  'span',
                                  { className: 'truncate' },
                                  `🎯 ${spell.range || 'Toque'}`
                                ),
                                el(
                                  'span',
                                  { className: 'text-slate-600' },
                                  '•'
                                ),
                                el(
                                  'span',
                                  { className: 'truncate' },
                                  `⏳ ${spell.castTime || '1 ação'}`
                                ),
                              ]
                            ),
                          ]
                        );
                      }),
                ]
              ),

              // Coluna Direita: Detalhes da Magia Selecionada
              el(
                'div',
                {
                  className:
                    'hidden md:flex flex-1 flex-col overflow-y-auto p-6 bg-slate-950/30 custom-scrollbar',
                },
                [
                  activeSpell
                    ? el('div', { className: 'space-y-6 animate-fade-in' }, [
                        // Cabeçalho dos detalhes
                        el(
                          'div',
                          { className: 'border-b border-slate-800 pb-5' },
                          [
                            el(
                              'div',
                              {
                                className:
                                  'flex items-center justify-between gap-4 mb-2',
                              },
                              [
                                el(
                                  'h3',
                                  {
                                    className:
                                      'text-2xl font-black text-amber-400 tracking-tight',
                                  },
                                  activeSpell.name
                                ),
                                el(
                                  'span',
                                  {
                                    className:
                                      'text-xs font-black uppercase px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30',
                                  },
                                  activeSpell.level === 0
                                    ? 'Truque (Nível 0)'
                                    : `${activeSpell.level}º Círculo de Magia`
                                ),
                              ]
                            ),
                            el(
                              'div',
                              {
                                className:
                                  'flex flex-wrap items-center gap-2 mt-2',
                              },
                              [
                                el(
                                  'span',
                                  {
                                    className: `text-xs font-bold px-2.5 py-1 rounded-lg border ${activeSchoolInfo?.bg} ${activeSchoolInfo?.color}`,
                                  },
                                  `${activeSchoolInfo?.icon} Escola de ${activeSchoolInfo?.name || activeSpell.school}`
                                ),
                                activeSpell.classes &&
                                  activeSpell.classes.map((cls) => {
                                    const clInfo = CLASS_LABELS[cls] || {
                                      name: cls,
                                      icon: '🛡️',
                                    };
                                    return el(
                                      'span',
                                      {
                                        key: cls,
                                        className:
                                          'text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700',
                                      },
                                      `${clInfo.icon} ${clInfo.name}`
                                    );
                                  }),
                              ]
                            ),
                          ]
                        ),

                        // Grid de Estatísticas Rápidas
                        el(
                          'div',
                          {
                            className: 'grid grid-cols-2 md:grid-cols-4 gap-3',
                          },
                          [
                            el(
                              'div',
                              {
                                className:
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl',
                              },
                              [
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500',
                                  },
                                  'Tempo de Conjuração'
                                ),
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-xs font-black text-white mt-1',
                                  },
                                  activeSpell.castTime || '1 ação'
                                ),
                              ]
                            ),
                            el(
                              'div',
                              {
                                className:
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl',
                              },
                              [
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500',
                                  },
                                  'Alcance / Área'
                                ),
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-xs font-black text-white mt-1',
                                  },
                                  activeSpell.range || 'Pessoal'
                                ),
                              ]
                            ),
                            el(
                              'div',
                              {
                                className:
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl',
                              },
                              [
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500',
                                  },
                                  'Duração'
                                ),
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-xs font-black text-white mt-1',
                                  },
                                  activeSpell.duration || 'Instantânea'
                                ),
                              ]
                            ),
                            el(
                              'div',
                              {
                                className:
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl',
                              },
                              [
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500',
                                  },
                                  'Componentes'
                                ),
                                el(
                                  'p',
                                  {
                                    className:
                                      'text-xs font-black text-white mt-1',
                                  },
                                  activeSpell.components || 'V, S'
                                ),
                              ]
                            ),
                          ]
                        ),

                        // Descrição Completa
                        el('div', { className: 'space-y-3' }, [
                          el(
                            'h4',
                            {
                              className:
                                'text-xs font-black uppercase tracking-widest text-slate-400',
                            },
                            '📜 Descrição & Efeito da Magia'
                          ),
                          el(
                            'div',
                            {
                              className:
                                'bg-slate-900/60 border border-slate-800/80 p-5 rounded-3xl text-sm leading-relaxed text-slate-200 whitespace-pre-wrap font-sans',
                            },
                            activeSpell.desc || 'Sem descrição disponível.'
                          ),
                        ]),
                      ])
                    : el(
                        'div',
                        {
                          className:
                            'h-full flex flex-col items-center justify-center text-center p-8 text-slate-500',
                        },
                        [
                          el('div', { className: 'text-4xl mb-3' }, '✨'),
                          el(
                            'p',
                            { className: 'text-sm font-bold text-slate-400' },
                            'Selecione uma magia na lista ao lado'
                          ),
                          el(
                            'p',
                            { className: 'text-xs mt-1' },
                            'Consulte o círculo, tempo de conjuração, alcance e regras de efeito completas'
                          ),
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
