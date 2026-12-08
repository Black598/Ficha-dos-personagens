import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

export const onApproveClaim = async (char, { db, currentAppId, campaigns }) => {
  if (!char.claimRequest) return;
  const req = char.claimRequest;
  await db
    .collection('artifacts')
    .doc(currentAppId)
    .collection('public')
    .doc('data')
    .collection('characters')
    .doc(char.name.toLowerCase())
    .set(
      {
        ownerUid: req.uid,
        ownerName: req.name,
        ownerEmail: req.email,
        claimRequest: null,
      },
      { merge: true }
    );

  const heroRef = {
    characterName: char.name,
    campaignId: currentAppId,
    campaignName:
      campaigns.find((c) => c.id === currentAppId)?.name || currentAppId,
    className: char.sheetData?.info?.['Classe'] || 'Aventureiro',
    level: char.sheetData?.info?.['Nivel'] || '1',
    imageUrl: char.imageUrl || '',
  };
  await db
    .collection('users')
    .doc(req.uid)
    .set(
      {
        myCharacters: firebase.firestore.FieldValue.arrayUnion(heroRef),
      },
      { merge: true }
    );

  alert(`Vínculo de ${char.name} aprovado para ${req.name}!`);
};

export const onRejectClaim = async (char, { db, currentAppId }) => {
  await db
    .collection('artifacts')
    .doc(currentAppId)
    .collection('public')
    .doc('data')
    .collection('characters')
    .doc(char.name.toLowerCase())
    .set(
      {
        claimRequest: null,
      },
      { merge: true }
    );
  alert(`Solicitação de vínculo de ${char.name} recusada.`);
};

export const onUnlinkCharacter = async (char, { db, currentAppId }) => {
  if (
    !confirm(
      `Deseja desvincular o herói ${char.name} de seu atual proprietário (${char.ownerName || 'Jogador'})?`
    )
  )
    return;
  const prevOwnerUid = char.ownerUid;
  await db
    .collection('artifacts')
    .doc(currentAppId)
    .collection('public')
    .doc('data')
    .collection('characters')
    .doc(char.name.toLowerCase())
    .set(
      {
        ownerUid: null,
        ownerName: null,
        ownerEmail: null,
        claimRequest: null,
      },
      { merge: true }
    );

  if (prevOwnerUid) {
    try {
      const userDoc = await db.collection('users').doc(prevOwnerUid).get();
      if (userDoc.exists) {
        const list = userDoc.data()?.myCharacters || [];
        const filtered = list.filter(
          (c) =>
            !(
              c.characterName?.toLowerCase() === char.name.toLowerCase() &&
              c.campaignId === currentAppId
            )
        );
        await db
          .collection('users')
          .doc(prevOwnerUid)
          .set({ myCharacters: filtered }, { merge: true });
      }
    } catch (e) {
      console.error(e);
    }
  }
  alert(`Vínculo de ${char.name} removido com sucesso.`);
};

export const onClaimCharacter = async (
  char,
  { user, setIsAuthModalOpen, db, currentAppId }
) => {
  if (!user || user.isAnonymous) return setIsAuthModalOpen(true);
  if (char.ownerUid && char.ownerUid !== user.uid) {
    return alert('Este personagem já possui um proprietário!');
  }
  if (char.claimRequest && char.claimRequest.uid === user.uid) {
    return alert(
      'Você já enviou uma solicitação de vínculo para este herói. Aguarde a aprovação do Mestre!'
    );
  }

  await db
    .collection('artifacts')
    .doc(currentAppId)
    .collection('public')
    .doc('data')
    .collection('characters')
    .doc(char.name.toLowerCase())
    .set(
      {
        claimRequest: {
          uid: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Aventureiro',
          email: user.email || '',
          requestedAt: Date.now(),
        },
      },
      { merge: true }
    );

  alert(
    `Solicitação de vínculo de ${char.name} enviada ao Mestre da campanha! Assim que aprovada, ele será seu.`
  );
};

export const onUnclaimCharacter = async (
  char,
  { user, userProfile, db, currentAppId }
) => {
  if (!user || user.isAnonymous) return;
  if (
    !confirm(
      `Deseja realmente desvincular o herói "${char.name}" da sua conta?`
    )
  )
    return;

  await db
    .collection('artifacts')
    .doc(currentAppId)
    .collection('public')
    .doc('data')
    .collection('characters')
    .doc(char.name.toLowerCase())
    .set(
      {
        ownerUid: null,
        ownerName: null,
        ownerEmail: null,
        claimRequest: null,
      },
      { merge: true }
    );

  if (userProfile?.myCharacters) {
    const updated = userProfile.myCharacters.filter(
      (c) =>
        !(
          c.characterName?.toLowerCase() === char.name?.toLowerCase() &&
          c.campaignId === currentAppId
        )
    );
    await db
      .collection('users')
      .doc(user.uid)
      .set({ myCharacters: updated }, { merge: true });
  }

  alert(`Herói ${char.name} desvinculado com sucesso!`);
};
