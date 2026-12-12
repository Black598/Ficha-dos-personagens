import React from 'react';
const { useState, useRef } = React;
import { parseImageUrl } from '../utils.js';
import { ImageUrlDialog } from './ImageUrlDialog.js';

function WorldMapViewBase({
  mode,
  worldMapData,
  updateSessionState,
  onBack,
  onOpenBattlemap,
}) {
  // Estado da Câmera (Pan & Zoom)
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 });
  const [isMapImageDialogOpen, setIsMapImageDialogOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Estado dos Pins
  const [selectedPin, setSelectedPin] = useState(null);
  const [isAddingPin, setIsAddingPin] = useState(false);

  const containerRef = useRef(null);
  const mapRef = useRef(null);

  const pins = worldMapData?.pins || [];
  const mapImageUrl =
    worldMapData?.imageUrl ||
    'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=2000'; // Placeholder Atlas

  // --- ZOOM ---
    const clampCamera = (cam) => {
    const el = containerRef.current; const img = mapRef.current;
    if (!el || !img) return cam;
    const margin = 160;
    const w = (img.offsetWidth || 2000) * cam.scale, h = (img.offsetHeight || 2000) * cam.scale;
    return { ...cam, x: Math.min(el.clientWidth - margin, Math.max(margin - w, cam.x)), y: Math.min(el.clientHeight - margin, Math.max(margin - h, cam.y)) };
  };
  const zoomAt = (clientX, clientY, factor) => {
    const rect = containerRef.current?.getBoundingClientRect(); if (!rect) return;
    setCamera((prev) => { const scale = Math.min(4, Math.max(0.1, prev.scale * factor)); const wx = (clientX - rect.left - prev.x) / prev.scale; const wy = (clientY - rect.top - prev.y) / prev.scale; return clampCamera({ scale, x: clientX - rect.left - wx * scale, y: clientY - rect.top - wy * scale }); });
  };
  const resetCamera = () => { const el = containerRef.current; const img = mapRef.current; if (!el || !img) { setCamera({ x: 0, y: 0, scale: 1 }); return; } const scale = Math.min(el.clientWidth / (img.offsetWidth || el.clientWidth), el.clientHeight / (img.offsetHeight || el.clientHeight), 1) || 1; setCamera({ scale, x: (el.clientWidth - (img.offsetWidth || 0) * scale) / 2, y: (el.clientHeight - (img.offsetHeight || 0) * scale) / 2 }); };
const handleWheel = (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.1 : 0.9); };

  // --- PAN ---
  const handlePointerDown = (e) => {
    const isTouch = e.pointerType === 'touch';
    if (
      e.button === 1 ||
      e.button === 2 ||
      ((e.button === 0 || isTouch) && !isAddingPin)
    ) {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    } else if (e.button === 0 && isAddingPin) {
      // Adicionar novo Pin
      const rect = containerRef.current.getBoundingClientRect(); const worldX = (e.clientX - rect.left - camera.x) / camera.scale; const worldY = (e.clientY - rect.top - camera.y) / camera.scale;

      const name = prompt('Nome do Local:');
      if (!name) {
        setIsAddingPin(false);
        return;
      }

      const newPin = {
        id: `pin_${Date.now()}`,
        name,
        description: prompt('Descrição/Lore:'),
        x: worldX,
        y: worldY,
        icon: '📍',
        linkedBattlemapId: null,
      };

      updateSessionState({
        worldMap: { ...worldMapData, pins: [...pins, newPin] },
      });
      setIsAddingPin(false);
    }
  };

  const handlePointerMove = (e) => {
    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setCamera((prev) => clampCamera({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerUp = () => setIsDragging(false);

  return (
    <div
      className={
        'fixed inset-0 z-[400] bg-[#1a1410] flex flex-col overflow-hidden select-none font-serif touch-none'
      }
      onWheel={handleWheel}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {[
        <div
          className={
            'absolute top-6 left-6 right-6 z-[410] flex justify-between items-center pointer-events-none'
          }
        >
          {[
            <div className={'flex gap-3 pointer-events-auto'}>
              {[
                <button
                  onClick={onBack}
                  className={
                    'bg-orange-950/80 backdrop-blur-md text-orange-200 p-4 rounded-2xl border border-orange-500/30 hover:bg-orange-900 transition-all shadow-xl group'
                  }
                >
                  {[
                    <span
                      className={
                        'text-xl group-hover:-translate-x-1 inline-block transition-transform'
                      }
                    >
                      {'←'}
                    </span>,
                    <span
                      className={
                        'ml-2 font-black uppercase text-xs tracking-widest'
                      }
                    >
                      {'Voltar'}
                    </span>,
                  ]}
                </button>,
                mode === 'master' && (
                  <button
                    onClick={() => {
                      setIsMapImageDialogOpen(true);
                    }}
                    className={
                      'bg-orange-950/80 backdrop-blur-md text-orange-200 px-6 rounded-2xl border border-orange-500/30 hover:bg-orange-900 font-black text-xs uppercase tracking-widest'
                    }
                  >
                    {'🖼️ Trocar Mapa'}
                  </button>
                ),
              ]}
            </div>,

            <div
              className={
                'bg-orange-950/90 backdrop-blur-md px-8 py-3 rounded-3xl border border-orange-500/40 shadow-2xl flex items-center gap-6 pointer-events-auto'
              }
            >
              {[
                <button
                  onClick={() =>
                    setCamera((prev) => ({
                      ...prev,
                      scale: Math.max(0.1, prev.scale - 0.2),
                    }))
                  }
                  className={
                    'text-orange-500 hover:text-orange-200 text-lg font-black'
                  }
                  title={'Afastar (-)'}
                >
                  {'➖'}
                </button>,
                <h1
                  className={
                    'text-orange-200 text-xl font-black uppercase tracking-[0.4em] drop-shadow-lg hidden sm:block'
                  }
                >
                  {'Atlas'}
                </h1>,
                <button
                  onClick={() =>
                    setCamera((prev) => ({
                      ...prev,
                      scale: Math.min(5, prev.scale + 0.2),
                    }))
                  }
                  className={
                    'text-orange-500 hover:text-orange-200 text-lg font-black'
                  }
                  title={'Aproximar (+)'}
                >
                  {'➕'}
                </button>,
              ]}
            </div>,

            <div className={'flex gap-3 pointer-events-auto'}>
              {[
                mode === 'master' && (
                  <button
                    onClick={() => setIsAddingPin(!isAddingPin)}
                    className={`px-6 rounded-2xl border font-black text-xs uppercase tracking-widest transition-all ${
                      isAddingPin
                        ? 'bg-orange-500 text-white border-orange-400 animate-pulse'
                        : 'bg-orange-950/80 text-orange-200 border-orange-500/30 hover:bg-orange-900'
                    }`}
                  >
                    {isAddingPin ? 'Clique no Mapa...' : '📍 Adicionar Ponto'}
                  </button>
                ),
              ]}
            </div>,
          ]}
        </div>,

        <div
          ref={containerRef}
          className={
            'flex-1 relative cursor-grab active:cursor-grabbing overflow-hidden'
          }
          onPointerDown={handlePointerDown}
        >
          {[
            <div
              ref={mapRef}
              className={
                'absolute origin-top-left transition-transform duration-75 ease-out'
              }
              style={{
                transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
              }}
            >
              {[
                <img
                  src={parseImageUrl(mapImageUrl)}
                  className={
                    'max-w-none shadow-[0_0_100px_rgba(0,0,0,0.5)] border-4 border-orange-900/50'
                  }
                  style={{ width: 'auto', height: 'auto' }}
                  onLoad={(e) => {
                    // Centralizar mapa inicialmente usando dimensões NATURAIS
                    const img = e.target;
                    setCamera({
                      x: (window.innerWidth - img.naturalWidth) / 2,
                      y: (window.innerHeight - img.naturalHeight) / 2,
                      scale: 0.8,
                    });
                  }}
                />,

                // Pins (Marcadores)
                pins.map((pin) => (
                  <div
                    key={pin.id}
                    className={
                      'absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group'
                    }
                    style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPin(pin);
                    }}
                  >
                    {[
                      <div className={'relative'}>
                        {[
                          <div
                            className={
                              'text-3xl drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] group-hover:scale-125 transition-transform'
                            }
                          >
                            {pin.icon || '📍'}
                          </div>,
                          <div
                            className={
                              'absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-orange-950/90 text-orange-100 text-[10px] font-black uppercase px-2 py-1 rounded border border-orange-500/30 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity'
                            }
                          >
                            {pin.name}
                          </div>,
                        ]}
                      </div>,
                    ]}
                  </div>
                )),
              ]}
            </div>,
          ]}
        </div>,

        // --- PIN DETAILS OVERLAY ---
        selectedPin && (
          <div
            className={
              'fixed inset-0 z-[500] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6'
            }
            onClick={() => setSelectedPin(null)}
          >
            {[
              <div
                className={
                  'bg-[#2a1e16] border-2 border-orange-500/40 rounded-[2.5rem] w-full max-w-lg shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden animate-slide-up'
                }
                onClick={(e) => e.stopPropagation()}
              >
                {[
                  <div className={'p-10'}>
                    {[
                      <div className={'flex items-start justify-between mb-6'}>
                        {[
                          <div>
                            {[
                              <span className={'text-4xl'}>
                                {selectedPin.icon || '📍'}
                              </span>,
                              <h2
                                className={
                                  'text-3xl font-black text-orange-200 mt-2 tracking-tight'
                                }
                              >
                                {selectedPin.name}
                              </h2>,
                            ]}
                          </div>,
                          <button
                            onClick={() => setSelectedPin(null)}
                            className={
                              'text-orange-500/50 hover:text-orange-200 text-2xl transition-colors'
                            }
                          >
                            {'×'}
                          </button>,
                        ]}
                      </div>,

                      <div className={'space-y-6'}>
                        {[
                          <div>
                            {[
                              <p
                                className={
                                  'text-xs font-black text-orange-500 uppercase tracking-widest mb-2'
                                }
                              >
                                {'📖 Descrição & Lore'}
                              </p>,
                              <div
                                className={
                                  'bg-black/20 p-5 rounded-2xl border border-orange-900/30 text-orange-100/80 leading-relaxed italic'
                                }
                              >
                                {selectedPin.description ||
                                  'Nenhuma informação disponível sobre este local ainda.'}
                              </div>,
                            ]}
                          </div>,

                          <div className={'flex gap-3'}>
                            {[
                              selectedPin.linkedBattlemapId && (
                                <button
                                  onClick={() => {
                                    onOpenBattlemap(
                                      selectedPin.linkedBattlemapId
                                    );
                                    setSelectedPin(null);
                                  }}
                                  className={
                                    'flex-1 bg-orange-600 hover:bg-orange-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95'
                                  }
                                >
                                  {'⚔️ Viajar para Local'}
                                </button>
                              ),

                              mode === 'master' && (
                                <button
                                  onClick={() => {
                                    const mapId = prompt(
                                      'ID do Mapa de Batalha para linkar (ou deixe vazio):',
                                      selectedPin.linkedBattlemapId || ''
                                    );
                                    const newPins = pins.map((p) =>
                                      p.id === selectedPin.id
                                        ? { ...p, linkedBattlemapId: mapId }
                                        : p
                                    );
                                    updateSessionState({
                                      worldMap: {
                                        ...worldMapData,
                                        pins: newPins,
                                      },
                                    });
                                    setSelectedPin({
                                      ...selectedPin,
                                      linkedBattlemapId: mapId,
                                    });
                                  }}
                                  className={
                                    'flex-1 bg-orange-950 hover:bg-orange-900 text-orange-200 py-4 rounded-2xl border border-orange-500/30 font-black text-xs uppercase tracking-widest transition-all'
                                  }
                                >
                                  {'🔗 Vincular VTT'}
                                </button>
                              ),

                              mode === 'master' && (
                                <button
                                  onClick={() => {
                                    if (
                                      confirm('Excluir este ponto do mapa?')
                                    ) {
                                      const newPins = pins.filter(
                                        (p) => p.id !== selectedPin.id
                                      );
                                      updateSessionState({
                                        worldMap: {
                                          ...worldMapData,
                                          pins: newPins,
                                        },
                                      });
                                      setSelectedPin(null);
                                    }
                                  }}
                                  className={
                                    'w-16 bg-red-900/20 hover:bg-red-600 text-red-500 hover:text-white py-4 rounded-2xl border border-red-500/30 transition-all flex items-center justify-center'
                                  }
                                >
                                  {'🗑️'}
                                </button>
                              ),
                            ]}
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

        <ImageUrlDialog
          key={'world-map-image-dialog'}
          open={isMapImageDialogOpen}
          title={'Alterar fundo do mapa mundi'}
          currentUrl={mapImageUrl}
          onClose={() => setIsMapImageDialogOpen(false)}
          onSave={(url) => {
            updateSessionState({
              worldMap: {
                ...worldMapData,
                imageUrl: url,
              },
            });
            setIsMapImageDialogOpen(false);
          }}
        />,

        <div
          className={
            'absolute bottom-6 left-6 text-orange-500/40 text-[10px] font-black uppercase tracking-[0.2em]'
          }
        >
          {[
            'Sistema de Navegação Atlas v1.0 • Role para Zoom • Arraste para Mover',
          ]}
        </div>,
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const WorldMapView = React.memo(WorldMapViewBase);
