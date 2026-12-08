import React from 'react';
const { useState, useEffect, useRef } = React;

export function CreationMentor({
  sessionState,
  characterSheetData,
  onUpdateField,
  askGemini,
  rollDice,
  recentRolls,
  onClose,
  canEdit,
}) {
  const [activeTab, setActiveTab] = useState('atributos'); // atributos, wiki, chat
  const [wikiSearch, setWikiSearch] = useState('');
  const [wikiResult, setWikiResult] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState([
    {
      role: 'assistant',
      content:
        'Olá! Sou seu Mentor de Criação. Como posso ajudar você a construir seu herói hoje?',
    },
  ]);
  const [isRolling, setIsRolling] = useState(false);
  const [rolledStats, setRolledStats] = useState([]);
  const [allowOneMoreRoll, setAllowOneMoreRoll] = useState(false);
  const [statsDistribution, setStatsDistribution] = useState({});
  const chatEndRef = useRef(null);

  // Auto-scroll para o fim do chat
  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatLog, activeTab]);

  // Efeito para capturar os dados do rolador 3D quando o Mentor está rolando atributos
  useEffect(() => {
    if (isRolling && recentRolls.length > 0) {
      // Pegamos a última rolagem que condiz com a regra
      // Nota: Em um sistema real, poderíamos ter um ID único para a transação de rolagem
      const lastRoll = recentRolls[0];
      // Se a rolagem é recente (últimos 5 segundos)
      if (
        Date.now() - (lastRoll.timestamp?.seconds * 1000 || Date.now()) <
        5000
      ) {
        // Aqui precisaríamos de uma lógica para acumular as rolagens se forem múltiplas
      }
    }
  }, [recentRolls]);

  // Escuta evento de retorno de dado alocado
  useEffect(() => {
    const handleReturnStat = (e) => {
      const { val } = e.detail;
      setRolledStats((prev) => {
        const next = [...prev];
        // Encontra o primeiro dado com esse valor que está marcado como usado
        const found = next.find((s) => s.val === parseInt(val) && s.used);
        if (found) found.used = false;
        return next;
      });
    };
    window.addEventListener('return-stat', handleReturnStat);
    return () => window.removeEventListener('return-stat', handleReturnStat);
  }, []);

  const handleRollStats = async () => {
    const rule = sessionState.attributeRule || '4d6 drop lowest';
    setIsRolling(true);
    setRolledStats([]);

    try {
      const prompt = `Analise a regra de RPG: "${rule}". 
            Extraia: 
            1. Quantos dados rolar? (ex: 8)
            2. Qual o tipo do dado? (ex: 20)
            3. Qual a lógica de descarte? (ex: remover os 2 menores)
            Responda APENAS em JSON: {"count": number, "sides": number, "drop": number, "dropMode": "lowest"|"highest"}`;

      const response = await askGemini(prompt);
      const config = JSON.parse(response.replace(/```json|```/g, '').trim());

      const localResults = [];
      for (let i = 0; i < config.count; i++) {
        const res = Math.floor(Math.random() * config.sides) + 1;
        localResults.push(res);
        rollDice(config.sides, res, `Atributo ${i + 1}`);
      }

      const sorted = [...localResults].sort((a, b) => a - b);
      const excludedValues = sorted.slice(0, config.drop);

      let badStatsCount = 0;
      const finalValues = localResults.map((v, idx) => {
        const isExcluded = excludedValues.includes(v);
        if (isExcluded) excludedValues.splice(excludedValues.indexOf(v), 1);
        else if (v < 10) badStatsCount++; // Conta apenas os que NÃO foram excluídos
        return {
          id: idx,
          val: v,
          excluded: isExcluded,
          used: false,
        };
      });

      setRolledStats(finalValues);

      // Lógica de Misericórdia: Se mais de 4 dados forem < 10, avisa que pode rolar de novo
      if (badStatsCount > 4) {
        setAllowOneMoreRoll(true);
        alert(
          `Misericórdia do Mestre! Você tirou ${badStatsCount} valores abaixo de 10. Você ganhou uma nova rolagem!`
        );
      } else {
        setAllowOneMoreRoll(false);
      }
    } catch (e) {
      console.error('Erro ao processar regra:', e);
      alert('Não consegui interpretar a regra do mestre automaticamente.');
    }
    setIsRolling(false);
  };

  const handleWikiSearch = async () => {
    if (!wikiSearch) return;
    setWikiResult('Buscando no grimório...');
    try {
      const prompt = `Pesquise e resuma os aspectos técnicos da raça/classe/habilidade "${wikiSearch}" de D&D 5e (pode usar wikidot como base). 
            Formate em tópicos curtos e claros para um jogador preencher na ficha.`;
      const res = await askGemini(prompt);
      setWikiResult(res);
    } catch (e) {
      setWikiResult('Erro na busca.');
    }
  };

  const handleChat = async () => {
    if (!chatInput) return;
    const newMsg = { role: 'user', content: chatInput };
    setChatLog((prev) => [...prev, newMsg]);
    setChatInput('');

    try {
      const context = characterSheetData
        ? JSON.stringify(characterSheetData)
        : 'Personagem ainda não criado';
      const prompt = `Contexto do personagem atual: ${context}. 
            Pergunta do jogador: ${chatInput}. 
            Responda como um Mentor de RPG experiente. Seja EXTREMAMENTE OBJETIVO e CONCISO. Evite textos longos e floreios desnecessários.
            IMPORTANTE: Se você sugerir mudanças técnicas (como trocar raça, classe, ou preencher atributos), inclua no FINAL da sua resposta um bloco JSON começando com "SUGESTÃO_FICHA:" contendo apenas os campos que devem ser alterados. Ex: SUGESTÃO_FICHA:{"info": {"Raça": "Anão"}, "atributos": {"CON": "18"}}`;

      const res = await askGemini(prompt);

      // Verifica se há sugestão de dados
      let cleanRes = res;
      let suggestion = null;
      if (res.includes('SUGESTÃO_FICHA:')) {
        const parts = res.split('SUGESTÃO_FICHA:');
        cleanRes = parts[0];
        try {
          suggestion = JSON.parse(parts[1].trim());
        } catch (e) {
          console.error('Erro no JSON da IA');
        }
      }

      setChatLog((prev) => [
        ...prev,
        { role: 'assistant', content: cleanRes, suggestion },
      ]);
    } catch (e) {
      setChatLog((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Houve um erro na minha conexão mística...',
        },
      ]);
    }
  };

  const applySuggestion = (sug) => {
    Object.keys(sug).forEach((section) => {
      if (typeof sug[section] === 'object') {
        Object.keys(sug[section]).forEach((field) => {
          onUpdateField(section, field, sug[section][field]);
        });
      } else {
        onUpdateField(section, null, sug[section]);
      }
    });
    alert('Dados aplicados na ficha!');
  };

  return (
    <div
      className={
        'fixed right-0 top-0 bottom-0 w-80 bg-slate-900/95 backdrop-blur-xl border-l border-slate-800 z-[150] shadow-3xl flex flex-col animate-slide-left'
      }
    >
      {[
        <div
          className={
            'p-4 border-b border-slate-800 flex justify-between items-center bg-indigo-950/20'
          }
        >
          {[
            <h3
              className={
                'text-xs font-black uppercase tracking-tighter text-indigo-400'
              }
            >
              {'🧠 Mentor de Criação'}
            </h3>,
            <button
              onClick={onClose}
              className={'text-slate-500 hover:text-white'}
            >
              {'×'}
            </button>,
          ]}
        </div>,

        <div className={'flex border-b border-slate-800'}>
          {[
            ['atributos', '🎲'],
            ['wiki', '📖'],
            ['chat', '💬'],
          ].map(([id, icon]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 py-3 text-sm transition-all ${activeTab === id ? 'bg-indigo-600/20 text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:bg-slate-800'}`}
            >
              {icon}
            </button>
          ))}
        </div>,

        <div className={'flex-1 overflow-y-auto p-4 custom-scrollbar'}>
          {[
            activeTab === 'atributos' && (
              <div className={'space-y-6'}>
                {[
                  <div
                    className={
                      'bg-slate-950/50 p-4 rounded-xl border border-slate-800'
                    }
                  >
                    {[
                      <p
                        className={
                          'text-[10px] font-black text-slate-500 uppercase mb-2'
                        }
                      >
                        {'Regra da Sala'}
                      </p>,
                      <p className={'text-xs text-white italic'}>
                        {sessionState.attributeRule ||
                          'Padrão: 4d6 descarta menor'}
                      </p>,
                    ]}
                  </div>,

                  canEdit &&
                  (!checkStatsRolled(characterSheetData) ||
                    allowOneMoreRoll) ? (
                    <button
                      onClick={handleRollStats}
                      disabled={isRolling}
                      className={
                        'w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all shadow-lg'
                      }
                    >
                      {isRolling
                        ? 'Rolando Destino...'
                        : allowOneMoreRoll
                          ? '🎲 Usar Rolagem de Misericórdia'
                          : '🎲 Rolar Meus Atributos'}
                    </button>
                  ) : (
                    <div
                      className={
                        'p-4 bg-amber-900/20 border border-amber-500/30 rounded-xl text-center'
                      }
                    >
                      {[
                        <p
                          className={
                            'text-[10px] font-black text-amber-500 uppercase'
                          }
                        >
                          {'✨ Atributos Definidos'}
                        </p>,
                        <p className={'text-[9px] text-amber-200/60 mt-1'}>
                          {canEdit
                            ? 'Os dados de destino já foram alocados para este herói.'
                            : 'A rolagem de atributos está bloqueada pelo mestre.'}
                        </p>,
                      ]}
                    </div>
                  ),

                  rolledStats.length > 0 && (
                    <div className={'space-y-4 animate-fade-in'}>
                      {[
                        <p
                          className={
                            'text-[10px] font-black text-amber-500 uppercase text-center'
                          }
                        >
                          {'Seus Resultados'}
                        </p>,
                        <div className={'grid grid-cols-4 gap-2'}>
                          {rolledStats.map((s, i) => (
                            <div
                              key={i}
                              draggable={!s.excluded && !s.used}
                              onDragStart={(e) => {
                                e.dataTransfer.setData(
                                  'text/plain',
                                  JSON.stringify({ val: s.val, id: s.id })
                                );
                                e.dataTransfer.effectAllowed = 'copy';
                              }}
                              onDragEnd={(e) => {
                                if (e.dataTransfer.dropEffect !== 'none') {
                                  setRolledStats((prev) =>
                                    prev.map((st) =>
                                      st.id === s.id
                                        ? { ...st, used: true }
                                        : st
                                    )
                                  );
                                }
                              }}
                              className={`aspect-square flex items-center justify-center rounded-lg border-2 font-black transition-all ${
                                s.excluded
                                  ? 'border-red-900/30 text-red-900/50 line-through text-xs'
                                  : s.used
                                    ? 'border-slate-800 bg-slate-950 text-slate-700 cursor-not-allowed opacity-40 scale-90'
                                    : 'border-indigo-500/50 text-white text-lg bg-indigo-950/30 cursor-grab active:cursor-grabbing hover:border-amber-500 hover:scale-105 shadow-lg'
                              }`}
                            >
                              {s.val}
                            </div>
                          ))}
                        </div>,
                        <p
                          className={
                            'text-[9px] text-slate-500 italic text-center'
                          }
                        >
                          {
                            'Clique e arraste os valores. Clique no atributo na ficha para devolvê-lo.'
                          }
                        </p>,
                      ]}
                    </div>
                  ),
                ]}
              </div>
            ),

            activeTab === 'wiki' && (
              <div className={'space-y-4'}>
                {[
                  <div className={'flex gap-2'}>
                    {[
                      <input
                        placeholder={'O que quer consultar?'}
                        value={wikiSearch}
                        onChange={(e) => setWikiSearch(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === 'Enter' && handleWikiSearch()
                        }
                        className={
                          'flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500'
                        }
                      />,
                      <button
                        onClick={handleWikiSearch}
                        className={'bg-indigo-600 p-2 rounded-lg'}
                      >
                        {'🔍'}
                      </button>,
                    ]}
                  </div>,
                  wikiResult && (
                    <div
                      className={
                        'text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap bg-slate-950/30 p-3 rounded-lg border border-slate-800'
                      }
                    >
                      {wikiResult}
                    </div>
                  ),
                ]}
              </div>
            ),

            activeTab === 'chat' && (
              <div className={'h-full flex flex-col overflow-hidden'}>
                {[
                  <div
                    className={
                      'flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar'
                    }
                  >
                    {[
                      chatLog.map((m, i) => (
                        <div
                          key={i}
                          className={`p-3 rounded-xl text-xs ${m.role === 'assistant' ? 'bg-indigo-900/20 text-indigo-200 border border-indigo-500/20' : 'bg-slate-800 text-slate-300 ml-4'}`}
                        >
                          {[
                            <div>{m.content}</div>,
                            m.suggestion && canEdit && (
                              <button
                                onClick={() => applySuggestion(m.suggestion)}
                                className={
                                  'mt-3 w-full py-2 bg-amber-600 hover:bg-amber-500 text-white text-[9px] font-black uppercase rounded-lg transition-all shadow-md'
                                }
                              >
                                {'🪄 Aplicar Sugestões na Ficha'}
                              </button>
                            ),
                            m.suggestion && !canEdit && (
                              <div
                                className={
                                  'mt-2 p-2 bg-slate-950/50 rounded-lg border border-slate-800 text-[8px] text-slate-500 italic'
                                }
                              >
                                {
                                  '⚠️ Ficha bloqueada pelo mestre. O mentor não pode aplicar mudanças agora.'
                                }
                              </div>
                            ),
                          ]}
                        </div>
                      )),
                      <div ref={chatEndRef} />,
                    ]}
                  </div>,
                  <div
                    className={
                      'flex gap-2 bg-slate-900 p-2 border-t border-slate-800'
                    }
                  >
                    {[
                      <input
                        placeholder={'Pergunte ao Mentor...'}
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                        className={
                          'flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500'
                        }
                      />,
                      <button
                        onClick={handleChat}
                        className={
                          'bg-indigo-600 p-2 rounded-lg hover:bg-indigo-500 transition-colors'
                        }
                      >
                        {'➔'}
                      </button>,
                    ]}
                  </div>,
                ]}
              </div>
            ),
          ]}
        </div>,

        <div
          className={
            'p-4 bg-slate-950/80 border-t border-slate-800 text-[9px] text-slate-500 italic text-center'
          }
        >
          {
            'Dica: Arraste os valores rolados para os campos de Atributos na ficha.'
          }
        </div>,
      ]}
    </div>
  );
}

function checkStatsRolled(characterSheetData) {
  if (!characterSheetData || !characterSheetData.atributos) return false;
  const attrs = ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
  // Se ALGUM atributo for diferente de 10, consideramos que já foi rolado
  return attrs.some((attr) => {
    const val = characterSheetData.atributos[attr];
    return val && val !== '10' && val !== 10;
  });
}
