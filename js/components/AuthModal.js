import firebase from '../firebaseModular.js';
import React from 'react';
// js/components/AuthModal.js
const { useState, useEffect } = React;

export function AuthModal({ isOpen, onClose, onSuccess, auth, db }) {
  const [tab, setTab] = useState('login'); // 'login', 'signup', 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
        if (!isOpen) return;
        const onKey = (e) => { if (e.key === 'Escape') onClose && onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);
    if (!isOpen) return null;

  const translateFirebaseError = (err) => {
    const code = err?.code || '';
    if (
      code.includes('user-not-found') ||
      code.includes('wrong-password') ||
      code.includes('invalid-credential') ||
      code.includes('invalid-login-credentials')
    ) {
      return 'E-mail ou senha incorretos.';
    }
    if (code.includes('email-already-in-use')) {
      return 'Este e-mail já está cadastrado. Tente entrar.';
    }
    if (code.includes('weak-password')) {
      return 'A senha deve ter pelo menos 6 caracteres.';
    }
    if (code.includes('invalid-email')) {
      return 'E-mail inválido. Verifique o formato digitado.';
    }
    if (code.includes('popup-closed-by-user')) {
      return 'O login com Google foi cancelado antes de concluir.';
    }
    if (code.includes('popup-blocked')) {
      return 'A janela de login foi bloqueada pelo navegador. Permita pop-ups para este site.';
    }
    return err.message || 'Ocorreu um erro. Tente novamente.';
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (tab === 'signup') {
      if (password !== confirmPassword) {
        setError('As senhas digitadas não coincidem.');
        return;
      }
      if (password.length < 6) {
        setError('A senha deve ter no mínimo 6 caracteres.');
        return;
      }
    }

    setLoading(true);
    try {
      if (tab === 'login') {
        await auth.signInWithEmailAndPassword(email.trim(), password);
        onSuccess?.();
        onClose();
      } else if (tab === 'signup') {
        const cred = await auth.createUserWithEmailAndPassword(
          email.trim(),
          password
        );
        if (displayName.trim() && cred.user?.updateProfile) {
          await cred.user.updateProfile({ displayName: displayName.trim() });
        }
        // Cria documento de usuário no Firestore
        const uid = cred.user.uid;
        await db
          .collection('users')
          .doc(uid)
          .set(
            {
              uid,
              email: email.trim(),
              displayName: displayName.trim() || email.split('@')[0],
              photoURL: '',
              isGlobalMaster: false,
              campaigns: ['rpg-default'],
              createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            },
            { merge: true }
          );

        onSuccess?.();
        onClose();
      } else if (tab === 'forgot') {
        await auth.sendPasswordResetEmail(email.trim());
        setSuccessMessage(
          'E-mail de recuperação enviado! Verifique sua caixa de entrada.'
        );
      }
    } catch (err) {
      setError(translateFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setSuccessMessage('');
    setLoading(true);
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const res = await auth.signInWithPopup(provider);
      const user = res.user;

      // Garante que o documento do usuário exista no Firestore
      if (user) {
        const userRef = db.collection('users').doc(user.uid);
          const existingUser = await userRef.get().catch(() => null);
          const savedDisplayName =
            existingUser && existingUser.exists
              ? existingUser.data().displayName
              : '';
          await userRef.set(
            {
              uid: user.uid,
              email: user.email || '',
              displayName:
                savedDisplayName || user.displayName || 'Aventureiro',
              photoURL: user.photoURL || '',
              lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            },
            { merge: true }
          );
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(translateFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  const GoogleIcon = () => (
    <svg className={'w-5 h-5'} viewBox={'0 0 24 24'}>
      {[
        <path
          fill={'#4285F4'}
          d={
            'M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
          }
        />,
        <path
          fill={'#34A853'}
          d={
            'M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
          }
        />,
        <path
          fill={'#FBBC05'}
          d={
            'M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z'
          }
        />,
        <path
          fill={'#EA4335'}
          d={
            'M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z'
          }
        />,
      ]}
    </svg>
  );

  return (
    <div
      className={
        'fixed inset-0 z-[6000] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      {[
        <div
          key={'auth-modal-card'}
          className={
            'w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-[2.5rem] shadow-[0_25px_80px_rgba(0,0,0,0.9)] p-6 md:p-8 overflow-hidden relative animate-slide-up'
          }
        >
          {[
            <button
              onClick={onClose}
              disabled={loading}
              className={
                'absolute top-6 right-6 text-slate-500 hover:text-white text-2xl transition-colors disabled:opacity-50'
              }
            >
              {'×'}
            </button>,

            <div className={'text-center mb-6'}>
              {[
                <div
                  className={
                    'w-14 h-14 mx-auto mb-3 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-3xl shadow-inner'
                  }
                >
                  {'🛡️'}
                </div>,
                <h2
                  className={
                    'text-2xl font-black text-white uppercase italic tracking-tighter'
                  }
                >
                  {tab === 'login'
                    ? 'Entrar no Reino'
                    : tab === 'signup'
                      ? 'Criar Sua Conta'
                      : 'Recuperar Senha'}
                </h2>,
                <p className={'text-xs text-slate-400 font-medium mt-1'}>
                  {tab === 'login'
                    ? 'Acesse seus personagens e campanhas sincronizados'
                    : tab === 'signup'
                      ? 'Guarde seus heróis com segurança em qualquer dispositivo'
                      : 'Enviaremos um link de recuperação para seu e-mail'}
                </p>,
              ]}
            </div>,

            // Botão Google Sign-In
            tab !== 'forgot' && (
              <div className={'mb-5'}>
                {[
                  <button
                    onClick={handleGoogleAuth}
                    disabled={loading}
                    className={
                      'w-full py-3.5 px-4 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-3 shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50'
                    }
                  >
                    {[
                      <GoogleIcon key={'g-icon'} />,
                      loading ? 'Conectando...' : 'Entrar com Google',
                    ]}
                  </button>,
                  <div className={'relative flex py-4 items-center'}>
                    {[
                      <div className={'flex-grow border-t border-slate-800'} />,
                      <span
                        className={
                          'flex-shrink mx-3 text-[10px] font-black uppercase text-slate-500 tracking-widest'
                        }
                      >
                        {'ou com e-mail'}
                      </span>,
                      <div className={'flex-grow border-t border-slate-800'} />,
                    ]}
                  </div>,
                ]}
              </div>
            ),

            // Tabs (Entrar / Cadastrar)
            tab !== 'forgot' && (
              <div
                className={
                  'flex p-1 bg-slate-950/80 rounded-2xl border border-slate-800 mb-5'
                }
              >
                {[
                  <button
                    onClick={() => {
                      setTab('login');
                      setError('');
                      setSuccessMessage('');
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      tab === 'login'
                        ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {'Entrar'}
                  </button>,
                  <button
                    onClick={() => {
                      setTab('signup');
                      setError('');
                      setSuccessMessage('');
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      tab === 'signup'
                        ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {'Criar Conta'}
                  </button>,
                ]}
              </div>
            ),

            // Alertas de Erro e Sucesso
            error && (
              <div
                className={
                  'p-3 rounded-xl bg-red-950/50 border border-red-500/50 text-red-300 text-xs font-semibold mb-4 flex items-center gap-2 animate-shake'
                }
              >
                {[
                  <span>{'⚠️'}</span>,
                  <span className={'flex-1'}>{error}</span>,
                ]}
              </div>
            ),

            successMessage && (
              <div
                className={
                  'p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-300 text-xs font-semibold mb-4 flex items-center gap-2'
                }
              >
                {[
                  <span>{'✅'}</span>,
                  <span className={'flex-1'}>{successMessage}</span>,
                ]}
              </div>
            ),

            <form onSubmit={handleEmailAuth} className={'space-y-4'}>
              {[
                tab === 'signup' && (
                  <div>
                    {[
                      <label
                        className={
                          'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block'
                        }
                      >
                        {'Seu Nome de Aventureiro'}
                      </label>,
                      <input
                        type={'text'}
                        required={true}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder={"ex: Rafael 'Lâmina de Prata'"}
                        className={
                          'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-semibold text-sm outline-none transition-colors'
                        }
                      />,
                    ]}
                  </div>
                ),

                <div>
                  {[
                    <label
                      className={
                        'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block'
                      }
                    >
                      {'E-mail'}
                    </label>,
                    <input
                      type={'email'}
                      required={true}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={'seu.email@exemplo.com'}
                      className={
                        'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-semibold text-sm outline-none transition-colors'
                      }
                    />,
                  ]}
                </div>,

                tab !== 'forgot' && (
                  <div>
                    {[
                      <div
                        className={'flex justify-between items-center mb-1.5'}
                      >
                        {[
                          <label
                            className={
                              'text-[10px] font-black text-slate-400 uppercase tracking-widest block'
                            }
                          >
                            {'Senha'}
                          </label>,
                          tab === 'login' && (
                            <button
                              type={'button'}
                              onClick={() => {
                                setTab('forgot');
                                setError('');
                                setSuccessMessage('');
                              }}
                              className={
                                'text-[10px] text-amber-500/80 hover:text-amber-400 font-bold transition-colors'
                              }
                            >
                              {'Esqueceu a senha?'}
                            </button>
                          ),
                        ]}
                      </div>,
                      <input
                        type={'password'}
                        required={true}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={'••••••••'}
                        className={
                          'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-semibold text-sm outline-none transition-colors'
                        }
                      />,
                    ]}
                  </div>
                ),

                tab === 'signup' && (
                  <div>
                    {[
                      <label
                        className={
                          'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block'
                        }
                      >
                        {'Confirmar Senha'}
                      </label>,
                      <input
                        type={'password'}
                        required={true}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={'••••••••'}
                        className={
                          'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-semibold text-sm outline-none transition-colors'
                        }
                      />,
                    ]}
                  </div>
                ),

                <button
                  type={'submit'}
                  disabled={loading}
                  className={
                    'w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs tracking-wider rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 mt-2'
                  }
                >
                  {loading
                    ? 'Aguarde...'
                    : tab === 'login'
                      ? 'Entrar'
                      : tab === 'signup'
                        ? 'Concluir Cadastro'
                        : 'Enviar E-mail de Recuperação'}
                </button>,

                tab === 'forgot' && (
                  <button
                    type={'button'}
                    onClick={() => {
                      setTab('login');
                      setError('');
                      setSuccessMessage('');
                    }}
                    className={
                      'w-full text-center text-xs text-slate-400 hover:text-white font-bold transition-colors pt-2 block'
                    }
                  >
                    {'← Voltar para o Login'}
                  </button>
                ),
              ]}
            </form>,

            <div
              className={'mt-6 pt-4 border-t border-slate-800/80 text-center'}
            >
              {[
                <button
                  type={'button'}
                  onClick={async()=>{setLoading(true);setError('');try{await auth.signInAnonymously();onSuccess?.();onClose();}catch(e){setError('Nao foi possivel entrar como visitante. Tente novamente.');}finally{setLoading(false);}}}
                  className={
                    'text-[11px] text-slate-500 hover:text-slate-300 font-bold transition-colors'
                  }
                >
                  {'Continuar explorando como visitante →'}
                </button>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
    </div>
  );
}
