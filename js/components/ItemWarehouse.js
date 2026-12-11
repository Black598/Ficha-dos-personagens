import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import React from 'react';
// js/components/ItemWarehouse.js
import { AudioManager } from '../AudioManager.js';
import { parseImageUrl } from '../utils.js';
import { getItemImage } from '../itemIcons.js';
import { generateItemIcon, withItemIconUrl } from '../itemIconGenerator.js';

const { useState, useEffect } = React;

const RARITY_COLORS = {
  comum: 'border-slate-700 text-slate-300 bg-slate-900/60',
  incomum: 'border-emerald-500/50 text-emerald-400 bg-emerald-950/30',
  raro: 'border-blue-500/50 text-blue-400 bg-blue-950/30',
  'muito-raro': 'border-purple-500/50 text-purple-400 bg-purple-950/30',
  lendario:
    'border-amber-500/70 text-amber-400 bg-amber-950/40 shadow-amber-500/20 shadow-lg',
};

const DEFAULT_WAREHOUSE_ITEMS = [
  {
    id: 'wh-pot-heal',
    name: 'Poção de Cura',
    type: 'pocao',
    rarity: 'comum',
    icon: getItemImage('Poção de Cura'),
    iconUrl: getItemImage('Poção de Cura'),
    imageUrl:
      'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?w=150',
    description:
      'Um líquido vermelho cintilante. Restaura 2d4 + 2 Pontos de Vida ao ser ingerido.',
    value: '50 PO',
    weight: '0.5 lb',
  },
  {
    id: 'wh-pot-heal-greater',
    name: 'Poção de Cura Maior',
    type: 'pocao',
    rarity: 'incomum',
    icon: getItemImage('Poção de Cura Maior'),
    iconUrl: getItemImage('Poção de Cura Maior'),
    imageUrl: 'https://images.unsplash.com/photo-1546554137-f86b9593a222?w=150',
    description: 'Restaura 4d4 + 4 Pontos de Vida ao ser bebida.',
    value: '150 PO',
    weight: '0.5 lb',
  },
  {
    id: 'wh-sword-flame',
    name: 'Espada Longa Flamejante (+1)',
    type: 'arma',
    rarity: 'raro',
    icon: getItemImage('Espada Longa Flamejante'),
    iconUrl: getItemImage('Espada Longa Flamejante'),
    imageUrl:
      'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?w=150',
    description:
      '+1 no ataque e dano. Ao pronunciar a palavra de comando, a lâmina irrompe em chamas causando +2d6 de dano de fogo.',
    value: '1.200 PO',
    weight: '3 lb',
  },
  {
    id: 'wh-boots-elven',
    name: 'Botas Élficas',
    type: 'acessorio',
    rarity: 'incomum',
    icon: getItemImage('Botas Élficas'),
    iconUrl: getItemImage('Botas Élficas'),
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150',
    description:
      'Seus passos não fazem som algum. Você tem vantagem em testes de Destreza (Furtividade) que dependam de silêncio.',
    value: '400 PO',
    weight: '1 lb',
  },
  {
    id: 'wh-ring-protection',
    name: 'Anel de Proteção',
    type: 'acessorio',
    rarity: 'raro',
    icon: getItemImage('Anel de Proteção'),
    iconUrl: getItemImage('Anel de Proteção'),
    imageUrl: '',
    description:
      'Concede +1 de bônus na Classe de Armadura (CA) e em todas as jogadas de proteção (Saving Throws).',
    value: '800 PO',
    weight: '0.1 lb',
  },
  {
    id: 'wh-scroll-fireball',
    name: 'Pergaminho de Bola de Fogo',
    type: 'pergaminho',
    rarity: 'incomum',
    icon: getItemImage('Pergaminho de Bola de Fogo'),
    iconUrl: getItemImage('Pergaminho de Bola de Fogo'),
    imageUrl: '',
    description:
      'Permite conjurar a magia Bola de Fogo de 3º círculo (8d6 de dano de fogo em raio de 6m, CD 15).',
    value: '250 PO',
    weight: '0.1 lb',
  },
  {
    id: 'wh-shield-sentinel',
    name: 'Escudo Sentinela',
    type: 'armadura',
    rarity: 'incomum',
    icon: getItemImage('Escudo Sentinela'),
    iconUrl: getItemImage('Escudo Sentinela'),
    imageUrl: '',
    description:
      'Concede vantagem em testes de Iniciativa e em testes de Sabedoria (Percepção).',
    value: '500 PO',
    weight: '6 lb',
  },
  {
    id: 'wh-pouch-gold',
    name: 'Bolsa de Ouro (100 PO)',
    type: 'ouro',
    rarity: 'comum',
    icon: getItemImage('Ouro'),
    iconUrl: getItemImage('Ouro'),
    imageUrl: '',
    description: 'Uma bolsa de couro contendo 100 moedas de ouro cunhadas.',
    value: '100 PO',
    weight: '2 lb',
  },
];

function ItemWarehouseBase({ campaignId, allCharacters = [], onBack }) {
  const [items, setItems] = useState(DEFAULT_WAREHOUSE_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [targetHero, setTargetHero] = useState('all');
  const [isCreatingModal, setIsCreatingModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('arma');
  const [formRarity, setFormRarity] = useState('comum');
  const [formIcon, setFormIcon] = useState(getItemImage('Espada'));
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formValue, setFormValue] = useState('');
  const [formWeight, setFormWeight] = useState('');

  const playerCharacters = allCharacters.filter(
    (c) => c.name.toLowerCase() !== 'mestre' && !c.pendingDeletion
  );

  // Sincroniza itens do Armazém da Campanha no Firestore
  useEffect(() => {
    if (!campaignId) return;
    const db = firebase.firestore();
    const unsub = db
      .collection('artifacts')
      .doc(campaignId)
      .collection('public')
      .doc('data')
      .collection('global')
      .doc('itemWarehouse')
      .onSnapshot((doc) => {
        if (
          doc.exists &&
          Array.isArray(doc.data()?.items) &&
          doc.data().items.length > 0
        ) {
          setItems(doc.data().items);
        } else {
          setItems(DEFAULT_WAREHOUSE_ITEMS);
        }
      });
    return () => unsub();
  }, [campaignId]);

  const handleSaveItemsToDb = async (newItems) => {
    try {
      await firebase
        .firestore()
        .collection('artifacts')
        .doc(campaignId)
        .collection('public')
        .doc('data')
        .collection('global')
        .doc('itemWarehouse')
        .set({ items: newItems });
      setItems(newItems);
    } catch (e) {
      console.error('Erro ao salvar armazém:', e);
      alert('Erro ao salvar no banco: ' + e.message);
    }
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormName('');
    setFormType('arma');
    setFormRarity('comum');
    setFormIcon(getItemImage('Espada'));
    setFormImageUrl('');
    setFormDesc('');
    setFormValue('50 PO');
    setFormWeight('1 lb');
    setIsCreatingModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormType(item.type || 'outro');
    setFormRarity(item.rarity || 'comum');
    setFormIcon(item.icon || getItemImage(item.name));
    setFormImageUrl(item.imageUrl || '');
    setFormDesc(item.description || '');
    setFormValue(item.value || '');
    setFormWeight(item.weight || '');
    setIsCreatingModal(true);
  };

  const handleSaveForm = async () => {
    if (!formName.trim()) {
      alert('Preencha o nome do item!');
      return;
    }

    const iconUrl =
      editingItem?.iconUrl ||
      (await generateItemIcon({
        itemName: formName.trim(),
        description: formDesc.trim(),
        category: formType,
      }));
    const newItemData = {
      id: editingItem ? editingItem.id : 'item-' + Date.now(),
      name: formName.trim(),
      type: formType,
      rarity: formRarity,
      icon: getItemImage({ name: formName.trim(), iconUrl }),
      iconUrl,
      imageUrl: formImageUrl.trim() ? parseImageUrl(formImageUrl.trim()) : '',
      description: formDesc.trim(),
      value: formValue.trim(),
      weight: formWeight.trim(),
    };

    let updatedList;
    if (editingItem) {
      updatedList = items.map((it) =>
        it.id === editingItem.id ? newItemData : it
      );
    } else {
      updatedList = [newItemData, ...items];
    }

    await handleSaveItemsToDb(updatedList);
    setIsCreatingModal(false);
    AudioManager.play('sparkle');
  };

  const handleDeleteItem = async (itemId) => {
    if (!confirm('Deseja realmente remover este item do armazém da campanha?'))
      return;
    const updated = items.filter((it) => it.id !== itemId);
    await handleSaveItemsToDb(updated);
  };

  // Função de enviar item para inventário de um jogador ou todos
  const handleSendItemToHero = async (item, targetName) => {
    const itemTag = withItemIconUrl(
      item.name,
      item.iconUrl || getItemImage(item)
    );

    const targets =
      targetName === 'all'
        ? playerCharacters
        : playerCharacters.filter(
            (c) => c.name.toLowerCase() === targetName.toLowerCase()
          );

    if (targets.length === 0) {
      alert('Nenhum personagem selecionado para receber o item!');
      return;
    }

    for (const char of targets) {
      const currentInvString =
        char.sheetData?.outros?.['Equipamento'] ||
        char.sheetData?.inventario ||
        '';
      const invItems = currentInvString
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s && s !== '-');
      invItems.push(itemTag);
      const newInvString = invItems.join(', ');

      // Atualiza no Firestore do personagem
      if (
        char.sheetData?.outros &&
        char.sheetData.outros['Equipamento'] !== undefined
      ) {
        const newSheet = {
          ...char.sheetData,
          outros: { ...char.sheetData.outros, Equipamento: newInvString },
        };
        await firebase
          .firestore()
          .collection('artifacts')
          .doc(campaignId)
          .collection('public')
          .doc('data')
          .collection('characters')
          .doc(char.name)
          .set({ sheetData: newSheet }, { merge: true });
      } else {
        await firebase
          .firestore()
          .collection('artifacts')
          .doc(campaignId)
          .collection('public')
          .doc('data')
          .collection('characters')
          .doc(char.name)
          .set({ sheetData: { inventario: newInvString } }, { merge: true });
      }
    }

    AudioManager.play('loot');
    alert(
      targetName === 'all'
        ? `🎉 "${item.name}" foi enviado para a mochila de TODOS os heróis!`
        : `🎁 "${item.name}" foi entregue no inventário de ${targetName}!`
    );
  };

  const filteredItems = items.filter((it) => {
    const matchesCategory =
      selectedCategory === 'todos' || it.type === selectedCategory;
    const matchesSearch =
      it.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (it.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div
      className={
        'fixed inset-0 z-[500] bg-slate-950 flex flex-col animate-fade-in text-white overflow-hidden'
      }
    >
      {[
        <header
          className={
            'px-6 py-4 bg-slate-900/90 border-b border-amber-500/30 backdrop-blur-md flex flex-wrap items-center justify-between gap-4 shrink-0 shadow-2xl'
          }
        >
          {[
            <div className={'flex items-center gap-4'}>
              {[
                <button
                  onClick={onBack}
                  className={
                    'px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all text-xs font-black uppercase flex items-center gap-1.5'
                  }
                >
                  {['←', 'Voltar']}
                </button>,
                <div className={'flex items-center gap-2.5'}>
                  {[
                    <span className={'text-2xl'}>{'📦'}</span>,
                    <div>
                      {[
                        <h2
                          className={
                            'text-base md:text-lg font-black uppercase tracking-tight text-white leading-tight'
                          }
                        >
                          {'Armazém & Arsenal do Mestre'}
                        </h2>,
                        <p
                          className={
                            'text-[9px] text-amber-400 font-bold uppercase tracking-widest'
                          }
                        >
                          {
                            'Gerenciador de Itens, Imagens e Envio Direto aos Heróis'
                          }
                        </p>,
                      ]}
                    </div>,
                  ]}
                </div>,
              ]}
            </div>,

            <div className={'flex items-center gap-3'}>
              {[
                <button
                  onClick={handleOpenCreate}
                  className={
                    'px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95'
                  }
                >
                  {['+ ', 'Criar Novo Item']}
                </button>,
                <button
                  onClick={() => handleSaveItemsToDb(DEFAULT_WAREHOUSE_ITEMS)}
                  className={
                    'text-[9px] text-slate-500 hover:text-slate-300 uppercase font-bold'
                  }
                >
                  {'Padrões'}
                </button>,
              ]}
            </div>,
          ]}
        </header>,

        <div
          className={
            'px-6 py-3 bg-slate-900/50 border-b border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0'
          }
        >
          {[
            <div
              className={
                'flex items-center gap-1.5 overflow-x-auto w-full md:w-auto custom-scrollbar pb-1 md:pb-0'
              }
            >
              {[
                [
                  { id: 'todos', label: 'Todos', icon: '📦' },
                  { id: 'arma', label: 'Armas', icon: '⚔️' },
                  { id: 'armadura', label: 'Armaduras', icon: '🛡️' },
                  { id: 'pocao', label: 'Poções', icon: '🧪' },
                  { id: 'pergaminho', label: 'Pergaminhos', icon: '📜' },
                  { id: 'acessorio', label: 'Acessórios', icon: '💍' },
                  { id: 'ouro', label: 'Tesouro', icon: '💰' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-1 shrink-0 ${
                      selectedCategory === cat.id
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/50'
                    }`}
                  >
                    {[<span>{cat.icon}</span>, cat.label]}
                  </button>
                )),
              ]}
            </div>,

            <div className={'flex items-center gap-3 w-full md:w-auto'}>
              {[
                <div className={'relative flex-grow md:w-64'}>
                  {[
                    <span
                      className={'absolute left-3 top-2 text-xs text-slate-500'}
                    >
                      {'🔍'}
                    </span>,
                    <input
                      type={'text'}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={'Buscar no armazém...'}
                      className={
                        'w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white outline-none focus:border-amber-500/50'
                      }
                    />,
                  ]}
                </div>,
                <div
                  className={
                    'flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 shrink-0'
                  }
                >
                  {[
                    <span
                      className={
                        'text-[9px] font-black text-slate-400 uppercase tracking-wider'
                      }
                    >
                      {'Destino:'}
                    </span>,
                    <select
                      value={targetHero}
                      onChange={(e) => setTargetHero(e.target.value)}
                      className={
                        'bg-transparent text-amber-400 text-xs font-black uppercase outline-none cursor-pointer'
                      }
                    >
                      {[
                        <option
                          value={'all'}
                          className={'bg-slate-900 text-white'}
                        >
                          {'👥 Todos os Heróis'}
                        </option>,
                        ...playerCharacters.map((c) => (
                          <option
                            key={c.name}
                            value={c.name}
                            className={'bg-slate-900 text-white'}
                          >{`👤 ${c.name}`}</option>
                        )),
                      ]}
                    </select>,
                  ]}
                </div>,
              ]}
            </div>,
          ]}
        </div>,

        <main
          className={
            'flex-grow overflow-y-auto custom-scrollbar p-6 bg-slate-950'
          }
        >
          {[
            <div className={'max-w-7xl mx-auto'}>
              {[
                filteredItems.length === 0 ? (
                  <div className={'text-center py-20 text-slate-600 space-y-2'}>
                    {[
                      <span className={'text-5xl'}>{'📦'}</span>,
                      <p
                        className={
                          'text-sm font-bold uppercase tracking-widest text-slate-500'
                        }
                      >
                        {'Nenhum item encontrado no armazém'}
                      </p>,
                      <p className={'text-xs text-slate-600'}>
                        {
                          "Clique em '+ Criar Novo Item' para cadastrar armas, poções e tesouros."
                        }
                      </p>,
                    ]}
                  </div>
                ) : (
                  <div
                    className={
                      'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
                    }
                  >
                    {filteredItems.map((item) => {
                      const rarityStyle =
                        RARITY_COLORS[item.rarity] || RARITY_COLORS.comum;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-3xl border p-4 flex flex-col justify-between transition-all duration-300 hover:scale-[1.02] hover:border-amber-500/60 shadow-xl relative group ${rarityStyle}`}
                        >
                          {[
                            <div className={'space-y-3'}>
                              {[
                                <div className={'flex items-start gap-3'}>
                                  {[
                                    <div
                                      onClick={() => handleOpenEdit(item)}
                                      className={
                                        'w-14 h-14 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-center overflow-hidden shrink-0 shadow-inner cursor-pointer relative group/img'
                                      }
                                    >
                                      {[
                                        <img loading="lazy" decoding="async"
                                          src={getItemImage(item)}
                                          alt={item.name}
                                          className={
                                            'w-9 h-9 object-contain group-hover/img:scale-110 transition-transform'
                                          }
                                          onError={(event) => {
                                            event.currentTarget.onerror = null;
                                            event.currentTarget.src =
                                              '/icons/bau.webp';
                                          }}
                                        />,
                                        <div
                                          className={
                                            'absolute inset-0 bg-amber-500/30 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity'
                                          }
                                        >
                                          {[
                                            <span
                                              className={
                                                'text-[8px] font-black uppercase text-white'
                                              }
                                            >
                                              {'Mudar'}
                                            </span>,
                                          ]}
                                        </div>,
                                      ]}
                                    </div>,

                                    <div className={'min-w-0 flex-1'}>
                                      {[
                                        <div
                                          className={
                                            'flex items-center justify-between gap-1'
                                          }
                                        >
                                          {[
                                            <span
                                              className={
                                                'text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/40 border border-white/10'
                                              }
                                            >
                                              {item.rarity}
                                            </span>,
                                            item.value && (
                                              <span
                                                className={
                                                  'text-[9px] font-mono text-amber-400 font-bold'
                                                }
                                              >
                                                {item.value}
                                              </span>
                                            ),
                                          ]}
                                        </div>,
                                        <h3
                                          className={
                                            'text-sm font-black text-white uppercase tracking-tight line-clamp-1 mt-1'
                                          }
                                        >
                                          {item.name}
                                        </h3>,
                                        item.weight && (
                                          <p
                                            className={
                                              'text-[8px] text-slate-400 font-mono'
                                            }
                                          >{`Peso: ${item.weight}`}</p>
                                        ),
                                      ]}
                                    </div>,
                                  ]}
                                </div>,

                                // Descrição do Efeito
                                item.description && (
                                  <p
                                    className={
                                      'text-[11px] text-slate-300 leading-relaxed line-clamp-3 bg-black/20 p-2.5 rounded-xl border border-white/5'
                                    }
                                  >
                                    {item.description}
                                  </p>
                                ),
                              ]}
                            </div>,

                            <div
                              className={
                                'mt-4 pt-3 border-t border-white/10 flex flex-col gap-2'
                              }
                            >
                              {[
                                <button
                                  onClick={() =>
                                    handleSendItemToHero(item, targetHero)
                                  }
                                  className={
                                    'w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-1.5 active:scale-95'
                                  }
                                >
                                  {[
                                    <span>
                                      {targetHero === 'all' ? '🎉' : '🎁'}
                                    </span>,
                                    targetHero === 'all'
                                      ? 'Enviar para Todos'
                                      : `Enviar para ${targetHero}`,
                                  ]}
                                </button>,

                                <div
                                  className={
                                    'flex items-center justify-between pt-1'
                                  }
                                >
                                  {[
                                    <button
                                      onClick={() => handleOpenEdit(item)}
                                      className={
                                        'text-[9px] font-black uppercase text-amber-400 hover:text-amber-300 flex items-center gap-1'
                                      }
                                    >
                                      {['✏️', 'Editar / Imagem']}
                                    </button>,
                                    <button
                                      onClick={() => handleDeleteItem(item.id)}
                                      className={
                                        'text-slate-500 hover:text-red-400 text-xs p-1 transition-colors'
                                      }
                                      title={'Excluir item do armazém'}
                                    >
                                      {'🗑️'}
                                    </button>,
                                  ]}
                                </div>,
                              ]}
                            </div>,
                          ]}
                        </div>
                      );
                    })}
                  </div>
                ),
              ]}
            </div>,
          ]}
        </main>,

        // Modal de Criação / Edição de Item com Troca de Imagem
        isCreatingModal && (
          <div
            className={
              'fixed inset-0 z-[600] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4'
            }
          >
            {[
              <div
                className={
                  'bg-slate-900 border border-slate-700 rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl flex flex-col space-y-4 max-h-[95vh] overflow-y-auto custom-scrollbar'
                }
              >
                {[
                  <div
                    className={
                      'flex justify-between items-center border-b border-slate-800 pb-3'
                    }
                  >
                    {[
                      <h3
                        className={
                          'text-base font-black uppercase text-white flex items-center gap-2'
                        }
                      >
                        {[
                          <span>{editingItem ? '✏️' : '✨'}</span>,
                          editingItem
                            ? 'Modificar Item e Imagem'
                            : 'Criar Novo Item para o Armazém',
                        ]}
                      </h3>,
                      <button
                        onClick={() => setIsCreatingModal(false)}
                        className={
                          'text-slate-400 hover:text-white text-lg font-bold'
                        }
                      >
                        {'✕'}
                      </button>,
                    ]}
                  </div>,

                  <div className={'space-y-3'}>
                    {[
                      <div className={'grid grid-cols-4 gap-2'}>
                        {[
                          <div className={'col-span-3 space-y-1'}>
                            {[
                              <label
                                className={
                                  'text-[9px] font-black uppercase text-slate-400'
                                }
                              >
                                {'Nome do Item'}
                              </label>,
                              <input
                                type={'text'}
                                value={formName}
                                onChange={(e) => setFormName(e.target.value)}
                                placeholder={
                                  'Ex: Poção do Gigante, Machado do Carrasco...'
                                }
                                className={
                                  'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-bold outline-none focus:border-amber-500'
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
                                {'Emoji'}
                              </label>,
                              <input
                                type={'text'}
                                value={formIcon}
                                onChange={(e) => setFormIcon(e.target.value)}
                                className={
                                  'w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 text-white text-xs font-bold text-center outline-none focus:border-amber-500'
                                }
                              />,
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div
                        className={
                          'space-y-1 bg-slate-950/60 p-3 rounded-2xl border border-slate-800'
                        }
                      >
                        {[
                          <label
                            className={
                              'text-[9px] font-black uppercase text-amber-400 flex items-center gap-1'
                            }
                          >
                            {[
                              <span>{'🖼️'}</span>,
                              'URL da Imagem do Item (Discord, Imgur, Pinterest, Web)',
                            ]}
                          </label>,
                          <div className={'flex gap-2 items-center'}>
                            {[
                              <input
                                type={'text'}
                                value={formImageUrl}
                                onChange={(e) =>
                                  setFormImageUrl(e.target.value)
                                }
                                placeholder={
                                  'https://exemplo.com/minha-pocao.png'
                                }
                                className={
                                  'flex-grow bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-amber-500'
                                }
                              />,
                              <div
                                className={
                                  'w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0'
                                }
                              >
                                {[
                                  formImageUrl ? (
                                    <img loading="lazy" decoding="async"
                                      src={parseImageUrl(formImageUrl)}
                                      className={'w-full h-full object-cover'}
                                    />
                                  ) : (
                                    <img loading="lazy" decoding="async"
                                      src={getItemImage({
                                        name: formName,
                                        iconUrl: editingItem?.iconUrl,
                                      })}
                                      alt={formName || 'Item'}
                                      className={'w-8 h-8 object-contain'}
                                      onError={(event) => {
                                        event.currentTarget.onerror = null;
                                        event.currentTarget.src =
                                          '/icons/bau.webp';
                                      }}
                                    />
                                  ),
                                ]}
                              </div>,
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div className={'grid grid-cols-2 gap-3'}>
                        {[
                          <div className={'space-y-1'}>
                            {[
                              <label
                                className={
                                  'text-[9px] font-black uppercase text-slate-400'
                                }
                              >
                                {'Tipo de Item'}
                              </label>,
                              <select
                                value={formType}
                                onChange={(e) => setFormType(e.target.value)}
                                className={
                                  'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-bold outline-none'
                                }
                              >
                                {[
                                  <option value={'arma'}>{'⚔️ Arma'}</option>,
                                  <option value={'armadura'}>
                                    {'🛡️ Armadura / Escudo'}
                                  </option>,
                                  <option value={'pocao'}>{'🧪 Poção'}</option>,
                                  <option value={'pergaminho'}>
                                    {'📜 Pergaminho'}
                                  </option>,
                                  <option value={'acessorio'}>
                                    {'💍 Acessório'}
                                  </option>,
                                  <option value={'ouro'}>
                                    {'💰 Tesouro / Ouro'}
                                  </option>,
                                  <option value={'outro'}>{'📦 Outro'}</option>,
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
                                {'Raridade'}
                              </label>,
                              <select
                                value={formRarity}
                                onChange={(e) => setFormRarity(e.target.value)}
                                className={
                                  'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-bold outline-none'
                                }
                              >
                                {[
                                  <option value={'comum'}>{'⚪ Comum'}</option>,
                                  <option value={'incomum'}>
                                    {'🟢 Incomum'}
                                  </option>,
                                  <option value={'raro'}>{'🔵 Raro'}</option>,
                                  <option value={'muito-raro'}>
                                    {'🟣 Muito Raro'}
                                  </option>,
                                  <option value={'lendario'}>
                                    {'🟡 Lendário'}
                                  </option>,
                                ]}
                              </select>,
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div className={'grid grid-cols-2 gap-3'}>
                        {[
                          <div className={'space-y-1'}>
                            {[
                              <label
                                className={
                                  'text-[9px] font-black uppercase text-slate-400'
                                }
                              >
                                {'Preço / Valor'}
                              </label>,
                              <input
                                type={'text'}
                                value={formValue}
                                onChange={(e) => setFormValue(e.target.value)}
                                placeholder={'Ex: 100 PO'}
                                className={
                                  'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs outline-none'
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
                                {'Peso'}
                              </label>,
                              <input
                                type={'text'}
                                value={formWeight}
                                onChange={(e) => setFormWeight(e.target.value)}
                                placeholder={'Ex: 2 lb'}
                                className={
                                  'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs outline-none'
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
                            {'Descrição do Item e Efeitos'}
                          </label>,
                          <textarea
                            rows={3}
                            value={formDesc}
                            onChange={(e) => setFormDesc(e.target.value)}
                            placeholder={
                              'Descreva o que o item faz em termos de regras, bônus e aparência...'
                            }
                            className={
                              'w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white text-xs leading-relaxed outline-none focus:border-amber-500 custom-scrollbar'
                            }
                          />,
                        ]}
                      </div>,
                    ]}
                  </div>,

                  <div className={'flex gap-2 pt-2'}>
                    {[
                      <button
                        onClick={handleSaveForm}
                        className={
                          'flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase rounded-xl transition-all shadow-md'
                        }
                      >
                        {editingItem
                          ? 'Salvar Alterações no Item'
                          : '+ Adicionar ao Armazém'}
                      </button>,
                      <button
                        onClick={() => setIsCreatingModal(false)}
                        className={
                          'px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-xs uppercase rounded-xl'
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
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const ItemWarehouse = React.memo(ItemWarehouseBase);
