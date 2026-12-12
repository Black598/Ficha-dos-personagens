import React, { useEffect, useRef, useState } from 'react';

let resolver = null;

export function requestMasterKey() {
  return new Promise((resolve) => {
    resolver = resolve;
    window.dispatchEvent(new CustomEvent('master-key-open'));
  });
}

export function MasterKeyPrompt() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef(null);
  useEffect(() => {
    const onOpen = () => { setValue(''); setOpen(true); };
    window.addEventListener('master-key-open', onOpen);
    return () => window.removeEventListener('master-key-open', onOpen);
  }, []);
  useEffect(() => { if (open && inputRef.current) inputRef.current.focus(); }, [open]);
  if (!open) return null;
  const finish = (result) => { setOpen(false); setValue(''); if (resolver) { const r = resolver; resolver = null; r(result); } };
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(2,6,23,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => finish(null)}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); finish(value); }} onKeyDown={(e) => { if (e.key === 'Escape') finish(null); }} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 16, padding: 24, width: '100%', maxWidth: 360, color: '#e2e8f0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontWeight: 800, fontSize: 18 }}>Acesso Master</div>
        <label style={{ fontSize: 13, color: '#94a3b8' }}>Chave Mestra Global
          <input ref={inputRef} type="password" autoComplete="current-password" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Senha do mestre" style={{ marginTop: 6, width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #334155', background: '#020617', color: '#f8fafc' }} />
        </label>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => finish(null)} style={{ padding: '9px 16px', borderRadius: 10, background: '#1e293b', color: '#e2e8f0', fontWeight: 700 }}>Cancelar</button>
          <button type="submit" style={{ padding: '9px 16px', borderRadius: 10, background: '#7c3aed', color: '#fff', fontWeight: 800 }}>Confirmar</button>
        </div>
      </form>
    </div>
  );
}
