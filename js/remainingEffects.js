import React from 'react';
const { useEffect } = React;

export function useRemainingEffects({
  characterName,
  allCharacters,
  setCharacterData,
  setCharacterSheetData,
  user,
  currentAppId,
  setRollHistory,
  setRecentRolls,
  setShowHandout,
  sessionState,
  lastDayRef,
  updateSessionState,
  lastHPs,
  db,
  updateSouls,
}) {
  // Atualização local do personagem selecionado
  useEffect(() => {
    if (!characterName || allCharacters.length === 0) return;
    const char = allCharacters.find(
      (c) =>
        (c.name || c.Personagem || '').toLowerCase() ===
        characterName.toLowerCase()
    );
    if (char) {
      setCharacterData(char);
      if (char.sheetData) setCharacterSheetData(char.sheetData);
    }
  }, [allCharacters, characterName]);

  // Rolagens
  useEffect(() => {
    if (!user) return;
    const unsub = db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('rolls')
      .orderBy('timestamp', 'desc')
      .limit(50)
      .onSnapshot((snap) => {
        const rolls = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        const isM = characterName.toLowerCase() === 'mestre';
        const filtered = isM ? rolls : rolls.filter((r) => !r.secret);
        setRollHistory(filtered);
        setRecentRolls(filtered.slice(0, 20));
      });
    return () => unsub();
  }, [user, characterName, currentAppId]);

  // Handout Reset
  useEffect(() => {
    setShowHandout(true);
  }, [sessionState.handout]);

  // Bargain Tick (Days)
  useEffect(() => {
    if (sessionState.day > lastDayRef.current) {
      const active = sessionState.devilsBargain?.activeBargains || [];
      const updated = active
        .map((b) =>
          (b.unit === 'days' || b.unit === 'Dias') && b.unit !== 'permanent'
            ? { ...b, duration: b.duration - 1 }
            : b
        )
        .filter((b) => b.unit === 'permanent' || b.duration > 0);
      if (JSON.stringify(active) !== JSON.stringify(updated))
        updateSessionState({
          devilsBargain: {
            ...sessionState.devilsBargain,
            activeBargains: updated,
          },
        });
    }
    lastDayRef.current = sessionState.day;
  }, [sessionState.day]);

  // Monitor de Mortes (Grimório de Almas)
  useEffect(() => {
    if (allCharacters.length === 0) return;

    const autoCount = sessionState.soulSettings?.autoCountDeaths ?? true;

    // Filtramos apenas personagens que realmente morreram nesta iteração
    const newDeaths = [];
    allCharacters.forEach((char) => {
      if (char.name.toLowerCase() === 'mestre') return;
      const id = char.name.toLowerCase();
      const max = parseInt(char.sheetData?.recursos?.['PV Máximo']) || 10;
      const perd = parseInt(char.sheetData?.recursos?.['PV Perdido']) || 0;
      const tmp = parseInt(char.sheetData?.recursos?.['PV Temporário']) || 0;
      const curr = max - perd + tmp;

      // Se morreu agora e antes estava vivo
      if (curr <= 0 && lastHPs.current[id] > 0) {
        if (autoCount) newDeaths.push(char);
      }
      lastHPs.current[id] = curr;
    });

    if (newDeaths.length > 0) {
      // Usamos uma função assíncrona para buscar o estado atual e atualizar
      const processDeaths = async () => {
        const snap = await db
          .collection('artifacts')
          .doc(currentAppId)
          .collection('public')
          .doc('data')
          .collection('global')
          .doc('souls')
          .get();
        let currentSouls = snap.exists ? snap.data().list || [] : [];

        newDeaths.forEach((char) => {
          const id = char.name.toLowerCase();
          const exists = currentSouls.find((s) => s.name.toLowerCase() === id);
          if (exists) {
            currentSouls = currentSouls.map((s) =>
              s.name.toLowerCase() === id ? { ...s, deaths: s.deaths + 1 } : s
            );
          } else {
            currentSouls.push({
              id: Date.now(),
              name: char.name,
              className: char.sheetData?.info?.['Classe'] || 'Aventureiro',
              deaths: 1,
            });
          }
        });

        await updateSouls(currentSouls);
      };
      processDeaths();
    }
  }, [allCharacters]); // Removemos 'souls' da dependência para evitar loop
}
