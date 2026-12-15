import React from 'react';
import { parseImageUrl } from '../utils.js';
import { ImageUrlDialog } from './ImageUrlDialog.js';
import { openKeybindingsPanel } from '../keybindings.js';
// js/components/ModernNavDock.js
const { useState, useEffect, useRef } = React;

function ModernNavDockBase({
  isMaster = false,
  characterName = '',
  characterImageUrl = '',
  characterClass = '',
  onUpdateImage = null,
  onBack,
  onOpenSearch,
  onOpenBattlemap,
  onOpenWorldMap,
  onOpenSpells,
  onOpenManual,
  onOpenLibrary,
  onOpenCrafting,
  onOpenShop,
  onOpenDiceSettings,
  onOpenMentor,
  onOpenAudioSettings,
  // Master specific:
  onOpenWarehouse,
  onOpenVault,
  onOpenSettings,
  onOpenChat,
  hasNewMessage = false,
  onOpenTutorial,
  onOpenBargain,
  onGenerateNPC,
  isShopEnabled = false,
  onToggleShopEnabled,
  // Player specific:
  onToggleTree,
  onOpenThemeModal,
  onOpenPin,
  onRequestDelete,
  onRest,
  campaignImageUrl,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const dockStorageKey = "dd-dock-quick-" + (isMaster ? "mestre" : "jogador") + "-" + "local";
  const dockDefaultQuick = ["mapa", "atlas", "grimorio", "biblioteca", "mercado", "audio"];
  const [quickIds, setQuickIds] = useState(() => { try { const v = JSON.parse(localStorage.getItem(dockStorageKey)); return (Array.isArray(v) && v.length ? v : dockDefaultQuick).slice(0, 3); } catch (e) { return dockDefaultQuick.slice(0, 3); } });
  const [editingDock, setEditingDock] = useState(false); const [quickLimitMsg, setQuickLimitMsg] = useState('');
  useEffect(() => { try { localStorage.setItem(dockStorageKey, JSON.stringify(quickIds)); } catch (e) { void e; } }, [quickIds, dockStorageKey]);
  const dockColors = {"amber":"bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border-amber-500/30 hover:border-amber-500/60","sky":"bg-sky-950/40 hover:bg-sky-900/60 text-sky-300 border-sky-500/30 hover:border-sky-500/60","emerald":"bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border-emerald-500/30 hover:border-emerald-500/60","orange":"bg-orange-950/40 hover:bg-orange-900/60 text-orange-300 border-orange-500/30 hover:border-orange-500/60","yellow":"bg-yellow-950/40 hover:bg-yellow-900/60 text-yellow-300 border-yellow-500/30 hover:border-yellow-500/60","indigo":"bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 border-indigo-500/30 hover:border-indigo-500/60","fuchsia":"bg-fuchsia-950/40 hover:bg-fuchsia-900/60 text-fuchsia-300 border-fuchsia-500/30 hover:border-fuchsia-500/60","teal":"bg-teal-950/40 hover:bg-teal-900/60 text-teal-300 border-teal-500/30 hover:border-teal-500/60","violet":"bg-violet-950/40 hover:bg-violet-900/60 text-violet-300 border-violet-500/30 hover:border-violet-500/60"};
  const dockCatalog = [
    { id: "mapa", label: "Mapa", icon: "🗺️", color: "amber", action: onOpenBattlemap }, { id: "atlas", label: "Atlas", icon: "🌍", color: "sky", action: onOpenWorldMap }, { id: "grimorio", label: "Grimório", icon: "🔮", color: "violet", action: onOpenSpells }, { id: "biblioteca", label: "Biblioteca", icon: "📚", color: "teal", action: onOpenLibrary }, { id: "mercado", label: "Mercado / Loja", icon: "🛒", color: "emerald", action: onOpenShop }, { id: "audio", label: "Áudio", icon: "🎵", color: "fuchsia", action: onOpenAudioSettings },
    { id: "manual", label: "Manual", icon: "📜", color: "sky", action: onOpenManual }, { id: "chat", label: "Mensagens", icon: "💬", color: "emerald", action: onOpenChat }, { id: "armazem", label: "Armazém", icon: "📦", color: "orange", action: onOpenWarehouse, masterOnly: true }, { id: "cofre", label: "Cofre", icon: "🔐", color: "yellow", action: onOpenVault }, { id: "config", label: "Configurações", icon: "⚙️", color: "indigo", action: onOpenSettings || onOpenThemeModal }, { id: "tema", label: "Tema", icon: "🎨", color: "fuchsia", action: onOpenThemeModal || onOpenSettings }, { id: "tutorial", label: "Tutorial", icon: "🎓", color: "teal", action: onOpenTutorial }, { id: "descanso", label: "Descanso", icon: "🏕️", color: "violet", action: onRest },
  ].filter((i) => !i.masterOnly || isMaster);
  const visibleQuickIds = dockCatalog.filter((i) => i.action).map((i) => i.id); const effectiveQuickIds = [...new Set(quickIds.filter((id) => visibleQuickIds.includes(id)))].slice(0, 3);
  const toggleQuick = (id) => setQuickIds((prev) => { const current = [...new Set(prev.filter((x) => visibleQuickIds.includes(x)))].slice(0, 3); if (current.includes(id)) { setQuickLimitMsg(''); return current.filter((x) => x !== id); } if (current.length >= 3) { setQuickLimitMsg('Máximo de 3 favoritos — desfavorite um para trocar'); return current; } setQuickLimitMsg(''); return [...current, id]; });
  const menuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fecha o menu suspenso ao clicar fora
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  if (isCollapsed) {
    return (
      <div
        className={
          'fixed top-3 left-1/2 -translate-x-1/2 z-[400] animate-fade-in'
        }
      >
        {[
          <button key="k78-11"
            onClick={() => setIsCollapsed(false)}
            className={
              'bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-500/40 backdrop-blur-xl px-4 py-2 rounded-full flex items-center gap-2 text-xs font-black uppercase tracking-wider shadow-[0_10px_30px_rgba(0,0,0,0.6)] hover:scale-105 transition-all'
            }
          >
            {[
              <span key="k85-15" className={'text-base'}>{'🧭'}</span>,
              <span key="k86-15">{'Menu Rápido'}</span>,
              hasNewMessage && (
                <span
                  className={'w-2 h-2 rounded-full bg-red-500 animate-pulse'}
                />
              ),
              <span key="k92-15" className={'text-[10px] text-slate-400 font-mono ml-1'}>
                {'▼'}
              </span>,
            ]}
          </button>,
        ]}
      </div>
    );
  }

  return (
    <>
      <header
      className={`fixed top-2 md:top-3 left-1/2 -translate-x-1/2 z-[400] w-[98%] max-w-6xl transition-all duration-300 pointer-events-none`}
      >
      {[
        <div key="k108-9"
          className={`w-full bg-slate-900/90 hover:bg-slate-900/98 backdrop-blur-2xl border border-white/10 rounded-2xl md:rounded-[2rem] p-2 md:px-4 md:py-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.7)] flex items-center justify-between gap-2 md:gap-3 min-w-0 pointer-events-auto transition-all ${
            isScrolled
              ? 'border-amber-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.9)]'
              : ''
          }`}
        >
          {[
            <div key="k116-13" className={'flex items-center gap-2 md:gap-2.5 flex-shrink-0'}>
              {[
                <button key="k118-17"
                  onClick={onBack}
                  className={
                    'w-8 h-8 md:w-9 md:h-9 bg-slate-800/80 hover:bg-red-600/20 hover:text-red-400 text-slate-300 rounded-xl border border-white/5 hover:border-red-500/40 flex items-center justify-center text-sm md:text-base transition-all hover:scale-105 active:scale-95 shadow-sm'
                  }
                  title={'Sair / Voltar para Seleção'}
                >
                  {'⬅️'}
                </button>,

                <div key="k128-17" className={'flex items-center gap-2'}>
                  {[
                    isMaster ? (
                      <div
                        className={
                          'w-8 h-8 md:w-9 md:h-9 rounded-xl bg-purple-950/60 border border-purple-500/50 flex items-center justify-center text-base md:text-lg shadow-inner cursor-default'
                        }
                      >
                        {'👑'}
                      </div>
                    ) : (
                      <div
                        onClick={() => {
                          if (onUpdateImage) setIsImageDialogOpen(true);
                        }}
                        className={`w-8 h-8 md:w-9 md:h-9 rounded-xl border border-amber-500/40 shadow-inner flex items-center justify-center bg-slate-800 relative group/avatar ${onUpdateImage ? 'cursor-pointer hover:border-amber-400' : ''}`}
                        title={
                          onUpdateImage
                            ? 'Clique para alterar a imagem do personagem'
                            : ''
                        }
                      >
                        {[
                          characterImageUrl ? (
                            <img
                              src={parseImageUrl(characterImageUrl)}
                              className={'w-full h-full object-cover'}
                            />
                          ) : (
                            <span className={'text-xs md:text-sm'}>{'👤'}</span>
                          ),
                          onUpdateImage && (
                            <div
                              className={
                                'absolute inset-0 bg-amber-500/30 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity'
                              }
                            >
                              <span
                                className={
                                  'text-[7px] font-black text-white uppercase tracking-tighter'
                                }
                              >
                                {'Mudar'}
                              </span>
                            </div>
                          ),
                        ]}
                      </div>
                    ),
                    <div key="k177-21" className={'hidden sm:block text-left'}>
                      {[
                        <p key="k179-25"
                          className={
                            'text-xs md:text-sm font-black text-white leading-tight uppercase tracking-tight truncate max-w-[120px]'
                          }
                        >
                          {isMaster ? 'Mestre' : characterName || 'Herói'}
                        </p>,
                        <p key="k186-25"
                          className={
                            'text-[9px] font-bold text-amber-500/90 uppercase tracking-widest leading-none truncate max-w-[120px]'
                          }
                        >
                          {isMaster
                            ? 'Painel DM'
                            : characterClass || 'Aventureiro'}
                        </p>,
                      ]}
                    </div>,
                  ]}
                </div>,
              ]}
            </div>,

            <div key="k202-13" className={'flex-1 max-w-xs md:max-w-md mx-1'}>
              {[
                <button key="k204-17"
                  onClick={onOpenSearch}
                  className={
                    'w-full bg-slate-950/60 hover:bg-slate-950/90 border border-white/10 hover:border-amber-500/50 px-2.5 md:px-3 py-1.5 md:py-2 rounded-xl md:rounded-2xl flex items-center justify-between text-left transition-all group shadow-inner'
                  }
                >
                  {[
                    <div key="k211-21" className={'flex items-center gap-2 min-w-0'}>
                      {[
                        <span key="k213-25"
                          className={
                            'text-amber-500 text-xs md:text-sm group-hover:scale-110 transition-transform'
                          }
                        >
                          {'🔍'}
                        </span>,
                        <span key="k220-25"
                          className={
                            'text-slate-400 group-hover:text-slate-200 text-[11px] md:text-xs font-semibold truncate'
                          }
                        >
                          {'Buscar magias, monstros, rolar dados...'}
                        </span>,
                      ]}
                    </div>,
                    <div key="k229-21"
                      className={
                        'hidden md:flex items-center gap-1 text-[9px] font-black text-slate-400 bg-slate-900 border border-slate-700/80 px-1.5 py-0.5 rounded-lg flex-shrink-0'
                      }
                    >
                      {[
                        <span key="k235-25">{'Ctrl'}</span>,
                        <span key="k236-25">{'+'}</span>,
                        <span key="k237-25">{'K'}</span>,
                      ]}
                    </div>,
                  ]}
                </button>,
              ]}
            </div>,

            <div key="k245-13"
              className={
                'flex items-center gap-1 md:gap-1.5 flex-1 min-w-0 justify-end relative'
              }
              ref={menuRef}
            >
              {[<div key="dock-scroll" className={'flex items-center gap-1 md:gap-1.5 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'}>{[
                // Mapa de Batalha (VTT)
                onOpenBattlemap && effectiveQuickIds.includes('mapa') && (
                  <button
                    onClick={onOpenBattlemap}
                    className={
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/60 flex shrink-0 items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm'
                    }
                    title={'Mapa de Batalha (VTT Tático)'}
                  >
                    {[
                      <span key="k262-23" className={'text-sm md:text-base'}>{'🗺️'}</span>,
                      <span key="k263-23"
                        className={
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider'
                        }
                      >
                        {'Mapa'}
                      </span>,
                    ]}
                  </button>
                ),

                // Atlas Mundial
                onOpenWorldMap && effectiveQuickIds.includes('atlas') && (
                  <button
                    onClick={onOpenWorldMap}
                    className={
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-sky-950/40 hover:bg-sky-900/60 text-sky-400 border border-sky-500/30 hover:border-sky-500/60 flex shrink-0 items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm'
                    }
                    title={'Atlas Global do Mundo'}
                  >
                    {[
                      <span key="k284-23" className={'text-sm md:text-base'}>{'🌍'}</span>,
                      <span key="k285-23"
                        className={
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider'
                        }
                      >
                        {'Atlas'}
                      </span>,
                    ]}
                  </button>
                ),

                // Magias Oficiais do Sistema
                onOpenSpells && effectiveQuickIds.includes('grimorio') && (
                  <button
                    onClick={onOpenSpells}
                    className={
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 border border-purple-500/30 hover:border-purple-500/60 flex shrink-0 items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm'
                    }
                    title={'Grimório de Magias do Sistema'}
                  >
                    {[
                      <span key="k306-23" className={'text-sm md:text-base'}>{'📖'}</span>,
                      <span key="k307-23"
                        className={
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider'
                        }
                      >
                        {'Magias'}
                      </span>,
                    ]}
                  </button>
                ),

                // Biblioteca / Bestiário
                onOpenLibrary && effectiveQuickIds.includes('biblioteca') && (
                  <button
                    onClick={onOpenLibrary}
                    className={
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 text-amber-400 border border-amber-500/30 hover:border-amber-500/60 flex shrink-0 items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm'
                    }
                    title={'Biblioteca, Bestiário e Lore'}
                  >
                    {[
                      <span key="k328-23" className={'text-sm md:text-base'}>{'📚'}</span>,
                      <span key="k329-23"
                        className={
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider'
                        }
                      >
                        {'Biblioteca'}
                      </span>,
                    ]}
                  </button>
                ),

                // Loja (se habilitada ou Mestre)
                (isMaster || isShopEnabled) && onOpenShop && effectiveQuickIds.includes('mercado') && (
                  <button
                    onClick={onOpenShop}
                    className={
                      'p-2 md:px-3 md:py-1.5 rounded-xl bg-yellow-950/40 hover:bg-yellow-900/60 text-yellow-400 border border-yellow-500/30 hover:border-yellow-500/60 flex shrink-0 items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm'
                    }
                    title={'Mercado & Loja de Itens'}
                  >
                    {[
                      <span key="k350-23" className={'text-sm md:text-base'}>{'🛒'}</span>,
                      <span key="k351-23"
                        className={
                          'hidden xl:inline text-[10px] font-black uppercase tracking-wider'
                        }
                      >
                        {'Loja'}
                      </span>,
                    ]}
                  </button>
                ),

                // Sons / Áudio
                onOpenAudioSettings && effectiveQuickIds.includes('audio') && (
                  <button
                    onClick={onOpenAudioSettings}
                    className={
                      'p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/5 flex items-center justify-center text-sm md:text-base transition-all hover:scale-105 active:scale-95 shadow-sm'
                    }
                    title={'Configurações de Áudio e Som'}
                  >
                    {'🔊'}
                  </button>
                ),

                dockCatalog.filter((item) => item.action && effectiveQuickIds.includes(item.id) && !['mapa','atlas','grimorio','biblioteca','mercado','audio'].includes(item.id)).map((item) => (<button key={'quick-' + item.id} onClick={() => { item.action(); setIsMenuOpen(false); setEditingDock(false); }} title={item.label} className={'p-2 md:px-3 md:py-1.5 rounded-xl border flex shrink-0 items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-sm '+(dockColors[item.color]||dockColors.amber)}><span className={'text-sm md:text-base'}>{item.icon}</span><span className={'hidden xl:inline text-[10px] font-black uppercase tracking-wider'}>{item.label}</span></button>)),
]}</div>,<div key="k375-17" className={'relative shrink-0'}>
                  {[
                    <button key="k377-21"
                      onClick={() => { setEditingDock(false); setIsMenuOpen((prev) => !prev); }}
                      className={`p-2 md:px-3 md:py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-black uppercase tracking-wider transition-all hover:scale-105 active:scale-95 shadow-sm relative ${
                        isMenuOpen
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-amber-500/20'
                          : 'bg-slate-800/80 hover:bg-slate-700 text-amber-400 border-amber-500/30 hover:border-amber-500/60'
                      }`}
                      title={'Mais Opções e Ferramentas'}
                    >
                      {[
                        <span key="k387-25" className={'text-sm md:text-base'}>{'⚙️'}</span>,
                        <span key="k388-25" className={'hidden md:inline text-[10px]'}>
                          {'Mais'}
                        </span>,
                        hasNewMessage && (
                          <span
                            className={
                              'w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse absolute -top-1 -right-1 border-2 border-slate-900'
                            }
                          />
                        ),
                        <span key="k398-25" className={'text-[9px] font-mono'}>
                          {isMenuOpen ? '▲' : '▼'}
                        </span>,
                      ]}
                    </button>,

                    // MENU SUSPENSO (GLASSMORPHIC POPOVER)
                    isMenuOpen && (
                      <div
                        className={
                          'absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-1rem))] max-w-[calc(100vw-1rem)] md:w-80 bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-2 z-[500] animate-slide-up flex flex-col gap-1 overflow-y-auto overscroll-contain max-h-[calc(100dvh-5.5rem)] [&>*]:shrink-0'
                        }
                      >
                        {[
                          <div key="k412-27"
                            className={
                              'px-3 py-1.5 border-b border-slate-800 flex items-center justify-between'
                            }
                          >
                            {[
                              <span key="k418-31"
                                className={
                                  'text-[9px] font-black uppercase tracking-widest text-slate-400'
                                }
                              >
                                {isMaster
                                  ? 'Ferramentas do Mestre'
                                  : 'Ações do Personagem'}
                              </span>,
                              campaignImageUrl ? <img src={campaignImageUrl} alt="" className="w-8 h-8 rounded-lg object-cover border border-amber-500/50" /> : null,<span key="k427-31" className={'text-[10px] text-amber-500'}>
                                {isMaster ? '👑 DM' : '🛡️ Herói'}
                              </span>,
                            ]}
                          </div>,

                          <div className="mb-3 rounded-xl border border-amber-500/30 bg-black/40 p-3"><div className="flex items-center justify-between gap-2"><span className="text-xs font-bold uppercase tracking-wider text-amber-300">Personalizar menu</span><button type="button" onClick={() => editingDock ? (setEditingDock(false), setIsMenuOpen(false)) : setEditingDock(true)} className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-200">{editingDock ? "Concluir" : "Editar"}</button></div>{editingDock && (<div className="mt-2"><p className="text-[11px] text-stone-400 mb-2">{'Escolha até 3 favoritos (' + effectiveQuickIds.length + '/3) para o acesso rápido do dock;'} o restante continua no MAIS. Salvo neste navegador, por papel e campanha/personagem.</p>{quickLimitMsg && <p role={'alert'} className={'mb-2 rounded-lg border border-red-500/40 bg-red-500/10 px-2 py-1 text-[11px] font-bold text-red-300'}>{quickLimitMsg}</p>}<div className="flex flex-wrap gap-1.5">{dockCatalog.filter((i) => i.action).map((i) => (<button key={i.id} type="button" onClick={() => toggleQuick(i.id)} className={effectiveQuickIds.includes(i.id) ? "px-2 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-black" : "px-2 py-1 rounded-full text-[11px] bg-white/10 text-stone-300"}>{effectiveQuickIds.includes(i.id) ? "★ " : "☆ "}{i.icon} {i.label}</button>))}</div><button type="button" onClick={() => { setQuickIds(dockDefaultQuick.filter((id) => visibleQuickIds.includes(id)).slice(0, 3)); setQuickLimitMsg(''); }} className="mt-2 text-[11px] underline text-stone-400">Restaurar padrão</button></div>)}</div>,
        // --- ITENS DE MESTRE ---
                          isMaster && [
                            // Armazém e Arsenal do Mestre
            
<div key={'cat-navegacao'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Navegação</div>,
            onOpenBattlemap && (
              <button
                key={'opt-battlemap'}
                onClick={() => {
                  onOpenBattlemap();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k445-19" className="text-lg">{'🗺️'}</span>, 'Mapa de Batalha',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Mesa</span>
              </button>
            ),
            onOpenWorldMap && (
              <button
                key={'opt-worldmap'}
                onClick={() => {
                  onOpenWorldMap();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k457-19" className="text-lg">{'🌍'}</span>, 'Atlas do Mundo',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Mundo</span>
              </button>
            ),
            onOpenSearch && (
              <button
                key={'opt-search'}
                onClick={() => {
                  onOpenSearch();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k469-19" className="text-lg">{'🔍'}</span>, 'Busca Global',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Ctrl K</span>
              </button>
            ),
            <div key={'cat-itens'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Itens</div>,
            onOpenCrafting && (
              <button
                key={'opt-alchemy'}
                onClick={() => {
                  onOpenCrafting('alchemy');
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k482-19" className="text-lg">{'⚗️'}</span>, 'Alquimia',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Poções</span>
              </button>
            ),
            onOpenCrafting && (
              <button
                key={'opt-forge'}
                onClick={() => {
                  onOpenCrafting('forge');
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k494-19" className="text-lg">{'🔨'}</span>, 'Forja',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Equipamentos</span>
              </button>
            ),
                            onOpenWarehouse && (
                              <button
                                key={'opt-warehouse'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenWarehouse();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k510-35" className={'text-base'}>{'📦'}</span>,
                                  'Armazém de Itens & Imagens',
                                ]}
                              </button>
                            ),
            onOpenShop && (
              <button
                key={'opt-shop'}
                onClick={() => {
                  onOpenShop();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k523-19" className="text-lg">{'🛒'}</span>, 'Loja para Jogadores',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Loja</span>
              </button>
            ),
                            onOpenVault && (
                              <button
                                key={'opt-vault'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenVault();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k539-35" className={'text-base'}>{'🔒'}</span>,
                                  'Cofre do Mestre',
                                ]}
                              </button>
                            ),
                            onOpenBargain && (
                              <button
                                key={'opt-bargain-master'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenBargain();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k556-35" className={'text-base'}>{'👿'}</span>,
                                  'Barganha do Diabo',
                                ]}
                              </button>
                            ),
                            onToggleShopEnabled && (
                              <button
                                key={'opt-toggle-shop'}
                                onClick={() => {
                                  onToggleShopEnabled();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-between transition-all border-t border-slate-800/80 mt-1 pt-2'
                                }
                              >
                                {[
                                  <div key="k572-35" className={'flex items-center gap-2'}>
                                    {[
                                      <span key="k574-39" className={'text-base'}>
                                        {isShopEnabled ? '✅' : '❌'}
                                      </span>,
                                      'Loja para Jogadores',
                                    ]}
                                  </div>,
                                  <span key="k580-35"
                                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${isShopEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}
                                  >
                                    {isShopEnabled ? 'Ativada' : 'Desativada'}
                                  </span>,
                                ]}
                              </button>
                            ),
            <div key={'cat-biblioteca'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Biblioteca</div>,
            onOpenLibrary && (
              <button
                key={'opt-library'}
                onClick={() => {
                  onOpenLibrary();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k597-19" className="text-lg">{'📚'}</span>, 'Biblioteca',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Livros</span>
              </button>
            ),
                            onOpenManual && (
                              <button
                                key={'opt-manual-master'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenManual();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-500/10 hover:text-indigo-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k613-35" className={'text-base'}>{'📖'}</span>,
                                  'Manual de Regras (D&D 5e)',
                                ]}
                              </button>
                            ),
            onOpenSpells && (
              <button
                key={'opt-spells'}
                onClick={() => {
                  onOpenSpells();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k626-19" className="text-lg">{'✨'}</span>, 'Magias',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Grimório</span>
              </button>
            ),
            <div key={'cat-mensagens'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Mensagens</div>,
                            onOpenChat && (
                              <button
                                key={'opt-chat'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenChat();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-purple-500/10 hover:text-purple-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k643-35" className={'text-base'}>{'💬'}</span>,
                                  'Mensagens da Mesa',
                                  hasNewMessage && (
                                    <span
                                      className={
                                        'ml-auto px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9px] font-black animate-pulse'
                                      }
                                    >
                                      {'NOVA'}
                                    </span>
                                  ),
                                ]}
                              </button>
                            ),
            <div key={'cat-mesa'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Mesa e Personagens</div>,
                            onGenerateNPC && (
                              <button
                                key={'opt-npc'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onGenerateNPC();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-teal-500/10 hover:text-teal-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k670-35" className={'text-base'}>{'👤'}</span>,
                                  'Gerar NPC com IA',
                                ]}
                              </button>
                            ),
            <div key={'cat-config'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Configurações</div>,
                            onOpenSettings && (
                              <button
                                key={'opt-settings'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenSettings();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k688-35" className={'text-base'}>{'⚙️'}</span>,
                                  'Configurações da Campanha',
                                ]}
                              </button>
                            ),
            onOpenAudioSettings && (
              <button
                key={'opt-audio'}
                onClick={() => {
                  onOpenAudioSettings();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white" >
                {[<span key="k701-19" className="text-lg">{'🎧'}</span>, 'Áudio da Mesa',]}
                <span className="ml-auto text-[10px] font-semibold text-white/35">Som</span>
              </button>
            ),
                            onOpenTutorial && (
                              <button
                                key={'opt-tutorial-master'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenTutorial();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-bold flex items-center gap-2.5 transition-all border-t border-slate-800/80 mt-1 pt-2'
                                }
                              >
                                {[
                                  <span key="k717-35" className={'text-base'}>{'❓'}</span>,
                                  'Tutorial do Mestre',
                                ]}
                              </button>
                            ),


                            <button key={'opt-keybindings-master'} onClick={() => { setIsMenuOpen(false); openKeybindingsPanel(); }} className={'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-2.5 transition-all'}>{[<span key="k-keybindings-master" className={'text-base'}>{'»'}</span>, 'Atalhos de Teclado']}</button>,
// Manual de Regras da Campanha


                            // Chat / Mensagens


                            // Cofre do Mestre


                            // Configurações da Sala


                            // Barganha do Diabo


                            // Gerar NPC Rápido


                            // Toggle Loja de Jogadores


                            // Tutorial do Mestre

                          ],

                          // --- ITENS DE JOGADOR / FICHA ---
                          !isMaster && [
                            <div key={'cat-player-itens'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Itens</div>,
                            // Alquimia & Forja
                            onOpenCrafting && (
                              <button
                                key={'opt-crafting'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenCrafting();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-teal-500/10 hover:text-teal-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k821-35" className={'text-base'}>{'🧪'}</span>,
                                  'Alquimia & Forja',
                                ]}
                              </button>
                            ),

                            // Barganha do Diabo
                            onOpenBargain && (
                              <button
                                key={'opt-bargain-player'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenBargain();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k840-35" className={'text-base'}>{'👺'}</span>,
                                  'Barganhas',
                                ]}
                              </button>
                            ),

                            <div key={'cat-player-biblioteca'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Biblioteca</div>,

// Manual de Regras da Campanha
                            onOpenManual && (
                              <button
                                key={'opt-manual-player'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenManual();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-500/10 hover:text-indigo-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k764-35" className={'text-base'}>{'📖'}</span>,
                                  'Manual de Regras (D&D 5e)',
                                ]}
                              </button>
                            ),

                            // O Mentor
                            onOpenMentor && (
                              <button
                                key={'opt-mentor'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenMentor();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-purple-500/10 hover:text-purple-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k783-35" className={'text-base'}>{'🧠'}</span>,
                                  'O Mentor (Regras & D&D)',
                                ]}
                              </button>
                            ),

                            <div key={'cat-player-mesa'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Mesa e Personagens</div>,
                            // Árvore de Talentos
                            onToggleTree && (
                              <button
                                key={'opt-tree'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onToggleTree();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-amber-500/10 hover:text-amber-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k802-35" className={'text-base'}>{'⭐'}</span>,
                                  'Árvore de Talentos',
                                ]}
                              </button>
                            ),

                            // Descanso Longo
                            onRest && (
                              <button
                                key={'opt-rest'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onRest();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-500/10 hover:text-indigo-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all border-t border-slate-800/80 mt-1 pt-2'
                                }
                              >
                                {[
                                  <span key="k897-35" className={'text-base'}>{'💤'}</span>,
                                  'Descanso Longo',
                                ]}
                              </button>
                            ),

                            <div key={'cat-player-configuracoes'} className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80 first:pt-1">Configurações</div>,
                            // Skins de Dados 3D
                            onOpenDiceSettings && (
                              <button
                                key={'opt-dice-skin'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenDiceSettings();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-pink-500/10 hover:text-pink-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k859-35" className={'text-base'}>{'🎲'}</span>,
                                  'Skins de Dados 3D',
                                ]}
                              </button>
                            ),

                            // Tema da Ficha
                            onOpenThemeModal && (
                              <button
                                key={'opt-theme'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenThemeModal();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-pink-500/10 hover:text-pink-300 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k878-35" className={'text-base'}>{'🎨'}</span>,
                                  'Tema da Ficha',
                                ]}
                              </button>
                            ),

                            // Definir PIN
                            onOpenPin && (
                              <button
                                key={'opt-pin'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenPin();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k916-35" className={'text-base'}>{'🔒'}</span>,
                                  'Definir PIN de Bloqueio',
                                ]}
                              </button>
                            ),

                            <button key={'opt-keybindings'} onClick={() => { setIsMenuOpen(false); openKeybindingsPanel(); }} className={'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-2.5 transition-all'}>{[<span key="k-keybindings" className={'text-base'}>{'»'}</span>, 'Atalhos de Teclado']}</button>,
// Ajuda / Tutorial
                            onOpenTutorial && (
                              <button
                                key={'opt-tutorial-player'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onOpenTutorial();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-bold flex items-center gap-2.5 transition-all'
                                }
                              >
                                {[
                                  <span key="k935-35" className={'text-base'}>{'❓'}</span>,
                                  'Ajuda / Tutorial',
                                ]}
                              </button>
                            ),

                            // Excluir Ficha
                            onRequestDelete && (
                              <button
                                key={'opt-delete'}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                  onRequestDelete();
                                }}
                                className={
                                  'w-full text-left px-3 py-2 rounded-xl hover:bg-red-950/40 text-red-400 hover:text-red-300 text-xs font-bold flex items-center gap-2.5 transition-all border-t border-slate-800/80 mt-1 pt-2'
                                }
                              >
                                {[
                                  <span key="k954-35" className={'text-base'}>{'🗑️'}</span>,
                                  'Solicitar Exclusão da Ficha',
                                ]}
                              </button>
                            ),
                          ],
                        ]}
                      </div>
                    ),
                  ]}
                </div>,

                <button key="k966-17"
                  onClick={() => setIsCollapsed(true)}
                  className={
                    'p-2 rounded-xl bg-slate-800/40 hover:bg-slate-800 text-slate-500 hover:text-slate-300 text-xs transition-all'
                  }
                  title={'Recolher Menu Rápido'}
                >
                  {'▲'}
                </button>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
      </header>
      <ImageUrlDialog
        open={isImageDialogOpen}
        title={'Alterar imagem do personagem'}
        currentUrl={characterImageUrl}
        onClose={() => setIsImageDialogOpen(false)}
        onSave={(url) => {
          onUpdateImage(url);
          setIsImageDialogOpen(false);
        }}
      />
    </>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const ModernNavDock = React.memo(ModernNavDockBase);
