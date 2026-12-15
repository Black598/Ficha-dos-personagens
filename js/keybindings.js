// Registro central de atalhos de teclado editáveis do Dungeon Delvers.
// Preferência em localStorage por papel, como o dock (dd-dock-quick-<papel>-local).
export const KEYBINDING_ACTIONS = [
  { id: "commandPalette", group: "Geral", label: "Paleta de comandos", defaultCombo: "ctrl+k" },
  { id: "quickDice", group: "Geral", label: "Dado rápido (d20)", defaultCombo: "alt+r" },
  { id: "openKeybindings", group: "Geral", label: "Abrir configuração de atalhos", defaultCombo: "ctrl+shift+k" },
  { id: "undo", group: "Edição", label: "Desfazer (editor de mapas e mesa)", defaultCombo: "ctrl+z" },
  { id: "redo", group: "Edição", label: "Refazer (editor de mapas)", defaultCombo: "ctrl+y" },
  { id: "battlemapFocus", group: "Mesa (battlemap)", label: "Modo foco / cinema", defaultCombo: "f" },
  { id: "mapMove", group: "Editor de mapas", label: "Ferramenta mover", defaultCombo: "v" },
  { id: "mapBrush", group: "Editor de mapas", label: "Ferramenta pincel", defaultCombo: "b" },
  { id: "mapEraser", group: "Editor de mapas", label: "Ferramenta borracha", defaultCombo: "e" },
  { id: "mapProp", group: "Editor de mapas", label: "Ferramenta prop / objeto", defaultCombo: "p" },
  { id: "mapText", group: "Editor de mapas", label: "Ferramenta texto", defaultCombo: "t" },
  { id: "mapCenter", group: "Editor de mapas", label: "Centralizar mapa", defaultCombo: "c" },
  { id: "mapSave", group: "Editor de mapas", label: "Salvar mapa", defaultCombo: "ctrl+s" },
];

let currentRole = "local";
export function setKeybindingRole(role) {
  currentRole = role === "mestre" || role === "jogador" ? role : "local";
}
export function getKeybindingRole() { return currentRole; }
export function keybindingsStorageKey(role = currentRole) {
  return "dd-keybindings-" + role + "-local";
}
export function defaultKeybindings() {
  const out = {};
  KEYBINDING_ACTIONS.forEach((a) => { out[a.id] = a.defaultCombo; });
  return out;
}
export function loadKeybindings(role = currentRole) {
  const out = defaultKeybindings();
  try {
    const raw = localStorage.getItem(keybindingsStorageKey(role));
    if (!raw) return out;
    const saved = JSON.parse(raw);
    KEYBINDING_ACTIONS.forEach((a) => {
      if (typeof saved[a.id] === "string") out[a.id] = saved[a.id];
    });
  } catch (e) { /* preferência ilegível: usa o padrão */ }
  return out;
}

export function saveKeybindings(bindings, role = currentRole) {
  try { localStorage.setItem(keybindingsStorageKey(role), JSON.stringify(bindings)); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("dd:keybindings-changed", { detail: { role, bindings } })); } catch (e) {}
}
export function findKeybindingConflict(bindings, actionId, combo) {
  if (!combo) return null;
  return KEYBINDING_ACTIONS.find((a) => a.id !== actionId && bindings[a.id] === combo) || null;
}
export function comboFromEvent(e) {
  const key = String(e.key || "").toLowerCase();
  if (["control", "alt", "shift", "meta"].includes(key)) return null;
  const parts = [];
  if (e.ctrlKey || e.metaKey) parts.push("ctrl");
  if (e.altKey) parts.push("alt");
  if (e.shiftKey) parts.push("shift");
  parts.push(key === " " ? "space" : key);
  return parts.join("+");
}
export function matchesAction(e, actionId, bindings) {
  const combo = (bindings || loadKeybindings())[actionId];
  return !!combo && comboFromEvent(e) === combo;
}

// Atalho nunca dispara enquanto a pessoa digita.
export function isTypingTarget(e) {
  const el = e && e.target;
  if (!el) return false;
  const tag = String(el.tagName || "").toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || !!el.isContentEditable || !!(el.closest && el.closest("[contenteditable=true]"));
}
export const RESERVED_COMBOS = ["escape", "enter", "tab"];
export function formatCombo(combo) {
  if (!combo) return "Sem tecla";
  return combo.split("+").map((p) => p.length === 1 ? p.toUpperCase() : p.charAt(0).toUpperCase() + p.slice(1)).join(" + ");
}
export function openKeybindingsPanel() {
  try { window.dispatchEvent(new CustomEvent("dd:open-keybindings")); } catch (e) {}
}
