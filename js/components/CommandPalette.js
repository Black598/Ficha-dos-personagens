// js/components/CommandPalette.js
const { useState, useEffect, useRef } = React;
const el = React.createElement;

export function CommandPalette({
    isOpen,
    onClose,
    sessionState = {},
    updateSessionState,
    characterName = '',
    characterSheetData = null,
    onUpdateSheet,
    rollDice,
    isMaster = false,
    navigation = {}
}) {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    // Foca o input sempre que abrir
    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelectedIndex(0);
            setTimeout(() => {
                inputRef.current?.focus();
            }, 50);
        }
    }, [isOpen]);

    // Listener global de teclado quando aberto
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    // Monta itens pesquisáveis
    const getItems = () => {
        const q = query.trim().toLowerCase();
        const items = [];

        // 1. Comando de Rolagem Rápida (/r ou /rolar ou expressão de dados como 1d20, 2d6)
        const rollMatch = q.match(/^(\/r|\/rolar)\s*(.+)/i) || q.match(/^(\d+d\d+.*)/i);
        if (rollMatch) {
            const expr = rollMatch[2] || rollMatch[1];
            items.push({
                id: 'quick-roll',
                category: '🎲 Rolagem Rápida',
                title: `Rolar ${expr}`,
                subtitle: `Executa a rolagem de dados em 3D para a mesa`,
                icon: '🎲',
                badge: 'Dado',
                action: () => {
                    executeDiceExpression(expr);
                    onClose();
                }
            });
        }

        // 2. Ações de Navegação Principais
        const navActions = [
            {
                id: 'nav-battlemap',
                category: '🗺️ Navegação & Telas',
                title: 'Abrir Mapa de Batalha (VTT)',
                subtitle: 'Acesse o grid tático com tokens e névoa de guerra',
                icon: '🗺️',
                action: () => { navigation.openBattlemap?.(); onClose(); }
            },
            {
                id: 'nav-worldmap',
                category: '🗺️ Navegação & Telas',
                title: 'Abrir Atlas Global (Mapa do Mundo)',
                subtitle: 'Explore o mapa do continente com pontos de interesse',
                icon: '🌍',
                action: () => { navigation.openWorldMap?.(); onClose(); }
            },
            {
                id: 'nav-library',
                category: '🗺️ Navegação & Telas',
                title: 'Abrir Biblioteca & Bestiário',
                subtitle: 'Consulte monstros, animais, livros e lore da campanha',
                icon: '📚',
                action: () => { navigation.openLibrary?.(); onClose(); }
            },
            {
                id: 'nav-crafting',
                category: '🗺️ Navegação & Telas',
                title: 'Abrir Alquimia & Forja de Itens',
                subtitle: 'Caldeirão místico e bigorna para criação de poções e itens',
                icon: '🧪',
                action: () => { navigation.openCrafting?.(); onClose(); }
            },
            {
                id: 'nav-shop',
                category: '🗺️ Navegação & Telas',
                title: 'Abrir Mercado & Loja do Mestre',
                subtitle: 'Vitrine de equipamentos, armas, armaduras e itens mágicos',
                icon: '💰',
                action: () => { navigation.openShop?.(); onClose(); }
            },
            {
                id: 'nav-dice-skins',
                category: '🎨 Customização & Ferramentas',
                title: 'Personalizar Dados 3D (Skins & Cores)',
                subtitle: 'Mude a textura (Metal, Cristal, Magma) e efeitos de brilho',
                icon: '🎲',
                action: () => { navigation.openDiceSettings?.(); onClose(); }
            },
            {
                id: 'nav-mentor',
                category: '🧠 Sabedoria & IA',
                title: 'O Mentor (Conselheiro de Regras IA)',
                subtitle: 'Tire dúvidas sobre regras de D&D 5e e criação com o assistente',
                icon: '🧠',
                action: () => { navigation.openMentor?.(); onClose(); }
            },
            {
                id: 'nav-audio',
                category: '🔊 Sons & Atmosfera',
                title: 'Configurações de Áudio & Volume',
                subtitle: 'Ajuste volumes, silencie ações ou filtre soundpads',
                icon: '🔊',
                action: () => { navigation.openAudioSettings?.(); onClose(); }
            },
            {
                id: 'nav-bargains',
                category: '👺 Mecânicas & Regras',
                title: 'Barganhas Demoníacas (Pacto Sombrio)',
                subtitle: 'Troque riscos imediatos por poderes e vantagens táticas',
                icon: '👺',
                action: () => { navigation.openBargains?.(); onClose(); }
            }
        ];

        // Ações de Jogador (se tiver ficha)
        if (characterSheetData) {
            navActions.push({
                id: 'act-long-rest',
                category: '⛺ Ações do Personagem',
                title: 'Realizar Descanso Longo',
                subtitle: 'Restaura todos os PVs, slots de magia e zera penalidades',
                icon: '⛺',
                action: () => { navigation.handleDescansoLongo?.(); onClose(); }
            });

            navActions.push({
                id: 'act-set-pin',
                category: '🔒 Segurança',
                title: 'Definir / Alterar PIN da Ficha',
                subtitle: 'Proteja o acesso da sua ficha com um código de 4 dígitos',
                icon: '🔒',
                action: () => { navigation.openPinModal?.(); onClose(); }
            });
        }

        // Ações exclusivas do Mestre (Climas e Sessão)
        if (isMaster) {
            const weatherTypes = [
                { id: 'clear', label: 'Céu Limpo (Limpar Clima)', env: 'none', icon: '☀️' },
                { id: 'rain', label: 'Ativar Chuva', env: 'rain', icon: '🌧️' },
                { id: 'storm', label: 'Ativar Tempestade com Raios', env: 'storm', icon: '⚡' },
                { id: 'snow', label: 'Ativar Neve', env: 'snow', icon: '❄️' },
                { id: 'fog', label: 'Ativar Névoa Densa', env: 'fog', icon: '🌫️' },
                { id: 'fire', label: 'Ativar Brasas de Fogo', env: 'fire', icon: '🔥' },
                { id: 'night', label: 'Alternar Noite / Lua', env: 'night', icon: '🌙' },
                { id: 'blood-moon', label: 'Ativar Lua de Sangue', env: 'blood-moon', icon: '🩸' }
            ];

            weatherTypes.forEach(w => {
                navActions.push({
                    id: `weather-${w.id}`,
                    category: '⛈️ Clima da Sessão (Mestre)',
                    title: w.label,
                    subtitle: `Altera os efeitos visuais e sonoros para todos na sala`,
                    icon: w.icon,
                    action: () => {
                        updateSessionState?.({ environment: w.env });
                        onClose();
                    }
                });
            });
        }

        // Filtra ações pelo termo
        navActions.forEach(act => {
            if (!q || act.title.toLowerCase().includes(q) || act.subtitle.toLowerCase().includes(q) || act.category.toLowerCase().includes(q)) {
                items.push(act);
            }
        });

        // 3. Busca no Bestiário da Campanha (sessionState.library.bestiary)
        const bestiary = sessionState.library?.bestiary || [];
        bestiary.forEach(monster => {
            if (!q || monster.name?.toLowerCase().includes(q) || monster.type?.toLowerCase().includes(q) || monster.cr?.toLowerCase().includes(q)) {
                items.push({
                    id: `monster-${monster.id || monster.name}`,
                    category: '👹 Bestiário & Criaturas',
                    title: monster.name || 'Criatura sem nome',
                    subtitle: `ND: ${monster.cr || '?'} | CA: ${monster.ca || '?'} | PV: ${monster.pv || '?'} • ${monster.type || 'Monstro'}`,
                    icon: '👹',
                    badge: `ND ${monster.cr || '1'}`,
                    action: () => {
                        navigation.openLibrary?.();
                        onClose();
                    }
                });
            }
        });

        // 4. Busca no Glossário Animal (sessionState.library.animals)
        const animals = sessionState.library?.animals || [];
        animals.forEach(animal => {
            if (!q || animal.name?.toLowerCase().includes(q) || animal.desc?.toLowerCase().includes(q)) {
                items.push({
                    id: `animal-${animal.id || animal.name}`,
                    category: '🐾 Glossário Animal',
                    title: animal.name,
                    subtitle: animal.habitat ? `Habitat: ${animal.habitat}` : (animal.desc ? animal.desc.slice(0, 60) + '...' : 'Registro da fauna'),
                    icon: '🐾',
                    action: () => {
                        navigation.openLibrary?.();
                        onClose();
                    }
                });
            }
        });

        // 5. Busca nas Magias do Personagem (se houver ficha)
        if (characterSheetData?.magias) {
            Object.keys(characterSheetData.magias).forEach(nivel => {
                if (nivel === 'temMagia') return;
                const lista = characterSheetData.magias[nivel];
                if (Array.isArray(lista)) {
                    lista.forEach(sp => {
                        if (sp && sp.nome && (!q || sp.nome.toLowerCase().includes(q) || sp.descricao?.toLowerCase().includes(q) || sp.escola?.toLowerCase().includes(q))) {
                            items.push({
                                id: `spell-${sp.nome}-${nivel}`,
                                category: '🪄 Magias do Personagem',
                                title: sp.nome,
                                subtitle: `${nivel === '0' || nivel === 'Truques' ? 'Truque' : `${nivel}º Círculo`} • ${sp.tempo || '1 Ação'} • ${sp.alcance || 'Pessoal'}`,
                                icon: '🪄',
                                badge: `${nivel === '0' || nivel === 'Truques' ? 'Truque' : `${nivel}º`}`,
                                action: () => {
                                    if (sp.dano && rollDice) {
                                        // Rola o dano da magia direto
                                        rollDice(20, false, 0, 'normal', 1, `Conjuração: ${sp.nome}`);
                                    } else {
                                        alert(`Magia: ${sp.nome}\nTempo: ${sp.tempo || '1 Ação'}\nAlcance: ${sp.alcance || 'Toque'}\n\n${sp.descricao || 'Sem descrição.'}`);
                                    }
                                    onClose();
                                }
                            });
                        }
                    });
                }
            });
        }

        return items;
    };

    // Executa expressão livre de dados como "1d20+5", "2d6", "4d6"
    const executeDiceExpression = (expr) => {
        if (!rollDice) return;
        const cleaned = expr.trim().toLowerCase();
        const match = cleaned.match(/^(\d*)d(\d+)([\+\-]\d+)?/i);
        if (match) {
            const count = parseInt(match[1]) || 1;
            const sides = parseInt(match[2]) || 20;
            const mod = match[3] ? parseInt(match[3]) : 0;
            rollDice(sides, false, mod, 'normal', count, `Rolagem Expressa (${cleaned})`);
        } else {
            // Padrão d20
            rollDice(20, false, 0, 'normal', 1, `Rolagem Expressa (${cleaned})`);
        }
    };

    const filteredItems = getItems().slice(0, 30); // Limita a 30 resultados para agilidade

    // Navegação por teclado
    const handleKeyDownInput = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredItems.length));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredItems[selectedIndex]) {
                filteredItems[selectedIndex].action();
            }
        }
    };

    if (!isOpen) return null;

    return el('div', {
        className: "fixed inset-0 z-[5000] flex items-start justify-center pt-16 md:pt-24 px-4 bg-slate-950/80 backdrop-blur-md animate-fade-in",
        onClick: (e) => {
            if (e.target === e.currentTarget) onClose();
        }
    }, [
        el('div', {
            key: 'palette-card',
            className: "w-full max-w-2xl bg-slate-900/95 border border-amber-500/30 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[75vh] animate-slide-up"
        }, [
            // BARRA DE PESQUISA SUPERIOR
            el('div', { key: 'search-bar', className: "p-4 md:p-5 border-b border-slate-800/90 flex items-center gap-3 bg-slate-950/50" }, [
                el('span', { className: "text-amber-500 text-xl" }, "🔍"),
                el('input', {
                    ref: inputRef,
                    value: query,
                    onChange: (e) => {
                        setQuery(e.target.value);
                        setSelectedIndex(0);
                    },
                    onKeyDown: handleKeyDownInput,
                    placeholder: "O que você procura? (ex: 'mapa', 'fogo', 'dragão', '/r 1d20+5')...",
                    className: "flex-1 bg-transparent text-white placeholder-slate-500 text-sm md:text-base font-semibold outline-none border-none"
                }),
                query && el('button', {
                    onClick: () => { setQuery(''); inputRef.current?.focus(); },
                    className: "text-slate-500 hover:text-white text-xs px-2 py-1 rounded bg-slate-800"
                }, "Limpar"),
                el('div', { className: "hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800/80 border border-slate-700/60 text-[10px] font-black text-slate-400 uppercase tracking-wider" }, [
                    el('kbd', { className: "bg-slate-900 px-1 py-0.5 rounded border border-slate-700" }, "ESC"),
                    el('span', null, "fechar")
                ])
            ]),

            // LISTA DE ITENS
            el('div', {
                key: 'items-list',
                ref: listRef,
                className: "overflow-y-auto flex-1 p-2 md:p-3 space-y-1 custom-scrollbar"
            }, [
                filteredItems.length === 0 ? el('div', { className: "py-12 text-center text-slate-500 space-y-2" }, [
                    el('span', { className: "text-3xl block mb-2" }, "🧙‍♂️"),
                    el('p', { className: "text-sm font-bold text-slate-400" }, "Nenhum resultado encontrado."),
                    el('p', { className: "text-xs text-slate-600" }, "Tente buscar por termos como 'mapa', 'loja', 'descanso' ou role dados com '/r 1d20+3'")
                ]) : filteredItems.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return el('div', {
                        key: item.id || `item-${idx}`,
                        onClick: () => item.action(),
                        onMouseEnter: () => setSelectedIndex(idx),
                        className: `group p-3 md:p-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-150 ${
                            isSelected
                                ? 'bg-gradient-to-r from-amber-500/20 via-slate-800/90 to-amber-500/10 border border-amber-500/40 text-white shadow-md'
                                : 'hover:bg-slate-800/50 text-slate-300 border border-transparent'
                        }`
                    }, [
                        el('div', { className: "flex items-center gap-3.5 flex-1 min-w-0" }, [
                            el('div', { className: `w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 transition-transform ${isSelected ? 'scale-110 bg-amber-500/20' : 'bg-slate-800'}` }, item.icon || '✨'),
                            el('div', { className: "flex-1 min-w-0 truncate" }, [
                                el('div', { className: "flex items-center gap-2" }, [
                                    el('span', { className: `text-xs md:text-sm font-bold truncate ${isSelected ? 'text-amber-400' : 'text-white'}` }, item.title),
                                    item.badge && el('span', { className: "text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300" }, item.badge)
                                ]),
                                el('p', { className: "text-[11px] text-slate-400 truncate mt-0.5" }, item.subtitle)
                            ])
                        ]),
                        el('div', { className: "flex items-center gap-2 pl-3 flex-shrink-0" }, [
                            el('span', { className: "text-[9px] uppercase font-bold text-slate-500 hidden sm:inline" }, item.category?.replace(/[^\w\s\u00C0-\u00FF]/gi, '').trim()),
                            isSelected && el('span', { className: "text-amber-400 text-xs font-bold" }, "↵")
                        ])
                    ]);
                })
            ]),

            // FOOTER DA PALETA COM DICAS DE ATALHOS
            el('div', { key: 'palette-footer', className: "p-3 px-5 border-t border-slate-800 bg-slate-950/70 flex justify-between items-center text-[10px] text-slate-500 font-bold" }, [
                el('div', { className: "flex items-center gap-3" }, [
                    el('span', null, [
                        el('kbd', { className: "bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 mr-1" }, "↑"),
                        el('kbd', { className: "bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 mr-1" }, "↓"),
                        "navegar"
                    ]),
                    el('span', null, [
                        el('kbd', { className: "bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 mr-1" }, "↵"),
                        "executar"
                    ])
                ]),
                el('span', { className: "text-amber-500/80 font-black tracking-widest uppercase" }, "⚔️ RPG COMMAND PALETTE")
            ])
        ])
    ]);
}

