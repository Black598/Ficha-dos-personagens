import React from 'react';
// js/components/VisualInventory.js
import { AudioManager } from '../AudioManager.js';
import { getItemImage } from '../itemIcons.js';
import { generateItemIcon, withItemIconUrl } from '../itemIconGenerator.js';

const { useState } = React;

function VisualInventoryBase({ itemsString, onUpdate, onToggleClassic }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [isGeneratingItemIcon, setIsGeneratingItemIcon] = useState(false);
  const [iconGenerationFailures, setIconGenerationFailures] = useState([]);
  const [retryingItemIconIndex, setRetryingItemIconIndex] = useState(null);

  // Converte a string de equipamentos em um array limpo
  const items = itemsString
    ? itemsString
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s && s !== '-')
    : [];

  // Grid fixo de 24 slots (4x6)
  const totalSlots = 24;
  const slots = Array.from({ length: totalSlots });

  const handleRemoveItem = (indexToRemove) => {
    if (!confirm('Deseja descartar este item?')) return;
    const newItems = items.filter((_, idx) => idx !== indexToRemove);
    onUpdate(newItems.join(', '));
    setIconGenerationFailures((failures) =>
      failures
        .filter((failure) => failure.itemIndex !== indexToRemove)
        .map((failure) =>
          failure.itemIndex > indexToRemove
            ? { ...failure, itemIndex: failure.itemIndex - 1 }
            : failure
        )
    );
    setSelectedItem(null);
    AudioManager.play('click');
  };

  const handleToggleEquip = (index, currentName) => {
    let newName = currentName;
    if (newName.includes('{E}')) {
      newName = newName.replace(/\s*\{E\}\s*/g, ' ').trim();
    } else {
      newName = `${newName} {E}`;
    }

    const newItems = [...items];
    newItems[index] = newName;
    onUpdate(newItems.join(', '));
    setSelectedItem({ ...selectedItem, name: newName });
    AudioManager.play('armor');
  };

  const handleSetBonus = (index, currentName) => {
    const bonusStr = prompt(
      'Defina os bônus do item (Ex: CA:+2, FOR:+1, Atletismo:+3):'
    );
    if (bonusStr === null) return;

    // Limpa bônus anteriores (...)
    let cleanName = currentName.replace(/\s*\(.*?\)\s*/g, ' ').trim();

    // Formata os novos bônus
    const formattedBonus = bonusStr
      .split(',')
      .map((b) => {
        const parts = b.split(':');
        if (parts.length !== 2) return null;
        return `(${parts[0].trim()}:${parts[1].trim()})`;
      })
      .filter(Boolean)
      .join(' ');

    const newName = formattedBonus
      ? `${cleanName} ${formattedBonus}`
      : cleanName;

    const newItems = [...items];
    newItems[index] = newName;
    onUpdate(newItems.join(', '));
    setSelectedItem({ ...selectedItem, name: newName });
    AudioManager.play('sparkle');
  };

  const handleSetCustomIcon = (index, currentName) => {
    const icon = prompt(
      'Digite um Emoji ou ícone para o item:',
      parseItem(currentName).customIcon || ''
    );
    if (icon === null) return;

    const { displayName, iconUrl } = parseItem(currentName);
    const newName = [
      iconUrl ? `[iconUrl:${iconUrl}]` : '',
      icon.trim() ? `[${icon.trim()}]` : '',
      displayName,
    ]
      .filter(Boolean)
      .join(' ');

    const newItems = [...items];
    newItems[index] = newName;
    onUpdate(newItems.join(', '));
    setSelectedItem({ ...selectedItem, name: newName });
    AudioManager.play('click');
  };

  const handleAddItem = () => {
    if (items.length >= totalSlots) {
      alert('Mochila cheia!');
      return;
    }
    setIsAddingItem(true);
  };

  const handleConfirmAddItem = async (event) => {
    event.preventDefault();
    const name = newItemName.trim();
    if (!name || isGeneratingItemIcon) return;

    setIsGeneratingItemIcon(true);
    try {
      let generationFailed = false;
      const iconUrl = await generateItemIcon({
        itemName: name,
        onError: () => {
          generationFailed = true;
        },
      });
      const newItems = [...items, withItemIconUrl(name, iconUrl)];
      onUpdate(newItems.join(', '));
      if (generationFailed) {
        setIconGenerationFailures((failures) => [
          ...failures,
          { itemIndex: items.length, itemName: name },
        ]);
      }
      AudioManager.play('bag');
      setIsAddingItem(false);
      setNewItemName('');
    } finally {
      setIsGeneratingItemIcon(false);
    }
  };

  const handleRetryItemIcon = async (failure) => {
    if (retryingItemIconIndex !== null) return;
    const currentItem = items[failure.itemIndex];
    const parsedCurrentItem = currentItem ? parseItem(currentItem) : null;
    if (
      !currentItem ||
      parsedCurrentItem.displayName !== failure.itemName ||
      parsedCurrentItem.iconUrl !== '/icons/bau.webp'
    ) {
      setIconGenerationFailures((failures) =>
        failures.filter(
          (existingFailure) =>
            existingFailure.itemIndex !== failure.itemIndex
        )
      );
      return;
    }

    setRetryingItemIconIndex(failure.itemIndex);

    try {
      let generationFailed = false;
      const iconUrl = await generateItemIcon({
        itemName: failure.itemName,
        onError: () => {
          generationFailed = true;
        },
      });
      if (generationFailed) return;

      const newItems = [...items];
      newItems[failure.itemIndex] = currentItem.replace(
        /\[iconUrl:[^\]\s]+\]/i,
        `[iconUrl:${iconUrl}]`
      );
      onUpdate(newItems.join(', '));
      setIconGenerationFailures((failures) =>
        failures.filter(
          (existingFailure) =>
            existingFailure.itemIndex !== failure.itemIndex
        )
      );
    } finally {
      setRetryingItemIconIndex(null);
    }
  };

  const parseItem = (fullName) => {
    const isEquipped = fullName.includes('{E}');
    // Remove metadados do nome de exibição
    let name = fullName
      .replace(/\s*\[.*?\]\s*/g, ' ')
      .replace(/\s*\{E\}\s*/g, ' ')
      .replace(/\s*\(.*?\)\s*/g, ' ')
      .trim();

    const iconUrlMatch = fullName.match(
      /\[iconUrl:(https?:\/\/[^\]\s]+|\/icons\/[^\]\s]+)\]/i
    );
    const emojiMatch = fullName.match(/\[(?!iconUrl:)(.*?)\]/);
    const bonusMatch = [...fullName.matchAll(/\((.*?):(.*?)\)/g)].map((m) => ({
      key: m[1],
      val: m[2],
    }));

    return {
      displayName: name,
      customIcon: emojiMatch ? emojiMatch[1] : null,
      iconUrl: iconUrlMatch ? iconUrlMatch[1] : null,
      isEquipped,
      bonuses: bonusMatch,
    };
  };

  return (
    <div className={'flex flex-col gap-6'}>
      {[
        <div className={'grid grid-cols-4 md:grid-cols-6 gap-3'}>
          {slots.map((_, idx) => {
            const item = items[idx];
            const isEmpty = !item;
            const parsedItem = parseItem(item || '');
            const { displayName, isEquipped } = parsedItem;

            return (
              <div
                key={`slot-${idx}`}
                onClick={() =>
                  !isEmpty && setSelectedItem({ name: item, index: idx })
                }
                className={`
                        aspect-square rounded-2xl border-2 flex items-center justify-center relative transition-all group
                        ${isEmpty ? 'border-slate-800/50 bg-slate-950/20' : 'border-amber-500/30 bg-slate-900 shadow-lg cursor-pointer hover:border-amber-500 hover:scale-105'}
                        ${selectedItem?.index === idx ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/10' : ''}
                        ${isEquipped ? 'border-amber-500 ring-2 ring-amber-500/20' : ''}
                    `}
              >
                {[
                  !isEmpty && (
                    <img loading="lazy" decoding="async"
                      src={getItemImage({
                        name: parsedItem.displayName,
                        iconUrl: parsedItem.iconUrl,
                      })}
                      alt={parseItem(item).displayName}
                      className={'w-7 h-7 object-contain drop-shadow-md'}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = '/icons/bau.webp';
                      }}
                    />
                  ),
                  isEquipped && (
                    <div
                      className={
                        'absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full animate-pulse'
                      }
                    />
                  ),

                  // Tooltip
                  !isEmpty && (
                    <div
                      className={
                        'absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded border border-slate-700 pointer-events-none opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 transition-opacity uppercase'
                      }
                    >
                      {displayName}
                    </div>
                  ),
                ]}
              </div>
            );
          })}
        </div>,

        // Painel de Detalhes
        selectedItem &&
          (() => {
            const { displayName, isEquipped, bonuses, iconUrl } = parseItem(
              selectedItem.name
            );
            return (
              <div
                className={
                  'bg-slate-950/60 border border-amber-500/30 p-5 rounded-[2rem] animate-slide-up space-y-4 shadow-2xl'
                }
              >
                {[
                  <div className={'flex justify-between items-start'}>
                    {[
                      <div className={'flex items-center gap-4'}>
                        {[
                          <button
                            onClick={() =>
                              handleSetCustomIcon(
                                selectedItem.index,
                                selectedItem.name
                              )
                            }
                            className={
                              'w-14 h-14 bg-amber-500/10 hover:bg-amber-500/20 rounded-2xl flex items-center justify-center text-3xl border border-amber-500/20 transition-all group/icon relative'
                            }
                            title={'Mudar ícone'}
                          >
                            {[
                              <img loading="lazy" decoding="async"
                                src={getItemImage({
                                  name: displayName,
                                  iconUrl,
                                })}
                                alt={displayName}
                                className={'w-10 h-10 object-contain'}
                                onError={(event) => {
                                  event.currentTarget.onerror = null;
                                  event.currentTarget.src = '/icons/bau.webp';
                                }}
                              />,
                              <span
                                className={
                                  'absolute -bottom-1 -right-1 text-[10px] opacity-0 group-hover/icon:opacity-100 transition-opacity'
                                }
                              >
                                {'✏️'}
                              </span>,
                            ]}
                          </button>,
                          <div>
                            {[
                              <p
                                className={
                                  'text-amber-500 font-black uppercase text-[8px] tracking-[0.2em]'
                                }
                              >
                                {isEquipped ? 'Equipado' : 'Na Mochila'}
                              </p>,
                              <h5
                                className={
                                  'text-white font-black text-lg tracking-tight'
                                }
                              >
                                {displayName}
                              </h5>,
                            ]}
                          </div>,
                        ]}
                      </div>,
                      <button
                        onClick={() => setSelectedItem(null)}
                        className={
                          'text-slate-600 hover:text-white transition-colors'
                        }
                      >
                        {'✕'}
                      </button>,
                    ]}
                  </div>,

                  // Lista de Bônus Ativos
                  bonuses.length > 0 && (
                    <div className={'flex flex-wrap gap-2'}>
                      {bonuses.map((b, i) => (
                        <span
                          key={i}
                          className={
                            'bg-amber-500/10 text-amber-500 text-[8px] font-black px-2 py-1 rounded-lg border border-amber-500/20 uppercase'
                          }
                        >{`${b.key}: ${b.val}`}</span>
                      ))}
                    </div>
                  ),

                  <div
                    className={
                      'grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-slate-800/50'
                    }
                  >
                    {[
                      <button
                        onClick={() =>
                          handleToggleEquip(
                            selectedItem.index,
                            selectedItem.name
                          )
                        }
                        className={`px-4 py-3 rounded-xl text-[9px] font-black uppercase transition-all border ${isEquipped ? 'bg-amber-600 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'}`}
                      >
                        {isEquipped ? 'Desequipar' : 'Equipar'}
                      </button>,

                      <button
                        onClick={() =>
                          handleSetBonus(selectedItem.index, selectedItem.name)
                        }
                        className={
                          'bg-slate-800 hover:bg-slate-700 text-slate-400 px-4 py-3 rounded-xl border border-slate-700 text-[9px] font-black uppercase transition-all'
                        }
                      >
                        {'Definir Bônus'}
                      </button>,

                      <button
                        onClick={() => handleRemoveItem(selectedItem.index)}
                        className={
                          'bg-red-900/20 hover:bg-red-600 text-red-500 hover:text-white px-4 py-3 rounded-xl border border-red-500/30 text-[9px] font-black uppercase transition-all'
                        }
                      >
                        {'Descartar'}
                      </button>,

                      <button
                        onClick={() => setSelectedItem(null)}
                        className={
                          'hidden md:block bg-slate-900 hover:bg-slate-800 text-slate-500 px-4 py-3 rounded-xl text-[9px] font-black uppercase transition-all'
                        }
                      >
                        {'Fechar'}
                      </button>,
                    ]}
                  </div>,
                ]}
              </div>
            );
          })(),

        <div
          className={
            'flex justify-between items-center mt-2 border-t border-slate-800/50 pt-4'
          }
        >
          {[
            <p
              className={
                'text-[9px] text-slate-500 font-bold uppercase tracking-widest'
              }
            >{`Ocupado: ${items.length} / ${totalSlots} slots`}</p>,
            <div className={'flex gap-4'}>
              {[
                isAddingItem ? (
                  <form
                    onSubmit={handleConfirmAddItem}
                    className={'flex items-center gap-2'}
                  >
                    <input
                      type={'text'}
                      value={newItemName}
                      onChange={(event) => setNewItemName(event.target.value)}
                      placeholder={'Nome do item'}
                      aria-label={'Nome do novo item'}
                      autoFocus={true}
                      required={true}
                      disabled={isGeneratingItemIcon}
                      className={
                        'w-36 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-emerald-500 disabled:opacity-50'
                      }
                    />
                    <button
                      type={'submit'}
                      disabled={isGeneratingItemIcon}
                      className={
                        'bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[9px] font-black uppercase tracking-widest px-3 py-2 rounded-xl transition-all shadow-lg'
                      }
                    >
                      {isGeneratingItemIcon ? 'Adicionando...' : 'Confirmar'}
                    </button>
                    <button
                      type={'button'}
                      onClick={() => {
                        setIsAddingItem(false);
                        setNewItemName('');
                      }}
                      disabled={isGeneratingItemIcon}
                      className={
                        'text-slate-500 hover:text-white text-[9px] font-black uppercase tracking-widest px-2 py-2 transition-all disabled:opacity-50'
                      }
                    >
                      {'Cancelar'}
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={handleAddItem}
                    className={
                      'bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow-lg flex items-center gap-2'
                    }
                  >
                    {[<span>{'➕'}</span>, 'Adicionar Item']}
                  </button>
                ),
                <button
                  onClick={onToggleClassic}
                  className={
                    'text-amber-500/50 hover:text-amber-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-2 transition-all'
                  }
                >
                  {[<span>{'⌨️'}</span>, 'Editar como Texto']}
                </button>,
              ]}
            </div>,
          ]}
        </div>,
        iconGenerationFailures.map((failure) => (
          <div
            key={`icon-generation-error-${failure.itemIndex}`}
            role={'alert'}
            className={
              'flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-3 text-[10px] text-red-300'
            }
          >
            <span>
              {`Não foi possível gerar o ícone de ${failure.itemName}. O item foi salvo com o ícone padrão.`}
            </span>
            <button
              type={'button'}
              onClick={() => handleRetryItemIcon(failure)}
              disabled={retryingItemIconIndex !== null}
              className={
                'shrink-0 rounded-lg bg-red-900/50 px-3 py-2 font-black uppercase tracking-widest text-red-200 transition-colors hover:bg-red-800 disabled:opacity-50'
              }
            >
              {retryingItemIconIndex === failure.itemIndex
                ? 'Tentando...'
                : 'Tentar novamente'}
            </button>
          </div>
        )),
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const VisualInventory = React.memo(VisualInventoryBase);
