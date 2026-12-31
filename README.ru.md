# tolyatti-atlas

[English](README.md) | [Русский](README.ru.md)

Независимый атлас архитектуры, истории и градостроительства Тольятти. Карты, архивные материалы и дизайн помогают понять, как промышленность, советский модернизм и Волга сформировали город.

[Открыть атлас ↗](https://nastiab1.github.io/tolyatti-atlas/atlas.html)

## Что уже есть

- **Карта города:** 2D и упрощённый 3D, карточки зданий и номера кварталов в Автозаводском, значительной части Центрального и отдельных участках Комсомольского района. Нанесены не все кварталы.
- **Знаковые здания:** включённый по умолчанию фильтр показывает красные маркеры на общем плане и выделяет здания при приближении; по нажатию открываются расширенные карточки. Тематические фильтры недоступны в режиме хронологии.
- **Хронология:** сохранившиеся здания по годам, реконструкция русла и островов Волги, условное заполнение водохранилища с ноября 1955-го до весны 1957-го. В последнем кадре виден современный берег, а не берег 1957 года. Утраченная застройка и старая планировка не восстановлены.
- **Главная страница:** авторские открытки, артбук и список литературы о городе. Сайт и атлас доступны на русском и английском.

## Куда развивается атлас

- Описать типы зданий и периоды застройки, расширить подборку карточек достопримечательностей и сделать 3D-модели отдельных зданий.
- Добавить тематические слои и фильтры, в том числе для мозаик и муралов.
- Дополнить хронологию ключевыми событиями и восстановить планировку и границы старого Ставрополя по проверенным источникам.

[История изменений и исправлений](https://github.com/nastiab1/tolyatti-atlas/commits/main/)

## Технологии

HTML, CSS и JavaScript с [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/), публикация на GitHub Pages. Исходные данные готовятся в [QGIS](https://qgis.org/) в GeoPackage и GeoJSON; для дорог и зданий используются тайлы PMTiles. Сначала загружаются обзорные слои, нужные тайлы и исторические контуры подгружаются по мере просмотра. [Сборка и загрузка данных](docs/atlas-delivery.md).

## Данные и источники

| Источник | Содержание | Лицензия |
| --- | --- | --- |
| © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | Географические данные | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| © [NextGIS](https://data.nextgis.com/) | Обработанные данные OSM | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| [Минстрой / ГИС ЖКХ; обработка «Если быть точным»](https://tochno.st/datasets/gisgkh) | Жилищный фонд, годы постройки и характеристики зданий; обновление датасета от 17 сентября 2026 г. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Данные жилищного фонда сопоставлены с объектами OpenStreetMap по адресам и координатам. Обогащённая географическая база доступна по ODbL 1.0; исходный датасет жилищного фонда сохраняет CC BY 4.0. Сведения реестра не всегда проверены независимо.

Данные о зданиях выборочно обновлены по OpenStreetMap (26 декабря 2026 года). Добавлены отсутствующие поля адресов и недавно нанесённые контуры без пересечений; существующие характеристики зданий и исторические сведения сохранены. Новые адреса OSM остаются предварительными до сверки с адресным и кадастровым реестрами. Ещё 414 контуров OSM добавлены после проверки пересечений со зданиями, дорогами и водой и истории правок OSM; независимой наземной проверки не проводилось. Для этих объектов импортированы только геометрия и тип здания из OSM. В атласе теперь 23 889 контуров зданий. Названия [храма Святителя Тихона](https://tltepar.ru/khramy-i-svyatye/blagochiniya/tikhonovskoe/khram-vo-imya-svyatitelya-tikhona-patriarkha-moskovskogo-i-vseya-rossii-s-nizhnim-pridelom/) и [Городского центра интеллектуального и творческого развития](https://do.tgl.ru/spravo4nik/spravo4nik_result23.php?i=0a53406b) подтверждены профильными источниками.

**[Английские подписи и карточки](data/atlas-en-names.json).** Подтверждённое английское написание или редакционная транслитерация имени с переводом типа дороги. Русские названия сверены с [перечнем улиц](https://tgl.ru/structure/department/perechni-i-spravochniki/), [реестром дорог](https://tgl.ru/files/documentation/2573_file_1626858705.pdf) и OSM. В карточках локализованы адреса, названия и описания; коды серий сохранены. [Уточнения местной адресации](data/building-address-overrides.json) сохраняют исходные адреса и отделяют номера корпусов по сообщениям жителей от документально подтверждённых адресов.

В шести [расширенных карточках](buildings/) годы постройки и сведения об авторах предоставлены Тольяттинским краеведческим музеем. Карточка Медгородка описывает комплекс, а не датировку отдельных корпусов. Пока эти сведения не изменяют хронологию карты. Обзорные маркеры формируются по каталогу карточек и существующим контурам зданий ([скрипт сборки](scripts/build-landmark-points.py)).

**Кварталы.** Подписи сверены по [схеме Игоря Борисова](http://map.avtograd.ru/2/kvartals.htm), [муниципальному реестру участков](https://tgl.ru/opendata/obj/?obj=58) и [схеме размещения торговых объектов](https://tgl.ru/documentation/obj?obj=37084). Точки привязаны к улицам OpenStreetMap, но не обозначают границы кварталов. Схема не воспроизводится; спорные номера не нанесены. Источники отдельных подписей указаны в [файле подписей](data/labels.geojson).

**Современная вода.** Названия видны с масштаба 13; [Точки подписей](data/water-labels.geojson) не меняют контуры OSM. Для сверки использованы Государственный водный реестр, [городской список водоёмов](https://www.tgl.ru/structure/department/regionalnyy-gosudarstvennyy-ekologicheskiy-nadzor/19038/) и геопривязанные фотографии. Лесное и Городское обозначены как разные озёра. За пределами города выгрузка [BBBike](https://extract.bbbike.org/) от 11 декабря 2026 года дополнена участками водохранилища ([2809071](https://www.openstreetmap.org/relation/2809071), [2101875](https://www.openstreetmap.org/relation/2101875); API Nominatim) и Копыловского канала ([линия OSM 14574203](https://www.openstreetmap.org/way/14574203)). Данные: [water.geojson](data/context/water.geojson), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Источник истории переноса: [Администрация Тольятти — дом Стариковых](https://docs.tgl.ru/news/item/21083-70-let-nazad-stavropol-tolyatti-obrel-novuyu-zhizn-na-novom-meste/) и [музей «Наследие»](https://musnasl.ru/museum.php?open_page=1334). Дата переноса 1 мая 1953 года хранится отдельно от неизвестного года первоначальной постройки.

**Историческое русло.** Контуры берегов, островов и протоков реконструировала Анастасия Гартвиг по листу [Syzran’ (NN 39-7)](https://maps.lib.utexas.edu/maps/ams/eastern_europe/txu-oclc-6519747-nn39-7.jpg), Army Map Service, U.S. Army, серия N501, издание 3, 1:250 000, октябрь 1957. Скан предоставлен коллекцией Perry–Castañeda Library, Университет Техаса. В листе указан ряд более ранних советских источников; сам скан в атлас не включён. Переход к современному берегу условный, не расчёт уровней воды. [Хронология заполнения: Бальзанников, с. 66](https://journals.eco-vector.com/2542-0151/article/download/54270/37612#page=5).

## Сторонние материалы и лицензии

| Материал | Авторство | Лицензия |
| --- | --- | --- |
| [Montserrat](https://fonts.google.com/specimen/Montserrat) | © 2024 The Montserrat.Git Project Authors | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) | © 2017 IBM Corp. | [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) |
| [PMTiles](https://docs.protomaps.com/pmtiles/) | Protomaps | [BSD-3-Clause](assets/atlas-web/PMTiles-LICENSE.txt) |
| [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) | © MapLibre contributors | [BSD-3-Clause и сопутствующие лицензии](https://github.com/maplibre/maplibre-gl-js/blob/v5.6.0/LICENSE.txt) |

Исходный проект QGIS и стили NextGIS распространяются на условиях [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); набор условных обозначений для QGIS — © Yury Ryabov, Pavel Sergeev, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Эти лицензии применяются в случае повторного использования соответствующих материалов.

Лицензии сторонних компонентов относятся только к соответствующим материалам и не распространяются автоматически на оригинальный код, дизайн и авторские тексты атласа.

Фотографии достопримечательностей имеют индивидуальные подписи в двуязычных карточках (Wikimedia Commons, CC BY-SA 3.0 или общественное достояние). Изображения уменьшены и преобразованы в WebP; их лицензии не распространяются на атлас целиком.

Подписи карты: [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans), [SIL OFL 1.1](https://github.com/protomaps/basemaps-assets/blob/main/fonts/OFL.txt), © 2022 The Noto Project Authors; готовые глифы — [Protomaps](https://docs.protomaps.com/basemaps/maplibre). Текстура лендинга: [Paper Fibers](https://www.toptal.com/designers/subtlepatterns/paper-fibers/) — Heliodor jalba, через [Transparent Textures](https://www.transparenttextures.com/) (лицензию предстоит уточнить).

Изображение книги на лендинге: [Tolyatti: Exploring Post-Soviet Spaces](https://thevelvetcell.com/shop/tolyatti), Michele Cera и Guido Sechi, The Velvet Cell, 2020. Обложка издательства; открытая лицензия не подтверждена.

Обложка [«Тольятти. Рождение нового города»](https://tatlin.ru/shop/tolyatti_rozhdenie_novogo_goroda): Фабьен Белла, TATLIN, 2014. Открытая лицензия на изображение не подтверждена.
