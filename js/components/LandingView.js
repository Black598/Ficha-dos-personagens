import React from 'react';
// js/components/LandingView.js
import { OnboardingModal } from './OnboardingModal.js';
import { parseImageUrl } from '../utils.js';
import CharacterVault from "./CharacterVault";
import { openKeybindingsPanel } from '../keybindings.js';
import MyMapsView from "./MyMapsView";

function LandingViewBase({
  campaigns = [],
  currentAppId,
  createNewCampaign,
  importCampaign,
  onEnterRoom,
  user = null,
  userProfile = null,
  onOpenAuth,
  onLogout,
  onClaimMaster,
  onRequestAccess,
  db, onSelectHeroDirectly, onOpenVaultCharacter,
  onOpenPatchNotes,
  onOpenProfile,
}) {
  const { useState, useEffect, useRef } = React;
  const [activeTab, setActiveTab] = useState('campaigns'); // 'campaigns' ou 'my-heroes'
    const [mapEditing, setMapEditing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinCampId, setJoinCampId] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [joinError, setJoinError] = useState("");
  const [passwordModalCamp, setPasswordModalCamp] = useState(null); // Campanha aguardando senha ao clicar
  const [enteredPassword, setEnteredPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [roomSearch, setRoomSearch] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return localStorage.getItem('has_seen_onboarding_tour_v1') !== 'true';
  });
  const titleClickCountRef = useRef(0);
  const titleClickTimerRef = useRef(null);

  const isAnonymous = !user || user.isAnonymous;
  const isMaster = userProfile?.isGlobalMaster || false;
  const myCharacters = userProfile?.myCharacters || [];

  // Atalho Secreto no Teclado: Ctrl + Shift + M para reivindicar Chave Mestra
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'm'
      ) {
        e.preventDefault();
        onClaimMaster?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClaimMaster]);

  // Gatilho secreto: 3 cliques rápidos no título da Landing abrem o prompt de Chave Mestra
  const handleSecretTitleClick = () => {
    titleClickCountRef.current += 1;
    if (titleClickTimerRef.current) clearTimeout(titleClickTimerRef.current);
    if (titleClickCountRef.current >= 3) {
      titleClickCountRef.current = 0;
      onClaimMaster?.();
    } else {
      titleClickTimerRef.current = setTimeout(() => {
        titleClickCountRef.current = 0;
      }, 800);
    }
  };

  const handleCopyId = (e, id) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Agrupa heróis por campanha
  const heroesByCampaign = myCharacters.reduce((acc, hero) => {
    const cId = hero.campaignId || 'rpg-default';
    if (!acc[cId]) {
      acc[cId] = {
        campaignId: cId,
        campaignImageUrl: hero.campaignImageUrl || "", campaignName: hero.campaignName || 'Campanha Desconhecida',
        heroes: [],
      };
    }
    acc[cId].heroes.push(hero);
    return acc;
  }, {});

  // Filtra campanhas visíveis:
  // - Master Global vê todas as salas (públicas e privadas).
  // - Usuários comuns/visitantes veem todas as campanhas públicas (isPublic !== false).
  // - Salas privadas só aparecem para quem já possui herói nela ou pelo Mestre.
  const roomSearchTerm = roomSearch.trim().toLowerCase();
  const visibleCampaigns = campaigns.filter(camp => {
    const matchesRoomSearch = !roomSearchTerm || (camp.name || '').toLowerCase().includes(roomSearchTerm) || String(camp.id || '').toLowerCase().includes(roomSearchTerm);
    if (!matchesRoomSearch) return false;
    if (isMaster) return true;
    const userHasChar = myCharacters.some((h) => h.campaignId === camp.id);
    if (userHasChar) return true;
    return camp.isPublic !== false;
  });

  return (
    <div
      className={(mapEditing ? 'h-screen overflow-hidden bg-slate-950 flex flex-col items-stretch justify-start p-2 md:p-3 ' : 'min-h-screen bg-slate-950 flex flex-col items-center justify-start p-4 md:p-8 ') + 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/15 via-slate-950 to-slate-950 relative overflow-x-hidden text-slate-100'
      }
    >
      {[
        <div
          key={'ambient-glow-1'}
          className={
            'absolute -top-40 -left-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none'
          }
        />,
        <div
          key={'ambient-glow-2'}
          className={
            'absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none'
          }
        />,

        mapEditing ? (<div key={'map-fullscreen-top'} className={'w-full shrink-0 pb-2 text-center text-[11px] font-black tracking-[0.25em] text-amber-200/80'}>{'VTT RPG SYSTEM v0.3.5'}</div>) : null,
/* Agente 4: menu inicial desrenderizado com mapa aberto (wrapper externo) */
!mapEditing ? (
<header
          key={'user-bar'}
          className={
            'w-full max-w-5xl bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-3 md:px-6 md:py-3.5 mb-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-3 shadow-2xl relative z-20'
          }
        >
          {[
            <button key='menu-hamburguer' type='button' aria-label='Abrir menu' aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((open) => !open)} className='order-2 ml-auto shrink-0 flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl bg-slate-800/80 border border-white/10 text-white text-sm font-bold hover:bg-slate-700 transition-colors'>{'☰ Menu'}</button>,<div key='k131-13' className={'order-1 flex-1 basis-0 min-w-0 flex items-center gap-2.5 sm:gap-3.5'}>
              {[
                <div key="k133-17"
                  className={
                    'w-11 h-11 rounded-2xl bg-slate-800 border border-amber-500/40 flex items-center justify-center text-xl overflow-hidden shadow-inner flex-shrink-0'
                  }
                >
                  {user?.photoURL || userProfile?.photoURL ? (
                    <img decoding="async"
                      src={parseImageUrl(
                        user?.photoURL || userProfile?.photoURL
                      )}
                      className={'w-full h-full object-cover'}
                    />
                  ) : isMaster ? (
                    '👑'
                  ) : (
                    '👤'
                  )}
                </div>,

                <div key="k152-17" className={'text-left min-w-0 flex-1'}>
                  {[
                    <div key="k154-21" className={'flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0'}>
                      {[
                        <h3 key="k156-25"
                          className={
                            'text-sm md:text-base font-black text-white leading-tight uppercase tracking-tight'
                          }
                        >
                          {isAnonymous
                            ? 'Convidado (Visitante)'
                            : user.displayName ||
                              
                              'Aventureiro'}
                        </h3>,
                        isMaster ? (
                          <span
                            className={
                              'text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shadow-sm flex items-center gap-1'
                            }
                          >
                            {['👑', 'Master Global']}
                          </span>
                        ) : (
                          !isAnonymous && (
                            <span
                              className={
                                'text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                              }
                            >
                              {'Jogador'}
                            </span>
                          )
                        ),
                      ]}
                    </div>,
                    <p key="k188-21"
                      className={
                        'text-[10px] text-slate-400 font-medium truncate max-w-[104px] sm:max-w-[200px] md:max-w-xs'
                      }
                    >
                      {isAnonymous
                        ? 'Faça login para salvar seus personagens permanentemente'
                        : 'Conta conectada'}
                    </p>,
                  ]}
                </div>,
              ]}
            </div>,

            <div key='k202-13' className={isMenuOpen ? 'flex flex-col items-stretch gap-2 order-3 w-full' : 'hidden'}>
              {[
                <button key="k204-17"
                  onClick={() => { setIsMenuOpen(false); setShowOnboarding(true); }}
                  className={
                    'px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm hover:scale-105 active:scale-95'
                  }
                  title={'Ver passo a passo de como usar o VTT'}
                >
                  {[
                    <span key="k212-21">{'🧭'}</span>,
                    <span key="k213-21" className={'hidden sm:inline'}>{'Como'}</span>,
                    'Usar',
                  ]}
                </button>,

                <button type={'button'} onClick={() => { setIsMenuOpen(false); openKeybindingsPanel(); }} className={'px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5'} title={'Atalhos de teclado (Ctrl+Shift+K)'}>{['⌨️', <span key={'atalhos-label'} className={'hidden sm:inline'}>{'Atalhos'}</span>]}</button>,
              // Botão de Patch Notes
                onOpenPatchNotes && (
                  <button
                    onClick={() => { setIsMenuOpen(false); onOpenPatchNotes && onOpenPatchNotes(); }}
                    className={
                      'px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm hover:scale-105 active:scale-95'
                    }
                    title={'Ver notas de atualização e novidades'}
                  >
                    {[
                      <span key="k228-23">{'📜'}</span>,
                      <span key="k229-23" className={'hidden sm:inline'}>{'Patch'}</span>,
                      'Notes',
                    ]}
                  </button>
                ),

                // Botão Login / Criar Conta (se for anônimo)
                !isAnonymous && (<button key='menu-perfil' type='button' onClick={() => { setIsMenuOpen(false); onOpenProfile && onOpenProfile(); }} className='px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-black uppercase tracking-wider text-[10px] transition-all flex items-center justify-start gap-1.5'>{'👤 Perfil'}</button>), isAnonymous ? (
            <button
                    onClick={onOpenAuth}
                    className={
                      'px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2'
                    }
                  >
                    {[<span key="k243-23">{'🔐'}</span>, 'Entrar / Criar Conta']}
                  </button>
                ) : (
                  <button
                    onClick={() => { setIsMenuOpen(false); onLogout && onLogout(); }}
                    className={
                      'px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-500/40 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5'
                    }
                    title={'Sair da conta atual'}
                  >
                    {[<span key="k253-23">{'🚪'}</span>, 'Sair']}
                  </button>
                ),
              ]}
            </div>,
          ]}
        </header>) : null,

        <main
          key={'main-hub'}
          className={mapEditing ? 'w-full max-w-none flex-1 min-h-0 flex flex-col relative z-10' : 'max-w-5xl w-full flex flex-col gap-8 relative z-10'}
        >
          {[
            <div key="k266-13"
              className={
                mapEditing ? 'hidden' : 'flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4'
              }
            >
              {[
                <div key="k272-17"
                  onClick={handleSecretTitleClick}
                  className={'cursor-pointer select-none'}
                  title={'Painel de Aventuras'}
                >
                  {[
                    <div key="k278-21"
                      className={
                        'inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-500/10 rounded-full border border-amber-500/30 mb-2'
                      }
                    >
                      {[
                        <span key="k284-25"
                          className={
                            'w-2 h-2 rounded-full bg-amber-400 animate-pulse'
                          }
                        />,
                        <span key="k289-25"
                          className={
                            'text-amber-400 text-xs font-black uppercase tracking-widest'
                          }
                        >
                          {'VTT RPG SYSTEM v0.3.5'}
                        </span>,
                      ]}
                    </div>,
                    <h1 key="k298-21"
                      className={
                        'text-3xl md:text-5xl font-black text-white italic uppercase tracking-tighter'
                      }
                    >
                      {[
                        'Painel de ',
                        <span key="k305-25"
                          className={
                            'bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent'
                          }
                        >
                          {'Aventuras'}
                        </span>,
                      ]}
                    </h1>,
                  ]}
                </div>,

                <div key="k317-17"
                  className={
                    mapEditing ? 'hidden' : 'flex w-full sm:w-auto p-1 bg-slate-900 border border-slate-800 rounded-2xl self-start sm:self-auto'
                  }
                >
                  {[
                    <button key="k323-21"
                      onClick={() => setActiveTab('campaigns')}
                      className={`min-w-0 flex-1 sm:flex-none justify-center px-1 sm:px-4 py-2 min-h-[44px] rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wide sm:tracking-wider transition-all flex items-center gap-1 sm:gap-2 ${
                        activeTab === 'campaigns'
                          ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {[
                        <span key="k332-25">{'🏰'}</span>,
                        'Campanhas',
                        <span key="k334-25"
                          className={`text-[10px] px-1.5 py-0.2 rounded-md ${activeTab === 'campaigns' ? 'bg-slate-900/30 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
                        >
                          {visibleCampaigns.length}
                        </span>,
                      ]}
                    </button>,
                    <button key="k341-21"
                      onClick={() => setActiveTab('my-heroes')}
                      className={`min-w-0 flex-1 sm:flex-none justify-center px-1 sm:px-4 py-2 min-h-[44px] rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wide sm:tracking-wider transition-all flex items-center gap-1 sm:gap-2 ${
                        activeTab === 'my-heroes'
                          ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {[
                        <span key="k350-25">{'👤'}</span>,
                        'Meus Heróis',
                        <span key="k352-25"
                          className={`text-[10px] px-1.5 py-0.2 rounded-md ${activeTab === 'my-heroes' ? 'bg-slate-900/30 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
                        >
                          {myCharacters.length}
                        </span>,
                      ]}
                    </button>,
              <button key="tab-my-maps-btn" onClick={() => setActiveTab("my-maps")} className={"min-w-0 flex-1 sm:flex-none justify-center px-1 sm:px-4 py-2 min-h-[44px] whitespace-nowrap rounded-full text-[10px] sm:text-xs tracking-wide sm:tracking-wider font-bold transition-all flex items-center gap-1 sm:gap-2 " + (activeTab === "my-maps" ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20" : "text-slate-400 hover:text-slate-200")}>🗺️ MEUS MAPAS</button>,
                  ]}
                </div>,
              ]}
            </div>,


            // ================= ABA 1: CAMPANHAS =================
            activeTab === 'campaigns' && (
              <div
                key={'tab-campaigns'}
                className={'space-y-6 animate-fade-in'}
              >
                {[
                  <div key="k371-19"
                    className={
                      'flex flex-wrap items-center justify-between gap-3 bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80'
                    }
                  >
                    {[
                      <p key="k377-23" className={'text-xs font-bold text-slate-400'}>
                        {isMaster
                          ? '👑 Visualização Master Global: Você possui acesso irrestrito a todas as salas do servidor.'
                          : 'Selecione uma campanha para entrar ou insira o ID de uma nova sala.'}
                      </p>,
                      <div key="k382-23" className={'flex flex-wrap items-center gap-2 w-full sm:w-auto'}>
                        {[
                          <input key="room-search" type="search" value={roomSearch} onChange={(e) => setRoomSearch(e.target.value)} placeholder="Buscar por nome ou ID" aria-label="Buscar campanha por nome ou ID" className={'px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60 flex-1 basis-full sm:basis-auto min-w-0 sm:min-w-[170px] min-h-[44px] text-base sm:text-xs'} />,
                      <button key="k384-27"
                            onClick={() => setIsJoinModalOpen(true)}
                            className={
                              'min-w-0 flex-1 sm:flex-none justify-center min-h-[44px] p-2.5 px-2 sm:px-4 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-500/30 hover:border-indigo-500/60 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm'
                            }
                          >
                            {['📥', 'Entrar por ID / Senha']}
                          </button>,
                          <button key="k392-27" style={{ display: !isAnonymous ? undefined : 'none' }}
                            onClick={() => setIsCreating(true)}
                            className={
                              'p-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20'
                            }
                          >
                            {['✨', '+ Nova Campanha']}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>,

                  <div key="k405-19"
                    className={
                      'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6'
                    }
                  >
                    {[
                      ...visibleCampaigns.map((camp) => {
                        const isCurrent = currentAppId === camp.id;
                        // Conta quantos heróis o usuário tem nessa sala
                        const userHeroesInCamp = myCharacters.filter(
                          (h) => h.campaignId === camp.id
                        );

                        const handleCardClick = () => {
                          if (camp.hasPassword !== false && !isMaster && userHeroesInCamp.length === 0) {
                            setPasswordModalCamp(camp);
                            setEnteredPassword('');
                            setPasswordError('');
                          } else {
                            onEnterRoom(camp.id);
                          }
                        };

                        return (
                          <div
                            key={camp.id}
                            onClick={handleCardClick}
                            className={`relative overflow-hidden bg-slate-900/80 hover:bg-slate-900 border rounded-3xl p-5 md:p-6 transition-all duration-300 shadow-xl flex flex-col justify-between group cursor-pointer hover:border-amber-500/70 hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_20px_50px_rgba(245,158,11,0.2)] ${
                              isCurrent
                                ? 'border-amber-500/80 shadow-[0_0_35px_rgba(245,158,11,0.25)] ring-1 ring-amber-500/50 bg-gradient-to-b from-amber-950/20 to-slate-900'
                                : 'border-white/10 hover:border-slate-700'
                            }`}
                          >
                            {[
                              // Imagem de Fundo / Banner da Campanha
                              (camp.campaignImageUrl || camp.imageUrl) && (
                                <div
                                  className={
                                    'absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-3xl'
                                  }
                                >
                                  {[
                                    <img key="k447-37" loading="lazy" decoding="async"
                                      src={parseImageUrl((camp.campaignImageUrl || camp.imageUrl))}
                                      className={
                                        'w-full h-full object-cover opacity-20 group-hover:opacity-40 group-hover:scale-105 transition-all duration-500 filter brightness-90'
                                      }
                                    />,
                                    <div key="k453-37"
                                      className={
                                        'absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/40'
                                      }
                                    />,
                                  ]}
                                </div>
                              ),

                              <div key="k462-31"
                                className={
                                  'absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10'
                                }
                              />,

                              <div key="k468-31" className={'relative z-10'}>
                                {[
                                  <div key="k470-35"
                                    className={
                                      'flex justify-between items-start mb-3'
                                    }
                                  >
                                    {[
                                      (camp.campaignImageUrl || camp.imageUrl) ? (
                                        <div
                                          className={`w-12 h-12 rounded-2xl overflow-hidden border transition-all duration-300 group-hover:scale-110 shrink-0 shadow-lg ${
                                            isCurrent
                                              ? 'border-amber-400 shadow-amber-500/20'
                                              : 'border-slate-700 group-hover:border-amber-500/40'
                                          }`}
                                        >
                                          <img loading="lazy" decoding="async"
                                            src={parseImageUrl((camp.campaignImageUrl || camp.imageUrl))}
                                            className={
                                              'w-full h-full object-cover'
                                            }
                                          />
                                        </div>
                                      ) : (
                                        <div
                                          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border transition-all duration-300 group-hover:scale-110 ${
                                            isCurrent
                                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-inner'
                                              : 'bg-slate-800/80 text-slate-400 border-slate-700 group-hover:border-amber-500/30'
                                          }`}
                                        >
                                          {camp.id === 'rpg-default'
                                            ? '⚔️'
                                            : '🏰'}
                                        </div>
                                      ),

                                      <div key="k505-39"
                                        className={
                                          'flex flex-wrap items-center gap-1.5 justify-end'
                                        }
                                      >
                                        {[
                                          camp.isPublic === false && (
                                            <span
                                              className={
                                                'text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-purple-950/40 text-purple-300 border border-purple-500/30 flex items-center gap-1 shadow-sm'
                                              }
                                              title={
                                                'Campanha Oculta do Hub Público'
                                              }
                                            >
                                              {['👁️‍🗨️', 'Oculta']}
                                            </span>
                                          ),

                                          camp.hasPassword !== false ? (
                                            <span
                                              className={
                                                'text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1 shadow-sm'
                                              }
                                              title={
                                                'Campanha Protegida por Senha'
                                              }
                                            >
                                              {['🔒', 'Com Senha']}
                                            </span>
                                          ) : (
                                            <span
                                              className={
                                                'text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 shadow-sm'
                                              }
                                              title={
                                                'Entrada Livre (Sem Senha)'
                                              }
                                            >
                                              {['🌐', 'Aberta']}
                                            </span>
                                          ),

                                          <span key="k548-43"
                                            className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border ${
                                              camp.id === 'rpg-default'
                                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                                : 'bg-slate-800 text-slate-400 border-slate-700'
                                            }`}
                                          >
                                            {camp.id === 'rpg-default'
                                              ? 'Oficial'
                                              : 'Campanha'}
                                          </span>,
                                        ]}
                                      </div>,
                                    ]}
                                  </div>,

                                  <h3 key="k564-35"
                                    className={
                                      'text-lg font-black text-white group-hover:text-amber-400 transition-colors uppercase tracking-tight line-clamp-1 mt-1'
                                    }
                                  >
                                    {camp.name}
                                  </h3>,

                                  <div key="k572-35"
                                    className={'flex items-center gap-2 mt-1.5'}
                                  >
                                    {[
                                      
                                    ]}
                                  </div>,

                                  // Selo de mestre da conta (mesmo estilo do indicador de herói)
                                  isMaster && (
                                    <div
                                      className={'mt-3.5 p-2.5 bg-violet-950/40 border border-violet-500/40 rounded-2xl flex items-center gap-2.5 shadow-sm'}
                                    >
                                      {[
                                        <span key="k610-41" className={'text-base'}>{'👑'}</span>,
                                        <span key="k611-41" className={'text-[10px] font-black text-violet-300 uppercase tracking-wide leading-tight'}>
                                          {'(você é o mestre dessa campanha)'}
                                        </span>,
                                      ]}
                                    </div>
                                  ),
                                  // Indicador de heróis do jogador nesta campanha
                                  userHeroesInCamp.length > 0 && (
                                    <div
                                      className={
                                        'mt-3.5 p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex items-center gap-2.5 shadow-sm'
                                      }
                                    >
                                      {[
                                        <span key="k625-41" className={'text-base'}>
                                          {'👤'}
                                        </span>,
                                        <div key="k628-41"
                                          className={'flex flex-col text-left'}
                                        >
                                          {[
                                            <span key="k632-45"
                                              className={
                                                'text-[10px] font-black text-emerald-300 uppercase tracking-wide leading-tight'
                                              }
                                            >{`${userHeroesInCamp.length} herói(s) seu(s)`}</span>,
                                            <span key="k637-45"
                                              className={
                                                'text-[9px] text-emerald-400/80 font-medium truncate max-w-[180px]'
                                              }
                                            >
                                              {userHeroesInCamp
                                                .map((h) => h.characterName)
                                                .join(', ')}
                                            </span>,
                                          ]}
                                        </div>,
                                      ]}
                                    </div>
                                  ),
                                ]}
                              </div>,

                              <div key="k654-31"
                                className={
                                  'mt-5 pt-3.5 border-t border-slate-800/80 flex items-center justify-between'
                                }
                              >
                                {[
                                  <span key="k660-35"
                                    className={
                                      'text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5'
                                    }
                                  >
                                    {[
                                      <span key="k666-39"
                                        className={`w-2 h-2 rounded-full ${isCurrent ? 'bg-amber-400 animate-ping' : camp.hasPassword !== false ? 'bg-amber-500' : 'bg-emerald-400'}`}
                                      />,
                                      isCurrent
                                        ? 'Sala Selecionada'
                                        : camp.hasPassword
                                          ? 'Requer Senha'
                                          : 'Pronta para Jogar',
                                    ]}
                                  </span>,
                                  <button key="k676-35"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCardClick();
                                    }}
                                    className={
                                      'px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 hover:scale-105 active:scale-95'
                                    }
                                  >
                                    {[
                                      <span key="k686-39">{'Entrar'}</span>,
                                      <span key="k687-39">{'▶'}</span>,
                                    ]}
                                  </button>,
                                ]}
                              </div>,
                            ]}
                          </div>
                        );
                      }),
                    ]}
                  </div>,
                ]}
              </div>
            ),

            // ================= ABA 2: MEUS HERÓIS =================
            activeTab === 'my-heroes' && (
              <div key={'tab-heroes'} className={'space-y-8 animate-fade-in'}>
                {[
                  <CharacterVault key={'character-vault'} db={db} user={user} userProfile={userProfile} campaigns={campaigns} myCharacters={myCharacters} onOpenVaultCharacter={onOpenVaultCharacter} />,
              myCharacters.length === 0 ? (
                    <div
                      className={
                        'py-16 text-center bg-slate-900/50 rounded-3xl border border-slate-800 space-y-4'
                      }
                    >
                      {[
                        <div key="k713-25"
                          className={
                            'w-20 h-20 mx-auto rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-4xl'
                          }
                        >
                          {'🧙‍♂️'}
                        </div>,
                        <div key="k720-25">
                          {[
                            <h3 key="k722-29"
                              className={
                                'text-xl font-black text-white uppercase italic tracking-tight'
                              }
                            >
                              {'Nenhum Herói Vinculado'}
                            </h3>,
                            <p key="k729-29"
                              className={
                                'text-xs text-slate-400 max-w-md mx-auto mt-1'
                              }
                            >
                              {
                                'Quando você criar um herói em uma campanha ou vincular um personagem existente à sua conta, ele aparecerá aqui organizado por sala para acesso rápido!'
                              }
                            </p>,
                          ]}
                        </div>,
                        <button key="k740-25"
                          onClick={() => setActiveTab('campaigns')}
                          className={
                            'px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg'
                          }
                        >
                          {'Explorar Campanhas →'}
                        </button>,
                      ]}
                    </div>
                  ) : (
                    Object.values(heroesByCampaign).map((campGroup) => (
                      <div key={campGroup.campaignId} className={'space-y-4'}>
                        {[
                          <div key="k754-27"
                            className={
                              'flex items-center justify-between border-b border-slate-800 pb-2'
                            }
                          >
                            {[
                              <div key="k760-31" className={'flex items-center gap-2.5'}>
                                {[
                                  <span key="k762-35" className={'text-xl'}>{'🏰'}</span>,
                                  <h3 key="k763-35"
                                    className={
                                      'text-base font-black text-white uppercase tracking-wider'
                                    }
                                  >
                                    {campGroup.campaignImageUrl ? <img src={campGroup.campaignImageUrl} alt="" className="inline-block w-9 h-9 mr-2 rounded-lg object-cover align-middle border border-amber-500/40" /> : null}{campGroup.campaignName}
                                  </h3>,
                                  <span key="k770-35"
                                    className={
                                      'text-[10px] font-mono text-slate-500'
                                    }
                                  >{`(${campGroup.campaignId})`}</span>,
                                ]}
                              </div>,
                              <button key="k777-31"
                                onClick={() =>
                                  onEnterRoom(campGroup.campaignId)
                                }
                                className={
                                  'text-[10px] font-black text-amber-500 hover:text-white uppercase tracking-widest transition-colors'
                                }
                              >
                                {'Abrir Sala →'}
                              </button>,
                            ]}
                          </div>,

                          <div key="k790-27"
                            className={
                              'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                            }
                          >
                            {campGroup.heroes.map((hero) => (
                              <div
                                key={hero.characterName}
                                className={
                                  'bg-slate-900 border border-white/10 hover:border-amber-500/60 rounded-3xl p-4 transition-all duration-200 shadow-lg flex items-center justify-between gap-3 group'
                                }
                              >
                                {[
                                  <div key="k803-35"
                                    className={
                                      'flex items-center gap-3 min-w-0'
                                    }
                                  >
                                    {[
                                      <div key="k809-39"
                                        className={
                                          'w-12 h-12 rounded-2xl bg-slate-800 border border-amber-500/40 flex items-center justify-center text-xl overflow-hidden shadow-inner flex-shrink-0'
                                        }
                                      >
                                        {hero.imageUrl ? (
                                          <img decoding="async"
                                            src={parseImageUrl(hero.imageUrl)}
                                            className={
                                              'w-full h-full object-cover'
                                            }
                                          />
                                        ) : (
                                          '👤'
                                        )}
                                      </div>,
                                      <div key="k825-39" className={'min-w-0'}>
                                        {[
                                          <h4 key="k827-43"
                                            className={
                                              'text-sm font-black text-white group-hover:text-amber-400 transition-colors uppercase tracking-tight truncate'
                                            }
                                          >
                                            {hero.characterName}
                                          </h4>,
                                          <p key="k834-43"
                                            className={
                                              'text-[10px] font-bold text-amber-500 uppercase tracking-widest truncate'
                                            }
                                          >{`${hero.className || 'Aventureiro'} • Nível ${hero.level || '1'}`}</p>,
                                        ]}
                                      </div>,
                                    ]}
                                  </div>,
                                  <button key="k843-35"
                                    onClick={() =>
                                      onSelectHeroDirectly(
                                        campGroup.campaignId,
                                        hero.characterName
                                      )
                                    }
                                    className={
                                      'px-3 py-1.5 rounded-xl bg-amber-500/20 group-hover:bg-amber-500 text-amber-300 group-hover:text-slate-950 font-black text-[10px] uppercase tracking-wider transition-all flex-shrink-0 shadow-sm'
                                    }
                                  >
                                    {'Jogar ▶'}
                                  </button>,
                                ]}
                              </div>
                            ))}
                          </div>,
                        ]}
                      </div>
                    ))
                  ),
                ]}
              </div>
            ),

            activeTab === "my-maps" && (
            <div key="tab-my-maps" className={mapEditing ? 'flex min-h-0 w-full flex-1 flex-col' : 'max-w-6xl mx-auto w-full'}>
              {[mapEditing ? null : <h2 key="my-maps-title" className="text-2xl font-black text-amber-100 mb-1">🗺️ Meus Mapas</h2>, mapEditing ? null : <p key="my-maps-sub" className="text-sm text-slate-400 mb-5">Crie mapas e guarde na sua conta, igual aos personagens do Cofre.</p>, <MyMapsView key="my-maps-view" user={user} db={db} onOpenAuth={onOpenAuth} onEditingChange={setMapEditing} />]}
            </div>
          ),
          <footer key="k868-13"
              className={
                'mt-8 pt-4 border-t border-slate-900/80 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-600 select-none'
              }
            >
              {[
                <span key="k874-17">
                  {'VTT RPG System • Todas as salas salvas em nuvem'}
                </span>,
                <button key="k877-17"
                  onClick={onClaimMaster}
                  className={
                    'hover:text-slate-400 transition-colors font-mono flex items-center gap-1.5 opacity-30 hover:opacity-100'
                  }
                  style={{display:"none"}}
                >
                  {[
                    <span key="k885-21" className={'text-xs'}>{'🗝️'}</span>,
                    <span key="k886-21">{'Acesso Master'}</span>,
                  ]}
                </button>,
              ]}
            </footer>,
          ]}
        </main>,

        // ================= MODAL: ENTRAR POR ID OU SOLICITAR ACESSO =================
        isJoinModalOpen && (
          <div
            key={'modal-join'}
            className={
              'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in'
            }
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsJoinModalOpen(false);
            }}
          >
            {[
              <div key="k906-15"
                className={
                  'bg-slate-900 border border-indigo-500/40 rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-[0_20px_70px_rgba(0,0,0,0.9)] animate-slide-up'
                }
              >
                {[
                  <div key="k912-19" className={'flex items-center gap-3 mb-6'}>
                    {[
                      <div key="k914-23"
                        className={
                          'w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-2xl'
                        }
                      >
                        {'📥'}
                      </div>,
                      <div key="k921-23">
                        {[
                          <h3 key="k923-27"
                            className={
                              'text-xl font-black text-white uppercase italic tracking-tighter'
                            }
                          >
                            {'Entrar em Campanha'}
                          </h3>,
                          <p key="k930-27"
                            className={
                              'text-[10px] text-slate-400 font-bold uppercase'
                            }
                          >
                            {'Por ID da Sala ou Senha'}
                          </p>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                  <div key="k941-19" className={'space-y-4 mb-6'}>
                    {[
                      <div key="k943-23">
                        {[
                          <label key="k945-27"
                            className={
                              'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block'
                            }
                          >
                            {'ID da Campanha'}
                          </label>,
                          <input key="k952-27"
                            type={'text'}
                            value={joinCampId}
                            onChange={(e) => { setJoinCampId(e.target.value); setJoinError(""); }}
                            placeholder={'ex: rpg-aventura-maldita'}
                            className={
                              'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white font-mono text-sm outline-none transition-colors'
                            }
                          />,
                        ]}
                      </div>,
                      <div key="k963-23">
                        {[
                          <label key="k965-27"
                            className={
                              'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block'
                            }
                          >
                            {'Senha da Sala (Se houver)'}
                          </label>,
                          <input key="k972-27"
                            type={'password'}
                            value={joinPassword}
                            onChange={(e) => { setJoinPassword(e.target.value); setJoinError(""); }}
                            placeholder={'Vazio se a sala for pública'}
                            className={
                              'w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 text-white font-semibold text-sm outline-none transition-colors'
                            }
                          />,
                        ]}
                      </div>,
                    ]}
                  </div>,
                  <div key="k985-19" className={'space-y-2.5'}>
                    {[
                      <button key="k987-23"
                        onClick={async () => {
                          if (!joinCampId.trim())
                            return alert('Digite o ID da campanha.');
                          setJoinError(""); const __ok=await importCampaign(joinCampId.trim(), joinPassword); if (__ok === false) { setJoinError("Campanha não encontrada ou senha incorreta. Confira o ID e a senha e tente de novo."); return; } if(__ok===false) return;
                          setIsJoinModalOpen(false);
                        }}
                        className={
                          'w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95'
                        }
                      >
                        {'Entrar na Campanha ▶'}
                      </button>,

                  joinError ? (<div role="alert" className="rounded-xl border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-200">{joinError}</div>) : null,
                      <button key="k1002-23"
                        onClick={() => {
                          if (!joinCampId.trim())
                            return alert(
                              'Digite o ID da campanha para solicitar acesso.'
                            );
                          onRequestAccess(joinCampId.trim());
                          setIsJoinModalOpen(false);
                        }}
                        className={
                          'w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 font-black uppercase text-[10px] rounded-xl transition-all'
                        }
                      >
                        {'✉️ Solicitar Acesso ao Mestre'}
                      </button>,

                      <button key="k1018-23"
                        onClick={() => setIsJoinModalOpen(false)}
                        className={
                          'w-full py-2 text-slate-500 hover:text-slate-300 font-bold uppercase text-[10px] transition-colors'
                        }
                      >
                        {'Cancelar'}
                      </button>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ),

        // ================= MODAL: CRIAR NOVA CAMPANHA =================
        isCreating && (
          <div
            key={'modal-create'}
            className={
              'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in'
            }
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsCreating(false);
            }}
          >
            {[
              <div key="k1046-15"
                className={
                  'bg-slate-900 border border-amber-500/30 rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-[0_20px_70px_rgba(0,0,0,0.9)] animate-slide-up'
                }
              >
                {[
                  <div key="k1052-19" className={'flex items-center gap-3 mb-6'}>
                    {[
                      <div key="k1054-23"
                        className={
                          'w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl'
                        }
                      >
                        {'🏰'}
                      </div>,
                      <div key="k1061-23">
                        {[
                          <h3 key="k1063-27"
                            className={
                              'text-xl font-black text-white uppercase italic tracking-tighter'
                            }
                          >
                            {'Nova Campanha'}
                          </h3>,
                          <p key="k1070-27"
                            className={
                              'text-[10px] text-slate-500 font-bold uppercase'
                            }
                          >
                            {'Crie um novo reino para sua mesa'}
                          </p>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                  <form key="k1081-19"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const name = e.target.campName.value;
                      const pass = e.target.campPass.value;
                      if (name) {
                        createNewCampaign(name, pass);
                        setIsCreating(false);
                      }
                    }}
                  >
                    {[
                      <div key="k1093-23" className={'space-y-4 mb-6'}>
                        {[
                          <div key="k1095-27">
                            {[
                              <label key="k1097-31"
                                className={
                                  'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block'
                                }
                              >
                                {'Nome da Campanha'}
                              </label>,
                              <input key="k1104-31"
                                name={'campName'}
                                required={true}
                                placeholder={'ex: A Maldição de Strahd'}
                                className={
                                  'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-bold text-sm outline-none transition-colors'
                                }
                              />,
                            ]}
                          </div>,
                          <div key="k1114-27">
                            {[
                              <label key="k1116-31"
                                className={
                                  'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block'
                                }
                              >
                                {'Senha da Sala (Opcional)'}
                              </label>,
                              <input key="k1123-31"
                                name={'campPass'}
                                type={'password'}
                                placeholder={'Vazio para sala aberta'}
                                className={
                                  'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-white font-bold text-sm outline-none transition-colors'
                                }
                              />,
                            ]}
                          </div>,
                        ]}
                      </div>,
                      <div key="k1135-23" className={'flex gap-3'}>
                        {[
                          <button
                            key={'btn-cancel'}
                            type={'button'}
                            onClick={() => setIsCreating(false)}
                            className={
                              'flex-1 p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black uppercase text-xs rounded-xl transition-colors'
                            }
                          >
                            {'Cancelar'}
                          </button>,
                          <button
                            key={'btn-create'}
                            type={'submit'}
                            className={
                              'flex-1 p-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-95'
                            }
                          >
                            {'Criar Sala'}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </form>,
                ]}
              </div>,
            ]}
          </div>
        ),

        // ================= MODAL: SENHA DA CAMPANHA SELECIONADA =================
        passwordModalCamp && (
          <div
            key={'modal-room-password'}
            className={
              'fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in'
            }
            onClick={(e) => {
              if (e.target === e.currentTarget) setPasswordModalCamp(null);
            }}
          >
            {[
              <div key="k1178-15"
                className={
                  'bg-slate-900 border border-amber-500/40 rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-[0_25px_80px_rgba(0,0,0,0.95)] animate-slide-up'
                }
              >
                {[
                  <div key="k1184-19" className={'flex items-center gap-3.5 mb-6'}>
                    {[
                      <div key="k1186-23"
                        className={
                          'w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl text-amber-400'
                        }
                      >
                        {'🔒'}
                      </div>,
                      <div key="k1193-23">
                        {[
                          <h3 key="k1195-27"
                            className={
                              'text-lg font-black text-white uppercase italic tracking-tight line-clamp-1'
                            }
                          >
                            {passwordModalCamp.name}
                          </h3>,
                          <p key="k1202-27"
                            className={
                              'text-[10px] text-amber-400 font-bold uppercase tracking-wider'
                            }
                          >
                            {'Sala Protegida por Senha'}
                          </p>,
                        ]}
                      </div>,
                    ]}
                  </div>,

                  <form key="k1214-19"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setPasswordError('');
                      const pass = enteredPassword;
                      const res = await onEnterRoom(passwordModalCamp.id, pass);
                      if (res === false) {
                        setPasswordError('Senha incorreta. Tente novamente.');
                      } else {
                        setPasswordModalCamp(null);
                      }
                    }}
                  >
                    {[
                      <div key="k1228-23" className={'space-y-2 mb-6'}>
                        {[
                          <label key="k1230-27"
                            className={
                              'text-[10px] font-black text-slate-400 uppercase tracking-widest block'
                            }
                          >
                            {'Digite a Senha da Sala'}
                          </label>,
                          <input key="k1237-27"
                            type={'password'}
                            autoFocus={true}
                            required={true}
                            value={enteredPassword}
                            onChange={(ev) => {
                              setEnteredPassword(ev.target.value);
                              setPasswordError('');
                            }}
                            placeholder={'••••••••'}
                            className={
                              'w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3.5 text-white font-semibold text-sm outline-none transition-colors text-center tracking-widest'
                            }
                          />,
                          passwordError && (
                            <p
                              className={
                                'text-xs text-red-400 font-bold text-center mt-2 animate-fade-in'
                              }
                            >
                              {passwordError}
                            </p>
                          ),
                        ]}
                      </div>,

                      <div key="k1263-23" className={'flex gap-2.5'}>
                        {[
                          <button key="k1265-27"
                            type={'button'}
                            onClick={() => setPasswordModalCamp(null)}
                            className={
                              'flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black uppercase text-xs rounded-xl transition-colors'
                            }
                          >
                            {'Cancelar'}
                          </button>,
                          <button key="k1274-27"
                            type={'submit'}
                            className={
                              'flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-95'
                            }
                          >
                            {'Entrar ▶'}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </form>,
                ]}
              </div>,
            ]}
          </div>
        ),

        <OnboardingModal
          key={'onboarding-modal'}
          isOpen={showOnboarding}
          onClose={() => setShowOnboarding(false)}
        />,
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const LandingView = React.memo(LandingViewBase);
