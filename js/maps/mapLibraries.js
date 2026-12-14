// Bibliotecas de assets do editor de mapas. Cada biblioteca instalada vive em
// public/map-assets/<id>/ com manifest.json { id, name, author, license, source,
// styles, layers, assets: [{ id, name, category, file, layer }] } e o License.txt original.
// layer "tiles" = chao/parede/terreno; layer "props" = objetos livres (mesa, cadeira...).
export const MAP_LIBRARIES = [
  { id: "kenney-cartography", name: "Kenney Cartography Pack", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-cartography/", manifest: "/map-assets/kenney-cartography/manifest.json", layers: ["props", "terrain"] },
  { id: "kenney-map", name: "Kenney Map Pack", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-map/", manifest: "/map-assets/kenney-map/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-tiny-town", name: "Kenney Tiny Town", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-tiny-town/", manifest: "/map-assets/kenney-tiny-town/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-tiny-dungeon", name: "Kenney Tiny Dungeon", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-tiny-dungeon/", manifest: "/map-assets/kenney-tiny-dungeon/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-tiny-farm", name: "Kenney Tiny Farm", status: "instalada", basePath: "/map-assets/kenney-tiny-farm/", manifest: "/map-assets/kenney-tiny-farm/manifest.json" },
  { id: "kenney-medieval-rts", name: "Kenney Medieval RTS", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-medieval-rts/", manifest: "/map-assets/kenney-medieval-rts/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-sci-fi-rts", name: "Kenney Sci-Fi RTS", status: "instalada", basePath: "/map-assets/kenney-sci-fi-rts/", manifest: "/map-assets/kenney-sci-fi-rts/manifest.json" },
  { id: "kenney-roguelike-rpg", name: "Kenney Roguelike/RPG Pack", status: "instalada", basePath: "/map-assets/kenney-roguelike-rpg/", manifest: "/map-assets/kenney-roguelike-rpg/manifest.json" },
  { id: "kenney-roguelike-indoors", name: "Kenney Roguelike Indoors", status: "instalada", basePath: "/map-assets/kenney-roguelike-indoors/", manifest: "/map-assets/kenney-roguelike-indoors/manifest.json" },
  { id: "kenney-roguelike-caves-dungeons", name: "Kenney Roguelike Caves & Dungeons", status: "instalada", basePath: "/map-assets/kenney-roguelike-caves-dungeons/", manifest: "/map-assets/kenney-roguelike-caves-dungeons/manifest.json" },
  { id: "kenney-roguelike-modern-city", name: "Kenney Roguelike Modern City", status: "instalada", basePath: "/map-assets/kenney-roguelike-modern-city/", manifest: "/map-assets/kenney-roguelike-modern-city/manifest.json" },
  { id: "kenney-rpg-urban", name: "Kenney RPG Urban Pack", status: "instalada", basePath: "/map-assets/kenney-rpg-urban/", manifest: "/map-assets/kenney-rpg-urban/manifest.json" },
  { id: "kenney-1-bit", name: "Kenney 1-Bit Pack", status: "instalada", basePath: "/map-assets/kenney-1-bit/", manifest: "/map-assets/kenney-1-bit/manifest.json" },
  { id: "kenney-monochrome-rpg", name: "Kenney Monochrome RPG", status: "instalada", basePath: "/map-assets/kenney-monochrome-rpg/", manifest: "/map-assets/kenney-monochrome-rpg/manifest.json" },
  { id: "kenney-monochrome-pirates", name: "Kenney Monochrome Pirates", status: "instalada", basePath: "/map-assets/kenney-monochrome-pirates/", manifest: "/map-assets/kenney-monochrome-pirates/manifest.json" },
  { id: "kenney-sketch-town", name: "Kenney Sketch Town (+ Expansion)", status: "instalada", basePath: "/map-assets/kenney-sketch-town/", manifest: "/map-assets/kenney-sketch-town/manifest.json" },
  { id: "kenney-sketch-desert", name: "Kenney Sketch Desert", status: "instalada", basePath: "/map-assets/kenney-sketch-desert/", manifest: "/map-assets/kenney-sketch-desert/manifest.json" },
  { id: "kenney-scribble-dungeons", name: "Kenney Scribble Dungeons", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-scribble-dungeons/", manifest: "/map-assets/kenney-scribble-dungeons/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-pirate", name: "Kenney Pirate Pack", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-pirate/", manifest: "/map-assets/kenney-pirate/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-3d-renders", name: "Renders top-down dos kits 3D Kenney (Graveyard, Castle, Fantasy Town, Pirate, Furniture, Food, Nature) via Three.js", status: "planejada", license: "CC0", layers: ["props"] },
  { id: "pixemith-fantasy", name: "Pixemith Fantasy Asset Pack (armas/armaduras/tesouro)", status: "planejada" },
  { id: "pixemith-dungeon", name: "Pixemith Dungeon", status: "planejada" },
  { id: "pixemith-town-interior-world", name: "Pixemith Town/Interior/World", status: "instalada", basePath: "/map-assets/pixemith-town-interior-world/", manifest: "/map-assets/pixemith-town-interior-world/manifest.json" },
  { id: "frozen-crypt", name: "Frozen Crypt (gelo/Cocítos)", status: "planejada" },
  { id: "overworld", name: "Overworld cor + pergaminho", status: "planejada" },
  { id: "pirate-port-town-2", name: "Pirate Port Town Vol. 2 (deck/casco de navio)", status: "planejada" },
  { id: "winter-forest-village", name: "Winter Forest Village", status: "planejada" },
  { id: "rpg-beach-tileset", name: "RPG Beach Tileset (Stealthix)", status: "planejada" },
  { id: "kenney-hexagon", name: "Kenney Hexagon Pack", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-hexagon/", manifest: "/map-assets/kenney-hexagon/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-isometric-landscape", name: "Kenney Isometric Tiles Landscape", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-isometric-landscape/", manifest: "/map-assets/kenney-isometric-landscape/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-rpg-base", name: "Kenney RPG Base", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-rpg-base/", manifest: "/map-assets/kenney-rpg-base/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-sketch-town-expansion", name: "Kenney Sketch Town Expansion", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-sketch-town-expansion/", manifest: "/map-assets/kenney-sketch-town-expansion/manifest.json", layers: ["tiles", "props"] },
  { id: "kenney-top-down-shooter", name: "Kenney Top-down Shooter", status: "instalada", license: "CC0", basePath: "/map-assets/kenney-top-down-shooter/", manifest: "/map-assets/kenney-top-down-shooter/manifest.json", layers: ["tiles", "props"] },
  { id: "jestan-classic-rpg", name: "Jestan Classic RPG Tileset", status: "instalada", license: "CC0 (conferir Readme/License.txt)", basePath: "/map-assets/jestan-classic-rpg/", manifest: "/map-assets/jestan-classic-rpg/manifest.json", layers: ["tiles", "props"] },
  { id: "mossvale-free", name: "Mossvale Top-Down Nature (Free)", status: "instalada", license: "Uso comercial, sem revender assets sozinhos (ver License.txt", basePath: "/map-assets/mossvale-free/", manifest: "/map-assets/mossvale-free/manifest.json", layers: ["tiles", "props"] },
  { id: "screaming-brain-dungeon", name: "Screaming Brain Top Down Dungeon", status: "instalada", license: "CC0", basePath: "/map-assets/screaming-brain-dungeon/", manifest: "/map-assets/screaming-brain-dungeon/manifest.json", layers: ["tiles", "props"] },
  { id: "biblioteca-pessoal", name: "Meus props (upload PNG do usuário via R2, igual GIF)", status: "planejada", layers: ["props"] },
];
// AJ Labs fora do escopo: packs grandes pagos (so a demo 4-cores e gratis).
export async function loadMapLibraryManifest(library) {
  if (!library || !library.manifest) return null;
  const res = await fetch(library.manifest);
  if (!res.ok) throw new Error("Manifesto nao encontrado: " + library.manifest);
  return res.json();
}
