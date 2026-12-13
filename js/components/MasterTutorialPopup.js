import React from 'react';
// js/components/MasterTutorialPopup.js
const { useState, useEffect } = React;

export const MASTER_TUTORIAL_VERSION = '3.0';

export function MasterTutorialPopup({ onClose }) {
  const [activeTab, setActiveTab] = useState('novidades');

  useEffect(() => {
    localStorage.setItem('has_seen_master_tutorial', MASTER_TUTORIAL_VERSION);
  }, []);

  const tabs = [
    { id: 'novidades', label: '🔥 Novidades', icon: '⭐' },
    { id: 'geral', label: '📖 Geral', icon: '👑' },
    { id: 'vtt', label: '🗺️ VTT & Mapas', icon: '📍' },
    { id: 'soundboard', label: '🔊 Som & Clima', icon: '🎼' },
    { id: 'heróis', label: '🏰 Heróis', icon: '🛡️' },
    { id: 'monstros', label: '🐉 Monstros', icon: '🐙' },
    { id: 'gemini', label: '🤖 Oráculo (Gemini)', icon: '✨' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'novidades':
        return (
          <div className={'space-y-6 text-slate-300 text-sm leading-relaxed'}>
            {[
              <p key="k30-15" className={'text-purple-400 font-bold'}>
                {
                  '✨ Versão 3.0 - Painel de Áudio Customizável, Órbitas Celestiais & Climas Sincronizados'
                }
              </p>,

              <div key="k36-15"
                className={
                  'bg-amber-900/20 border border-amber-500/30 p-4 rounded-xl shadow-lg'
                }
              >
                {[
                  <h4 key="k42-19"
                    className={
                      'text-amber-400 font-bold mb-2 flex items-center gap-2'
                    }
                  >
                    {'🔊 Customização Premium de Som (QoL)'}
                  </h4>,
                  <p key="k49-19" className={'text-xs'}>
                    {
                      'Mestres e Jogadores agora têm total autonomia sonora! No botão de Engrenagem (⚙️) -> Sons, abra o novo modal para silenciar ou definir links customizados (MP3/WAV/YouTube) para ações específicas como rolagem de dados, dano, cura, moedas e mais!'
                    }
                  </p>,
                ]}
              </div>,

              <div key="k57-15"
                className={
                  'bg-purple-900/20 border border-purple-500/30 p-4 rounded-xl shadow-lg'
                }
              >
                {[
                  <h4 key="k63-19"
                    className={
                      'text-purple-400 font-bold mb-2 flex items-center gap-2'
                    }
                  >
                    {'🔇 Filtro de Soundpad Alheio'}
                  </h4>,
                  <p key="k70-19" className={'text-xs'}>
                    {
                      "Controle se deseja ouvir reproduções disparadas pelo soundpad de outros jogadores. Ideal para manter o foco em momentos dramáticos ou de roleplay sério, bastando desmarcar 'Ouvir Soundpad dos outros Jogadores' no seu painel de áudio local!"
                    }
                  </p>,
                ]}
              </div>,

              <div key="k78-15"
                className={
                  'bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl shadow-lg'
                }
              >
                {[
                  <h4 key="k84-19"
                    className={
                      'text-blue-400 font-bold mb-2 flex items-center gap-2'
                    }
                  >
                    {'🌌 Climas Combinados & Órbitas Tridimensionais'}
                  </h4>,
                  <p key="k91-19" className={'text-xs'}>
                    {
                      'O mestre agora pode ativar múltiplos climas simultâneos de uma só vez (ex: Noite + Névoa + Chuva). E os climas Noturnos e de Lua de Sangue agora contam com esferas lunares 3D que orbitam de forma suave pelo fundo da tela, atrás das fichas para uma experiência visual deslumbrante!'
                    }
                  </p>,
                ]}
              </div>,
            ]}
          </div>
        );
      case 'geral':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'Bem-vindo à '}
              <strong className={'text-purple-400'}>{'Sala do Mestre'}</strong>
              {'! Este é o seu painel de controle absoluto para a campanha.'}
            </p>
            <p>
              {
                'Aqui você pode monitorar heróis, controlar turnos, gerenciar o VTT, trocar atmosferas sonoras e utilizar a IA para enriquecer sua narrativa.'
              }
            </p>
            <div
              className={
                'bg-amber-900/30 border border-amber-500/50 p-4 rounded-xl mt-4'
              }
            >
              <h4
                className={
                  'text-amber-400 font-bold mb-2 flex items-center gap-2'
                }
              >
                {'📌 Botões do Topo'}
              </h4>
              <ul className={'list-disc pl-5 space-y-1'}>
                <li>
                  <strong className={'text-white'}>
                    {'⚙️ Configurações:'}
                  </strong>
                  {' API Keys e configurações globais.'}
                </li>
                <li>
                  <strong className={'text-white'}>{'📚 Biblioteca:'}</strong>
                  {' Consulte ou crie NPCs, anotações e regras.'}
                </li>
                <li>
                  <strong className={'text-white'}>{'👺 Barganha:'}</strong>
                  {' Ofereça pactos diabólicos aos jogadores.'}
                </li>
                <li>
                  <strong className={'text-white'}>{'💬 Mensagens:'}</strong>
                  {' Chat e avisos globais.'}
                </li>
              </ul>
            </div>
          </div>
        );
      case 'vtt':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'O sistema de '}
              <strong className={'text-blue-400'}>
                {'Virtual Tabletop (VTT)'}
              </strong>
              {' permite controle total sobre o combate visual.'}
            </p>
            <ul className={'list-disc pl-5 space-y-3'}>
              <li>
                <strong className={'text-white'}>{'Mapas & Cenários:'}</strong>
                {
                  ' Use o menu de Mapas para carregar ou gerenciar imagens de fundo da biblioteca. Controle zoom (scroll) e navegue pelo mapa (botão direito do mouse).'
                }
              </li>
              <li>
                <strong className={'text-white'}>{'HUD de HP Rápido:'}</strong>
                {
                  ' Clique em qualquer token para abrir o HUD rápido de controle de HP. Use atalhos como -5 ou +1 para ajustar a saúde de criaturas em segundos sem abrir modais complexos!'
                }
              </li>
              <li>
                <strong className={'text-amber-400'}>
                  {'Pings & Sinais:'}
                </strong>
                {
                  ' Use o clique central (roda do mouse) ou dê duplo clique no fundo do mapa para criar alertas animados visíveis para todos os jogadores.'
                }
              </li>
              <li>
                <strong className={'text-emerald-400'}>
                  {'Réguas de Medição:'}
                </strong>
                {
                  ' Utilize as ferramentas de régua (linha), molde de cone ou círculo para simular deslocamento e feitiços de área, exibindo métricas exatas de quadrados, pés e metros dinamicamente.'
                }
              </li>
              <li>
                <strong className={'text-purple-400'}>
                  {'Névoa de Guerra & Parede:'}
                </strong>
                {
                  ' Ative a névoa para esconder o mapa. Trace paredes estruturais para que a visão dinâmica dos jogadores seja bloqueada realisticamente em tempo real!'
                }
              </li>
            </ul>
          </div>
        );
      case 'soundboard':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'Controle a imersão com o '}
              <strong className={'text-emerald-400'}>
                {'Soundboard Sincronizado'}
              </strong>
              {'.'}
            </p>
            <ul className={'list-disc pl-5 space-y-3'}>
              <li>
                <strong className={'text-white'}>{'Atmosferas:'}</strong>
                {
                  ' Clique em um ambiente (Chuva, Taverna) para ativar o som e o efeito visual simultaneamente para todos.'
                }
              </li>
              <li>
                <strong className={'text-white'}>{'YouTube:'}</strong>
                {
                  ' Adicione links de qualquer música do YouTube para tocar em loop como trilha sonora.'
                }
              </li>
              <li>
                <strong className={'text-white'}>{'SFX:'}</strong>
                {
                  ' Use o menu lateral (hambúrguer) para disparar efeitos sonoros rápidos (espadas, feitiços, rugidos).'
                }
              </li>
            </ul>
          </div>
        );
      case 'heróis':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'No painel '}
              <strong className={'text-purple-400'}>{'Heróis no Reino'}</strong>
              {', você vê todos os jogadores conectados.'}
            </p>
            <ul className={'list-disc pl-5 space-y-3'}>
              <li>
                <strong className={'text-amber-400'}>{'Iniciativa:'}</strong>
                {
                  ' Arraste os nomes na lista lateral para mudar a ordem de combate.'
                }
              </li>
              <li>
                <strong className={'text-emerald-400'}>
                  {'Ações em Massa:'}
                </strong>
                {
                  ' Selecione vários jogadores e aplique Dano, Cura ou XP de uma só vez.'
                }
              </li>
              <li>
                <strong className={'text-red-400'}>{'Condições:'}</strong>
                {
                  ' Adicione status que expiram automaticamente com o passar dos turnos.'
                }
              </li>
            </ul>
          </div>
        );
      case 'monstros':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'O '}
              <strong className={'text-red-400'}>
                {'Gerenciador de Ameaças'}
              </strong>
              {' permite criar monstros de forma ágil.'}
            </p>
            <p>
              {'Use o botão '}
              <strong className={'text-amber-400'}>{'✨ IA'}</strong>
              {
                ' para descrever um monstro e deixar o Gemini gerar todos os status (PV, CA, Habilidades) automaticamente.'
              }
            </p>
            <p className={'text-xs text-slate-500 italic mt-2'}>
              {
                'Dica: Monstros criados aparecem no Grimório de Almas e podem ser arrastados para o mapa de batalha.'
              }
            </p>
          </div>
        );
      case 'gemini':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'O '}
              <strong className={'text-amber-400'}>
                {'Oráculo (Gemini AI)'}
              </strong>
              {
                ' é o seu assistente. Use-o para gerar nomes, criar regras de combate ou descrever cenários.'
              }
            </p>
            <div
              className={
                'bg-slate-900 border border-slate-700 p-4 rounded-xl mt-4'
              }
            >
              <h4 className={'text-white font-bold mb-2'}>{'Configuração:'}</h4>
              <p className={'text-xs text-slate-400'}>
                {
                  'Insira sua API Key nas Configurações (⚙️). A chave fica salva localmente no seu navegador.'
                }
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={
        'vtt-modal-overlay bg-slate-950/60 backdrop-blur-md p-4 animate-fade-in'
      }
    >
      <div
        className={
          'bg-slate-900/95 backdrop-blur-md border border-purple-500/30 rounded-3xl w-full max-w-4xl shadow-[0_0_50px_rgba(168,85,247,0.15)] flex flex-col overflow-hidden max-h-[90vh] animate-slide-up'
        }
      >
        <div
          className={
            'bg-slate-900/80 p-6 border-b border-slate-800 flex justify-between items-center'
          }
        >
          <h2
            className={
              'text-2xl md:text-3xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3'
            }
          >
            <span className={'text-purple-500'}>{'👑'}</span>
            {'Guia Definitivo do Mestre'}
          </h2>
          <button
            onClick={onClose}
            className={
              'w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition-colors'
            }
          >
            {'✕'}
          </button>
        </div>
        <div
          className={
            'flex flex-col md:flex-row overflow-hidden flex-1 min-h-[400px]'
          }
        >
          <div
            className={
              'w-full md:w-64 bg-slate-900/40 p-4 border-r border-slate-800 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto'
            }
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl transition-all font-bold uppercase tracking-widest text-xs whitespace-nowrap ${activeTab === tab.id ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <span className={'text-lg'}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
          <div
            className={
              'flex-1 p-6 md:p-10 overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950'
            }
          >
            {renderContent()}
          </div>
        </div>
        <div
          className={
            'bg-slate-900/80 p-4 border-t border-slate-800 flex justify-end'
          }
        >
          <button
            onClick={onClose}
            className={
              'px-8 py-3 bg-purple-600 text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-purple-500 transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)]'
            }
          >
            {'Entendi, vamos jogar!'}
          </button>
        </div>
      </div>
    </div>
  );
}
