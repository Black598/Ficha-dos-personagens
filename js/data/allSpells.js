// js/data/allSpells.js
import { SPELLS_BY_CLASS } from './srd2014.js';

// Mapeamento de traduções e ícones amigáveis para as escolas de magia
export const SPELL_SCHOOLS = {
    'Abjuration':    { name: 'Abjuração',    icon: '🛡️', color: 'text-blue-400',   bg: 'bg-blue-950/40 border-blue-800/50' },
    'Conjuration':   { name: 'Conjuração',   icon: '🌀', color: 'text-amber-400',  bg: 'bg-amber-950/40 border-amber-800/50' },
    'Divination':    { name: 'Adivinhação',  icon: '👁️', color: 'text-cyan-400',   bg: 'bg-cyan-950/40 border-cyan-800/50' },
    'Enchantment':   { name: 'Encantamento', icon: '💖', color: 'text-pink-400',   bg: 'bg-pink-950/40 border-pink-800/50' },
    'Evocation':     { name: 'Evocação',     icon: '🔥', color: 'text-red-400',    bg: 'bg-red-950/40 border-red-800/50' },
    'Illusion':      { name: 'Ilusão',       icon: '✨', color: 'text-purple-400', bg: 'bg-purple-950/40 border-purple-800/50' },
    'Necromancy':    { name: 'Necromancia',  icon: '💀', color: 'text-emerald-400',bg: 'bg-emerald-950/40 border-emerald-800/50' },
    'Transmutation': { name: 'Transmutação', icon: '⚡', color: 'text-yellow-400', bg: 'bg-yellow-950/40 border-yellow-800/50' }
};

export const CLASS_LABELS = {
    'bard':     { name: 'Bardo',      icon: '🪕' },
    'cleric':   { name: 'Clérigo',    icon: '✝️' },
    'druid':    { name: 'Druida',     icon: '🌿' },
    'paladin':  { name: 'Paladino',   icon: '⚔️' },
    'ranger':   { name: 'Patrulheiro',icon: '🏹' },
    'sorcerer': { name: 'Feiticeiro', icon: '🔮' },
    'warlock':  { name: 'Bruxo',      icon: '👁️' },
    'wizard':   { name: 'Mago',       icon: '🧙‍♂️' }
};

// Agrega todas as magias únicas do SRD com níveis e classes
const spellsMap = new Map();

for (const [className, levels] of Object.entries(SPELLS_BY_CLASS || {})) {
    for (const [levelKey, spells] of Object.entries(levels || {})) {
        const levelNum = levelKey === 'cantrip' ? 0 : parseInt(levelKey, 10) || 1;
        for (const spell of spells) {
            const key = spell.id || spell.name;
            if (!spellsMap.has(key)) {
                spellsMap.set(key, {
                    ...spell,
                    level: levelNum,
                    levelLabel: levelNum === 0 ? 'Truque' : `${levelNum}º Círculo`,
                    classes: [className]
                });
            } else {
                const existing = spellsMap.get(key);
                if (!existing.classes.includes(className)) {
                    existing.classes.push(className);
                }
            }
        }
    }
}

export const ALL_SYSTEM_SPELLS = Array.from(spellsMap.values()).sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    return a.name.localeCompare(b.name);
});

