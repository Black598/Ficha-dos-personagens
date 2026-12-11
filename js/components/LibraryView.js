import React from 'react';
import { parseImageUrl } from '../utils.js';

const { useState, useEffect } = React;

// Tabs da biblioteca — animals é aberta para todos; outras são master-only
const CATEGORIES = [
  {
    id: 'characters',
    label: 'Personagens / NPCs',
    icon: '👥',
    masterOnly: true,
  },
  { id: 'books', label: 'Livros & Mapas', icon: '📜', masterOnly: true },
  { id: 'bestiary', label: 'Monstros', icon: '👹', masterOnly: true },
  { id: 'animals', label: 'Glossário Animal', icon: '🐾', masterOnly: false },
];

const EMPTY_CREATURE = {
  name: '',
  type: '',
  cr: '',
  hp: '',
  ca: '',
  description: '',
  image: '',
};
const EMPTY_ENTRY = { name: '', title: '', description: '', image: '' };

function LibraryViewBase({ mode, libraryData, updateSessionState, onBack }) {
  const [activeTab, setActiveTab] = useState('animals');
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState(EMPTY_ENTRY);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomImage, setZoomImage] = useState(null);
  const [detailItem, setDetailItem] = useState(null);

  // Novos estados de Filtro e Ordenação
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCR, setSelectedCR] = useState('all');
  const [sortBy, setSortBy] = useState('name-asc');

  const activeCat = CATEGORIES.find((c) => c.id === activeTab);
  const canEdit = mode === 'master' || !activeCat.masterOnly; // bestiary: todos podem

  // Reseta filtros ao mudar de aba
  useEffect(() => {
    setSelectedType('all');
    setSelectedCR('all');
    setSortBy('name-asc');
  }, [activeTab]);

  const items = libraryData?.[activeTab] || [];

  // Compilação dinâmica de opções de Filtros
  const uniqueTypes = Array.from(
    new Set(items.map((i) => i.type).filter(Boolean))
  ).sort();
  const uniqueCRs = Array.from(
    new Set(items.map((i) => i.cr).filter(Boolean))
  ).sort((a, b) => {
    const parseCR = (v) => {
      if (v.includes('/')) {
        const [num, den] = v.split('/').map(Number);
        return num / den;
      }
      return Number(v);
    };
    return parseCR(a) - parseCR(b);
  });

  // Filtra lista de acordo com busca, tipo e CR
  let currentItems = items.filter((item) => {
    const title = item.name || item.title || '';
    const matchesSearch =
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesCR = selectedCR === 'all' || item.cr === selectedCR;
    return matchesSearch && matchesType && matchesCR;
  });

  // Ordenação dos itens
  currentItems.sort((a, b) => {
    if (sortBy === 'name-asc') {
      return (a.name || a.title || '').localeCompare(b.name || b.title || '');
    }
    if (sortBy === 'ca-desc') {
      return (parseInt(b.ca) || 0) - (parseInt(a.ca) || 0);
    }
    if (sortBy === 'ca-asc') {
      return (parseInt(a.ca) || 0) - (parseInt(b.ca) || 0);
    }
    if (sortBy === 'hp-desc') {
      return (parseInt(b.hp) || 0) - (parseInt(a.hp) || 0);
    }
    if (sortBy === 'hp-asc') {
      return (parseInt(a.hp) || 0) - (parseInt(b.hp) || 0);
    }
    if (sortBy === 'cr-desc') {
      const parseCR = (v) => {
        if (!v) return 0;
        if (v.includes('/')) {
          const [num, den] = v.split('/').map(Number);
          return num / den;
        }
        return Number(v);
      };
      return parseCR(b.cr) - parseCR(a.cr);
    }
    if (sortBy === 'cr-asc') {
      const parseCR = (v) => {
        if (!v) return 0;
        if (v.includes('/')) {
          const [num, den] = v.split('/').map(Number);
          return num / den;
        }
        return Number(v);
      };
      return parseCR(a.cr) - parseCR(b.cr);
    }
    return 0;
  });

  // --- Salvar ---
  const handleSaveItem = () => {
    const required =
      activeTab === 'bestiary' ? newItem.name : newItem.name || newItem.title;
    if (!required) return;

    const item =
      activeTab === 'bestiary' || activeTab === 'animals'
        ? { ...newItem }
        : {
            name: newItem.name,
            title: newItem.name,
            description: newItem.description,
            image: newItem.image,
          };

    let updatedCategory;
    if (editingItem) {
      updatedCategory = (libraryData?.[activeTab] || []).map((i) =>
        i.id === editingItem.id ? { ...item, id: i.id } : i
      );
    } else {
      updatedCategory = [
        ...(libraryData?.[activeTab] || []),
        { ...item, id: Date.now() },
      ];
    }

    updateSessionState({
      library: { ...libraryData, [activeTab]: updatedCategory },
    });
    setNewItem(activeTab === 'bestiary' ? EMPTY_CREATURE : EMPTY_ENTRY);
    setIsAdding(false);
    setEditingItem(null);
  };

  // --- Deletar (só mestre) ---
  const handleDeleteItem = (e, id) => {
    e.stopPropagation();
    if (mode !== 'master') return;
    if (!confirm('Apagar este registro permanentemente?')) return;
    const updatedCategory = (libraryData?.[activeTab] || []).filter(
      (i) => i.id !== id
    );
    updateSessionState({
      library: { ...libraryData, [activeTab]: updatedCategory },
    });
    if (detailItem?.id === id) setDetailItem(null);
  };

  // --- Abrir formulário de edição ---
  const startAdding = () => {
    setNewItem(
      activeTab === 'bestiary' ? { ...EMPTY_CREATURE } : { ...EMPTY_ENTRY }
    );
    setEditingItem(null);
    setIsAdding(true);
  };

  const startEditing = (item) => {
    if (!canEdit) {
      setDetailItem(item);
      return;
    }
    setNewItem(item);
    setEditingItem(item);
    setIsAdding(true);
  };

  // ─────────────────────────────────────────────
  //  FORMULÁRIO DE ADIÇÃO / EDIÇÃO
  // ─────────────────────────────────────────────
  const renderForm = () => (
    <div
      className={
        'bg-slate-900 border-2 border-amber-500/20 rounded-[3rem] p-10 max-w-2xl mx-auto animate-zoom-in shadow-2xl'
      }
    >
      {[
        <h3
          className={
            'text-amber-500 font-black uppercase tracking-widest mb-8 text-center'
          }
        >
          {editingItem
            ? '✏️ Editar Registro'
            : activeTab === 'bestiary' || activeTab === 'animals'
              ? '🐾 Nova Criatura'
              : '📝 Novo Registro'}
        </h3>,
        <div className={'space-y-5'}>
          {[
            <div>
              {[
                <label
                  className={
                    'text-[9px] text-slate-500 font-black uppercase mb-2 block'
                  }
                >
                  {'Nome'}
                </label>,
                <input
                  value={newItem.name || ''}
                  onChange={(e) =>
                    setNewItem({
                      ...newItem,
                      name: e.target.value,
                      title: e.target.value,
                    })
                  }
                  className={
                    'w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white outline-none focus:border-amber-500/50'
                  }
                />,
              ]}
            </div>,

            <div>
              {[
                <label
                  className={
                    'text-[9px] text-slate-500 font-black uppercase mb-2 block'
                  }
                >
                  {'Link da Imagem (URL ou Drive)'}
                </label>,
                <input
                  value={newItem.image || ''}
                  onChange={(e) =>
                    setNewItem({
                      ...newItem,
                      image: parseImageUrl(e.target.value),
                    })
                  }
                  placeholder={'https://... ou ID do Drive'}
                  className={
                    'w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white outline-none focus:border-amber-500/50 font-mono'
                  }
                />,
              ]}
            </div>,

            // CAMPOS EXCLUSIVOS DO BESTIÁRIO E GLOSSÁRIO
            (activeTab === 'bestiary' || activeTab === 'animals') && (
              <div className={'grid grid-cols-2 gap-4'}>
                {[
                  <div>
                    {[
                      <label
                        className={
                          'text-[9px] text-slate-500 font-black uppercase mb-2 block'
                        }
                      >
                        {'Tipo (ex: Besta, Morto-vivo)'}
                      </label>,
                      <input
                        value={newItem.type || ''}
                        onChange={(e) =>
                          setNewItem({ ...newItem, type: e.target.value })
                        }
                        className={
                          'w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white outline-none focus:border-amber-500/50'
                        }
                      />,
                    ]}
                  </div>,
                  <div>
                    {[
                      <label
                        className={
                          'text-[9px] text-slate-500 font-black uppercase mb-2 block'
                        }
                      >
                        {'CR / Nível de Desafio'}
                      </label>,
                      <input
                        value={newItem.cr || ''}
                        onChange={(e) =>
                          setNewItem({ ...newItem, cr: e.target.value })
                        }
                        placeholder={'1/2, 1, 5...'}
                        className={
                          'w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white outline-none focus:border-amber-500/50'
                        }
                      />,
                    ]}
                  </div>,
                  <div>
                    {[
                      <label
                        className={
                          'text-[9px] text-slate-500 font-black uppercase mb-2 block'
                        }
                      >
                        {'PV (Pontos de Vida)'}
                      </label>,
                      <input
                        value={newItem.hp || ''}
                        onChange={(e) =>
                          setNewItem({ ...newItem, hp: e.target.value })
                        }
                        placeholder={'ex: 52 (8d10+8)'}
                        className={
                          'w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white outline-none focus:border-amber-500/50'
                        }
                      />,
                    ]}
                  </div>,
                  <div>
                    {[
                      <label
                        className={
                          'text-[9px] text-slate-500 font-black uppercase mb-2 block'
                        }
                      >
                        {'CA (Classe de Armadura)'}
                      </label>,
                      <input
                        value={newItem.ca || ''}
                        onChange={(e) =>
                          setNewItem({ ...newItem, ca: e.target.value })
                        }
                        placeholder={'ex: 13 (couro natural)'}
                        className={
                          'w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white outline-none focus:border-amber-500/50'
                        }
                      />,
                    ]}
                  </div>,
                ]}
              </div>
            ),

            <div>
              {[
                <label
                  className={
                    'text-[9px] text-slate-500 font-black uppercase mb-2 block'
                  }
                >
                  {activeTab === 'bestiary'
                    ? 'Habilidades, Comportamento & Lore'
                    : activeTab === 'animals'
                      ? 'Comportamento, Habitat & Curiosidades'
                      : 'Descrição / Lore'}
                </label>,
                <textarea
                  value={newItem.description || ''}
                  onChange={(e) =>
                    setNewItem({ ...newItem, description: e.target.value })
                  }
                  className={
                    'w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 outline-none focus:border-amber-500/50 h-48 resize-none'
                  }
                />,
              ]}
            </div>,

            <div className={'flex gap-4 pt-4'}>
              {[
                <button
                  onClick={() => {
                    setIsAdding(false);
                    setEditingItem(null);
                  }}
                  className={
                    'flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest transition-all'
                  }
                >
                  {'Cancelar'}
                </button>,
                <button
                  onClick={handleSaveItem}
                  className={
                    'flex-1 bg-amber-600 hover:bg-amber-500 text-slate-900 font-black py-4 rounded-2xl uppercase text-[10px] tracking-widest transition-all shadow-xl'
                  }
                >
                  {'Salvar Registro'}
                </button>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
    </div>
  );

  // ─────────────────────────────────────────────
  //  CARD DE CRIATURA (Bestiário)
  // ─────────────────────────────────────────────
  const renderBestiaryCard = (item) => (
    <div
      key={item.id}
      onClick={() => setDetailItem(item)}
      className={
        'group bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-xl transition-all hover:border-amber-500/40 hover:-translate-y-2 cursor-pointer flex flex-col'
      }
    >
      {[
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (item.image) setZoomImage(item.image);
          }}
          className={
            'relative h-48 bg-slate-950 overflow-hidden cursor-zoom-in group/img'
          }
        >
          {[
            item.image ? (
              <img loading="lazy" decoding="async"
                src={item.image}
                className={
                  'w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110'
                }
                alt={item.name}
              />
            ) : (
              <div
                className={
                  'w-full h-full flex items-center justify-center opacity-20'
                }
              >
                <span className={'text-6xl'}>{'🐾'}</span>
              </div>
            ),
            item.image && (
              <div
                className={
                  'absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity'
                }
              >
                <span>{'🔍'}</span>
              </div>
            ),
            // Badge de CR
            item.cr && (
              <div
                className={
                  'absolute top-4 left-4 bg-amber-600 text-slate-900 font-black text-[9px] uppercase px-3 py-1 rounded-xl shadow-lg'
                }
              >{`CR ${item.cr}`}</div>
            ),
            // Botão deletar (só mestre)
            mode === 'master' && (
              <button
                onClick={(e) => handleDeleteItem(e, item.id)}
                className={
                  'absolute top-4 right-4 w-10 h-10 bg-red-900/80 backdrop-blur-md rounded-xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all border border-red-500/50'
                }
              >
                {'🗑️'}
              </button>
            ),
          ]}
        </div>,
        <div className={'p-6 flex-grow flex flex-col gap-3'}>
          {[
            <h4
              className={
                'text-lg font-black uppercase text-amber-500 tracking-tighter'
              }
            >
              {item.name}
            </h4>,
            item.type && (
              <span
                className={
                  'text-[9px] font-bold text-slate-500 uppercase tracking-widest border border-slate-800 px-3 py-1 rounded-full self-start'
                }
              >
                {item.type}
              </span>
            ),
            // PV + CA
            (item.hp || item.ca) && (
              <div className={'flex gap-3'}>
                {[
                  item.hp && (
                    <div
                      className={
                        'bg-red-950/50 border border-red-900/50 rounded-xl px-3 py-2 flex items-center gap-2'
                      }
                    >
                      {[
                        <span className={'text-red-400 text-xs'}>{'❤️'}</span>,
                        <span className={'text-red-400 font-black text-xs'}>
                          {item.hp}
                        </span>,
                      ]}
                    </div>
                  ),
                  item.ca && (
                    <div
                      className={
                        'bg-blue-950/50 border border-blue-900/50 rounded-xl px-3 py-2 flex items-center gap-2'
                      }
                    >
                      {[
                        <span className={'text-blue-400 text-xs'}>{'🛡️'}</span>,
                        <span className={'text-blue-400 font-black text-xs'}>
                          {item.ca}
                        </span>,
                      ]}
                    </div>
                  ),
                ]}
              </div>
            ),
            <p
              className={
                'text-xs text-slate-500 line-clamp-2 italic leading-relaxed mt-auto'
              }
            >
              {item.description}
            </p>,
          ]}
        </div>,
      ]}
    </div>
  );

  // ─────────────────────────────────────────────
  //  CARD GENÉRICO (characters, books)
  // ─────────────────────────────────────────────
  const renderGenericCard = (item) => (
    <div
      key={item.id}
      onClick={() =>
        mode === 'master' ? startEditing(item) : setDetailItem(item)
      }
      className={
        'group bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-xl transition-all hover:border-amber-500/30 hover:-translate-y-2 cursor-pointer flex flex-col'
      }
    >
      {[
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (item.image) setZoomImage(item.image);
          }}
          className={
            'relative h-56 bg-slate-950 overflow-hidden cursor-zoom-in group/img'
          }
        >
          {[
            item.image ? (
              <img loading="lazy" decoding="async"
                src={item.image}
                className={
                  'w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110'
                }
                alt={item.name || item.title}
              />
            ) : (
              <div
                className={
                  'w-full h-full flex items-center justify-center opacity-20'
                }
              >
                <span className={'text-5xl'}>{activeCat.icon}</span>
              </div>
            ),
            item.image && (
              <div
                className={
                  'absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity'
                }
              >
                <span>{'🔍'}</span>
              </div>
            ),
            mode === 'master' && (
              <button
                onClick={(e) => handleDeleteItem(e, item.id)}
                className={
                  'absolute top-4 right-4 w-10 h-10 bg-red-900/80 backdrop-blur-md rounded-xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all border border-red-500/50'
                }
              >
                {'🗑️'}
              </button>
            ),
          ]}
        </div>,
        <div className={'p-8 flex-grow flex flex-col'}>
          {[
            <h4
              className={
                'text-lg font-black uppercase text-amber-500 tracking-tighter mb-4'
              }
            >
              {item.name || item.title}
            </h4>,
            <p
              className={
                'text-xs text-slate-400 line-clamp-4 leading-relaxed italic'
              }
            >
              {item.description}
            </p>,
            <div className={'mt-auto pt-6 flex justify-end'}>
              {[
                <span
                  className={
                    'text-[8px] font-black text-slate-600 uppercase tracking-widest group-hover:text-amber-500 transition-colors'
                  }
                >
                  {mode === 'master'
                    ? 'Clique para editar →'
                    : 'Consultar detalhes'}
                </span>,
              ]}
            </div>,
          ]}
        </div>,
      ]}
    </div>
  );

  // ─────────────────────────────────────────────
  //  MODAL DE DETALHE (leitura pura)
  // ─────────────────────────────────────────────
  const renderDetailModal = () => {
    if (!detailItem) return null;
    const isBeast = activeTab === 'bestiary' || activeTab === 'animals';
    return (
      <div
        onClick={() => setDetailItem(null)}
        className={
          'fixed inset-0 z-[300] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6 animate-fade-in'
        }
      >
        {[
          <div
            onClick={(e) => e.stopPropagation()}
            className={
              'bg-slate-900 border border-slate-800 rounded-[3rem] max-w-xl w-full shadow-3xl overflow-hidden animate-zoom-in'
            }
          >
            {[
              detailItem.image && (
                <div className={'h-64 overflow-hidden'}>
                  {[
                    <img loading="lazy" decoding="async"
                      src={detailItem.image}
                      className={'w-full h-full object-cover'}
                      alt={detailItem.name}
                    />,
                  ]}
                </div>
              ),
              <div className={'p-10 space-y-6'}>
                {[
                  <div className={'flex justify-between items-start'}>
                    {[
                      <div>
                        {[
                          isBeast && detailItem.type && (
                            <p
                              className={
                                'text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1'
                              }
                            >
                              {detailItem.type}
                            </p>
                          ),
                          <h3
                            className={
                              'text-2xl font-black uppercase text-amber-500 tracking-tighter'
                            }
                          >
                            {detailItem.name || detailItem.title}
                          </h3>,
                        ]}
                      </div>,
                      <button
                        onClick={() => setDetailItem(null)}
                        className={'text-slate-600 hover:text-white text-3xl'}
                      >
                        {'×'}
                      </button>,
                    ]}
                  </div>,
                  isBeast &&
                    (detailItem.hp || detailItem.ca || detailItem.cr) && (
                      <div className={'flex gap-4 flex-wrap'}>
                        {[
                          detailItem.cr && (
                            <div
                              className={
                                'bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 text-center'
                              }
                            >
                              {[
                                <p
                                  className={
                                    'text-[8px] text-amber-500 font-black uppercase'
                                  }
                                >
                                  {'CR'}
                                </p>,
                                <p
                                  className={
                                    'text-amber-500 font-black text-lg'
                                  }
                                >
                                  {detailItem.cr}
                                </p>,
                              ]}
                            </div>
                          ),
                          detailItem.hp && (
                            <div
                              className={
                                'bg-red-950/50 border border-red-900 rounded-2xl px-4 py-3 text-center'
                              }
                            >
                              {[
                                <p
                                  className={
                                    'text-[8px] text-red-400 font-black uppercase'
                                  }
                                >
                                  {'PV'}
                                </p>,
                                <p
                                  className={'text-red-400 font-black text-lg'}
                                >
                                  {detailItem.hp}
                                </p>,
                              ]}
                            </div>
                          ),
                          detailItem.ca && (
                            <div
                              className={
                                'bg-blue-950/50 border border-blue-900 rounded-2xl px-4 py-3 text-center'
                              }
                            >
                              {[
                                <p
                                  className={
                                    'text-[8px] text-blue-400 font-black uppercase'
                                  }
                                >
                                  {'CA'}
                                </p>,
                                <p
                                  className={'text-blue-400 font-black text-lg'}
                                >
                                  {detailItem.ca}
                                </p>,
                              ]}
                            </div>
                          ),
                        ]}
                      </div>
                    ),
                  detailItem.description && (
                    <p
                      className={
                        'text-sm text-slate-300 leading-relaxed whitespace-pre-wrap'
                      }
                    >
                      {detailItem.description}
                    </p>
                  ),
                  // Editar (canEdit)
                  canEdit && (
                    <button
                      onClick={() => {
                        setDetailItem(null);
                        startEditing(detailItem);
                      }}
                      className={
                        'w-full bg-amber-600 hover:bg-amber-500 text-slate-900 font-black py-3 rounded-2xl uppercase text-[10px] tracking-widest transition-all mt-4'
                      }
                    >
                      {'✏️ Editar'}
                    </button>
                  ),
                ]}
              </div>,
            ]}
          </div>,
        ]}
      </div>
    );
  };

  // ─────────────────────────────────────────────
  //  RENDER PRINCIPAL
  // ─────────────────────────────────────────────
  return (
    <div
      className={
        'fixed inset-0 z-[200] bg-slate-950/95 backdrop-blur-2xl flex flex-col p-6 animate-fade-in text-slate-100 overflow-hidden'
      }
    >
      {[
        <header
          key={'lib-header'}
          className={
            'max-w-6xl mx-auto w-full flex flex-col md:flex-row justify-between items-center gap-6 mb-10 pb-8 border-b border-slate-800'
          }
        >
          {[
            <div className={'flex items-center gap-6'}>
              {[
                <button
                  onClick={onBack}
                  className={
                    'w-12 h-12 bg-slate-900 border border-slate-700 rounded-2xl flex items-center justify-center text-xl hover:bg-slate-800 hover:border-amber-500/50 transition-all shadow-lg'
                  }
                >
                  {'⬅️'}
                </button>,
                <div>
                  {[
                    <h2
                      className={
                        'text-3xl font-black italic uppercase tracking-tighter bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent'
                      }
                    >
                      {'📚 Grande Biblioteca'}
                    </h2>,
                    <p
                      className={
                        'text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1'
                      }
                    >
                      {mode === 'master'
                        ? '📜 Modo de Arquivista (Mestre)'
                        : '📖 Consulta de Viajante'}
                    </p>,
                  ]}
                </div>,
              ]}
            </div>,
            <div
              className={
                'flex bg-slate-900/50 p-1.5 rounded-3xl border border-slate-800 gap-1 flex-wrap justify-center'
              }
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveTab(cat.id);
                    setIsAdding(false);
                    setEditingItem(null);
                    setDetailItem(null);
                  }}
                  className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === cat.id ? 'bg-amber-600 text-slate-900 shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {[
                    <span className={'text-base'}>{cat.icon}</span>,
                    cat.label,
                    !cat.masterOnly && (
                      <span
                        className={
                          'text-[8px] bg-emerald-600/20 text-emerald-400 px-2 py-0.5 rounded-full'
                        }
                      >
                        {'Todos'}
                      </span>
                    ),
                  ]}
                </button>
              ))}
            </div>,
          ]}
        </header>,

        <div
          key={'lib-top-bar'}
          className={'max-w-6xl mx-auto w-full flex gap-4 mb-8'}
        >
          {[
            <div className={'relative flex-grow'}>
              {[
                <span
                  className={
                    'absolute left-5 top-1/2 -translate-y-1/2 text-slate-500'
                  }
                >
                  {'🔍'}
                </span>,
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={'Buscar na biblioteca...'}
                  className={
                    'w-full bg-slate-900 border border-slate-800 rounded-[2rem] pl-14 pr-6 py-4 text-xs text-white outline-none focus:border-amber-500/40 transition-all'
                  }
                />,
              ]}
            </div>,
            // Botão visível se: mestre em qualquer aba, OU jogador na aba bestiary
            !isAdding && canEdit && (
              <button
                onClick={startAdding}
                className={
                  'bg-amber-600 hover:bg-amber-500 text-slate-900 px-8 rounded-[2rem] font-black uppercase text-[10px] tracking-widest transition-all shadow-lg whitespace-nowrap'
                }
              >
                {activeTab === 'bestiary'
                  ? '🐾 + Adicionar Monstro'
                  : activeTab === 'animals'
                    ? '🐾 + Adicionar Animal'
                    : '+ Adicionar'}
              </button>
            ),
          ]}
        </div>,

        // BARRA DE FILTROS (Exibida apenas nas abas bestiary e animals se não estiver editando/adicionando)
        !isAdding && (activeTab === 'bestiary' || activeTab === 'animals') && (
          <div
            key={'lib-filter-bar'}
            className={
              'max-w-6xl mx-auto w-full flex flex-wrap gap-4 mb-8 bg-slate-900/40 p-4 rounded-[2rem] border border-slate-900/60 items-end justify-between animate-fade-in'
            }
          >
            {[
              <div className={'flex flex-wrap gap-4 items-center'}>
                {[
                  <div className={'flex flex-col gap-1.5'}>
                    {[
                      <span
                        className={
                          'text-[8px] font-black text-slate-500 uppercase tracking-widest pl-2'
                        }
                      >
                        {'Filtrar por Tipo'}
                      </span>,
                      <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className={
                          'bg-slate-950 border border-slate-800 text-xs text-slate-300 px-4 py-2.5 rounded-xl outline-none focus:border-amber-500/50 cursor-pointer'
                        }
                      >
                        {[
                          <option key={'all-types'} value={'all'}>
                            {'🐾 Todos os Tipos'}
                          </option>,
                          ...uniqueTypes.map((t) => (
                            <option key={`type-${t}`} value={t}>
                              {t}
                            </option>
                          )),
                        ]}
                      </select>,
                    ]}
                  </div>,

                  <div className={'flex flex-col gap-1.5'}>
                    {[
                      <span
                        className={
                          'text-[8px] font-black text-slate-500 uppercase tracking-widest pl-2'
                        }
                      >
                        {'Nível de Desafio (CR)'}
                      </span>,
                      <select
                        value={selectedCR}
                        onChange={(e) => setSelectedCR(e.target.value)}
                        className={
                          'bg-slate-950 border border-slate-800 text-xs text-slate-300 px-4 py-2.5 rounded-xl outline-none focus:border-amber-500/50 cursor-pointer'
                        }
                      >
                        {[
                          <option key={'all-crs'} value={'all'}>
                            {'👹 Todos os Desafios'}
                          </option>,
                          ...uniqueCRs.map((cr) => (
                            <option
                              key={`cr-${cr}`}
                              value={cr}
                            >{`CR ${cr}`}</option>
                          )),
                        ]}
                      </select>,
                    ]}
                  </div>,
                ]}
              </div>,

              <div className={'flex flex-col gap-1.5'}>
                {[
                  <span
                    className={
                      'text-[8px] font-black text-slate-500 uppercase tracking-widest pl-2'
                    }
                  >
                    {'Ordenar por'}
                  </span>,
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className={
                      'bg-slate-950 border border-slate-800 text-xs text-slate-300 px-4 py-2.5 rounded-xl outline-none focus:border-amber-500/50 cursor-pointer'
                    }
                  >
                    {[
                      <option value={'name-asc'}>{'🔤 Nome (A-Z)'}</option>,
                      <option value={'ca-desc'}>{'🛡️ CA (Maior)'}</option>,
                      <option value={'ca-asc'}>{'🛡️ CA (Menor)'}</option>,
                      <option value={'hp-desc'}>{'❤️ Vida (Maior)'}</option>,
                      <option value={'hp-asc'}>{'❤️ Vida (Menor)'}</option>,
                      <option value={'cr-desc'}>{'👹 CR (Maior)'}</option>,
                      <option value={'cr-asc'}>{'👹 CR (Menor)'}</option>,
                    ]}
                  </select>,
                ]}
              </div>,
            ]}
          </div>
        ),

        <div
          key={'lib-content'}
          className={
            'max-w-6xl mx-auto w-full flex-grow overflow-y-auto pr-4 custom-scrollbar'
          }
        >
          {isAdding ? (
            renderForm()
          ) : currentItems.length === 0 ? (
            <div
              className={
                'h-64 flex flex-col items-center justify-center text-slate-700 italic gap-4'
              }
            >
              {[
                <span className={'text-6xl'}>{'🕯️'}</span>,
                <p>{'Nenhum registro encontrado nestas prateleiras...'}</p>,
              ]}
            </div>
          ) : (
            <div
              className={
                'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-32'
              }
            >
              {currentItems.map((item) =>
                activeTab === 'bestiary' || activeTab === 'animals'
                  ? renderBestiaryCard(item)
                  : renderGenericCard(item)
              )}
            </div>
          )}
        </div>,

        // MODAL DETALHE
        renderDetailModal(),

        // ZOOM DE IMAGEM
        zoomImage && (
          <div
            onClick={() => setZoomImage(null)}
            className={
              'fixed inset-0 z-[1000] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-12 animate-fade-in cursor-zoom-out'
            }
          >
            {[
              <div
                className={
                  'relative max-w-5xl max-h-full flex items-center justify-center animate-zoom-in'
                }
              >
                {[
                  <img loading="lazy" decoding="async"
                    src={zoomImage}
                    className={
                      'max-w-full max-h-[85vh] rounded-3xl shadow-2xl border-4 border-white/5 object-contain'
                    }
                    onClick={(e) => e.stopPropagation()}
                  />,
                  <button
                    onClick={() => setZoomImage(null)}
                    className={
                      'absolute -top-6 -right-6 w-14 h-14 bg-white text-slate-900 rounded-2xl flex items-center justify-center text-4xl font-light hover:bg-red-500 hover:text-white transition-all shadow-2xl'
                    }
                  >
                    {'×'}
                  </button>,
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
export const LibraryView = React.memo(LibraryViewBase);
