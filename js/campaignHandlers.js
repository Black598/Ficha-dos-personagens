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

    if (!isMasterKnown && campaign.hasPassword) {
      const snap = await db
        .collection('artifacts')
        .doc(roomId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('session')
        .get();
      const correct = snap.data()?.roomPassword;
      if (correct) {
        const passToCheck =
          passwordProvided !== null
            ? passwordProvided
            : prompt('Senha da Sala:');
        if (passToCheck !== correct) {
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
        .set({ roomPassword: password }, { merge: true });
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
    const correctPassword =
      altSessionSnap?.data()?.roomPassword || sessionSnap?.data()?.roomPassword;

    if (correctPassword && correctPassword !== password) {
      return alert('Senha da Sala Incorreta!');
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
        hasPassword: !!correctPassword,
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
    const correct = snap.data()?.roomPassword;
    const campaign = campaigns.find((c) => c.id === id);
    const campaignName = campaign ? campaign.name : id;

    if (correct) {
      if (
        prompt(
          `CUIDADO! Para apagar a sala "${campaignName}", digite a SENHA DA SALA:`
        ) !== correct
      ) {
        return alert('Senha incorreta. Operação cancelada.');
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
