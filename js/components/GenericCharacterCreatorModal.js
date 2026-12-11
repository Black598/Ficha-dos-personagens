import React from 'react';
import { parseImageUrl } from '../utils.js';
// js/components/GenericCharacterCreatorModal.js
const { useState } = React;

export const PRESET_SYSTEMS = {
  generic: {
    name: 'Genérico / Universal',
    icon: '🎲',
    description:
      'Crie atributos, recursos e perícias totalmente livres para qualquer cenário.',
    defaultAttributes: [
      { key: 'FOR', label: 'Força' },
      { key: 'DES', label: 'Destreza' },
      { key: 'CON', label: 'Constituição' },
      { key: 'INT', label: 'Inteligência' },
      { key: 'SAB', label: 'Sabedoria' },
      { key: 'CAR', label: 'Carisma' },
    ],
    defaultResources: [
      { key: 'PV Máximo', label: 'Pontos de Vida', defaultVal: '20' },
      { key: 'CA', label: 'Defesa / Armadura', defaultVal: '10' },
      { key: 'Iniciativa', label: 'Iniciativa', defaultVal: '0' },
    ],
    defaultClassLabel: 'Classe / Arquétipo',
  },
  ordem: {
    name: 'Ordem Paranormal / Investigação',
    icon: '👁️',
    description:
      'Sistema d20 moderno com Agilidade, Intelecto, Vigor, Presença, Sanidade e PE.',
    defaultAttributes: [
      { key: 'AGI', label: 'Agilidade' },
      { key: 'FOR', label: 'Força' },
      { key: 'INT', label: 'Intelecto' },
      { key: 'PRE', label: 'Presença' },
      { key: 'VIG', label: 'Vigor' },
    ],
    defaultResources: [
      { key: 'PV Máximo', label: 'Pontos de Vida (PV)', defaultVal: '20' },
      { key: 'Sanidade Máxima', label: 'Sanidade (SAN)', defaultVal: '20' },
      { key: 'PE Máximo', label: 'Pontos de Esforço (PE)', defaultVal: '5' },
      { key: 'CA', label: 'Defesa', defaultVal: '10' },
    ],
    defaultClassLabel: 'Trilha / Especialização',
  },
  tormenta20: {
    name: 'Tormenta 20',
    icon: '⚔️',
    description:
      'Fantasia heroica com Pontos de Mana (PM) e Atributos Clássicos T20.',
    defaultAttributes: [
      { key: 'FOR', label: 'Força' },
      { key: 'DES', label: 'Destreza' },
      { key: 'CON', label: 'Constituição' },
      { key: 'INT', label: 'Inteligência' },
      { key: 'SAB', label: 'Sabedoria' },
      { key: 'CAR', label: 'Carisma' },
    ],
    defaultResources: [
      { key: 'PV Máximo', label: 'Pontos de Vida (PV)', defaultVal: '20' },
      { key: 'PM Máximo', label: 'Pontos de Mana (PM)', defaultVal: '10' },
      { key: 'CA', label: 'Defesa', defaultVal: '10' },
    ],
    defaultClassLabel: 'Classe',
  },
  cthulhu: {
    name: 'Chamado de Cthulhu / Horror',
    icon: '🐙',
    description: 'Investigação e Horror Cósmico com Sanidade, Sorte e Poder.',
    defaultAttributes: [
      { key: 'FOR', label: 'Força' },
      { key: 'CON', label: 'Constituição' },
      { key: 'DES', label: 'Destreza' },
      { key: 'POD', label: 'Poder' },
      { key: 'INT', label: 'Inteligência' },
      { key: 'EDU', label: 'Educação' },
      { key: 'APA', label: 'Aparência' },
      { key: 'TAM', label: 'Tamanho' },
    ],
    defaultResources: [
      { key: 'PV Máximo', label: 'Pontos de Vida', defaultVal: '12' },
      { key: 'Sanidade Máxima', label: 'Sanidade Mental', defaultVal: '50' },
      { key: 'PM Máximo', label: 'Pontos de Magia', defaultVal: '10' },
      { key: 'Sorte', label: 'Sorte', defaultVal: '50' },
    ],
    defaultClassLabel: 'Ocupação',
  },
  '3det': {
    name: '3D&T Victory / Anime',
    icon: '⚡',
    description:
      'Sistema veloz de anime com Poder, Habilidade, Resistência, Ação e Mana.',
    defaultAttributes: [
      { key: 'POD', label: 'Poder (P)' },
      { key: 'HAB', label: 'Habilidade (H)' },
      { key: 'RES', label: 'Resistência (R)' },
    ],
    defaultResources: [
      { key: 'PV Máximo', label: 'Pontos de Vida (PV)', defaultVal: '15' },
      { key: 'PM Máximo', label: 'Pontos de Mana (PM)', defaultVal: '15' },
      { key: 'CA', label: 'Armadura / Defesa', defaultVal: '10' },
    ],
    defaultClassLabel: 'Arquétipo / Kit',
  },
};

export function GenericCharacterCreatorModal({
  onClose,
  onCreate,
  isCreating,
}) {
  const [selectedSystem, setSelectedSystem] = useState('generic');
  const [charName, setCharName] = useState('');
  const [charClass, setCharClass] = useState('');
  const [charLevel, setCharLevel] = useState('1');
  const [charAvatarUrl, setCharAvatarUrl] = useState('');

  const preset = PRESET_SYSTEMS[selectedSystem] || PRESET_SYSTEMS.generic;

  const [attributes, setAttributes] = useState(() => {
    const init = {};
    preset.defaultAttributes.forEach((a) => {
      init[a.key] = '10';
    });
    return init;
  });

  const [resources, setResources] = useState(() => {
    const init = {};
    preset.defaultResources.forEach((r) => {
      init[r.key] = r.defaultVal;
    });
    return init;
  });

  // Quando o usuário muda o sistema pré-definido
  const handleSystemChange = (sysKey) => {
    setSelectedSystem(sysKey);
    const newPreset = PRESET_SYSTEMS[sysKey];
    if (!newPreset) return;
    const newAttrs = {};
    newPreset.defaultAttributes.forEach((a) => {
      newAttrs[a.key] = '10';
    });
    setAttributes(newAttrs);

    const newRecs = {};
    newPreset.defaultResources.forEach((r) => {
      newRecs[r.key] = r.defaultVal;
    });
    setResources(newRecs);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const trimmedName = charName.trim();
    if (!trimmedName) return alert('Por favor, informe o nome do personagem.');

    const maxHpVal = parseInt(resources['PV Máximo']) || 20;

    // Monta a ficha rica genérica compatível com o ecossistema do VTT
    const finalSheet = {
      system: selectedSystem,
      systemName: preset.name,
      allowEditing: true,
      info: {
        'Nome do Personagem': trimmedName,
        Classe: charClass.trim() || 'Aventureiro',
        Nivel: charLevel.trim() || '1',
        XP: '0',
        Sistema: preset.name,
      },
      atributos: { ...attributes },
      recursos: {
        ...resources,
        'PV Atual': String(maxHpVal),
        'PV Perdido': '0',
        'PV Temporário': '0',
        Iniciativa: resources['Iniciativa'] || '0',
        CA: resources['CA'] || '10',
      },
      ataques: [],
      outros: {
        Talentos: [],
        PO: '0',
        Equipamento: 'Mochila com itens iniciais',
        Sistema: preset.name,
      },
      pericias: {},
      magias: {
        temMagia: false,
        slots: {},
      },
      salvaguardas: {},
    };

    onCreate({
      name: trimmedName,
      imageUrl: parseImageUrl(charAvatarUrl.trim()),
      sheetData: finalSheet,
    });
  };

  return (
    <div
      className={
        'fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {[
        <div
          className={
            'bg-slate-900 border-2 border-indigo-500/40 rounded-[2.5rem] max-w-2xl w-full max-h-[90vh] flex flex-col shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden animate-slide-up'
          }
        >
          {[
            <div
              className={
                'px-6 py-5 border-b border-white/10 flex items-center justify-between bg-slate-950/60 shrink-0'
              }
            >
              {[
                <div className={'flex items-center gap-3'}>
                  {[
                    <div
                      className={
                        'w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-2xl text-indigo-400'
                      }
                    >
                      {'📜'}
                    </div>,
                    <div>
                      {[
                        <h3
                          className={
                            'text-lg md:text-xl font-black text-white uppercase italic tracking-tight'
                          }
                        >
                          {'Ficha para Outros Sistemas'}
                        </h3>,
                        <p className={'text-xs text-slate-400 font-medium'}>
                          {
                            'Crie um personagem com regras livres (Ordem, Tormenta, Cthulhu ou Universal)'
                          }
                        </p>,
                      ]}
                    </div>,
                  ]}
                </div>,
                <button
                  onClick={onClose}
                  className={
                    'w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all text-sm font-bold'
                  }
                >
                  {'✕'}
                </button>,
              ]}
            </div>,

            <form
              onSubmit={handleCreate}
              className={
                'p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar text-slate-200'
              }
            >
              {[
                <div className={'space-y-2.5'}>
                  {[
                    <label
                      className={
                        'text-[10px] font-black uppercase text-indigo-400 tracking-wider block'
                      }
                    >
                      {'1. Escolha o Sistema de RPG'}
                    </label>,
                    <div className={'grid grid-cols-2 sm:grid-cols-3 gap-2.5'}>
                      {Object.entries(PRESET_SYSTEMS).map(([key, sys]) => {
                        const isSelected = selectedSystem === key;
                        return (
                          <button
                            key={key}
                            type={'button'}
                            onClick={() => handleSystemChange(key)}
                            className={`p-3 rounded-2xl border text-left transition-all flex flex-col gap-1 ${
                              isSelected
                                ? 'bg-indigo-600/20 border-indigo-500 shadow-md text-white'
                                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                            }`}
                          >
                            {[
                              <div className={'flex items-center gap-2'}>
                                {[
                                  <span className={'text-lg'}>{sys.icon}</span>,
                                  <span
                                    className={
                                      'text-xs font-black uppercase tracking-tight line-clamp-1'
                                    }
                                  >
                                    {sys.name}
                                  </span>,
                                ]}
                              </div>,
                              <p
                                className={
                                  'text-[9px] text-slate-400 leading-tight line-clamp-2'
                                }
                              >
                                {sys.description}
                              </p>,
                            ]}
                          </button>
                        );
                      })}
                    </div>,
                  ]}
                </div>,

                <div className={'space-y-3'}>
                  {[
                    <label
                      className={
                        'text-[10px] font-black uppercase text-indigo-400 tracking-wider block'
                      }
                    >
                      {'2. Identidade do Personagem'}
                    </label>,
                    <div className={'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
                      {[
                        <div>
                          {[
                            <span
                              className={
                                'text-[9px] text-slate-400 uppercase font-bold block mb-1'
                              }
                            >
                              {'Nome do Herói / Investigador *'}
                            </span>,
                            <input
                              type={'text'}
                              required={true}
                              value={charName}
                              onChange={(e) => setCharName(e.target.value)}
                              placeholder={
                                'Ex: Alex Mercer, John Constantine...'
                              }
                              className={
                                'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white text-xs font-bold outline-none'
                              }
                            />,
                          ]}
                        </div>,
                        <div>
                          {[
                            <span
                              className={
                                'text-[9px] text-slate-400 uppercase font-bold block mb-1'
                              }
                            >{`${preset.defaultClassLabel}`}</span>,
                            <input
                              type={'text'}
                              value={charClass}
                              onChange={(e) => setCharClass(e.target.value)}
                              placeholder={'Ex: Combatente, Ocultista, Mago...'}
                              className={
                                'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white text-xs font-bold outline-none'
                              }
                            />,
                          ]}
                        </div>,
                      ]}
                    </div>,
                    <div className={'grid grid-cols-1 sm:grid-cols-3 gap-3'}>
                      {[
                        <div>
                          {[
                            <span
                              className={
                                'text-[9px] text-slate-400 uppercase font-bold block mb-1'
                              }
                            >
                              {'Nível / NEX / Rank'}
                            </span>,
                            <input
                              type={'text'}
                              value={charLevel}
                              onChange={(e) => setCharLevel(e.target.value)}
                              placeholder={'1 ou 5%'}
                              className={
                                'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white text-xs font-bold outline-none'
                              }
                            />,
                          ]}
                        </div>,
                        <div className={'sm:col-span-2'}>
                          {[
                            <span
                              className={
                                'text-[9px] text-slate-400 uppercase font-bold block mb-1'
                              }
                            >
                              {'URL da Foto / Avatar (Opcional)'}
                            </span>,
                            <input
                              type={'text'}
                              value={charAvatarUrl}
                              onChange={(e) => setCharAvatarUrl(e.target.value)}
                              placeholder={'https://...'}
                              className={
                                'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white text-xs font-bold outline-none'
                              }
                            />,
                          ]}
                        </div>,
                      ]}
                    </div>,
                  ]}
                </div>,

                <div className={'space-y-3'}>
                  {[
                    <div className={'flex justify-between items-center'}>
                      {[
                        <label
                          className={
                            'text-[10px] font-black uppercase text-indigo-400 tracking-wider'
                          }
                        >
                          {'3. Atributos'}
                        </label>,
                        <span className={'text-[9px] text-slate-500 font-bold'}>
                          {'Editáveis na ficha a qualquer momento'}
                        </span>,
                      ]}
                    </div>,
                    <div className={'grid grid-cols-3 sm:grid-cols-6 gap-2.5'}>
                      {preset.defaultAttributes.map((attr) => (
                        <div
                          key={attr.key}
                          className={
                            'bg-slate-950/80 border border-slate-800 p-2.5 rounded-2xl text-center'
                          }
                        >
                          {[
                            <p
                              className={
                                'text-[9px] font-black text-slate-400 uppercase truncate'
                              }
                            >
                              {attr.key}
                            </p>,
                            <input
                              type={'text'}
                              value={attributes[attr.key] || '10'}
                              onChange={(e) =>
                                setAttributes({
                                  ...attributes,
                                  [attr.key]: e.target.value,
                                })
                              }
                              className={
                                'w-full text-center bg-transparent text-amber-400 font-black text-sm outline-none mt-1'
                              }
                            />,
                          ]}
                        </div>
                      ))}
                    </div>,
                  ]}
                </div>,

                <div className={'space-y-3'}>
                  {[
                    <label
                      className={
                        'text-[10px] font-black uppercase text-indigo-400 tracking-wider block'
                      }
                    >
                      {'4. Recursos Vitais'}
                    </label>,
                    <div className={'grid grid-cols-2 sm:grid-cols-4 gap-2.5'}>
                      {preset.defaultResources.map((res) => (
                        <div
                          key={res.key}
                          className={
                            'bg-slate-950/80 border border-slate-800 p-2.5 rounded-2xl text-center'
                          }
                        >
                          {[
                            <p
                              className={
                                'text-[9px] font-black text-slate-400 uppercase truncate'
                              }
                            >
                              {res.label}
                            </p>,
                            <input
                              type={'text'}
                              value={resources[res.key] || res.defaultVal}
                              onChange={(e) =>
                                setResources({
                                  ...resources,
                                  [res.key]: e.target.value,
                                })
                              }
                              className={
                                'w-full text-center bg-transparent text-emerald-400 font-black text-sm outline-none mt-1'
                              }
                            />,
                          ]}
                        </div>
                      ))}
                    </div>,
                  ]}
                </div>,

                <div className={'pt-4 border-t border-slate-800 flex gap-3'}>
                  {[
                    <button
                      type={'button'}
                      onClick={onClose}
                      className={
                        'flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black uppercase text-xs rounded-xl transition-colors'
                      }
                    >
                      {'Cancelar'}
                    </button>,
                    <button
                      type={'submit'}
                      disabled={isCreating}
                      className={
                        'flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-95'
                      }
                    >
                      {isCreating ? 'Criando...' : '✨ Criar Ficha'}
                    </button>,
                  ]}
                </div>,
              ]}
            </form>,
          ]}
        </div>,
      ]}
    </div>
  );
}
