// js/components/ModernNavDock.js
const { useState, useEffect } = React;
const el = React.createElement;

export function ModernNavDock({
    isMaster = false,
    characterName = '',
    characterImageUrl = '',
    characterClass = '',
    onOpenSearch,
    onOpenSpells,
    onOpenBattlemap,
    onOpenWorldMap,
    onOpenLibrary,
    onOpenCrafting,
    onOpenShop,
    onOpenDiceSettings,
    onOpenMentor,
    onOpenAudioSettings,
    onBack,
    isShopEnabled = false
}) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (isCollapsed) {
        return el('div', {
            className: "fixed top-3 left-1/2 -translate-x-1/2 z-[400] animate-fade-in"
        }, [
            el('button', {
                onClick: () => setIsCollapsed(false),
                className: "bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-500/40 backdrop-blur-xl px-4 py-2 rounded-full flex items-center gap-2 text-xs font-black uppercase tracking-wider shadow-[0_10px_30px_rgba(0,0,0,0.6)] hover:scale-105 transition-all"
            }, [
                el('span', { className: "text-base" }, "🧭"),
                el('span', null, "Menu Rápido"),
                el('span', { className: "text-[10px] text-slate-400 font-mono ml-1" }, "▼")
            ])
        ]);
    }

    return el('header', {
        className: `fixed top-2 md:top-3 left-1/2 -translate-x-1/2 z-[400] w-[96%] max-w-5xl transition-all duration-300 pointer-events-none`
    }, [
        el('div', {
            className: `w-full bg-slate-900/85 hover:bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl md:rounded-[2rem] p-2 md:px-4 md:py-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.7)] flex items-center justify-between gap-2 md:gap-4 pointer-events-auto transition-all ${
                isScrolled ? 'border-amber-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.9)]' : ''
            }`
        }, [
            // ESQUERDA: Avatar / Nome / Perfil
            el('div', { className: "flex items-center gap-2.5 md:gap-3 flex-shrink-0" }, [
                el('button', {
                    onClick: onBack,
                    className: "w-8 h-8 md:w-9 md:h-9 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-white/5 flex items-center justify-center text-sm md:text-base transition-all hover:scale-105 active:scale-95",
                    title: "Voltar para Seleção"
                }, "⬅️"),
                
                el('div', { className: "flex items-center gap-2" }, [
                    isMaster ? el('div', {
                        className: "w-8 h-8 md:w-9 md:h-9 rounded-xl bg-purple-950/60 border border-purple-500/50 flex items-center justify-center text-lg shadow-inner"
                    }, "👑") : (
                        characterImageUrl ? el('img', {
                            src: characterImageUrl,
                            className: "w-8 h-8 md:w-9 md:h-9 rounded-xl object-cover border border-amber-500/40 shadow-inner"
                        }) : el('div', {
                            className: "w-8 h-8 md:w-9 md:h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sm"
                        }, "👤")
                    ),
                    el('div', { className: "hidden sm:block text-left" }, [
                        el('p', { className: "text-xs md:text-sm font-black text-white leading-tight uppercase tracking-tight truncate max-w-[110px]" }, 
                            isMaster ? 'Mestre' : (characterName || 'Herói')
                        ),
                        el('p', { className: "text-[9px] font-bold text-amber-500/90 uppercase tracking-widest leading-none" }, 
                            isMaster ? 'Painel DM' : (characterClass || 'Aventureiro')
                        )
                    ])
                ])
            ]),

            // CENTRO: BARRA DE PESQUISA / COMMAND PALETTE (Ctrl + K)
            el('div', { className: "flex-1 max-w-xs md:max-w-md mx-1" }, [
                el('button', {
                    onClick: onOpenSearch,
                    className: "w-full bg-slate-950/60 hover:bg-slate-950/90 border border-white/10 hover:border-amber-500/50 px-3 py-1.5 md:py-2 rounded-xl md:rounded-2xl flex items-center justify-between text-left transition-all group shadow-inner"
                }, [
                    el('div', { className: "flex items-center gap-2 min-w-0" }, [
                        el('span', { className: "text-amber-500 text-xs md:text-sm group-hover:scale-110 transition-transform" }, "🔍"),
                        el('span', { className: "text-slate-400 group-hover:text-slate-200 text-[11px] md:text-xs font-semibold truncate" }, 
                            "Buscar magias, monstros, rolar dados..."
                        )
                    ]),
                    el('div', { className: "hidden md:flex items-center gap-1 text-[9px] font-black text-slate-400 bg-slate-900 border border-slate-700/80 px-1.5 py-0.5 rounded-lg flex-shrink-0" }, [
                        el('span', null, "Ctrl"),
                        el('span', null, "+"),
                        el('span', null, "K")
                    ])
                ])
            ]),

            // DIREITA: BOTÕES RÁPIDOS DE FERRAMENTAS
            el('div', { className: "flex items-center gap-1 md:gap-1.5 flex-shrink-0" }, [
                // Mapa de Batalha
                el('button', {
                    onClick: onOpenBattlemap,
                    className: "p-2 md:px-3 md:py-1.5 rounded-xl bg-emerald-950/30 hover:bg-emerald-900/50 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm",
                    title: "Mapa de Batalha (VTT)"
                }, [
                    el('span', { className: "text-sm md:text-base" }, "🗺️"),
                    el('span', { className: "hidden lg:inline text-[10px] font-black uppercase tracking-wider" }, "Mapa")
                ]),

                // Atlas Mundial
                el('button', {
                    onClick: onOpenWorldMap,
                    className: "p-2 md:px-3 md:py-1.5 rounded-xl bg-sky-950/30 hover:bg-sky-900/50 text-sky-400 border border-sky-500/30 hover:border-sky-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm",
                    title: "Atlas Global do Mundo"
                }, [
                    el('span', { className: "text-sm md:text-base" }, "🌍"),
                    el('span', { className: "hidden lg:inline text-[10px] font-black uppercase tracking-wider" }, "Atlas")
                ]),

                // Grimório de Magias Oficial
                el('button', {
                    onClick: onOpenSpells,
                    className: "p-2 md:px-3 md:py-1.5 rounded-xl bg-purple-950/30 hover:bg-purple-900/50 text-purple-300 border border-purple-500/30 hover:border-purple-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm",
                    title: "Grimório de Magias do Sistema"
                }, [
                    el('span', { className: "text-sm md:text-base" }, "📖"),
                    el('span', { className: "hidden lg:inline text-[10px] font-black uppercase tracking-wider" }, "Magias")
                ]),

                // Biblioteca / Bestiário
                el('button', {
                    onClick: onOpenLibrary,
                    className: "p-2 md:px-3 md:py-1.5 rounded-xl bg-amber-950/30 hover:bg-amber-900/50 text-amber-400 border border-amber-500/30 hover:border-amber-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm",
                    title: "Biblioteca, Bestiário e Lore"
                }, [
                    el('span', { className: "text-sm md:text-base" }, "📚"),
                    el('span', { className: "hidden lg:inline text-[10px] font-black uppercase tracking-wider" }, "Grimório")
                ]),

                // Alquimia / Forja
                el('button', {
                    onClick: onOpenCrafting,
                    className: "p-2 md:px-3 md:py-1.5 rounded-xl bg-teal-950/30 hover:bg-teal-900/50 text-teal-400 border border-teal-500/30 hover:border-teal-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm",
                    title: "Alquimia & Forja de Itens"
                }, [
                    el('span', { className: "text-sm md:text-base" }, "🧪"),
                    el('span', { className: "hidden lg:inline text-[10px] font-black uppercase tracking-wider" }, "Alquimia")
                ]),

                // Loja (se habilitada ou Mestre)
                (isMaster || isShopEnabled) && el('button', {
                    onClick: onOpenShop,
                    className: "p-2 md:px-3 md:py-1.5 rounded-xl bg-yellow-950/30 hover:bg-yellow-900/50 text-yellow-400 border border-yellow-500/30 hover:border-yellow-500/60 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm",
                    title: "Mercado & Loja de Itens"
                }, [
                    el('span', { className: "text-sm md:text-base" }, "💰"),
                    el('span', { className: "hidden lg:inline text-[10px] font-black uppercase tracking-wider" }, "Loja")
                ]),

                // Rola-dados 3D
                el('button', {
                    onClick: onOpenDiceSettings,
                    className: "p-2 rounded-xl bg-purple-950/30 hover:bg-purple-900/50 text-purple-400 border border-purple-500/30 hover:border-purple-500/60 flex items-center justify-center text-sm md:text-base transition-all hover:scale-105 active:scale-95",
                    title: "Skins e Personalização de Dados 3D"
                }, "🎲"),

                // Sons / Áudio
                el('button', {
                    onClick: onOpenAudioSettings,
                    className: "p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/5 flex items-center justify-center text-sm md:text-base transition-all hover:scale-105 active:scale-95",
                    title: "Configurações de Áudio e Som"
                }, "🔊"),

                // Botão de Recolher Barra
                el('button', {
                    onClick: () => setIsCollapsed(true),
                    className: "p-2 rounded-xl bg-slate-800/40 hover:bg-slate-800 text-slate-500 hover:text-slate-300 text-xs transition-all",
                    title: "Recolher Menu Rápido"
                }, "▲")
            ])
        ])
    ]);
}

