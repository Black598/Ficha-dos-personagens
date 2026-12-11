import React from 'react';
import { parseAudioUrl } from './utils.js';
const { useEffect } = React;

export function useAudioChatEffects({
  AudioManager,
  routerTarget,
  view,
  characterName,
  setExternalRoll,
  sessionState,
  lastGlobalSFX,
  setLastGlobalSFX,
  user,
  setChatMessages,
  currentAppId,
  setHasNewMessage,
  db,
}) {
  // Sincroniza o escopo de áudio do AudioManager (Mestre vs Jogadores individuais)
  useEffect(() => {
    let scope = 'default';
    if (routerTarget === 'master') {
      scope = 'Mestre';
    } else if ((view === 'sheet' || view === 'character') && characterName) {
      scope = characterName;
    }
    AudioManager.setScope(scope);
    // Limpa rolagem externa pendente para evitar dados rolando ao trocar de tela
    setExternalRoll(null);
  }, [view, characterName]);

  // Música e SFX (Apenas silenciados em landing e login)
  useEffect(() => {
    if (view !== 'sheet' && view !== 'character' && view !== 'master') {
      AudioManager.stopAll();
      return;
    }
    const amb = sessionState.ambientMusic;
    if (amb && amb.url)
      amb.fadeOut
        ? AudioManager.stopAmbient('global', true)
        : AudioManager.playAmbient(amb.url, 'global', amb.volume ?? 0.5);
    else AudioManager.stopAmbient('global');
  }, [sessionState.ambientMusic, view]);

  useEffect(() => {
    if (view !== 'sheet' && view !== 'character' && view !== 'master') return;
    const sfx = sessionState.globalSFX;
    if (
      sfx &&
      sfx.url &&
      (!lastGlobalSFX || sfx.timestamp !== lastGlobalSFX.timestamp)
    ) {
      setLastGlobalSFX(sfx);
      if (Date.now() - sfx.timestamp < 10000) {
        const settings = AudioManager.getSettings();
        if (settings.masterEnabled) {
          const isOwnSound =
            sfx.sender === characterName ||
            (view === 'master' && sfx.sender === 'Mestre');
          if (isOwnSound || settings.hearOthersSoundboard) {
            try {
              const audio = new Audio(parseAudioUrl(sfx.url));
              audio.volume = 0.8;

              // Define o tempo de início do corte personalizado
              const startTime = parseFloat(sfx.start) || 0;

              // Ajusta o currentTime assim que metadados estiverem carregados
              audio.addEventListener('loadedmetadata', () => {
                if (startTime < audio.duration) {
                  audio.currentTime = startTime;
                }
              });

              audio
                .play()
                .then(() => {
                  // Interrompe o áudio automaticamente após no máximo 20 segundos
                  setTimeout(() => {
                    try {
                      audio.pause();
                    } catch (e) {
                      console.warn('Falha ao pausar áudio de chat:', e);
                    }
                  }, 20000);
                })
                .catch((e) => console.error(e));

              // Também interrompe se passar de 20s do início de forma natural (timeupdate)
              audio.ontimeupdate = () => {
                if (audio.currentTime >= startTime + 20) {
                  try {
                    audio.pause();
                  } catch (e) {
                    console.warn('Falha ao pausar efeito de áudio:', e);
                  }
                }
              };
            } catch (e) {
              console.error(e);
            }
          }
        }
      }
    }
  }, [sessionState.globalSFX, lastGlobalSFX, view, characterName]);

  // Chat
  useEffect(() => {
    if (!user) return;
    setChatMessages([]);
    const unsub = db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('messages')
      .orderBy('timestamp', 'asc')
      .limitToLast(50)
      .onSnapshot((snap) => {
        const msgs = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setChatMessages(msgs);
        if (
          msgs.length > 0 &&
          msgs[msgs.length - 1].sender !== 'Mestre' &&
          view === 'master'
        )
          setHasNewMessage(true);
      });
    return () => unsub();
  }, [user, view, currentAppId]);
}
