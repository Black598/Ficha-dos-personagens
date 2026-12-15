// js/components/ProfileView.js - area do perfil (conta, seguranca, pagamento).
// O e-mail so aparece aqui dentro, na pagina do proprio usuario.
import React, { useRef, useState } from 'react';
import { getAuth, EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { getWorkerUrl, uploadMediaFile } from '../mediaUpload.js';

const SECTIONS = [
  { id: 'conta', label: 'Conta' },
  { id: 'seguranca', label: 'Segurança' },
  { id: 'pagamento', label: 'Pagamento' },
];

function passwordErrorMessage(err) {
  const code = String(err?.code || '');
  if (code.includes('wrong-password') || code.includes('invalid-credential'))
    return 'Senha atual incorreta. Confira e tente de novo.';
  if (code.includes('weak-password'))
    return 'A nova senha é fraca demais (mínimo de 6 caracteres).';
  if (code.includes('requires-recent-login'))
    return 'Por segurança, saia e entre de novo antes de trocar a senha.';
  if (code.includes('too-many-requests'))
    return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
  if (code.includes('network'))
    return 'Sem conexão com o servidor. Verifique a internet e tente de novo.';
  return 'Não foi possível trocar a senha agora. Tente de novo em instantes.';
}

export function ProfileView({ user, userProfile, setUserProfile, db, auth, onBack }) {
  const [section, setSection] = useState('conta');
  const [name, setName] = useState(userProfile?.displayName || user?.displayName || '');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const fileRef = useRef(null);
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [newPw2, setNewPw2] = useState('');
  const photoURL = userProfile?.photoURL || user?.photoURL || '';
  const providers = (user?.providerData || []).map((p) => p.providerId);
  const hasPassword = providers.includes('password');
  const initial = (name || 'A').trim().charAt(0).toUpperCase() || 'A';

  async function saveProfileFields(fields, okMsg) {
    await db.collection('users').doc(user.uid).set(
      { ...fields, updatedAt: Date.now() }, { merge: true });
    if (auth?.currentUser) await auth.currentUser.updateProfile(fields);
    setUserProfile?.((prev) => ({ ...(prev || {}), ...fields }));
    setMsg(okMsg);
  }

  async function handleSaveName() {
    const clean = name.trim().replace(/\s+/g, ' ');
    setErr(''); setMsg('');
    if (clean.length < 2 || clean.length > 40) {
      setErr('Use um nome de exibição entre 2 e 40 caracteres.'); return;
    }
    setBusy('name');
    try { await saveProfileFields({ displayName: clean }, 'Nome atualizado.'); setName(clean); }
    catch (e) { setErr('Não foi possível salvar o nome agora. Tente de novo.'); }
    finally { setBusy(''); }
  }

  async function handlePhoto(file) {
    if (!file) return; setErr(''); setMsg('');
    if (!file.type.startsWith('image/')) { setErr('Escolha um arquivo de imagem.'); return; }
    if (file.size > 5 * 1024 * 1024) { setErr('Imagem grande demais (máximo de 5 MB).'); return; }
    if (!getWorkerUrl()) {
      setErr('Upload de foto indisponível no momento (servidor de imagens não configurado).'); return;
    }
    setBusy('photo');
    try {
      const url = await uploadMediaFile(file);
      if (!url || String(url).startsWith('data:')) throw new Error('sem-url');
      await saveProfileFields({ photoURL: url }, 'Foto de perfil atualizada.');
    } catch (e) { setErr('Não foi possível enviar a foto agora. Tente de novo.'); }
    finally { setBusy(''); if (fileRef.current) fileRef.current.value = ''; }
  }

  async function handleRemovePhoto() {
    setErr(''); setMsg(''); setBusy('photo');
    try { await saveProfileFields({ photoURL: '' }, 'Foto removida.'); }
    catch (e) { setErr('Não foi possível remover a foto agora.'); }
    finally { setBusy(''); }
  }

  async function handleChangePassword() {
    setErr(''); setMsg('');
    if (!curPw) { setErr('Informe a senha atual.'); return; }
    if (newPw.length < 6) { setErr('A nova senha precisa de pelo menos 6 caracteres.'); return; }
    if (newPw !== newPw2) { setErr('A confirmação não bate com a nova senha.'); return; }
    if (newPw === curPw) { setErr('A nova senha precisa ser diferente da atual.'); return; }
    setBusy('password');
    try {
      const current = getAuth().currentUser;
      if (!current?.email) throw new Error('sem-usuario');
      const cred = EmailAuthProvider.credential(current.email, curPw);
      await reauthenticateWithCredential(current, cred);
      await updatePassword(current, newPw);
      setCurPw(''); setNewPw(''); setNewPw2('');
      setMsg('Senha alterada com sucesso.');
    } catch (e) { setErr(passwordErrorMessage(e)); }
    finally { setBusy(''); }
  }

  async function handleResetEmail() {
    setErr(''); setMsg(''); setBusy('reset');
    try { await auth.sendPasswordResetEmail(user.email);
      setMsg('Enviamos um e-mail com o link para definir sua senha.'); }
    catch (e) { setErr('Não foi possível enviar o e-mail agora. Tente de novo.'); }
    finally { setBusy(''); }
  }

  const inputCls = 'w-full min-h-[44px] text-base sm:text-sm rounded-lg bg-stone-900 border border-stone-700 px-3 py-2 text-stone-100 outline-none focus:border-amber-500';
  const btnCls = 'rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-4 py-2 font-semibold text-stone-950';

  if (!user) return (
    <div className="min-h-screen bg-stone-950 text-stone-100 p-6">
      <p className="mb-4">Entre na sua conta para ver o perfil.</p>
      <button className={btnCls} onClick={onBack}>Voltar</button>
    </div>);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <button onClick={onBack} className="mb-6 text-amber-400 hover:text-amber-300">← Voltar</button>
        <div className="flex items-center gap-4 mb-6">
          {photoURL ? <img src={photoURL} alt="Foto de perfil" className="h-20 w-20 rounded-full object-cover border-2 border-amber-600" />
            : <div className="flex h-20 w-20 items-center justify-center rounded-full bg-stone-800 border-2 border-amber-600 text-3xl font-bold text-amber-400">{initial}</div>}
          <div>
            <h1 className="text-2xl font-bold">Meu perfil</h1>
            <p className="text-stone-400 text-sm">{user.email}</p>
          </div>
        </div>
        <nav className="flex gap-2 mb-6">
          {SECTIONS.map((s) => (
            <button key={s.id} onClick={() => { setSection(s.id); setErr(''); setMsg(''); }}
              className={section === s.id ? 'rounded-lg bg-amber-600 px-4 py-2 font-semibold text-stone-950' : 'rounded-lg bg-stone-900 border border-stone-700 px-4 py-2 hover:border-amber-600'}>{s.label}</button>))}
        </nav>
        {msg && <p className="mb-4 rounded-lg bg-emerald-950 border border-emerald-700 px-4 py-3 text-emerald-200">{msg}</p>}
        {err && <p className="mb-4 rounded-lg bg-red-950 border border-red-700 px-4 py-3 text-red-200">{err}</p>}
        {section === 'conta' && (
          <section className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 space-y-5">
            <h2 className="text-lg font-semibold">Conta</h2>
            <div>
              <p className="mb-2 text-sm text-stone-300">Foto de perfil</p>
              <input ref={fileRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => handlePhoto(e.target.files?.[0])} />
              <div className="flex flex-wrap gap-2">
                <button className={btnCls} disabled={busy === 'photo'} onClick={() => fileRef.current?.click()}>
                  {busy === 'photo' ? 'Enviando…' : 'Mudar foto'}</button>
                {photoURL && <button disabled={busy === 'photo'} onClick={handleRemovePhoto}
                  className="rounded-lg border border-stone-700 px-4 py-2 hover:border-red-500 disabled:opacity-50">Remover foto</button>}
              </div>
              <p className="mt-2 text-xs text-stone-500">Imagem de até 5 MB, enviada para o servidor de imagens.</p>
            </div>
            <div>
              <label className="mb-2 block text-sm text-stone-300" htmlFor="profile-name">Nome de exibição</label>
              <input id="profile-name" className={inputCls} value={name} maxLength={40}
                onChange={(e) => setName(e.target.value)} placeholder="Como você quer ser chamado" />
            </div>
            <div>
              <p className="mb-2 text-sm text-stone-300">E-mail da conta</p>
              <p className="rounded-lg bg-stone-900 border border-stone-800 px-3 py-2 text-stone-300">{user.email}</p>
            </div>
            <button className={btnCls} disabled={busy === 'name'} onClick={handleSaveName}>
              {busy === 'name' ? 'Salvando…' : 'Salvar nome'}</button>
          </section>)}
        {section === 'seguranca' && (
          <section className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 space-y-4">
            <h2 className="text-lg font-semibold">Segurança</h2>
            {hasPassword ? (<>
              <p className="text-sm text-stone-400">Para trocar a senha, confirme a senha atual.</p>
              <input type="password" autoComplete="current-password" className={inputCls} value={curPw}
                onChange={(e) => setCurPw(e.target.value)} placeholder="Senha atual" />
              <input type="password" autoComplete="new-password" className={inputCls} value={newPw}
                onChange={(e) => setNewPw(e.target.value)} placeholder="Nova senha (mínimo de 6 caracteres)" />
              <input type="password" autoComplete="new-password" className={inputCls} value={newPw2}
                onChange={(e) => setNewPw2(e.target.value)} placeholder="Repita a nova senha" />
              <button className={btnCls} disabled={busy === 'password'} onClick={handleChangePassword}>
                {busy === 'password' ? 'Alterando…' : 'Alterar senha'}</button>
            </>) : (<>
              <p className="text-sm text-stone-400">Sua conta entra com provedor externo (ex.: Google) e ainda não tem senha própria.</p>
              <button className={btnCls} disabled={busy === 'reset'} onClick={handleResetEmail}>
                {busy === 'reset' ? 'Enviando…' : 'Enviar e-mail para definir senha'}</button>
            </>)}
          </section>)}
        {section === 'pagamento' && (
          <section className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 space-y-4">
            <h2 className="text-lg font-semibold">Pagamento</h2>
            <p className="text-sm text-stone-400">Esta é a área reservada para gerenciar o pagamento da sua conta.</p>
            <p className="text-sm text-stone-400">Ainda não há cobrança ativa no Dungeon Delvers: nenhum plano é cobrado e nenhum dado de cartão é coletado aqui.</p>
            <p className="text-sm text-stone-400">Quando a monetização existir, é nesta seção que você vai ver seu plano e gerenciar a forma de pagamento.</p>
            <button disabled className="rounded-lg bg-stone-800 px-4 py-2 font-semibold text-stone-500 cursor-not-allowed">Gerenciar pagamento (em breve)</button>
          </section>)}
      </div>
    </div>
  );
}

export default ProfileView;
