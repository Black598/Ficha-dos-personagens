import React from 'react';
const { useState, useEffect } = React;

const OFFICIAL_RULES = [
  [
    'Criação',
    'Escolha ancestralidade, classe, antecedente, atributos e equipamento conforme o sistema da campanha.',
  ],
  [
    'Teste de d20',
    'Role 1d20 + modificador apropriado. 10 é dificuldade padrão; vantagens e desvantagens usam dois dados.',
  ],
  [
    'Combate',
    'Iniciativa determina a ordem. Em cada turno, você pode mover-se, realizar uma ação e uma ação bônus permitida.',
  ],
  [
    'Ações',
    'Ataque, conjurar, correr, desengajar, esquivar, ajudar, esconder, preparar, procurar ou usar objeto.',
  ],
  [
    'Conjuração',
    'Verifique círculo, tempo, alcance, componentes, duração e concentração antes de conjurar.',
  ],
  [
    'Descanso',
    'Descanso curto permite gastar Dados de Vida; o longo recupera vida, Dados de Vida e recursos indicados.',
  ],
  [
    'Dano e morte',
    'Queda a 0 PV exige testes de morte; danos instantâneos, imobilização ou cura podem mudar o estado.',
  ],
  [
    'Inventário',
    'Itens equipados podem conceder bônus; espaço e moedas são registrados na ficha.',
  ],
  [
    'Perícias',
    'Proficiência adiciona o bônus correspondente à perícia, ferramenta ou arma aplicável.',
  ],
  [
    'Alquimia e crafting',
    'Receitas e resultados são definidos pela campanha; somente itens disponíveis na mochila podem ser usados.',
  ],
];

export function CampaignManualModal({
  sessionState,
  updateSessionState,
  isMaster,
  onClose,
}) {
  const custom = sessionState?.campaignManual || [];
  const [sections, setSections] = useState(
    custom.length
      ? custom
      : OFFICIAL_RULES.map(([title, text]) => ({ title, text }))
  );
  const [editing, setEditing] = useState(false);
  const save = async () => {
    await updateSessionState({
      campaignManual: sections,
      manualMode: 'custom',
    });
    setEditing(false);
  };
  const official = () => {
    updateSessionState({
      campaignManual: OFFICIAL_RULES.map(([title, text]) => ({ title, text })),
      manualMode: 'official',
    });
    setSections(OFFICIAL_RULES.map(([title, text]) => ({ title, text })));
  };

  return (
    <div
      className={
        'vtt-modal-overlay bg-slate-950/90 backdrop-blur-md p-4 animate-fade-in'
      }
    >
      <div
        className={
          'w-full max-w-4xl max-h-[90vh] bg-slate-950 border border-amber-500/30 rounded-[2rem] overflow-hidden shadow-2xl flex flex-col'
        }
      >
        {[
          <div
            className={
              'p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/80'
            }
          >
            {[
              <div>
                {[
                  <h2 className={'text-xl font-black text-white uppercase'}>
                    {'📖 Manual da Campanha'}
                  </h2>,
                  <p
                    className={
                      'text-[9px] text-amber-400 uppercase tracking-widest'
                    }
                  >
                    {sessionState?.manualMode === 'custom'
                      ? 'Manual personalizado'
                      : 'Manual oficial da campanha'}
                  </p>,
                ]}
              </div>,
              <button
                onClick={onClose}
                className={'text-2xl text-slate-400 hover:text-white'}
              >
                {'×'}
              </button>,
            ]}
          </div>,
          <div className={'p-5 overflow-y-auto custom-scrollbar space-y-3'}>
            {sections.map((section, index) => (
              <article
                key={index}
                className={
                  'bg-slate-900/70 border border-slate-800 rounded-2xl p-4'
                }
              >
                {editing
                  ? [
                      <input
                        value={section.title}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s, i) =>
                              i === index ? { ...s, title: e.target.value } : s
                            )
                          )
                        }
                        className={
                          'w-full mb-2 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-amber-400 font-black'
                        }
                      />,
                      <textarea
                        value={section.text}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s, i) =>
                              i === index ? { ...s, text: e.target.value } : s
                            )
                          )
                        }
                        className={
                          'w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 min-h-[70px]'
                        }
                      />,
                      <button
                        onClick={() =>
                          setSections((prev) =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                        className={
                          'mt-2 text-[9px] text-red-400 uppercase font-black'
                        }
                      >
                        {'Remover seção'}
                      </button>,
                    ]
                  : [
                      <h3
                        className={
                          'font-black text-amber-400 uppercase text-sm mb-1'
                        }
                      >
                        {section.title}
                      </h3>,
                      <p className={'text-sm text-slate-300 leading-relaxed'}>
                        {section.text}
                      </p>,
                    ]}
              </article>
            ))}
          </div>,
          isMaster && (
            <div
              className={'p-4 border-t border-slate-800 flex flex-wrap gap-2'}
            >
              {[
                <button
                  onClick={official}
                  className={
                    'px-4 py-2 bg-slate-800 rounded-xl text-xs font-black text-slate-300'
                  }
                >
                  {'Usar manual oficial'}
                </button>,
                <button
                  onClick={() => setEditing(!editing)}
                  className={
                    'px-4 py-2 bg-indigo-700 rounded-xl text-xs font-black text-white'
                  }
                >
                  {editing ? 'Cancelar edição' : 'Editar manual'}
                </button>,
                editing && (
                  <button
                    onClick={() =>
                      setSections((prev) => [
                        ...prev,
                        { title: 'Nova seção', text: '' },
                      ])
                    }
                    className={
                      'px-4 py-2 bg-slate-800 rounded-xl text-xs font-black text-white'
                    }
                  >
                    {'+ Seção'}
                  </button>
                ),
                editing && (
                  <button
                    onClick={save}
                    className={
                      'px-4 py-2 bg-emerald-600 rounded-xl text-xs font-black text-white'
                    }
                  >
                    {'Salvar manual'}
                  </button>
                ),
              ]}
            </div>
          ),
        ]}
      </div>
    </div>
  );
}
