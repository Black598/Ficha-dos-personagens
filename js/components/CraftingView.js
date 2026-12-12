import { makeUnlockedRecipe, mergeUnlockedRecipes, markRecipe } from "../progressao.js";
import firebase from '../firebaseModular.js';
import React from 'react';
import { AudioManager } from '../AudioManager.js';

const { useState, useEffect } = React;

const DEFAULT_RECIPES = [
  {
    mode: 'alchemy',
    inputs: ['Erva', 'Frasco de Água'],
    output: 'Poção de Cura',
    icon: '🧪',
    desc: 'Restaura 2d4 + 2 Pontos de Vida',
  },
  {
    mode: 'alchemy',
    inputs: ['Erva', 'Erva'],
    output: 'Tônico de Energia',
    icon: '🧪',
    desc: 'Remove um nível de exaustão',
  },
  {
    mode: 'alchemy',
    inputs: ['Cogumelo', 'Álcool'],
    output: 'Veneno Básico',
    icon: '🧴',
    desc: 'Aplica 1d4 de dano de veneno na arma por 1 minuto',
  },
  {
    mode: 'alchemy',
    inputs: ['Lágrima', 'Frasco de Água'],
    output: 'Antídoto Universal',
    icon: '🧪',
    desc: 'Cura envenenamento e paralisia',
  },
  {
    mode: 'forge',
    inputs: ['Espada', 'Minério'],
    output: 'Espada Amolada (+1)',
    icon: '⚔️',
    desc: '+1 nas jogadas de ataque e dano',
  },
  {
    mode: 'forge',
    inputs: ['Escudo', 'Minério'],
    output: 'Escudo Reforçado (+1)',
    icon: '🛡️',
    desc: 'Concede +1 adicional na Classe de Armadura',
  },
  {
    mode: 'forge',
    inputs: ['Armadura', 'Runa'],
    output: 'Armadura Rúnica',
    icon: '🛡️',
    desc: 'Resistência a dano mágico elemental',
  },
  {
    mode: 'forge',
    inputs: ['Flecha', 'Pólvora'],
    output: 'Flechas Explosivas (x5)',
    icon: '🏹',
    desc: 'Ataque em área com 2d6 de fogo',
  },
];

function CraftingViewBase({ initialMode,
  sheetData,
  onUpdateSheet,
  onBack,
  askGemini,
  isMaster,
  campaignId,
  sessionState,
  updateSessionState,
  allCharacters = [],
  saveCharacter,
}) {
  const [mode, setMode] = useState(initialMode === 'forge' ? 'forge' : 'alchemy'); // 'alchemy' or 'forge'
  const [slots, setSlots] = useState([null, null, null]);
  const [result, setResult] = useState(null);
  const [isCrafting, setIsCrafting] = useState(false);
  const [isAskingAI, setIsAskingAI] = useState(false);
  const [showRecipeManager, setShowRecipeManager] = useState(false);
  const [sendTarget, setSendTarget] = useState("");
  const [sendRecipeIdx, setSendRecipeIdx] = useState("");
  const [sendMsg, setSendMsg] = useState("");
  const [openedRecipeId, setOpenedRecipeId] = useState(null);

  // Lista de receitas ativas
  const [recipes, setRecipes] = useState(DEFAULT_RECIPES);
  const unlockedRecipes = Array.isArray(sheetData?.receitasDesbloqueadas) ? sheetData.receitasDesbloqueadas : [];
  const openUnlockedRecipe = (r) => { setOpenedRecipeId(openedRecipeId === r.id ? null : r.id); if (!r.aberta || !r.vista) onUpdateSheet({ receitasDesbloqueadas: markRecipe(unlockedRecipes, r.id, { aberta: true, vista: true }) }); };
  const sendRecipeToHero = async () => { if (!isMaster || !saveCharacter) return; const recipe = recipes[Number(sendRecipeIdx)]; if (!recipe) { setSendMsg("Escolha uma receita."); return; } const targets = sendTarget === "__all__" ? (allCharacters || []) : (allCharacters || []).filter((c) => (c.name || c.nome) === sendTarget); if (!targets.length) { setSendMsg("Escolha um herói."); return; } let sent = 0; for (const target of targets) { const nomeAlvo = target.name || target.nome; const entry = makeUnlockedRecipe(recipe, recipe.mode || mode); const merged = mergeUnlockedRecipes(target.sheetData?.receitasDesbloqueadas, entry); if (merged.length !== (target.sheetData?.receitasDesbloqueadas || []).length) { await saveCharacter(nomeAlvo, { ...target, sheetData: { ...(target.sheetData || {}), receitasDesbloqueadas: merged } }); sent++; } } setSendMsg(sent ? "Receita enviada para " + sent + " herói(s). Eles verão o aviso de conquista." : "Esse herói já tinha essa receita."); };

  // Formulário de nova receita (Mestre)
  const [newRecipeMode, setNewRecipeMode] = useState('alchemy');
  const [newRecipeInputs, setNewRecipeInputs] = useState('');
  const [newRecipeOutput, setNewRecipeOutput] = useState('');
  const [newRecipeIcon, setNewRecipeIcon] = useState('🧪');
  const [newRecipeDesc, setNewRecipeDesc] = useState('');

  // Sincroniza receitas do Firestore da campanha
  useEffect(() => {
    if (!campaignId) return;
    const db = firebase.firestore();
    const unsub = db
      .collection('artifacts')
      .doc(campaignId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('craftingRecipes')
      .onSnapshot((doc) => {
        if (
          doc.exists &&
          Array.isArray(doc.data()?.list) &&
          doc.data().list.length > 0
        ) {
          setRecipes(doc.data().list);
        } else if (sessionState?.craftingRecipes?.length > 0) {
          setRecipes(sessionState.craftingRecipes);
        } else {
          setRecipes(DEFAULT_RECIPES);
        }
      });
    return () => unsub();
  }, [campaignId, sessionState?.craftingRecipes]);

  // Tenta pegar de 'outros.Equipamento' (padrão da ficha) ou de 'inventario' (legado/fallback)
  const inventoryString =
    sheetData?.outros?.['Equipamento'] || sheetData?.inventario || '';
  const inventoryItems = inventoryString
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== '-');

  const cleanName = (name) =>
    name
      .replace(/\s*\[.*?\]\s*/g, ' ')
      .replace(/\s*\{E\}\s*/g, ' ')
      .replace(/\s*\(.*?\)\s*/g, ' ')
      .trim();
  const getIcon = (name) => {
    const match = name.match(/\[(.*?)\]/);
    return match ? match[1] : null;
  };

  const handleAddToSlot = (item, index) => {
    const newSlots = [...slots];
    const firstEmpty = newSlots.findIndex((s) => s === null);
    if (firstEmpty !== -1) {
      newSlots[firstEmpty] = { name: item, originalIndex: index };
      setSlots(newSlots);
      AudioManager.play('click');
    }
  };

  const handleRemoveFromSlot = (slotIdx) => {
    const newSlots = [...slots];
    newSlots[slotIdx] = null;
    setSlots(newSlots);
    setResult(null);
    AudioManager.play('click');
  };

  const checkRecipe = () => {
    const activeInputs = slots
      .filter((s) => s !== null)
      .map((s) => cleanName(s.name).toLowerCase());
    if (activeInputs.length < 2) return;

    const found = recipes.find((r) => {
      if (r.mode !== mode) return false;
      const rInputs = r.inputs.map((i) => i.toLowerCase().trim());
      // Verifica se todos os inputs da receita estão presentes nos slots
      return (
        rInputs.every((ri) => activeInputs.some((ai) => ai.includes(ri))) &&
        activeInputs.length === rInputs.length
      );
    });

    if (found) {
      setResult({
        name: found.output,
        icon: found.icon || (mode === 'alchemy' ? '🧪' : '⚔️'),
        desc: found.desc,
      });
      AudioManager.play('sparkle');
    } else {
      setResult({ name: 'Resíduo Inútil', icon: '🗑️', fail: true });
    }
  };

  const handleCraft = () => {
    if (!result || result.fail) return;

    setIsCrafting(true);
    AudioManager.play(mode === 'alchemy' ? 'magia' : 'armor');

    setTimeout(() => {
      // Remove itens usados
      const usedIndices = slots
        .filter((s) => s !== null)
        .map((s) => s.originalIndex);
      const newInventory = inventoryItems.filter(
        (_, idx) => !usedIndices.includes(idx)
      );

      // Adiciona resultado
      newInventory.push(`[${result.icon}] ${result.name}`);

      // Decide qual campo atualizar
      if (sheetData?.outros && sheetData.outros['Equipamento'] !== undefined) {
        const updatedOutros = {
          ...sheetData.outros,
          Equipamento: newInventory.join(', '),
        };
        onUpdateSheet({ outros: updatedOutros });
      } else {
        onUpdateSheet({ inventario: newInventory.join(', ') });
      }

      setSlots([null, null, null]);
      setResult(null);
      setIsCrafting(false);
      AudioManager.play('sparkle');
    }, 1500);
  };

  const handleAskAI = async () => {
    const activeItems = slots
      .filter((s) => s !== null)
      .map((s) => cleanName(s.name));
    if (activeItems.length === 0) {
      alert('Coloque algum item nos slots para perguntar ao guia!');
      return;
    }

    setIsAskingAI(true);
    try {
      const prompt = `Como um mestre de RPG experiente, o que eu poderia criar combinando estes itens: ${activeItems.join(', ')}? 
            Sugira um nome criativo, ícone (emoji) e o que o item faz em termos de regras de RPG.
            Seja breve e místico.`;
      const response = await askGemini(prompt);
      alert(`📜 O Guia diz:\n\n${response}`);
    } catch (e) {
      alert('Erro ao consultar o guia: ' + e.message);
    } finally {
      setIsAskingAI(false);
    }
  };

  // Salvar e Adicionar nova receita personalizada da campanha (Mestre)
  const handleAddCustomRecipe = async () => {
    if (!newRecipeInputs.trim() || !newRecipeOutput.trim()) {
      alert('Preencha os ingredientes e o item resultante!');
      return;
    }
    const inputsArray = newRecipeInputs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (inputsArray.length < 2) {
      alert('Informe ao menos 2 ingredientes separados por vírgula!');
      return;
    }

    const newRec = {
      id: 'rec-' + Date.now(),
      mode: newRecipeMode,
      inputs: inputsArray,
      output: newRecipeOutput.trim(),
      icon: newRecipeIcon.trim() || (newRecipeMode === 'alchemy' ? '🧪' : '⚔️'),
      desc: newRecipeDesc.trim() || 'Item artesanal criado na campanha',
      isCustom: true,
    };

    const updated = [...recipes, newRec];
    try {
      if (campaignId) {
        await firebase
          .firestore()
          .collection('artifacts')
          .doc(campaignId)
          .collection('public')
          .doc('data')
          .collection('global')
          .doc('craftingRecipes')
          .set({ list: updated });
      }
      if (updateSessionState) updateSessionState({ craftingRecipes: updated });
      setRecipes(updated);
      setNewRecipeInputs('');
      setNewRecipeOutput('');
      setNewRecipeDesc('');
      AudioManager.play('sparkle');
      alert('Nova receita salva para esta campanha com sucesso!');
    } catch (e) {
      alert('Erro ao salvar receita: ' + e.message);
    }
  };

  const handleDeleteRecipe = async (recipeIdx) => {
    if (!confirm('Deseja remover esta receita da campanha?')) return;
    const updated = recipes.filter((_, idx) => idx !== recipeIdx);
    try {
      if (campaignId) {
        await firebase
          .firestore()
          .collection('artifacts')
          .doc(campaignId)
          .collection('public')
          .doc('data')
          .collection('global')
          .doc('craftingRecipes')
          .set({ list: updated });
      }
      if (updateSessionState) updateSessionState({ craftingRecipes: updated });
      setRecipes(updated);
      alert('Receita removida!');
    } catch (e) {
      alert('Erro ao remover: ' + e.message);
    }
  };

  const handleRestoreDefaultRecipes = async () => {
    if (
      !confirm(
        'Deseja restaurar as receitas de alquimia e forja para os padrões da campanha?'
      )
    )
      return;
    try {
      if (campaignId) {
        await firebase
          .firestore()
          .collection('artifacts')
          .doc(campaignId)
          .collection('public')
          .doc('data')
          .collection('global')
          .doc('craftingRecipes')
          .set({ list: DEFAULT_RECIPES });
      }
      if (updateSessionState)
        updateSessionState({ craftingRecipes: DEFAULT_RECIPES });
      setRecipes(DEFAULT_RECIPES);
      alert('Receitas restauradas para o padrão!');
    } catch (e) {
      alert('Erro ao restaurar: ' + e.message);
    }
  };

  return (
    <div
      className={
        'fixed inset-0 z-[100] bg-slate-950 flex flex-col animate-fade-in'
      }
    >
      {[
        <div
          className={
            'p-6 flex justify-between items-center border-b border-slate-800'
          }
        >
          {[
            <div className={'flex items-center gap-4'}>
              {[
                <button
                  onClick={onBack}
                  className={'text-slate-400 hover:text-white'}
                >
                  {'← Voltar'}
                </button>,
                <h2
                  className={
                    'text-xl font-black uppercase tracking-tighter text-white flex items-center gap-2'
                  }
                >
                  {[
                    <span>{mode === 'alchemy' ? '⚗️' : '⚒️'}</span>,
                    'Alquimia e Forja Artesanal',
                  ]}
                </h2>,
              ]}
            </div>,
            <div className={'flex items-center gap-3'}>
              {[
                <div
                  className={
                    'flex bg-slate-900 rounded-2xl p-1 border border-slate-800'
                  }
                >
                  {[
                    <button
                      onClick={() => {
                        setMode('alchemy');
                        setSlots([null, null, null]);
                        setResult(null);
                      }}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${mode === 'alchemy' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      {'⚗️ Alquimia'}
                    </button>,
                    <button
                      onClick={() => {
                        setMode('forge');
                        setSlots([null, null, null]);
                        setResult(null);
                      }}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${mode === 'forge' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      {'⚒️ Forja'}
                    </button>,
                  ]}
                </div>,
                <button
                  onClick={() => setShowRecipeManager(true)}
                  className={
                    'px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-1.5 shadow'
                  }
                >
                  {[
                    '📜',
                    isMaster
                      ? 'Configurar Receitas (Mestre)'
                      : 'Receitas Conhecidas',
                  ]}
                </button>,
              ]}
            </div>,
          ]}
        </div>,

        <div
          className={
            'flex-grow grid grid-cols-1 lg:grid-cols-2 overflow-hidden'
          }
        >
          {[
            <div
              className={`p-8 flex flex-col items-center justify-center space-y-12 transition-colors duration-500 ${mode === 'alchemy' ? 'bg-emerald-950/10' : 'bg-amber-950/10'}`}
            >
              {[
                <div
                  className={
                    'relative w-64 h-64 flex items-center justify-center'
                  }
                >
                  {[
                    <div
                      className={`absolute inset-0 rounded-full blur-3xl animate-pulse opacity-25 ${mode === 'alchemy' ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    />,

                    <span
                      className={`text-[120px] drop-shadow-2xl z-10 select-none ${isCrafting ? 'animate-bounce' : ''}`}
                    >
                      {mode === 'alchemy' ? '⚗️' : '⚒️'}
                    </span>,

                    // Slots Orbitando
                    [0, 1, 2].map((i) => {
                      const slot = slots[i];
                      const angle = i * 120 - 90;
                      const radius = 140;
                      const x = Math.cos((angle * Math.PI) / 180) * radius;
                      const y = Math.sin((angle * Math.PI) / 180) * radius;

                      return (
                        <div
                          key={`craft-slot-${i}`}
                          onClick={() => slot && handleRemoveFromSlot(i)}
                          style={{ transform: `translate(${x}px, ${y}px)` }}
                          className={`absolute w-20 h-20 rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer ${slot
                              ? 'bg-slate-900 border-white text-3xl shadow-xl hover:scale-105'
                              : 'bg-slate-950/50 border-slate-800 border-dashed text-slate-700 hover:border-slate-600'
                            }`}
                        >
                          {slot
                            ? getIcon(slot.name) ||
                            cleanName(slot.name)[0].toUpperCase()
                            : '+'}
                        </div>
                      );
                    }),
                  ]}
                </div>,

                <div
                  className={'flex flex-col items-center gap-4 w-full max-w-sm'}
                >
                  {[
                    result && (
                      <div className={'text-center animate-bounce-in w-full'}>
                        {[
                          <p
                            className={
                              'text-[10px] font-black uppercase text-slate-500 mb-1'
                            }
                          >
                            {'Resultado da Combinação'}
                          </p>,
                          <div
                            className={`flex flex-col items-center gap-1 bg-slate-900 px-6 py-3 rounded-2xl border ${result.fail ? 'border-red-500/40 text-red-400' : 'border-emerald-500/40 text-emerald-300'}`}
                          >
                            {[
                              <div className={'flex items-center gap-2'}>
                                {[
                                  <span className={'text-2xl'}>
                                    {result.icon}
                                  </span>,
                                  <span
                                    className={
                                      'font-black uppercase tracking-widest text-base'
                                    }
                                  >
                                    {result.name}
                                  </span>,
                                ]}
                              </div>,
                              result.desc && (
                                <p
                                  className={
                                    'text-[10px] text-slate-400 font-medium'
                                  }
                                >
                                  {result.desc}
                                </p>
                              ),
                            ]}
                          </div>,
                        ]}
                      </div>
                    ),

                    <div className={'flex gap-3 w-full'}>
                      {[
                        <button
                          onClick={handleCraft}
                          disabled={!result || result.fail || isCrafting}
                          className={`flex-grow py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl ${!result || result.fail
                              ? 'bg-slate-800 text-slate-600 opacity-50 cursor-not-allowed'
                              : mode === 'alchemy'
                                ? 'bg-emerald-600 text-white hover:bg-emerald-500 hover:scale-[1.02]'
                                : 'bg-amber-600 text-white hover:bg-amber-500 hover:scale-[1.02]'
                            }`}
                        >
                          {isCrafting ? 'Processando no Fogo...' : 'Criar Item'}
                        </button>,

                        <button
                          onClick={handleAskAI}
                          disabled={isAskingAI}
                          title={
                            'Consultar Oráculo Místico sobre o que é possível criar'
                          }
                          className={
                            'px-6 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black transition-all shadow-xl flex items-center justify-center gap-2'
                          }
                        >
                          {isAskingAI ? '...' : '✨'}
                        </button>,
                      ]}
                    </div>,

                    <button
                      onClick={checkRecipe}
                      className={
                        'text-[10px] font-black uppercase text-slate-400 hover:text-white transition-colors bg-slate-900 px-4 py-2 rounded-xl border border-slate-800'
                      }
                    >
                      {'🧪 Verificar Combinação dos Ingredientes'}
                    </button>,
                  ]}
                </div>,
              ]}
            </div>,

            <div
              className={
                'p-8 border-l border-slate-800 overflow-y-auto custom-scrollbar bg-slate-900/50 flex flex-col'
              }
            >
              {[
                <div className={'flex items-center justify-between mb-6'}>
                  {[
                    <h3
                      className={
                        'text-[10px] font-black uppercase tracking-[0.4em] text-slate-500'
                      }
                    >
                      {'Sua Mochila (Clique para adicionar aos slots)'}
                    </h3>,
                    <span
                      className={'text-[10px] font-mono text-amber-500'}
                    >{`${inventoryItems.length} itens`}</span>,
                  ]}
                </div>,
                <div
                  className={
                    'grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-4 gap-3'
                  }
                >
                  {inventoryItems.map((item, idx) => {
                    const isUsed = slots.some((s) => s?.originalIndex === idx);
                    const name = cleanName(item);

                    return (
                      <div
                        key={`inv-${idx}`}
                        onClick={() => !isUsed && handleAddToSlot(item, idx)}
                        className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-all relative group ${isUsed
                            ? 'opacity-20 border-slate-800 bg-slate-950'
                            : 'bg-slate-900 border-slate-800 cursor-pointer hover:border-amber-500 hover:scale-105 shadow-md'
                          }`}
                      >
                        {[
                          <span className={'text-2xl'}>
                            {getIcon(item) || name[0].toUpperCase()}
                          </span>,
                          <div
                            className={
                              'absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[8px] font-black px-2 py-1 rounded border border-slate-800 pointer-events-none opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 uppercase shadow-xl'
                            }
                          >
                            {name}
                          </div>,
                        ]}
                      </div>
                    );
                  })}
                </div>,
              ]}
            </div>,
          ]}
        </div>,

        // Modal de Receitas / Gerenciador do Mestre
        (unlockedRecipes.length > 0 || isMaster) && (<section className="mx-auto mt-4 w-full max-w-3xl rounded-2xl border border-amber-500/30 bg-zinc-900/80 p-4 text-zinc-100"><h3 className="font-bold text-amber-300">📜 Receitas desbloqueadas para este herói</h3>{unlockedRecipes.length === 0 ? (<p className="mt-1 text-sm text-zinc-400">Nenhuma ainda. Quando o mestre enviar uma, ela aparece aqui.</p>) : (<ul className="mt-2 space-y-2">{unlockedRecipes.map((r) => (<li key={r.id} className="rounded-xl border border-zinc-700 p-3"><button className="flex w-full items-center gap-2 text-left font-semibold" onClick={() => openUnlockedRecipe(r)}><span>{r.icone || "🧪"}</span><span>{r.nome}</span>{!r.aberta && (<span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-bold text-black">NOVA</span>)}</button>{openedRecipeId === r.id && (<div className="mt-2 text-sm text-zinc-300">{r.descricao && (<p>{r.descricao}</p>)}{Array.isArray(r.ingredientes) && r.ingredientes.length > 0 && (<p className="mt-1">Ingredientes: {r.ingredientes.join(", ")}</p>)}{r.resultado && (<p className="mt-1">Resultado: {r.resultado}</p>)}</div>)}</li>))}</ul>)}{isMaster && (<div className="mt-4 border-t border-zinc-700 pt-3"><h4 className="font-bold">👑 Mestre: enviar receita</h4><div className="mt-2 flex flex-wrap gap-2"><select aria-label="Receita para enviar" className="rounded bg-zinc-800 p-2" value={sendRecipeIdx} onChange={(e) => setSendRecipeIdx(e.target.value)}><option value="">Escolha a receita</option>{recipes.map((r, i) => (<option key={i} value={i}>{r.icon || "🧪"} {r.output || r.nome || "Receita"}</option>))}</select><select aria-label="Herói que recebe" className="rounded bg-zinc-800 p-2" value={sendTarget} onChange={(e) => setSendTarget(e.target.value)}><option value="">Escolha o herói</option><option value="__all__">Todos os heróis</option>{(allCharacters || []).map((c) => { const n = c.name || c.nome; return (<option key={n} value={n}>{n}</option>); })}</select><button className="rounded-lg bg-amber-500 px-4 py-2 font-bold text-black" onClick={sendRecipeToHero}>Enviar receita</button></div>{sendMsg && (<p className="mt-2 text-sm text-amber-200">{sendMsg}</p>)}<p className="mt-1 text-xs text-zinc-400">Receita nova? Crie no Gerenciar Receitas e depois envie aqui.</p></div>)}</section>),
        showRecipeManager && (
          <div
            className={
              'fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4'
            }
          >
            {[
              <div
                className={
                  'bg-slate-900 border border-slate-700 rounded-3xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl'
                }
              >
                {[
                  <div
                    className={
                      'flex justify-between items-center border-b border-slate-800 pb-4 mb-6'
                    }
                  >
                    {[
                      <div>
                        {[
                          <h3
                            className={
                              'text-lg font-black uppercase text-white flex items-center gap-2'
                            }
                          >
                            {[
                              <span>{'📜'}</span>,
                              isMaster
                                ? 'Configurar Receitas da Campanha'
                                : 'Grimório de Receitas Conhecidas',
                            ]}
                          </h3>,
                          <p
                            className={
                              'text-[10px] text-slate-400 uppercase tracking-widest mt-0.5'
                            }
                          >
                            {isMaster
                              ? 'Crie magias, elixires e forjas específicas para esta mesa'
                              : 'Descubra as misturas artesanais disponíveis'}
                          </p>,
                        ]}
                      </div>,
                      <button
                        onClick={() => setShowRecipeManager(false)}
                        className={
                          'text-slate-400 hover:text-white text-xl font-bold p-1'
                        }
                      >
                        {'✕'}
                      </button>,
                    ]}
                  </div>,

                  <div
                    className={
                      'flex-grow overflow-y-auto custom-scrollbar space-y-6 pr-2'
                    }
                  >
                    {[
                      // Formulário de Criação (Apenas para o Mestre)
                      isMaster && (
                        <div
                          className={
                            'bg-slate-950/80 p-5 rounded-2xl border border-amber-500/40 space-y-3 shadow-inner'
                          }
                        >
                          {[
                            <h4
                              className={
                                'text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5'
                              }
                            >
                              {[
                                <span>{'✨'}</span>,
                                'Adicionar Nova Receita nesta Campanha',
                              ]}
                            </h4>,
                            <div
                              className={
                                'grid grid-cols-1 sm:grid-cols-2 gap-3'
                              }
                            >
                              {[
                                <div className={'space-y-1'}>
                                  {[
                                    <label
                                      className={
                                        'text-[9px] font-black uppercase text-slate-400'
                                      }
                                    >
                                      {'Tipo de Criação'}
                                    </label>,
                                    <select
                                      value={newRecipeMode}
                                      onChange={(e) =>
                                        setNewRecipeMode(e.target.value)
                                      }
                                      className={
                                        'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-bold outline-none'
                                      }
                                    >
                                      {[
                                        <option value={'alchemy'}>
                                          {
                                            '⚗️ Alquimia (Poções, Venenos, Elixires)'
                                          }
                                        </option>,
                                        <option value={'forge'}>
                                          {
                                            '⚒️ Forja (Armas, Armaduras, Itens Rúnicos)'
                                          }
                                        </option>,
                                      ]}
                                    </select>,
                                  ]}
                                </div>,
                                <div className={'space-y-1'}>
                                  {[
                                    <label
                                      className={
                                        'text-[9px] font-black uppercase text-slate-400'
                                      }
                                    >
                                      {'Ícone / Emoji'}
                                    </label>,
                                    <input
                                      type={'text'}
                                      value={newRecipeIcon}
                                      onChange={(e) =>
                                        setNewRecipeIcon(e.target.value)
                                      }
                                      placeholder={'🧪, ⚔️, 🛡️, 💎'}
                                      className={
                                        'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-bold text-center outline-none'
                                      }
                                    />,
                                  ]}
                                </div>,
                              ]}
                            </div>,
                            <div className={'space-y-1'}>
                              {[
                                <label
                                  className={
                                    'text-[9px] font-black uppercase text-slate-400'
                                  }
                                >
                                  {
                                    'Ingredientes Necessários (separados por vírgula)'
                                  }
                                </label>,
                                <input
                                  type={'text'}
                                  value={newRecipeInputs}
                                  onChange={(e) =>
                                    setNewRecipeInputs(e.target.value)
                                  }
                                  placeholder={
                                    'Ex: Flor de Lótus, Pó de Diamante, Frasco de Água'
                                  }
                                  className={
                                    'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs outline-none'
                                  }
                                />,
                              ]}
                            </div>,
                            <div
                              className={
                                'grid grid-cols-1 sm:grid-cols-2 gap-3'
                              }
                            >
                              {[
                                <div className={'space-y-1'}>
                                  {[
                                    <label
                                      className={
                                        'text-[9px] font-black uppercase text-slate-400'
                                      }
                                    >
                                      {'Item Resultante'}
                                    </label>,
                                    <input
                                      type={'text'}
                                      value={newRecipeOutput}
                                      onChange={(e) =>
                                        setNewRecipeOutput(e.target.value)
                                      }
                                      placeholder={
                                        'Ex: Elixir da Invisibilidade'
                                      }
                                      className={
                                        'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-bold outline-none'
                                      }
                                    />,
                                  ]}
                                </div>,
                                <div className={'space-y-1'}>
                                  {[
                                    <label
                                      className={
                                        'text-[9px] font-black uppercase text-slate-400'
                                      }
                                    >
                                      {'Descrição / Regra do Efeito'}
                                    </label>,
                                    <input
                                      type={'text'}
                                      value={newRecipeDesc}
                                      onChange={(e) =>
                                        setNewRecipeDesc(e.target.value)
                                      }
                                      placeholder={
                                        'Ex: Concede invisibilidade por 1 hora'
                                      }
                                      className={
                                        'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs outline-none'
                                      }
                                    />,
                                  ]}
                                </div>,
                              ]}
                            </div>,
                            <button
                              onClick={handleAddCustomRecipe}
                              className={
                                'w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase rounded-xl transition-all shadow-md mt-2'
                              }
                            >
                              {'+ Salvar Receita na Campanha'}
                            </button>,
                          ]}
                        </div>
                      ),

                      <div className={'space-y-2.5'}>
                        {[
                          <div className={'flex justify-between items-center'}>
                            {[
                              <h4
                                className={
                                  'text-[10px] font-black uppercase tracking-wider text-slate-400'
                                }
                              >{`Receitas Ativas (${recipes.length})`}</h4>,
                              isMaster && (
                                <button
                                  onClick={handleRestoreDefaultRecipes}
                                  className={
                                    'text-[9px] text-slate-500 hover:text-red-400 font-bold uppercase'
                                  }
                                >
                                  {'Restaurar Padrões'}
                                </button>
                              ),
                            ]}
                          </div>,
                          <div className={'grid grid-cols-1 gap-2.5'}>
                            {recipes.map((r, idx) => (
                              <div
                                key={`rec-${idx}`}
                                className={
                                  'bg-slate-950/60 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between gap-3'
                                }
                              >
                                {[
                                  <div
                                    className={
                                      'flex items-center gap-3 min-w-0'
                                    }
                                  >
                                    {[
                                      <span className={'text-2xl'}>
                                        {r.icon ||
                                          (r.mode === 'alchemy' ? '🧪' : '⚔️')}
                                      </span>,
                                      <div className={'min-w-0'}>
                                        {[
                                          <p
                                            className={
                                              'text-xs font-black text-white uppercase truncate'
                                            }
                                          >
                                            {r.output}
                                          </p>,
                                          <p
                                            className={
                                              'text-[10px] text-amber-400/90 font-mono mt-0.5'
                                            }
                                          >
                                            {r.inputs.join(' + ')}
                                          </p>,
                                          r.desc && (
                                            <p
                                              className={
                                                'text-[9px] text-slate-400 truncate'
                                              }
                                            >
                                              {r.desc}
                                            </p>
                                          ),
                                        ]}
                                      </div>,
                                    ]}
                                  </div>,
                                  isMaster && (
                                    <button
                                      onClick={() => handleDeleteRecipe(idx)}
                                      className={
                                        'text-slate-600 hover:text-red-400 p-2 text-sm transition-colors'
                                      }
                                      title={'Excluir receita'}
                                    >
                                      {'🗑️'}
                                    </button>
                                  ),
                                ]}
                              </div>
                            ))}
                          </div>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ),
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const CraftingView = React.memo(CraftingViewBase);
