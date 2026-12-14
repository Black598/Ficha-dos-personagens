# Bibliotecas de assets do editor de mapas

Cada biblioteca instalada vive em `public/map-assets/<id>/` com:

- `manifest.json` — `{ id, name, author, license, source, styles, layers, assets: [{ id, name, category, file, layer }] }`;
- os PNGs listados no manifesto (`file` é relativo à pasta da biblioteca);
- `License.txt` original do pacote.

`layer` diz onde o asset entra no editor: `terrain`/`tiles` (chão, parede, terreno) ou `props` (objetos livres). O registro de bibliotecas instaladas e planejadas fica em `js/maps/mapLibraries.js`.

Primeira biblioteca (14/12/2026): **Kenney Cartography Pack** (CC0), 88 assets em `kenney-cartography/`.
