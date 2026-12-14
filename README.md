# tolyatti-atlas

[English](README.md) | [Русский](README.ru.md)

**Architecture / History / Urban Development**

An independent digital atlas exploring the architectural heritage, urban development and spatial identity of Tolyatti, Russia.

[Explore the atlas ↗](https://nastiab1.github.io/tolyatti-atlas/atlas.html)

## About the project

Tolyatti is a city of striking contrasts, shaped by industrialisation, Soviet modernism, large-scale urban planning and a distinctive natural landscape.

This project aims to document and visualise the city's multilayered architectural and historical identity through interactive cartography.

Combining geographic data, historical research and visual design, the atlas explores the city as a complex and evolving urban environment.

## What you can explore today

Explore Tolyatti in 2D and simplified 3D, open building profiles, and use the construction timeline to see when surviving buildings appeared. The atlas is available in English and Russian. The landing page features the project's postcards and art book, alongside a bibliography. The construction timeline uses a modern basemap. Its relocation milestones are separate from the construction-year filter. Turn on **Old Stavropol** to compare the approximate pre-reservoir landscape with the present-day map. Building dates and architectural details are still being checked.

## Roadmap

- Document building types and periods of construction.
- Expand the coverage of architectural landmarks and their building profiles.
- Add thematic layers and filters for exploring the city.
- Extend the historical reconstruction of Stavropol-on-the-Volga as detailed sources become available.
- Map monumental art, including mosaics and murals.
- Create individual 3D models of selected buildings.

For smaller changes and fixes, see the [commit history](https://github.com/nastiab1/tolyatti-atlas/commits/main/).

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

The independent [Old Stavropol layer](data/stavropol-historical.geojson) shows a local stretch of the old Volga and the approximate extent of the built-up area. The vectors were traced from the [U.S. Army Map Service sheet Syzran (N501, NN 39-7, 1:250,000)](https://maps.lib.utexas.edu/maps/ams/eastern_europe/txu-oclc-6519747-nn39-7.jpg), edition 3–AMS, printed in October 1957 but showing pre-reservoir geography. The 1949 Soviet topographic map ([shared scans and context](https://honzales.livejournal.com/52899.html)) and a [partial 1953 aerial photograph](https://epron-pro.ru/news/stavropol-samarskij-gorod-na-dne-volgi/) provide visual context, not survey-level verification. The shorelines stop at the edge of the reconstructed section. The built-up outline is generalized, not a reconstruction of individual historical buildings. The later flood-overprint illustration was not used for the old shoreline; the original map rasters are not included. Relocation and reservoir milestones are sourced to the [municipal archive](https://tgl.ru/arhivvistavki/item/ot-plotiny-k-novomu-gorodu/) and the [Tolyatti State University chronology](https://1737.tltsu.ru/?p=348).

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
