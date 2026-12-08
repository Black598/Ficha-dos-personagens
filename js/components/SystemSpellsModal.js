import React from 'react';
// js/components/SystemSpellsModal.js
import {
  ALL_SYSTEM_SPELLS,
  SPELL_SCHOOLS,
  CLASS_LABELS,
} from '../data/allSpells.js';

const { useState, useMemo } = React;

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

  return (
    <div
      className={
        'fixed inset-0 z-[600] flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in'
      }
    >
      {[
        <div
          className={
            'w-full max-w-6xl h-[92vh] bg-slate-900 border border-amber-500/30 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden text-slate-100'
          }
        >
          {[
            <header
              className={
                'p-4 md:px-6 md:py-4 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-4'
              }
            >
              {[
                <div className={'flex items-center gap-3'}>
                  {[
                    <div
                      className={
                        'w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xl shadow-inner'
                      }
                    >
                      {'📖'}
                    </div>,
                    <div>
                      {[
                        <h2
                          className={
                            'text-base md:text-lg font-black uppercase tracking-wider text-amber-400 flex items-center gap-2'
                          }
                        >
                          {[
                            'Grimório do Sistema',
                            <span
                              className={
                                'text-xs font-mono font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700'
                              }
                            >{`${filteredSpells.length} magias`}</span>,
                          ]}
                        </h2>,
                        <p className={'text-[11px] text-slate-400'}>
                          {
                            'Catálogo oficial de magias D&D 5e e regras de conjuração do sistema'
                          }
                        </p>,
                      ]}
                    </div>,
                  ]}
                </div>,
                <button
                  onClick={onClose}
                  className={
                    'w-9 h-9 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-500/40 flex items-center justify-center transition-all text-base font-bold'
                  }
                  title={'Fechar Grimório (ESC)'}
                >
                  {'✕'}
                </button>,
              ]}
            </header>,

            <div
              className={
                'p-3 md:px-6 md:py-3 bg-slate-950/40 border-b border-slate-800/80 flex flex-wrap items-center gap-2.5'
              }
            >
              {[
                <div className={'relative flex-1 min-w-[200px]'}>
                  {[
                    <span
                      className={
                        'absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm'
                      }
                    >
                      {'🔍'}
                    </span>,
                    <input
                      type={'text'}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={
                        'Buscar por nome, efeito ou escola de magia...'
                      }
                      className={
                        'w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:border-amber-500 outline-none transition-all'
                      }
                    />,
                  ]}
                </div>,

                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className={
                    'bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500 outline-none'
                  }
                >
                  {[
                    <option value={'all'}>{'Todos os Círculos'}</option>,
                    <option value={'0'}>{'Truques (Nível 0)'}</option>,
                    <option value={'1'}>{'1º Círculo'}</option>,
                    <option value={'2'}>{'2º Círculo'}</option>,
                    <option value={'3'}>{'3º Círculo'}</option>,
                    <option value={'4'}>{'4º Círculo'}</option>,
                    <option value={'5'}>{'5º Círculo'}</option>,
                    <option value={'6'}>{'6º Círculo'}</option>,
                    <option value={'7'}>{'7º Círculo'}</option>,
                    <option value={'8'}>{'8º Círculo'}</option>,
                    <option value={'9'}>{'9º Círculo'}</option>,
                  ]}
                </select>,

                <select
                  value={selectedSchool}
                  onChange={(e) => setSelectedSchool(e.target.value)}
                  className={
                    'bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500 outline-none'
                  }
                >
                  {[
                    <option value={'all'}>{'Todas as Escolas'}</option>,
                    ...Object.entries(SPELL_SCHOOLS).map(
                      ([schoolKey, info]) => (
                        <option
                          key={schoolKey}
                          value={schoolKey}
                        >{`${info.icon} ${info.name}`}</option>
                      )
                    ),
                  ]}
                </select>,

                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className={
                    'bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-500 outline-none'
                  }
                >
                  {[
                    <option value={'all'}>{'Todas as Classes'}</option>,
                    ...Object.entries(CLASS_LABELS).map(([classKey, info]) => (
                      <option
                        key={classKey}
                        value={classKey}
                      >{`${info.icon} ${info.name}`}</option>
                    )),
                  ]}
                </select>,

                (search ||
                  selectedLevel !== 'all' ||
                  selectedSchool !== 'all' ||
                  selectedClass !== 'all') && (
                  <button
                    onClick={() => {
                      setSearch('');
                      setSelectedLevel('all');
                      setSelectedSchool('all');
                      setSelectedClass('all');
                    }}
                    className={
                      'px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs transition-all font-bold'
                    }
                  >
                    {'Limpar'}
                  </button>
                ),
              ]}
            </div>,

            <div
              className={
                'flex-1 flex overflow-hidden divide-x divide-slate-800'
              }
            >
              {[
                <div
                  className={
                    'w-full md:w-5/12 overflow-y-auto p-3 space-y-2 custom-scrollbar'
                  }
                >
                  {[
                    filteredSpells.length === 0 ? (
                      <div
                        className={'text-center py-12 text-slate-500 text-xs'}
                      >
                        {'Nenhuma magia encontrada com esses filtros.'}
                      </div>
                    ) : (
                      filteredSpells.map((spell) => {
                        const isSelected = activeSpell?.name === spell.name;
                        const school = SPELL_SCHOOLS[spell.school] || {
                          name: spell.school,
                          icon: '✨',
                          color: 'text-slate-400',
                        };

                        return (
                          <div
                            key={spell.id || spell.name}
                            onClick={() => setActiveSpell(spell)}
                            className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                              isSelected
                                ? 'bg-amber-500/10 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/40'
                                : 'bg-slate-950/40 hover:bg-slate-800/60 border-slate-800/80 hover:border-slate-700'
                            }`}
                          >
                            {[
                              <div
                                className={
                                  'flex items-center justify-between gap-2'
                                }
                              >
                                {[
                                  <h4
                                    className={`text-xs md:text-sm font-black uppercase tracking-tight ${isSelected ? 'text-amber-400' : 'text-white'}`}
                                  >
                                    {spell.name}
                                  </h4>,
                                  <span
                                    className={
                                      'text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-800 text-amber-300/90 border border-slate-700 flex-shrink-0'
                                    }
                                  >
                                    {spell.level === 0
                                      ? 'Truque'
                                      : `Nv. ${spell.level}`}
                                  </span>,
                                ]}
                              </div>,
                              <div
                                className={
                                  'flex items-center gap-2 text-[10px] text-slate-400'
                                }
                              >
                                {[
                                  <span
                                    className={`font-bold ${school.color}`}
                                  >{`${school.icon} ${school.name}`}</span>,
                                  <span className={'text-slate-600'}>
                                    {'•'}
                                  </span>,
                                  <span
                                    className={'truncate'}
                                  >{`🎯 ${spell.range || 'Toque'}`}</span>,
                                  <span className={'text-slate-600'}>
                                    {'•'}
                                  </span>,
                                  <span
                                    className={'truncate'}
                                  >{`⏳ ${spell.castTime || '1 ação'}`}</span>,
                                ]}
                              </div>,
                            ]}
                          </div>
                        );
                      })
                    ),
                  ]}
                </div>,

                <div
                  className={
                    'hidden md:flex flex-1 flex-col overflow-y-auto p-6 bg-slate-950/30 custom-scrollbar'
                  }
                >
                  {[
                    activeSpell ? (
                      <div className={'space-y-6 animate-fade-in'}>
                        {[
                          <div className={'border-b border-slate-800 pb-5'}>
                            {[
                              <div
                                className={
                                  'flex items-center justify-between gap-4 mb-2'
                                }
                              >
                                {[
                                  <h3
                                    className={
                                      'text-2xl font-black text-amber-400 tracking-tight'
                                    }
                                  >
                                    {activeSpell.name}
                                  </h3>,
                                  <span
                                    className={
                                      'text-xs font-black uppercase px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    }
                                  >
                                    {activeSpell.level === 0
                                      ? 'Truque (Nível 0)'
                                      : `${activeSpell.level}º Círculo de Magia`}
                                  </span>,
                                ]}
                              </div>,
                              <div
                                className={
                                  'flex flex-wrap items-center gap-2 mt-2'
                                }
                              >
                                {[
                                  <span
                                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${activeSchoolInfo?.bg} ${activeSchoolInfo?.color}`}
                                  >{`${activeSchoolInfo?.icon} Escola de ${activeSchoolInfo?.name || activeSpell.school}`}</span>,
                                  activeSpell.classes &&
                                    activeSpell.classes.map((cls) => {
                                      const clInfo = CLASS_LABELS[cls] || {
                                        name: cls,
                                        icon: '🛡️',
                                      };
                                      return (
                                        <span
                                          key={cls}
                                          className={
                                            'text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700'
                                          }
                                        >{`${clInfo.icon} ${clInfo.name}`}</span>
                                      );
                                    }),
                                ]}
                              </div>,
                            ]}
                          </div>,

                          <div
                            className={'grid grid-cols-2 md:grid-cols-4 gap-3'}
                          >
                            {[
                              <div
                                className={
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl'
                                }
                              >
                                {[
                                  <p
                                    className={
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500'
                                    }
                                  >
                                    {'Tempo de Conjuração'}
                                  </p>,
                                  <p
                                    className={
                                      'text-xs font-black text-white mt-1'
                                    }
                                  >
                                    {activeSpell.castTime || '1 ação'}
                                  </p>,
                                ]}
                              </div>,
                              <div
                                className={
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl'
                                }
                              >
                                {[
                                  <p
                                    className={
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500'
                                    }
                                  >
                                    {'Alcance / Área'}
                                  </p>,
                                  <p
                                    className={
                                      'text-xs font-black text-white mt-1'
                                    }
                                  >
                                    {activeSpell.range || 'Pessoal'}
                                  </p>,
                                ]}
                              </div>,
                              <div
                                className={
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl'
                                }
                              >
                                {[
                                  <p
                                    className={
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500'
                                    }
                                  >
                                    {'Duração'}
                                  </p>,
                                  <p
                                    className={
                                      'text-xs font-black text-white mt-1'
                                    }
                                  >
                                    {activeSpell.duration || 'Instantânea'}
                                  </p>,
                                ]}
                              </div>,
                              <div
                                className={
                                  'bg-slate-900/80 border border-slate-800 p-3 rounded-2xl'
                                }
                              >
                                {[
                                  <p
                                    className={
                                      'text-[10px] font-bold uppercase tracking-wider text-slate-500'
                                    }
                                  >
                                    {'Componentes'}
                                  </p>,
                                  <p
                                    className={
                                      'text-xs font-black text-white mt-1'
                                    }
                                  >
                                    {activeSpell.components || 'V, S'}
                                  </p>,
                                ]}
                              </div>,
                            ]}
                          </div>,

                          <div className={'space-y-3'}>
                            {[
                              <h4
                                className={
                                  'text-xs font-black uppercase tracking-widest text-slate-400'
                                }
                              >
                                {'📜 Descrição & Efeito da Magia'}
                              </h4>,
                              <div
                                className={
                                  'bg-slate-900/60 border border-slate-800/80 p-5 rounded-3xl text-sm leading-relaxed text-slate-200 whitespace-pre-wrap font-sans'
                                }
                              >
                                {activeSpell.desc ||
                                  'Sem descrição disponível.'}
                              </div>,
                            ]}
                          </div>,
                        ]}
                      </div>
                    ) : (
                      <div
                        className={
                          'h-full flex flex-col items-center justify-center text-center p-8 text-slate-500'
                        }
                      >
                        {[
                          <div className={'text-4xl mb-3'}>{'✨'}</div>,
                          <p className={'text-sm font-bold text-slate-400'}>
                            {'Selecione uma magia na lista ao lado'}
                          </p>,
                          <p className={'text-xs mt-1'}>
                            {
                              'Consulte o círculo, tempo de conjuração, alcance e regras de efeito completas'
                            }
                          </p>,
                        ]}
                      </div>
                    ),
                  ]}
                </div>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
    </div>
  );
}
