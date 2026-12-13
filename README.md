# tolyatti-atlas

[English](README.md) | [Русский](README.ru.md)

**Architecture / History / Urban Development**

An independent digital atlas exploring the architectural heritage, urban development and spatial identity of Tolyatti, Russia.

[Explore the atlas ↗](https://nastiab1.github.io/tolyatti-atlas/atlas.html)

## About the project

Tolyatti is a city of striking contrasts, shaped by industrialisation, Soviet modernism, large-scale urban planning and a distinctive natural landscape.

This project aims to document and visualise the city's multilayered architectural and historical identity through interactive cartography.

Combining geographic data, historical research and visual design, the atlas explores the city as a complex and evolving urban environment.

## Planned features

- [x] Landing page sections for author projects and books on Tolyatti
- [x] Horizontally scrollable postcard gallery with image previews
- [ ] Add original postcard images and art book cover
- [ ] Expand the city bibliography

- [x] Interactive architectural map
- [x] Citywide 2D and simplified 3D visualisation
- [x] Interactive building information pop-ups
- [x] District navigation and two map layer toggles: district boundaries and regional context
- [x] Initial integration of housing registry data
- [x] English / Russian atlas interface
- [x] Relocation-aware timeline and first featured historical building
- [ ] Key historical events on the timeline
- [ ] Building typologies and construction periods
- [x] External bilingual HTML building profiles (first profile: Nasledie)
- [x] Building profile cover images, galleries and source links supported
- [x] Street names with zoom-dependent visibility
- [x] Improve cartographic typography and use integer zoom thresholds
- [x] Accessible-sized map hint, consistent bilingual navigation controls and compact mobile header
- [x] Monochrome regional context; the Volga and Kuybyshev Reservoir stay visible when regional context is hidden
- [x] Limit 2D zoom-out to 9.8 and restrict panning to regional coverage
- [x] Serve local Volga and Kuybyshev Reservoir geometry within the map coverage
- [ ] Verify remaining neighbourhoods, including Timofeyevka-2
- [ ] Self-host Cyrillic and Latin map glyphs (Montserrat)
- [x] Independent district label positioning
- [x] Initial neighbourhood and block labels
- [x] Bilingual landscape labels for Kopylovo Peninsula and Fyodorovskie Meadows
- [x] Compact map attribution
- [ ] Expand landmark profiles and verify remaining neighbourhood / block labels
- [ ] Building number labels
- [ ] Advanced thematic layers and filters
- [x] Construction timeline for surviving buildings (1950–present; 2D and 3D)
- [ ] Historical reconstruction of the changing urban fabric
- [ ] Historical maps and reconstruction of Stavropol-on-the-Volga
- [ ] Monumental art, mosaics and murals
- [ ] Custom 3D models of selected buildings

## Development status

The working prototype contains 23,455 building features, including imported construction years for 2,170 buildings. Version 0.3 (prepared for deployment) adds external HTML profiles, street and place labels, and compact attribution. Version 0.2.2 includes a bilingual interface, relocation-aware dating and the first featured historical building. Version 0.2 introduced an interactive construction timeline with playback and an option to hide buildings of unknown age. It depicts surviving buildings on a modern basemap, not a reconstruction of past city layouts. Data coverage is incomplete; registry dates and architectural details are being researched and verified.

## Technologies

- HTML / CSS / JavaScript
- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
- [QGIS](https://qgis.org/)
- GeoPackage / GeoJSON
- GitHub Pages

## Data & Sources

| Source | Content | Licence |
| --- | --- | --- |
| © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | Geographic data | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| © [NextGIS](https://data.nextgis.com/) | Processed OSM data | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| [Ministry of Construction / GIS Housing and Utilities (ГИС ЖКХ); processed by «Если быть точным»](https://tochno.st/datasets/gisgkh) | Housing registry, construction years and building characteristics; dataset updated 17 September 2026 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Geographic data have been converted to GeoJSON and enriched with selected housing registry attributes through address and spatial matching. The city-core layers are based on the earlier NextGIS extract; the surrounding regional context uses a wider BBBike OpenStreetMap GeoPackage extract, clipped to the outside of the Tolyatti city boundary. The resulting adapted geographic database is available under ODbL 1.0; the original housing dataset retains its CC BY 4.0 licence. Registry values are not necessarily independently verified historical facts.

Historical relocation source: [Tolyatti City Administration — Starikov family house](https://docs.tgl.ru/news/item/21083-70-let-nazad-stavropol-tolyatti-obrel-novuyu-zhizn-na-novom-meste/) and [Nasledie museum](https://musnasl.ru/museum.php?open_page=1334). Relocation on 1 May 1953 is recorded separately from the unknown original construction year.

Label anchors are editorial positions, not administrative centroids. District and block labels use OSM/NextGIS geometry plus selected public location references (listed in [labels.geojson](data/labels.geojson)).

City water names are shown from zoom 13. [Water label anchors](data/water-labels.geojson) are inside existing OpenStreetMap water polygons; the outlines are unchanged. The names Gryaznoye and Novoye were matched using coordinates reproduced from the State Water Register and cross-checked against the [municipal lake list](https://www.tgl.ru/structure/department/regionalnyy-gosudarstvennyy-ekologicheskiy-nadzor/19038/). Skrytoye, Dachnoye, Lesnoye and Gorodskoye were checked against mapped locations and geotagged photographs documented in the label file. The two latter names identify separate lakes. English labels use transliterated names.

Regional water is served from local [GeoJSON](data/context/water.geojson) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The Volga reaches come from the BBBike OpenStreetMap extract. The missing Kuybyshev Reservoir reaches (OpenStreetMap relations [2809071](https://www.openstreetmap.org/relation/2809071), [2101875](https://www.openstreetmap.org/relation/2101875)) were obtained via the OpenStreetMap Nominatim API and clipped to the map coverage. They show the modern, not a historical, shoreline. Outside the city, blue is reserved for the Volga, the reservoir and the navigation channel by Kopylovo, whose water geometry is based on [OpenStreetMap way 14574203](https://www.openstreetmap.org/way/14574203).

## Third-party assets & licences

| Asset | Copyright / credits | Licence |
| --- | --- | --- |
| [Montserrat](https://fonts.google.com/specimen/Montserrat) | © 2024 The Montserrat.Git Project Authors | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) | © 2017 IBM Corp. | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) | © MapLibre contributors | [BSD-3-Clause and bundled notices](https://github.com/maplibre/maplibre-gl-js/blob/v5.6.0/LICENSE.txt) |

Map labels use [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans) ([SIL OFL 1.1](https://github.com/protomaps/basemaps-assets/blob/main/fonts/OFL.txt); © 2022 The Noto Project Authors), with precompiled glyphs served by [Protomaps](https://docs.protomaps.com/basemaps/maplibre). The landing page uses the external [Paper Fibers texture](https://www.toptal.com/designers/subtlepatterns/paper-fibers/) by Heliodor jalba, served via [Transparent Textures](https://www.transparenttextures.com/) (licence to be verified).

The original NextGIS QGIS project and styles are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); its QGIS symbols are credited to Yury Ryabov and Pavel Sergeev under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). These licences apply if those assets are reused.

Third-party licences apply to their respective components only, not automatically to the atlas's original code, design or editorial content.

Landing page book image: [Tolyatti: Exploring Post-Soviet Spaces](https://thevelvetcell.com/shop/tolyatti), Michele Cera and Guido Sechi, The Velvet Cell, 2020. Publisher-hosted preview image; no open licence has been confirmed.
