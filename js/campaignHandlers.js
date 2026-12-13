import { verifyRoomPassword } from './roomPassword.js';
import { checkRoomPassword, setRoomPasswordOnServer, getRoomPasswordSetupStatus } from './roomPasswordServer.js';
export function createCampaignHandlers({
  db,
  campaigns,
  currentAppId,
  DEFAULT_APP_ID,
  isMasterAuthenticated,
  userProfile,
  setCurrentAppId,
  setView,
  setCampaigns,
}) {
  const onEnterRoom = async (roomId, passwordProvided = null) => {
    const campaign = campaigns.find((c) => c.id === roomId);
    if (!campaign) return false;

    // Se for o Mestre reconhecido desta sala ou Master Global, entra direto!
    const isMasterKnown =
      isMasterAuthenticated ||
      localStorage.getItem('master_auth_' + roomId) === 'true' ||
      localStorage.getItem('global_master_auth') === 'true' ||
      !!userProfile?.isGlobalMaster;

    // Fail-closed: sempre conferir a senha real na sessão, sem confiar
    // no hasPassword do índice (que é só dica de exibição). Mestre da
    // conta e quem tem herói vinculado à conta nesta campanha entram
    // sem senha; visitante anônimo nunca tem esse passe (userProfile
    // só existe para conta logada, nunca para anônimo).
    const hasHeroInRoom = !!(
      userProfile?.uid &&
      Array.isArray(userProfile.myCharacters) &&
      userProfile.myCharacters.some((c) => c && c.campaignId === roomId)
    );
    if (!isMasterKnown && !hasHeroInRoom) {
      let correct;
      try {
        const snap = await db
          .collection('artifacts')
          .doc(roomId)
          .collection('public')
          .doc('data')
          .collection('global')
          .doc('session')
          .get();
        if (!snap.exists) throw new Error('session-not-found');
        correct = snap.data()?.roomPassword; var __hasPw = snap.data()?.hasPassword===true || !!correct;
      } catch (e) {
        // Sem conseguir confirmar se há senha, não deixar entrar.
        alert(
          'Não foi possível verificar a senha desta sala agora. Tente novamente em instantes.',
        );
        return false;
      }
      if (__hasPw) {
        const passToCheck =
          passwordProvided !== null
            ? passwordProvided
            : prompt('Senha da Sala:');
        if (!(await checkRoomPassword(roomId, passToCheck, correct, db.collection('artifacts').doc(roomId).collection('public').doc('data').collection('global').doc('session'), verifyRoomPassword)).ok) {
          if (passwordProvided === null) alert('Senha Incorreta!');
          return false;
        }
      }
    }
    setCurrentAppId(roomId);
    setView('login');
    return true;
  };

  const createNewCampaign = async (name, password = '') => {
    if (password) { const __pwStatus = await getRoomPasswordSetupStatus(); if (!__pwStatus.loggedIn) { alert('Para criar uma mesa com senha, faça login primeiro: visitante não consegue gravar a senha no servidor. Entre na sua conta e tente de novo, ou crie a mesa sem senha.'); return; } if (!__pwStatus.configured) { alert('A senha não pode ser gravada: o Worker de senha não está configurado neste build (VITE_ICON_WORKER_URL). Crie a mesa sem senha ou configure a URL do Worker e faça um novo deploy.'); return; } }
    const id = 'rpg-' + name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const doc = await db
      .collection('artifacts')
      .doc('global_directory')
      .collection('public')
      .doc('campaign_list')
      .get();
    let list = doc.exists ? doc.data().list || [] : [];
    if (list.some((c) => c.id === id)) return setCurrentAppId(id);
    list.push({ id, name, hasPassword: !!password });
    await db
      .collection('artifacts')
      .doc('global_directory')
      .collection('public')
      .doc('campaign_list')
      .set({ list }, { merge: true });
    if (password)
      await db
        .collection('artifacts')
        .doc(id)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('session')
        .set({ hasPassword: true }, { merge: true }); const __setPw=await setRoomPasswordOnServer(id,password); if(!__setPw.ok) alert(__setPw.reason === 'sem_login' ? 'Campanha criada, mas a senha não foi gravada: você não estava logado. Faça login e defina a senha no Painel do Mestre.' : __setPw.reason === 'unavailable' ? 'Campanha criada, mas a senha não foi gravada: o Worker de senha está indisponível ou não configurado neste build (VITE_ICON_WORKER_URL). Defina a senha no Painel do Mestre após configurar.' : 'Campanha criada, mas a senha não foi gravada no servidor. Defina a senha no Painel do Mestre.');
    setCurrentAppId(id);
    setView('login');
  };

  const importCampaign = async (campaignId, password = '') => {
    if (!campaignId.startsWith('rpg-'))
      return alert("ID inválido. Deve começar com 'rpg-'");
    const doc = await db
      .collection('artifacts')
      .doc('global_directory')
      .collection('public')
      .doc('campaign_list')
      .get();
    let list = doc.exists ? doc.data().list || [] : [];

    // Checa senha se a sala tiver senha
    const sessionSnap = await db
      .collection(campaignId)
      .doc('session')
      .get()
      .catch(() => null);
    const altSessionSnap = await db
      .collection('artifacts')
      .doc(campaignId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('session')
      .get()
      .catch(() => null);
    if(!sessionSnap?.exists && !altSessionSnap?.exists){alert('Campanha nao encontrada. Confira o ID e tente novamente.');return false;} const __impHasPw = altSessionSnap?.data()?.hasPassword===true || sessionSnap?.data()?.hasPassword===true; const correctPassword =
      altSessionSnap?.data()?.roomPassword || sessionSnap?.data()?.roomPassword;

    if ((correctPassword || __impHasPw) && !(await checkRoomPassword(campaignId, password, correctPassword, null, verifyRoomPassword)).ok) {
      alert('Senha da Sala Incorreta!'); return false;
    }

    if (!list.some((c) => c.id === campaignId)) {
      const charSnap = await db
        .collection('artifacts')
        .doc(campaignId)
        .collection('public')
        .doc('data')
        .collection('characters')
        .limit(1)
        .get();
      if (
        charSnap.empty &&
        !confirm('Nenhum personagem encontrado. Entrar mesmo assim?')
      )
        return;
      list.push({
        id: campaignId,
        name: campaignId.replace('rpg-', '').toUpperCase(),
        hasPassword: !!correctPassword || __impHasPw,
        isPublic: true,
      });
      await db
        .collection('artifacts')
        .doc('global_directory')
        .collection('public')
        .doc('campaign_list')
        .set({ list }, { merge: true });
      setCampaigns(list);
    }

    setCurrentAppId(campaignId);
    setView('login');
  };

  const deleteCampaign = async (id) => {
    if (id === DEFAULT_APP_ID)
      return alert('A sala padrão não pode ser excluída.');

    const snap = await db
      .collection('artifacts')
      .doc(id)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('session')
      .get();
    const correct = snap.data()?.roomPassword; const __delHasPw = snap.data()?.hasPassword===true || !!correct;
    const campaign = campaigns.find((c) => c.id === id);
    const campaignName = campaign ? campaign.name : id;

    if (__delHasPw) {
      if (!(await checkRoomPassword(id, prompt(
          `CUIDADO! Para apagar a sala "${campaignName}", digite a SENHA DA SALA:`
        , correct)))
      ) {
        return alert('Senha incorreta. Operação cancelada.'); return false;
      }
    } else {
      if (
        prompt(
          `CUIDADO! Esta sala não tem senha. Para apagar tudo permanentemente, digite "CONFIRMAR":`
        ) !== 'CONFIRMAR'
      ) {
        return alert('Confirmação inválida. Operação cancelada.');
      }
    }

    if (
      !confirm(
        `TEM CERTEZA? Isso apagará todos os personagens, mensagens e dados da sala "${campaignName}" para SEMPRE.`
      )
    )
      return;

    const batch = db.batch();
    const chars = await db
      .collection('artifacts')
      .doc(id)
      .collection('public')
      .doc('data')
      .collection('characters')
      .get();
    chars.forEach((charDoc) => batch.delete(charDoc.ref));
    batch.delete(
      db
        .collection('artifacts')
        .doc(id)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('session')
    );
    // Também apaga o vault se existir
    batch.delete(
      db
        .collection('artifacts')
        .doc(id)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('vault')
    );

    await batch.commit();
    const newList = campaigns.filter((campaignItem) => campaignItem.id !== id);
    await db
      .collection('artifacts')
      .doc('global_directory')
      .collection('public')
      .doc('campaign_list')
      .set({ list: newList }, { merge: true });
    if (currentAppId === id) {
      setCurrentAppId(DEFAULT_APP_ID);
      setView('landing');
    }
    alert('Sala excluída com sucesso.');
  };

  return { onEnterRoom, createNewCampaign, importCampaign, deleteCampaign };
}
