# tolyatti-atlas

[English](README.md) | [Русский](README.ru.md)

An independent atlas of Tolyatti’s architecture, history and urban development. It uses maps, archival research and visual design to explore a city shaped by industry, Soviet modernism and the Volga.

[Explore the atlas ↗](https://nastiab1.github.io/tolyatti-atlas/atlas.html)

## What you can explore today

- **City map:** 2D and simplified 3D views, building cards and block numbers in Avtozavodsky, much of Central and parts of Komsomolsky. Block coverage is incomplete. The selected building and its open card remain in place when switching between 2D and 3D.
- **Landmark discovery:** a filter enabled by default shows red pins at overview scales and red building footprints when zoomed in; both open expanded profiles. Thematic filters are inactive in the historical view. Reloading the atlas restores all filter defaults. Multi-building complexes may share one overview pin while each indexed building remains highlighted at detail scales. Dark outlines improve pin visibility; the filter symbol follows the current zoom. In 2D history mode, unknown-date buildings have a more defined outline at detail scales.
- **Timeline:** surviving buildings by year, the reconstructed Volga channel and islands, and a schematic view of the reservoir filling from November 1955 to spring 1957. The final frame shows today’s shoreline, not a 1957 survey. The atlas does not reconstruct lost buildings or the former street plan.
- **Landing page:** postcards, an art book and a reading list. The site and atlas are available in English and Russian.

## Roadmap

- Document building types and periods, expand the landmark profiles and create 3D models of selected buildings.
- Add thematic layers and filters, including mosaics and murals.
- Add key timeline events and reconstruct old Stavropol’s layout and boundaries from verified sources.

[Commit history and fixes](https://github.com/nastiab1/tolyatti-atlas/commits/main/)

## Technologies

HTML, CSS and JavaScript with [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/), hosted on GitHub Pages. Source data are prepared in [QGIS](https://qgis.org/) as GeoPackage and GeoJSON; roads and buildings use PMTiles. Overview layers load first; the atlas requests tiles and historical geometry as needed. [Build and delivery notes](docs/atlas-delivery.md).

The original [building](data/buildings.geojson.gz) and [road](data/roads.geojson.gz) GeoJSON files are stored with lossless gzip compression. Unpack a copy to edit in QGIS, then recompress it; the tile and landmark build scripts accept either the compressed or unpacked source (not both at once). The public map still uses PMTiles.

## Data & Sources

| Source | Content | Licence |
| --- | --- | --- |
| © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | Geographic data | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| © [NextGIS](https://data.nextgis.com/) | Processed OSM data | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| [Ministry of Construction / GIS Housing and Utilities (ГИС ЖКХ); processed by «Если быть точным»](https://tochno.st/datasets/gisgkh) | Housing registry, construction years and building characteristics; dataset updated 17 September 2026 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Housing records were matched to OpenStreetMap features by address and location. The adapted geographic database is available under ODbL 1.0; the original housing dataset retains CC BY 4.0. Registry values are not always independently verified.

Building data are incrementally updated from OpenStreetMap (26 December 2026). Only missing address fields and newly mapped, non-overlapping footprints were added automatically; existing building attributes and historical records were preserved. New addresses from OSM remain provisional until official address and cadastral verification. A further 414 OSM building footprints passed checks against existing geometries, roads, water and OSM editing history; these are not independently surveyed. Only geometry and the OSM building type were imported for these additions. The dataset now contains 23,889 building contours. A floor-count review (31 December 2026) added 289 rechecked OpenStreetMap values, 187 © [how-old-is-this.house](https://kontikimaps.com/how-old/cities250/datasets/) (2023 dataset, ODbL 1.0; matched by address and location), and 9 values from municipal commissioned-building records. The [floor-count provenance](data/building-level-sources.json) records each addition and its verification limits; 6,701 contours have floor counts and 17,188 remain unrecorded. On 2 January 2027, the AvtoVAZ headquarters tower was updated with 25 floors (including the technical floor) and a 96 m architectural height, excluding the rooftop emblem, based on the [Tolyatti Local History Museum](https://ar.culture.ru/ru/subject/zdanie-geniralnoy-direkcii-avtovaza). Existing values and unresolved conflicts were left unchanged. The names of [St Tikhon’s Church](https://tltepar.ru/khramy-i-svyatye/blagochiniya/tikhonovskoe/khram-vo-imya-svyatitelya-tikhona-patriarkha-moskovskogo-i-vseya-rossii-s-nizhnim-pridelom/) and the [City Centre for Intellectual and Creative Development](https://do.tgl.ru/spravo4nik/spravo4nik_result23.php?i=0a53406b) were checked against institutional sources.

**Labels and cards.** The [English display glossary](data/atlas-en-names.json) uses confirmed English forms where available, or editorial romanisation with translated road types. References: the municipal [street inventory](https://tgl.ru/structure/department/perechni-i-spravochniki/), [road list](https://tgl.ru/files/documentation/2573_file_1626858705.pdf) and OSM. Addresses, names and descriptive card text are localised; registered series codes are unchanged. [Local address corrections](data/building-address-overrides.json) preserve source addresses and distinguish resident-reported section numbers from documented official house numbers.

Six [landmark profiles](buildings/) credit the Tolyatti Museum of Local History for their construction dates and architectural authorship. The hospital profile describes the medical campus, not the dates of individual buildings. Six additional bilingual profiles describe the Zemstvo hospital, Burevestnik Cinema, Tolyatti Palace of Culture, Palace of Pioneers, AvtoVAZ Headquarters and railway station using museum, municipal and architectural sources with uncertainties noted. The Zemstvo hospital highlights two verified historic buildings with house churches, without claiming their exact correspondence to the registered A4/A5 identifiers. These editorial dates do not yet change the map chronology. Overview markers are generated from the indexed profiles and existing building footprints ([build script](scripts/build-landmark-points.py)).

**Block numbers.** Sources: [Igor Borisov’s quarter-number map](http://map.avtograd.ru/2/kvartals.htm), the [municipal land register](https://tgl.ru/opendata/obj/?obj=58) and the [retail-site scheme](https://tgl.ru/documentation/obj?obj=37084). Anchors follow the OpenStreetMap street grid; they do not represent block boundaries. The source image is not reproduced and conflicting numbers are omitted. See the [label file](data/labels.geojson) for individual references.

**Modern water.** Names appear from zoom 13; the [water label anchors](data/water-labels.geojson) do not change OSM geometry. Names were checked against State Water Register coordinates, the [municipal lake list](https://www.tgl.ru/structure/department/regionalnyy-gosudarstvennyy-ekologicheskiy-nadzor/19038/) and geotagged photos. Lesnoye and Gorodskoye are separate lakes. Beyond the city, the [BBBike](https://extract.bbbike.org/) extract of 11 December 2026 is supplemented by reservoir reaches ([2809071](https://www.openstreetmap.org/relation/2809071), [2101875](https://www.openstreetmap.org/relation/2101875); Nominatim API) and the navigation channel by Kopylovo ([OSM way 14574203](https://www.openstreetmap.org/way/14574203)). Data: [water.geojson](data/context/water.geojson), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Historical relocation source: [Tolyatti City Administration — Starikov family house](https://docs.tgl.ru/news/item/21083-70-let-nazad-stavropol-tolyatti-obrel-novuyu-zhizn-na-novom-meste/) and [Nasledie museum](https://musnasl.ru/museum.php?open_page=1334). Relocation on 1 May 1953 is recorded separately from the unknown original construction year.

**Historical channel.** Anastasia Hartwig reconstructed the shore, islands and channels from [Syzran’ (NN 39-7)](https://maps.lib.utexas.edu/maps/ams/eastern_europe/txu-oclc-6519747-nn39-7.jpg), Army Map Service, U.S. Army, series N501, edition 3, 1:250,000, October 1957. Scan: Perry–Castañeda Library Map Collection, University of Texas Libraries. The sheet cites earlier Soviet sources; the scan is not distributed with the atlas. The transition to the modern shore is schematic, not a set of measured water levels. [Reservoir filling chronology, Balzannikov, p. 66](https://journals.eco-vector.com/2542-0151/article/download/54270/37612#page=5).

## Third-party assets & licences

| Asset | Copyright / credits | Licence |
| --- | --- | --- |
| [Montserrat](https://fonts.google.com/specimen/Montserrat) | © 2024 The Montserrat.Git Project Authors | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) | © 2017 IBM Corp. | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [PMTiles](https://docs.protomaps.com/pmtiles/) | Protomaps | [BSD-3-Clause](assets/atlas-web/PMTiles-LICENSE.txt) |
| [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) | © MapLibre contributors | [BSD-3-Clause and bundled notices](https://github.com/maplibre/maplibre-gl-js/blob/v5.6.0/LICENSE.txt) |

Label refinements: water label anchors stay within their corresponding mapped water polygons; at zooms 13–14, main street labels are slightly larger than block labels; from zoom 15, street names repeat less frequently, and road text is aligned to the viewport in pitch to remain readable in 3D. Landmark pins reserve space in label placement; district labels can shift locally to avoid them. No feature geometry or name has been changed.

Map labels use [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans) ([SIL OFL 1.1](https://github.com/protomaps/basemaps-assets/blob/main/fonts/OFL.txt); © 2022 The Noto Project Authors), with bundled glyphs originally precompiled by [Protomaps](https://docs.protomaps.com/basemaps/maplibre). The landing page uses the external [Paper Fibers texture](https://www.toptal.com/designers/subtlepatterns/paper-fibers/) by Heliodor jalba, served via [Transparent Textures](https://www.transparenttextures.com/) (licence to be verified).

The original NextGIS QGIS project and styles are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); its QGIS symbols are credited to Yury Ryabov and Pavel Sergeev under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). These licences apply if those assets are reused.

Third-party licences apply to their respective components only, not automatically to the atlas's original code, design or editorial content.

Landmark photographs are credited individually in the bilingual profiles (Wikimedia Commons, CC BY-SA 3.0/4.0, CC0 or public domain; Tolyatti City Administration, CC BY 4.0). The images are resized and converted to WebP; their original licences remain separate from the atlas.

Landing page book image: [Tolyatti: Exploring Post-Soviet Spaces](https://thevelvetcell.com/shop/tolyatti), Michele Cera and Guido Sechi, The Velvet Cell, 2020. Publisher-hosted preview image; no open licence has been confirmed.

Cover of [Tolyatti: The Birth of a New City](https://tatlin.ru/shop/tolyatti_rozhdenie_novogo_goroda): Fabien Bellat, TATLIN, 2014. No open licence has been confirmed for the image.

Historical island names are based on two historical sketches supplied by the atlas author: S. Dolgov, *Stavropol-on-the-Volga*, and *Surroundings of Stavropol* (author unidentified). Only Kalmytsky and Nikolyevsky islands are labelled. Label positions are approximate, matched to the reconstructed geometry rather than independently surveyed. The labels fade with the schematic filling animation; exact dates of disappearance are not established.
