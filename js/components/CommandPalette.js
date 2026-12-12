import React from 'react';
// js/components/CommandPalette.js
import { ALL_SYSTEM_SPELLS, SPELL_SCHOOLS } from '../data/allSpells.js';

const { useState, useEffect, useRef } = React;

const DND_CONDITIONS = [
  {
    name: 'Caído (Prone)',
    desc: 'Movimento custa o dobro para levantar. Desvantagem em ataques do caído. Ataques contra o caído têm vantagem a até 1.5m.',
  },
  {
    name: 'Cego (Blinded)',
    desc: 'Falha automática em testes de visão. Ataques contra o alvo têm vantagem; ataques do alvo têm desvantagem.',
  },
  {
    name: 'Envenenado (Poisoned)',
    desc: 'Desvantagem em jogadas de ataque e testes de atributo.',
  },
  {
    name: 'Paralisado (Paralyzed)',
    desc: 'Incapacitado, não pode se mover nem falar. Falha automática em testes de FOR e DES. Golpes a 1.5m são críticos.',
  },
  {
    name: 'Amedrontado (Frightened)',
    desc: 'Desvantagem em testes e ataques enquanto a fonte do medo estiver na linha de visão. Não pode se aproximar.',
  },
  {
    name: 'Invisível (Invisible)',
    desc: 'Impossível de ver sem sentidos especiais. Ataques contra o alvo têm desvantagem; ataques do alvo têm vantagem.',
  },
  {
    name: 'Contido (Restrained)',
    desc: 'Deslocamento se torna 0. Ataques do alvo têm desvantagem; ataques contra o alvo têm vantagem. Desvantagem em salvaguardas de DES.',
  },
  {
    name: 'Incapacitado (Incapacitated)',
    desc: 'Não pode realizar ações nem reações.',
  },
  {
    name: 'Atordoado (Stunned)',
    desc: 'Incapacitado, falha automática em FOR e DES, ataques contra o alvo têm vantagem.',
  },
  {
    name: 'Inconsciente (Unconscious)',
    desc: 'Incapacitado, cai no chão, falha automática em FOR e DES, ataques a 1.5m são críticos automáticos.',
  },
];

function CommandPaletteBase({
  isOpen,
  onClose,
  sessionState = {},
  updateSessionState,
  characterSheetData = null,
  rollDice,
  isMaster = false,
  navigation = {},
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
    const rollMatch =
      q.match(/^(\/r|\/rolar)\s*(.+)/i) || q.match(/^(\d+d\d+.*)/i);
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
        },
      });
    }

    // 1.1 Comandos de Barra Rápidos (/descanso, /clima, /mapa, /magias)
    if (q.startsWith('/descanso') || q === '/d') {
      items.push({
        id: 'cmd-short-rest',
        category: '⚡ Comandos Rápidos',
        title: '/descanso curto (+4h)',
        subtitle: 'Dispara descanso curto para o grupo recuperar fôlego',
        icon: '☕',
        badge: 'Comando',
        action: () => {
          if (isMaster) {
            let currentDay = sessionState?.day || 1;
            let time =
              (sessionState?.timeMinutes !== undefined
                ? sessionState.timeMinutes
                : 480) + 240;
            if (time >= 1440) {
              time -= 1440;
              currentDay++;
            }
            updateSessionState?.({
              day: currentDay,
              timeMinutes: time,
              triggerRest: { type: 'short', timestamp: Date.now() },
            });
          } else {
            navigation.handleDescansoCurto?.() ||
              alert('Descanso Curto acionado! Role seus Dados de Vida.');
          }
          onClose();
        },
      });
      items.push({
        id: 'cmd-long-rest',
        category: '⚡ Comandos Rápidos',
        title: '/descanso longo (+8h)',
        subtitle: 'Restaura todos os PVs, slots de magia e zera penalidades',
        icon: '🏕️',
        badge: 'Comando',
        action: () => {
          if (isMaster) {
            let currentDay = sessionState?.day || 1;
            let time =
              (sessionState?.timeMinutes !== undefined
                ? sessionState.timeMinutes
                : 480) + 480;
            if (time >= 1440) {
              time -= 1440;
              currentDay++;
            }
            updateSessionState?.({
              day: currentDay,
              timeMinutes: time,
              triggerRest: { type: 'long', timestamp: Date.now() },
            });
          }
          navigation.handleDescansoLongo?.();
          onClose();
        },
      });
    }

    if (q.startsWith('/mapa') || q === '/battlemap') {
      items.push({
        id: 'cmd-open-map',
        category: '⚡ Comandos Rápidos',
        title: '/mapa • Abrir Battlemap',
        subtitle: 'Abre a visualização do mapa tático e combate',
        icon: '🗺️',
        badge: 'Comando',
        action: () => {
          navigation.openBattlemap?.();
          onClose();
        },
      });
    }

    if (
      q.startsWith('/magias') ||
      q.startsWith('/grimorio') ||
      q === '/spells'
    ) {
      items.push({
        id: 'cmd-open-spells',
        category: '⚡ Comandos Rápidos',
        title: '/magias • Abrir Grimório do Sistema',
        subtitle: 'Abre a biblioteca completa com todas as magias D&D 5e',
        icon: '📖',
        badge: 'Comando',
        action: () => {
          navigation.openSpells?.();
          onClose();
        },
      });
    }

    if (q.startsWith('/master') || q.startsWith('/chave')) {
      items.push({
        id: 'cmd-claim-master',
        category: '⚡ Comandos Rápidos',
        title: '/master • Inserir Chave Mestra',
        subtitle: 'Ativa privilégios de Master Global nesta máquina',
        icon: '🗝️',
        badge: 'Mestre',
        action: () => {
          navigation.claimMaster?.();
          onClose();
        },
      });
    }

    if (q.startsWith('/clima') && isMaster) {
      const climas = [
        { id: 'chuva', env: 'rain', label: 'Chuva', icon: '🌧️' },
        { id: 'tempestade', env: 'storm', label: 'Tempestade', icon: '⚡' },
        { id: 'sol', env: 'none', label: 'Céu Limpo', icon: '☀️' },
        { id: 'neve', env: 'snow', label: 'Neve', icon: '❄️' },
        { id: 'noite', env: 'night', label: 'Noite', icon: '🌙' },
      ];
      climas.forEach((c) => {
        items.push({
          id: `cmd-weather-${c.id}`,
          category: '⚡ Comandos Rápidos',
          title: `/clima ${c.id}`,
          subtitle: `Mudar ambiente da sessão para ${c.label}`,
          icon: c.icon,
          badge: 'Clima',
          action: () => {
            updateSessionState?.({ environment: c.env });
            onClose();
          },
        });
      });
    }

    // 2. Ações de Navegação Principais
    const navActions = [
      {
        id: 'nav-spells-modal',
        category: '🗺️ Navegação & Telas',
        title: 'Grimório do Sistema (Todas as Magias)',
        subtitle:
          'Consulte todos os truques e círculos de magia do sistema D&D 5e',
        icon: '📖',
        action: () => {
          navigation.openSpells?.();
          onClose();
        },
      },
      {
        id: 'nav-battlemap',
        category: '🗺️ Navegação & Telas',
        title: 'Abrir Mapa de Batalha (VTT)',
        subtitle: 'Acesse o grid tático com tokens e névoa de guerra',
        icon: '🗺️',
        action: () => {
          navigation.openBattlemap?.();
          onClose();
        },
      },
      {
        id: 'nav-worldmap',
        category: '🗺️ Navegação & Telas',
        title: 'Abrir Atlas Global (Mapa do Mundo)',
        subtitle: 'Explore o mapa do continente com pontos de interesse',
        icon: '🌍',
        action: () => {
          navigation.openWorldMap?.();
          onClose();
        },
      },
      {
        id: 'nav-library',
        category: '🗺️ Navegação & Telas',
        title: 'Abrir Biblioteca & Bestiário',
        subtitle: 'Consulte monstros, animais, livros e lore da campanha',
        icon: '📚',
        action: () => {
          navigation.openLibrary?.();
          onClose();
        },
      },
      {
        id: 'nav-crafting',
        category: '🗺️ Navegação & Telas',
        title: 'Abrir Alquimia & Forja de Itens',
        subtitle: 'Caldeirão místico e bigorna para criação de poções e itens',
        icon: '🧪',
        action: () => {
          navigation.openCrafting?.();
          onClose();
        },
      },
      {
        id: 'nav-shop',
        category: '🗺️ Navegação & Telas',
        title: 'Abrir Mercado & Loja do Mestre',
        subtitle: 'Vitrine de equipamentos, armas, armaduras e itens mágicos',
        icon: '💰',
        action: () => {
          navigation.openShop?.();
          onClose();
        },
      },
      {
        id: 'nav-dice-skins',
        category: '🎨 Customização & Ferramentas',
        title: 'Personalizar Dados 3D (Skins & Cores)',
        subtitle: 'Mude a textura (Metal, Cristal, Magma) e efeitos de brilho',
        icon: '🎲',
        action: () => {
          navigation.openDiceSettings?.();
          onClose();
        },
      },
      {
        id: 'nav-mentor',
        category: '🧠 Sabedoria & IA',
        title: 'O Mentor (Conselheiro de Regras IA)',
        subtitle:
          'Tire dúvidas sobre regras de D&D 5e e criação com o assistente',
        icon: '🧠',
        action: () => {
          navigation.openMentor?.();
          onClose();
        },
      },
      {
        id: 'nav-audio',
        category: '🔊 Sons & Atmosfera',
        title: 'Configurações de Áudio & Volume',
        subtitle: 'Ajuste volumes, silencie ações ou filtre soundpads',
        icon: '🔊',
        action: () => {
          navigation.openAudioSettings?.();
          onClose();
        },
      },
      {
        id: 'nav-bargains',
        category: '👺 Mecânicas & Regras',
        title: 'Barganhas Demoníacas (Pacto Sombrio)',
        subtitle: 'Troque riscos imediatos por poderes e vantagens táticas',
        icon: '👺',
        action: () => {
          navigation.openBargains?.();
          onClose();
        },
      },
    ];

    // Ações de Jogador (se tiver ficha)
    if (characterSheetData) {
      navActions.push({
        id: 'act-long-rest',
        category: '⛺ Ações do Personagem',
        title: 'Realizar Descanso Longo',
        subtitle: 'Restaura todos os PVs, slots de magia e zera penalidades',
        icon: '⛺',
        action: () => {
          navigation.handleDescansoLongo?.();
          onClose();
        },
      });

      navActions.push({
        id: 'act-set-pin',
        category: '🔒 Segurança',
        title: 'Definir / Alterar PIN da Ficha',
        subtitle: 'Proteja o acesso da sua ficha com um código de 4 dígitos',
        icon: '🔒',
        action: () => {
          navigation.openPinModal?.();
          onClose();
        },
      });
    }

    // Ações exclusivas do Mestre (Climas e Sessão)
    if (isMaster) {
      const weatherTypes = [
        {
          id: 'clear',
          label: 'Céu Limpo (Limpar Clima)',
          env: 'none',
          icon: '☀️',
        },
        { id: 'rain', label: 'Ativar Chuva', env: 'rain', icon: '🌧️' },
        {
          id: 'storm',
          label: 'Ativar Tempestade com Raios',
          env: 'storm',
          icon: '⚡',
        },
        { id: 'snow', label: 'Ativar Neve', env: 'snow', icon: '❄️' },
        { id: 'fog', label: 'Ativar Névoa Densa', env: 'fog', icon: '🌫️' },
        { id: 'fire', label: 'Ativar Brasas de Fogo', env: 'fire', icon: '🔥' },
        {
          id: 'night',
          label: 'Alternar Noite / Lua',
          env: 'night',
          icon: '🌙',
        },
        {
          id: 'blood-moon',
          label: 'Ativar Lua de Sangue',
          env: 'blood-moon',
          icon: '🩸',
        },
      ];

      weatherTypes.forEach((w) => {
        navActions.push({
          id: `weather-${w.id}`,
          category: '⛈️ Clima da Sessão (Mestre)',
          title: w.label,
          subtitle: `Altera os efeitos visuais e sonoros para todos na sala`,
          icon: w.icon,
          action: () => {
            updateSessionState?.({ environment: w.env });
            onClose();
          },
        });
      });
    }

    // Filtra ações pelo termo
    navActions.forEach((act) => {
      if (
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.subtitle.toLowerCase().includes(q) ||
        act.category.toLowerCase().includes(q)
      ) {
        items.push(act);
      }
    });

    // 3. Busca no Bestiário da Campanha (sessionState.library.bestiary)
    const bestiary = sessionState.library?.bestiary || [];
    bestiary.forEach((monster) => {
      if (
        !q ||
        monster.name?.toLowerCase().includes(q) ||
        monster.type?.toLowerCase().includes(q) ||
        monster.cr?.toLowerCase().includes(q)
      ) {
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
          },
        });
      }
    });

    // 4. Busca no Glossário Animal (sessionState.library.animals)
    const animals = sessionState.library?.animals || [];
    animals.forEach((animal) => {
      if (
        !q ||
        animal.name?.toLowerCase().includes(q) ||
        animal.desc?.toLowerCase().includes(q)
      ) {
        items.push({
          id: `animal-${animal.id || animal.name}`,
          category: '🐾 Glossário Animal',
          title: animal.name,
          subtitle: animal.habitat
            ? `Habitat: ${animal.habitat}`
            : animal.desc
              ? animal.desc.slice(0, 60) + '...'
              : 'Registro da fauna',
          icon: '🐾',
          action: () => {
            navigation.openLibrary?.();
            onClose();
          },
        });
      }
    });

    // 5. Busca nas Magias do Personagem (se houver ficha)
    if (characterSheetData?.magias) {
      Object.keys(characterSheetData.magias).forEach((nivel) => {
        if (nivel === 'temMagia') return;
        const lista = characterSheetData.magias[nivel];
        if (Array.isArray(lista)) {
          lista.forEach((sp) => {
            if (
              sp &&
              sp.nome &&
              (!q ||
                sp.nome.toLowerCase().includes(q) ||
                sp.descricao?.toLowerCase().includes(q) ||
                sp.escola?.toLowerCase().includes(q))
            ) {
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
                    rollDice(
                      20,
                      false,
                      0,
                      'normal',
                      1,
                      `Conjuração: ${sp.nome}`
                    );
                  } else {
                    alert(
                      `Magia: ${sp.nome}\nTempo: ${sp.tempo || '1 Ação'}\nAlcance: ${sp.alcance || 'Toque'}\n\n${sp.descricao || 'Sem descrição.'}`
                    );
                  }
                  onClose();
                },
              });
            }
          });
        }
      });
    }

    // 6. Busca nas Magias Oficiais do Sistema (ALL_SYSTEM_SPELLS)
    if (q.length >= 2) {
      let spellCount = 0;
      for (const sp of ALL_SYSTEM_SPELLS) {
        if (spellCount >= 12) break; // Limite para manter a lista ágil
        const matchName = sp.name.toLowerCase().includes(q);
        const matchSchool = sp.school?.toLowerCase().includes(q);
        if (matchName || matchSchool) {
          spellCount++;
          const schoolInfo = SPELL_SCHOOLS[sp.school] || {
            name: sp.school,
            icon: '✨',
          };
          items.push({
            id: `sys-spell-${sp.id || sp.name}`,
            category: '📖 Magias do Sistema (D&D 5e)',
            title: sp.name,
            subtitle: `${sp.level === 0 ? 'Truque' : `${sp.level}º Círculo`} • ${schoolInfo.name} • ${sp.castTime} • ${sp.range}`,
            icon: schoolInfo.icon || '✨',
            badge: sp.level === 0 ? 'Truque' : `Nv. ${sp.level}`,
            action: () => {
              navigation.openSpells?.();
              onClose();
            },
          });
        }
      }
    }

    // 7. Busca em Regras Rápidas e Condições D&D 5e
    if (q.length >= 2) {
      DND_CONDITIONS.forEach((cond) => {
        if (
          cond.name.toLowerCase().includes(q) ||
          cond.desc.toLowerCase().includes(q)
        ) {
          items.push({
            id: `rule-cond-${cond.name}`,
            category: '📜 Regras Rápidas (Condições)',
            title: cond.name,
            subtitle: cond.desc,
            icon: '⚠️',
            badge: 'Regra',
            action: () => {
              alert(`[Condição D&D 5e]\n${cond.name}\n\n${cond.desc}`);
              onClose();
            },
          });
        }
      });
    }

    return items;
  };

  // Executa expressão livre de dados como "1d20+5", "2d6", "4d6"
  const executeDiceExpression = (expr) => { const __t=[...String(expr).matchAll(/(\d*)d(\d+)/gi)]; const __total=__t.reduce((a,m)=>a+(parseInt(m[1]||'1',10)||1),0); const __sides=Math.max(0,...__t.map(m=>parseInt(m[2],10)||0)); if(__total>100||__sides>1000){alert('Limite de 100 dados por rolagem (e no maximo 1000 lados).');return;}
    if (!rollDice) return;
    const cleaned = expr.trim().toLowerCase();
    const match = cleaned.match(/^(\d*)d(\d+)([+-]\d+)?/i);
    if (match) {
      const count = parseInt(match[1]) || 1; if (count > 100) { alert('Limite de 100 dados por rolagem.'); return; }
      const sides = parseInt(match[2]) || 20;
      const mod = match[3] ? parseInt(match[3]) : 0;
      rollDice(
        sides,
        false,
        mod,
        'normal',
        count,
        `Rolagem Expressa (${cleaned})`
      );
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
      setSelectedIndex(
        (prev) => (prev + 1) % Math.max(1, filteredItems.length)
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(
        (prev) =>
          (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length)
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={
        'fixed inset-0 z-[5000] flex items-start justify-center pt-16 md:pt-24 px-4 bg-slate-950/80 backdrop-blur-md animate-fade-in'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {[
        <div
          key={'palette-card'}
          className={
            'w-full max-w-2xl bg-slate-900/95 border border-amber-500/30 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[75vh] animate-slide-up'
          }
        >
          {[
            <div
              key={'search-bar'}
              className={
                'p-4 md:p-5 border-b border-slate-800/90 flex items-center gap-3 bg-slate-950/50'
              }
            >
              {[
                <span className={'text-amber-500 text-xl'}>{'🔍'}</span>,
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleKeyDownInput}
                  placeholder={
                    "O que você procura? (ex: 'mapa', 'fogo', 'dragão', '/r 1d20+5')..."
                  }
                  className={
                    'flex-1 bg-transparent text-white placeholder-slate-500 text-sm md:text-base font-semibold outline-none border-none'
                  }
                />,
                query && (
                  <button
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    className={
                      'text-slate-500 hover:text-white text-xs px-2 py-1 rounded bg-slate-800'
                    }
                  >
                    {'Limpar'}
                  </button>
                ),
                <div
                  className={
                    'hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800/80 border border-slate-700/60 text-[10px] font-black text-slate-400 uppercase tracking-wider'
                  }
                >
                  {[
                    <kbd
                      className={
                        'bg-slate-900 px-1 py-0.5 rounded border border-slate-700'
                      }
                    >
                      {'ESC'}
                    </kbd>,
                    <span>{'fechar'}</span>,
                  ]}
                </div>,
              ]}
            </div>,

            <div
              key={'items-list'}
              ref={listRef}
              className={
                'overflow-y-auto flex-1 p-2 md:p-3 space-y-1 custom-scrollbar'
              }
            >
              {[
                filteredItems.length === 0 ? (
                  <div className={'py-12 text-center text-slate-500 space-y-2'}>
                    {[
                      <span className={'text-3xl block mb-2'}>{'🧙‍♂️'}</span>,
                      <p className={'text-sm font-bold text-slate-400'}>
                        {'Nenhum resultado encontrado.'}
                      </p>,
                      <p className={'text-xs text-slate-600'}>
                        {
                          "Tente buscar por termos como 'mapa', 'loja', 'descanso' ou role dados com '/r 1d20+3'"
                        }
                      </p>,
                    ]}
                  </div>
                ) : (
                  filteredItems.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <div
                        key={item.id || `item-${idx}`}
                        onClick={() => item.action()}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`group p-3 md:p-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-150 ${
                          isSelected
                            ? 'bg-gradient-to-r from-amber-500/20 via-slate-800/90 to-amber-500/10 border border-amber-500/40 text-white shadow-md'
                            : 'hover:bg-slate-800/50 text-slate-300 border border-transparent'
                        }`}
                      >
                        {[
                          <div
                            className={
                              'flex items-center gap-3.5 flex-1 min-w-0'
                            }
                          >
                            {[
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 transition-transform ${isSelected ? 'scale-110 bg-amber-500/20' : 'bg-slate-800'}`}
                              >
                                {item.icon || '✨'}
                              </div>,
                              <div className={'flex-1 min-w-0 truncate'}>
                                {[
                                  <div className={'flex items-center gap-2'}>
                                    {[
                                      <span
                                        className={`text-xs md:text-sm font-bold truncate ${isSelected ? 'text-amber-400' : 'text-white'}`}
                                      >
                                        {item.title}
                                      </span>,
                                      item.badge && (
                                        <span
                                          className={
                                            'text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300'
                                          }
                                        >
                                          {item.badge}
                                        </span>
                                      ),
                                    ]}
                                  </div>,
                                  <p
                                    className={
                                      'text-[11px] text-slate-400 truncate mt-0.5'
                                    }
                                  >
                                    {item.subtitle}
                                  </p>,
                                ]}
                              </div>,
                            ]}
                          </div>,
                          <div
                            className={
                              'flex items-center gap-2 pl-3 flex-shrink-0'
                            }
                          >
                            {[
                              <span
                                className={
                                  'text-[9px] uppercase font-bold text-slate-500 hidden sm:inline'
                                }
                              >
                                {item.category
                                  ?.replace(/[^\w\s\u00C0-\u00FF]/gi, '')
                                  .trim()}
                              </span>,
                              isSelected && (
                                <span
                                  className={'text-amber-400 text-xs font-bold'}
                                >
                                  {'↵'}
                                </span>
                              ),
                            ]}
                          </div>,
                        ]}
                      </div>
                    );
                  })
                ),
              ]}
            </div>,

            <div
              key={'palette-footer'}
              className={
                'p-3 px-5 border-t border-slate-800 bg-slate-950/70 flex justify-between items-center text-[10px] text-slate-500 font-bold'
              }
            >
              {[
                <div className={'flex items-center gap-3'}>
                  {[
                    <span>
                      {[
                        <kbd
                          className={
                            'bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 mr-1'
                          }
                        >
                          {'↑'}
                        </kbd>,
                        <kbd
                          className={
                            'bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 mr-1'
                          }
                        >
                          {'↓'}
                        </kbd>,
                        'navegar',
                      ]}
                    </span>,
                    <span>
                      {[
                        <kbd
                          className={
                            'bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 mr-1'
                          }
                        >
                          {'↵'}
                        </kbd>,
                        'executar',
                      ]}
                    </span>,
                  ]}
                </div>,
                <span
                  className={
                    'text-amber-500/80 font-black tracking-widest uppercase'
                  }
                >
                  {'⚔️ RPG COMMAND PALETTE'}
                </span>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const CommandPalette = React.memo(CommandPaletteBase);
