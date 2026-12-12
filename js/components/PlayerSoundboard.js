import { uploadMediaFile } from '../mediaUpload.js';
import React from 'react';
import { AudioManager } from '../AudioManager.js';
import { parseAudioUrl } from '../utils.js';

const { useState, useEffect, useRef } = React;

export function PlayerSoundboard({
  characterSheetData,
  onUpdateSheet,
  updateSessionState,
  characterName,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [newSound, setNewSound] = useState({ name: '', url: '', icon: '🔊' });
  const [audioDuration, setAudioDuration] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const tempAudioRef = useRef(null);
  const previewTimerRef = useRef(null);

  // O soundboard fica salvo na ficha do personagem
  const soundboard = characterSheetData?.soundboard || [];

  // Limpar timers e áudios ao desmontar
  useEffect(() => {
    return () => {
      stopPreview();
    };
  }, []);

  // Sempre que o link ou arquivo mudar, tenta carregar metadados do áudio
  useEffect(() => {
    if (!newSound.url) {
      setAudioDuration(0);
      setStartTime(0);
      stopPreview();
      return;
    }

    stopPreview();

    const audio = new Audio(parseAudioUrl(newSound.url));
    tempAudioRef.current = audio;

    const handleLoadedMetadata = () => {
      setAudioDuration(audio.duration || 0);
      setStartTime(0);
    };

    const handleError = () => {
      setAudioDuration(0);
      setStartTime(0);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('error', handleError);

    // Dispara o load
    audio.load();

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('error', handleError);
    };
  }, [newSound.url]);

  const stopPreview = () => {
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (tempAudioRef.current) {
      try {
        tempAudioRef.current.pause();
      } catch (e) {
        console.warn('Falha ao pausar a prévia de áudio:', e);
      }
    }
    setIsPlayingPreview(false);
  };

  const handlePreview = () => {
    if (isPlayingPreview) {
      stopPreview();
      return;
    }

    if (!tempAudioRef.current || !newSound.url) return;

    stopPreview();
    setIsPlayingPreview(true);

    try {
      const audio = tempAudioRef.current;
      audio.currentTime = startTime;
      audio.volume = 0.6;

      audio.play().catch((e) => {
        console.error('[PlayerSoundboard] Erro ao reproduzir preview:', e);
        setIsPlayingPreview(false);
      });

      // Timer para parar após no máximo 20 segundos
      previewTimerRef.current = setTimeout(() => {
        stopPreview();
      }, 20000);

      // Ouvinte de tempo para parar caso o áudio termine naturalmente antes dos 20s
      audio.ontimeupdate = () => {
        if (audio.currentTime >= startTime + 20) {
          stopPreview();
        }
      };
    } catch (e) {
      console.error(e);
      setIsPlayingPreview(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 450 * 1024) {
      // O arquivo vira base64 dentro de documentos do Firestore (limite de 1 MiB); acima disso o som nao sincroniza para a mesa.
      alert('Arquivo muito grande para sincronizar com a mesa! Use um arquivo menor que 450KB ou um link direto de audio.');
      return;
    }

    
    const __onMedia = (url) => {
      const base64 = url;
      setNewSound({ ...newSound, url: base64, name: file.name.split('.')[0] });
    };
    uploadMediaFile(file).then(__onMedia).catch((e)=>alert(e.message));
  };

  const handleAddSound = async () => {
    if (!newSound.name || !newSound.url) {
      alert('Preencha o nome e insira um som (link ou arquivo)!');
      return;
    }

    stopPreview();

    const updatedSoundboard = [
      ...soundboard,
      {
        ...newSound,
        id: Date.now(),
        start: startTime,
      },
    ];

    const updatedSheet = {
      ...characterSheetData,
      soundboard: updatedSoundboard,
    };

    await onUpdateSheet(updatedSheet);
    setNewSound({ name: '', url: '', icon: '🔊' });
    setAudioDuration(0);
    setStartTime(0);
    setIsAdding(false);
    AudioManager.play('click');
  };

  const handleRemoveSound = async (id) => {
    stopPreview();
    const updatedSoundboard = soundboard.filter((s) => s.id !== id);
    const updatedSheet = {
      ...characterSheetData,
      soundboard: updatedSoundboard,
    };
    await onUpdateSheet(updatedSheet);
  };

  const playSound = async (sound) => {
    // Arquivo enviado vira data URL (base64) e vai inteiro no documento da
    // sessao. Se passar do limite do Firestore (1 MiB), a escrita falha e
    // antes ninguem ouvia nada, nem quem clicou (o som so tocava pelo eco
    // da sessao). Nesse caso toca local e avisa.
    const sent =
      (await updateSessionState({
        globalSFX: {
          url: sound.url,
          sender: characterName,
          timestamp: Date.now(),
          label: sound.name,
          start: sound.start || 0,
        },
      })) === true;
    if (!sent) {
      const audio = new Audio(parseAudioUrl(sound.url));
      audio.volume = 0.8;
      audio.addEventListener('loadedmetadata', () => {
        if (sound.start) audio.currentTime = sound.start;
      });
      audio.play().catch((e) => console.warn('Audio SFX bloqueado:', e));
      setTimeout(() => { audio.pause(); audio.src = ''; }, 20000);
      alert('Nao foi possivel enviar este som para a mesa (arquivo grande demais para sincronizar). Ele tocou so para voce. Use um arquivo menor ou um link direto de audio.');
    }
  };

  return (
    <div
      className={
        'p-6 bg-slate-900/40 rounded-[2.5rem] border border-slate-800 space-y-6'
      }
    >
      {[
        <div className={'flex justify-between items-center'}>
          {[
            <div>
              {[
                <h3
                  className={
                    'text-amber-500 font-black uppercase text-[10px] tracking-widest'
                  }
                >
                  {'🔊 Seu Soundpad'}
                </h3>,
                <p className={'text-[9px] text-slate-500 italic'}>
                  {'Sons de até 20s configurados com corte inteligente'}
                </p>,
              ]}
            </div>,
            <button
              onClick={() => {
                stopPreview();
                setIsAdding(!isAdding);
              }}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isAdding ? 'bg-red-500 text-white rotate-45' : 'bg-amber-600 text-slate-900 hover:scale-110'}`}
            >
              {'+'}
            </button>,
          ]}
        </div>,

        isAdding && (
          <div
            className={
              'bg-slate-950/80 p-6 rounded-3xl border border-amber-500/20 space-y-4 animate-in slide-in-from-top-4'
            }
          >
            {[
              <div className={'grid grid-cols-1 md:grid-cols-2 gap-4'}>
                {[
                  <div className={'space-y-2'}>
                    {[
                      <p
                        className={
                          'text-[8px] font-black text-slate-500 uppercase px-2'
                        }
                      >
                        {'Nome do Grito/Som'}
                      </p>,
                      <input
                        placeholder={'Ex: Grito de Guerra'}
                        value={newSound.name}
                        onChange={(e) =>
                          setNewSound({ ...newSound, name: e.target.value })
                        }
                        className={
                          'w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500/50'
                        }
                      />,
                    ]}
                  </div>,
                  <div className={'space-y-2'}>
                    {[
                      <p
                        className={
                          'text-[8px] font-black text-slate-500 uppercase px-2'
                        }
                      >
                        {'Ícone (Emoji)'}
                      </p>,
                      <input
                        placeholder={'⚔️'}
                        value={newSound.icon}
                        onChange={(e) =>
                          setNewSound({ ...newSound, icon: e.target.value })
                        }
                        className={
                          'w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500/50 text-center'
                        }
                      />,
                    ]}
                  </div>,
                ]}
              </div>,
              <div className={'space-y-2'}>
                {[
                  <p
                    className={
                      'text-[8px] font-black text-slate-500 uppercase px-2'
                    }
                  >
                    {'Link MP3 ou Subir Arquivo (Max 450KB)'}
                  </p>,
                  <div className={'flex gap-2'}>
                    {[
                      <input
                        placeholder={'https://...audio.mp3'}
                        value={
                          newSound.url.startsWith('data:')
                            ? 'Arquivo Carregado ✓'
                            : newSound.url
                        }
                        disabled={newSound.url.startsWith('data:')}
                        onChange={(e) =>
                          setNewSound({ ...newSound, url: e.target.value })
                        }
                        className={
                          'flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500/50'
                        }
                      />,
                      newSound.url.startsWith('data:') && (
                        <button
                          onClick={() => setNewSound({ ...newSound, url: '' })}
                          className={
                            'px-3 bg-red-950 text-red-400 border border-red-900/50 rounded-xl text-xs'
                          }
                        >
                          {'Remover'}
                        </button>
                      ),
                      <label
                        className={
                          'bg-slate-800 hover:bg-slate-700 px-4 flex items-center justify-center rounded-xl cursor-pointer text-xl'
                        }
                      >
                        {[
                          '📁',
                          <input
                            type={'file'}
                            accept={'audio/*'}
                            onChange={handleFileUpload}
                            className={'hidden'}
                          />,
                        ]}
                      </label>,
                    ]}
                  </div>,
                ]}
              </div>,

              // Interface de Corte e Preview se áudio carregado com sucesso
              audioDuration > 0 && (
                <div
                  className={
                    'bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 space-y-4'
                  }
                >
                  {[
                    <div className={'flex justify-between items-center'}>
                      {[
                        <span
                          className={
                            'text-[9px] font-black text-slate-400 uppercase'
                          }
                        >{`Duração total: ${audioDuration.toFixed(1)}s`}</span>,
                        <span
                          className={
                            'text-[9px] font-black text-amber-500 uppercase'
                          }
                        >{`Janela de Corte: ${startTime.toFixed(1)}s até ${Math.min(audioDuration, startTime + 20).toFixed(1)}s`}</span>,
                      ]}
                    </div>,
                    <div className={'space-y-2'}>
                      {[
                        <label
                          className={
                            'text-[8px] font-black text-slate-500 uppercase block'
                          }
                        >
                          {'Tempo de Início (Corte)'}
                        </label>,
                        <div className={'flex gap-4 items-center'}>
                          {[
                            <input
                              type={'range'}
                              min={0}
                              max={Math.max(0, audioDuration - 1)}
                              step={0.1}
                              value={startTime}
                              onChange={(e) => {
                                stopPreview();
                                setStartTime(parseFloat(e.target.value));
                              }}
                              className={
                                'flex-grow h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500'
                              }
                            />,
                            <input
                              type={'number'}
                              min={0}
                              max={Math.max(0, audioDuration - 1)}
                              step={0.1}
                              value={startTime.toFixed(1)}
                              onChange={(e) => {
                                stopPreview();
                                const val = parseFloat(e.target.value) || 0;
                                setStartTime(
                                  Math.max(0, Math.min(audioDuration - 1, val))
                                );
                              }}
                              className={
                                'w-20 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white text-center font-mono outline-none'
                              }
                            />,
                          ]}
                        </div>,
                      ]}
                    </div>,
                    <button
                      onClick={handlePreview}
                      className={`w-full font-black py-2.5 rounded-xl uppercase text-[9px] tracking-widest transition-all border flex items-center justify-center gap-2 ${
                        isPlayingPreview
                          ? 'bg-red-950/40 border-red-500/50 text-red-400'
                          : 'bg-amber-600/10 hover:bg-amber-600/20 border-amber-500/40 text-amber-400'
                      }`}
                    >
                      {[
                        isPlayingPreview
                          ? '⏹️ Parar Preview'
                          : '▶️ Testar Faixa Cortada (Preview)',
                      ]}
                    </button>,
                  ]}
                </div>
              ),

              <button
                onClick={handleAddSound}
                className={
                  'w-full bg-amber-600 hover:bg-amber-500 text-slate-900 font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest transition-all shadow-lg active:scale-95'
                }
              >
                {'Adicionar ao Soundpad'}
              </button>,
            ]}
          </div>
        ),

        <div
          className={
            'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar'
          }
        >
          {soundboard.length === 0 ? (
            <div
              className={
                'col-span-full py-8 text-center text-slate-700 text-[10px] uppercase tracking-widest border border-dashed border-slate-800 rounded-3xl'
              }
            >
              {'Nenhum som customizado...'}
            </div>
          ) : (
            soundboard.map((sound) => (
              <div key={sound.id} className={'group relative'}>
                {[
                  <button
                    onClick={() => playSound(sound)}
                    className={
                      'w-full bg-slate-800/50 hover:bg-amber-600/20 border border-slate-800 hover:border-amber-500/50 p-4 rounded-2xl flex flex-col items-center gap-2 transition-all active:scale-95 shadow-lg'
                    }
                  >
                    {[
                      <span className={'text-2xl'}>{sound.icon}</span>,
                      <span
                        className={
                          'text-[9px] font-black uppercase text-slate-300 group-hover:text-amber-500 truncate w-full text-center'
                        }
                      >
                        {sound.name}
                      </span>,
                      sound.start > 0 && (
                        <span
                          className={'text-[7px] text-slate-500 font-mono'}
                        >{`Corte: ${sound.start.toFixed(0)}s`}</span>
                      ),
                    ]}
                  </button>,
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveSound(sound.id);
                    }}
                    className={
                      'absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full text-[8px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg'
                    }
                  >
                    {'×'}
                  </button>,
                ]}
              </div>
            ))
          )}
        </div>,
      ]}
    </div>
  );
}
