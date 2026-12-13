import React from 'react';
import VideoControls from './VideoControls.js';
import { AudioManager } from '../AudioManager.js';
import { parseImageUrl } from '../utils.js';

const { useState, useEffect } = React;

export function MasterControls({ sessionState, updateSessionState }) {
  const [isSfxMenuOpen, setIsSfxMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('audio'); // 'audio', 'clock', 'climate', 'notes'

  // Estado local para as Notas do Mestre (Evita que o cursor pule pro final a cada digitação)
  const [localNotes, setLocalNotes] = useState(sessionState?.masterNotes || '');

  // Atualiza notas locais quando vier atualização externa (ex: Gerar NPC)
  useEffect(() => {
    setLocalNotes(sessionState?.masterNotes || '');
  }, [sessionState?.masterNotes]);

  // Salva automaticamente após 1 segundo sem digitar (Debounce)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (localNotes !== (sessionState?.masterNotes || '')) {
        updateSessionState({ masterNotes: localNotes });
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [localNotes]);

  // Estado local para a hora do relógio
  const time =
    sessionState?.timeMinutes !== undefined ? sessionState.timeMinutes : 480; // Default 08:00
  const h = Math.floor(time / 60)
    .toString()
    .padStart(2, '0');
  const m = (time % 60).toString().padStart(2, '0');
  const timeStr = `${h}:${m}`;
  const [localTime, setLocalTime] = useState(timeStr);

  useEffect(() => {
    setLocalTime(timeStr);
  }, [timeStr]);

  // Sons rápidos do grid principal
  const QUICK_SOUNDS = [
    { id: 'dice', icon: '🎲', label: 'Dados' },
    { id: 'coins', icon: '💰', label: 'Moedas' },
    { id: 'heal', icon: '✨', label: 'Cura' },
    { id: 'damage', icon: '💥', label: 'Dano' },
  ];

  // Biblioteca Expandida para o Menu Hambúrguer
  const SFX_LIBRARY = [
    {
      category: 'Combate',
      sounds: [
        { id: 'sword', icon: '⚔️', label: 'Espada' },
        { id: 'arrow', icon: '🏹', label: 'Flecha' },
        { id: 'fireball', icon: '🔥', label: 'Bola Fogo' },
        { id: 'shield', icon: '🛡️', label: 'Escudo' },
        { id: 'magic', icon: '🪄', label: 'Magia' },
      ],
    },
    {
      category: 'Ambiente',
      sounds: [
        { id: 'door', icon: '🚪', label: 'Porta' },
        { id: 'creak', icon: '🏚️', label: 'Ranger' },
        { id: 'wind', icon: '🌬️', label: 'Vento' },
        { id: 'thunder', icon: '⚡', label: 'Trovão' },
        { id: 'page', icon: '📖', label: 'Página' },
      ],
    },
    {
      category: 'Criaturas',
      sounds: [
        { id: 'wolf', icon: '🐺', label: 'Lobo' },
        { id: 'dragon', icon: '🐉', label: 'Dragão' },
        { id: 'horse', icon: '🐎', label: 'Cavalo' },
        { id: 'ghost', icon: '👻', label: 'Fantasma' },
      ],
    },
    {
      category: 'Sistemas',
      sounds: [
        { id: 'success', icon: '✅', label: 'Sucesso' },
        { id: 'fail', icon: '❌', label: 'Falha' },
        { id: 'level-up', icon: '🔝', label: 'Level Up' },
        { id: 'rest', icon: '💤', label: 'Descanso' },
      ],
    },
  ];

  // Atmosferas Padrão
  const DEFAULT_ATMOSPHERES = [
    {
      id: 'forest',
      icon: '🌳',
      label: 'Floresta',
      url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Eternal%20Hope.mp3',
    },
    {
      id: 'tavern',
      icon: '🍺',
      label: 'Taverna',
      url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Merry%20Go.mp3',
    },
    {
      id: 'dungeon',
      icon: '🕯️',
      label: 'Dungeon',
      url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Cryptic%20Sorrow.mp3',
    },
    {
      id: 'battle',
      icon: '⚔️',
      label: 'Combate',
      url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Clash%20Defiant.mp3',
    },
    {
      id: 'rain',
      icon: '🌧️',
      label: 'Chuva',
      url: 'https://archive.org/download/rain-ambience-1/Rain.mp3',
    },
    {
      id: 'storm',
      icon: '🌩️',
      label: 'Tempestade',
      url: 'https://archive.org/download/thunderstorm-ambience/Thunder.mp3',
    },
  ];

  const ENVIRONMENTS = [
    { id: 'none', icon: '☀️', label: 'Normal' },
    { id: 'rain', icon: '🌧️', label: 'Chuva' },
    { id: 'fog', icon: '🌫️', label: 'Névoa' },
    { id: 'snow', icon: '❄️', label: 'Neve' },
    { id: 'storm', icon: '🌩️', label: 'Tempestade' },
    { id: 'fire', icon: '🔥', label: 'Fogo' },
    { id: 'sandstorm', icon: '🏜️', label: 'Areia' },
    { id: 'petals', icon: '🌸', label: 'Pétalas' },
    { id: 'dawn', label: 'Amanhecer', name: 'Amanhecer Dourado', icon: '🌅', desc: 'Luz dourada suave nas bordas' },
  { id: 'underwater', label: 'Subaquático', name: 'Subaquático', icon: '🌊', desc: 'Tom azul ondulado leve' },
  { id: 'magic-dust', label: 'Poeira Mágica', name: 'Poeira Magica', icon: '✨', desc: 'Brilhos magicos flutuantes' },
  { id: 'night', icon: '🌙', label: 'Noite' },
    { id: 'blood-moon', icon: '🌑', label: 'Lua Sangue' },
    { id: 'poison', icon: '☣️', label: 'Veneno' },
  ];

  // Combina padrões com customizados salvos no banco
  const atmospheres = [
    ...DEFAULT_ATMOSPHERES,
    ...(sessionState.customAmbients || []),
  ];

  const triggerSound = (soundId) => {
    AudioManager.play(soundId);
    updateSessionState({
      triggerSound: { type: soundId, timestamp: Date.now() },
    });
  };

  const toggleAtmosphere = (track) => {
    const current = sessionState.ambientMusic;
    if (current?.id === track.id) {
      updateSessionState({ ambientMusic: null });
    } else {
      const newState = {
        ambientMusic: {
          id: track.id,
          url: track.url,
          volume: current?.volume ?? 0.4,
        },
      };
      // Se o ID da música bater com um ID de ambiente (ex: rain, storm), ativa o ambiente visual também
      if (ENVIRONMENTS.some((e) => e.id === track.id)) {
        newState.environment = track.id;
      }
      updateSessionState(newState);
    }
  };

  const addCustomAtmosphere = () => {
    const name = prompt('Nome da nova atmosfera (Ex: Deserto):');
    if (!name) return;
    const icon = prompt('Emoji (Ex: 🌵):', '🎵');
    const url = prompt('Link do YouTube ou MP3:');
    if (!url) return;

    const newAmbient = { id: `custom-${Date.now()}`, icon, label: name, url };
    const currentCustoms = sessionState.customAmbients || [];
    updateSessionState({ customAmbients: [...currentCustoms, newAmbient] });
  };

  const removeAtmosphere = (id) => {
    if (!confirm('Remover esta atmosfera?')) return;
    const currentCustoms = sessionState.customAmbients || [];
    updateSessionState({
      customAmbients: currentCustoms.filter((a) => a.id !== id),
    });
  };

  const updateMusicVolume = (v) => {
    const current = sessionState.ambientMusic;
    if (current) {
      updateSessionState({
        ambientMusic: { ...current, volume: parseFloat(v) },
      });
    }
  };

  return (
    <div
      key={'master-controls-root'}
      className={
        'bg-slate-900 border-2 border-slate-800 rounded-[2.5rem] p-6 shadow-xl flex flex-col gap-6'
      }
    >
      {[
        <div
          key={'tabs-header'}
          className={
            'grid grid-cols-4 gap-1.5 p-1.5 bg-slate-950/60 border border-slate-800/80 rounded-2xl md:rounded-3xl shadow-inner'
          }
        >
          {[
            <button
              key={'tab-audio'}
              onClick={() => {
                setActiveTab('audio');
                AudioManager.play('click');
              }}
              className={`py-3 px-1 rounded-xl md:rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300 border text-[9px] font-black uppercase tracking-widest ${
                activeTab === 'audio'
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)] scale-105'
                  : 'bg-transparent text-slate-500 border-transparent hover:text-slate-300'
              }`}
            >
              {[
                <span key="k241-17" className={'text-lg'}>{'🔊'}</span>,
                <span key="k242-17" className={'hidden md:inline'}>{'Áudio'}</span>,
              ]}
            </button>,
            <button
              key={'tab-clock'}
              onClick={() => {
                setActiveTab('clock');
                AudioManager.play('click');
              }}
              className={`py-3 px-1 rounded-xl md:rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300 border text-[9px] font-black uppercase tracking-widest ${
                activeTab === 'clock'
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.15)] scale-105'
                  : 'bg-transparent text-slate-500 border-transparent hover:text-slate-300'
              }`}
            >
              {[
                <span key="k258-17" className={'text-lg'}>{'🕒'}</span>,
                <span key="k259-17" className={'hidden md:inline'}>{'Tempo'}</span>,
              ]}
            </button>,
            <button
              key={'tab-climate'}
              onClick={() => {
                setActiveTab('climate');
                AudioManager.play('click');
              }}
              className={`py-3 px-1 rounded-xl md:rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300 border text-[9px] font-black uppercase tracking-widest ${
                activeTab === 'climate'
                  ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.15)] scale-105'
                  : 'bg-transparent text-slate-500 border-transparent hover:text-slate-300'
              }`}
            >
              {[
                <span key="k275-17" className={'text-lg'}>{'⛅'}</span>,
                <span key="k276-17" className={'hidden md:inline'}>{'Clima'}</span>,
              ]}
            </button>,
            <button
              key={'tab-notes'}
              onClick={() => {
                setActiveTab('notes');
                AudioManager.play('click');
              }}
              className={`py-3 px-1 rounded-xl md:rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300 border text-[9px] font-black uppercase tracking-widest ${
                activeTab === 'notes'
                  ? 'bg-purple-500/20 text-purple-400 border-purple-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)] scale-105'
                  : 'bg-transparent text-slate-500 border-transparent hover:text-slate-300'
              }`}
            >
              {[
                <span key="k292-17" className={'text-lg'}>{'📝'}</span>,
                <span key="k293-17" className={'hidden md:inline'}>{'Notas'}</span>,
              ]}
            </button>,
          ]}
        </div>,

        <div key={'tab-content-area'} className={'transition-all duration-300'}>
          {[
            // ABA: AUDIO
            activeTab === 'audio' && (
              <div
                key={'content-audio'}
                className={'space-y-6 animate-fade-in-fast'}
              >
        <VideoControls sessionState={sessionState} updateSessionState={updateSessionState} />
                {[
                  <div key="k309-19" className={'flex justify-between items-center'}>
                    {[
                      <h3
                        key={'soundboard-title'}
                        className={
                          'text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-2'
                        }
                      >
                        {[
                          <span key={'soundboard-icon'}>{'🎼'}</span>,
                          'Atmosferas',
                        ]}
                      </h3>,
                      <div key="k322-23" className={'flex items-center gap-2 flex-wrap'}>
                        {[
                          <button key="k324-27"
                            onClick={() => {
                              if (!atmospheres.length) return;
                              const randomTrack =
                                atmospheres[
                                  Math.floor(Math.random() * atmospheres.length)
                                ];
                              toggleAtmosphere(randomTrack);
                            }}
                            className={
                              'px-2 py-1 bg-purple-900/30 text-purple-300 border border-purple-500/40 rounded-lg text-[9px] font-black uppercase hover:bg-purple-600 hover:text-white transition-all'
                            }
                            title={'Tocar atmosfera aleatória'}
                          >
                            {'🔀 Shuffle'}
                          </button>,
                          // Parar / Stop Total
                          sessionState.ambientMusic && (
                            <button
                              onClick={() => {
                                updateSessionState({ ambientMusic: null });
                                AudioManager.stopAmbient('global');
                              }}
                              className={
                                'px-2 py-1 bg-red-950/40 text-red-400 border border-red-500/30 rounded-lg text-[9px] font-black uppercase hover:bg-red-600 hover:text-white transition-all'
                              }
                              title={'Parar música imediatamente'}
                            >
                              {'⏹ Parar'}
                            </button>
                          ),
                          <button key="k355-27"
                            onClick={addCustomAtmosphere}
                            className={
                              'w-7 h-7 bg-emerald-900/30 text-emerald-500 rounded-lg flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all text-lg'
                            }
                            title={'Adicionar faixa/música personalizada'}
                          >
                            {'+'}
                          </button>,
                          sessionState.ambientMusic && (
                            <div
                              key={'playing-indicator'}
                              className={'flex items-center gap-1.5 ml-1'}
                            >
                              {[
                                <span
                                  key={'pulse'}
                                  className={
                                    'w-2 h-2 bg-emerald-500 rounded-full animate-pulse'
                                  }
                                />,
                                <span
                                  key={'label'}
                                  className={
                                    'text-[8px] font-black text-emerald-500 uppercase'
                                  }
                                >
                                  {'Tocando'}
                                </span>,
                              ]}
                            </div>
                          ),
                        ]}
                      </div>,
                    ]}
                  </div>,

                  <div
                    key={'atmospheres-grid'}
                    className={'grid grid-cols-3 gap-2'}
                  >
                    {atmospheres.map((track) => {
                      const isActive =
                        sessionState.ambientMusic?.id === track.id;
                      const isCustom = track.id.startsWith('custom-');
                      return (
                        <div key={track.id} className={'relative group'}>
                          {[
                            <button key="k403-29"
                              onClick={() => toggleAtmosphere(track)}
                              className={`w-full p-3 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all border ${
                                isActive
                                  ? 'bg-emerald-600/35 border-emerald-400 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                                  : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-600'
                              }`}
                            >
                              {[
                                <span key={'icon'} className={'text-lg'}>
                                  {track.icon}
                                </span>,
                                <span
                                  key={'label'}
                                  className={
                                    'text-[8px] font-black uppercase tracking-widest text-center'
                                  }
                                >
                                  {track.label}
                                </span>,
                              ]}
                            </button>,
                            // Editar/Remover Customizados
                            isCustom && (
                              <button
                                onClick={() => removeAtmosphere(track.id)}
                                className={
                                  'absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full text-[10px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-lg'
                                }
                              >
                                {'×'}
                              </button>
                            ),
                          ]}
                        </div>
                      );
                    })}
                  </div>,

                  // VOLUME
                  sessionState.ambientMusic && (
                    <div
                      key={'volume-control'}
                      className={
                        'bg-slate-950/50 p-4 rounded-2xl border border-slate-800 space-y-2'
                      }
                    >
                      {[
                        <div
                          key={'volume-header'}
                          className={'flex justify-between items-center'}
                        >
                          {[
                            <span
                              key={'label'}
                              className={
                                'text-[8px] font-black text-slate-500 uppercase tracking-widest'
                              }
                            >
                              {'Volume da Música'}
                            </span>,
                            <span
                              key={'value'}
                              className={
                                'text-[8px] font-black text-emerald-400'
                              }
                            >{`${Math.round(sessionState.ambientMusic.volume * 100)}%`}</span>,
                          ]}
                        </div>,
                        <input
                          key={'slider'}
                          type={'range'}
                          min={0}
                          max={1}
                          step={0.05}
                          value={sessionState.ambientMusic.volume}
                          onChange={(e) => updateMusicVolume(e.target.value)}
                          className={'w-full accent-emerald-500 cursor-pointer'}
                        />,
                      ]}
                    </div>
                  ),

                  <div
                    key={'sfx-section'}
                    className={'relative pt-4 border-t border-slate-800/80'}
                  >
                    {[
                      <div key="k491-23" className={'flex items-center justify-between mb-4'}>
                        {[
                          <h3 key="k493-27"
                            className={
                              'text-[10px] font-black uppercase tracking-[0.4em] text-slate-500'
                            }
                          >
                            {'Efeitos Sonoros'}
                          </h3>,
                          <div key="k500-27" className={'flex items-center gap-2'}>
                            {[
                              <button key="k502-31"
                                onClick={() => {
                                  const url = prompt(
                                    'Cole a URL do arquivo de som (MP3/WAV/etc):'
                                  );
                                  if (url && url.trim()) {
                                    updateSessionState({
                                      globalSFX: {
                                        url: url.trim(),
                                        sender: 'Mestre',
                                        timestamp: Date.now(),
                                      },
                                    });
                                    AudioManager.playAudioUrl(url.trim());
                                  }
                                }}
                                className={
                                  'px-2 py-1 bg-amber-950/40 border border-amber-500/40 hover:bg-amber-600 hover:text-slate-950 text-amber-400 rounded-lg text-[9px] font-black uppercase transition-all'
                                }
                                title={
                                  'Disparar efeito sonoro customizado para todos'
                                }
                              >
                                {'+ Som'}
                              </button>,
                              <button key="k527-31"
                                onClick={() => setIsSfxMenuOpen(!isSfxMenuOpen)}
                                className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${isSfxMenuOpen ? 'bg-emerald-600/25 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                              >
                                {[
                                  <div key="k532-35"
                                    className={
                                      'w-5 h-0.5 bg-current rounded-full'
                                    }
                                  />,
                                  <div key="k537-35"
                                    className={
                                      'w-5 h-0.5 bg-current rounded-full'
                                    }
                                  />,
                                  <div key="k542-35"
                                    className={
                                      'w-5 h-0.5 bg-current rounded-full'
                                    }
                                  />,
                                ]}
                              </button>,
                            ]}
                          </div>,
                        ]}
                      </div>,

                      // Menu Hambúrguer Aberto (Sobreposição ou Expansão)
                      isSfxMenuOpen && (
                        <div
                          className={
                            'bg-slate-950 border border-slate-800 rounded-3xl p-4 space-y-6 animate-in slide-in-from-top duration-300 shadow-2xl'
                          }
                        >
                          {SFX_LIBRARY.map((cat) => (
                            <div key={cat.category} className={'space-y-2'}>
                              {[
                                <p
                                  key={'cat-label'}
                                  className={
                                    'text-[7px] font-black uppercase text-slate-600 tracking-widest px-1'
                                  }
                                >
                                  {cat.category}
                                </p>,
                                <div
                                  key={'cat-grid'}
                                  className={'grid grid-cols-5 gap-2'}
                                >
                                  {cat.sounds.map((s) => (
                                    <button
                                      key={s.id}
                                      onClick={() => triggerSound(s.id)}
                                      className={
                                        'bg-slate-900 hover:bg-emerald-600/20 border border-slate-800 hover:border-emerald-500/50 p-2 rounded-xl flex flex-col items-center gap-1 transition-all group'
                                      }
                                    >
                                      {[
                                        <span
                                          key={'icon'}
                                          className={
                                            'text-lg group-hover:scale-120 transition-transform'
                                          }
                                        >
                                          {s.icon}
                                        </span>,
                                        <span
                                          key={'label'}
                                          className={
                                            'text-[6px] font-black uppercase text-slate-500 group-hover:text-emerald-400'
                                          }
                                        >
                                          {s.label}
                                        </span>,
                                      ]}
                                    </button>
                                  ))}
                                </div>,
                              ]}
                            </div>
                          ))}
                        </div>
                      ),

                      // Sons Rápidos (Sempre Visíveis)
                      !isSfxMenuOpen && (
                        <div
                          key={'quick-sfx'}
                          className={'grid grid-cols-4 gap-2'}
                        >
                          {QUICK_SOUNDS.map((s) => (
                            <button
                              key={s.id}
                              onClick={() => triggerSound(s.id)}
                              className={
                                'bg-slate-900 border border-slate-800 hover:border-emerald-500/50 p-3 rounded-2xl flex flex-col items-center gap-1 transition-all group'
                              }
                            >
                              {[
                                <span key={'icon'} className={'text-lg'}>
                                  {s.icon}
                                </span>,
                                <span
                                  key={'label'}
                                  className={
                                    'text-[7px] font-black uppercase text-slate-500'
                                  }
                                >
                                  {s.label}
                                </span>,
                              ]}
                            </button>
                          ))}
                        </div>
                      ),
                    ]}
                  </div>,
                ]}
              </div>
            ),

            // ABA: CLOCK
            activeTab === 'clock' && (
              <div
                key={'content-clock'}
                className={'space-y-4 animate-fade-in-fast'}
              >
                {[
                  <h3
                    key={'day-title'}
                    className={
                      'text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-2'
                    }
                  >
                    {[
                      <span key={'day-icon'}>{'🕒'}</span>,
                      'Relógio de Sessão',
                    ]}
                  </h3>,
                  <div
                    key={'day-counter-box'}
                    className={
                      'bg-slate-950 border border-slate-800 rounded-3xl p-4 shadow-inner space-y-4'
                    }
                  >
                    {[
                      <div key="k673-23" className={'flex items-center justify-between'}>
                        {[
                          <div key="k675-27" className={'flex flex-col'}>
                            {[
                              <span key="k677-31"
                                className={
                                  'text-[8px] font-black text-slate-600 uppercase tracking-widest'
                                }
                              >
                                {'Tempo Passado'}
                              </span>,
                              <div key="k684-31"
                                className={
                                  'flex items-center text-3xl font-black text-amber-500 tracking-tighter'
                                }
                              >
                                {[
                                  'Dia ',
                                  <input key="k691-35"
                                    type={'number'}
                                    min={1}
                                    value={sessionState?.day || 1}
                                    onChange={(e) =>
                                      updateSessionState({
                                        day: parseInt(e.target.value) || 1,
                                      })
                                    }
                                    className={
                                      'bg-transparent w-16 outline-none text-amber-500 ml-1 hover:bg-slate-800 rounded px-1'
                                    }
                                  />,
                                ]}
                              </div>,
                            ]}
                          </div>,
                          <div key="k708-27" className={'flex flex-col text-right'}>
                            {[
                              <span key="k710-31"
                                className={
                                  'text-[8px] font-black text-slate-600 uppercase tracking-widest'
                                }
                              >
                                {'Hora Atual'}
                              </span>,
                              <input key="k717-31"
                                type={'text'}
                                value={localTime}
                                placeholder={'08:00'}
                                onChange={(e) => setLocalTime(e.target.value)}
                                onBlur={() => {
                                  const match = localTime.match(
                                    /^([0-9]{1,2}):([0-9]{2})$/
                                  );
                                  if (match) {
                                    let hours = parseInt(match[1]);
                                    let minutes = parseInt(match[2]);
                                    if (
                                      hours >= 0 &&
                                      hours < 24 &&
                                      minutes >= 0 &&
                                      minutes < 60
                                    ) {
                                      const newTime = hours * 60 + minutes;
                                      const updates = { timeMinutes: newTime };
                                      if (time < 360 && newTime >= 360)
                                        updates.environment = 'none';
                                      else if (time < 1080 && newTime >= 1080)
                                        updates.environment = 'night';
                                      updateSessionState(updates);
                                      return;
                                    }
                                  }
                                  setLocalTime(timeStr);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') e.target.blur();
                                }}
                                className={
                                  'w-24 text-2xl font-black text-amber-400 font-mono bg-slate-900 px-3 py-1 rounded-xl border border-slate-800 outline-none hover:border-amber-500 transition-colors text-center'
                                }
                              />,
                            ]}
                          </div>,
                        ]}
                      </div>,
                      <div key="k758-23"
                        className={
                          'grid grid-cols-4 gap-2 border-t border-slate-800 pt-4'
                        }
                      >
                        {[
                          <button key="k764-27"
                            onClick={() => {
                              let currentDay = sessionState?.day || 1;
                              let oldTime =
                                sessionState?.timeMinutes !== undefined
                                  ? sessionState.timeMinutes
                                  : 480;
                              let time = oldTime + 10;
                              if (time >= 1440) {
                                time -= 1440;
                                currentDay++;
                              }

                              const updates = {
                                day: currentDay,
                                timeMinutes: time,
                              };
                              if (oldTime < 360 && time >= 360)
                                updates.environment = 'none'; // Amanheceu
                              else if (oldTime < 1080 && time >= 1080)
                                updates.environment = 'night'; // Anoiteceu

                              updateSessionState(updates);
                              AudioManager.play('click');
                            }}
                            className={
                              'bg-slate-900 border border-slate-700 hover:border-amber-500 hover:text-white text-slate-400 font-black text-[10px] py-2 rounded-xl transition-all shadow-md'
                            }
                          >
                            {'+ 10m'}
                          </button>,
                          <button key="k795-27"
                            onClick={() => {
                              let currentDay = sessionState?.day || 1;
                              let oldTime =
                                sessionState?.timeMinutes !== undefined
                                  ? sessionState.timeMinutes
                                  : 480;
                              let time = oldTime + 60;
                              if (time >= 1440) {
                                time -= 1440;
                                currentDay++;
                              }

                              const updates = {
                                day: currentDay,
                                timeMinutes: time,
                              };
                              if (oldTime < 360 && time >= 360)
                                updates.environment = 'none'; // Amanheceu
                              else if (oldTime < 1080 && time >= 1080)
                                updates.environment = 'night'; // Anoiteceu

                              updateSessionState(updates);
                              AudioManager.play('click');
                            }}
                            className={
                              'bg-slate-900 border border-slate-700 hover:border-amber-500 hover:text-white text-slate-400 font-black text-[10px] py-2 rounded-xl transition-all shadow-md'
                            }
                          >
                            {'+ 1h'}
                          </button>,
                          <button key="k826-27"
                            onClick={() => {
                              let currentDay = sessionState?.day || 1;
                              let oldTime =
                                sessionState?.timeMinutes !== undefined
                                  ? sessionState.timeMinutes
                                  : 480;
                              let time = oldTime + 240; // 4 hours
                              if (time >= 1440) {
                                time -= 1440;
                                currentDay++;
                              }
                              const updates = {
                                day: currentDay,
                                timeMinutes: time,
                                triggerRest: {
                                  type: 'short',
                                  timestamp: Date.now(),
                                },
                              };
                              if (oldTime < 360 && time >= 360)
                                updates.environment = 'none';
                              else if (oldTime < 1080 && time >= 1080)
                                updates.environment = 'night';
                              updateSessionState(updates);
                              AudioManager.play('rest');
                            }}
                            className={
                              'bg-emerald-950/40 border border-emerald-700/50 hover:bg-emerald-600 hover:text-white text-emerald-400 font-black text-[10px] py-2 rounded-xl transition-all shadow-md uppercase tracking-wider flex items-center justify-center gap-1'
                            }
                          >
                            {[
                              <span key={'icon'}>{'☕'}</span>,
                              '+ 4h (D. Curto)',
                            ]}
                          </button>,
                          <button key="k862-27"
                            onClick={() => {
                              let currentDay = sessionState?.day || 1;
                              let oldTime =
                                sessionState?.timeMinutes !== undefined
                                  ? sessionState.timeMinutes
                                  : 480;
                              let time = oldTime + 480; // 8 hours
                              if (time >= 1440) {
                                time -= 1440;
                                currentDay++;
                              }

                              const updates = {
                                day: currentDay,
                                timeMinutes: time,
                                triggerRest: {
                                  type: 'long',
                                  timestamp: Date.now(),
                                },
                              };
                              // Check if crossed 6am or 6pm
                              if (oldTime < 360 && time >= 360)
                                updates.environment = 'none';
                              else if (oldTime < 1080 && time >= 1080)
                                updates.environment = 'night';
                              else if (time < oldTime) {
                                // Crossed midnight
                                if (time >= 360) updates.environment = 'none';
                              }

                              updateSessionState(updates);
                              AudioManager.play('rest');
                            }}
                            className={
                              'bg-indigo-900/40 border border-indigo-700/50 hover:bg-indigo-600 hover:text-white text-indigo-400 font-black text-[10px] py-2 rounded-xl transition-all shadow-md uppercase tracking-wider flex items-center justify-center gap-1'
                            }
                          >
                            {[
                              <span key={'icon'}>{'🏕️'}</span>,
                              '+ 8h (D. Longo)',
                            ]}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>
            ),

            // ABA: CLIMATE (Cenas & Clima)
            activeTab === 'climate' && (
              <div
                key={'content-climate'}
                className={'space-y-6 animate-fade-in-fast'}
              >
                {[
                  <div key={'scene-section'} className={'space-y-4'}>
                    {[
                      <h3
                        key={'scene-title'}
                        className={
                          'text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-2'
                        }
                      >
                        {[
                          <span key={'scene-icon'}>{'🎬'}</span>,
                          'Controle de Cenas',
                        ]}
                      </h3>,
                      <div
                        key={'scene-grid'}
                        className={'grid grid-cols-1 gap-3'}
                      >
                        {[
                          <button
                            key={'btn-cinematic'}
                            onClick={() => {
                              const rawUrl = prompt(
                                'Link da Imagem para Cinematic (Revelação Dramática):',
                                'https://'
                              );
                              if (rawUrl && rawUrl !== 'https://') {
                                const url = parseImageUrl(rawUrl);
                                updateSessionState({
                                  cutscene: { url, timestamp: Date.now() },
                                });
                              }
                            }}
                            className={
                              'w-full bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 hover:from-blue-600 hover:to-indigo-600 text-blue-200 font-black text-[10px] py-4 rounded-2xl transition-all shadow-lg uppercase tracking-[0.2em] flex items-center justify-center gap-3 group'
                            }
                          >
                            {[
                              <span
                                key={'icon'}
                                className={
                                  'text-lg group-hover:scale-125 transition-transform'
                                }
                              >
                                {'📽️'}
                              </span>,
                              'Iniciar Cinematic',
                            ]}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>,

                  <div
                    key={'env-section'}
                    className={'space-y-4 pt-4 border-t border-slate-800/80'}
                  >
                    {[
                      <h3
                        key={'env-title'}
                        className={
                          'text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-2'
                        }
                      >
                        {[
                          <span key={'env-icon'}>{'⛅'}</span>,
                          'Rastreador de Ambiente',
                        ]}
                      </h3>,
                      <div
                        key={'env-grid'}
                        className={'grid grid-cols-2 gap-3'}
                      >
                        {ENVIRONMENTS.map((env) => {
                          const activeEnvs = Array.isArray(
                            sessionState?.environment
                          )
                            ? sessionState.environment
                            : sessionState?.environment &&
                                sessionState.environment !== 'none'
                              ? [sessionState.environment]
                              : [];
                          const isActive =
                            (env.id === 'none' &&
                              (activeEnvs.length === 0 ||
                                activeEnvs.includes('none'))) ||
                            activeEnvs.includes(env.id);

                          return (
                            <button
                              key={env.id}
                              onClick={() => {
                                let nextEnvs = [...activeEnvs].filter(
                                  (x) => x !== 'none'
                                );
                                if (env.id === 'none') {
                                  nextEnvs = ['none'];
                                } else {
                                  if (nextEnvs.includes(env.id)) {
                                    nextEnvs = nextEnvs.filter(
                                      (x) => x !== env.id
                                    );
                                  } else {
                                    // Exclusividade mútua entre Noite e Lua de Sangue
                                    if (env.id === 'night')
                                      nextEnvs = nextEnvs.filter(
                                        (x) => x !== 'blood-moon'
                                      );
                                    if (env.id === 'blood-moon')
                                      nextEnvs = nextEnvs.filter(
                                        (x) => x !== 'night'
                                      );
                                    nextEnvs.push(env.id);
                                  }
                                }
                                if (nextEnvs.length === 0) nextEnvs = ['none'];

                                const newState = { environment: nextEnvs };

                                // Se ativou um clima com áudio correspondente, toca automaticamente
                                if (
                                  env.id !== 'none' &&
                                  nextEnvs.includes(env.id)
                                ) {
                                  const matchingAtmos = atmospheres.find(
                                    (a) => a.id === env.id
                                  );
                                  if (matchingAtmos) {
                                    newState.ambientMusic = {
                                      id: matchingAtmos.id,
                                      url: matchingAtmos.url,
                                      volume:
                                        sessionState.ambientMusic?.volume ??
                                        0.4,
                                    };
                                  }
                                }
                                updateSessionState(newState);
                              }}
                              className={`p-4 rounded-2xl flex items-center gap-3 transition-all border ${
                                isActive
                                  ? 'bg-amber-600/20 border-amber-400 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.25)]'
                                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-amber-500/30 hover:text-slate-300'
                              }`}
                            >
                              {[
                                <span
                                  key={`env-icon-${env.id}`}
                                  className={'text-lg'}
                                >
                                  {env.icon}
                                </span>,
                                <span
                                  key={`env-label-${env.id}`}
                                  className={'text-[10px] font-black uppercase'}
                                >
                                  {env.label}
                                </span>,
                              ]}
                            </button>
                          );
                        })}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>
            ),

            // ABA: NOTES
            activeTab === 'notes' && (
              <div
                key={'content-notes'}
                className={'space-y-4 animate-fade-in-fast'}
              >
                {[
                  <div
                    key={'notes-header'}
                    className={'flex justify-between items-center px-2'}
                  >
                    {[
                      <h3
                        key={'notes-title'}
                        className={
                          'text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-2'
                        }
                      >
                        {[
                          <span key={'notes-icon'}>{'📝'}</span>,
                          'Notas do Mestre (Privado)',
                        ]}
                      </h3>,
                      sessionState?.masterNotes && (
                        <button
                          key={'notes-clear-btn'}
                          onClick={() => {
                            if (confirm('Limpar todas as notas?'))
                              updateSessionState({ masterNotes: '' });
                          }}
                          className={
                            'text-[8px] text-red-500 font-bold uppercase hover:text-red-400'
                          }
                        >
                          {'Limpar'}
                        </button>
                      ),
                    ]}
                  </div>,
                  <textarea
                    key={'notes-textarea'}
                    className={
                      'w-full bg-slate-950 border border-slate-800 rounded-2xl p-6 text-xs text-slate-300 outline-none focus:border-purple-500/50 resize-none h-80 shadow-inner custom-scrollbar transition-colors'
                    }
                    placeholder={'Segredos, nomes de NPCs, planos malignos...'}
                    value={localNotes}
                    onChange={(e) => setLocalNotes(e.target.value)}
                  />,
                ]}
              </div>
            ),
          ]}
        </div>,
      ]}
    </div>
  );
}
