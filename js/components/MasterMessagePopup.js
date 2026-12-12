import React from "react";

// Popup estilo achievement (mesmo padrão visual do RecipeAchievement)
// para avisar o mestre de mensagem nova de jogador.
export function MasterMessagePopup({ messages, chatOpen, onOpen }) {
  const [popup, setPopup] = React.useState(null);
  const seenRef = React.useRef(null);
  const timerRef = React.useRef(null);
  const dismiss = React.useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPopup(null);
  }, []);
  React.useEffect(() => {
    const list = Array.isArray(messages) ? messages : [];
    const idOf = (m) => String(m.id || [m.timestamp || "", m.sender || "", m.text || ""].join("|"));
    if (seenRef.current === null) {
      // Histórico ao entrar: marca tudo como visto, sem popup.
      seenRef.current = new Set(list.map(idOf));
      return;
    }
    const fresh = list.filter((m) => !seenRef.current.has(idOf(m)));
    fresh.forEach((m) => seenRef.current.add(idOf(m)));
    if (!fresh.length || chatOpen) return;
    const fromPlayer = fresh.filter((m) => {
      const sender = String(m.sender || "").toLowerCase();
      return sender && !sender.includes("mestre") && String(m.text || "").trim();
    });
    if (!fromPlayer.length) return;
    setPopup(fromPlayer[fromPlayer.length - 1]);
  }, [messages, chatOpen]);
  React.useEffect(() => {
    if (!popup) return undefined;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setPopup(null), 9000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [popup]);
  if (!popup) return null;
  const preview = String(popup.text || "").trim();
  const short = preview.length > 140 ? preview.slice(0, 140) + "..." : preview;
  return (
    <div role="status" aria-live="polite" className="dd-msg-popup fixed bottom-24 right-4 z-[130] w-[min(92vw,360px)] rounded-2xl border border-amber-400/60 bg-zinc-900/95 p-4 text-white shadow-2xl md:bottom-5 md:right-5" style={{ animation: "ddRecipeIn .45s ease both" }}>
      <style>{"@media (prefers-reduced-motion: reduce){.dd-msg-popup{animation:none !important}}"}</style>
      <button type="button" aria-label="Fechar aviso de mensagem" onClick={dismiss} className="absolute right-2 top-2 rounded-full px-2 py-1 text-white/60 transition hover:bg-white/10 hover:text-white">×</button>
      <div className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">💬 Nova mensagem da mesa</div>
      <div className="mt-1 truncate pr-6 text-sm font-black">{popup.sender}</div>
      <p className="mt-1 break-words text-sm text-white/80">{short}</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => { dismiss(); if (onOpen) onOpen(); }} className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-black uppercase text-black transition hover:bg-amber-400">Abrir mensagens</button>
        <button type="button" onClick={dismiss} className="rounded-xl bg-white/10 px-3 py-2 text-xs font-black uppercase text-white/80 transition hover:bg-white/20">Depois</button>
      </div>
    </div>
  );
}
