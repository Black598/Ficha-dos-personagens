import React from 'react';
import { parseImageUrl } from '../utils.js';

const { useState } = React;

function MonsterManagerBase({
  sessionState,
  updateSessionState,
  geminiApiKey,
  updateInitiative,
  turnState,
}) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showLibraryPicker, setShowLibraryPicker] = useState(false);
  const [librarySearch, setLibrarySearch] = useState('');

  const monsters = sessionState.monsters || [];

  const addMonster = () => {
    const monsterId = Date.now();
    const bestiaryId = Date.now() + 1;
    const newMonster = {
      id: monsterId,
      name: 'Novo Monstro',
      ca: 10,
      hpMax: 20,
      hpAtual: 20,
      details: '',
      bestiaryId: bestiaryId,
    };

    const libraryItem = {
      id: bestiaryId,
      name: newMonster.name,
      description: `🛡️ CA: ${newMonster.ca} | ❤️ PV MÁX: ${newMonster.hpMax}\n\n${newMonster.details}`,
      image: '',
    };

    const currentLibrary = sessionState.library || {
      characters: [],
      books: [],
      bestiary: [],
    };
    const currentBestiary = currentLibrary.bestiary || [];

    updateSessionState({
      monsters: [...monsters, newMonster],
      library: {
        ...currentLibrary,
        bestiary: [...currentBestiary, libraryItem],
      },
    });
  };

  const removeMonster = (id) => {
    const newMonsters = monsters.filter((m) => m.id !== id);
    updateSessionState({ monsters: newMonsters });
  };

  const updateMonster = (id, field, value) => {
    let currentLibrary = sessionState.library || {
      characters: [],
      books: [],
      bestiary: [],
    };
    let currentBestiary = [...(currentLibrary.bestiary || [])];

    const newMonsters = monsters.map((m) => {
      if (m.id === id) {
        const updated = { ...m, [field]: value };
        if (field === 'hpMax') updated.hpAtual = value; // Sincroniza se mudar o max

        // Sync to bestiary
        const matchingIndex = currentBestiary.findIndex(
          (b) =>
            (updated.bestiaryId && b.id === updated.bestiaryId) ||
            b.name === m.name
        );

        if (matchingIndex !== -1) {
          const bItem = currentBestiary[matchingIndex];
          const newBItem = { ...bItem };

          if (field === 'name') newBItem.name = value;
          if (field === 'imageUrl') newBItem.image = value;
          if (['ca', 'hpMax', 'details'].includes(field)) {
            newBItem.description = `🛡️ CA: ${updated.ca || 10} | ❤️ PV MÁX: ${updated.hpMax || 20}\n\n${updated.details || ''}`;
          }
          currentBestiary[matchingIndex] = newBItem;
        }

        return updated;
      }
      return m;
    });

    updateSessionState({
      monsters: newMonsters,
      library: {
        ...currentLibrary,
        bestiary: currentBestiary,
      },
    });
  };

  const importFromLibrary = (bestiaryItem) => {
    const monsterId = Date.now();
    const bestiaryId = bestiaryItem.id || Date.now() + 1;
    const hpVal = parseInt(bestiaryItem.hp) || 20;
    const caVal = parseInt(bestiaryItem.ca) || 10;

    let details = bestiaryItem.description || '';
    if (details.includes('🛡️ CA:')) {
      const lines = details.split('\n\n');
      if (lines.length > 1) {
        details = lines.slice(1).join('\n\n');
      }
    }

    const newMonster = {
      id: monsterId,
      name: bestiaryItem.name || 'Criatura',
      ca: caVal,
      hpMax: hpVal,
      hpAtual: hpVal,
      details: details,
      imageUrl: bestiaryItem.image || '',
      bestiaryId: bestiaryId,
    };

    updateSessionState({
      monsters: [...monsters, newMonster],
    });
    setShowLibraryPicker(false);
    setLibrarySearch('');
  };

  return (
    <div key={'monster-manager-root'} className={'space-y-6'}>
      {[
        <div key={'header'} className={'flex items-center justify-between'}>
          {[
            <h2
              key={'title'}
              className={
                'text-sm font-black uppercase tracking-[0.3em] text-red-500 flex items-center gap-2'
              }
            >
              {'⚔️ Ameaças e NPCs'}
            </h2>,
            <div key={'header-btns'} className={'flex gap-2'}>
              {[
                <button
                  key={'ai-btn'}
                  onClick={async () => {
                    if (!geminiApiKey) {
                      alert(
                        'Você precisa configurar a Chave da API do Gemini (nas Configurações ou no Cofre) para usar a IA.'
                      );
                      return;
                    }
                    const promptText = prompt(
                      'Descreva o monstro que deseja gerar (Ex: Goblin Xamã de Gelo, nível 3):'
                    );
                    if (!promptText) return;

                    setIsGenerating(true);
                    try {
                      let data = null;
                      let retries = 3;
                      let delay = 2000;

                      while (retries > 0) {
                        const response = await fetch(
                          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
                          {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              contents: [
                                {
                                  parts: [
                                    {
                                      text: `Você é um gerador de monstros de RPG de mesa. 
                                                Com base na descrição do usuário: "${promptText}"
                                                Crie um monstro unique, criativo e balanceado. 
                                                Você DEVE retornar APENAS um objeto JSON com as seguintes chaves:
                                                "name" (string, nome do monstro),
                                                "ca" (number, classe de armadura),
                                                "hpMax" (number, pontos de vida máximos),
                                                "details" (string, descreva habilidades, mecânicas, ataques e histórico. Use "\\n" literal para quebras de linha).`,
                                    },
                                  ],
                                },
                              ],
                              generationConfig: {
                                responseMimeType: 'application/json',
                              },
                            }),
                          }
                        );

                        if (!response.ok) {
                          const errData = await response.json();
                          const errorMsg =
                            errData.error?.message || 'Erro na API do Gemini.';
                          if (
                            response.status === 503 ||
                            response.status === 429
                          ) {
                            retries--;
                            if (retries === 0)
                              throw new Error(
                                errorMsg +
                                  ' (A API continua ocupada após várias tentativas)'
                              );
                            console.warn(
                              `API ocupada (503/429). Tentando novamente em ${delay}ms... Tentativas restantes: ${retries}`
                            );
                            await new Promise((resolve) =>
                              setTimeout(resolve, delay)
                            );
                            delay *= 2; // Exponential backoff: 2s, 4s, 8s
                            continue;
                          }
                          throw new Error(errorMsg);
                        }

                        data = await response.json();
                        break;
                      }
                      let jsonStr =
                        data.candidates[0].content.parts[0].text.trim();
                      const monsterData = JSON.parse(jsonStr);

                      // A Pollinations AI costuma cair, então usando Robohash (set2 = Monstros) para sempre ter um avatar único.
                      const promptUrl = `https://robohash.org/${encodeURIComponent(monsterData.name)}?set=set2&bgset=bg1&size=256x256`;
                      const bestiaryId = Date.now() + 1;

                      const newMonster = {
                        id: Date.now(),
                        name: monsterData.name || 'Monstro IA',
                        ca: parseInt(monsterData.ca) || 10,
                        hpMax: parseInt(monsterData.hpMax) || 20,
                        hpAtual: parseInt(monsterData.hpMax) || 20,
                        details: monsterData.details || '',
                        imageUrl: promptUrl,
                        bestiaryId: bestiaryId,
                      };
                      const newMonsters = [...monsters, newMonster];

                      const libraryItem = {
                        id: bestiaryId,
                        name: newMonster.name,
                        description: `🛡️ CA: ${newMonster.ca} | ❤️ PV MÁX: ${newMonster.hpMax}\n\n${newMonster.details}`,
                        image: promptUrl,
                      };

                      const currentLibrary = sessionState.library || {
                        characters: [],
                        books: [],
                        bestiary: [],
                      };
                      const currentBestiary = currentLibrary.bestiary || [];

                      updateSessionState({
                        monsters: newMonsters,
                        library: {
                          ...currentLibrary,
                          bestiary: [...currentBestiary, libraryItem],
                        },
                      });
                    } catch (e) {
                      console.error('Erro no Gerador de Monstro:', e);
                      alert(
                        'Falha ao gerar monstro. Detalhe do Erro: ' + e.message
                      );
                    } finally {
                      setIsGenerating(false);
                    }
                  }}
                  disabled={isGenerating}
                  className={`bg-amber-900/40 hover:bg-amber-600 text-amber-400 hover:text-white px-4 py-2 rounded-xl border border-amber-500/30 text-[10px] font-black uppercase tracking-widest transition-all ${isGenerating ? 'opacity-50 cursor-not-allowed animate-pulse' : ''}`}
                >
                  {isGenerating ? 'Gerando...' : '✨ IA'}
                </button>,
                <button
                  key={'library-btn'}
                  onClick={() => setShowLibraryPicker(true)}
                  className={
                    'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-xl border border-slate-700/50 text-[10px] font-black uppercase tracking-widest transition-all'
                  }
                >
                  {'📚 Biblioteca'}
                </button>,
                <button
                  key={'roll-monsters-ini-btn'}
                  onClick={() => {
                    if (!monsters.length)
                      return alert('Nenhuma ameaça cadastrada.');
                    const currentOrder = [
                      ...(turnState?.initiativeOrder || []),
                    ];
                    monsters.forEach((m) => {
                      const roll = Math.floor(Math.random() * 20) + 1;
                      const idx = currentOrder.findIndex(
                        (item) => item.name === m.name
                      );
                      if (idx >= 0) currentOrder[idx].value = roll;
                      else
                        currentOrder.push({
                          id: `mob-${m.id || Date.now()}-${Math.random()}`,
                          name: m.name,
                          value: roll,
                        });
                    });
                    currentOrder.sort((a, b) => b.value - a.value);
                    if (updateInitiative) updateInitiative(currentOrder);
                  }}
                  className={
                    'bg-amber-950/40 hover:bg-amber-600 text-amber-400 hover:text-white px-4 py-2 rounded-xl border border-amber-500/30 text-[10px] font-black uppercase tracking-widest transition-all'
                  }
                >
                  {'🎲 Inic. Todos'}
                </button>,
                <button
                  key={'add-btn'}
                  onClick={addMonster}
                  className={
                    'bg-red-900/40 hover:bg-red-600 text-red-400 hover:text-white px-4 py-2 rounded-xl border border-red-500/30 text-[10px] font-black uppercase tracking-widest transition-all'
                  }
                >
                  {'+ Adicionar'}
                </button>,
              ]}
            </div>,
          ]}
        </div>,

        <div
          key={'monsters-grid'}
          className={'grid grid-cols-1 md:grid-cols-2 gap-4'}
        >
          {monsters.map((m) => (
            <div
              key={m.id}
              className={
                'bg-slate-900 border border-slate-800 p-5 rounded-[2rem] shadow-xl relative group hover:border-red-500/30 transition-all'
              }
            >
              {[
                <button
                  key={'remove-btn'}
                  onClick={() => removeMonster(m.id)}
                  className={
                    'absolute top-4 right-4 text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all'
                  }
                >
                  {'×'}
                </button>,

                <div
                  key={'main-info'}
                  className={'flex items-center gap-4 mb-4'}
                >
                  {[
                    <div
                      key={'icon-box'}
                      className={
                        'w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-red-500/20 overflow-hidden shrink-0 shadow-inner cursor-pointer hover:border-amber-400 group/img relative transition-all'
                      }
                      title={
                        'Clique para colar a URL de uma imagem épica ou ID do Google Drive'
                      }
                      onClick={() => {
                        const url = prompt(
                          'Cole o link da imagem (Google, Pinterest) ou ID do Google Drive:',
                          m.imageUrl || ''
                        );
                        if (url !== null && url.trim() !== '') {
                          const finalUrl = parseImageUrl(url);
                          updateMonster(m.id, 'imageUrl', finalUrl);
                        } else if (url !== null && url.trim() === '') {
                          updateMonster(m.id, 'imageUrl', '');
                        }
                      }}
                    >
                      {[
                        m.imageUrl ? (
                          <img loading="lazy" decoding="async"
                            key={'monster-avatar'}
                            src={parseImageUrl(m.imageUrl)}
                            className={
                              'w-full h-full object-cover group-hover/img:opacity-40 transition-all'
                            }
                            alt={'Monster'}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'block';
                            }}
                          />
                        ) : null,
                        <span
                          key={'monster-icon'}
                          className={'text-lg absolute'}
                          style={{ display: m.imageUrl ? 'none' : 'block' }}
                        >
                          {'👹'}
                        </span>,
                        <div
                          key={'edit-overlay'}
                          className={
                            'absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 text-white font-black drop-shadow-md pointer-events-none'
                          }
                        >
                          {'✏️'}
                        </div>,
                      ]}
                    </div>,
                    <div key={'name-ca-box'} className={'flex-grow'}>
                      {[
                        <input
                          key={'name-input'}
                          className={
                            'bg-transparent text-white font-black uppercase text-sm outline-none w-full focus:text-red-400'
                          }
                          value={m.name}
                          onChange={(e) =>
                            updateMonster(m.id, 'name', e.target.value)
                          }
                        />,
                        <div
                          key={'ca-row'}
                          className={
                            'flex items-center gap-3 text-[10px] font-bold text-slate-500'
                          }
                        >
                          {[
                            <span key={'ca-label'}>{'CA'}</span>,
                            <input
                              key={'ca-input'}
                              type={'number'}
                              className={
                                'bg-slate-950 border border-slate-800 rounded px-1.5 w-10 text-center text-red-400'
                              }
                              value={m.ca}
                              onChange={(e) =>
                                updateMonster(
                                  m.id,
                                  'ca',
                                  parseInt(e.target.value)
                                )
                              }
                            />,
                            <button
                              key={'single-ini-btn'}
                              onClick={() => {
                                const roll = Math.floor(Math.random() * 20) + 1;
                                const currentOrder = [
                                  ...(turnState?.initiativeOrder || []),
                                ];
                                const idx = currentOrder.findIndex(
                                  (item) => item.name === m.name
                                );
                                if (idx >= 0) currentOrder[idx].value = roll;
                                else
                                  currentOrder.push({
                                    id: `mob-${m.id || Date.now()}`,
                                    name: m.name,
                                    value: roll,
                                  });
                                currentOrder.sort((a, b) => b.value - a.value);
                                if (updateInitiative)
                                  updateInitiative(currentOrder);
                                alert(`Iniciativa de ${m.name}: ${roll}!`);
                              }}
                              className={
                                'ml-auto px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-amber-500/30 text-[9px] font-black uppercase transition-all'
                              }
                              title={
                                'Rolar iniciativa individual deste monstro'
                              }
                            >
                              {'🎲 Inic'}
                            </button>,
                          ]}
                        </div>,
                      ]}
                    </div>,
                  ]}
                </div>,

                <div key={'hp-section'} className={'space-y-2 mb-4'}>
                  {[
                    <div
                      key={'hp-header'}
                      className={
                        'flex justify-between text-[10px] font-black uppercase'
                      }
                    >
                      {[
                        <span key={'hp-label'} className={'text-slate-500'}>
                          {'Vitalidade'}
                        </span>,
                        <div
                          key={'hp-values'}
                          className={'flex items-center gap-1'}
                        >
                          {[
                            <input
                              key={'hp-atual-input'}
                              type={'number'}
                              className={
                                'bg-transparent text-red-500 w-8 text-right outline-none'
                              }
                              value={m.hpAtual}
                              onChange={(e) =>
                                updateMonster(
                                  m.id,
                                  'hpAtual',
                                  parseInt(e.target.value)
                                )
                              }
                            />,
                            <span key={'sep'} className={'text-slate-700'}>
                              {'/'}
                            </span>,
                            <input
                              key={'hp-max-input'}
                              type={'number'}
                              className={
                                'bg-transparent text-slate-500 w-8 outline-none'
                              }
                              value={m.hpMax}
                              onChange={(e) =>
                                updateMonster(
                                  m.id,
                                  'hpMax',
                                  parseInt(e.target.value)
                                )
                              }
                            />,
                          ]}
                        </div>,
                      ]}
                    </div>,
                    <div
                      key={'hp-bar-container'}
                      className={
                        'h-2 bg-slate-800 rounded-full overflow-hidden flex gap-0.5 relative'
                      }
                    >
                      {[
                        <div
                          key={'hp-fill'}
                          className={
                            'h-full bg-red-600 transition-all duration-300'
                          }
                          style={{ width: `${(m.hpAtual / m.hpMax) * 100}%` }}
                        />,
                        <button
                          key={'hp-minus'}
                          onClick={() =>
                            updateMonster(
                              m.id,
                              'hpAtual',
                              Math.max(0, m.hpAtual - 1)
                            )
                          }
                          className={
                            'absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-slate-950/80 hover:bg-red-900 rounded flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-all text-white font-bold'
                          }
                        >
                          {'-'}
                        </button>,
                        <button
                          key={'hp-plus'}
                          onClick={() =>
                            updateMonster(
                              m.id,
                              'hpAtual',
                              Math.min(m.hpMax, m.hpAtual + 1)
                            )
                          }
                          className={
                            'absolute left-7 top-1/2 -translate-y-1/2 w-4 h-4 bg-slate-950/80 hover:bg-green-900 rounded flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-all text-white font-bold'
                          }
                        >
                          {'+'}
                        </button>,
                      ]}
                    </div>,
                  ]}
                </div>,

                <div
                  key={'details-section'}
                  className={'pt-4 border-t border-slate-800/50'}
                >
                  {[
                    <textarea
                      key={'details-textarea'}
                      className={
                        'w-full bg-slate-950/50 border border-slate-800/50 rounded-xl p-3 text-xs text-slate-400 outline-none focus:border-red-500/50 focus:text-slate-200 resize-y min-h-[80px] custom-scrollbar transition-colors leading-relaxed'
                      }
                      placeholder={
                        'Habilidades, ataques, mecânicas e descrição...'
                      }
                      value={m.details || ''}
                      onChange={(e) =>
                        updateMonster(m.id, 'details', e.target.value)
                      }
                    />,
                  ]}
                </div>,
              ]}
            </div>
          ))}
        </div>,

        showLibraryPicker ? (
          <div
            key={'library-modal-overlay'}
            className={
              'vtt-modal-overlay bg-slate-950/80 backdrop-blur-md p-4 animate-fade-in'
            }
          >
            {[
              <div
                key={'library-modal-content'}
                className={
                  'bg-slate-900 border border-slate-800 rounded-[2rem] w-full max-w-xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden'
                }
              >
                {[
                  <div
                    key={'modal-hdr'}
                    className={
                      'p-6 border-b border-slate-800/60 flex justify-between items-center'
                    }
                  >
                    {[
                      <div key={'modal-title-box'}>
                        {[
                          <h3
                            key={'modal-title'}
                            className={
                              'text-sm font-black uppercase tracking-widest text-slate-100'
                            }
                          >
                            {'📚 Importar da Biblioteca'}
                          </h3>,
                          <p
                            key={'modal-subtitle'}
                            className={'text-[10px] text-slate-500 font-bold'}
                          >
                            {
                              'Selecione uma criatura do seu bestiário para adicionar ao combate'
                            }
                          </p>,
                        ]}
                      </div>,
                      <button
                        key={'modal-close'}
                        onClick={() => {
                          setShowLibraryPicker(false);
                          setLibrarySearch('');
                        }}
                        className={
                          'w-8 h-8 rounded-full bg-slate-800/50 hover:bg-red-950/50 text-slate-400 hover:text-red-400 flex items-center justify-center font-bold text-sm transition-all'
                        }
                      >
                        {'×'}
                      </button>,
                    ]}
                  </div>,
                  <div
                    key={'modal-search-box'}
                    className={
                      'p-4 border-b border-slate-800/50 bg-slate-950/30'
                    }
                  >
                    {[
                      <input
                        key={'modal-search'}
                        type={'text'}
                        placeholder={'🔍 Buscar criatura no bestiário...'}
                        value={librarySearch}
                        onChange={(e) => setLibrarySearch(e.target.value)}
                        className={
                          'w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-300 outline-none focus:border-red-500/50 focus:text-slate-100 transition-colors'
                        }
                      />,
                    ]}
                  </div>,
                  <div
                    key={'modal-list'}
                    className={
                      'flex-grow overflow-y-auto p-6 space-y-3 custom-scrollbar'
                    }
                  >
                    {[
                      (() => {
                        const bestiary = sessionState.library?.bestiary || [];
                        const filtered = bestiary.filter(
                          (item) =>
                            (item.name || '')
                              .toLowerCase()
                              .includes(librarySearch.toLowerCase()) ||
                            (item.type || '')
                              .toLowerCase()
                              .includes(librarySearch.toLowerCase()) ||
                            (item.description || '')
                              .toLowerCase()
                              .includes(librarySearch.toLowerCase())
                        );

                        if (filtered.length === 0) {
                          return (
                            <div
                              key={'no-creatures'}
                              className={
                                'text-center py-10 text-slate-500 text-xs font-bold'
                              }
                            >
                              {bestiary.length === 0
                                ? 'Nenhuma criatura salva no seu Bestiário ainda.'
                                : 'Nenhuma criatura encontrada para essa busca.'}
                            </div>
                          );
                        }

                        return filtered.map((item) => (
                          <div
                            key={item.id || item.name}
                            onClick={() => importFromLibrary(item)}
                            className={
                              'flex items-center gap-4 p-3 bg-slate-950/40 hover:bg-slate-800/40 border border-slate-800/60 hover:border-red-500/30 rounded-2xl cursor-pointer transition-all group'
                            }
                          >
                            {[
                              <div
                                key={'item-avatar-box'}
                                className={
                                  'w-10 h-10 bg-slate-800 rounded-xl border border-slate-700/50 overflow-hidden flex items-center justify-center shrink-0 group-hover:border-red-500/20'
                                }
                              >
                                {[
                                  item.image ? (
                                    <img loading="lazy" decoding="async"
                                      key={'item-avatar'}
                                      src={item.image}
                                      className={'w-full h-full object-cover'}
                                    />
                                  ) : (
                                    <span
                                      key={'item-icon'}
                                      className={'text-base'}
                                    >
                                      {'👹'}
                                    </span>
                                  ),
                                ]}
                              </div>,
                              <div
                                key={'item-info'}
                                className={'flex-grow min-w-0'}
                              >
                                {[
                                  <h4
                                    key={'item-name'}
                                    className={
                                      'text-xs font-black uppercase text-slate-200 group-hover:text-red-400 transition-colors truncate'
                                    }
                                  >
                                    {item.name || 'Sem nome'}
                                  </h4>,
                                  <div
                                    key={'item-meta'}
                                    className={
                                      'flex flex-wrap items-center gap-x-2 text-[9px] font-bold text-slate-500 mt-0.5'
                                    }
                                  >
                                    {[
                                      item.type ? (
                                        <span
                                          key={'item-type'}
                                          className={'text-slate-400'}
                                        >
                                          {item.type}
                                        </span>
                                      ) : null,
                                      item.cr ? (
                                        <span
                                          key={'item-cr'}
                                          className={'text-amber-500/80'}
                                        >{`ND ${item.cr}`}</span>
                                      ) : null,
                                      <span
                                        key={'item-ca'}
                                        className={'text-slate-500'}
                                      >{`🛡️ CA: ${item.ca || 10}`}</span>,
                                      <span
                                        key={'item-hp'}
                                        className={'text-red-500/80'}
                                      >{`❤️ PV: ${item.hp || 20}`}</span>,
                                    ]}
                                  </div>,
                                ]}
                              </div>,
                              <div
                                key={'item-arrow'}
                                className={
                                  'text-slate-600 group-hover:text-red-400 transition-colors font-bold text-lg pr-1'
                                }
                              >
                                {'→'}
                              </div>,
                            ]}
                          </div>
                        ));
                      })(),
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ) : null,
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const MonsterManager = React.memo(MonsterManagerBase);
