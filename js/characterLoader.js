import React from 'react';
import { loadPlayerList, parseImageUrl } from './utils.js';

const { useEffect } = React;

export function useCharacterLoader({
  user,
  currentAppId,
  DEFAULT_APP_ID,
  db,
  defaultPericias,
  setAllCharacters,
  setLoading,
}) {
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    let active = true;
    const init = async () => {
      let gPlayers = [];
      try {
        if (currentAppId === DEFAULT_APP_ID) gPlayers = await loadPlayerList();
      } catch (e) {
        console.warn('Falha ao carregar a lista global de jogadores:', e);
      }
      if (!active) return;
      const unsub = db
        .collection('artifacts')
        .doc(currentAppId)
        .collection('public')
        .doc('data')
        .collection('characters')
        .onSnapshot((snap) => {
          if (!active) return;
          const fbData = {};
          snap.forEach((docSnapshot) => {
            const charId = docSnapshot.id.toLowerCase();
            const charData = docSnapshot.data();
            fbData[charId] = charData;

            // Migração/inicialização automática de perícias para personagens existentes no banco
            if (
              charId !== 'mestre' &&
              charId !== 'sessao' &&
              charId !== 'globais' &&
              !charData.deleted
            ) {
              const sheet = charData.sheetData || {};
              if (!sheet.pericias || Object.keys(sheet.pericias).length === 0) {
                db.collection('artifacts')
                  .doc(currentAppId)
                  .collection('public')
                  .doc('data')
                  .collection('characters')
                  .doc(charId)
                  .set(
                    { sheetData: { pericias: defaultPericias } },
                    { merge: true }
                  );
              }
            }
          });
          const merged = gPlayers
            .map((player) => {
              const id = (player.Personagem || player.name || '')
                .toLowerCase()
                .trim();
              return {
                ...player,
                ...(fbData[id] || {}),
                name: player.Personagem || player.name,
              };
            })
            .filter((player) => !player.deleted);
          const gIds = gPlayers.map((player) =>
            (player.Personagem || player.name || '').toLowerCase().trim()
          );
          Object.keys(fbData).forEach((id) => {
            if (
              !gIds.includes(id) &&
              !['mestre', 'sessao', 'globais'].includes(id) &&
              !fbData[id].deleted
            ) {
              merged.push({ ...fbData[id], name: fbData[id].name || id });
            }
          });
          setAllCharacters(
            merged.map((char) => ({
              ...char,
              imageUrl: parseImageUrl(
                char.imageUrl || char.sheetData?.info?.['Avatar'] || ''
              ),
            }))
          );
          setLoading(false);
        });
      return unsub;
    };
    let unsubSnap = null;
    init().then((u) => (unsubSnap = u));
    return () => {
      active = false;
      if (unsubSnap) unsubSnap();
    };
  }, [user, currentAppId]);
}
