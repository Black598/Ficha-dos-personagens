import React from 'react';
import { parseImageUrl } from '../utils.js';
import { ImageUrlDialog } from './ImageUrlDialog.js';

const { useState, useRef, useEffect } = React;

function BattlemapViewBase({
  mode,
  battlemapData,
  sessionState = {},
  updateSessionState,
  onBack,
  allCharacters,
  characterName,
  monsters = [],
  libraryData = {},
  turnState,
  advanceTurn,
  updateCharacterHP,
}) {
  // Expandimos a lista de monstros para incluir o bestiário da biblioteca
  const bestiary = libraryData.bestiary || [];
  const allAvailableNPCs = [...monsters, ...bestiary];

  // Estado da Câmera (Pan & Zoom)
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 });
  const [isMapImageDialogOpen, setIsMapImageDialogOpen] = useState(false);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const cameraRef = useRef(null);
  const pendingFogRef = useRef(null);
  const pointerMoveRafRef = useRef(null);
  const pendingPointerMovesRef = useRef([]);

  // Cancela um pointermove agendado ao desmontar.
  useEffect(
    () => () => {
      if (pointerMoveRafRef.current) {
        cancelAnimationFrame(pointerMoveRafRef.current);
      }
    },
    [],
  );

  // Sync external fog updates and clear the local drag ref cache
  useEffect(() => {
    pendingFogRef.current = null;
  }, [battlemapData?.fog]);

  // Estado dos Tokens e Menus
  const [draggingToken, setDraggingToken] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);

  // Estado dos Desenhos/Templates
  const [drawMode, setDrawMode] = useState(null);
  const [currentDraw, setCurrentDraw] = useState(null);
  const [drawColor, setDrawColor] = useState('#f59e0b');
  const [selectedTokenId, setSelectedTokenId] = useState(null);
  const [hoveredTokenId, setHoveredTokenId] = useState(null);

  const [isMapLibraryOpen, setIsMapLibraryOpen] = useState(false);
  const [creatureSelectorOpen, setCreatureSelectorOpen] = useState(null); // 'bestiary', 'characters', 'animals' or null
  const [creatureSearchQuery, setCreatureSearchQuery] = useState('');
  const isFogMode = battlemapData?.fogEnabled || false;
  const [fogBrushType, setFogBrushType] = useState('reveal'); // 'hide' ou 'reveal'
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [localFog, setLocalFog] = useState(null);
  const [isPaintingFog, setIsPaintingFog] = useState(false);

  // Atalho de teclado para o Modo Foco (Tecla F / ESC)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.target &&
        (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')
      )
        return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setIsFocusMode((prev) => !prev);
      } else if (e.key === 'Escape' && isFocusMode) {
        e.preventDefault();
        setIsFocusMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode]);

  const STATUS_ICONS = {
    burning: '🔥',
    poisoned: '🤢',
    stunned: '💫',
    frozen: '❄️',
    bleeding: '🩸',
    blessed: '✨',
    shielded: '🛡️',
    dead: '💀',
  };

  // Dados do Mapa Atual
  const maps = battlemapData?.maps || [];
  const activeMapId = battlemapData?.activeMapId || null;
  const tokens = battlemapData?.tokens || [];
  const drawings = battlemapData?.drawings || [];
  const activeMap = maps.find((mapItem) => mapItem.id === activeMapId) || {
    imageUrl: '',
    gridSize: 50,
    offsetX: 0,
    offsetY: 0,
  };

  // --- CONTROLES DA CÂMERA ---
  const handleWheel = (e) => {
    // Bloqueia rolagem padrão da página
    e.preventDefault();

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Coordenadas relativas ao centro do container
    const ox = mouseX - rect.width / 2;
    const oy = mouseY - rect.height / 2;

    const scaleAmount = 0.15;
    const delta = e.deltaY > 0 ? -scaleAmount : scaleAmount;
    let newScale = camera.scale + delta;
    newScale = Math.max(0.1, Math.min(newScale, 10)); // Limites de zoom expandidos (10% a 1000%)

    // Calcula a posição do mundo sob o mouse ANTES do zoom
    const worldX = (ox - camera.x) / camera.scale;
    const worldY = (oy - camera.y) / camera.scale;

    // Ajusta a câmera para que a mesma posição do mundo continue sob o mouse DEPOIS do zoom
    const newX = ox - worldX * newScale;
    const newY = oy - worldY * newScale;

    setCamera({ x: newX, y: newY, scale: newScale });
  };

  const handlePointerDown = (e) => {
    const isTouch = e.pointerType === 'touch';

    // Deselecionar token ao clicar no fundo com botão esquerdo
    if (e.button === 0) {
      setSelectedTokenId(null);
    }

    // PING COM BOTÃO DO MEIO (Middle-click)
    if (e.button === 1) {
      e.preventDefault();
      e.stopPropagation();
      const rect = cameraRef.current.getBoundingClientRect();
      const worldX = (e.clientX - rect.left) / camera.scale;
      const worldY = (e.clientY - rect.top) / camera.scale;
      const newPing = {
        id: Date.now(),
        x: worldX,
        y: worldY,
        sender: characterName,
      };
      const activePings = (battlemapData?.pings || []).filter(
        (pingItem) => Date.now() - pingItem.id < 3000
      );
      updateSessionState({
        battlemap: { ...battlemapData, pings: [...activePings, newPing] },
      });
      return;
    }

    // Botão direito do mouse OU toque na tela para arrastar o mapa (removido botão do meio daqui para usar no ping)
    if (e.button === 2 || (isTouch && !drawMode && !draggingToken)) {
      setIsDraggingCanvas(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    } else if (e.button === 0 && drawMode && !draggingToken) {
      const rect = cameraRef.current.getBoundingClientRect();
      const worldX = (e.clientX - rect.left) / camera.scale;
      const worldY = (e.clientY - rect.top) / camera.scale;
      if (drawMode === 'eraser') {
        // Borracha apaga tanto desenhos quanto paredes próximas
        const walls = battlemapData?.walls || [];
        const radius = activeMap.gridSize || 50;
        const filteredWalls = walls.filter((wallItem) => {
          const midX = (wallItem.startX + wallItem.endX) / 2;
          const midY = (wallItem.startY + wallItem.endY) / 2;
          const distMid = Math.hypot(worldX - midX, worldY - midY);
          const distStart = Math.hypot(
            worldX - wallItem.startX,
            worldY - wallItem.startY
          );
          const distEnd = Math.hypot(
            worldX - wallItem.endX,
            worldY - wallItem.endY
          );
          return distMid > radius && distStart > radius && distEnd > radius;
        });
        const filteredDrawings = drawings.filter((drawingItem) => {
          const dist = Math.hypot(
            worldX - drawingItem.startX,
            worldY - drawingItem.startY
          );
          return dist > radius;
        });
        updateSessionState({
          battlemap: {
            ...battlemapData,
            walls: filteredWalls,
            drawings: filteredDrawings,
          },
        });
      } else {
        setCurrentDraw({
          shape: drawMode,
          startX: worldX,
          startY: worldY,
          endX: worldX,
          endY: worldY,
          color: drawColor,
        });
      }
    } else if (e.button === 0 && isFogMode && mode === 'master') {
      setIsPaintingFog(true);
      const rect = cameraRef.current.getBoundingClientRect();
      const worldX = (e.clientX - rect.left) / camera.scale;
      const worldY = (e.clientY - rect.top) / camera.scale;
      const gs = activeMap.gridSize || 50;
      const gx = Math.floor(worldX / gs);
      const gy = Math.floor(worldY / gs);
      const key = `${gx},${gy}`;
      setLocalFog((prev) => {
        let next = [...(prev || battlemapData.fog || [])];
        if (fogBrushType === 'reveal' && !next.includes(key)) next.push(key);
        else if (fogBrushType === 'hide' && next.includes(key))
          next = next.filter((k) => k !== key);
        return next;
      });
    }
  };

  const handleTokenPointerDown = (e, token) => {
    if (e.button !== 0) return; // Apenas botão principal (esquerdo) ou toque
    e.stopPropagation();

    // Seleciona o token ao clicar nele
    setSelectedTokenId(token.id);

    // Se for jogador e clicar em um token que não é seu/criado por você, gerencia o targetLock
    if (mode !== 'master') {
      const isMine =
        token.name === characterName || token.createdBy === characterName;
      if (!isMine) {
        const currentLock = sessionState.targetLock?.[characterName];
        let nextTargetLock = { ...(sessionState.targetLock || {}) };
        if (currentLock && currentLock.tokenId === token.id) {
          // Clicou de novo no mesmo alvo: remove lock
          delete nextTargetLock[characterName];
        } else {
          // Lock no novo alvo
          nextTargetLock[characterName] = {
            tokenId: token.id,
            tokenName: token.name,
          };
        }
        updateSessionState({ targetLock: nextTargetLock });
        return; // Não arrasta tokens de terceiros
      }
    }

    if (
      mode !== 'master' &&
      token.name !== characterName &&
      token.createdBy !== characterName
    )
      return; // Só arrasta o próprio token ou o que criou

    // Bloqueio de Turno (Apenas para Jogadores)
    if (
      mode !== 'master' &&
      turnState?.activeChar &&
      turnState.activeChar !== characterName
    ) {
      alert(`Aguarde sua vez! É o turno de ${turnState.activeChar}.`);
      return;
    }

    if (e.target.setPointerCapture) {
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (err) {
        console.warn('Não foi possível capturar o ponteiro do token:', err);
      }
    }

    setDraggingToken({
      ...token,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      initX: token.x,
      initY: token.y,
      pointerId: e.pointerId,
    });
  };

  const applyPointerMove = (e) => {
    if (isDraggingCanvas) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setCamera((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      setDragStart({ x: e.clientX, y: e.clientY });
    } else if (draggingToken) {
      const dx = (e.clientX - draggingToken.startMouseX) / camera.scale;
      const dy = (e.clientY - draggingToken.startMouseY) / camera.scale;
      setDraggingToken((prev) => ({
        ...prev,
        x: prev.initX + dx,
        y: prev.initY + dy,
      }));
    } else if (currentDraw) {
      const rect = cameraRef.current.getBoundingClientRect();
      const worldX = (e.clientX - rect.left) / camera.scale;
      const worldY = (e.clientY - rect.top) / camera.scale;
      setCurrentDraw((prev) => ({ ...prev, endX: worldX, endY: worldY }));
    } else if (isPaintingFog) {
      const rect = cameraRef.current.getBoundingClientRect();
      const worldX = (e.clientX - rect.left) / camera.scale;
      const worldY = (e.clientY - rect.top) / camera.scale;
      const gs = activeMap.gridSize || 50;
      const gx = Math.floor(worldX / gs);
      const gy = Math.floor(worldY / gs);
      const key = `${gx},${gy}`;

      setLocalFog((prev) => {
        let next = [...(prev || [])];
        if (fogBrushType === 'reveal' && !next.includes(key)) next.push(key);
        else if (fogBrushType === 'hide' && next.includes(key))
          next = next.filter((k) => k !== key);
        return next;
      });
    }
  };

  // Throttle do pointermove com requestAnimationFrame: os eventos sao
  // agrupados e aplicados no maximo uma vez por frame. Pan, arrasto de
  // token e desenho usam so a posicao mais recente; a pintura de neblina
  // aplica todos os pontos enfileirados para nao pular celulas do traco.
  const flushPendingPointerMoves = () => {
    if (pointerMoveRafRef.current) {
      cancelAnimationFrame(pointerMoveRafRef.current);
      pointerMoveRafRef.current = null;
    }
    const pending = pendingPointerMovesRef.current;
    pendingPointerMovesRef.current = [];
    pending.forEach(({ event, apply }) => apply(event));
    return pending.length ? pending[pending.length - 1].event : null;
  };

  const handlePointerMove = (e) => {
    const item = { event: e, apply: applyPointerMove };
    if (isPaintingFog) {
      pendingPointerMovesRef.current.push(item);
    } else {
      pendingPointerMovesRef.current = [item];
    }
    if (!pointerMoveRafRef.current) {
      pointerMoveRafRef.current = requestAnimationFrame(() => {
        pointerMoveRafRef.current = null;
        flushPendingPointerMoves();
      });
    }
  };

  const handlePointerUp = (e) => {
    // Aplica o ultimo movimento pendente antes de soltar, para o token/
    // desenho terminarem exatamente onde o ponteiro parou.
    const lastMoveEvent = flushPendingPointerMoves();
    if (draggingToken && e.target.releasePointerCapture) {
      try {
        e.target.releasePointerCapture(e.pointerId);
      } catch (err) {
        console.warn('Não foi possível liberar o ponteiro do token:', err);
      }
    }

    if (isDraggingCanvas) {
      setIsDraggingCanvas(false);
    } else if (draggingToken) {
      const gs = activeMap.gridSize || 50;
      // Snap to Grid (arredonda para o múltiplo de gridSize mais próximo)
      const finalTokenX =
        lastMoveEvent && draggingToken.startMouseX !== undefined
          ? draggingToken.startX +
            (lastMoveEvent.clientX - draggingToken.startMouseX) / camera.zoom
          : draggingToken.x;
      const finalTokenY =
        lastMoveEvent && draggingToken.startMouseY !== undefined
          ? draggingToken.startY +
            (lastMoveEvent.clientY - draggingToken.startMouseY) / camera.zoom
          : draggingToken.y;
      const snappedX = Math.round(finalTokenX / gs) * gs;
      const snappedY = Math.round(finalTokenY / gs) * gs;

      const newTokens = tokens.map((t) =>
        t.id === draggingToken.id ? { ...t, x: snappedX, y: snappedY } : t
      );

      updateSessionState({
        battlemap: { ...battlemapData, tokens: newTokens },
      });
      setDraggingToken(null);
    } else if (currentDraw) {
      if (currentDraw.shape === 'wall') {
        const newWalls = [
          ...(battlemapData.walls || []),
          {
            ...currentDraw,
            id: `wall_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          },
        ];
        updateSessionState({
          battlemap: { ...battlemapData, walls: newWalls },
        });
      } else {
        const newDrawings = [
          ...drawings,
          {
            ...currentDraw,
            id: `draw_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          },
        ];
        updateSessionState({
          battlemap: { ...battlemapData, drawings: newDrawings },
        });
      }
      setCurrentDraw(null);
    } else if (isPaintingFog) {
      setIsPaintingFog(false);
      if (localFog !== null) {
        updateSessionState({ battlemap: { ...battlemapData, fog: localFog } });
      }
    } else if (e.altKey) {
      const rect = cameraRef.current.getBoundingClientRect();
      const worldX = (e.clientX - rect.left) / camera.scale;
      const worldY = (e.clientY - rect.top) / camera.scale;
      const newPing = {
        id: Date.now(),
        x: worldX,
        y: worldY,
        sender: characterName,
      };
      const activePings = (battlemapData?.pings || []).filter(
        (p) => Date.now() - p.id < 3000
      );
      updateSessionState({
        battlemap: { ...battlemapData, pings: [...activePings, newPing] },
      });
    }
  };

  // Auto-limpeza de pings locais
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const hasOldPings = (battlemapData?.pings || []).some(
        (p) => now - p.id > 3000
      );
      if (hasOldPings) {
        const activePings = (battlemapData?.pings || []).filter(
          (p) => now - p.id < 3000
        );
        updateSessionState({
          battlemap: { ...battlemapData, pings: activePings },
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [battlemapData?.pings]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'z') {
        if (drawings.length > 0) {
          const newDrawings = [...drawings];
          newDrawings.pop();
          updateSessionState({
            battlemap: { ...battlemapData, drawings: newDrawings },
          });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawings, battlemapData, updateSessionState]);

  useEffect(() => {
    const up = (e) => handlePointerUp(e);
    const move = (e) => handlePointerMove(e);

    if (isDraggingCanvas || draggingToken || currentDraw || isPaintingFog) {
      window.addEventListener('pointerup', up);
      window.addEventListener('pointermove', move);
    }

    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointermove', move);
    };
  }, [
    isDraggingCanvas,
    draggingToken,
    dragStart,
    camera,
    tokens,
    battlemapData,
    activeMap,
    currentDraw,
    drawMode,
    drawColor,
    isPaintingFog,
    localFog,
    fogBrushType,
  ]);

  // Ocultar menu de contexto padrão (clique direito) dentro do mapa
  // --- AÇÕES DO MAPA ---
  const handleNextTurn = () => {
    const currentOrder = turnState?.initiativeOrder || [];
    if (currentOrder.length === 0) {
      alert(
        'A iniciativa está vazia. Adicione jogadores na tela do Mestre primeiro.'
      );
      return;
    }
    const activeIndex = currentOrder.findIndex(
      (combatantItem) => combatantItem.name === turnState.activeChar
    );
    let nextIndex = activeIndex + 1;
    if (nextIndex >= currentOrder.length || activeIndex === -1) {
      nextIndex = 0;
      updateSessionState({
        turnState: { ...turnState, round: (turnState?.round || 1) + 1 },
      });
    }
    if (advanceTurn) advanceTurn(currentOrder[nextIndex].name);
    else
      updateSessionState({
        turnState: { ...turnState, activeChar: currentOrder[nextIndex].name },
      });
  };

  const handleUpdateBackground = () => {
    setIsMapImageDialogOpen(true);
  };

  const handleUpdateGrid = () => {
    const size = prompt('Tamanho do Grid:', activeMap.gridSize || 50);
    if (size !== null && !isNaN(parseInt(size))) {
      const newMap = { ...activeMap, gridSize: parseInt(size) };
      const newMaps = maps.map((mapItem) =>
        mapItem.id === newMap.id ? newMap : mapItem
      );
      updateSessionState({ battlemap: { ...battlemapData, maps: newMaps } });
    }
  };

  const handleAddAllPlayers = () => {
    const existingNames = tokens.map((tokenItem) => tokenItem.name);
    const playersToAdd = (allCharacters || []).filter(
      (charItem) =>
        charItem.name.toLowerCase() !== 'mestre' &&
        !existingNames.includes(charItem.name)
    );
    if (playersToAdd.length === 0)
      return alert('Todos os jogadores já estão no mapa!');
    const gs = activeMap.gridSize || 50;
    const newTokens = playersToAdd.map((playerChar, idx) => ({
      id: `token_player_${playerChar.name}`,
      type: 'player',
      name: playerChar.name,
      imageUrl:
        playerChar.imageUrl || playerChar.sheetData?.info?.['Avatar'] || '',
      x: idx * gs,
      y: 0,
      size: 1,
    }));
    updateSessionState({
      battlemap: { ...battlemapData, tokens: [...tokens, ...newTokens] },
    });
  };

  const handleAddMonster = () => {
    const monsterName = prompt('Nome do Monstro/NPC:');
    if (monsterName) {
      const m = allAvailableNPCs.find((mon) =>
        mon.name.toLowerCase().includes(monsterName.toLowerCase())
      );
      if (m) {
        const newToken = {
          id: `token_monster_${m.id || Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          type: 'monster',
          name: m.name,
          imageUrl: m.imageUrl || '',
          x: 0,
          y: 0,
          size: 1,
          createdBy: characterName,
        };
        updateSessionState({
          battlemap: { ...battlemapData, tokens: [...tokens, newToken] },
        });
      } else alert('Não encontrado!');
    }
  };

  const handleAddNewToken = () => {
    const name = prompt('Nome do Token:');
    if (!name) return;
    const url = prompt('Link da Imagem:');
    const parsedUrl = url ? parseImageUrl(url) : '';
    const gs = activeMap.gridSize || 50;
    const newToken = {
      id: `token_npc_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: 'npc',
      name: name,
      imageUrl: parsedUrl,
      x: 0,
      y: gs * 2,
      size: 1,
      createdBy: characterName,
    };
    updateSessionState({
      battlemap: { ...battlemapData, tokens: [...tokens, newToken] },
    });
  };

  const handleAddProp = () => {
    const propName = prompt('O que deseja adicionar?');
    if (!propName) return;
    const url = prompt(`Link da imagem:`);
    const gs = activeMap.gridSize || 50;
    const newToken = {
      id: `prop_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: 'prop',
      name: propName,
      imageUrl:
        url ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${propName}&backgroundColor=71717a`,
      x: 0,
      y: gs * 3,
      size: 1,
      createdBy: characterName,
    };
    updateSessionState({
      battlemap: { ...battlemapData, tokens: [...tokens, newToken] },
    });
  };

  const handleClearDrawings = () => {
    if (confirm('Limpar desenhos?'))
      updateSessionState({ battlemap: { ...battlemapData, drawings: [] } });
  };

  const handleClearWalls = () => {
    if (confirm('Limpar paredes?'))
      updateSessionState({ battlemap: { ...battlemapData, walls: [] } });
  };

  const handleClearTokens = () => {
    if (confirm('Limpar todos os tokens?'))
      updateSessionState({ battlemap: { ...battlemapData, tokens: [] } });
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
  };

  // --- MODAL DE SELEÇÃO VISUAL DE CRIATURAS (Monstros, NPCs, Animais) ---
  const renderCreatureSelectorModal = () => {
    if (!creatureSelectorOpen) return null;

    const categories = [
      { id: 'bestiary', label: 'Monstros', icon: '👹' },
      { id: 'characters', label: 'NPCs / Personagens', icon: '👥' },
      { id: 'animals', label: 'Glossário Animal', icon: '🐾' },
    ];

    let items = [];
    if (creatureSelectorOpen === 'bestiary') {
      items = [...(libraryData.bestiary || []), ...monsters];
    } else if (creatureSelectorOpen === 'characters') {
      items = libraryData.characters || [];
    } else if (creatureSelectorOpen === 'animals') {
      items = libraryData.animals || [];
    }

    const uniqueItemsMap = new Map();
    items.forEach((item) => {
      const name = item.name || item.title;
      if (name && !uniqueItemsMap.has(name.toLowerCase())) {
        uniqueItemsMap.set(name.toLowerCase(), item);
      }
    });

    const filteredItems = Array.from(uniqueItemsMap.values()).filter((item) => {
      const name = item.name || item.title || '';
      const desc = item.description || '';
      const type = item.type || '';
      const query = creatureSearchQuery.toLowerCase();
      return (
        name.toLowerCase().includes(query) ||
        desc.toLowerCase().includes(query) ||
        type.toLowerCase().includes(query)
      );
    });

    return (
      <div
        key={'creature-selector-modal'}
        onClick={() => {
          setCreatureSelectorOpen(null);
          setCreatureSearchQuery('');
        }}
        className={
          'fixed inset-0 z-[400] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in text-slate-100 pointer-events-auto'
        }
      >
        {[
          <div
            onClick={(e) => e.stopPropagation()}
            className={
              'bg-slate-900 border border-slate-800 rounded-[3rem] w-full max-w-4xl h-[85vh] flex flex-col shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden animate-zoom-in'
            }
          >
            {[
              <header
                className={
                  'p-6 border-b border-slate-800 flex flex-row justify-between items-center gap-4 bg-slate-950/40 relative'
                }
              >
                {[
                  <div className={'flex items-center gap-4'}>
                    {[
                      <span className={'text-2xl animate-pulse-soft'}>
                        {'🔮'}
                      </span>,
                      <div>
                        {[
                          <h3
                            className={
                              'text-xl font-black uppercase tracking-tighter bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent'
                            }
                          >
                            {'Invocador de Criaturas'}
                          </h3>,
                          <p
                            className={
                              'text-[9px] font-black text-slate-500 uppercase tracking-widest mt-0.5'
                            }
                          >
                            {
                              'Selecione na lista para invocar um token no centro da câmera'
                            }
                          </p>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                  <button
                    onClick={() => {
                      setCreatureSelectorOpen(null);
                      setCreatureSearchQuery('');
                    }}
                    className={
                      'w-10 h-10 bg-slate-800 hover:bg-red-500 hover:text-white rounded-xl flex items-center justify-center text-xl transition-all shadow-lg border border-slate-700 hover:scale-105 active:scale-95'
                    }
                  >
                    {'×'}
                  </button>,
                ]}
              </header>,

              <div
                className={
                  'p-6 border-b border-slate-850 bg-slate-950/20 flex flex-col md:flex-row gap-4 justify-between items-center'
                }
              >
                {[
                  <div
                    className={
                      'flex bg-slate-950/60 p-1.5 rounded-2xl border border-slate-800 gap-1 w-full md:w-auto overflow-x-auto hide-scrollbar'
                    }
                  >
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setCreatureSelectorOpen(cat.id);
                          setCreatureSearchQuery('');
                        }}
                        className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 whitespace-nowrap ${creatureSelectorOpen === cat.id ? 'bg-amber-600 text-slate-900 shadow-md font-black' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        {[
                          <span className={'text-sm'}>{cat.icon}</span>,
                          cat.label,
                        ]}
                      </button>
                    ))}
                  </div>,
                  <div className={'relative w-full md:w-80'}>
                    {[
                      <span
                        className={
                          'absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs'
                        }
                      >
                        {'🔍'}
                      </span>,
                      <input
                        type={'text'}
                        value={creatureSearchQuery}
                        onChange={(e) => setCreatureSearchQuery(e.target.value)}
                        placeholder={`Buscar em ${categories.find((c) => c.id === creatureSelectorOpen)?.label || ''}...`}
                        className={
                          'w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:border-amber-500/50 outline-none transition-all'
                        }
                      />,
                    ]}
                  </div>,
                ]}
              </div>,

              <div
                className={
                  'flex-grow overflow-y-auto p-8 custom-scrollbar bg-slate-900/40'
                }
              >
                {[
                  filteredItems.length === 0 ? (
                    <div
                      className={
                        'h-64 flex flex-col items-center justify-center text-slate-600 italic gap-3'
                      }
                    >
                      {[
                        <span className={'text-5xl'}>{'🕯️'}</span>,
                        <p
                          className={
                            'text-xs font-black uppercase tracking-wider'
                          }
                        >
                          {'Nenhuma criatura disponível nesta categoria...'}
                        </p>,
                      ]}
                    </div>
                  ) : (
                    <div
                      className={
                        'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                      }
                    >
                      {filteredItems.map((item) => {
                        const name = item.name || item.title || 'Criatura';
                        const img = item.image || item.imageUrl || '';
                        return (
                          <div
                            key={item.id}
                            className={
                              'group bg-slate-950/40 border border-slate-850 hover:border-amber-500/30 rounded-[2rem] overflow-hidden flex flex-col p-5 transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-xl relative'
                            }
                          >
                            {[
                              <div className={'flex gap-4 items-start'}>
                                {[
                                  <div
                                    className={
                                      'w-16 h-16 rounded-2xl overflow-hidden bg-slate-900 border border-slate-850 flex-shrink-0 flex items-center justify-center'
                                    }
                                  >
                                    {img ? (
                                      <img
                                        src={img}
                                        className={'w-full h-full object-cover'}
                                      />
                                    ) : (
                                      <span className={'text-2xl opacity-40'}>
                                        {categories.find(
                                          (c) => c.id === creatureSelectorOpen
                                        )?.icon || '🐾'}
                                      </span>
                                    )}
                                  </div>,
                                  <div className={'flex-grow min-w-0'}>
                                    {[
                                      <h4
                                        className={
                                          'font-black uppercase text-amber-500 text-xs tracking-tighter truncate'
                                        }
                                      >
                                        {name}
                                      </h4>,
                                      item.type && (
                                        <span
                                          className={
                                            'text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5 block'
                                          }
                                        >
                                          {item.type}
                                        </span>
                                      ),
                                      (item.hp || item.ca || item.cr) && (
                                        <div
                                          className={
                                            'flex gap-1.5 mt-2 flex-wrap'
                                          }
                                        >
                                          {[
                                            item.cr && (
                                              <span
                                                className={
                                                  'bg-amber-600/10 border border-amber-500/20 text-amber-500 text-[8px] font-black uppercase px-1.5 py-0.5 rounded'
                                                }
                                              >{`CR ${item.cr}`}</span>
                                            ),
                                            item.hp && (
                                              <span
                                                className={
                                                  'bg-red-950/40 border border-red-900/30 text-red-400 text-[8px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-0.5'
                                                }
                                              >
                                                {['❤️', item.hp]}
                                              </span>
                                            ),
                                            item.ca && (
                                              <span
                                                className={
                                                  'bg-blue-950/40 border border-blue-900/30 text-blue-400 text-[8px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-0.5'
                                                }
                                              >
                                                {['🛡️', item.ca]}
                                              </span>
                                            ),
                                          ].filter(Boolean)}
                                        </div>
                                      ),
                                    ]}
                                  </div>,
                                ]}
                              </div>,
                              item.description && (
                                <p
                                  className={
                                    'text-[10px] text-slate-400 italic line-clamp-2 mt-3 leading-normal border-t border-slate-800/40 pt-2'
                                  }
                                >
                                  {item.description}
                                </p>
                              ),
                              <button
                                onClick={() => {
                                  const gs = activeMap.gridSize || 50;
                                  let posX = 0;
                                  let posY = 0;
                                  if (containerRef.current) {
                                    const rect =
                                      containerRef.current.getBoundingClientRect();
                                    const cx =
                                      (rect.width / 2 - camera.x) /
                                      camera.scale;
                                    const cy =
                                      (rect.height / 2 - camera.y) /
                                      camera.scale;
                                    posX = Math.round(cx / gs) * gs;
                                    posY = Math.round(cy / gs) * gs;
                                  }
                                  const newToken = {
                                    id: `token_${creatureSelectorOpen}_${item.id || Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                                    type:
                                      creatureSelectorOpen === 'bestiary'
                                        ? 'monster'
                                        : 'npc',
                                    name: name,
                                    imageUrl: img,
                                    x: posX,
                                    y: posY,
                                    size: 1,
                                    createdBy: characterName,
                                  };
                                  updateSessionState({
                                    battlemap: {
                                      ...battlemapData,
                                      tokens: [...tokens, newToken],
                                    },
                                  });
                                }}
                                className={
                                  'w-full bg-slate-900 hover:bg-amber-600 hover:text-slate-950 text-slate-300 text-[9px] font-black uppercase tracking-wider py-2.5 rounded-xl transition-all duration-200 mt-4 border border-slate-800 hover:border-amber-500 shadow-sm'
                                }
                              >
                                {'➕ Invocar Token'}
                              </button>,
                            ]}
                          </div>
                        );
                      })}
                    </div>
                  ),
                ]}
              </div>,
            ]}
          </div>,
        ]}
      </div>
    );
  };

  // --- RENDERIZAÇÃO ---
  return (
    <div
      className={
        'fixed inset-0 z-[200] bg-slate-950 flex flex-col animate-fade-in text-slate-100 overflow-hidden select-none'
      }
      onContextMenu={handleContextMenu}
    >
      {[
        // --- HEADER ---
        !isFocusMode && (
          <header
            key={'map-header'}
            className={
              'absolute top-0 left-0 w-full z-[100] p-4 md:p-6 flex justify-between items-center bg-gradient-to-b from-slate-950 to-transparent pointer-events-none'
            }
          >
            {[
              <div
                className={
                  'flex items-center gap-4 md:gap-6 pointer-events-auto'
                }
              >
                {[
                  <button
                    onClick={onBack}
                    className={
                      'w-10 h-10 md:w-12 md:h-12 bg-slate-900 border border-slate-700 rounded-2xl flex items-center justify-center text-lg md:text-xl hover:bg-slate-800 hover:border-amber-500/50 transition-all shadow-lg'
                    }
                  >
                    {'⬅️'}
                  </button>,
                  <div>
                    {[
                      <h2
                        className={
                          'text-xl md:text-3xl font-black italic uppercase tracking-tighter bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent drop-shadow-lg'
                        }
                      >
                        {'🗺️ Mapa'}
                      </h2>,
                      <p
                        className={
                          'text-[8px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest mt-1 drop-shadow'
                        }
                      >
                        {activeMap.name || 'Nenhum mapa'}
                      </p>,
                    ]}
                  </div>,
                ]}
              </div>,

              <button
                key={'mobile-menu-toggle'}
                onClick={() => setIsMobileMenuOpen(true)}
                className={
                  'md:hidden w-10 h-10 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-center text-xl text-amber-500 pointer-events-auto shadow-lg'
                }
              >
                {'☰'}
              </button>,

              <div
                className={
                  'hidden md:flex gap-3 pointer-events-auto bg-slate-900/90 backdrop-blur-xl p-2 rounded-2xl border border-slate-800 shadow-2xl items-center z-[150]'
                }
              >
                {[
                  // GRUPO 1: MAPA (Master Only)
                  mode === 'master' && (
                    <div className={'group relative'}>
                      {[
                        <button
                          className={
                            'bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-400 border border-emerald-500/30 px-3.5 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.05)]'
                          }
                        >
                          {[<span className={'text-sm'}>{'🗺️'}</span>, 'Mapa']}
                        </button>,
                        <div
                          className={
                            'absolute top-full mt-2 right-0 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.6)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col py-2 z-[200] transform origin-top group-hover:scale-100 scale-95 duration-200'
                          }
                        >
                          {[
                            <button
                              onClick={handleUpdateBackground}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-emerald-500/10 border-l-2 border-l-transparent hover:border-l-emerald-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['🖼️ Mudar Imagem Fundo']}
                            </button>,
                            <button
                              onClick={() => setIsMapLibraryOpen(true)}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-emerald-500/10 border-l-2 border-l-transparent hover:border-l-emerald-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['📁 Biblioteca de Mapas']}
                            </button>,
                            <button
                              onClick={handleUpdateGrid}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-emerald-500/10 border-l-2 border-l-transparent hover:border-l-emerald-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['📏 Ajustar Grid de Células']}
                            </button>,
                          ]}
                        </div>,
                      ]}
                    </div>
                  ),

                  <div className={'group relative'}>
                    {[
                      <button
                        className={
                          'bg-purple-950/40 hover:bg-purple-900/60 text-purple-400 border border-purple-500/30 px-3.5 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(139,92,246,0.05)]'
                        }
                      >
                        {[<span className={'text-sm'}>{'👤'}</span>, 'Tokens']}
                      </button>,
                      <div
                        className={
                          'absolute top-full mt-2 right-0 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.6)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col py-2 z-[200] transform origin-top group-hover:scale-100 scale-95 duration-200'
                        }
                      >
                        {[
                          mode === 'master' && (
                            <button
                              onClick={handleAddAllPlayers}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-purple-500/10 border-l-2 border-l-transparent hover:border-l-purple-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['🎲 Puxar Todos os Jogadores']}
                            </button>
                          ),
                          mode === 'master' && (
                            <button
                              onClick={() =>
                                setCreatureSelectorOpen('bestiary')
                              }
                              className={
                                'w-full text-left px-5 py-3 hover:bg-purple-500/10 border-l-2 border-l-transparent hover:border-l-purple-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['👹 Invocar Monstro']}
                            </button>
                          ),
                          mode === 'master' && (
                            <button
                              onClick={() =>
                                setCreatureSelectorOpen('characters')
                              }
                              className={
                                'w-full text-left px-5 py-3 hover:bg-purple-500/10 border-l-2 border-l-transparent hover:border-l-purple-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['👥 Invocar NPC / Figurante']}
                            </button>
                          ),
                          mode === 'master' && (
                            <button
                              onClick={() => setCreatureSelectorOpen('animals')}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-purple-500/10 border-l-2 border-l-transparent hover:border-l-purple-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['🐾 Invocar Animal / Pet']}
                            </button>
                          ),
                          <button
                            onClick={handleAddNewToken}
                            className={
                              'w-full text-left px-5 py-3 hover:bg-purple-500/10 border-l-2 border-l-transparent hover:border-l-purple-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150 border-t border-slate-800/80 mt-1 pt-3'
                            }
                          >
                            {['➕ Criar Token Livre']}
                          </button>,
                          <button
                            onClick={handleAddProp}
                            className={
                              'w-full text-left px-5 py-3 hover:bg-purple-500/10 border-l-2 border-l-transparent hover:border-l-purple-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150 border-t border-slate-800/80 mt-1 pt-3'
                            }
                          >
                            {['📦 Criar Objeto / Cenário (Prop)']}
                          </button>,
                        ].filter(Boolean)}
                      </div>,
                    ]}
                  </div>,

                  <div className={'group relative'}>
                    {[
                      <button
                        className={`bg-amber-950/40 hover:bg-amber-900/60 text-amber-400 border border-amber-500/30 px-3.5 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(245,158,11,0.05)] ${drawMode ? 'border-amber-400 bg-amber-500/20' : ''}`}
                      >
                        {[
                          <span className={'text-sm'}>{'✏️'}</span>,
                          drawMode ? `Desenho: ${drawMode}` : 'Desenhar',
                        ]}
                      </button>,
                      <div
                        className={
                          'absolute top-full mt-2 right-0 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.6)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col py-2 z-[200] transform origin-top group-hover:scale-100 scale-95 duration-200'
                        }
                      >
                        {[
                          <div
                            className={
                              'px-5 py-3 border-b border-slate-800/80 flex items-center justify-between'
                            }
                          >
                            {[
                              <span
                                className={
                                  'text-[9px] font-black text-slate-500 uppercase tracking-widest'
                                }
                              >
                                {'🎨 Cor do Pincel:'}
                              </span>,
                              <input
                                type={'color'}
                                value={drawColor}
                                onChange={(e) => setDrawColor(e.target.value)}
                                className={
                                  'w-6 h-6 bg-transparent cursor-pointer rounded-full overflow-hidden border-0 p-0 hover:scale-110 transition-transform'
                                }
                              />,
                            ]}
                          </div>,
                          <button
                            onClick={() =>
                              setDrawMode(drawMode === 'cone' ? null : 'cone')
                            }
                            className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-amber-500/10 border-l-2 ${drawMode === 'cone' ? 'border-l-amber-500 bg-amber-500/5 text-amber-300' : 'border-l-transparent text-slate-300'}`}
                          >
                            {['📐 Molde de Cone']}
                          </button>,
                          <button
                            onClick={() =>
                              setDrawMode(drawMode === 'line' ? null : 'line')
                            }
                            className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-amber-500/10 border-l-2 ${drawMode === 'line' ? 'border-l-amber-500 bg-amber-500/5 text-amber-300' : 'border-l-transparent text-slate-300'}`}
                          >
                            {['➖ Régua / Linha']}
                          </button>,
                          <button
                            onClick={() =>
                              setDrawMode(
                                drawMode === 'circle' ? null : 'circle'
                              )
                            }
                            className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-amber-500/10 border-l-2 ${drawMode === 'circle' ? 'border-l-amber-500 bg-amber-500/5 text-amber-300' : 'border-l-transparent text-slate-300'}`}
                          >
                            {['⭕ Molde de Círculo']}
                          </button>,
                          <button
                            onClick={() =>
                              setDrawMode(
                                drawMode === 'eraser' ? null : 'eraser'
                              )
                            }
                            className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-red-500/10 border-l-2 ${drawMode === 'eraser' ? 'border-l-red-500 bg-red-500/5 text-red-400' : 'border-l-transparent text-slate-300'}`}
                          >
                            {['🧽 Borracha']}
                          </button>,
                          mode === 'master' && (
                            <button
                              onClick={() =>
                                setDrawMode(drawMode === 'wall' ? null : 'wall')
                              }
                              className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-amber-500/10 border-l-2 ${drawMode === 'wall' ? 'border-l-blue-500 bg-blue-500/5 text-blue-300' : 'border-l-transparent text-slate-300'}`}
                            >
                              {['🧱 Parede de Bloqueio']}
                            </button>
                          ),
                          mode === 'master' && (
                            <button
                              onClick={() => {
                                const walls = battlemapData?.walls || [];
                                if (walls.length > 0) {
                                  const newWalls = [...walls];
                                  newWalls.pop();
                                  updateSessionState({
                                    battlemap: {
                                      ...battlemapData,
                                      walls: newWalls,
                                    },
                                  });
                                }
                              }}
                              className={
                                'w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-red-500/10 border-l-2 border-l-transparent text-rose-300'
                              }
                            >
                              {['🧽 Desfazer Última Parede']}
                            </button>
                          ),
                          <button
                            onClick={() => {
                              if (drawings.length > 0) {
                                const newDrawings = [...drawings];
                                newDrawings.pop();
                                updateSessionState({
                                  battlemap: {
                                    ...battlemapData,
                                    drawings: newDrawings,
                                  },
                                });
                              }
                            }}
                            className={
                              'w-full text-left px-5 py-3 hover:bg-amber-500/10 border-l-2 border-l-transparent hover:border-l-amber-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white border-t border-slate-800/80 mt-1 pt-3 transition-all duration-150'
                            }
                          >
                            {['↩️ Desfazer Último']}
                          </button>,
                        ].filter(Boolean)}
                      </div>,
                    ]}
                  </div>,

                  // GRUPO 4: NÉVOA DE GUERRA (Master Only)
                  mode === 'master' && (
                    <div className={'group relative'}>
                      {[
                        <button
                          className={`bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-400 border border-indigo-500/30 px-3.5 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(99,102,241,0.05)] ${isFogMode ? 'border-indigo-400 bg-indigo-500/20' : ''}`}
                        >
                          {[
                            <span className={'text-sm'}>{'🌫️'}</span>,
                            isFogMode
                              ? `Névoa: ${fogBrushType === 'hide' ? 'Esconder' : 'Revelar'}`
                              : 'Névoa',
                          ]}
                        </button>,
                        <div
                          className={
                            'absolute top-full mt-2 right-0 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.6)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col py-2 z-[200] transform origin-top group-hover:scale-100 scale-95 duration-200'
                          }
                        >
                          {[
                            <button
                              onClick={() =>
                                updateSessionState({
                                  battlemap: {
                                    ...battlemapData,
                                    fogEnabled: !isFogMode,
                                  },
                                })
                              }
                              className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-indigo-500/10 border-l-2 ${isFogMode ? 'border-l-indigo-500 bg-indigo-500/5 text-indigo-300' : 'border-l-transparent text-slate-300'}`}
                            >
                              {[
                                isFogMode
                                  ? '✅ Ativa (Desligar)'
                                  : '❌ Inativa (Ativar)',
                              ]}
                            </button>,
                            isFogMode && (
                              <button
                                onClick={() => setFogBrushType('reveal')}
                                className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-indigo-500/10 border-l-2 ${fogBrushType === 'reveal' ? 'border-l-indigo-500 bg-indigo-500/5 text-indigo-300' : 'border-l-transparent text-slate-300'}`}
                              >
                                {['👁️ Pincel: Revelar']}
                              </button>
                            ),
                            isFogMode && (
                              <button
                                onClick={() => setFogBrushType('hide')}
                                className={`w-full text-left px-5 py-3 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-150 hover:bg-indigo-500/10 border-l-2 ${fogBrushType === 'hide' ? 'border-l-indigo-500 bg-indigo-500/5 text-indigo-300' : 'border-l-transparent text-slate-300'}`}
                              >
                                {['🌑 Pincel: Esconder']}
                              </button>
                            ),
                          ].filter(Boolean)}
                        </div>,
                      ]}
                    </div>
                  ),

                  <div className={'group relative'}>
                    {[
                      <button
                        className={
                          'bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 px-3.5 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(239,68,68,0.05)]'
                        }
                      >
                        {[<span className={'text-sm'}>{'⚙️'}</span>, 'Ações']}
                      </button>,
                      <div
                        className={
                          'absolute top-full mt-2 right-0 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.6)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col py-2 z-[200] transform origin-top group-hover:scale-100 scale-95 duration-200'
                        }
                      >
                        {[
                          mode === 'master' && (
                            <button
                              onClick={handleNextTurn}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-emerald-500/10 border-l-2 border-l-transparent hover:border-l-emerald-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:text-emerald-300 transition-all duration-150 font-black'
                              }
                            >
                              {['▶️ Passar Vez (Próximo)']}
                            </button>
                          ),
                          <button
                            onClick={handleClearDrawings}
                            className={
                              'w-full text-left px-5 py-3 hover:bg-red-500/10 border-l-2 border-l-transparent hover:border-l-red-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                            }
                          >
                            {['🧹 Limpar Desenhos']}
                          </button>,
                          mode === 'master' && (
                            <button
                              onClick={handleClearWalls}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-red-500/10 border-l-2 border-l-transparent hover:border-l-red-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-all duration-150'
                              }
                            >
                              {['🧱× Limpar Todas as Paredes']}
                            </button>
                          ),
                          mode === 'master' && (
                            <button
                              onClick={handleClearTokens}
                              className={
                                'w-full text-left px-5 py-3 hover:bg-red-500/10 border-l-2 border-l-transparent hover:border-l-red-500 hover:pl-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-300 transition-all duration-150 border-t border-slate-800/80 mt-1 pt-3'
                              }
                            >
                              {['🗑️ Limpar Todos os Tokens']}
                            </button>
                          ),
                        ].filter(Boolean)}
                      </div>,
                    ]}
                  </div>,

                  <button
                    onClick={() => {
                      const nextState = !isFocusMode;
                      setIsFocusMode(nextState);
                      if (nextState && !document.fullscreenElement) {
                        try {
                          document.documentElement.requestFullscreen();
                        } catch (e) {
                          console.warn('Não foi possível abrir tela cheia:', e);
                        }
                      } else if (!nextState && document.fullscreenElement) {
                        try {
                          document.exitFullscreen();
                        } catch (e) {
                          console.warn(
                            'Não foi possível sair da tela cheia:',
                            e
                          );
                        }
                      }
                    }}
                    className={`bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-400 border border-indigo-500/30 px-3.5 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(99,102,241,0.05)] ${isFocusMode ? 'border-amber-400 bg-amber-500/20 text-amber-300' : ''}`}
                    title={'Modo Cinema / Projeção em TV (Tecla F)'}
                  >
                    {[
                      <span className={'text-sm'}>{'🎬'}</span>,
                      'Modo Cinema / TV',
                    ]}
                  </button>,

                  <div className={'w-px bg-slate-800 h-6 mx-1'} />,

                  <div
                    className={
                      'flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800'
                    }
                  >
                    {[
                      <button
                        onClick={() =>
                          setCamera((prev) => ({
                            ...prev,
                            scale: Math.max(0.1, prev.scale - 0.15),
                          }))
                        }
                        className={
                          'w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all'
                        }
                        title={'Diminuir Zoom'}
                      >
                        {'➖'}
                      </button>,
                      <button
                        onClick={() =>
                          setCamera((prev) => ({
                            ...prev,
                            scale: Math.min(10, prev.scale + 0.15),
                          }))
                        }
                        className={
                          'w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all'
                        }
                        title={'Aumentar Zoom'}
                      >
                        {'➕'}
                      </button>,
                      <button
                        onClick={() => setCamera({ x: 0, y: 0, scale: 1 })}
                        className={
                          'px-3 py-1.5 bg-slate-900 border border-slate-700 hover:border-amber-500/50 hover:text-amber-400 text-slate-400 text-[9px] font-black uppercase rounded-lg transition-all'
                        }
                        title={'Centralizar Câmera no Mapa'}
                      >
                        {'🎯 Centro'}
                      </button>,
                      <span
                        className={
                          'text-[9px] font-black text-slate-500 w-12 text-center select-none'
                        }
                      >{`${Math.round(camera.scale * 100)}%`}</span>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </header>
        ),

        // PÍLULA FLUTUANTE NO MODO FOCO / CINEMA
        isFocusMode && (
          <div
            key={'focus-mode-exit'}
            className={
              'absolute top-4 right-4 z-[300] flex items-center gap-2 animate-fade-in pointer-events-auto opacity-40 hover:opacity-100 transition-opacity'
            }
          >
            {[
              <div
                className={
                  'hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-amber-500/30 text-[9px] font-black uppercase text-amber-400/90 tracking-widest backdrop-blur-md'
                }
              >
                {[
                  <span
                    className={'w-2 h-2 rounded-full bg-red-500 animate-pulse'}
                  />,
                  'Modo Cinema / Projeção',
                ]}
              </div>,
              <button
                onClick={() => {
                  setIsFocusMode(false);
                  if (document.fullscreenElement) {
                    try {
                      document.exitFullscreen();
                    } catch (e) {
                      console.warn('Não foi possível sair da tela cheia:', e);
                    }
                  }
                }}
                className={
                  'bg-slate-900/95 hover:bg-slate-800 text-amber-400 border border-amber-500/40 backdrop-blur-xl px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-black uppercase tracking-wider shadow-2xl transition-all hover:scale-105 active:scale-95'
                }
              >
                {[<span>{'🎬'}</span>, 'Sair do Cinema (F ou ESC)']}
              </button>,
            ]}
          </div>
        ),

        <div
          key={'canvas-container'}
          ref={containerRef}
          className={`w-full h-full relative outline-none ${isDraggingCanvas ? 'cursor-grabbing' : 'cursor-grab'} overflow-hidden touch-none`}
          onPointerDown={handlePointerDown}
          onWheel={handleWheel}
          onDoubleClick={(e) => {
            if (drawMode || draggingToken) return;
            e.preventDefault();
            e.stopPropagation();
            const rect = cameraRef.current.getBoundingClientRect();
            const worldX = (e.clientX - rect.left) / camera.scale;
            const worldY = (e.clientY - rect.top) / camera.scale;
            const newPing = {
              id: Date.now(),
              x: worldX,
              y: worldY,
              sender: characterName,
            };
            const activePings = (battlemapData?.pings || []).filter(
              (p) => Date.now() - p.id < 3000
            );
            updateSessionState({
              battlemap: { ...battlemapData, pings: [...activePings, newPing] },
            });
          }}
        >
          {[
            <div
              key={'camera'}
              ref={cameraRef}
              className={'absolute top-1/2 left-1/2 origin-center'}
              style={{
                transform: `translate(calc(-50% + ${camera.x}px), calc(-50% + ${camera.y}px)) scale(${camera.scale})`,
              }}
            >
              {[
                // Mapa (Fundo)
                activeMap.imageUrl ? (
                  <img
                    key={'map-image'}
                    src={parseImageUrl(activeMap.imageUrl)}
                    className={'block pointer-events-none'}
                    style={{
                      filter: 'drop-shadow(0 0 50px rgba(0,0,0,0.5))',
                      maxWidth: 'none', // Importante: Impede que o Tailwind/Mobile redimensione o mapa
                      width: 'auto',
                    }}
                    alt={'Mapa'}
                  />
                ) : (
                  <div
                    className={
                      'w-[800px] h-[600px] bg-slate-900 border-4 border-dashed border-slate-800 flex items-center justify-center rounded-[3rem]'
                    }
                  >
                    {[
                      <span
                        className={
                          'text-slate-700 font-black text-2xl uppercase tracking-widest'
                        }
                      >
                        {'Vazio'}
                      </span>,
                    ]}
                  </div>
                ),

                // Malha do Grid (Sobreposta)
                activeMap.imageUrl && activeMap.gridSize > 0 && (
                  <div
                    key={'grid-overlay'}
                    className={'absolute inset-0 pointer-events-none'}
                    style={{
                      backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                      backgroundSize: `${activeMap.gridSize}px ${activeMap.gridSize}px`,
                      backgroundPosition: `${activeMap.offsetX}px ${activeMap.offsetY}px`,
                    }}
                  />
                ),

                // --- EFEITOS E DESENHOS ---
                [...drawings, currentDraw].filter(Boolean).map((d) => {
                  const dx = d.endX - d.startX;
                  const dy = d.endY - d.startY;
                  const distance = Math.sqrt(dx * dx + dy * dy);
                  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

                  const gs = activeMap.gridSize || 50;
                  const cellCount = (distance / gs).toFixed(1);
                  const distanceFeet = Math.round((distance / gs) * 5); // 5 pés por quadrado
                  const distanceMeters = ((distance / gs) * 1.5).toFixed(1); // 1.5 metros por quadrado

                  if (d.shape === 'circle') {
                    return (
                      <div
                        key={d.id || 'current'}
                        onClick={(e) => {
                          if (drawMode === 'eraser' && d.id) {
                            e.stopPropagation();
                            updateSessionState({
                              battlemap: {
                                ...battlemapData,
                                drawings: drawings.filter((x) => x.id !== d.id),
                              },
                            });
                          }
                        }}
                        className={`absolute rounded-full border-[3px] opacity-60 bg-white/10 flex items-center justify-center transition-all ${drawMode === 'eraser' ? 'pointer-events-auto cursor-pointer hover:bg-red-500/40 hover:border-red-500 hover:opacity-100 z-50 ring-4 ring-transparent hover:ring-red-500/50' : 'pointer-events-none'}`}
                        style={{
                          left: `${d.startX}px`,
                          top: `${d.startY}px`,
                          width: `${distance * 2}px`,
                          height: `${distance * 2}px`,
                          transform: 'translate(-50%, -50%)',
                          borderColor: d.color || '#f59e0b',
                          backgroundColor: d.color ? `${d.color}33` : undefined, // 20% opacity
                        }}
                      >
                        {[
                          <div
                            key={'circle-ruler-badge'}
                            className={
                              'absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 border-2 border-amber-500/70 px-3 py-1 rounded-xl text-[10px] font-black tracking-widest text-amber-400 whitespace-nowrap shadow-2xl z-50 pointer-events-none select-none text-center'
                            }
                          >{`Raio: ${cellCount} Qdr | ${distanceFeet} ft | ${distanceMeters} m`}</div>,
                        ]}
                      </div>
                    );
                  }
                  if (d.shape === 'line') {
                    return (
                      <div
                        key={d.id || 'current'}
                        onClick={(e) => {
                          if (drawMode === 'eraser' && d.id) {
                            e.stopPropagation();
                            updateSessionState({
                              battlemap: {
                                ...battlemapData,
                                drawings: drawings.filter((x) => x.id !== d.id),
                              },
                            });
                          }
                        }}
                        className={`absolute origin-left opacity-80 rounded-full flex items-center justify-center transition-all ${drawMode === 'eraser' ? 'pointer-events-auto cursor-pointer hover:bg-red-500 hover:opacity-100 z-50 ring-4 ring-transparent hover:ring-red-500/50' : 'pointer-events-none'}`}
                        style={{
                          left: `${d.startX}px`,
                          top: `${d.startY}px`,
                          width: `${distance}px`,
                          height: `${Math.max(10, (activeMap.gridSize || 50) / 2)}px`,
                          transform: `translateY(-50%) rotate(${angle}deg)`,
                          backgroundColor: d.color || '#f59e0b',
                          boxShadow: `0 0 15px ${d.color || '#f59e0b'}`,
                        }}
                      >
                        {[
                          <div
                            key={'line-ruler-badge'}
                            className={
                              'absolute bg-slate-900 border-2 border-amber-500/70 px-3 py-1 rounded-xl text-[10px] font-black tracking-widest text-amber-400 whitespace-nowrap shadow-2xl z-50 pointer-events-none select-none text-center'
                            }
                            style={{
                              left: '50%',
                              top: '-25px',
                              transform: `translate(-50%, -100%) rotate(${-angle}deg)`,
                            }}
                          >{`${cellCount} Qdr | ${distanceFeet} ft | ${distanceMeters} m`}</div>,
                        ]}
                      </div>
                    );
                  }
                  if (d.shape === 'cone') {
                    return (
                      <div
                        key={d.id || 'current'}
                        onClick={(e) => {
                          if (drawMode === 'eraser' && d.id) {
                            e.stopPropagation();
                            updateSessionState({
                              battlemap: {
                                ...battlemapData,
                                drawings: drawings.filter((x) => x.id !== d.id),
                              },
                            });
                          }
                        }}
                        className={`absolute origin-left flex items-center justify-center transition-all ${drawMode === 'eraser' ? 'pointer-events-auto cursor-pointer hover:bg-red-500/20 hover:opacity-100 z-50 ring-4 ring-transparent hover:ring-red-500/50' : 'pointer-events-none'}`}
                        style={{
                          left: `${d.startX}px`,
                          top: `${d.startY}px`,
                          width: `${distance}px`,
                          height: `${distance}px`,
                          transform: `translateY(-50%) rotate(${angle}deg)`,
                        }}
                      >
                        {[
                          <div
                            className={'absolute inset-0 opacity-50'}
                            style={{
                              clipPath: 'polygon(0 50%, 100% 0, 100% 100%)',
                              backgroundColor: d.color || '#f59e0b',
                            }}
                          />,
                          <div
                            key={'cone-ruler-badge'}
                            className={
                              'absolute bg-slate-900 border-2 border-amber-500/70 px-3 py-1 rounded-xl text-[10px] font-black tracking-widest text-amber-400 whitespace-nowrap shadow-2xl z-50 pointer-events-none select-none text-center'
                            }
                            style={{
                              left: '50%',
                              top: '-25px',
                              transform: `translate(-50%, -100%) rotate(${-angle}deg)`,
                            }}
                          >{`Cone: ${cellCount} Qdr | ${distanceFeet} ft | ${distanceMeters} m`}</div>,
                        ]}
                      </div>
                    );
                  }
                }),

                // Paredes (Apenas Master ou levemente visível)
                [
                  ...(battlemapData.walls || []),
                  currentDraw?.shape === 'wall' ? currentDraw : null,
                ]
                  .filter(Boolean)
                  .map((w) => {
                    const dx = w.endX - w.startX;
                    const dy = w.endY - w.startY;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

                    if (mode !== 'master' && w.id) return null; // Jogador não vê as linhas de parede

                    return (
                      <div
                        key={w.id || 'current_wall'}
                        className={
                          'absolute origin-left pointer-events-none rounded-full z-40'
                        }
                        style={{
                          left: `${w.startX}px`,
                          top: `${w.startY}px`,
                          width: `${distance}px`,
                          height: `6px`,
                          transform: `translateY(-50%) rotate(${angle}deg)`,
                          backgroundColor: '#3b82f6', // Blue for master
                          boxShadow: '0 0 10px #3b82f6',
                          opacity: 0.8,
                        }}
                      />
                    );
                  }),

                // Tokens
                [...tokens]
                  .sort((a, b) => {
                    if (mode === 'master') return 0;
                    const aIsMine =
                      a.name === characterName || a.createdBy === characterName;
                    const bIsMine =
                      b.name === characterName || b.createdBy === characterName;
                    if (aIsMine && !bIsMine) return 1; // Coloca pro final (renderiza por cima)
                    if (!aIsMine && bIsMine) return -1;
                    return 0;
                  })
                  .map((t) => {
                    const isDraggingThis =
                      draggingToken && draggingToken.id === t.id;
                    const renderToken = isDraggingThis ? draggingToken : t;
                    const gs = activeMap.gridSize || 50;

                    const isSelected = selectedTokenId === t.id;

                    return (
                      <div
                        key={t.id}
                        className={`absolute group ${isDraggingThis ? 'z-50' : isSelected ? 'z-40' : 'z-10'}`}
                        style={{
                          left: `${renderToken.x}px`,
                          top: `${renderToken.y}px`,
                          width: `${gs * (t.size || 1)}px`,
                          height: `${gs * (t.size || 1)}px`,
                        }}
                      >
                        {[
                          // Aura (renderizada atrás do token, ancorada no centro)
                          t.auraRadius > 0 && (
                            <div
                              key={'aura'}
                              className={
                                'absolute rounded-full pointer-events-none opacity-30 animate-pulse-soft border-2'
                              }
                              style={{
                                width: `${t.auraRadius * gs * 2 + gs * (t.size || 1)}px`,
                                height: `${t.auraRadius * gs * 2 + gs * (t.size || 1)}px`,
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                backgroundColor: t.auraColor || '#3b82f6',
                                borderColor: t.auraColor || '#3b82f6',
                                zIndex: -1,
                              }}
                            />
                          ),

                          // Retícula de Marcação de Alvo (Target Lock Reticle)
                          (() => {
                            const isTargeted = Object.values(
                              sessionState.targetLock || {}
                            ).some((lock) => lock.tokenId === t.id);
                            if (!isTargeted) return null;
                            return (
                              <div
                                key={'target-lock-reticle'}
                                className={
                                  'absolute rounded-full pointer-events-none border-4 border-dashed border-red-500 animate-spin z-30'
                                }
                                style={{
                                  width: `calc(100% + 16px)`,
                                  height: `calc(100% + 16px)`,
                                  top: '-8px',
                                  left: '-8px',
                                  animationDuration: '8s',
                                  boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)',
                                }}
                              />
                            );
                          })(),

                          <div
                            key={'token-img-container'}
                            onPointerDown={(e) => handleTokenPointerDown(e, t)}
                            onMouseEnter={() => {
                              if (mode === 'master') setHoveredTokenId(t.id);
                            }}
                            onMouseLeave={() => {
                              if (mode === 'master') setHoveredTokenId(null);
                            }}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (
                                mode === 'master' ||
                                t.name === characterName ||
                                t.createdBy === characterName
                              ) {
                                setContextMenu({
                                  token: t,
                                  x: e.clientX,
                                  y: e.clientY,
                                });
                              }
                            }}
                            className={`w-full h-full rounded-full border-2 shadow-2xl overflow-hidden cursor-pointer hover:border-amber-500 hover:scale-105 transition-all duration-200 ${
                              isSelected
                                ? 'border-amber-500 ring-4 ring-amber-500/30 scale-105 shadow-[0_0_25px_rgba(245,158,11,0.65)]'
                                : 'border-white/20'
                            } ${isDraggingThis ? 'border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.5)]' : ''}`}
                          >
                            {[
                              renderToken.imageUrl ? (
                                <img
                                  src={parseImageUrl(renderToken.imageUrl)}
                                  className={
                                    'w-full h-full object-cover pointer-events-none'
                                  }
                                />
                              ) : (
                                <div
                                  className={
                                    'w-full h-full bg-slate-800 flex items-center justify-center pointer-events-none'
                                  }
                                >
                                  <span
                                    className={
                                      'text-[10px] font-black uppercase text-slate-400'
                                    }
                                  >
                                    {renderToken.name.substring(0, 2)}
                                  </span>
                                </div>
                              ),
                            ]}
                          </div>,

                          // UI PARA INIMIGOS / OUTROS JOGADORES (Fica soterrado pela névoa)
                          !(
                            mode === 'master' ||
                            t.name === characterName ||
                            t.createdBy === characterName
                          ) && (
                            <React.Fragment>
                              {[
                                <div
                                  key={'status-markers'}
                                  className={
                                    'absolute top-0 right-0 flex flex-wrap-reverse gap-0.5 justify-end pointer-events-none z-20'
                                  }
                                >
                                  {(t.status || []).map((s) => (
                                    <span
                                      key={s}
                                      className={
                                        'text-lg drop-shadow-md animate-bounce-soft'
                                      }
                                      style={{
                                        animationDelay: `${Math.random()}s`,
                                      }}
                                    >
                                      {STATUS_ICONS[s] || '❓'}
                                    </span>
                                  ))}
                                </div>,

                                <div
                                  key={'token-name-label'}
                                  className={
                                    'absolute top-[104%] left-1/2 -translate-x-1/2 bg-slate-950/90 backdrop-blur-sm border border-slate-800/80 px-2.5 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider text-slate-300 shadow-2xl pointer-events-none z-30 select-none max-w-[130px] truncate text-center'
                                  }
                                >
                                  {renderToken.name}
                                </div>,
                              ]}
                            </React.Fragment>
                          ),
                        ]}
                      </div>
                    );
                  }),

                // Névoa de Guerra (Layer Global com Máscara SVG)
                isFogMode && (
                  <svg
                    key={'global-fog-overlay'}
                    className={'absolute pointer-events-none z-[90]'}
                    style={{
                      width: '20000px',
                      height: '20000px',
                      left: '-10000px',
                      top: '-10000px',
                    }}
                  >
                    {[
                      <defs key={'defs'}>
                        {[
                          <filter id={'fog-blur'}>
                            {[<feGaussianBlur stdDeviation={'12'} />]}
                          </filter>,
                          <mask id={'fog-mask'}>
                            {[
                              <rect
                                width={'20000'}
                                height={'20000'}
                                fill={'white'}
                              />,

                              <g filter={'url(#fog-blur)'}>
                                {[
                                  // Os jogadores criam buracos pretos na máscara
                                  ...(() => {
                                    const maskElements = [];
                                    const walls = battlemapData.walls || [];
                                    const gs = activeMap.gridSize || 50;

                                    const intersect = (
                                      x1,
                                      y1,
                                      x2,
                                      y2,
                                      x3,
                                      y3,
                                      x4,
                                      y4
                                    ) => {
                                      const den =
                                        (x1 - x2) * (y3 - y4) -
                                        (y1 - y2) * (x3 - x4);
                                      if (den === 0) return false;
                                      const t =
                                        ((x1 - x3) * (y3 - y4) -
                                          (y1 - y3) * (x3 - x4)) /
                                        den;
                                      const u =
                                        -(
                                          (x1 - x2) * (y1 - y3) -
                                          (y1 - y2) * (x1 - x3)
                                        ) / den;
                                      return t > 0 && t < 1 && u > 0 && u < 1;
                                    };

                                    tokens.forEach((t) => {
                                      // 1. Isolamento de Visão:
                                      // Se não for player nem criador, não dá visão global (monstros não iluminam o mapa).
                                      if (
                                        t.type !== 'player' &&
                                        t.createdBy !== characterName
                                      )
                                        return;
                                      // Se for modo player, ele SÓ VÊ o próprio token.
                                      if (
                                        mode === 'player' &&
                                        t.name !== characterName &&
                                        t.createdBy !== characterName
                                      )
                                        return;

                                      // 2. Visão acompanha o arraste em tempo real
                                      const isDraggingThis =
                                        draggingToken &&
                                        draggingToken.id === t.id;
                                      const actualX = isDraggingThis
                                        ? draggingToken.x
                                        : t.x;
                                      const actualY = isDraggingThis
                                        ? draggingToken.y
                                        : t.y;

                                      const tx =
                                        actualX + (gs * (t.size || 1)) / 2;
                                      const ty =
                                        actualY + (gs * (t.size || 1)) / 2;

                                      let vRange = t.visionRadius || 3;
                                      if (t.visionType === 'ft')
                                        vRange = vRange / 5;
                                      if (t.visionType === 'm')
                                        vRange = vRange / 1.5;

                                      const tokGx = Math.floor(tx / gs);
                                      const tokGy = Math.floor(ty / gs);
                                      const maxCells = Math.ceil(vRange);

                                      // 3. Line of Sight (Paredes) - Varre apenas a área próxima
                                      for (
                                        let dx = -maxCells;
                                        dx <= maxCells;
                                        dx++
                                      ) {
                                        for (
                                          let dy = -maxCells;
                                          dy <= maxCells;
                                          dy++
                                        ) {
                                          const gx = tokGx + dx;
                                          const gy = tokGy + dy;
                                          const centerX = gx * gs + gs / 2;
                                          const centerY = gy * gs + gs / 2;

                                          // Distância circular
                                          const dist = Math.sqrt(
                                            Math.pow(centerX - tx, 2) +
                                              Math.pow(centerY - ty, 2)
                                          );
                                          if (dist <= vRange * gs) {
                                            // Raycast do centro do token até o centro da célula
                                            const hitWall = walls.some((w) =>
                                              intersect(
                                                tx,
                                                ty,
                                                centerX,
                                                centerY,
                                                w.startX,
                                                w.startY,
                                                w.endX,
                                                w.endY
                                              )
                                            );
                                            if (!hitWall) {
                                              maskElements.push(
                                                <rect
                                                  key={`vis-${t.id}-${gx}-${gy}`}
                                                  x={gx * gs + 10000}
                                                  y={gy * gs + 10000}
                                                  width={gs + 1.2}
                                                  height={gs + 1.2}
                                                  fill={'black'}
                                                />
                                              );
                                            }
                                          }
                                        }
                                      }
                                    });
                                    return maskElements;
                                  })(),

                                  // O Mestre revela blocos específicos manualmente
                                  ...(localFog !== null
                                    ? localFog
                                    : battlemapData.fog || []
                                  ).map((key) => {
                                    const [gx, gy] = key.split(',').map(Number);
                                    const gs = activeMap.gridSize || 50;
                                    return (
                                      <rect
                                        key={`fog-rect-${key}`}
                                        x={gx * gs + 10000}
                                        y={gy * gs + 10000}
                                        width={gs + 1.5}
                                        height={gs + 1.5}
                                        fill={'black'}
                                      />
                                    );
                                  }),
                                ]}
                              </g>,
                            ]}
                          </mask>,
                        ]}
                      </defs>,
                      <rect
                        width={'20000'}
                        height={'20000'}
                        fill={
                          mode === 'master'
                            ? 'rgba(0,0,0,0.6)'
                            : 'rgba(0,0,0,1)'
                        }
                        mask={'url(#fog-mask)'}
                      />,
                    ]}
                  </svg>
                ),

                // UI LAYER SUPREMA (Para não cortar no Fog)
                tokens.map((t) => {
                  const isDraggingThis =
                    draggingToken && draggingToken.id === t.id;
                  const renderToken = isDraggingThis ? draggingToken : t;
                  const gs = activeMap.gridSize || 50;
                  const isSelected = selectedTokenId === t.id;
                  const canEdit =
                    mode === 'master' ||
                    t.name === characterName ||
                    t.createdBy === characterName;

                  // Se o token for de um jogador, buscamos os dados em tempo real de allCharacters
                  const associatedChar = allCharacters?.find(
                    (c) => c.name.toLowerCase() === t.name.toLowerCase()
                  );
                  const isPlayerToken =
                    t.type === 'player' || associatedChar !== undefined;

                  let tokenHp = t.hp;
                  let tokenMaxHp = t.maxHp;

                  if (isPlayerToken && associatedChar?.sheetData?.recursos) {
                    const recs = associatedChar.sheetData.recursos;
                    const pvMax = parseInt(recs['PV Máximo']) || 10;
                    const pvPerdido = parseInt(recs['PV Perdido']) || 0;
                    const pvTemp = parseInt(recs['PV Temporário']) || 0;
                    tokenHp = pvMax - pvPerdido + pvTemp;
                    tokenMaxHp = pvMax;
                  } else {
                    if (tokenHp === undefined)
                      tokenHp = t.maxHp !== undefined ? t.maxHp : 100;
                    if (tokenMaxHp === undefined) tokenMaxHp = 100;
                  }

                  return (
                    <div
                      key={`ui-sup-${t.id}`}
                      className={'absolute z-[100] pointer-events-none'}
                      style={{
                        left: `${renderToken.x}px`,
                        top: `${renderToken.y}px`,
                        width: `${gs * (t.size || 1)}px`,
                        height: `${gs * (t.size || 1)}px`,
                      }}
                    >
                      {[
                        // Tooltip de Mini-Ficha para o Mestre (QoL)
                        hoveredTokenId === t.id &&
                          mode === 'master' &&
                          (() => {
                            const mData = allAvailableNPCs.find(
                              (c) =>
                                (c.name || c.title || '').toLowerCase() ===
                                t.name.toLowerCase()
                            );
                            if (!mData) return null;
                            return (
                              <div
                                key={'mini-fiche-tooltip'}
                                className={
                                  'absolute left-[105%] top-0 bg-slate-950/95 backdrop-blur-md border-2 border-indigo-500/40 p-4 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] pointer-events-none select-none min-w-[200px] max-w-[280px] z-[500] animate-scale-in flex flex-col gap-2'
                                }
                              >
                                {[
                                  <div
                                    className={
                                      'flex justify-between items-start border-b border-slate-800 pb-2 gap-2'
                                    }
                                  >
                                    {[
                                      <div className={'min-w-0 flex-1'}>
                                        {[
                                          <h4
                                            className={
                                              'text-xs font-black uppercase text-amber-500 tracking-tighter truncate'
                                            }
                                          >
                                            {mData.name || mData.title}
                                          </h4>,
                                          mData.type && (
                                            <span
                                              className={
                                                'text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-0.5 block truncate'
                                              }
                                            >
                                              {mData.type}
                                            </span>
                                          ),
                                        ]}
                                      </div>,
                                      mData.cr && (
                                        <span
                                          className={
                                            'bg-amber-600/10 border border-amber-500/20 text-amber-500 text-[8px] font-black uppercase px-1.5 py-0.5 rounded flex-shrink-0'
                                          }
                                        >{`CR ${mData.cr}`}</span>
                                      ),
                                    ]}
                                  </div>,
                                  <div className={'flex gap-2'}>
                                    {[
                                      <div
                                        className={
                                          'flex-1 bg-red-950/30 border border-red-900/30 rounded-xl px-2 py-1.5 flex items-center justify-center gap-1.5'
                                        }
                                      >
                                        {[
                                          <span className={'text-xs'}>
                                            {'❤️'}
                                          </span>,
                                          <span
                                            className={
                                              'text-red-400 font-black text-xs'
                                            }
                                          >
                                            {mData.hp || t.hp || '100'}
                                          </span>,
                                        ]}
                                      </div>,
                                      <div
                                        className={
                                          'flex-1 bg-blue-950/30 border border-blue-900/30 rounded-xl px-2 py-1.5 flex items-center justify-center gap-1.5'
                                        }
                                      >
                                        {[
                                          <span className={'text-xs'}>
                                            {'🛡️'}
                                          </span>,
                                          <span
                                            className={
                                              'text-blue-400 font-black text-xs'
                                            }
                                          >
                                            {mData.ca || t.ca || '10'}
                                          </span>,
                                        ]}
                                      </div>,
                                    ]}
                                  </div>,
                                  mData.description && (
                                    <p
                                      className={
                                        'text-[9px] text-slate-400 italic leading-relaxed line-clamp-4 border-t border-slate-800/40 pt-2'
                                      }
                                    >
                                      {mData.description}
                                    </p>
                                  ),
                                ]}
                              </div>
                            );
                          })(),

                        // HUD Rápido do Mestre / Proprietário (Focado em HP)
                        isSelected && canEdit && (
                          <div
                            key={'token-quick-hud'}
                            className={
                              'absolute bottom-[108%] left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 bg-slate-950/95 backdrop-blur-md border border-amber-500/40 p-2.5 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] pointer-events-auto select-none min-w-[150px] animate-scale-in'
                            }
                            onClick={(e) => e.stopPropagation()}
                            onPointerDown={(e) => e.stopPropagation()}
                          >
                            {[
                              <div
                                className={
                                  'w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5'
                                }
                              >
                                {[
                                  <div
                                    className={
                                      'h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-300'
                                    }
                                    style={{
                                      width: `${Math.max(0, Math.min(100, (tokenHp / tokenMaxHp) * 100))}%`,
                                    }}
                                  />,
                                ]}
                              </div>,

                              <div
                                className={
                                  'flex justify-between items-center w-full px-1 mt-1 text-[9px] font-black text-slate-300 uppercase tracking-wider'
                                }
                              >
                                {[
                                  <span className={'text-red-400 font-bold'}>
                                    {'❤️ PV'}
                                  </span>,
                                  <span
                                    className={'font-black'}
                                  >{`${tokenHp} / ${tokenMaxHp}`}</span>,
                                ]}
                              </div>,

                              <div className={'flex items-center gap-1 mt-1'}>
                                {[
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (isPlayerToken && updateCharacterHP) {
                                        updateCharacterHP(t.name, -5);
                                      } else {
                                        const cur =
                                          t.hp !== undefined ? t.hp : 100;
                                        const newVal = Math.max(0, cur - 5);
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, hp: newVal }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }
                                    }}
                                    className={
                                      'w-7 h-7 bg-red-950/40 hover:bg-red-600/20 border border-red-500/30 hover:border-red-500 text-red-400 rounded-lg text-[9px] font-black transition-all flex items-center justify-center'
                                    }
                                  >
                                    {'-5'}
                                  </button>,
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (isPlayerToken && updateCharacterHP) {
                                        updateCharacterHP(t.name, -1);
                                      } else {
                                        const cur =
                                          t.hp !== undefined ? t.hp : 100;
                                        const newVal = Math.max(0, cur - 1);
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, hp: newVal }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }
                                    }}
                                    className={
                                      'w-7 h-7 bg-red-950/40 hover:bg-red-600/20 border border-red-500/30 hover:border-red-500 text-red-400 rounded-lg text-[9px] font-black transition-all flex items-center justify-center'
                                    }
                                  >
                                    {'-1'}
                                  </button>,
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (isPlayerToken && updateCharacterHP) {
                                        updateCharacterHP(t.name, 1);
                                      } else {
                                        const cur =
                                          t.hp !== undefined ? t.hp : 100;
                                        const max =
                                          t.maxHp !== undefined ? t.maxHp : 100;
                                        const newVal = Math.min(max, cur + 1);
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, hp: newVal }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }
                                    }}
                                    className={
                                      'w-7 h-7 bg-emerald-950/40 hover:bg-emerald-600/20 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 rounded-lg text-[9px] font-black transition-all flex items-center justify-center'
                                    }
                                  >
                                    {'+1'}
                                  </button>,
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (isPlayerToken && updateCharacterHP) {
                                        updateCharacterHP(t.name, 5);
                                      } else {
                                        const cur =
                                          t.hp !== undefined ? t.hp : 100;
                                        const max =
                                          t.maxHp !== undefined ? t.maxHp : 100;
                                        const newVal = Math.min(max, cur + 5);
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, hp: newVal }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }
                                    }}
                                    className={
                                      'w-7 h-7 bg-emerald-950/40 hover:bg-emerald-600/20 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 rounded-lg text-[9px] font-black transition-all flex items-center justify-center'
                                    }
                                  >
                                    {'+5'}
                                  </button>,
                                ]}
                              </div>,

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const amt = prompt(
                                    'Insira a quantidade de Dano (-) ou Cura (+):'
                                  );
                                  if (amt !== null && !isNaN(parseInt(amt))) {
                                    const val = parseInt(amt);
                                    if (isPlayerToken && updateCharacterHP) {
                                      updateCharacterHP(t.name, val);
                                    } else {
                                      const cur =
                                        t.hp !== undefined ? t.hp : 100;
                                      const max =
                                        t.maxHp !== undefined ? t.maxHp : 100;
                                      const newVal = Math.max(
                                        0,
                                        Math.min(max, cur + val)
                                      );
                                      const newTokens = tokens.map((tok) =>
                                        tok.id === t.id
                                          ? { ...tok, hp: newVal }
                                          : tok
                                      );
                                      updateSessionState({
                                        battlemap: {
                                          ...battlemapData,
                                          tokens: newTokens,
                                        },
                                      });
                                    }
                                  }
                                }}
                                className={
                                  'w-full bg-slate-900/60 hover:bg-amber-600 hover:text-slate-950 border border-slate-800 text-slate-300 text-[8px] font-black uppercase py-1.5 rounded-lg transition-all text-center tracking-wider mt-1 flex items-center justify-center gap-1'
                                }
                              >
                                {'⚡ Dano / Cura'}
                              </button>,
                            ]}
                          </div>
                        ),

                        <div
                          key={'status-markers'}
                          className={
                            'absolute top-0 right-0 flex flex-wrap-reverse gap-0.5 justify-end pointer-events-none z-20'
                          }
                        >
                          {(t.status || []).map((s) => (
                            <span
                              key={s}
                              className={
                                'text-lg drop-shadow-md animate-bounce-soft'
                              }
                              style={{ animationDelay: `${Math.random()}s` }}
                            >
                              {STATUS_ICONS[s] || '❓'}
                            </span>
                          ))}
                        </div>,

                        // Nome do Token (oculto para o próprio jogador)
                        (mode === 'master' || t.name !== characterName) && (
                          <div
                            key={'token-name-label'}
                            className={
                              'absolute top-[104%] left-1/2 -translate-x-1/2 bg-slate-950/90 backdrop-blur-sm border border-slate-800/80 px-2.5 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider text-slate-300 group-hover:text-amber-400 group-hover:border-amber-500/30 shadow-2xl pointer-events-none z-30 transition-all duration-200 select-none max-w-[130px] truncate text-center'
                            }
                          >
                            {renderToken.name}
                          </div>
                        ),
                      ]}
                    </div>
                  );
                }),

                // Pings
                (battlemapData?.pings || []).map((p) => (
                  <div
                    key={p.id}
                    className={'absolute pointer-events-none z-[100]'}
                    style={{ left: `${p.x}px`, top: `${p.y}px` }}
                  >
                    {[
                      <div
                        className={
                          'w-10 h-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-500 animate-ping-strong'
                        }
                      />,
                      <div
                        className={
                          'absolute top-6 left-0 -translate-x-1/2 bg-amber-500 text-slate-900 text-[8px] font-black px-1.5 py-0.5 rounded uppercase whitespace-nowrap shadow-lg'
                        }
                      >
                        {p.sender}
                      </div>,
                    ]}
                  </div>
                )),
              ]}
            </div>,
          ]}
        </div>,

        // --- CONTEXT MENU OVERLAY (Configuração de Token) ---
        contextMenu && (
          <div
            key={'context-menu-overlay'}
            className={`fixed inset-0 z-[500] bg-slate-950/20 backdrop-blur-[2px] ${window.innerWidth < 640 ? 'flex items-center justify-center p-4' : ''}`}
            onClick={() => setContextMenu(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu(null);
            }}
          >
            {[
              <div
                className={
                  'bg-slate-900/95 backdrop-blur-xl border border-amber-500/50 rounded-3xl p-5 md:p-6 shadow-3xl flex flex-col gap-4 w-full sm:w-80 max-h-[85vh] overflow-y-auto animate-slide-up hide-scrollbar'
                }
                style={
                  window.innerWidth < 640
                    ? {}
                    : {
                        position: 'absolute',
                        top: Math.max(
                          20,
                          Math.min(contextMenu.y, window.innerHeight - 500)
                        ),
                        left: Math.max(
                          20,
                          Math.min(contextMenu.x, window.innerWidth - 350)
                        ),
                      }
                }
                onClick={(e) => e.stopPropagation()}
              >
                {[
                  <h3
                    className={
                      'text-xs font-black uppercase text-amber-500 tracking-widest border-b border-slate-800 pb-2 flex justify-between'
                    }
                  >
                    {[
                      '⚙️ Configurar Token',
                      <button
                        onClick={() => setContextMenu(null)}
                        className={'text-slate-500 hover:text-white'}
                      >
                        {'×'}
                      </button>,
                    ]}
                  </h3>,

                  (() => {
                    const t = contextMenu.token;
                    const canEdit =
                      mode === 'master' ||
                      t.name === characterName ||
                      t.createdBy === characterName;

                    return (
                      <React.Fragment>
                        {[
                          <div
                            className={
                              'flex justify-between items-center opacity-80'
                            }
                          >
                            {[
                              <span
                                className={
                                  'text-[10px] font-black uppercase text-slate-400 tracking-widest'
                                }
                              >
                                {'📏 Tamanho:'}
                              </span>,
                              canEdit ? (
                                <input
                                  type={'number'}
                                  min={0.5}
                                  step={0.5}
                                  defaultValue={t.size || 1}
                                  className={
                                    'w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white text-center font-bold focus:border-amber-500 outline-none'
                                  }
                                  onBlur={(e) => {
                                    const val = parseFloat(e.target.value);
                                    if (val > 0) {
                                      const newTokens = tokens.map((tok) =>
                                        tok.id === t.id
                                          ? { ...tok, size: val }
                                          : tok
                                      );
                                      updateSessionState({
                                        battlemap: {
                                          ...battlemapData,
                                          tokens: newTokens,
                                        },
                                      });
                                    }
                                  }}
                                />
                              ) : (
                                <span
                                  className={'text-amber-500 font-bold'}
                                >{`${t.size || 1}x`}</span>
                              ),
                            ]}
                          </div>,

                          <div
                            className={
                              'flex justify-between items-center opacity-80'
                            }
                          >
                            {[
                              <span
                                className={
                                  'text-[10px] font-black uppercase text-slate-400 tracking-widest'
                                }
                              >
                                {'👁️ Visão:'}
                              </span>,
                              canEdit ? (
                                <div className={'flex gap-1'}>
                                  {[
                                    <input
                                      type={'number'}
                                      min={0}
                                      step={0.5}
                                      defaultValue={t.visionRadius || 3}
                                      className={
                                        'w-12 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white text-center font-bold focus:border-amber-500 outline-none'
                                      }
                                      onBlur={(e) => {
                                        const val = parseFloat(e.target.value);
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, visionRadius: val }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }}
                                    />,
                                    <select
                                      defaultValue={t.visionType || 'sqr'}
                                      className={
                                        'bg-slate-950 border border-slate-700 rounded-lg px-1 py-1 text-[10px] text-white font-bold focus:border-amber-500 outline-none'
                                      }
                                      onChange={(e) => {
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? {
                                                ...tok,
                                                visionType: e.target.value,
                                              }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }}
                                    >
                                      {[
                                        <option value={'sqr'}>{'Qdr'}</option>,
                                        <option value={'ft'}>{'ft'}</option>,
                                        <option value={'m'}>{'m'}</option>,
                                      ]}
                                    </select>,
                                  ]}
                                </div>
                              ) : (
                                <span
                                  className={'text-amber-500 font-bold'}
                                >{`${t.visionRadius || 3} ${t.visionType || 'sqr'}`}</span>
                              ),
                            ]}
                          </div>,

                          <div className={'flex flex-col gap-1'}>
                            {[
                              <span
                                className={
                                  'text-[10px] font-black uppercase text-slate-400 tracking-widest'
                                }
                              >
                                {'🖼️ Imagem (URL):'}
                              </span>,
                              canEdit ? (
                                <>
                                  {t.imageUrl && (
                                    <img
                                      src={parseImageUrl(t.imageUrl)}
                                      alt={'Imagem atual do token'}
                                      className={'w-10 h-10 rounded-lg object-cover border border-slate-700 mb-2'}
                                    />
                                  )}
                                  <input
                                    type={'text'}
                                    placeholder={'Cole o link da nova imagem ou envie um arquivo'}
                                    defaultValue={''}
                                    autoComplete={'off'}
                                    name={'new-token-image-url'}
                                    onCopy={(event) => event.preventDefault()}
                                    onCut={(event) => event.preventDefault()}
                                    className={
                                      'w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-[10px] text-white focus:border-blue-500 outline-none'
                                    }
                                    onBlur={(e) => {
                                      if (!e.target.value.trim()) return;
                                      const val = parseImageUrl(e.target.value);
                                      const newTokens = tokens.map((tok) =>
                                        tok.id === t.id
                                          ? { ...tok, imageUrl: val }
                                          : tok
                                      );
                                      updateSessionState({
                                        battlemap: {
                                          ...battlemapData,
                                          tokens: newTokens,
                                        },
                                      });
                                    }}
                                  />
                                  <input
                                    type={'file'}
                                    accept={'image/*'}
                                    autoComplete={'off'}
                                    onChange={(event) => {
                                      const file = event.target.files?.[0];
                                      if (!file) return;
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        const val = parseImageUrl(
                                          String(reader.result || '')
                                        );
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, imageUrl: val }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      };
                                      reader.readAsDataURL(file);
                                    }}
                                    className={'mt-2 w-full text-[9px] text-slate-400 file:mr-2 file:border-0 file:rounded-lg file:bg-slate-800 file:px-2 file:py-1.5 file:text-slate-200'}
                                  />
                                </>
                              ) : (
                                <p
                                  className={
                                    'text-[9px] text-slate-500 italic truncate'
                                  }
                                >
                                  {t.imageUrl || 'Nenhuma imagem'}
                                </p>
                              ),

                              // Sincronizar Avatar (NOVO)
                              t.type === 'player' && canEdit && (
                                <button
                                  onClick={() => {
                                    const char = allCharacters.find(
                                      (c) => c.name === t.name
                                    );
                                    const avatar =
                                      char?.imageUrl ||
                                      char?.sheetData?.info?.['Avatar'];
                                    if (avatar) {
                                      const newTokens = tokens.map((tok) =>
                                        tok.id === t.id
                                          ? { ...tok, imageUrl: avatar }
                                          : tok
                                      );
                                      updateSessionState({
                                        battlemap: {
                                          ...battlemapData,
                                          tokens: newTokens,
                                        },
                                      });
                                    } else {
                                      alert(
                                        'Nenhum Avatar ou Imagem de Perfil encontrado na ficha deste personagem!'
                                      );
                                    }
                                  }}
                                  className={
                                    'mt-1 text-[8px] bg-blue-900/30 hover:bg-blue-600 text-blue-400 hover:text-white px-2 py-1 rounded-md transition-all font-black uppercase tracking-tighter w-fit self-end'
                                  }
                                >
                                  {'🔄 Sincronizar com Ficha'}
                                </button>
                              ),
                            ]}
                          </div>,

                          <div className={'flex flex-col gap-2'}>
                            {[
                              <span
                                className={
                                  'text-[10px] font-black uppercase text-slate-400 tracking-widest'
                                }
                              >
                                {'🎭 Status / Marcadores:'}
                              </span>,
                              <div className={'flex flex-wrap gap-2'}>
                                {Object.entries(STATUS_ICONS).map(
                                  ([key, icon]) => {
                                    const hasStatus = (t.status || []).includes(
                                      key
                                    );
                                    return (
                                      <button
                                        key={key}
                                        onClick={() => {
                                          if (!canEdit) return;
                                          let newStatus = [...(t.status || [])];
                                          if (hasStatus)
                                            newStatus = newStatus.filter(
                                              (s) => s !== key
                                            );
                                          else newStatus.push(key);
                                          const newTokens = tokens.map((tok) =>
                                            tok.id === t.id
                                              ? { ...tok, status: newStatus }
                                              : tok
                                          );
                                          updateSessionState({
                                            battlemap: {
                                              ...battlemapData,
                                              tokens: newTokens,
                                            },
                                          });
                                        }}
                                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-lg transition-all border-2 ${
                                          hasStatus
                                            ? 'bg-amber-500 border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                                            : 'bg-slate-800 border-slate-700 hover:border-slate-500 grayscale opacity-40'
                                        } ${!canEdit ? 'cursor-default' : 'cursor-pointer'}`}
                                      >
                                        {icon}
                                      </button>
                                    );
                                  }
                                )}
                              </div>,
                            ]}
                          </div>,

                          <div
                            className={
                              'space-y-3 p-3 bg-slate-950/50 rounded-2xl border border-slate-800'
                            }
                          >
                            {[
                              <div
                                className={'flex justify-between items-center'}
                              >
                                {[
                                  <span
                                    className={
                                      'text-[10px] font-bold text-slate-400'
                                    }
                                  >
                                    {'Raio da Aura:'}
                                  </span>,
                                  canEdit ? (
                                    <input
                                      type={'number'}
                                      min={0}
                                      step={1}
                                      defaultValue={t.auraRadius || 0}
                                      className={
                                        'w-12 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white text-center font-bold focus:border-purple-500 outline-none'
                                      }
                                      onBlur={(e) => {
                                        const val = parseFloat(e.target.value);
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, auraRadius: val }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }}
                                    />
                                  ) : (
                                    <span
                                      className={'text-purple-400 font-bold'}
                                    >{`${t.auraRadius || 0}`}</span>
                                  ),
                                ]}
                              </div>,
                              <div
                                className={'flex justify-between items-center'}
                              >
                                {[
                                  <span
                                    className={
                                      'text-[10px] font-bold text-slate-400'
                                    }
                                  >
                                    {'Cor da Aura:'}
                                  </span>,
                                  canEdit ? (
                                    <input
                                      type={'color'}
                                      defaultValue={t.auraColor || '#3b82f6'}
                                      className={
                                        'w-10 h-6 bg-slate-800 border border-slate-700 rounded cursor-pointer'
                                      }
                                      onBlur={(e) => {
                                        const val = e.target.value;
                                        const newTokens = tokens.map((tok) =>
                                          tok.id === t.id
                                            ? { ...tok, auraColor: val }
                                            : tok
                                        );
                                        updateSessionState({
                                          battlemap: {
                                            ...battlemapData,
                                            tokens: newTokens,
                                          },
                                        });
                                      }}
                                    />
                                  ) : (
                                    <div
                                      className={'w-6 h-6 rounded-full'}
                                      style={{
                                        backgroundColor:
                                          t.auraColor || '#3b82f6',
                                      }}
                                    />
                                  ),
                                ]}
                              </div>,
                            ]}
                          </div>,

                          // Botão Deletar Token
                          canEdit && (
                            <button
                              onClick={() => {
                                const newTokens = tokens.filter(
                                  (tok) => tok.id !== t.id
                                );
                                updateSessionState({
                                  battlemap: {
                                    ...battlemapData,
                                    tokens: newTokens,
                                  },
                                });
                                setContextMenu(null);
                              }}
                              className={
                                'mt-2 w-full bg-red-900/40 hover:bg-red-600 text-red-400 hover:text-white text-xs font-bold py-2 rounded-lg transition-colors border border-red-500/30 flex justify-center items-center gap-2'
                              }
                            >
                              {['🗑️', 'Remover do Mapa']}
                            </button>
                          ),
                        ]}
                      </React.Fragment>
                    );
                  })(),
                ]}
              </div>,
            ]}
          </div>
        ),

        // --- MENU MOBILE OVERLAY ---
        isMobileMenuOpen && (
          <div
            key={'mobile-menu-overlay'}
            className={
              'fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-xl p-6 flex flex-col gap-6 animate-fade-in'
            }
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {[
              <div
                key={'mm-header'}
                className={'flex justify-between items-center mb-4'}
              >
                {[
                  <h3
                    className={
                      'text-2xl font-black text-white italic uppercase tracking-tighter'
                    }
                  >
                    {'⚙️ Opções do Mapa'}
                  </h3>,
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={
                      'text-slate-500 hover:text-white text-3xl transition-colors'
                    }
                  >
                    {'×'}
                  </button>,
                ]}
              </div>,

              <div
                key={'mm-body'}
                className={
                  'flex-grow overflow-y-auto space-y-8 custom-scrollbar'
                }
                onClick={(e) => e.stopPropagation()}
              >
                {[
                  <div key={'mm-focus'} className={'space-y-3'}>
                    {[
                      <button
                        onClick={() => {
                          setIsFocusMode(true);
                          setIsMobileMenuOpen(false);
                        }}
                        className={
                          'w-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 p-4 rounded-2xl flex items-center justify-between text-amber-400 font-bold transition-all shadow-lg'
                        }
                      >
                        {[
                          <div className={'flex items-center gap-3'}>
                            {[
                              <span className={'text-2xl'}>{'🎭'}</span>,
                              <div className={'text-left'}>
                                {[
                                  <p
                                    className={
                                      'text-xs font-black uppercase tracking-wider text-amber-300'
                                    }
                                  >
                                    {'Modo Foco / Cinema'}
                                  </p>,
                                  <p className={'text-[10px] text-slate-400'}>
                                    {'Oculte menus e veja apenas o mapa'}
                                  </p>,
                                ]}
                              </div>,
                            ]}
                          </div>,
                          <span
                            className={
                              'text-xs bg-amber-500/20 px-2 py-1 rounded-lg text-amber-300 font-mono'
                            }
                          >
                            {'F'}
                          </span>,
                        ]}
                      </button>,
                    ]}
                  </div>,
                  // Combate (Master Only)
                  mode === 'master' && (
                    <div key={'mm-combat'} className={'space-y-3'}>
                      {[
                        <p
                          className={
                            'text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]'
                          }
                        >
                          {'🛡️ Combate'}
                        </p>,
                        <button
                          onClick={() => {
                            handleNextTurn();
                            setIsMobileMenuOpen(false);
                          }}
                          className={
                            'w-full bg-emerald-600/10 border border-emerald-500/30 p-4 rounded-2xl flex items-center gap-4 text-emerald-400 font-bold'
                          }
                        >
                          {['▶️', 'Próximo Turno']}
                        </button>,
                      ]}
                    </div>
                  ),

                  // Mapa (Master Only)
                  mode === 'master' && (
                    <div key={'mm-map'} className={'space-y-3'}>
                      {[
                        <p
                          className={
                            'text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]'
                          }
                        >
                          {'🗺️ Configurações do Mapa'}
                        </p>,
                        <div className={'grid grid-cols-2 gap-3'}>
                          {[
                            <button
                              onClick={() => {
                                handleUpdateBackground();
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                              }
                            >
                              {['🖼️', 'Fundo']}
                            </button>,
                            <button
                              onClick={() => {
                                setIsMapLibraryOpen(true);
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                              }
                            >
                              {['📁', 'Biblioteca']}
                            </button>,
                            <button
                              onClick={() => {
                                handleUpdateGrid();
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                              }
                            >
                              {['📏', 'Grid']}
                            </button>,
                            <button
                              onClick={() => {
                                handleClearTokens();
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-red-900/20 border border-red-500/30 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-red-400'
                              }
                            >
                              {['🗑️', 'Limpar Tokens']}
                            </button>,
                          ]}
                        </div>,
                      ]}
                    </div>
                  ),

                  <div key={'mm-tokens'} className={'space-y-3'}>
                    {[
                      <p
                        className={
                          'text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]'
                        }
                      >
                        {'🎲 Adicionar Entidades'}
                      </p>,
                      <div className={'grid grid-cols-2 gap-3'}>
                        {[
                          mode === 'master' && (
                            <button
                              onClick={() => {
                                handleAddAllPlayers();
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                              }
                            >
                              {['🎲', 'Jogadores']}
                            </button>
                          ),
                          mode === 'master' && (
                            <button
                              onClick={() => {
                                handleAddMonster();
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                              }
                            >
                              {['👹', 'Bestiário']}
                            </button>
                          ),
                          <button
                            onClick={() => {
                              handleAddNewToken();
                              setIsMobileMenuOpen(false);
                            }}
                            className={
                              'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                            }
                          >
                            {['➕', 'Novo Token']}
                          </button>,
                          <button
                            onClick={() => {
                              handleAddProp();
                              setIsMobileMenuOpen(false);
                            }}
                            className={
                              'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                            }
                          >
                            {['📦', 'Objeto/Prop']}
                          </button>,
                        ].filter(Boolean)}
                      </div>,
                    ]}
                  </div>,

                  <div key={'mm-draw'} className={'space-y-3'}>
                    {[
                      <p
                        className={
                          'text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]'
                        }
                      >
                        {'📐 Desenhos'}
                      </p>,
                      <div className={'grid grid-cols-3 gap-3'}>
                        {[
                          <button
                            onClick={() => {
                              setDrawMode(drawMode === 'cone' ? null : 'cone');
                              setIsMobileMenuOpen(false);
                            }}
                            className={`p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold ${drawMode === 'cone' ? 'bg-amber-500 text-slate-900' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}
                          >
                            {'📐 Cone'}
                          </button>,
                          <button
                            onClick={() => {
                              setDrawMode(drawMode === 'line' ? null : 'line');
                              setIsMobileMenuOpen(false);
                            }}
                            className={`p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold ${drawMode === 'line' ? 'bg-amber-500 text-slate-900' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}
                          >
                            {'➖ Linha'}
                          </button>,
                          <button
                            onClick={() => {
                              setDrawMode(
                                drawMode === 'circle' ? null : 'circle'
                              );
                              setIsMobileMenuOpen(false);
                            }}
                            className={`p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold ${drawMode === 'circle' ? 'bg-amber-500 text-slate-900' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}
                          >
                            {'⭕ Círculo'}
                          </button>,
                          mode === 'master' && (
                            <button
                              onClick={() => {
                                setDrawMode(
                                  drawMode === 'wall' ? null : 'wall'
                                );
                                setIsMobileMenuOpen(false);
                              }}
                              className={`p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold ${drawMode === 'wall' ? 'bg-blue-500 text-white' : 'bg-slate-900 border border-slate-800 text-blue-400'}`}
                            >
                              {'🧱 Parede'}
                            </button>
                          ),
                          <button
                            onClick={() => {
                              if (drawings.length > 0) {
                                const newDrawings = [...drawings];
                                newDrawings.pop();
                                updateSessionState({
                                  battlemap: {
                                    ...battlemapData,
                                    drawings: newDrawings,
                                  },
                                });
                              }
                              setIsMobileMenuOpen(false);
                            }}
                            className={
                              'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-400'
                            }
                          >
                            {'↩️ Undo'}
                          </button>,
                          mode === 'master' && (
                            <button
                              onClick={() => {
                                handleClearDrawings();
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-red-900/20 border border-red-500/30 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-red-400'
                              }
                            >
                              {'🧹 Clear'}
                            </button>
                          ),
                        ].filter(Boolean)}
                      </div>,
                    ]}
                  </div>,

                  // Névoa (Master Only)
                  mode === 'master' && (
                    <div key={'mm-fog'} className={'space-y-3'}>
                      {[
                        <p
                          className={
                            'text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]'
                          }
                        >
                          {'🌬️ Névoa'}
                        </p>,
                        <div className={'grid grid-cols-2 gap-3'}>
                          {[
                            <button
                              onClick={() => {
                                updateSessionState({
                                  battlemap: {
                                    ...battlemapData,
                                    fogEnabled: !isFogMode,
                                  },
                                });
                                setIsMobileMenuOpen(false);
                              }}
                              className={`p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold ${isFogMode ? 'bg-indigo-500 text-white' : 'bg-slate-900 border border-slate-800 text-indigo-400'}`}
                            >
                              {'🌬️ Ativar'}
                            </button>,
                            isFogMode && (
                              <button
                                onClick={() => {
                                  setFogBrushType(
                                    fogBrushType === 'reveal'
                                      ? 'hide'
                                      : 'reveal'
                                  );
                                }}
                                className={
                                  'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-slate-300'
                                }
                              >
                                {[
                                  fogBrushType === 'reveal' ? '👁️' : '🌑',
                                  fogBrushType === 'reveal'
                                    ? 'Revelar'
                                    : 'Esconder',
                                ]}
                              </button>
                            ),
                            <button
                              onClick={() => {
                                handleClearWalls();
                                setIsMobileMenuOpen(false);
                              }}
                              className={
                                'bg-blue-900/20 border border-blue-500/30 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-blue-400'
                              }
                            >
                              {'🧱 Limpar'}
                            </button>,
                          ].filter(Boolean)}
                        </div>,
                      ]}
                    </div>
                  ),

                  <div key={'mm-camera'} className={'space-y-3 pb-10'}>
                    {[
                      <p
                        className={
                          'text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]'
                        }
                      >
                        {'📷 Câmera'}
                      </p>,
                      <div className={'grid grid-cols-3 gap-3'}>
                        {[
                          <button
                            onClick={() =>
                              setCamera((prev) => ({
                                ...prev,
                                scale: Math.max(0.1, prev.scale - 0.2),
                              }))
                            }
                            className={
                              'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold'
                            }
                          >
                            {'➖ Out'}
                          </button>,
                          <button
                            onClick={() =>
                              setCamera((prev) => ({
                                ...prev,
                                scale: Math.min(10, prev.scale + 0.2),
                              }))
                            }
                            className={
                              'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold'
                            }
                          >
                            {'➕ In'}
                          </button>,
                          <button
                            onClick={() => {
                              setCamera({ x: 0, y: 0, scale: 1 });
                              setIsMobileMenuOpen(false);
                            }}
                            className={
                              'bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col items-center gap-2 text-xs font-bold text-amber-500'
                            }
                          >
                            {'🎯 Centro'}
                          </button>,
                        ]}
                      </div>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ),

        // --- MODAL DE BIBLIOTECA DE MAPAS ---
        isMapLibraryOpen && (
          <div
            className={
              'fixed inset-0 z-[600] bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-4 md:p-6'
            }
            onClick={() => setIsMapLibraryOpen(false)}
          >
            {[
              <div
                className={
                  'bg-slate-900 border border-slate-800 rounded-[2rem] md:rounded-[2.5rem] w-full max-w-2xl shadow-3xl overflow-hidden flex flex-col max-h-[90vh]'
                }
                onClick={(e) => e.stopPropagation()}
              >
                {[
                  <div
                    className={
                      'p-6 md:p-8 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-indigo-600/5'
                    }
                  >
                    {[
                      <div>
                        {[
                          <h2
                            className={
                              'text-xl md:text-2xl font-black text-white flex items-center gap-3'
                            }
                          >
                            {[
                              <span className={'text-indigo-500'}>{'🗺️'}</span>,
                              'Biblioteca',
                            ]}
                          </h2>,
                          <p
                            className={
                              'text-slate-500 text-[10px] mt-1 font-bold uppercase tracking-widest'
                            }
                          >
                            {'Gerencie seus cenários'}
                          </p>,
                        ]}
                      </div>,
                      <button
                        onClick={() => {
                          const name = prompt('Nome do novo mapa:');
                          if (!name) return;
                          const url = prompt('URL da imagem do mapa:');
                          if (!url) return;
                          const newMap = {
                            id: `map_${Date.now()}`,
                            name,
                            imageUrl: parseImageUrl(url),
                            gridSize: 50,
                          };
                          updateSessionState({
                            battlemap: {
                              ...battlemapData,
                              maps: [...maps, newMap],
                              activeMapId: newMap.id,
                            },
                          });
                        }}
                        className={
                          'w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg active:scale-95'
                        }
                      >
                        {'+ Novo Mapa'}
                      </button>,
                    ]}
                  </div>,
                  <div
                    className={
                      'p-4 md:p-8 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4 flex-grow'
                    }
                  >
                    {maps.map((m) => {
                      const isActive = m.id === activeMapId;
                      return (
                        <div
                          key={m.id}
                          className={`group relative rounded-2xl md:rounded-3xl border-2 transition-all cursor-pointer overflow-hidden ${
                            isActive
                              ? 'border-indigo-500 ring-4 ring-indigo-500/20'
                              : 'border-slate-800 hover:border-slate-600'
                          }`}
                          onClick={() => {
                            updateSessionState({
                              battlemap: {
                                ...battlemapData,
                                activeMapId: m.id,
                              },
                            });
                          }}
                        >
                          {[
                            <img
                              src={m.imageUrl}
                              className={
                                'w-full h-32 md:h-40 object-cover opacity-60 group-hover:opacity-100 transition-opacity'
                              }
                            />,
                            <div
                              className={
                                'absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-gradient-to-t from-slate-900 to-transparent'
                              }
                            >
                              {[
                                <h4
                                  className={
                                    'text-xs md:text-sm font-black text-white truncate'
                                  }
                                >
                                  {m.name}
                                </h4>,
                                <span
                                  className={
                                    'text-[8px] md:text-[10px] text-slate-400'
                                  }
                                >{`${m.gridSize}px Grid`}</span>,
                              ]}
                            </div>,
                            isActive && (
                              <div
                                className={
                                  'absolute top-3 right-3 md:top-4 md:right-4 bg-indigo-500 text-white text-[8px] md:text-[10px] font-black px-2 md:px-3 py-1 rounded-full'
                                }
                              >
                                {'ATIVO'}
                              </div>
                            ),
                            !isActive && mode === 'master' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (
                                    confirm(
                                      `Deseja excluir o mapa "${m.name}"?`
                                    )
                                  ) {
                                    const newMaps = maps.filter(
                                      (map) => map.id !== m.id
                                    );
                                    updateSessionState({
                                      battlemap: {
                                        ...battlemapData,
                                        maps: newMaps,
                                      },
                                    });
                                  }
                                }}
                                className={
                                  'absolute top-3 right-3 md:top-4 md:right-4 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all'
                                }
                              >
                                {'×'}
                              </button>
                            ),
                          ]}
                        </div>
                      );
                    })}
                  </div>,
                  <div className={'p-4 md:p-6 bg-slate-950 flex justify-end'}>
                    {[
                      <button
                        onClick={() => setIsMapLibraryOpen(false)}
                        className={
                          'w-full md:w-auto bg-slate-800 hover:bg-slate-700 text-slate-400 px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all'
                        }
                      >
                        {'Fechar'}
                      </button>,
                    ]}
                  </div>,
                ]}
              </div>,
            ]}
          </div>
        ),

        <ImageUrlDialog
          key={'map-background-image-dialog'}
          open={isMapImageDialogOpen}
          title={'Alterar fundo do mapa'}
          currentUrl={activeMap.imageUrl}
          onClose={() => setIsMapImageDialogOpen(false)}
          onSave={(url) => {
            const newMap = {
              ...activeMap,
              id: activeMap.id || 'map_1',
              imageUrl: url,
              name: 'Mapa Atual',
            };
            const newMaps = maps.filter((mapItem) => mapItem.id !== newMap.id);
            newMaps.push(newMap);
            updateSessionState({
              battlemap: {
                ...battlemapData,
                activeMapId: newMap.id,
                maps: newMaps,
              },
            });
            setIsMapImageDialogOpen(false);
          }}
        />,

        renderCreatureSelectorModal(),
      ]}
    </div>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const BattlemapView = React.memo(BattlemapViewBase);
