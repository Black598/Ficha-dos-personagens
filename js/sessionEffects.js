import React from 'react';
const { useEffect, useRef } = React;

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
  // Campanhas descobertas fora do indice, preservadas entre navegações.
  const discoveredCampaignsRef = useRef(new Map());

  // Campanhas
  useEffect(() => {
    let directoryCampaigns = [
      {
        id: DEFAULT_APP_ID,
        name: 'Dungeon Delvers (Original)',
        // Sem saber se há senha ainda: protegida (fail-closed).
        hasPassword: true,
        isPublic: true,
      },
    ];
    const discoveredCampaigns = discoveredCampaignsRef.current;

    const publishCampaigns = () => {
      const campaignsById = new Map(
        directoryCampaigns.map((campaign) => [campaign.id, campaign])
      );

      // Fail-closed: o hasPassword do índice é só dica de exibição. Se a
      // sessão real (discovery) tem senha, a campanha é protegida mesmo
      // que o índice diga o contrário. isPublic: false explícito em
      // qualquer fonte esconde a campanha.
      for (const [id, campaign] of discoveredCampaigns) {
        const entry = campaignsById.get(id);
        if (!entry) {
          campaignsById.set(id, campaign);
        } else {
          campaignsById.set(id, {
            ...campaign,
            ...entry,
            hasPassword: !!(entry.hasPassword || campaign.hasPassword),
            isPublic:
              entry.isPublic === false || campaign.isPublic === false
                ? false
                : true,
          });
        }
      }

      setCampaigns([...campaignsById.values()]);
    };

    const unsubDirectory = db
      .collection('artifacts')
      .doc('global_directory')
      .collection('public')
      .doc('campaign_list')
      .onSnapshot(
        (doc) => {
          if (doc.exists && Array.isArray(doc.data().list)) {
            directoryCampaigns = doc.data().list;
            publishCampaigns();
          } else {
            directoryCampaigns = [
              {
                id: DEFAULT_APP_ID,
                name: 'Dungeon Delvers (Original)',
                // Sem saber se há senha ainda: protegida (fail-closed).
                hasPassword: true,
                isPublic: true,
              },
            ];
            publishCampaigns();
            db.collection('artifacts')
              .doc('global_directory')
              .collection('public')
              .doc('campaign_list')
              .set({ list: directoryCampaigns }, { merge: true });
          }
        },
        (error) =>
          console.error('Erro ao carregar o índice de campanhas:', error)
      );

    // Descoberta de campanhas fora do indice: leitura unica (get) ao abrir
    // a lista de campanhas (view 'landing'), repetida ao voltar para ela.
    // Antes era um onSnapshot em collectionGroup('global'), que mantinha uma
    // assinatura ao vivo dos documentos de sessao de TODAS as campanhas
    // desde a tela inicial. Dentro de uma campanha, a sessao continua ao
    // vivo pelo listener direcionado ao documento da campanha atual.
    let cancelledDiscovery = false;
    if (view === 'landing') {
      db.collectionGroup('global')
        .get()
        .then((snapshot) => {
          if (cancelledDiscovery) return;
        discoveredCampaigns.clear();

        snapshot.docs.forEach((doc) => {
          const path = doc.ref.path.split('/');
          if (
            doc.id !== 'session' ||
            path.length !== 6 ||
            path[0] !== 'artifacts' ||
            !path[1].startsWith('rpg-') ||
            path[2] !== 'public' ||
            path[3] !== 'data' ||
            path[4] !== 'global'
          ) {
            return;
          }

          const data = doc.data();
          const id = path[1];
          discoveredCampaigns.set(id, {
            id,
            name:
              data.campaignName ||
              data.name ||
              id.replace(/^rpg-/, '').replace(/-/g, ' ').toUpperCase(),
            hasPassword: data.hasPassword===true || Boolean(data.roomPassword),
          });
        });

        publishCampaigns();
        })
        .catch((error) =>
          console.error('Erro ao descobrir campanhas no Firestore:', error),
        );
    }

    return () => {
      unsubDirectory();
      cancelledDiscovery = true;
    };
  }, [db, DEFAULT_APP_ID, setCampaigns, view]);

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
