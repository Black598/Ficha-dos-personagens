import React, { useEffect, useRef, useState } from 'react';
import { lazyNamed } from '../lazyLoad.js';
const CharacterCreatorWizard = lazyNamed(() => import('./CharacterCreatorWizard.js'), 'CharacterCreatorWizard');
import { parseImageUrl } from '../utils.js';
import { useVaultCharacters, stripVaultMeta, vaultSourceLabel } from './vaultLinked.js';

// Cofre de Personagens: fichas guardadas na conta, sem exigir mesa/campanha.
// Firestore: users/{uid}/characters/{characterId} com o mesmo modelo de ficha das campanhas ({ name, imageUrl, senda, sheetData, ownerUid }).
// As fichas já vinculadas à conta (myCharacters) entram no cofre como entrada virtual ao vivo (vaultLinked.js), sem cópia no banco e sem apagar nem mover a ficha da campanha.
const slugify = (value) => String(value || 'personagem').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'personagem';
const infoOf = (char) => (char && char.sheetData && char.sheetData.info) || {};
export default function CharacterVault({ db, user, userProfile, campaigns, myCharacters, onOpenVaultCharacter }) {
  const uid = user && user.uid;
  const isGuest = !uid || user.isAnonymous || (userProfile && userProfile.isGuest);
  const { characters: vault, loaded, error: vaultError } = useVaultCharacters(db, user, myCharacters, !isGuest && !!uid);
  
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const [showCreator, setShowCreator] = useState(false);
  const [targetByChar, setTargetByChar] = useState({});
  
  const vaultCol = () => db.collection('users').doc(uid).collection('characters');

  const handleCreate = async (payload) => {
    const sheetData = (payload && payload.sheetData) || {};
    const name = String((payload && payload.name) || (sheetData.info && sheetData.info.Nome) || '').trim();
    if (!name) { setError('Dê um nome ao personagem para guardar no cofre.'); return; }
    const id = slugify(name);
    if (vault.some((v) => v.id === id)) { setError('Já existe um personagem com esse nome no seu cofre.'); return; }
    setBusyId(id); setError('');
    try {
      const info = sheetData.info || {};
      await vaultCol().doc(id).set({ name, imageUrl: info.avatarUrl || info.imageUrl || '', senda: (payload && payload.senda) || info.Classe || '', sheetData, ownerUid: uid, vault: true, createdAt: Date.now(), updatedAt: Date.now() });
      setShowCreator(false); setNotice(name + ' foi guardado no seu cofre. Você pode abrir a ficha ou levá-lo para uma campanha quando entrar numa mesa.');
    } catch (err) { setError('Não consegui salvar no cofre: ' + (err && err.message ? err.message : err)); }
    setBusyId('');
  };
  const copyToCampaign = async (char) => {
    const campaignId = targetByChar[char.id] || '';
    if (campaignId && campaignId === char.sourceCampaignId) { setError('Esse herói já está nessa mesa. Escolha outra campanha de destino.'); return; } if (!campaignId) { setError('Escolha uma campanha para levar ' + char.name + '.'); return; }
    setBusyId(char.id); setError('');
    try {
      const ref = db.collection('artifacts').doc(campaignId).collection('public').doc('data').collection('characters').doc(char.name);
      const existing = await ref.get();
      if (existing.exists && !window.confirm('Já existe um personagem chamado ' + char.name + ' nessa campanha. Substituir pela cópia do cofre?')) { setBusyId(''); return; }
      const rest = stripVaultMeta(char);
      await ref.set({ ...rest, ownerUid: uid, copiedFromVault: true, updatedAt: Date.now() }, { merge: true });
      const userRef = db.collection('users').doc(uid);
      const userSnap = await userRef.get();
      const mine = ((userSnap.exists && userSnap.data().myCharacters) || []).filter((m) => !(m.campaignId === campaignId && m.characterName === char.name));
      mine.push({ campaignId, characterName: char.name, claimedAt: Date.now() });
      await userRef.set({ myCharacters: mine }, { merge: true });
      setNotice(char.name + ' foi copiado para a campanha e vinculado à sua conta. A cópia do cofre continua guardada.');
    } catch (err) { setError('Não consegui levar para a campanha: ' + (err && err.message ? err.message : err)); }
    setBusyId('');
  };
  const removeFromVault = async (char) => {
    if (char.virtualLinked) { setError('Esse herói está vinculado a uma mesa e não fica guardado no cofre, então não há o que excluir aqui. Para tirar ele do cofre, desvincule na mesa de origem.'); return; } if (!window.confirm('Excluir ' + char.name + ' do cofre? A ficha dele numa campanha, se existir, não é apagada.')) return;
    setBusyId(char.id);
    try { await vaultCol().doc(char.id).delete(); setNotice(char.name + ' saiu do cofre.'); }
    catch (err) { setError('Não consegui excluir do cofre: ' + (err && err.message ? err.message : err)); }
    setBusyId('');
  };
  if (isGuest) return (<div className="mb-6 rounded-3xl border border-amber-500/30 bg-slate-900/80 p-4 text-sm text-slate-300"><strong className="text-amber-300">Cofre de Personagens:</strong> entre com sua conta para criar personagens sem mesa e guardá-los na sua conta.</div>);
  const campaignOptions = (campaigns || []).map((c) => ({ id: c.id || c.campaignId, label: c.name || c.title || c.id || c.campaignId })).filter((c) => c.id);
  return (
    <section className="mb-8 rounded-3xl border border-amber-500/30 bg-slate-900/80 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-amber-300">Meus Personagens — Cofre</h3>
          <p className="text-xs text-slate-400">Personagens guardados na sua conta, mesmo sem mesa, e heróis vinculados às suas mesas ao vivo, sem cópia no banco.</p>
        </div>
        <button type="button" onClick={() => setShowCreator(true)} className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-black text-black hover:bg-amber-400">+ Criar personagem sem mesa</button>
      </div>
      {(error || vaultError) && <p role="alert" className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-300">{error || vaultError}</p>}
      {notice && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm font-bold text-emerald-300">{notice}</p>}
      {!loaded ? <p className="mt-4 text-sm text-slate-400">Carregando seu cofre…</p> : vault.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">Seu cofre está vazio. Crie um personagem sem mesa ou vincule uma ficha de campanha à sua conta para ela aparecer aqui.</p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vault.map((char) => { const info = infoOf(char); const photo = parseImageUrl(char.imageUrl || info.avatarUrl || info.imageUrl || ''); return (
            <article key={char.id} className="rounded-2xl border border-slate-700 bg-slate-950/70 p-3">
              <div className="flex items-center gap-3">
                {photo ? <img src={photo} alt={char.name} className="h-14 w-14 rounded-xl object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-800 text-xl">🧙</div>}
                <div className="min-w-0">
                  <h4 className="truncate font-black text-white">{char.name}</h4>
                  <p className="text-xs text-slate-400">{[info.Classe || char.senda, info.Raça || info.Raca].filter(Boolean).join(' • ') || 'Classe/raça a definir'}</p>
                  <p className="text-xs font-bold text-amber-300">Nível {info.Nivel ?? info['Nível'] ?? 1}{char.virtualLinked ? ' • vinculado à campanha' + (char.sourceCampaignName ? ' ' + char.sourceCampaignName : '') : char.sourceCampaignId ? ' • cópia de campanha' : ' • só no cofre'}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busyId === char.id} onClick={() => onOpenVaultCharacter && onOpenVaultCharacter(char)} className="rounded-lg bg-amber-500 px-3 py-1.5 min-h-[44px] text-xs font-black text-black hover:bg-amber-400 disabled:opacity-50">Abrir ficha</button>
                <button type="button" disabled={busyId === char.id} onClick={() => removeFromVault(char)} className="rounded-lg border border-red-500/40 px-3 py-1.5 min-h-[44px] text-xs font-bold text-red-300 hover:bg-red-500/10 disabled:opacity-50">Excluir do cofre</button>
              </div>
              <div className="mt-2 flex gap-2">
                <select value={targetByChar[char.id] || ''} onChange={(e) => setTargetByChar((prev) => ({ ...prev, [char.id]: e.target.value }))} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200">
                  <option value="">Levar para campanha…</option>
                  {campaignOptions.filter((c) => c.id !== char.sourceCampaignId).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
                <button type="button" disabled={busyId === char.id || campaignOptions.length === 0} onClick={() => copyToCampaign(char)} className="rounded-lg border border-amber-500/50 px-3 py-1.5 min-h-[44px] text-xs font-black text-amber-300 hover:bg-amber-500/10 disabled:opacity-50">Levar</button>
              </div>
            </article>
          ); })}
        </div>
      )}
      {showCreator && <CharacterCreatorWizard onClose={() => setShowCreator(false)} onCreate={handleCreate} />}
    </section>
  );
}

// Importar do Cofre de dentro da mesa: copia um personagem do cofre para a campanha aberta e vincula à conta.
export function VaultImportButton({ db, user, campaignId, onImported }) {
  const uid = user && user.uid;
  const [open, setOpen] = useState(false);
  const { characters: vault } = useVaultCharacters(db, user, undefined, open);
  const [busyId, setBusyId] = useState('');
  const [msg, setMsg] = useState('');
  
  if (!uid || !campaignId || String(campaignId).startsWith('cofre-')) return null;
  const importChar = async (char) => { if (char.virtualLinked && char.sourceCampaignId === campaignId) { setMsg('Este heroi ja e desta mesa (vinculado a origem); nao precisa importar para ela.'); return; }
    setBusyId(char.id); setMsg('');
    try {
      const ref = db.collection('artifacts').doc(campaignId).collection('public').doc('data').collection('characters').doc(char.name);
      const existing = await ref.get();
      if (existing.exists && !window.confirm('Já existe um personagem chamado ' + char.name + ' nesta mesa. Substituir pela cópia do cofre?')) { setBusyId(''); return; }
      const rest = stripVaultMeta(char);
      await ref.set({ ...rest, ownerUid: uid, copiedFromVault: true, updatedAt: Date.now() }, { merge: true });
      const userRef = db.collection('users').doc(uid);
      const userSnap = await userRef.get();
      const mine = ((userSnap.exists && userSnap.data().myCharacters) || []).filter((m) => !(m.campaignId === campaignId && m.characterName === char.name));
      mine.push({ campaignId, characterName: char.name, claimedAt: Date.now() });
      await userRef.set({ myCharacters: mine }, { merge: true });
      setMsg(char.name + ' foi importado do cofre para esta mesa e vinculado à sua conta.');
      if (onImported) onImported(char.name);
    } catch (err) { setMsg('Não consegui importar: ' + (err && err.message ? err.message : err)); }
    setBusyId('');
  };
  return (<>
    <button type="button" onClick={() => setOpen(true)} className="rounded-xl border border-amber-500/60 bg-amber-500/10 px-4 py-2 text-sm font-black text-amber-300 hover:bg-amber-500/20">📦 Importar do Cofre</button>
    {open && (
      <div className="fixed inset-0 z-[700] flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
        <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-amber-500/40 bg-slate-900 p-5" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-black text-amber-300">Importar do Cofre para esta mesa</h3>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-slate-600 px-2 py-1 text-sm text-slate-200">✕</button>
          </div>
          <p className="mt-1 text-xs text-slate-400">Escolha um personagem do seu cofre. Ele é copiado para esta campanha e vinculado à sua conta; a cópia do cofre continua guardada.</p>
          {msg && <p className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm font-bold text-amber-200">{msg}</p>}
          {vault.length === 0 ? <p className="mt-4 text-sm text-slate-400">Seu cofre está vazio. Crie um personagem em Meus Personagens (tela inicial) para importar depois.</p> : (
            <div className="mt-4 space-y-2">
              {vault.map((char) => { const info = infoOf(char); const photo = parseImageUrl(char.imageUrl || info.avatarUrl || info.imageUrl || ''); return (
                <div key={char.id} className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/70 p-3">
                  {photo ? <img src={photo} alt={char.name} className="h-12 w-12 rounded-xl object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-lg">🧙</div>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-black text-white">{char.name}</p>{vaultSourceLabel(char) ? <div className='text-[11px] text-cyan-200/80'>{vaultSourceLabel(char)}</div> : null}
                    <p className="text-xs text-slate-400">{[info.Classe || char.senda, info.Raça || info.Raca].filter(Boolean).join(' • ')} • Nível {info.Nivel ?? info['Nível'] ?? 1}</p>
                  </div>
                  <button type="button" disabled={busyId === char.id} onClick={() => importChar(char)} className="rounded-lg bg-amber-500 px-3 py-1.5 min-h-[44px] text-xs font-black text-black hover:bg-amber-400 disabled:opacity-50">{busyId === char.id ? 'Importando…' : 'Importar'}</button>
                </div>
              ); })}
            </div>
          )}
        </div>
      </div>
    )}
  </>);
}
