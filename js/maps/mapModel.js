// Modelo de dados do editor de mapas (Dungeon Delvers) - dia 1: fundacao.
// Projeto editavel em JSON em users/{uid}/maps/{id} (padrao do Cofre: users/{uid}/characters).
// Exportar PNG e usar na mesa (fundo do battlemap) sao etapas seguintes; thumbnail ja reservado.
export const MAP_SCHEMA_VERSION = 1;

// Tamanho do mapa personalizavel (largura/altura em px do mundo do mapa).
export const MAP_SIZE_LIMITS = { min: 320, max: 8192 };
export function clampMapSize(value, fallback) {
  const n = Math.round(Number(value));
  if (!isFinite(n) || n <= 0) return fallback;
  return Math.min(MAP_SIZE_LIMITS.max, Math.max(MAP_SIZE_LIMITS.min, n));
}
export const MAP_TYPES = [
  { id: 'mundo', label: 'Mapa-múndi', icon: '�', width: 1920, height: 1200, grid: 'none' },
  { id: 'vila-cidade', label: 'Vila / Cidade', icon: '🏘️', width: 1600, height: 1200, grid: 'square' },
  { id: 'interior-casa', label: 'Interior de casa', icon: '🏠', width: 1200, height: 900, grid: 'square' },
  { id: 'dungeon', label: 'Dungeon', icon: '�️', width: 1600, height: 1200, grid: 'square' },
  { id: 'mar', label: 'Mar / barcos / praias / baías', icon: '🌊', width: 1920, height: 1200, grid: 'none' },
  { id: 'interior-barco', label: 'Interior de barco', icon: '⛵', width: 1400, height: 900, grid: 'square' },
  { id: 'bioma', label: 'Bioma', icon: '�', width: 1600, height: 1200, grid: 'square' },
  { id: 'urbano', label: 'Urbano', icon: '�️', width: 1600, height: 1200, grid: 'square' },
  { id: 'sci-fi', label: 'Sci-fi', icon: '�', width: 1600, height: 1200, grid: 'square' },
  { id: 'fazenda', label: 'Fazenda', icon: '�', width: 1400, height: 1000, grid: 'square' },
  { id: 'hex', label: 'Hex', icon: '⬡', width: 1600, height: 1200, grid: 'hex' },
  { id: '1-bit', label: '1-bit', icon: '◧', width: 1280, height: 960, grid: 'square' },
  { id: 'sketch', label: 'Sketch', icon: '✏️', width: 1600, height: 1200, grid: 'none' },
  { id: 'cocitos', label: 'Cocítos / Inferno de Dante', icon: '🧊', width: 1600, height: 1200, grid: 'square' },
];
export function mapTypeById(typeId) { return MAP_TYPES.find((t) => t.id === typeId) || MAP_TYPES[3]; }
export function mapTypeLabel(typeId) { return mapTypeById(typeId).label; }
// Camadas V1: terreno, agua, caminhos/rios, props, textos. tiles={"x,y":{assetId,libraryId,rotation,flipX,flipY}}
// paths=[{id,kind:'caminho'|'rio'|'estrada',points:[{x,y}],width,color}] props=[{id,assetId,libraryId,x,y,scale,rotation,z}]
// texts=[{id,text,x,y,fontSize,color,rotation}]  (paths/props/texts em coordenadas do mapa)
export function createDefaultLayers() { return [
  { id: "terreno", kind: "terrain", name: "Terreno (base)", visible: true, locked: false, opacity: 1, tiles: {} },
  { id: "agua", kind: "water", name: "Água", visible: true, locked: false, opacity: 1, tiles: {} },
  { id: "caminhos", kind: "paths", name: "Caminhos / rios", visible: true, locked: false, opacity: 1, tiles: {}, paths: [] },
  { id: "estruturas", kind: "structures", name: "Estruturas (casas, torres, muros)", visible: true, locked: false, opacity: 1, tiles: {} },
  { id: "natureza", kind: "nature", name: "Natureza (árvores, pedras)", visible: true, locked: false, opacity: 1, tiles: {} },
  { id: "interior", kind: "furniture", name: "Interior / mobiliário (mesas, cadeiras)", visible: true, locked: false, opacity: 1, tiles: {} },
  { id: "detalhes", kind: "details", name: "Detalhes / props em tile", visible: true, locked: false, opacity: 1, tiles: {} },
  { id: "props", kind: "props", name: "Props livres (objetos)", visible: true, locked: false, opacity: 1, props: [] },
  { id: "textos", kind: "labels", name: "Texto / rótulos", visible: true, locked: false, opacity: 1, texts: [] },
]; }
export function createEmptyMap({ name, type, width, height } = {}) {
  const def = mapTypeById(type); const now = Date.now();
  return { schemaVersion: MAP_SCHEMA_VERSION, name: (name || '').trim() || 'Mapa sem nome', type: def.id,
    width: clampMapSize(width, def.width), height: clampMapSize(height, def.height), tileSize: 64, background: '#e8dcc0',
    grid: { type: def.grid, size: 64, visible: def.grid !== 'none' }, layers: createDefaultLayers(),
    thumbnail: null, createdAt: now, updatedAt: now };
}
// Le documento antigo/parcial sem quebrar a tela, completando o formato atual.
export function normalizeMap(raw, id) {
  const base = createEmptyMap({ name: raw && raw.name, type: raw && raw.type });
  if (!raw || typeof raw !== 'object') return { ...base, id };
  const layers = Array.isArray(raw.layers) && raw.layers.length ? raw.layers : base.layers;
  return { ...base, ...raw, id, schemaVersion: raw.schemaVersion || MAP_SCHEMA_VERSION,
    grid: { ...base.grid, ...(raw.grid || {}) },
    layers: (() => { const byId = {}; layers.forEach((l) => { byId[l.id] = l; }); const merged = createDefaultLayers().map((def) => ({ ...def, ...(byId[def.id] || {}), tiles: (byId[def.id] && byId[def.id].tiles) || def.tiles || {}, paths: (byId[def.id] && byId[def.id].paths) || def.paths || [], props: (byId[def.id] && byId[def.id].props) || def.props || [], texts: (byId[def.id] && byId[def.id].texts) || def.texts || [] })); const extras = layers.filter((l) => !merged.some((m) => m.id === l.id)).map((l) => ({ visible: true, locked: false, opacity: 1, tiles: {}, paths: [], props: [], texts: [], ...l })); return [...merged, ...extras]; })() };
}