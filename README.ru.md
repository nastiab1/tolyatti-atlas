# tolyatti-atlas

[English](README.md) | [Русский](README.ru.md)

**Архитектура / История / Градостроительство**

Независимый цифровой атлас, посвящённый архитектурному наследию, градостроительному развитию и пространственной идентичности Тольятти.

[Открыть атлас ↗](https://nastiab1.github.io/tolyatti-atlas/atlas.html)

## О проекте

Тольятти — город ярких контрастов, сформированный индустриализацией, советским модернизмом, масштабным градостроительным проектированием и особым природным ландшафтом.

Цель проекта — документировать и визуализировать многослойную архитектурную и историческую идентичность города средствами интерактивной картографии.

Объединяя географические данные, исторические исследования и визуальный дизайн, атлас исследует город как сложную и развивающуюся среду.

## Что уже есть

Тольятти можно рассматривать в 2D и упрощённом 3D, открывать карточки зданий и по шкале строительства смотреть, когда появились сохранившиеся дома. Атлас и его главная страница доступны на русском и английском. На главной странице собраны авторские открытки, артбук и библиография о городе. Шкала показывает здания на современной подложке, а не реконструкцию старой планировки. Годы постройки и архитектурные сведения ещё проверяются.

## Куда развивается атлас

- Описать типы зданий и периоды застройки.
- Расширить подборку архитектурных достопримечательностей и их карточек.
- Добавить тематические слои и фильтры для изучения города.
- Добавить ключевые события на временную шкалу и реконструировать Ставрополь-на-Волге по историческим картам.
- Нанести на карту монументальное искусство, в том числе мозаики и муралы.
- Создать индивидуальные 3D-модели отдельных зданий.

Небольшие изменения и исправления можно посмотреть в [истории коммитов](https://github.com/nastiab1/tolyatti-atlas/commits/main/).

## Технологии

- HTML / CSS / JavaScript
- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
- [QGIS](https://qgis.org/)
- GeoPackage / GeoJSON
- GitHub Pages

## Данные и источники

| Источник | Содержание | Лицензия |
| --- | --- | --- |
| © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | Географические данные | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| © [NextGIS](https://data.nextgis.com/) | Обработанные данные OSM | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| [Минстрой / ГИС ЖКХ; обработка «Если быть точным»](https://tochno.st/datasets/gisgkh) | Жилищный фонд, годы постройки и характеристики зданий; обновление датасета от 17 сентября 2026 г. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Географические данные преобразованы в GeoJSON и дополнены отдельными атрибутами жилищного фонда путём сопоставления адресов и координат. Обогащённая географическая база доступна на условиях ODbL 1.0; исходный датасет жилищного фонда сохраняет лицензию CC BY 4.0. Сведения реестра не всегда подтверждены независимыми историческими источниками.


Источник истории переноса: [Администрация Тольятти — дом Стариковых](https://docs.tgl.ru/news/item/21083-70-let-nazad-stavropol-tolyatti-obrel-novuyu-zhizn-na-novom-meste/) и [музей «Наследие»](https://musnasl.ru/museum.php?open_page=1334). Дата переноса 1 мая 1953 года хранится отдельно от неизвестного года первоначальной постройки.

Точки подписей — авторские позиции, не административные центры. Источники указаны в [labels.geojson](data/labels.geojson).

Названия городских водоёмов видны начиная с масштаба 13. [Точки подписей](data/water-labels.geojson) лежат внутри существующих контуров OpenStreetMap; сами контуры не изменены. Грязное и Новое сопоставлены по опубликованным координатам из Государственного водного реестра; названия сверены со [списком администрации](https://www.tgl.ru/structure/department/regionalnyy-gosudarstvennyy-ekologicheskiy-nadzor/19038/). Скрытое, Дачное, Лесное и Городское сверены по картографическим точкам и геопривязанным фотографиям, указанным в файле подписей. Лесное и Городское обозначены как разные водоёмы. Для английских подписей использована транслитерация.

Региональная подложка использует выгрузку OpenStreetMap через [BBBike](https://extract.bbbike.org/) от 11 декабря 2026 г. Участки Куйбышевского водохранилища ([2809071](https://www.openstreetmap.org/relation/2809071), [2101875](https://www.openstreetmap.org/relation/2101875)) получены из OpenStreetMap через API Nominatim и обрезаны по границам обзора. Они дополняют участки Волги из выгрузки BBBike. Геометрия хранится локально в [water.geojson](data/context/water.geojson), лицензия [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Это современная, а не историческая береговая линия. Синим за границей города показаны Волга, водохранилище и судоходный канал у Копылово. Контур канала взят из [OpenStreetMap, линия 14574203](https://www.openstreetmap.org/way/14574203).

## Сторонние материалы и лицензии

| Материал | Авторство | Лицензия |
| --- | --- | --- |
| [Montserrat](https://fonts.google.com/specimen/Montserrat) | © 2024 The Montserrat.Git Project Authors | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) | © 2017 IBM Corp. | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) | © MapLibre contributors | [BSD-3-Clause и сопутствующие лицензии](https://github.com/maplibre/maplibre-gl-js/blob/v5.6.0/LICENSE.txt) |

Исходный проект QGIS и стили NextGIS распространяются на условиях [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); набор условных обозначений для QGIS — © Yury Ryabov, Pavel Sergeev, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Эти лицензии применяются в случае повторного использования соответствующих материалов.

Лицензии сторонних компонентов относятся только к соответствующим материалам и не распространяются автоматически на оригинальный код, дизайн и авторские тексты атласа.

Подписи карты: [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans), [SIL OFL 1.1](https://github.com/protomaps/basemaps-assets/blob/main/fonts/OFL.txt), © 2022 The Noto Project Authors; готовые глифы — [Protomaps](https://docs.protomaps.com/basemaps/maplibre). Текстура лендинга: [Paper Fibers](https://www.toptal.com/designers/subtlepatterns/paper-fibers/) — Heliodor jalba, через [Transparent Textures](https://www.transparenttextures.com/) (лицензию предстоит уточнить).

Изображение книги на лендинге: [Tolyatti: Exploring Post-Soviet Spaces](https://thevelvetcell.com/shop/tolyatti), Michele Cera и Guido Sechi, The Velvet Cell, 2020. Используется внешняя ссылка на изображение издательства; открытая лицензия не подтверждена.
