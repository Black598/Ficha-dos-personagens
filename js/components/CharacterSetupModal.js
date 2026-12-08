import React from 'react';
import { AudioManager } from '../AudioManager.js';

const { useState } = React;

const QUICK_CLASSES = [
  {
    name: 'Guerreiro',
    icon: '⚔️',
    hp: 10,
    ca: 16,
    desc: 'Mestre das armas e combate tático',
  },
  {
    name: 'Mago',
    icon: '🔮',
    hp: 6,
    ca: 12,
    desc: 'Conjurador de feitiços arcanos',
  },
  {
    name: 'Ladino',
    icon: '🗡️',
    hp: 8,
    ca: 14,
    desc: 'Especialista em furtividade e emboscada',
  },
  {
    name: 'Clérigo',
    icon: '🛡️',
    hp: 8,
    ca: 16,
    desc: 'Guardião divino e canalizador de fé',
  },
  {
    name: 'Paladino',
    icon: '⚡',
    hp: 10,
    ca: 16,
    desc: 'Guerreiro sagrado com smites fulminantes',
  },
  {
    name: 'Bardo',
    icon: '🎵',
    hp: 8,
    ca: 13,
    desc: 'Músico místico e mestre da inspiração',
  },
  {
    name: 'Bárbaro',
    icon: '🪓',
    hp: 12,
    ca: 14,
    desc: 'Guerreiro furioso e quase imparável',
  },
  {
    name: 'Druida',
    icon: '🌿',
    hp: 8,
    ca: 13,
    desc: 'Transmorfo e senhor das florestas',
  },
];

const QUICK_RACES = [
  { name: 'Humano', icon: '👤' },
  { name: 'Elfo', icon: '🧝' },
  { name: 'Anão', icon: '🧔' },
  { name: 'Halfling', icon: '🍀' },
  { name: 'Draconato', icon: '🐲' },
  { name: 'Tiefling', icon: '😈' },
  { name: 'Meio-Orc', icon: '🐗' },
  { name: 'Meio-Elfo', icon: '✨' },
];

export function CharacterSetupModal({ initialName, onSave, onClose }) {
  const [step, setStep] = useState(1); // 1: Conceito & Classe, 2: Detalhes & Stats
  const [form, setForm] = useState({
    'Nome do Personagem': initialName || '',
    Classe: 'Guerreiro',
    Raça: 'Humano',
    Antecedente: 'Soldado',
    Alinhamento: 'Neutro e Bom',
    Jogador: '',
    Nivel: '1',
    'PV Máximo': '10',
    CA: '16',
  });

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSelectClass = (cls) => {
    AudioManager.play('click');
    setForm((prev) => ({
      ...prev,
      Classe: cls.name,
      'PV Máximo': String(cls.hp),
      CA: String(cls.ca),
    }));
  };

  const handleSelectRace = (r) => {
    AudioManager.play('click');
    set('Raça', r.name);
  };

  const handleSave = () => {
    AudioManager.play('sparkle');
    onSave(form);
  };

  return (
    <div
      className={
        'fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center z-[300] p-4 animate-fade-in'
      }
    >
      <div
        className={
          'bg-slate-900 border-2 border-amber-500/50 rounded-3xl p-6 md:p-8 w-full max-w-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] relative overflow-hidden flex flex-col max-h-[95vh]'
        }
      >
        {[
          <div
            className={
              'absolute -top-32 -right-32 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none'
            }
          />,
          <div
            className={
              'absolute -bottom-32 -left-32 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none'
            }
          />,

          <div
            className={
              'relative z-10 flex items-center justify-between border-b border-slate-800 pb-4 mb-4 shrink-0'
            }
          >
            {[
              <div>
                {[
                  <div className={'flex items-center gap-2'}>
                    {[
                      <span className={'text-2xl'}>{'⚔️'}</span>,
                      <h2
                        className={
                          'text-lg md:text-xl font-black text-white uppercase italic tracking-tighter'
                        }
                      >
                        {'Criação de Herói Épico'}
                      </h2>,
                    ]}
                  </div>,
                  <p
                    className={
                      'text-amber-400 text-[10px] font-black uppercase tracking-widest mt-0.5'
                    }
                  >
                    {step === 1
                      ? 'Passo 1 de 2: Nome, Raça e Arquétipo'
                      : 'Passo 2 de 2: Antecedente e Estatísticas Iniciais'}
                  </p>,
                ]}
              </div>,
              <div className={'flex gap-2'}>
                {[
                  <button
                    onClick={() => setStep(1)}
                    className={`w-7 h-7 rounded-full text-xs font-black transition-all ${step === 1 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
                  >
                    {'1'}
                  </button>,
                  <button
                    onClick={() => setStep(2)}
                    className={`w-7 h-7 rounded-full text-xs font-black transition-all ${step === 2 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
                  >
                    {'2'}
                  </button>,
                ]}
              </div>,
            ]}
          </div>,

          <div
            className={
              'flex-grow overflow-y-auto custom-scrollbar pr-1 relative z-10 space-y-5'
            }
          >
            {[
              step === 1
                ? [
                    <div
                      key={'step1-names'}
                      className={'grid grid-cols-1 sm:grid-cols-2 gap-3'}
                    >
                      {[
                        <div className={'space-y-1'}>
                          {[
                            <label
                              className={
                                'text-[9px] font-black uppercase text-amber-400 tracking-wider'
                              }
                            >
                              {'Nome do Personagem *'}
                            </label>,
                            <input
                              type={'text'}
                              placeholder={'Ex: Aragorn, Gandalf, Lyanna...'}
                              value={form['Nome do Personagem']}
                              onChange={(e) =>
                                set('Nome do Personagem', e.target.value)
                              }
                              className={
                                'w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white font-black text-sm outline-none transition-all shadow-inner'
                              }
                            />,
                          ]}
                        </div>,
                        <div className={'space-y-1'}>
                          {[
                            <label
                              className={
                                'text-[9px] font-black uppercase text-slate-400 tracking-wider'
                              }
                            >
                              {'Nome do Jogador'}
                            </label>,
                            <input
                              type={'text'}
                              placeholder={'Seu nome ou apelido'}
                              value={form['Jogador']}
                              onChange={(e) => set('Jogador', e.target.value)}
                              className={
                                'w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white font-bold text-sm outline-none transition-all'
                              }
                            />,
                          ]}
                        </div>,
                      ]}
                    </div>,

                    <div key={'step1-races'} className={'space-y-1.5'}>
                      {[
                        <label
                          className={
                            'text-[9px] font-black uppercase text-slate-400 tracking-wider flex items-center justify-between'
                          }
                        >
                          {[
                            <span>{'Escolha sua Raça'}</span>,
                            <span className={'text-amber-400 font-bold'}>
                              {form['Raça']}
                            </span>,
                          ]}
                        </label>,
                        <div
                          className={'grid grid-cols-4 sm:grid-cols-8 gap-2'}
                        >
                          {QUICK_RACES.map((r) => (
                            <button
                              key={r.name}
                              type={'button'}
                              onClick={() => handleSelectRace(r)}
                              className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                                form['Raça'] === r.name
                                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md scale-105 font-black'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                              }`}
                            >
                              {[
                                <span className={'text-lg'}>{r.icon}</span>,
                                <span className={'text-[9px] truncate'}>
                                  {r.name}
                                </span>,
                              ]}
                            </button>
                          ))}
                        </div>,
                      ]}
                    </div>,

                    <div key={'step1-classes'} className={'space-y-1.5'}>
                      {[
                        <label
                          className={
                            'text-[9px] font-black uppercase text-slate-400 tracking-wider flex items-center justify-between'
                          }
                        >
                          {[
                            <span>{'Escolha sua Classe Heroica'}</span>,
                            <span className={'text-amber-400 font-bold'}>
                              {form['Classe']}
                            </span>,
                          ]}
                        </label>,
                        <div
                          className={'grid grid-cols-2 sm:grid-cols-4 gap-2.5'}
                        >
                          {QUICK_CLASSES.map((cls) => (
                            <button
                              key={cls.name}
                              type={'button'}
                              onClick={() => handleSelectClass(cls)}
                              className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                                form['Classe'] === cls.name
                                  ? 'bg-gradient-to-br from-amber-500/25 to-slate-900 border-amber-400 text-white shadow-lg scale-[1.02]'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                              }`}
                            >
                              {[
                                <div
                                  className={
                                    'flex items-center justify-between mb-1'
                                  }
                                >
                                  {[
                                    <span className={'text-xl'}>
                                      {cls.icon}
                                    </span>,
                                    <span
                                      className={
                                        'text-[8px] font-black uppercase tracking-wider text-amber-400/80 font-mono'
                                      }
                                    >{`PV: ${cls.hp}`}</span>,
                                  ]}
                                </div>,
                                <p
                                  className={
                                    'text-xs font-black uppercase text-white truncate'
                                  }
                                >
                                  {cls.name}
                                </p>,
                                <p
                                  className={
                                    'text-[8px] text-slate-400 line-clamp-1 mt-0.5'
                                  }
                                >
                                  {cls.desc}
                                </p>,
                              ]}
                            </button>
                          ))}
                        </div>,
                      ]}
                    </div>,
                  ]
                : [
                    <div
                      key={'step2-bg-align'}
                      className={'grid grid-cols-1 sm:grid-cols-2 gap-3'}
                    >
                      {[
                        <div className={'space-y-1'}>
                          {[
                            <label
                              className={
                                'text-[9px] font-black uppercase text-slate-400 tracking-wider'
                              }
                            >
                              {'Antecedente'}
                            </label>,
                            <input
                              type={'text'}
                              placeholder={
                                'Soldado, Nobre, Acólito, Forasteiro...'
                              }
                              value={form['Antecedente']}
                              onChange={(e) =>
                                set('Antecedente', e.target.value)
                              }
                              className={
                                'w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white font-bold text-xs outline-none'
                              }
                            />,
                          ]}
                        </div>,
                        <div className={'space-y-1'}>
                          {[
                            <label
                              className={
                                'text-[9px] font-black uppercase text-slate-400 tracking-wider'
                              }
                            >
                              {'Alinhamento Moral'}
                            </label>,
                            <input
                              type={'text'}
                              placeholder={
                                'Ordeiro e Bom, Neutro Puro, Caótico...'
                              }
                              value={form['Alinhamento']}
                              onChange={(e) =>
                                set('Alinhamento', e.target.value)
                              }
                              className={
                                'w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-white font-bold text-xs outline-none'
                              }
                            />,
                          ]}
                        </div>,
                      ]}
                    </div>,

                    <div
                      key={'step2-stats'}
                      className={
                        'grid grid-cols-3 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800'
                      }
                    >
                      {[
                        <div className={'space-y-1 text-center'}>
                          {[
                            <label
                              className={
                                'text-[9px] font-black uppercase text-slate-400 tracking-wider block'
                              }
                            >
                              {'Nível Inicial'}
                            </label>,
                            <input
                              type={'number'}
                              value={form['Nivel']}
                              onChange={(e) => set('Nivel', e.target.value)}
                              className={
                                'w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-center text-amber-400 font-black text-sm outline-none'
                              }
                            />,
                          ]}
                        </div>,
                        <div className={'space-y-1 text-center'}>
                          {[
                            <label
                              className={
                                'text-[9px] font-black uppercase text-slate-400 tracking-wider block'
                              }
                            >
                              {'PV Máximo'}
                            </label>,
                            <input
                              type={'number'}
                              value={form['PV Máximo']}
                              onChange={(e) => set('PV Máximo', e.target.value)}
                              className={
                                'w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-center text-emerald-400 font-black text-sm outline-none'
                              }
                            />,
                          ]}
                        </div>,
                        <div className={'space-y-1 text-center'}>
                          {[
                            <label
                              className={
                                'text-[9px] font-black uppercase text-slate-400 tracking-wider block'
                              }
                            >
                              {'Classe Armadura'}
                            </label>,
                            <input
                              type={'number'}
                              value={form['CA']}
                              onChange={(e) => set('CA', e.target.value)}
                              className={
                                'w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-center text-blue-400 font-black text-sm outline-none'
                              }
                            />,
                          ]}
                        </div>,
                      ]}
                    </div>,

                    <div
                      key={'step2-preview'}
                      className={
                        'p-4 bg-gradient-to-r from-amber-950/30 via-slate-900 to-purple-950/30 border border-amber-500/30 rounded-2xl flex items-center gap-4 shadow-xl'
                      }
                    >
                      {[
                        <div
                          className={
                            'w-14 h-14 rounded-2xl bg-slate-950 border border-amber-500/50 flex items-center justify-center text-3xl shadow-inner shrink-0'
                          }
                        >
                          {QUICK_CLASSES.find((c) => c.name === form['Classe'])
                            ?.icon || '🛡️'}
                        </div>,
                        <div className={'min-w-0 flex-1'}>
                          {[
                            <h4
                              className={
                                'text-base font-black text-white uppercase tracking-tight truncate'
                              }
                            >
                              {form['Nome do Personagem'] || 'Herói Sem Nome'}
                            </h4>,
                            <p
                              className={
                                'text-xs text-amber-400 font-black uppercase tracking-wider'
                              }
                            >{`${form['Raça']} ${form['Classe']} • Nvl ${form['Nivel']}`}</p>,
                            <p
                              className={
                                'text-[10px] text-slate-400 mt-0.5 truncate'
                              }
                            >{`${form['Antecedente']} | ${form['Alinhamento']}`}</p>,
                          ]}
                        </div>,
                      ]}
                    </div>,
                  ],
            ]}
          </div>,

          <div
            className={
              'flex gap-3 pt-4 border-t border-slate-800 mt-4 relative z-10 shrink-0'
            }
          >
            {[
              step === 1 ? (
                <button
                  type={'button'}
                  onClick={onClose}
                  className={
                    'flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black py-3 rounded-2xl border border-slate-700 transition-all text-xs uppercase'
                  }
                >
                  {'Cancelar'}
                </button>
              ) : (
                <button
                  type={'button'}
                  onClick={() => setStep(1)}
                  className={
                    'flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black py-3 rounded-2xl border border-slate-700 transition-all text-xs uppercase'
                  }
                >
                  {'← Voltar'}
                </button>
              ),

              step === 1 ? (
                <button
                  type={'button'}
                  onClick={() => {
                    if (!form['Nome do Personagem'].trim()) {
                      alert(
                        'Por favor, digite o nome do personagem antes de continuar!'
                      );
                      return;
                    }
                    setStep(2);
                    AudioManager.play('click');
                  }}
                  className={
                    'flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black py-3 rounded-2xl shadow-lg transition-all active:scale-95 text-xs uppercase'
                  }
                >
                  {'Próximo Passo →'}
                </button>
              ) : (
                <button
                  type={'button'}
                  onClick={handleSave}
                  className={
                    'flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black py-3 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all active:scale-95 text-xs uppercase flex items-center justify-center gap-2'
                  }
                >
                  {['✨', 'Criar e Entrar na Ficha']}
                </button>
              ),
            ]}
          </div>,
        ]}
      </div>
    </div>
  );
}
