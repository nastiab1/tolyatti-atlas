# Как атлас загружает карту / Atlas delivery

The editable data are still the GeoJSON files already in `data/`; this update does not replace them. The display archives contain only the fields needed by styles, cards and the timeline. Both archives cover zooms 10–16; at higher zoom the browser reuses the most detailed tiles. A footprint has the same `atlas_id` across tile boundaries, and authored profiles still use the original OSM ID. After editing buildings, streets or labels, run the build commands below from the repository root. PMTiles needs byte-range responses (HTTP 206). The production GitHub Pages origin returned 206 for a byte-range probe on an existing data file.

Исходные файлы в `data/` остаются редактируемыми и не удаляются. PMTiles служат для отображения: в них попадают только нужные для стиля, карточек и хронологии поля. При изменении зданий, улиц или подписей обнови производные файлы из корня проекта:

```sh
python scripts/build-atlas-tiles.py --version v2
python scripts/build-atlas-overview.py
```

The first command requires an `ogr2ogr` build with its PMTiles writer enabled. After generating a new version, update the two versioned archive names in `atlas-style.json`. If changing the overview filename, update its URL in `js/atlas-web-v1.js` as well. Keep the original editable layers and the profile directory. Use only original or appropriately licensed profile photographs, and record the author, source and licence in the relevant HTML profile.

For editorial English labels, update `data/atlas-en-names.json`, then build only the roads archive with `python scripts/build-atlas-tiles.py --layers roads --version v3` (or the next version) and update that URL in `atlas-style.json`. Run the overview build as well so building cards receive the same names. The Russian source GeoJSONs, road geometry and building archive are unchanged.

При изменении английских подписей обнови `data/atlas-en-names.json`, пересобери только архив дорог (`--layers roads`) и обнови обзорный пакет для карточек.

The old-river view uses the original vector outlines in `data/history/volga-old-v2.geojson.gz`. The transitional outlines use screen-space edge sampling from the distance data, not a blurred color raster. Neither asset is needed on initial page load.

`data/history/volga-v1.bin` contains the versioned, losslessly packed animation data; it is requested only before the modern shoreline is reached. The header starts with `TVG1` followed by three little-endian uint32 compressed lengths; the payload contains three gzip blocks: sparse pixel index gaps, temporal and horizontal deltas of the shoreline fields, and a city mask. The animation reconstructs the exact data from those blocks. An archival map image is not part of this package. The Volga and reservoir’s modern geometry (including the navigation channel by Kopylovo) remains in the startup map.

Hosting needs to serve the archive without automatic content encoding, and support HTTP Range. If a hosting service does not support Range, use an XYZ vector tile directory or a host that supports byte ranges instead of downloading whole PMTiles files at startup.
