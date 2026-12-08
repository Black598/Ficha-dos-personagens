import React from 'react';
const { useEffect } = React;

export function useSessionEffects({
  db,
  DEFAULT_APP_ID,
  DEFAULT_SESSION_STATE,
  setCampaigns,
  currentAppId,
  userProfile,
  setIsMasterAuthenticated,
  setAuthenticatedCharacters,
  setSessionState,
  user,
  view,
  lastTriggerSound,
  setLastTriggerSound,
  AudioManager,
  setTurnState,
  setSouls,
}) {
  // Campanhas
  useEffect(() => {
    const unsub = db
      .collection('artifacts')
      .doc('global_directory')
      .collection('public')
      .doc('campaign_list')
      .onSnapshot((doc) => {
        if (doc.exists && doc.data().list) setCampaigns(doc.data().list);
        else {
          const init = [
            { id: DEFAULT_APP_ID, name: 'Dungeon Delvers (Original)' },
          ];
          db.collection('artifacts')
            .doc('global_directory')
            .collection('public')
            .doc('campaign_list')
            .set({ list: init }, { merge: true });
          setCampaigns(init);
        }
      });
    return () => unsub();
  }, []);

  useEffect(() => {
    localStorage.setItem('selected_rpg', currentAppId);
    const isMasterSaved =
      localStorage.getItem('master_auth_' + currentAppId) === 'true' ||
      localStorage.getItem('global_master_auth') === 'true' ||
      !!userProfile?.isGlobalMaster;
    setIsMasterAuthenticated(isMasterSaved);
    setAuthenticatedCharacters([]);
    setSessionState(DEFAULT_SESSION_STATE);
  }, [currentAppId, userProfile]);

  // Sincronização de Sessão (Real-time)
  useEffect(() => {
    if (!user) return;
    const unsub = db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('session')
      .onSnapshot((doc) => {
        if (doc.exists) {
          const data = doc.data();
          setSessionState({ ...DEFAULT_SESSION_STATE, ...data });
          if (
            data.triggerSound &&
            (!lastTriggerSound ||
              data.triggerSound.timestamp !== lastTriggerSound.timestamp)
          ) {
            setLastTriggerSound(data.triggerSound);
            if (
              data.triggerSound.type &&
              (view === 'sheet' || view === 'character' || view === 'master')
            ) {
              AudioManager.play(data.triggerSound.type);
            }
          }
        } else {
          // Se o documento não existe (ex: nova campanha), reseta para as configurações limpas padrão
          setSessionState(DEFAULT_SESSION_STATE);
        }
      });
    return () => unsub();
  }, [user, currentAppId, view]);

  // Turnos e Almas
  useEffect(() => {
    if (!user) return;
    const unsubTurns = db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('turnState')
      .onSnapshot((doc) =>
        setTurnState(doc.exists ? doc.data() : { activeChar: '', round: 1 })
      );
    const unsubSouls = db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('souls')
      .onSnapshot((doc) => setSouls(doc.exists ? doc.data().list || [] : []));
    return () => {
      unsubTurns();
      unsubSouls();
    };
  }, [user, currentAppId]);
}
