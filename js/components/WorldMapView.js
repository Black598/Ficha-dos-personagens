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
  const [atlasTool,setAtlasTool]=useState('pan');
  const [draftPoints,setDraftPoints]=useState([]);
  const [zoneName,setZoneName]=useState('');
  const [zoneColor,setZoneColor]=useState('#7c3aed');
  const [dangerLevel,setDangerLevel]=useState('médio');
  const [fogMode,setFogMode]=useState('reveal');
  const [mapSize,setMapSize]=useState({w:0,h:0});
  const partyToken=worldMapData?.partyToken||null;
  const atlasRoute=worldMapData?.route||{points:[],kmPerUnit:0.01,speedKmh:5};
  const routePoints=Array.isArray(atlasRoute.points)?atlasRoute.points:[];
  const atlasFog=worldMapData?.fog||{enabled:false,cells:[]};
  const fogCells=Array.isArray(atlasFog.cells)?atlasFog.cells:[];
  const territories=Array.isArray(worldMapData?.territories)?worldMapData.territories:[];
  const dangerZones=Array.isArray(worldMapData?.dangerZones)?worldMapData.dangerZones:[];
  const dayPhase=worldMapData?.dayPhase||'dia';
  const atlasWeather=worldMapData?.weather||'limpo';
  const saveAtlas=(patch)=>updateSessionState({worldMap:{...worldMapData,...patch}});
  const routePx=routePoints.reduce((acc,pt,i)=>i?acc+Math.hypot(pt.x-routePoints[i-1].x,pt.y-routePoints[i-1].y):acc,0);
  const routeKm=routePx*(Number(atlasRoute.kmPerUnit)||0.01);
  const routeHours=routeKm/(Number(atlasRoute.speedKmh)||5);
  const worldFromEvent=(e)=>{const r=containerRef.current?.getBoundingClientRect();if(!r)return null;return{x:Math.round((e.clientX-r.left-camera.x)/camera.scale),y:Math.round((e.clientY-r.top-camera.y)/camera.scale)};};
  const paintFog=(pt)=>{const cell=Math.floor(pt.x/128)+','+Math.floor(pt.y/128);const has=fogCells.includes(cell);if(fogMode==='reveal'&&!has)saveAtlas({fog:{enabled:true,cells:[...fogCells,cell]}});if(fogMode==='hide'&&has)saveAtlas({fog:{enabled:true,cells:fogCells.filter(c=>c!==cell)}});};
  const handleAtlasClick=(e)=>{
    if(mode!=='master'||atlasTool==='pan')return false;
    const pt=worldFromEvent(e);if(!pt)return true;
    if(atlasTool==='party')saveAtlas({partyToken:{x:pt.x,y:pt.y,label:'Grupo'}});
    else if(atlasTool==='route')saveAtlas({route:{...atlasRoute,points:[...routePoints,pt]}});
    else if(atlasTool==='fog')paintFog(pt);
    else if(atlasTool==='territory'||atlasTool==='danger')setDraftPoints(prev=>[...prev,pt]);
    return true;
  };
  const finishZone=()=>{
    if(draftPoints.length<3)return;
    const item={id:Date.now().toString(),name:zoneName.trim()||(atlasTool==='danger'?'Zona de perigo':'Território'),color:zoneColor,level:dangerLevel,points:draftPoints};
    if(atlasTool==='danger')saveAtlas({dangerZones:[...dangerZones,item]});else saveAtlas({territories:[...territories,item]});
    setDraftPoints([]);setZoneName('');
  };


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
    if(mode==='master'&&atlasTool!=='pan'&&e.button===0){handleAtlasClick(e);return;}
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
    if(mode==='master'&&atlasTool==='fog'&&(e.buttons&1)){const pt=worldFromEvent(e);if(pt)paintFog(pt);return;}
    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setCamera((prev) => clampCamera({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerUp = () => setIsDragging(false);


  const ptsStr=(pts)=>(pts||[]).map(pt=>pt.x+','+pt.y).join(' ');
  const centroid=(pts)=>{const a=pts||[];return a.length?{x:a.reduce((t,pt)=>t+pt.x,0)/a.length,y:a.reduce((t,pt)=>t+pt.y,0)/a.length}:{x:0,y:0};};
  const fogPath=atlasFog.enabled&&mapSize.w?('M0 0H'+mapSize.w+'V'+mapSize.h+'H0Z '+fogCells.map(c=>{const q=c.split(',').map(Number);return 'M'+(q[0]*128)+' '+(q[1]*128)+'h128v128h-128Z';}).join(' ')):'';
  const atlasOverlay=mapSize.w?(<>
    <svg key="atlas-svg" className="absolute left-0 top-0 pointer-events-none" width={mapSize.w} height={mapSize.h} viewBox={'0 0 '+mapSize.w+' '+mapSize.h}>
      {territories.map(t=>(<g key={t.id}><polygon points={ptsStr(t.points)} fill={t.color||'#7c3aed'} fillOpacity="0.28" stroke={t.color||'#7c3aed'} strokeWidth="3"/><text x={centroid(t.points).x} y={centroid(t.points).y} textAnchor="middle" fill="#fff" fontSize="28" fontWeight="700" style={{paintOrder:'stroke',stroke:'#000',strokeWidth:5}}>{t.name}</text></g>))}
      {dangerZones.map(t=>(<g key={t.id}><polygon points={ptsStr(t.points)} fill="#dc2626" fillOpacity="0.30" stroke="#ef4444" strokeWidth="3" strokeDasharray="12 8"/><text x={centroid(t.points).x} y={centroid(t.points).y} textAnchor="middle" fill="#fecaca" fontSize="26" fontWeight="700" style={{paintOrder:'stroke',stroke:'#000',strokeWidth:5}}>{'⚠ '+t.name+' ('+(t.level||'médio')+')'}</text></g>))}
      {routePoints.length>1&&<polyline points={ptsStr(routePoints)} fill="none" stroke="#fbbf24" strokeWidth="6" strokeDasharray="16 10" strokeLinecap="round"/>}
      {routePoints.map((pt,i)=>(<circle key={'r'+i} cx={pt.x} cy={pt.y} r="10" fill="#f59e0b" stroke="#fff" strokeWidth="3"/>))}
      {draftPoints.length>1&&<polyline points={ptsStr(draftPoints)} fill="rgba(124,58,237,0.18)" stroke="#a78bfa" strokeWidth="4" strokeDasharray="8 6"/>}
      {draftPoints.map((pt,i)=>(<circle key={'d'+i} cx={pt.x} cy={pt.y} r="8" fill="#a78bfa" stroke="#fff" strokeWidth="2"/>))}
      {fogPath&&<path d={fogPath} fillRule="evenodd" fill="#020617" fillOpacity={mode==='master'?0.45:0.86}/>}
    </svg>
    {partyToken&&<div key="party" className="absolute z-20 pointer-events-none flex flex-col items-center" style={{left:partyToken.x,top:partyToken.y,transform:'translate(-50%,-100%)'}}><div className="w-12 h-12 rounded-full bg-amber-400 border-4 border-white shadow-xl flex items-center justify-center text-2xl">🧭</div><span className="mt-1 px-2 py-0.5 rounded bg-black/70 text-amber-200 text-xs font-bold whitespace-nowrap">{partyToken.label||'Grupo'}</span></div>}
  </>):null;

  const toolBtn=(id,label)=>(<button key={id} onClick={()=>{setAtlasTool(id);setDraftPoints([]);}} className={'px-2 py-1 rounded text-xs font-bold '+(atlasTool===id?'bg-amber-500 text-black':'bg-white/10 text-white hover:bg-white/20')}>{label}</button>);
  const dayOverlay=dayPhase==='noite'?'rgba(2,6,23,0.45)':dayPhase==='entardecer'?'rgba(249,115,22,0.18)':dayPhase==='amanhecer'?'rgba(251,191,36,0.14)':'transparent';
  const weatherStyle=atlasWeather==='chuva'||atlasWeather==='tempestade'?{backgroundImage:'repeating-linear-gradient(105deg,transparent 0 18px,rgba(147,197,253,0.35) 18px 20px)',animation:'atlasRain 0.7s linear infinite'}:atlasWeather==='neve'?{backgroundImage:'radial-gradient(circle,rgba(255,255,255,0.9) 2px,transparent 3px)',backgroundSize:'90px 90px',animation:'atlasSnow 6s linear infinite'}:atlasWeather==='neblina'?{background:'linear-gradient(180deg,rgba(203,213,225,0.35),rgba(203,213,225,0.12))'}:{};
  const atlasPanel=(<>
    <style key="atlas-style">{'@keyframes atlasRain{from{background-position:0 0}to{background-position:-60px 120px}}@keyframes atlasSnow{from{background-position:0 0}to{background-position:40px 180px}}@media (prefers-reduced-motion: reduce){.atlas-weather{animation:none!important}}'}</style>
    <div key="day" className="absolute inset-0 pointer-events-none z-[410]" style={{background:dayOverlay}}/>
    {atlasWeather!=='limpo'&&<div key="weather" className="atlas-weather absolute inset-0 pointer-events-none z-[411]" style={weatherStyle}/>}
    <div key="panel" className="absolute left-3 top-24 z-[450] w-[248px] max-w-[78vw] max-h-[72vh] overflow-y-auto rounded-xl bg-slate-950/90 border border-white/15 p-3 text-white shadow-2xl" onPointerDown={(e)=>e.stopPropagation()} onClick={(e)=>e.stopPropagation()}>
      <p className="text-xs font-black tracking-widest text-amber-300 mb-2">ATLAS</p>
      <p className="text-xs text-slate-300 mb-2">{dayPhase==='noite'?'🌙 Noite':dayPhase==='entardecer'?'🌇 Entardecer':dayPhase==='amanhecer'?'🌅 Amanhecer':'☀️ Dia'} · {atlasWeather}</p>
      {routePoints.length>1&&<p className="text-xs mb-2">🧭 Rota: <b>{routeKm.toFixed(1)} km</b> · ≈ {routeHours<1?Math.round(routeHours*60)+' min':routeHours.toFixed(1)+' h'} de viagem</p>}
      {territories.length>0&&<p className="text-xs text-slate-300 mb-1">Territórios: {territories.map(t=>t.name).join(', ')}</p>}
      {dangerZones.length>0&&<p className="text-xs text-red-300 mb-2">Perigo: {dangerZones.map(t=>t.name+' ('+(t.level||'médio')+')').join(', ')}</p>}
      {mode==='master'&&(<div className="space-y-2">
        <div className="flex flex-wrap gap-1">{toolBtn('pan','✋ Mover')}{toolBtn('party','🧭 Grupo')}{toolBtn('route','🛣️ Rota')}{toolBtn('fog','🌫️ Névoa')}{toolBtn('territory','🏳️ Território')}{toolBtn('danger','⚠ Perigo')}</div>
        <p className="text-[11px] text-slate-400">{atlasTool==='party'?'Clique no mapa para posicionar o grupo.':atlasTool==='route'?'Clique para adicionar pontos da rota.':atlasTool==='fog'?'Clique/arraste para revelar ou esconder áreas.':(atlasTool==='territory'||atlasTool==='danger')?'Clique nos cantos da área e finalize.':'Arraste para mover o mapa.'}</p>

        {atlasTool==='route'&&(<div className="space-y-1">
          <label className="block text-[11px]">Escala (km por unidade)<input type="number" step="0.001" min="0" className="w-full bg-white/10 rounded px-2 py-1" value={atlasRoute.kmPerUnit??0.01} onChange={(e)=>saveAtlas({route:{...atlasRoute,kmPerUnit:Number(e.target.value)}})}/></label>
          <label className="block text-[11px]">Velocidade média (km/h)<input type="number" step="0.5" min="0.5" className="w-full bg-white/10 rounded px-2 py-1" value={atlasRoute.speedKmh??5} onChange={(e)=>saveAtlas({route:{...atlasRoute,speedKmh:Number(e.target.value)}})}/></label>
          <button className="px-2 py-1 rounded bg-red-500/80 text-xs font-bold" onClick={()=>saveAtlas({route:{...atlasRoute,points:[]}})}>Limpar rota</button>
        </div>)}
        {atlasTool==='fog'&&(<div className="flex flex-wrap gap-1">
          <button className={'px-2 py-1 rounded text-xs font-bold '+(fogMode==='reveal'?'bg-emerald-500 text-black':'bg-white/10')} onClick={()=>setFogMode('reveal')}>Revelar</button>
          <button className={'px-2 py-1 rounded text-xs font-bold '+(fogMode==='hide'?'bg-emerald-500 text-black':'bg-white/10')} onClick={()=>setFogMode('hide')}>Esconder</button>
          <button className="px-2 py-1 rounded bg-white/10 text-xs font-bold" onClick={()=>saveAtlas({fog:{enabled:!atlasFog.enabled,cells:fogCells}})}>{atlasFog.enabled?'Desligar névoa':'Ligar névoa'}</button>
          <button className="px-2 py-1 rounded bg-red-500/80 text-xs font-bold" onClick={()=>saveAtlas({fog:{enabled:true,cells:[]}})}>Cobrir tudo</button>
        </div>)}
        {(atlasTool==='territory'||atlasTool==='danger')&&(<div className="space-y-1">
          <input className="w-full bg-white/10 rounded px-2 py-1 text-xs" placeholder={atlasTool==='danger'?'Nome da zona de perigo':'Nome do território/facção'} value={zoneName} onChange={(e)=>setZoneName(e.target.value)}/>
          {atlasTool==='territory'&&<label className="flex items-center gap-2 text-[11px]">Cor<input type="color" value={zoneColor} onChange={(e)=>setZoneColor(e.target.value)}/></label>}
          {atlasTool==='danger'&&<select className="w-full bg-slate-800 rounded px-2 py-1 text-xs" value={dangerLevel} onChange={(e)=>setDangerLevel(e.target.value)}><option value="baixo">Perigo baixo</option><option value="médio">Perigo médio</option><option value="alto">Perigo alto</option><option value="mortal">Perigo mortal</option></select>}
          <div className="flex gap-1"><button disabled={draftPoints.length<3} className="px-2 py-1 rounded bg-amber-500 text-black text-xs font-bold disabled:opacity-40" onClick={finishZone}>Finalizar área ({draftPoints.length})</button><button className="px-2 py-1 rounded bg-white/10 text-xs" onClick={()=>setDraftPoints([])}>Cancelar</button></div>
        </div>)}

        <div className="grid grid-cols-2 gap-1">
          <select className="bg-slate-800 rounded px-2 py-1 text-xs" value={dayPhase} onChange={(e)=>saveAtlas({dayPhase:e.target.value})}><option value="amanhecer">🌅 Amanhecer</option><option value="dia">☀️ Dia</option><option value="entardecer">🌇 Entardecer</option><option value="noite">🌙 Noite</option></select>
          <select className="bg-slate-800 rounded px-2 py-1 text-xs" value={atlasWeather} onChange={(e)=>saveAtlas({weather:e.target.value})}><option value="limpo">Limpo</option><option value="chuva">🌧️ Chuva</option><option value="tempestade">⛈️ Tempestade</option><option value="neve">❄️ Neve</option><option value="neblina">🌫️ Neblina</option></select>
        </div>
        {territories.map(t=>(<div key={t.id} className="flex justify-between text-xs"><span>🏳️ {t.name}</span><button className="text-red-300" onClick={()=>saveAtlas({territories:territories.filter(x=>x.id!==t.id)})}>excluir</button></div>))}
        {dangerZones.map(t=>(<div key={t.id} className="flex justify-between text-xs"><span>⚠ {t.name}</span><button className="text-red-300" onClick={()=>saveAtlas({dangerZones:dangerZones.filter(x=>x.id!==t.id)})}>excluir</button></div>))}
        {partyToken&&<button className="text-xs text-red-300" onClick={()=>saveAtlas({partyToken:null})}>Remover token do grupo</button>}
      </div>)}
    </div>
  </>);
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
                  onLoad={(e) => { setMapSize({w:e.currentTarget.naturalWidth||2000,h:e.currentTarget.naturalHeight||2000});
                    // Centralizar mapa inicialmente usando dimensões NATURAIS
                    const img = e.target;
                    setCamera({
                      x: (window.innerWidth - img.naturalWidth) / 2,
                      y: (window.innerHeight - img.naturalHeight) / 2,
                      scale: 0.8,
                    });
                  }}
                />,

                atlasOverlay,
        // Pins (Marcadores)
                pins.map((pin) => (
                  <div
                    key={pin.id}
                    className={
                      'absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group'
                    }
                    style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                        title={pin.title || pin.name || 'Pin'} onClick={(e) => {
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

        atlasPanel,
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
