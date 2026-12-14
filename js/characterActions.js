import { verifyRoomPassword } from './roomPassword.js';
import { checkRoomPassword } from './roomPasswordServer.js';
import {
  loadCharacterSheet,
  loadPlayerList,
  updateSheetViaScript,
  extractSpreadsheetId,
} from './utils.js';

export function createCharacterActions({
  db,
  currentAppId,
  characterName,
  user,
  userProfile,
  allCharacters,
  isMasterAuthenticated,
  setIsMasterAuthenticated,
  authenticatedCharacters,
  setAuthenticatedCharacters,
  defaultPericias,
  scriptWebhook,
  setCharacterName,
  setView,
  setCharacterData,
  setCharacterSheetData,
  setCreationDraft,
  setCreatingCharacter,
  setIsCreating,
  setIsNewCharacter,
  creationDraft,
  creatingCharacter,
  view,
  characterSheetData,
  characterData,
}) {
  const saveCharacter = async (name, data) => {
    await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('characters')
      .doc(name.toLowerCase())
      .set(data, { merge: true });
    const url = data.url || data.sheetUrl || data.sheetData?.url;
    const sid = extractSpreadsheetId(url);
    if (sid) updateSheetViaScript(scriptWebhook, sid, data.sheetData || data);
  };

  const selectCharacter = async (name) => {
    if (name.toLowerCase() === 'mestre') {
      const isMasterSaved =
        isMasterAuthenticated ||
        localStorage.getItem('master_auth_' + currentAppId) === 'true' ||
        localStorage.getItem('global_master_auth') === 'true' ||
        !!userProfile?.isGlobalMaster;

      if (isMasterSaved) {
        setIsMasterAuthenticated(true);
        setCharacterName('Mestre');
        setView('master');
        return;
      }

      const vaultSnap = await db
        .collection('artifacts')
        .doc(currentAppId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('vault')
        .get();
      const masterPass = vaultSnap.data()?.password;

      let passCorrect = false;
      if (masterPass) {
        if (prompt('Senha do Mestre:') === masterPass) passCorrect = true;
        else return alert('Senha Incorreta!');
      } else {
        const sessionSnap = await db
          .collection('artifacts')
          .doc(currentAppId)
          .collection('public')
          .doc('data')
          .collection('global')
          .doc('session')
          .get();
        const roomPass = sessionSnap.data()?.roomPassword; const __hasPw = sessionSnap.data()?.hasPassword===true || !!roomPass;
        if (
          !__hasPw ||
          (await checkRoomPassword(currentAppId, prompt('Senha do Mestre (Senha da Sala):'), roomPass, null, verifyRoomPassword)).ok)
          passCorrect = true;
        else return alert('Senha Incorreta!');
      }

      if (passCorrect) {
        localStorage.setItem('master_auth_' + currentAppId, 'true');
        setIsMasterAuthenticated(true);
        setCharacterName('Mestre');
        setView('master');
      }
      return;
    }

    const char = allCharacters.find(
      (c) => (c.name || c.Personagem || '').toLowerCase() === name.toLowerCase()
    );
    if (!char) return;

    // Se o herói já pertence a outro usuário, impede outros de entrarem (exceto se for o Mestre autenticado)
    if (
      !isMasterAuthenticated &&
      char.ownerUid &&
      (!user || user.isAnonymous || char.ownerUid !== user.uid)
    ) {
      return alert(
        `Este herói pertence a ${char.ownerName || 'outro aventureiro'} e está bloqueado.`
      );
    }

    // Se NÃO for o mestre autenticado e o personagem NÃO estiver autenticado nesta sessão, exige o PIN
    if (
      !isMasterAuthenticated &&
      !authenticatedCharacters.includes(name) &&
      char.pin
    ) {
      if (prompt(`PIN de ${char.name}:`) === char.pin) {
        setAuthenticatedCharacters((prev) => [...prev, name]);
      } else {
        return alert('PIN Incorreto!');
      }
    }

    let updatedChar = { ...char };
    if (!updatedChar.sheetData) {
      updatedChar.sheetData = {};
    }
    if (
      !updatedChar.sheetData.pericias ||
      Object.keys(updatedChar.sheetData.pericias).length === 0
    ) {
      updatedChar.sheetData.pericias = defaultPericias;
      await db
        .collection('artifacts')
        .doc(currentAppId)
        .collection('public')
        .doc('data')
        .collection('characters')
        .doc(name.toLowerCase())
        .set({ sheetData: { pericias: defaultPericias } }, { merge: true });
    }

    setCharacterName(name);
    if (updatedChar.sheetData) {
      setCharacterData(updatedChar);
      setCharacterSheetData(updatedChar.sheetData);
      setView('sheet');
    } else {
      const url = updatedChar.url || updatedChar.URL;
      if (url) {
        const data = await loadCharacterSheet(url);
        if (data) {
          saveCharacter(name, { ...updatedChar, name, sheetData: data });
          setCharacterData({ ...updatedChar, sheetData: data });
          setCharacterSheetData(data);
          setView('sheet');
        }
      }
    }
  };

  const createNewCharacter = async (charOrName) => {
    if (charOrName === null) {
      // Inicia um draft vazio para o mentor poder ajudar
      setCreationDraft({
        allowEditing: true,
        info: { 'Nome do Personagem': '', Classe: '---', XP: '0', Nivel: '1' },
        atributos: {
          FOR: '10',
          DES: '10',
          CON: '10',
          INT: '10',
          SAB: '10',
          CAR: '10',
        },
        recursos: {
          CA: '10',
          Iniciativa: '0',
          'PV Máximo': '10',
          'PV Atual': '10',
          'PV Temporário': '0',
          'PV Perdido': '0',
        },
        outros: { Talentos: [], PO: '0' },
      });
      return setCreatingCharacter(true);
    }
    if (charOrName === false) {
      setCreationDraft(null);
      return setCreatingCharacter(false);
    }
    setIsCreating(true);

    let finalName = '';
    let finalImageUrl = '';
    let finalSenda = '';
    let finalSheetData = null;

    if (typeof charOrName === 'object' && charOrName.sheetData) {
      // Criação rica via Wizard
      finalName = charOrName.name;
      finalImageUrl = charOrName.imageUrl || '';
      finalSheetData = charOrName.sheetData;
      finalSenda = charOrName.senda || charOrName.sheetData.info?.Classe || '';
    } else {
      // Criação clássica
      finalName = charOrName;
      finalSheetData = creationDraft || {
        allowEditing: true,
        info: {
          'Nome do Personagem': finalName,
          Classe: '---',
          XP: '0',
          Nivel: '1',
        },
        atributos: {
          FOR: '10',
          DES: '10',
          CON: '10',
          INT: '10',
          SAB: '10',
          CAR: '10',
        },
        recursos: {
          CA: '10',
          Iniciativa: '0',
          'PV Máximo': '10',
          'PV Atual': '10',
          'PV Temporário': '0',
          'PV Perdido': '0',
        },
        outros: { Talentos: [], PO: '0' },
        pericias: defaultPericias,
      };
    }

    const hero = {
      name: finalName,
      imageUrl: finalImageUrl,
      senda: finalSenda,
      isFirebaseOnly: true,
      deleted: false,
      sheetData: finalSheetData,
    };

    if (hero.sheetData.info)
      hero.sheetData.info['Nome do Personagem'] = finalName;
    if (!hero.sheetData.pericias) hero.sheetData.pericias = defaultPericias;

    hero.sheetData.allowEditing = true;
    hero.atributos = Object.fromEntries(Object.entries(hero.atributos || {}).map(([k,v]) => [k, Math.max(1, Math.min(30, parseInt(v) || 10))])); if (hero.hp) { hero.hp.max = Math.max(1, Math.min(9999, parseInt(hero.hp.max) || 1)); hero.hp.current = Math.max(0, Math.min(hero.hp.max, parseInt(hero.hp.current) || 0)); }
            try {
                await Promise.race([
                    saveCharacter(finalName, hero),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('tempo esgotado ao salvar (15s)')), 15000)),
                ]);
            } catch (err) {
                setIsCreating(false); setCreatingCharacter(false);
                alert('Não foi possível criar o herói: ' + (err && err.message ? err.message : 'erro desconhecido') + '. Seu preenchimento foi mantido; verifique a conexão e tente novamente.');
                return;
            }

    setIsNewCharacter(true);
    setCharacterName(finalName);
    setCharacterData(hero);
    setCharacterSheetData(hero.sheetData);
    setCreationDraft(null);
    setView('sheet');
    setIsCreating(false);
    setCreatingCharacter(false);
  };

  const onUpdateSheet = async (newData) => { const vaultMatch = String(currentAppId || '').match(/^cofre-([A-Za-z0-9]+)--(.+)$/); if (vaultMatch) { setCharacterSheetData(newData); await db.collection('users').doc(vaultMatch[1]).collection('characters').doc(vaultMatch[2]).set({ sheetData: newData, name: characterName, updatedAt: Date.now() }, { merge: true }); return; }
    setCharacterSheetData(newData);
    await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('characters')
      .doc(characterName.toLowerCase())
      .set({ sheetData: newData }, { merge: true });
    const list = await loadPlayerList();
    const p = list.find((x) =>
      Object.values(x).some(
        (v) => String(v).toLowerCase() === characterName.toLowerCase()
      )
    );
    const url = p
      ? p[Object.keys(p).find((k) => k.toLowerCase().includes('url'))]
      : null;
    const sid = extractSpreadsheetId(url);
    if (sid) updateSheetViaScript(scriptWebhook, sid, newData);
  };

  const updateSheetField = (sec, field, val) => {
      const __clampSheet=(v,min,max)=>{const n=parseInt(v,10);return isNaN(n)?v:String(Math.min(max,Math.max(min,n)));};
      if(field==='CA') val=__clampSheet(val,0,50);
      else if(field==='PV Máximo'||field==='PV Maximo') val=__clampSheet(val,1,9999);
      else if(field==='PV Atual') val=__clampSheet(val,0,9999);
      else if(sec==='atributos') val=__clampSheet(val,1,30);
      else if(sec==='outros'&&['PO','PP','PC','PE','PL'].includes(field)) val=__clampSheet(val,0,999999999);
    // Se estiver em modo de criação (LoginView), atualiza o draft
    if (view === 'login' || creatingCharacter) {
      setCreationDraft((prev) => {
        let next = { ...(prev || {}) };
        if (field === null) next[sec] = val;
        else next[sec] = { ...next[sec], [field]: val };
        return next;
      });
      return;
    }

    if (!characterSheetData) return;
    let next = { ...characterSheetData };
    if (field === null) next[sec] = val;
    else next[sec] = { ...next[sec], [field]: val };
    setCharacterSheetData(next);
    const full = { ...characterData, sheetData: next };
    setCharacterData(full);
    saveCharacter(characterName, full);
  };

  const updateCharacterHP = async (name, delta) => {
    const targetChar = allCharacters.find(
      (charItem) => charItem.name.toLowerCase() === name.toLowerCase()
    );
    if (!targetChar) return;
    const nextCharData = JSON.parse(JSON.stringify(targetChar));
    if (!nextCharData.sheetData) nextCharData.sheetData = { recursos: {} };
    let pvPerdido =
      parseInt(nextCharData.sheetData.recursos['PV Perdido']) || 0;
    let pvTemporario =
      parseInt(nextCharData.sheetData.recursos['PV Temporário']) || 0;
    const pvMaximo =
      parseInt(nextCharData.sheetData.recursos['PV Máximo']) || 10;
    if (delta > 0) pvPerdido = Math.max(0, pvPerdido - delta);
    else {
      const damageMagnitude = Math.abs(delta);
      if (pvTemporario >= damageMagnitude) pvTemporario -= damageMagnitude;
      else {
        pvPerdido += damageMagnitude - pvTemporario;
        pvTemporario = 0;
      }
    }
    nextCharData.sheetData.recursos['PV Perdido'] = pvPerdido;
    nextCharData.sheetData.recursos['PV Temporário'] = pvTemporario;
    nextCharData.sheetData.recursos['PV Atual'] =
      pvMaximo - pvPerdido + pvTemporario;
    await saveCharacter(name, nextCharData);
  };

  const deleteCharacter = async (name) => {
    await db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('characters')
      .doc(name.toLowerCase())
      .set({ deleted: true }, { merge: true });
  };

  const updateCharacterConditions = async (name, conds) => {
    const ref = db
      .collection('artifacts')
      .doc(currentAppId)
      .collection('public')
      .doc('data')
      .collection('characters')
      .doc(name.toLowerCase());
    const snap = await ref.get();
    if (snap.exists) {
      const d = snap.data();
      d.sheetData.info['Condicoes'] = JSON.stringify(conds);
      await ref.set(d);
      const sid = extractSpreadsheetId(d.url || d.sheetUrl || d.sheetData?.url);
      if (sid) updateSheetViaScript(scriptWebhook, sid, d.sheetData);
    }
  };

  const updateCharacterXP = async (name, xp) => {
    const targetChar = allCharacters.find(
      (charItem) => charItem.name.toLowerCase() === name.toLowerCase()
    );
    if (!targetChar) return;
    const nextCharData = JSON.parse(JSON.stringify(targetChar));
    nextCharData.sheetData.info['XP'] = xp;
    await saveCharacter(name, nextCharData);
  };

  return {
    selectCharacter,
    createNewCharacter,
    saveCharacter,
    onUpdateSheet,
    updateSheetField,
    updateCharacterHP,
    deleteCharacter,
    updateCharacterConditions,
    updateCharacterXP,
  };
}
