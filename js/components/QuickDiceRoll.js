import React from 'react';
const { useState, useEffect, useRef } = React;
import { formatCombo, isTypingTarget, loadKeybindings, matchesAction } from '../keybindings.js';
// Rolagem rapida leve (sem Three.js): presets locais, toast e historico sincronizado.
export const MAX_DICE_PER_ROLL = 20;
const PRESETS_KEY = 'dd-dice-presets-v1';
const DEFAULT_PRESETS = [
  { label: '1d20+5', expr: '1d20+5' },
  { label: '2d6+3', expr: '2d6+3' },
  { label: 'Vantagem', expr: '2d20kh1' },
  { label: 'Desvantagem', expr: '2d20kl1' },
];
export function parseDiceExpr(raw) {
  const text = String(raw || '').trim().toLowerCase().replace(/\s+/g, '');
  const m = text.match(/^(\d*)d(\d+)(kh1|kl1)?([+-]\d+)?$/);
  if (!m) return null;
  const count = m[1] === '' ? 1 : parseInt(m[1], 10);
  const sides = parseInt(m[2], 10);
  if (!count || count < 1 || !sides || sides < 2 || sides > 1000) return null;
  return { count, sides, keep: m[3] || null, bonus: m[4] ? parseInt(m[4], 10) : 0, expr: text };
}
export function rollDiceExpr(parsed) {
  const rolls = Array.from({ length: parsed.count }, () => 1 + Math.floor(Math.random() * parsed.sides));
  let kept = rolls;
  if (parsed.keep === 'kh1') kept = [Math.max(...rolls)];
  if (parsed.keep === 'kl1') kept = [Math.min(...rolls)];
  const total = kept.reduce((a, b) => a + b, 0) + parsed.bonus;
  return { rolls, kept, total };
}
function loadPresets() {
  try {
    const saved = JSON.parse(localStorage.getItem(PRESETS_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) return saved.filter(p => p && p.expr).slice(0, 12);
  } catch (e) { /* localStorage indisponivel */ }
  return DEFAULT_PRESETS;
}
export function QuickDiceRoll({ rollDice, recentRolls, onOpenRoller }) {
  const [open, setOpen] = useState(false);
  const [quickCombo, setQuickCombo] = useState(() => loadKeybindings().quickDice);
  useEffect(() => { const onChange = () => setQuickCombo(loadKeybindings().quickDice); window.addEventListener("dd:keybindings-changed", onChange); return () => window.removeEventListener("dd:keybindings-changed", onChange); }, []);
  const [expr, setExpr] = useState('1d20+5');
  const [presets, setPresets] = useState(loadPresets);
  const [toast, setToast] = useState(null);
  const [warning, setWarning] = useState('');
  const toastTimer = useRef(null);
  const panelRef = useRef(null);
  useEffect(() => { try { localStorage.setItem(PRESETS_KEY, JSON.stringify(presets)); } catch (e) {} }, [presets]);
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);
  useEffect(() => { const onKey = (e) => { if (!isTypingTarget(e) && matchesAction(e, "quickDice")) { e.preventDefault(); setOpen(v => !v); } }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, []);
  // Fecha no Esc e no clique fora do painel (botao D20 Rapido fica dentro do ref).
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onDown = (e) => { if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, [open]);
  const doRoll = (rawExpr, label) => {
    const parsed = parseDiceExpr(rawExpr);
    if (!parsed) { setWarning('Expressão inválida. Use algo como 1d20+5, 2d6+3 ou 2d20kh1 (vantagem).'); return; }
    if (parsed.count > MAX_DICE_PER_ROLL) { setWarning('Limite de ' + MAX_DICE_PER_ROLL + ' dados por rolagem: ' + parsed.expr + ' tem ' + parsed.count + ' dados e não foi rolado.'); return; }
    setWarning('');
    const rolled = rollDiceExpr(parsed);
    const detail = parsed.expr + ' [' + rolled.rolls.join(', ') + ']' + (parsed.bonus ? ' ' + (parsed.bonus > 0 ? '+' : '') + parsed.bonus : '');
    if (typeof rollDice === 'function') rollDice(parsed.sides, rolled.total, (label ? label + ' ' : '') + detail, false);
    setToast({ total: rolled.total, detail });
    setOpen(false); // nao fica preso apos rolar; o toast continua visivel
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  };
  const savePreset = () => { const parsed = parseDiceExpr(expr); if (!parsed) { setWarning('Expressão inválida para preset.'); return; } if (parsed.count > MAX_DICE_PER_ROLL) { setWarning('Limite de ' + MAX_DICE_PER_ROLL + ' dados por rolagem: preset não salvo.'); return; } setWarning(''); setPresets(prev => prev.some(p => p.expr === parsed.expr) ? prev : [...prev, { label: parsed.expr, expr: parsed.expr }].slice(0, 12)); };
  const history = Array.isArray(recentRolls) ? recentRolls.slice(0, 20) : [];
  return (
    <div ref={panelRef} className='fixed left-3 bottom-24 z-[320] font-sans'>
      {toast && (<div role='status' className='mb-2 rounded-xl border border-amber-400/60 bg-stone-950/95 px-4 py-3 text-amber-100 shadow-2xl'><div className='text-3xl font-black leading-none'>{toast.total}</div><div className='mt-1 text-xs text-stone-300'>{toast.detail}</div></div>)}
      {open && (
        <div className='mb-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-stone-700 bg-stone-950/95 p-3 text-stone-100 shadow-2xl'>
          <div className='mb-2 flex items-center justify-between'><strong className='text-sm'>Rolagem rápida</strong><button type='button' className='text-xs text-amber-300 underline' onClick={() => { setOpen(false); if (onOpenRoller) onOpenRoller(); }}>Abrir dados 3D</button><button type='button' aria-label='Fechar painel' title='Fechar (Esc)' className='px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 font-bold' onClick={() => setOpen(false)}>X</button></div>
          <div className='flex gap-2'><input aria-label='Expressão de dados' className='min-w-0 flex-1 rounded-lg border border-stone-700 bg-stone-900 px-2 py-2 text-sm' value={expr} onChange={e => setExpr(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') doRoll(expr); }} placeholder='1d20+5' /><button type='button' className='rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-stone-950' onClick={() => doRoll(expr)}>Rolar</button></div>
          {warning && <div role='alert' className='mt-2 rounded-lg border border-red-400/60 bg-red-950/80 px-2 py-2 text-xs text-red-100'>{warning}</div>}
          <div className='mt-3 flex flex-wrap gap-1.5'>{presets.map((p, i) => (<span key={p.expr + i} className='inline-flex overflow-hidden rounded-full border border-stone-700'><button type='button' className='bg-stone-900 px-2.5 py-1 text-xs hover:bg-stone-800' onClick={() => doRoll(p.expr, p.label !== p.expr ? p.label : '')}>{p.label}</button><button type='button' aria-label={'Remover preset ' + p.label} className='bg-stone-900 px-1.5 text-xs text-stone-400 hover:text-red-300' onClick={() => setPresets(prev => prev.filter((_, j) => j !== i))}>x</button></span>))}</div>
          <button type='button' className='mt-2 text-xs text-amber-300 underline' onClick={savePreset}>Salvar expressão como preset</button>
          <div className='mt-3 border-t border-stone-800 pt-2'><div className='mb-1 text-xs font-bold uppercase tracking-wide text-stone-400'>Últimas rolagens da mesa</div>{history.length === 0 ? <div className='text-xs text-stone-500'>Nenhuma rolagem ainda.</div> : (<ul className='max-h-44 space-y-1 overflow-y-auto text-xs'>{history.map((r, i) => (<li key={r.id || i} className='flex items-baseline justify-between gap-2'><span className='min-w-0 truncate'><strong>{r.playerName || 'Jogador'}</strong> <span className='text-stone-400'>{r.label || ('d' + r.sides)}</span></span><strong className='text-amber-300'>{r.result}</strong></li>))}</ul>)}</div>
        </div>
      )}
      <button type='button' title={"Rolagem rápida (" + formatCombo(quickCombo) + ")"} className='rounded-full border border-amber-400/60 bg-stone-950/90 px-4 py-2.5 text-sm font-bold text-amber-200 shadow-xl hover:bg-stone-900' onClick={() => setOpen(v => !v)}>D20 Rápido</button>
    </div>
  );
}
