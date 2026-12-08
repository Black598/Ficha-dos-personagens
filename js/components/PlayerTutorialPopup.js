import React from 'react';
// js/components/PlayerTutorialPopup.js
const { useState, useEffect } = React;

export const PLAYER_TUTORIAL_VERSION = '3.2';

export function PlayerTutorialPopup({ onClose }) {
  const [activeTab, setActiveTab] = useState('novidades'); // Abre direto nas novidades quando há update

  useEffect(() => {
    localStorage.setItem('has_seen_player_tutorial', PLAYER_TUTORIAL_VERSION);
  }, []);

  const tabs = [
    { id: 'novidades', label: '🔥 Novidades', icon: '⭐' },
    { id: 'mentor', label: '🧠 Mentor IA', icon: '🧠' },
    { id: 'geral', label: '📖 Guia da Ficha', icon: '🛡️' },
    { id: 'vtt', label: '🗺️ Mapa/VTT', icon: '📍' },
    { id: 'alquimia', label: '🧪 Alquimia', icon: '⚗️' },
    { id: 'combate', label: '⚔️ Combate', icon: '🎲' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'novidades':
        return (
          <div className={'space-y-6 text-slate-300 text-sm leading-relaxed'}>
            {[
              <p className={'text-amber-400 font-bold'}>
                {
                  '✨ Versão 3.2 - Tradutor Neural de Talentos em Tempo Real & Dados Ricos do 5eTools'
                }
              </p>,

              <div
                className={
                  'bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-xl shadow-lg'
                }
              >
                {[
                  <h4
                    className={
                      'text-indigo-400 font-bold mb-2 flex items-center gap-2'
                    }
                  >
                    {'✨ Tradução Neural Automática de Talentos'}
                  </h4>,
                  <p className={'text-xs'}>
                    {
                      'Chega de textos em inglês nas raças! O sistema agora detecta automaticamente se as habilidades ou características de raça recém-extraídas estão em inglês e realiza uma tradução neural instantânea de alta fidelidade para o Português, preservando toda a formatação original do jogo (negritos, listas e tabelas)!'
                    }
                  </p>,
                ]}
              </div>,

              <div
                className={
                  'bg-amber-900/20 border border-amber-500/30 p-4 rounded-xl shadow-lg'
                }
              >
                {[
                  <h4
                    className={
                      'text-amber-400 font-bold mb-2 flex items-center gap-2'
                    }
                  >
                    {'📦 Extração Rica de Dados no Extrator 2024'}
                  </h4>,
                  <p className={'text-xs'}>
                    {
                      'Atualizamos nosso extrator para capturar as descrições ricas, completas e detalhadas diretamente do 5eTools, eliminando a dependência de descrições hardcoded. Tudo agora vem com lore completo e dados oficiais!'
                    }
                  </p>,
                ]}
              </div>,

              <div
                className={
                  'bg-purple-900/20 border border-purple-500/30 p-4 rounded-xl shadow-lg'
                }
              >
                {[
                  <h4
                    className={
                      'text-purple-400 font-bold mb-2 flex items-center gap-2'
                    }
                  >
                    {'🖼️ Fallback Visual com Inteligência Artificial'}
                  </h4>,
                  <p className={'text-xs'}>
                    {
                      'Se o 5eTools não possuir uma imagem oficial para a raça ou classe que você escolheu, o sistema ativa uma rede neural de geração de imagens (Pollinations AI) para pintar um retrato personalizado e único para sua ficha na hora!'
                    }
                  </p>,
                ]}
              </div>,
            ]}
          </div>
        );
      case 'mentor':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            {[
              <p>
                {'O '}
                <strong className={'text-indigo-400'}>
                  {'Mentor de Criação'}
                </strong>
                {' é seu guia místico no mundo do RPG.'}
              </p>,
              <ul className={'list-disc pl-5 space-y-3'}>
                <li>
                  <strong className={'text-white'}>{'Rolar Atributos:'}</strong>
                  {
                    ' Disponível apenas para fichas novas ou quando o mestre libera o cadeado 🔓.'
                  }
                </li>
                <li>
                  <strong className={'text-white'}>{'Drag & Drop:'}</strong>
                  {
                    ' Arraste os valores rolados diretamente para os atributos da ficha.'
                  }
                </li>
                <li>
                  <strong className={'text-white'}>{'Wiki e Dicas:'}</strong>
                  {
                    ' Peça dicas de build ou pesquise detalhes técnicos de raças e classes via IA.'
                  }
                </li>
              </ul>,
            ]}
          </div>
        );
      case 'geral':
        return (
          <div
            className={
              'space-y-6 text-slate-300 text-sm leading-relaxed max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar'
            }
          >
            {[
              <p>
                {'Bem-vindo à sua '}
                <strong className={'text-amber-400'}>
                  {'Ficha de Personagem Premium'}
                </strong>
                {
                  '! Este guia detalha o funcionamento de cada módulo e sistema integrado para facilitar sua jogabilidade:'
                }
              </p>,

              <div
                className={
                  'bg-slate-900/60 p-4 rounded-2xl border border-slate-800'
                }
              >
                {[
                  <h4
                    className={
                      'text-amber-400 font-bold mb-2 flex items-center gap-2 text-xs'
                    }
                  >
                    {'🎭 1. Atributos e Perícias (Dados 3D)'}
                  </h4>,
                  <p className={'text-xs mb-2'}>
                    {
                      'Seus atributos (FOR, DES, CON, INT, SAB, CAR) e perícias associadas são totalmente interativos:'
                    }
                  </p>,
                  <ul className={'list-disc pl-5 text-xs space-y-1'}>
                    {[
                      <li>
                        {
                          'Clique diretamente em qualquer valor ou nome de atributo/perícia para disparar automaticamente um teste D20 em 3D com física real na mesa!'
                        }
                      </li>,
                      <li>
                        {
                          'O sistema lê seus modificadores, bônus de talentos e itens equipados para somar tudo no valor final rolado.'
                        }
                      </li>,
                    ]}
                  </ul>,
                ]}
              </div>,

              <div
                className={
                  'bg-slate-900/60 p-4 rounded-2xl border border-slate-800'
                }
              >
                {[
                  <h4
                    className={
                      'text-emerald-400 font-bold mb-2 flex items-center gap-2 text-xs'
                    }
                  >
                    {'❤️ 2. Vitalidade, Recursos & CA'}
                  </h4>,
                  <ul className={'list-disc pl-5 text-xs space-y-2'}>
                    {[
                      <li>
                        {[
                          <strong>{'Calculadora de PV rápida:'}</strong>,
                          ' Use o painel esquerdo para inserir valores e clicar em Dano, Cura ou Escudo. Pontos de Vida Temporários (Escudo/PV Temp) absorvem o dano primeiro de forma automática!',
                        ]}
                      </li>,
                      <li>
                        {[
                          <strong>
                            {'Classe de Armadura (CA) & Deslocamento:'}
                          </strong>,
                          ' Calculados automaticamente com base no seu modificador de Destreza e bônus de itens equipados.',
                        ]}
                      </li>,
                      <li>
                        {[
                          <strong>{'Iniciativa 🎲:'}</strong>,
                          ' Clique no dado neon piscante no card de iniciativa para rolar seu D20 e enviar seu valor ordenado instantaneamente para a fila do combate global do Mestre.',
                        ]}
                      </li>,
                    ]}
                  </ul>,
                ]}
              </div>,

              <div
                className={
                  'bg-slate-900/60 p-4 rounded-2xl border border-slate-800'
                }
              >
                {[
                  <h4
                    className={
                      'text-blue-400 font-bold mb-2 flex items-center gap-2 text-xs'
                    }
                  >
                    {'🎒 3. Inventário Visual e Equipamento'}
                  </h4>,
                  <ul className={'list-disc pl-5 text-xs space-y-2'}>
                    {[
                      <li>
                        {[
                          <strong>{'Mochila Visual:'}</strong>,
                          ' Clique no ícone de mochila no menu inferior. Arraste e solte itens para organizá-los.',
                        ]}
                      </li>,
                      <li>
                        {[
                          <strong>{'Equipar Itens {E}:'}</strong>,
                          " Itens com a tag '{E}' no nome dão bônus mágicos e de atributos automaticamente! Exemplo: uma 'Espada Longa {E} (FOR:+2)' dará +2 em Força quando equipada.",
                        ]}
                      </li>,
                    ]}
                  </ul>,
                ]}
              </div>,

              <div
                className={
                  'bg-slate-900/60 p-4 rounded-2xl border border-slate-800'
                }
              >
                {[
                  <h4
                    className={
                      'text-blue-400 font-bold mb-2 flex items-center gap-2 text-xs'
                    }
                  >
                    {'🪄 4. Grimório Arcano e Magias'}
                  </h4>,
                  <ul className={'list-disc pl-5 text-xs space-y-2'}>
                    {[
                      <li>
                        {[
                          <strong>
                            {'Cálculo Automático por Classe 🔮:'}
                          </strong>,
                          ' Seus stats de Salvaguarda (CD), Bônus de Ataque Mágico e Modificador são calculados automaticamente usando o atributo mental correto da sua classe (INT, SAB ou CAR).',
                        ]}
                      </li>,
                      <li>
                        {[
                          <strong>{'Rolagens Rápidas 🎲💥:'}</strong>,
                          ' Cada magia possui campos para bônus de Casting e fórmula de dano (ex: 8d6). Clique nos botões para rolar dados 3D na mesa!',
                        ]}
                      </li>,
                      <li>
                        {[
                          <strong>{'Atalhos Rápidos na Hotbar 📌:'}</strong>,
                          ' Fixe magias na sua barra inferior. Clicar nelas dispara a conjuração no chat, o som de magia e as rolagens de acerto e dano em sequência cinematográfica!',
                        ]}
                      </li>,
                    ]}
                  </ul>,
                ]}
              </div>,

              <div
                className={
                  'bg-slate-900/60 p-4 rounded-2xl border border-slate-800'
                }
              >
                {[
                  <h4
                    className={
                      'text-amber-500 font-bold mb-2 flex items-center gap-2 text-xs'
                    }
                  >
                    {'🌟 5. Características & Talentos (Bônus Passivos)'}
                  </h4>,
                  <p className={'text-xs mb-2'}>
                    {
                      'Você e o mestre podem configurar talentos e características especiais que dão bônus passivos automáticos em qualquer atributo ou perícia da sua ficha!'
                    }
                  </p>,
                  <p className={'text-[11px] mb-2 text-slate-400'}>
                    {
                      'Basta escrever o bônus no nome ou descrição do talento utilizando o formato de tags colchetes '
                    }
                    <code
                      className={
                        'text-amber-400 bg-slate-950 px-1 py-0.5 rounded font-mono'
                      }
                    >
                      {'[TAG:VALOR]'}
                    </code>
                    {':'}
                  </p>,
                  <ul
                    className={
                      'list-disc pl-5 text-[11px] space-y-1 text-slate-300'
                    }
                  >
                    {[
                      <li>
                        {[
                          <strong>{'Atributos Básicos:'}</strong>,
                          ' Use tags como ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[FOR:+2]'}
                          </code>,
                          ', ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[DES:-1]'}
                          </code>,
                          ', ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[CON:+1]'}
                          </code>,
                          ', ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[INT:+2]'}
                          </code>,
                          ', ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[SAB:+2]'}
                          </code>,
                          ', ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[CAR:+1]'}
                          </code>,
                          '.',
                        ]}
                      </li>,
                      <li>
                        {[
                          <strong>{'Status Globais:'}</strong>,
                          ' Use ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[CA:+1]'}
                          </code>,
                          ' para Classe de Armadura, ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[Iniciativa:+2]'}
                          </code>,
                          ' para bônus de iniciativa, ou ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[Deslocamento:+5]'}
                          </code>,
                          ' para velocidade.',
                        ]}
                      </li>,
                      <li>
                        {[
                          <strong>{'Perícias Específicas:'}</strong>,
                          ' Use o nome exato da perícia em maiúsculo ou minúsculo. Exemplo: ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[Acrobacia:+3]'}
                          </code>,
                          ', ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[Furtividade:+5]'}
                          </code>,
                          ', ',
                          <code
                            className={
                              'text-white bg-slate-950 px-1 rounded font-mono'
                            }
                          >
                            {'[Percepcao:+2]'}
                          </code>,
                          '.',
                        ]}
                      </li>,
                      <li>
                        {
                          'O sistema identificará essas marcas automaticamente, somará os valores e atualizará suas estatísticas na interface em tempo real!'
                        }
                      </li>,
                    ]}
                  </ul>,
                ]}
              </div>,

              <div
                className={
                  'bg-slate-900/60 p-4 rounded-2xl border border-slate-800'
                }
              >
                {[
                  <h4
                    className={
                      'text-indigo-400 font-bold mb-2 flex items-center gap-2 text-xs'
                    }
                  >
                    {'📖 6. Diário de Bordo & Notas Compartilhadas'}
                  </h4>,
                  <ul className={'list-disc pl-5 text-xs space-y-1'}>
                    {[
                      <li>
                        {
                          'Use a aba Notas Privadas para escrever seus segredos e progresso.'
                        }
                      </li>,
                      <li>
                        {
                          'Crie Notas Compartilhadas para enviar envelopes e cartas físicas na tela de outros jogadores e do Mestre!'
                        }
                      </li>,
                    ]}
                  </ul>,
                ]}
              </div>,

              <div
                className={
                  'bg-slate-900/60 p-4 rounded-2xl border border-slate-800'
                }
              >
                {[
                  <h4
                    className={
                      'text-purple-400 font-bold mb-2 flex items-center gap-2 text-xs'
                    }
                  >
                    {'⚙️ 7. Configurações Individuais de Sons'}
                  </h4>,
                  <p className={'text-xs'}>
                    {
                      'Clique no ícone de engrenagem no menu ou no rodapé para acessar suas preferências individuais de áudio. Mude os links ou ative/desative efeitos sonoros e controle se deseja escutar o soundpad de outros de forma 100% autônoma!'
                    }
                  </p>,
                ]}
              </div>,
            ]}
          </div>
        );
      case 'vtt':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'O sistema conta com um '}
              <strong className={'text-blue-400'}>
                {'Mapa de Batalha (VTT)'}
              </strong>
              {' completo e tático.'}
            </p>
            <ul className={'list-disc pl-5 space-y-3'}>
              <li>
                <strong className={'text-white'}>{'Navegação:'}</strong>
                {
                  ' Você pode dar Zoom (scroll do mouse ou botões de lupa) e arrastar o mapa (segurando com o botão direito do mouse).'
                }
              </li>
              <li>
                <strong className={'text-white'}>{'Seu Token:'}</strong>
                {
                  ' Mova o seu personagem arrastando-o (o snap-to-grid posiciona perfeitamente). Clicar no token abre o HUD flutuante de HP, e clique direito exibe as auras e configurações.'
                }
              </li>
              <li>
                <strong className={'text-amber-400'}>
                  {'Sinalizações e Pings:'}
                </strong>
                {
                  ' Dê um clique com o botão do meio (roda do mouse) ou duplo clique no fundo do cenário para emitir um sinal visual no mapa para todo o grupo.'
                }
              </li>
              <li>
                <strong className={'text-emerald-400'}>
                  {'Medir Distâncias:'}
                </strong>
                {
                  ' Use a ferramenta de Linha/Régua para medir o deslocamento preciso ou utilize os moldes de Cone e Círculo para posicionar magias de área com indicação exata de quadrados, pés e metros.'
                }
              </li>
            </ul>
          </div>
        );
      case 'alquimia':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'O laboratório de '}
              <strong className={'text-emerald-400'}>
                {'Alquimia e Crafting'}
              </strong>
              {' permite criar itens poderosos.'}
            </p>
            <ul className={'list-disc pl-5 space-y-3'}>
              <li>
                <strong className={'text-white'}>{'Acesso:'}</strong>
                {' Clique no ícone de caldeirão (⚗️) no menu inferior.'}
              </li>
              <li>
                <strong className={'text-white'}>{'Criação:'}</strong>
                {
                  ' Arraste ingredientes da mochila para os slots e tente descobrir novas receitas.'
                }
              </li>
              <li>
                <strong className={'text-purple-400'}>{'✨ O Guia:'}</strong>
                {
                  ' Em dúvida? Use o botão da IA para pedir sugestões místicas do que criar com seus materiais.'
                }
              </li>
            </ul>
          </div>
        );
      case 'combate':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>
              {'O sistema possui um '}
              <strong className={'text-purple-400'}>
                {'Rolador de Dados 3D'}
              </strong>
              {' integrado.'}
            </p>
            <ul className={'list-disc pl-5 space-y-3'}>
              <li>
                <strong className={'text-amber-400'}>
                  {'Testar Atributos/Perícias:'}
                </strong>
                {
                  ' Basta clicar no valor de qualquer atributo ou perícia para rolar um D20 automaticamente.'
                }
              </li>
              <li>
                <strong className={'text-emerald-400'}>
                  {'Vantagem e Desvantagem:'}
                </strong>
                {
                  ' Clique no ícone de dado no topo para abrir o painel completo e escolher o modo de rolagem.'
                }
              </li>
            </ul>
          </div>
        );
      case 'social':
        return (
          <div className={'space-y-4 text-slate-300 text-sm leading-relaxed'}>
            <p>{'Comunicação e Narrativa:'}</p>
            <ul className={'list-disc pl-5 space-y-3'}>
              <li>
                <strong className={'text-white'}>{'Jornal:'}</strong>
                {
                  ' Use o caderno (📖) para suas notas privadas ou para compartilhar descobertas com o grupo.'
                }
              </li>
              <li>
                <strong className={'text-white'}>{'Som e Clima:'}</strong>
                {
                  ' Fique atento! O som ambiente e os efeitos visuais (chuva, neve) mudam conforme a narrativa do Mestre.'
                }
              </li>
              <li>
                <strong className={'text-white'}>{'Cartas:'}</strong>
                {
                  ' Notas compartilhadas aparecem como envelopes na sua tela. Clique para ler!'
                }
              </li>
            </ul>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={
        'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-md animate-fade-in'
      }
    >
      <div
        className={
          'bg-slate-900/80 backdrop-blur-md border border-amber-500/30 rounded-3xl w-full max-w-4xl shadow-[0_0_50px_rgba(245,158,11,0.15)] flex flex-col overflow-hidden max-h-[90vh] animate-slide-up'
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
            <span className={'text-amber-500'}>{'🛡️'}</span>
            {'Guia de Aventureiro'}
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
                className={`flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl transition-all font-bold uppercase tracking-widest text-xs whitespace-nowrap ${activeTab === tab.id ? 'bg-amber-600 text-white shadow-lg' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white'}`}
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
              'px-8 py-3 bg-amber-600 text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-amber-500 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)]'
            }
          >
            {'Entendi, vamos à aventura!'}
          </button>
        </div>
      </div>
    </div>
  );
}
