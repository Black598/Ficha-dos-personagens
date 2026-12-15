import React, { useEffect, useState } from "react";
import { KEYBINDING_ACTIONS, RESERVED_COMBOS, comboFromEvent, defaultKeybindings, findKeybindingConflict, formatCombo, getKeybindingRole, isTypingTarget, loadKeybindings, matchesAction, saveKeybindings } from "../keybindings.js";

// Painel de atalhos editáveis. Abre pelo dock ou pelo atalho de configuração.
export function KeybindingsModal() {
  const [open, setOpen] = useState(false);
  const [bindings, setBindings] = useState(() => loadKeybindings());
  const [capturing, setCapturing] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const onOpen = () => { setBindings(loadKeybindings()); setMessage(""); setError(""); setCapturing(null); setOpen(true); };
    window.addEventListener("dd:open-keybindings", onOpen);
    return () => window.removeEventListener("dd:open-keybindings", onOpen);
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (capturing) return;
      if (open && e.key === "Escape") { setOpen(false); return; }
      if (!isTypingTarget(e) && matchesAction(e, "openKeybindings")) {
        e.preventDefault();
        setBindings(loadKeybindings()); setMessage(""); setError(""); setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, capturing]);
  const apply = (next, msg) => { setBindings(next); saveKeybindings(next); setError(""); setMessage(msg); };
  const restoreOne = (action) => {
    const conflict = findKeybindingConflict(bindings, action.id, action.defaultCombo);
    if (conflict) { setMessage(""); setError("Conflito: " + conflict.label + " já usa " + formatCombo(action.defaultCombo) + ". Nada foi salvo."); return; }
    apply({ ...bindings, [action.id]: action.defaultCombo }, "Padrão restaurado: " + action.label + " = " + formatCombo(action.defaultCombo));
  };
  useEffect(() => {
    if (!capturing) return;
    const onCapture = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (e.key === "Escape") { setCapturing(null); setMessage("Captura cancelada."); return; }
      const combo = comboFromEvent(e);
      if (!combo) return;
      const action = KEYBINDING_ACTIONS.find((a) => a.id === capturing);
      if (RESERVED_COMBOS.includes(combo)) { setMessage(""); setError(formatCombo(combo) + " é reservada para fechar/confirmar. Escolha outra tecla."); return; }
      const conflict = findKeybindingConflict(bindings, capturing, combo);
      if (conflict) { setMessage(""); setError("Conflito: " + formatCombo(combo) + " já é de \"" + conflict.label + "\". Nada foi salvo; pressione outra tecla ou Esc."); return; }
      apply({ ...bindings, [capturing]: combo }, "Atalho salvo: " + action.label + " = " + formatCombo(combo));
      setCapturing(null);
    };
    window.addEventListener("keydown", onCapture, true);
    return () => window.removeEventListener("keydown", onCapture, true);
  }, [capturing, bindings]);
  if (!open) return null;
  const groups = [...new Set(KEYBINDING_ACTIONS.map((a) => a.group))];
  const roleLabel = getKeybindingRole() === "mestre" ? "mestre" : getKeybindingRole() === "jogador" ? "jogador" : "neste navegador";
  return (
    <div role="dialog" aria-label="Atalhos de teclado" style={{ position: "fixed", inset: 0, zIndex: 10050, background: "rgba(0,0,0,.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div style={{ width: "min(680px, 96vw)", maxHeight: "90vh", overflowY: "auto", background: "#17130f", color: "#f3e9d2", border: "1px solid #8a6d3b", borderRadius: 14, padding: 20, boxShadow: "0 24px 80px rgba(0,0,0,.6)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22 }}>Atalhos de teclado</h2>
            <p style={{ margin: "6px 0 0", opacity: .82 }}>Clique numa tecla e pressione a nova combinação. Salva na hora, para o perfil {roleLabel}.</p>
          </div>
          <button type="button" aria-label="Fechar atalhos" onClick={() => setOpen(false)} style={btn}>Fechar</button>
        </div>
        {error ? <p role="alert" style={{ background: "#4a1717", border: "1px solid #c0392b", borderRadius: 8, padding: "10px 12px" }}>{error}</p> : null}
        {message ? <p role="status" style={{ background: "#17351f", border: "1px solid #2e7d32", borderRadius: 8, padding: "10px 12px" }}>{message}</p> : null}
        {groups.map((group) => (
          <section key={group} style={{ marginTop: 18 }}>
            <h3 style={{ margin: "0 0 8px", color: "#e8c87a" }}>{group}</h3>
            {KEYBINDING_ACTIONS.filter((a) => a.group === group).map((action) => (
              <div key={action.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
                <span style={{ flex: 1 }}>{action.label}<small style={{ display: "block", opacity: .65 }}>padrão: {formatCombo(action.defaultCombo)}</small></span>
                <button type="button" aria-label={"Editar atalho: " + action.label} onClick={() => { setError(""); setMessage(""); setCapturing(action.id); }} style={{ ...btn, minWidth: 150, borderColor: capturing === action.id ? "#e8c87a" : "#8a6d3b" }}>{capturing === action.id ? "Pressione uma tecla..." : formatCombo(bindings[action.id])}</button>
                <button type="button" title="Restaurar padrão" aria-label={"Restaurar padrão: " + action.label} onClick={() => restoreOne(action)} style={btn}>Padrão</button>
                <button type="button" title="Sem tecla" aria-label={"Limpar atalho: " + action.label} onClick={() => apply({ ...bindings, [action.id]: "" }, "Atalho limpo: " + action.label)} style={btn}>Limpar</button>
              </div>
            ))}
          </section>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
          <button type="button" onClick={() => apply(defaultKeybindings(), "Todos os atalhos voltaram ao padrão.")} style={btn}>Restaurar todos os padrões</button>
          <button type="button" onClick={() => setOpen(false)} style={btn}>Concluir</button>
        </div>
        <p style={{ opacity: .75, marginBottom: 0 }}>Esc fecha painéis e Enter confirma: essas teclas continuam fixas. Atalho não dispara enquanto você digita em campo de texto, lista ou editor.</p>
      </div>
    </div>
  );
}
const btn = { background: "#241c12", color: "#f3e9d2", border: "1px solid #8a6d3b", borderRadius: 8, padding: "8px 12px", cursor: "pointer", font: "inherit" };
