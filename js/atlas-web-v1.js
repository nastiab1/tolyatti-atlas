/* Tolyatti Atlas / v0.3.0. Static GitHub Pages application. */
'use strict';

// Bounds and district centres are taken from the supplied boundaries.geojson.
const CITY_BOUNDS = [[49.147138, 53.446357], [49.776553, 53.597258]];
const MIN_ZOOM = 10.80;
const OVERVIEW_CENTER = [49.4245,53.5219];
let overviewBounds2D;
function overviewFrame(container) {
  // Desktop: use the footprint actually visible on opening at the overview.
  // Narrow displays can pan across the desktop footprint instead of clipping it to a strip.
  const compact = container.clientWidth < 700;
  const w = compact ? 1440 : container.clientWidth;
  const h = compact ? 752 : container.clientHeight;
  const world = 512 * 2 ** MIN_ZOOM;
  const [lon,lat] = OVERVIEW_CENTER;
  const halfLon = 180 * (w + .02) / world;
  const middleY = Math.asinh(Math.tan(lat * Math.PI / 180));
  const halfY = Math.PI * (h + .02) / world;
  const fromMercator = y => Math.atan(Math.sinh(y)) * 180 / Math.PI;
  return [[lon-halfLon,fromMercator(middleY-halfY)],[lon+halfLon,fromMercator(middleY+halfY)]];
}
const DISTRICTS = {
  '2448019': { name: 'Avtozavodsky', center: [49.284068, 53.536751], bounds: [[49.147138, 53.480888], [49.374442, 53.593269]] },
  '2448021': { name: 'Central', center: [49.446493, 53.524771], bounds: [[49.294763, 53.455973], [49.532830, 53.597258]] },
  '2448020': { name: 'Komsomolsky', center: [49.539095, 53.521313], bounds: [[49.442720, 53.446357], [49.776553, 53.596195]] }
};
const BUILDING_LAYERS = ['buildings-2d', 'buildings-outline', 'buildings-3d'];
const TOGGLE_LAYERS = {
  boundaries: ['city-outline', 'district-outline'],
  blocks: ['labels-block']
};
const BUILDING_TYPES = {
  yes: 'Building', apartments: 'Apartment building', house: 'House', detached: 'Detached house',
  residential: 'Residential building', semidetached_house: 'Semi-detached house', terrace: 'Terraced house',
  industrial: 'Industrial building', warehouse: 'Warehouse', hangar: 'Hangar', retail: 'Retail building',
  commercial: 'Commercial building', office: 'Office', school: 'School', kindergarten: 'Kindergarten',
  university: 'University', college: 'College', hospital: 'Hospital', public: 'Public building', civic: 'Civic building',
  sports_centre: 'Sports centre', garage: 'Garage', garages: 'Garages', service: 'Service building',
  church: 'Church', hotel: 'Hotel', dormitory: 'Dormitory', construction: 'Under construction',
  roof: 'Roofed structure', ruins: 'Ruins', kiosk: 'Kiosk', parking: 'Parking structure'
};
Object.assign(BUILDING_TYPES, {"supermarket": "Supermarket", "guardhouse": "Guardhouse", "administrative": "Administrative building", "greenhouse": "Greenhouse", "storage_tank": "Storage tank", "manufacture": "Manufacturing building", "fire_station": "Fire station", "retail;apartments": "Mixed-use residential building", "train_station": "Train station", "grandstand": "Grandstand", "mosque": "Mosque", "government": "Government building", "factory": "Factory", "chapel": "Chapel", "stable": "Stable", "production_hall": "Production hall", "hut": "Hut", "bridge": "Bridge", "stadium": "Stadium", "cathedral": "Cathedral", "transportation": "Transport building", "shelter": "Shelter", "bandstand": "Bandstand", "app": "Building", "fuel": "Filling station", "shop": "Shop", "barn": "Barn", "water_tower": "Water tower", "shed": "Shed", "presbytery": "Presbytery"});
const $ = id => document.getElementById(id);
let map, popup, hoverId = null, selectedId = null, mode = '2d', ready = false;
let profiles = Object.create(null);
let profileRender = 0;
const STREET_LABELS = ['street-labels-major', 'street-labels-local', 'street-labels-minor'];
const PLACE_LABELS = ['labels-district', 'labels-neighbourhood', 'labels-landscape', 'labels-block', 'context-labels-water', 'labels-city-water', 'historical-island-labels'];
const enabled = {boundaries:true, blocks:true, landmarks:true};
// Discovery palette, taken from the landing-page swatches. Future art layers can
// reuse the point-layer style below, with their own coordinates and content.
const DISCOVERY_THEMES = {
  landmarks: {color:'#BC4B36', icon:'discovery-pin-landmarks'},
  murals: {color:'#7A8B73', icon:'discovery-pin-murals'},
  mosaics: {color:'#5E89B1', icon:'discovery-pin-mosaics'}
};
const LANDMARK_MARKERS = 'landmark-discovery-points';
const LANDMARK_DETAIL_ZOOM = 15;
const LANDMARK_SOURCE = 'landmark-discovery';
let landmarkPoints = {type:'FeatureCollection',features:[]};
let hiddenLandmarkKey = null;
const clean = value => value == null ? '' : String(value).trim();
const first = (...values) => values.map(clean).find(Boolean) || '';
const isTrue = value => value === true || value === 1 || /^(true|yes|1)$/i.test(clean(value));
const positive = value => clean(value) !== '' && Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : null;

const TRANSLATIONS = {
  "Interactive map": "Интерактивная карта",
  "Report an error": "Сообщить об ошибке",
  "Quarter numbers": "Номера кварталов",
  "Landmark buildings": "Знаковые здания",
  "Tolyatti Atlas home": "Тольятти / Атлас — главная",
  "Language": "Язык",
  "Map view": "Вид карты",
  "Building details": "Карточка здания",
  "Construction timeline": "Хронология застройки",
  "T": "Т",
  "OLYATTI": "ОЛЬЯТТИ",
  "ATLAS": "АТЛАС",
  "← Home": "← Главная",
  "01 / EXPLORE": "01 / ОБЗОР",
  "All Tolyatti": "Весь Тольятти",
  "Avtozavodsky District": "Автозаводский район",
  "Central District": "Центральный район",
  "Komsomolsky District": "Комсомольский район",
  "01 / FILTERS": "02 / ФИЛЬТРЫ",
  "Buildings": "Здания",
  "Roads": "Дороги",
  "Green areas": "Зелёные зоны",
  "Water": "Вода",
  "Land use": "Функциональные зоны",
  "Railways": "Железные дороги",
  "Current city and district boundaries": "Границы районов",
  "Regional context": "Окружающая территория",
  "03 / ARCHITECTURE": "03 / АРХИТЕКТУРА",
  "Loading atlas…": "Загрузка атласа…",
  "Zoom in and click a building to explore.": "Приблизь карту и нажми на здание.",
  "JavaScript is required to display the atlas.": "Для отображения атласа необходим JavaScript.",
  "02 / TIMELINE": "02 / ХРОНОЛОГИЯ",
  "Present-day map": "Современная карта",
  "▶ Play": "▶ Пуск",
  "Ⅱ Pause": "Ⅱ Пауза",
  "Show unknown dates": "Показать неизвестные даты",
  "Documented at this location by the selected year": "На этом месте к выбранному году",
  "Date unknown": "Дата неизвестна",
  "Surviving buildings only · Modern basemap · Registry dates are not independently verified.": "Только сохранившиеся здания · Современная карта · Даты реестра не проверены независимо.",
  "INITIALISING / 2D": "ЗАГРУЗКА / 2D",
  "Reset view": "↺  Исходный вид",
  "Housing registry attribution": "Минстрой / ГИС ЖКХ; обработка «Если быть точным»",
  "Housing:": "Жилищные данные:",
  "Adapted by Tolyatti Atlas": "Обработка: Tolyatti Atlas",
  "Museum heritage source": "История переноса: администрация Тольятти",
  "Building": "Здание",
  "Apartment building": "Многоквартирный дом",
  "House": "Дом",
  "Detached house": "Отдельно стоящий дом",
  "Residential building": "Жилой дом",
  "Semi-detached house": "Двухквартирный дом",
  "Terraced house": "Блокированный дом",
  "Industrial building": "Промышленное здание",
  "Warehouse": "Склад",
  "Hangar": "Ангар",
  "Retail building": "Торговое здание",
  "Commercial building": "Коммерческое здание",
  "Office": "Офис",
  "School": "Школа",
  "Kindergarten": "Детский сад",
  "University": "Университет",
  "College": "Колледж",
  "Hospital": "Больница",
  "Public building": "Общественное здание",
  "Civic building": "Общественное здание",
  "Sports centre": "Спортивный центр",
  "Garage": "Гараж",
  "Garages": "Гаражи",
  "Service building": "Техническое здание",
  "Church": "Церковь",
  "Hotel": "Гостиница",
  "Dormitory": "Общежитие",
  "Under construction": "Строящееся здание",
  "Roofed structure": "Навес",
  "Ruins": "Руины",
  "Kiosk": "Киоск",
  "Parking structure": "Паркинг",
  "FEATURED BUILDING": "ПРИМЕЧАТЕЛЬНОЕ ЗДАНИЕ",
  "BUILDING": "ЗДАНИЕ",
  "Address": "Адрес",
  "Type": "Тип",
  "Floors": "Этажей",
  "Built": "Построено",
  "Complex built": "Год постройки комплекса",
  "Selected building": "Выбранный корпус",
  "Series": "Серия",
  "Height": "Высота",
  "Relocated": "Перенесено",
  "Relocated from": "Откуда перенесено",
  "Stavropol-on-the-Volga": "Ставрополь-на-Волге",
  "Data & Licences": "Данные и лицензии",
  "Loading profile…": "Загрузка карточки…",
  "Profile unavailable; showing available building data.": "Карточка недоступна; показаны имеющиеся сведения о здании.",
  "Source:": "Источник:",
  "Relocation source": "Источник о переносе",
  "Construction year from housing registry; not independently verified.": "Год постройки из жилищного реестра; независимо не проверен.",
  "3D height estimated from floor count (3 m per floor).": "Высота в 3D рассчитана по этажности (3 м на этаж).",
  "3D height is illustrative; floor count is not recorded.": "Высота в 3D условная; этажность не указана.",
  "unverified": "не проверено",
  "m": "м",
  "Zoom level": "Уровень приближения",
  "Present through": "На этом месте к",
  "Play atlas timeline": "Воспроизвести хронологию",
  "Pause construction timeline": "Приостановить хронологию",
  "Avtozavodsky": "Автозаводский",
  "Central": "Центральный",
  "Komsomolsky": "Комсомольский",
  "ERROR / SEE BROWSER CONSOLE": "ОШИБКА / СМ. КОНСОЛЬ",
  "MAP ERROR / SEE BROWSER CONSOLE": "ОШИБКА КАРТЫ / СМ. КОНСОЛЬ",
  "Language": "Язык",
  "Map view": "Вид карты",
  "Return to the landing page": "Вернуться на главную",
  "Tolyatti Atlas home": "Главная страница атласа Тольятти",
  "Interactive map of Tolyatti": "Интерактивная карта Тольятти",
  "Map. Zoom in to explore buildings.": "Карта. Приблизь для просмотра зданий.",
  "Building details": "Информация о здании",
  "Close building details": "Закрыть информацию о здании",
  "Construction timeline": "Хронология застройки",
  "Construction year, up to and including": "Год включительно",
  "Zoom in": "Приблизить",
  "Zoom out": "Отдалить",
  "Reset bearing to north": "Ориентировать на север",
  "Close popup": "Закрыть карточку",
  "Relocation history: Tolyatti City Administration": "История переноса: администрация Тольятти"
};
Object.assign(TRANSLATIONS, {"Supermarket": "Супермаркет", "Guardhouse": "Пост охраны", "Administrative building": "Административное здание", "Greenhouse": "Теплица", "Storage tank": "Резервуар", "Manufacturing building": "Производственное здание", "Fire station": "Пожарная часть", "Mixed-use residential building": "Жилое здание с торговыми помещениями", "Train station": "Железнодорожный вокзал", "Grandstand": "Трибуна", "Mosque": "Мечеть", "Government building": "Здание органов власти", "Factory": "Заводское здание", "Chapel": "Часовня", "Stable": "Конюшня", "Production hall": "Производственный цех", "Hut": "Хижина", "Bridge": "Мост", "Stadium": "Стадион", "Cathedral": "Собор", "Transport building": "Транспортное здание", "Shelter": "Укрытие", "Bandstand": "Эстрада", "Building": "Здание", "Filling station": "АЗС", "Shop": "Магазин", "Barn": "Амбар", "Water tower": "Водонапорная башня", "Shed": "Сарай", "Presbytery": "Дом священника"});
Object.assign(TRANSLATIONS, {
  'Buildings and shoreline timeline': 'Хронология атласа',
  'Year for buildings and shoreline': 'Год включительно',
  'Only surviving buildings are shown. City and district boundaries are present-day.': 'Только сохранившиеся здания · Даты из реестра не проверены независимо.',
  'The pre-flood Volga is reconstructed. Filling in 1955–1957 is schematic and ends at today’s shoreline.': 'Заполнение водохранилища, 1955–1957: условный переход, не уровни воды по годам.',
  'The historical Volga preview is available in 2D.': 'Превью исторической Волги доступно в 2D.',
  'The historical Volga could not load; building filters still work.': 'Не удалось загрузить историческую Волгу. Фильтры зданий работают.'
});
Object.assign(TRANSLATIONS,{"01 / FILTERS": "01 / ФИЛЬТРЫ", "03 / ARCHITECTURE": "03 / АРХИТЕКТУРА", "02 / TIMELINE": "02 / ХРОНОЛОГИЯ", "Current city and district boundaries": "Современные границы города и районов", "Buildings and shoreline timeline": "Хронология застройки и берега", "Year for buildings and shoreline": "Год для застройки и береговой линии", "Play atlas timeline": "Воспроизвести хронологию", "Pause atlas timeline": "Приостановить хронологию", "Buildings by": "Застройка к", "Old Volga channel": "Старое русло Волги", "Reservoir filling": "Заполнение водохранилища", "Current shoreline": "Современный берег", "Documented at this location by the selected year": "Здание на этом месте к выбранному году", "Only surviving buildings are shown. City and district boundaries are present-day.": "Показаны только сохранившиеся здания. Границы города и районов современные.", "The pre-flood Volga is reconstructed. Filling in 1955–1957 is schematic and ends at today’s shoreline.": "Старое русло реконструировано. Заполнение в 1955–1957 гг. показано схематично; в конце — современный берег.", "Historical map used for the Volga reconstruction:": "Историческая карта для реконструкции Волги:", "Licence source note": "Скан из коллекции Perry–Castañeda Library, Университет Техаса. Лист выпущен федеральной службой США; в выходных данных указаны более ранние советские материалы. Архивный скан в атлас не включён.", "Map attribution reconstruction": "Исторические контуры: Анастасия Гартвиг. Переход к современной береговой линии показан схематично.", "Map collection rights guidance": "Условия использования карт коллекции", "Other Atlas sources and licences": "Другие данные и лицензии атласа", "Close": "Закрыть"});
Object.assign(TRANSLATIONS,{"Basemap details outside the city": "Детали подложки за городом", "About this map": "О данных атласа", "The old Volga shoreline is approximate. The 1955–1957 animation is schematic and ends at today’s shore.": "Старое русло Волги восстановлено приблизительно. Затопление в 1955–1957 гг. показано схематично и заканчивается современной береговой линией.", "The timeline shows mapped buildings that still stand. Some dates are missing or approximate; lost buildings are not reconstructed.": "На таймлайне только сохранившиеся здания, нанесённые на карту. Часть дат неизвестна или приблизительна; утраченные здания не восстановлены.", "Open atlas": "Открыть атлас"});
Object.assign(TRANSLATIONS,{
  'Schematic flooding':'Схема затопления',
  'Reservoir filling chronology':'Хронология заполнения водохранилища',
  "Shoreline.": "Береговая линия.",
  "The old Volga channel is an approximate reconstruction. The reservoir filled from November 1955 to spring 1957. The animation shows this process schematically and ends at the present-day shoreline. Historical island names are matched approximately to the sketches by S. Dolgov and “Surroundings of Stavropol”.": "Старое русло Волги восстановлено приблизительно. Водохранилище заполнялось с ноября 1955 года до весны 1957 года. Анимация показывает этот процесс схематично и заканчивается современной береговой линией. Исторические названия островов приблизительно привязаны по схемам С. Долгова и «Окрестности Ставрополя».",
  "Buildings.": "Застройка.",
  "Some atlas data are still being verified.": "Часть данных атласа ещё уточняется.",
  "The timeline shows only surviving buildings included in the atlas. Some dates are unknown or approximate. Buildings that no longer exist are not shown.": "На таймлайне показаны только сохранившиеся здания, нанесённые на карту. Часть дат неизвестна или приблизительна. Утраченные здания не показаны.",
  "Present-day basemap.": "Современная подложка.",
  "The road network, green areas and administrative boundaries use present-day data for all years.": "Дорожная сеть, зелёные зоны и административные границы показаны по современным данным для всех лет.",
  'The old Volga shoreline is approximate. Filling lasted from November 1955 to spring 1957. The animation is schematic, not an annual shoreline survey; the final outline is today’s shore.':'Старое русло восстановлено приблизительно. Водохранилище заполнялось с ноября 1955-го до весны 1957-го. Анимация схематична, а последний контур показывает современный берег.'
});
let language = 'en';
try { if (localStorage.getItem('atlas-language') === 'ru') language = 'ru'; } catch {}
const tr = text => language === 'ru' ? (TRANSLATIONS[text] || text) : text;
const missing = value => !clean(value) || /^(unknown|not recorded|неизвестно|нет данных)$/i.test(clean(value));
const cardValue = (...values) => values.find(v => !missing(v)) ?? '';
let englishNames = {};
const editorialKey = value => String(value ?? '').trim().replace(/\s+/gu, ' ');
function editorialEnglish(group, value) {
  const entries = englishNames[group];
  const key = editorialKey(value);
  return entries && Object.hasOwn(entries, key) ? entries[key] : value;
}
// Local address corrections use stable OSM identities. The original source tags remain intact.
let addressOverrides = {};
function addressOverride(p) {
  const key = `${clean(p.OSM_TYPE)}_${clean(p.OSM_ID)}`;
  return Object.hasOwn(addressOverrides, key) ? addressOverrides[key] : null;
}
async function loadAddressOverrides() {
  try {
    const response = await fetch(new URL('data/building-address-overrides.json?v=2026-12-28', document.baseURI));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid address overrides');
    addressOverrides = data;
  } catch (error) { console.warn('Atlas address overrides unavailable; using source addresses.', error); }
}
function buildingAddress(p, lang = language) {
  const override = addressOverride(p);
  const number = lang === 'ru'
    ? cardValue(override?.display_house_number_ru, p.A_HSNMBR)
    : cardValue(override?.display_house_number_en, editorialEnglish('houseNumbers', p.A_HSNMBR));
  const street = lang === 'ru'
    ? cardValue(p.A_STRT, p.A_PLACE)
    : (!missing(p.A_STRT) ? editorialEnglish('streets', p.A_STRT) : editorialEnglish('places', p.A_PLACE));
  return [street, number].filter(v => !missing(v)).map(clean).join(', ');
}
let selectedProps = null;
function updatePlaybackLabel() {
  const playing = historyTimer !== null;
  $('timeline-play').textContent = tr(playing ? 'Ⅱ Pause' : '▶ Play');
  $('timeline-play').setAttribute('aria-label', tr(playing ? 'Pause atlas timeline' : 'Play atlas timeline'));
}
function setLanguage(next) {
  language = next;
  try { localStorage.setItem('atlas-language', next); } catch {}
  document.documentElement.lang = next;
  document.title = next === 'ru' ? 'Интерактивная карта — Тольятти / Атлас' : 'Interactive map — Tolyatti Atlas';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = el.dataset.i18n === 'Housing registry attribution' && next === 'en' ? 'Ministry of Construction / Housing and Utilities Information System; processed by Tochno' : el.dataset.i18n === 'Reset view' && next === 'en' ? '↺  Reset view' : el.dataset.i18n === 'Adapted by Tolyatti Atlas' && next === 'en' ? 'adapted by Tolyatti Atlas' : el.dataset.i18n === 'Museum heritage source' && next === 'en' ? 'Relocation history: Tolyatti City Administration' : tr(el.dataset.i18n); });
  document.querySelectorAll('[aria-label]').forEach(el => {
    if (!el.dataset.originalAria) el.dataset.originalAria = el.getAttribute('aria-label');
    el.setAttribute('aria-label', tr(el.dataset.originalAria));
  });
  $('report-error').title = tr('Report an error');
  $('data-credits-link').href = next === 'ru' ? 'https://github.com/nastiab1/tolyatti-atlas/blob/main/README.ru.md#данные-и-источники' : 'https://github.com/nastiab1/tolyatti-atlas#data--sources';
  $('credits-more').href = $('data-credits-link').href;
  $('lang-en').setAttribute('aria-pressed', String(next === 'en'));
  $('lang-ru').setAttribute('aria-pressed', String(next === 'ru'));
  $('intro-en').setAttribute('aria-pressed', String(next === 'en'));
  $('intro-ru').setAttribute('aria-pressed', String(next === 'ru'));
  if (!ready) { $('loading').textContent = tr('Loading atlas…'); $('map-status').textContent = tr('INITIALISING / 2D'); }
  $('timeline-mode-label').textContent = historyActive ? timelineStatus(Math.floor(timelineNow)) : tr('Present-day map');
  updatePlaybackLabel();
  if (ready) {
    updateLabelLanguage();
    for (const [selector, label] of [['.maplibregl-ctrl-zoom-in','Zoom in'],['.maplibregl-ctrl-zoom-out','Zoom out'],['.maplibregl-ctrl-compass','Reset bearing to north']]) {
      const button = document.querySelector(selector); if (button) { button.title = tr(label); button.setAttribute('aria-label', tr(label)); }
    }
    if (selectedProps) {
      if (hasProfile(selectedProps) || isTrue(selectedProps.featured)) renderProfile(selectedProps);
      else if (popup.isOpen()) { popup.setDOMContent(buildingContent(selectedProps)); const close = document.querySelector('.maplibregl-popup-close-button'); if (close) close.setAttribute('aria-label', tr('Close popup')); }
    }
    map.resize();
    updateStatus();
  }
}

// Historical view uses relocation year for moved buildings; otherwise accepted construction year.
const TIMELINE_MIN = 1949;
const TIMELINE_MAX = Math.max(2026, new Date().getFullYear());
const RELOCATED_YEAR = ['to-number', ['coalesce', ['get', 'year_relocated'], 0], 0];
const HISTORY_YEAR = ['case', ['>', RELOCATED_YEAR, 0], RELOCATED_YEAR, ['to-number', ['coalesce', ['get', 'year_built'], 0], 0]];
const HISTORY_KNOWN = ['>', HISTORY_YEAR, 0];
// All line paint expressions keep the same evaluation class in both modes.
const outlinePaint = historical => ({
  'line-color':['case',HISTORY_KNOWN,'#827566',historical?'#786B5E':'#827566'],
  'line-opacity':['case',HISTORY_KNOWN,historical ? .45:.65,historical ? .88:.65],
  'line-width':['interpolate',['linear'],['zoom'],14,historical ? .65:.35,17,historical?1:.7,20,historical?1.25:1.1]
});
const HISTORY_COLOR = ['case',
  ['boolean', ['feature-state', 'selected'], false], '#2C2621',
  ['boolean', ['feature-state', 'hover'], false], '#E27D40',
  HISTORY_KNOWN, '#BC4B36', '#CFC8BA'
];
let historyActive = false, historyTimer = null, historyFrame = null;
const historyOriginal = new Map();
// Keep tile paint binders zoom-composite in every display mode.
const buildingBaseColors = new Map();
const compositeColor = (low, high=low) => ['step',['zoom'],low,LANDMARK_DETAIL_ZOOM,high];
function historyFilter(year, showUnknown) {
  const built = ['all', HISTORY_KNOWN, ['<=', HISTORY_YEAR, year]];
  return showUnknown ? ['any', built, ['!', HISTORY_KNOWN]] : built;
}
function historyCombinedFilter(original, filter) {
  return original ? ['all', original, filter] : filter;
}
const VOLGA_LAYER = 'volga-history-sdf';
const volgaGrid = {"width":2688,"height":1461,"coords":[[48.717,53.655],[49.861,53.655],[49.861,53.285],[48.717,53.285]]};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let mapsReady = false, mapAssetsPending;
let activePixels, maskFields, municipal, lastCoast = 12, volgaVisible = false;
let volgaWaterLabelFilter = null, timelineNow = 1949, motionRAF = null, motion = null;
let lastBuildingState = null, lastPaintAt=-Infinity;
const clampN = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
function gunzip(bytes) {
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function loadVolgaBlocks() {
  const response=await fetch(new URL('data/history/volga-v1.bin',document.baseURI));
  if(!response.ok)throw new Error('Volga history: HTTP '+response.status);
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength<16)throw new Error('Truncated Volga history');
  const h=new DataView(bytes);
  if(h.getUint32(0)!==0x54564731)throw new Error('Unknown Volga history format');
  const sizes=[4,8,12].map(offset=>h.getUint32(offset,true));
  if(sizes.reduce((a,b)=>a+b,16)!==bytes.byteLength)throw new Error('Invalid Volga block sizes');
  let offset=16;
  return Promise.all(sizes.map(size=>{
    const block=new Uint8Array(bytes,offset,size);offset+=size;
    return gunzip(block);
  }));
}
async function loadOverview() {
  const response=await fetch(new URL('data/atlas-web/overview-v1.json.gz?v=historical-islands-2027-01-02',document.baseURI));
  if(!response.ok)throw new Error('Atlas overview: HTTP '+response.status);
  return JSON.parse(new TextDecoder().decode(await gunzip(await response.arrayBuffer())));
}
const OLD_SOURCE='volga-historical-geometry';
const OLD_LAYERS=['volga-old-land','volga-old-water','volga-old-streams'];
const FLOOD_START=1955+10/12; // November 1955; the source confirms the month.
const FLOOD_END=1957+5/12;    // UI uses the end of spring, not a claimed day of measurement.
let coastMode='modern', oldPending, oldReady=false, gpuReady=false;
function installOldWater(geometry) {
  map.addSource(OLD_SOURCE,{type:'geojson',data:geometry,tolerance:0,maxzoom:18});
  const base={source:OLD_SOURCE,layout:{visibility:'none'}};
  const paint={'fill-antialias':true};
  map.addLayer({...base,id:OLD_LAYERS[0],type:'fill',filter:['match',['get','kind'],['land','city-land'],true,false],
    paint:{...paint,'fill-color':['match',['get','kind'],'city-land','#F5F1E1','#E6E6E6']}},'roads-minor-casing');
  map.addLayer({...base,id:OLD_LAYERS[1],type:'fill',filter:['==',['get','kind'],'water'],
    paint:{...paint,'fill-color':'#5E89B1'}},'roads-minor-casing');
  map.addLayer({...base,layout:{...base.layout,'line-cap':'round','line-join':'round'},id:OLD_LAYERS[2],type:'line',
    filter:['==',['get','kind'],'stream'],paint:{'line-color':'#5E89B1','line-width':['interpolate',['linear'],['zoom'],10.8,.7,13,1.3,17,2.1,20,3.8]}},'roads-minor-casing');
}
async function loadOldWater() {
  const response=await fetch(new URL('data/history/volga-old-v2.geojson.gz',document.baseURI));
  if(!response.ok)throw new Error('Old Volga: HTTP '+response.status);
  return JSON.parse(new TextDecoder().decode(await gunzip(await response.arrayBuffer())));
}
function installVolga() {
  // The texture stores distances, not preblurred colors. Coverage is calculated in screen pixels.
  const vs=`#version 300 es
    precision highp float;
    layout(location=0) in vec2 a_pos;
    layout(location=1) in vec2 a_uv;
    uniform mat4 u_matrix;
    out vec2 uv;
    void main(){uv=a_uv;gl_Position=u_matrix*vec4(a_pos,0.0,1.0);}`;
  const fs=`#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D u_fields;
    uniform sampler2D u_city;
    uniform float u_phase;
    out vec4 color;
    float cover(float distanceValue){
      float narrow=clamp(0.5*fwidth(distanceValue),0.0007,0.045);
      return smoothstep(-narrow,narrow,distanceValue);
    }
    void main(){
      vec4 v=texture(u_fields,uv);
      vec2 value=mix(v.rg,v.ba,u_phase);
      float land=cover(value.x-124.5/255.0);
      float water=cover(value.y-128.0/255.0);
      float inland=step(0.5,texture(u_city,uv).r);
      vec3 soil=mix(vec3(230.0),vec3(245.0,241.0,225.0),inland)/255.0;
      vec3 river=vec3(94.0,137.0,177.0)/255.0;
      float ground=land*(1.0-water);
      color=vec4(river*water+soil*ground,water+ground);
    }`;
  map.addLayer({
    id:VOLGA_LAYER,type:'custom',renderingMode:'2d',
    onAdd(_map,gl){
      const compile=(type,source)=>{
        const sh=gl.createShader(type);
        gl.shaderSource(sh,source);gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs);
      this.program=gl.createProgram();gl.attachShader(this.program,v);gl.attachShader(this.program,f);
      gl.linkProgram(this.program);gl.deleteShader(v);gl.deleteShader(f);
      if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(this.program));
      const [NW,NE,SE,SW]=volgaGrid.coords.map(x=>maplibregl.MercatorCoordinate.fromLngLat(x));
      // Include pixel-centre offsets: distance arrays store samples at i/(width-1), not pixel corners.
      const hx=.5/volgaGrid.width,hy=.5/volgaGrid.height;
      this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
      this.vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([
        NW.x,NW.y,hx,hy,SW.x,SW.y,hx,1-hy,NE.x,NE.y,1-hx,hy,SE.x,SE.y,1-hx,1-hy
      ]),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,16,0);
      gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,16,8);
      gl.bindVertexArray(null);
      this.uMatrix=gl.getUniformLocation(this.program,'u_matrix');
      this.uPhase=gl.getUniformLocation(this.program,'u_phase');
      this.uFields=gl.getUniformLocation(this.program,'u_fields');
      this.uCity=gl.getUniformLocation(this.program,'u_city');
      this.fields=gl.createTexture();this.city=gl.createTexture();
      this.index=-1;
    },
    render(gl,input){
      if(coastMode!=='transition'||!mapsReady)return;
      const {width,height}=volgaGrid, k=Math.floor(lastCoast);
      gl.useProgram(this.program);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.city);
      const configure=(filter)=>{
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
      };
      if(this.index<0){
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        const area=new Uint8Array(width*height);
        for(let i=0;i<activePixels.length;i++)area[activePixels[i]]=municipal[i]?255:0;
        configure(gl.NEAREST);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,width,height,0,gl.RED,gl.UNSIGNED_BYTE,area);
      }
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.fields);
      if(k!==this.index){
        const pixels=new Uint8Array(width*height*4),n=activePixels.length;
        const a=k*2*n,b=Math.min(12,k+1)*2*n;
        for(let i=0;i<n;i++){
          const j=activePixels[i]*4;
          pixels[j]=maskFields[a+i];pixels[j+1]=maskFields[a+n+i];
          pixels[j+2]=maskFields[b+i];pixels[j+3]=maskFields[b+n+i];
        }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        if(this.index<0){
          configure(gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        } else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        this.index=k;
      }
      gl.uniform1i(this.uFields,0);gl.uniform1i(this.uCity,1);
      gl.uniform1f(this.uPhase,lastCoast-k);
      gl.uniformMatrix4fv(this.uMatrix,false,input.defaultProjectionData.mainMatrix);
      gl.bindVertexArray(this.vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);
    },
    onRemove(_map,gl){
      gl.deleteTexture(this.fields);gl.deleteTexture(this.city);
      gl.deleteVertexArray(this.vao);gl.deleteBuffer(this.vbo);gl.deleteProgram(this.program);
    }
  },'roads-minor-casing');
  gpuReady=true;
}
function setWaterLabelMode(visible) {
  if(!map.getLayer('context-labels-water'))return;
  const filter = ['!=',['get','name_ru'],'Куйбышевское водохранилище'];
  map.setFilter('context-labels-water',visible?(volgaWaterLabelFilter?['all',volgaWaterLabelFilter,filter]:filter):volgaWaterLabelFilter);
}
// Historical names refer to the reconstructed old landscape. Fade them only with
// the schematic filling; individual disappearance dates are not known.
const HISTORICAL_NAME_LAYERS=['historical-island-labels'];
let historicalNameOpacity=0;
function updateHistoricalNames(coast) {
  const opacity=coast==='modern'?0:coast==='old'?1:Math.round((1-lastCoast/12)*20)/20;
  if(opacity===historicalNameOpacity)return;
  const wasVisible=historicalNameOpacity>0;historicalNameOpacity=opacity;
  for(const id of HISTORICAL_NAME_LAYERS)if(map.getLayer(id)) {
    if(wasVisible!==(opacity>0))setVisibility(id,opacity>0);
    map.setPaintProperty(id,'text-opacity',opacity);
  }
}
function showCoast(mode) {
  updateHistoricalNames(mode);
  if(mode===coastMode){if(mode==='transition')map.triggerRepaint();return;}
  coastMode=mode;
  for(const id of OLD_LAYERS)setVisibility(id,mode==='old');
  const visible=mode!=='modern';
  if(volgaVisible!==visible)setWaterLabelMode(visible);
  volgaVisible=visible;
  map.triggerRepaint();
}
function volgaFailure(error) {
  console.warn('Volga history:',error);
  if(historyActive)$('timeline-volga-error').hidden=false;
}
function floodProgress(time){
  return clampN(12*(time-FLOOD_START)/(FLOOD_END-FLOOD_START),0,12);
}
function refreshVolga(time=timelineNow) {
  if(!ready||!map)return;
  const p=historyActive?floodProgress(time):12;
  if(p===12){
    lastCoast=12;showCoast('modern');$('timeline-volga-error').hidden=true;return;
  }
  if(p===0){
    if(oldReady){lastCoast=0;showCoast('old');$('timeline-volga-error').hidden=true;return;}
    if(!oldPending)oldPending=loadOldWater().then(data=>{
      installOldWater(data);oldReady=true;refreshVolga();
    }).catch(volgaFailure).finally(()=>{oldPending=null;});
    return;
  }
  if(!mapsReady){
    if(!mapAssetsPending)mapAssetsPending=loadVolgaBlocks().then(([i,f,c])=>{
      const gaps=new Uint16Array(i);
      activePixels=new Uint32Array(gaps.length);
      for(let j=0,pixel=0;j<gaps.length;j++)activePixels[j]=pixel+=gaps[j];
      maskFields=new Uint8Array(f);municipal=new Uint8Array(c);
      const n=activePixels.length, stride=2*n;
      if(maskFields.length!==n*26||municipal.length!==n)throw new Error('Unexpected shoreline data size');
      for(let j=stride;j<maskFields.length;j++)maskFields[j]+=maskFields[j-stride];
      for(let off=0;off<maskFields.length;off+=n)for(let j=off+1;j<off+n;j++)maskFields[j]+=maskFields[j-1];
      if(!gpuReady)installVolga();
      mapsReady=true;refreshVolga();
    }).catch(volgaFailure).finally(()=>{mapAssetsPending=null;});
    return;
  }
  lastCoast=p;
  showCoast('transition');
  $('timeline-volga-error').hidden=true;
}
function timelineStatus(year,t=timelineNow) {
  if(!historyActive)return tr('Present-day map');
  const label=t<FLOOD_START?tr('Old Volga channel'):t<FLOOD_END?tr('Schematic flooding'):tr('Current shoreline');
  return `${tr('Buildings by')} ${year} · ${label}`;
}
function applyHistoryYear(time=Number($('timeline-range').value)) {
  if(!historyActive||!ready)return;
  timelineNow=time;
  const year=Math.floor(time+1e-5), range=$('timeline-range'), unknown=$('timeline-unknown').checked;
  const key=`${year}/${unknown}`;
  if(key!==lastBuildingState){
    lastBuildingState=key;
    const filter=historyFilter(year,unknown);
    closeSelection();
    clearHover();
    for(const [id,original] of historyOriginal) map.setFilter(id,historyCombinedFilter(original.filter,filter));
  }
  $('timeline-year').textContent=String(year);
  $('timeline-mode-label').textContent=timelineStatus(year);
  range.setAttribute('aria-valuetext',timelineStatus(year));
  refreshVolga(time);
}
function cancelMotion(){
  if(motionRAF!==null)cancelAnimationFrame(motionRAF);
  motionRAF=null;motion=null;
}
function stopHistoryPlayback() {
  historyTimer=null;cancelMotion();updatePlaybackLabel();
}
function clockTick(stamp){
  if(!historyActive||!motion){motionRAF=null;return;}
  const a=motion;
  a.start??=stamp;
  const f=clampN((stamp-a.start)/a.ms,0,1);
  const progress=a.play?f:f*f*(3-2*f);
  if(f<1&&stamp-lastPaintAt<30){motionRAF=requestAnimationFrame(clockTick);return;}
  const t=a.from+(a.to-a.from)*progress;
  lastPaintAt=stamp;
  // Both layers take the very same time: the buildings use whole years, the river sub-years.
  if(a.play)$('timeline-range').value=String(t);
  applyHistoryYear(t);
  if(f<1)motionRAF=requestAnimationFrame(clockTick);
  else {motionRAF=null;motion=null;if(a.play){historyTimer=null;updatePlaybackLabel();}}
}
function animateYear(to,play=false){
  const from=timelineNow;
  cancelMotion();
  if(Math.abs(from-to)<.003){applyHistoryYear(to);return;}
  if(reducedMotion.matches&&!play){applyHistoryYear(to);return;}
  const crossesFlood=Math.min(from,to)<FLOOD_END&&Math.max(from,to)>FLOOD_START;
  if(!play&&!crossesFlood){applyHistoryYear(to);return;}
  motion={from,to,play,ms:play?Math.max(1,(to-from)*550):Math.min(650,Math.max(230,225+Math.abs(from-to)*75))};
  motionRAF=requestAnimationFrame(clockTick);
}
function scheduleHistoryYear(direct=false){
  const to=Number($('timeline-range').value);
  if(direct){cancelMotion();applyHistoryYear(to);}
  else animateYear(to);
}
function toggleHistory() {
  if(!ready)return;
  historyActive=!historyActive;
  $('timeline-toggle').setAttribute('aria-expanded',String(historyActive));
  $('timeline-content').hidden=!historyActive;
  applyCameraLimits();
  stopHistoryPlayback();
  closeSelection();clearHover();
  lastBuildingState=null;
  for(const [id,original] of historyOriginal){
    if(!historyActive)map.setFilter(id,original.filter);
  }
  updateLayers();
  if(historyActive)applyHistoryYear();
  else {$('timeline-mode-label').textContent=tr('Present-day map');refreshVolga();}
  requestAnimationFrame(()=>map.resize());
}
function playHistory() {
  if(!historyActive)return;
  if(historyTimer!==null){stopHistoryPlayback();return;}
  const range=$('timeline-range');
  if(timelineNow>=TIMELINE_MAX-.005){range.value=String(TIMELINE_MIN);applyHistoryYear(TIMELINE_MIN);}
  historyTimer=true;
  animateYear(TIMELINE_MAX,true);
  updatePlaybackLabel();
}
function installTimeline() {
  const range=$('timeline-range');
  range.min=String(TIMELINE_MIN);range.max=String(TIMELINE_MAX);
  document.querySelector('.timeline-ticks span:last-child').textContent=String(TIMELINE_MAX);
  for(const id of BUILDING_LAYERS){
    if(!map.getLayer(id)) continue;
    const paint=id==='buildings-2d'?'fill-color':id==='buildings-3d'?'fill-extrusion-color':null;
    historyOriginal.set(id,{filter:map.getFilter(id)??null,paint,color:paint?buildingBaseColors.get(id):null});
  }
  $('timeline-toggle').addEventListener('click',toggleHistory);
  $('timeline-play').addEventListener('click',playHistory);
  let pointerHeld=false;
  range.addEventListener('pointerdown',()=>{pointerHeld=true;});
  for(const e of ['pointerup','pointercancel','lostpointercapture'])range.addEventListener(e,()=>{pointerHeld=false;});
  range.addEventListener('input',()=>{
    if(historyTimer!==null){historyTimer=null;updatePlaybackLabel();}
    scheduleHistoryYear(pointerHeld&&Math.abs(Number(range.value)-timelineNow)<.65);
  });
  range.addEventListener('keydown',e=>{
    const jump={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10};
    if(!(e.key in jump)&&e.key!=='Home'&&e.key!=='End')return;
    e.preventDefault();stopHistoryPlayback();
    range.value=String(e.key==='Home'?TIMELINE_MIN:e.key==='End'?TIMELINE_MAX:clampN(Math.round(Number(range.value))+jump[e.key],TIMELINE_MIN,TIMELINE_MAX));
    scheduleHistoryYear();
  });
  $('timeline-unknown').addEventListener('change',()=>applyHistoryYear(timelineNow));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHistoryPlayback();});
  $('data-credits-link').addEventListener('click',e=>{
    if(!$('map-licenses').showModal)return;
    e.preventDefault();$('map-licenses').showModal();
  });
  $('timeline-toggle').disabled=false;
}

function setVisibility(id, visible) {
  if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
}
function updateLabelLanguage() {
  const keys = language === 'ru' ? ['NAME_RU','NAME','NAME_EN'] : ['NAME_EN','NAME','NAME_RU'];
  const value = k => ['to-string', ['coalesce', ['get', k], '']];
  const roadText = ['case', ['!=', value(keys[0]), ''], value(keys[0]), ['!=', value(keys[1]), ''], value(keys[1]), value(keys[2])];
  for (const id of STREET_LABELS) if (map.getLayer(id)) map.setLayoutProperty(id, 'text-field', roadText);
  for (const id of PLACE_LABELS) if (map.getLayer(id)) map.setLayoutProperty(id, 'text-field', ['get', language === 'ru' ? 'name_ru' : 'name_en']);
}
function updateMobileLabelLayout() {
  const compact = map.getContainer().clientWidth < 600;
  for (const [id, narrow, wide] of [['labels-district', 10, 18], ['context-labels-water', 10, 20], ['labels-city-water', 11, 16], ['labels-landscape', 12, 20], ['labels-neighbourhood', 12, 16]]) {
    if (!map.getLayer(id)) continue;
    const maxWidth = compact ? narrow : wide;
    if (map.getLayoutProperty(id, 'text-max-width') !== maxWidth) map.setLayoutProperty(id, 'text-max-width', maxWidth);
  }
}
// The profile index is the authority for which building footprints are highlighted.
function landmarkFilter() {
  const keys=Object.keys(profiles).filter(key=>{
    const [OSM_TYPE,OSM_ID]=key.split('_');return hasProfile({OSM_TYPE,OSM_ID});
  });
  return ['in',['concat',['to-string',['get','OSM_TYPE']],'_',['to-string',['get','OSM_ID']]],['literal',keys]];
}
// Outlined map pin. The tip is anchored to the actual point.
function registerDiscoveryPin(theme) {
  if(map.hasImage(theme.icon))return;
  const canvas=document.createElement('canvas');canvas.width=36;canvas.height=48;
  const ctx=canvas.getContext('2d');
  ctx.translate(2,2);
  ctx.fillStyle=theme.color;
  ctx.strokeStyle='#2C2621';ctx.lineWidth=2.6;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(16,44);ctx.bezierCurveTo(12,36,1,25,1,15);
  ctx.bezierCurveTo(1,-5,31,-5,31,15);ctx.bezierCurveTo(31,25,20,36,16,44);
  ctx.closePath();ctx.fill();ctx.stroke();
  map.addImage(theme.icon,ctx.getImageData(0,0,36,48),{pixelRatio:2});
}
function discoveryPointLayer(id, source, theme, maxzoom=LANDMARK_DETAIL_ZOOM) {
  registerDiscoveryPin(theme);
  return {id,source,type:'symbol',maxzoom,layout:{visibility:'none',
    'icon-image':theme.icon,'icon-anchor':'bottom',
    'icon-size':['interpolate',['linear'],['zoom'],10.8,.85,13,1,LANDMARK_DETAIL_ZOOM,.9],
    'icon-allow-overlap':true,'icon-ignore-placement':false,'icon-padding':1,
    'icon-pitch-alignment':'viewport','icon-rotation-alignment':'viewport'
  }};
}
async function loadLandmarkPoints() {
  try {
    const response=await fetch(new URL('data/landmark-points.geojson?v=six-more-landmarks-2027-01-02',document.baseURI));
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    const data=await response.json();
    if(data?.type!=='FeatureCollection'||!Array.isArray(data.features))throw new Error('Invalid landmark points');
    landmarkPoints={...data,features:data.features.filter(f=>{
      const entry=profileEntry(f.properties||{});
      return entry&&entry.overviewPin!==false;
    })};
  } catch(error){console.warn('Landmark overview markers unavailable; footprint highlighting still works.',error);}
}
function installDiscovery() {
  const theme=DISCOVERY_THEMES.landmarks;
  map.addSource(LANDMARK_SOURCE,{type:'geojson',data:landmarkPoints});
  map.addLayer(discoveryPointLayer(LANDMARK_MARKERS,LANDMARK_SOURCE,theme));
}
// A building can share its complex's representative pin while retaining its own footprint.
function overviewPinKey(p) {
  const entry=profileEntry(p);
  if(!entry)return null;
  if(entry.overviewPin!==false)return `${clean(p.OSM_TYPE)}_${clean(p.OSM_ID)}`;
  if(!entry.complex)return null;
  const representative=landmarkPoints.features.find(f=>profileEntry(f.properties||{})?.slug===entry.slug);
  const props=representative?.properties;
  return props?`${clean(props.OSM_TYPE)}_${clean(props.OSM_ID)}`:null;
}
// Hidden while the detail card is open. Stable OSM identity works across tile boundaries.
function updateSelectedLandmarkPin() {
  if(!map?.getLayer(LANDMARK_MARKERS))return;
  const key=selectedProps?overviewPinKey(selectedProps):null;
  if(key===hiddenLandmarkKey)return;
  hiddenLandmarkKey=key;
  map.setFilter(LANDMARK_MARKERS,key?['!=',['concat',['to-string',['get','OSM_TYPE']],'_',['to-string',['get','OSM_ID']]],key]:null);
}
// All thematic discovery layers are mutually exclusive with the historical view.
// This also applies to the future mural and mosaic checkboxes when they are added.
function syncFilterControls() {
  for(const group of Object.keys(DISCOVERY_THEMES)){
    const input=document.querySelector(`[data-group="${group}"]`);
    if(historyActive)enabled[group]=false;
    if(input)input.disabled=historyActive;
  }
  // The model, not the browser's restored checkbox state, is authoritative.
  for(const input of document.querySelectorAll('[data-group]')){
    if(Object.hasOwn(enabled,input.dataset.group))input.checked=enabled[input.dataset.group];
  }
}
function updateDiscoveryColors() {
  const active=enabled.landmarks&&!historyActive;
  for(const [id,original] of historyOriginal){
    if(!original.paint)continue;
    const normal=historyActive?HISTORY_COLOR:original.color;
    // Preserve selected and hover states, give landmark colour priority over base/history fill.
    const accent=['case',landmarkFilter(),['case',['boolean',['feature-state','selected'],false],'#2C2621',
      ['boolean',['feature-state','hover'],false],'#E27D40',DISCOVERY_THEMES.landmarks.color],normal];
    // At overview scales only the pins call attention to landmarks; when the
    // pins disappear, the very same zoom threshold activates the footprint colour.
    const low=active&&!landmarkPoints.features.length?accent:normal;
    const high=active?accent:normal;
    // Keep the expression zoom-composite even when landmarks are disabled or history is active.
    // Switching between source-only and zoom-composite expressions while a tile is being drawn
    // can leave MapLibre's existing paint binder with an incompatible expression type.
    const color=compositeColor(low,high);
    if(JSON.stringify(map.getPaintProperty(id,original.paint))!==JSON.stringify(color))
      map.setPaintProperty(id,original.paint,color);
  }
  setVisibility(LANDMARK_MARKERS,active);
}
function syncDiscoveryLegend() {
  const close=map.getZoom()>=LANDMARK_DETAIL_ZOOM;
  $('landmark-legend-pin').toggleAttribute('hidden',close);
  $('landmark-legend-footprint').toggleAttribute('hidden',!close);
}
function updateLayers() {
  syncFilterControls();
  for (const [group, ids] of Object.entries(TOGGLE_LAYERS)) {
    for (const id of ids) setVisibility(id, enabled[group]);
  }
  for (const id of BUILDING_LAYERS) setVisibility(id, (id === 'buildings-3d') === (mode === '3d'));
  updateDiscoveryColors();
  syncDiscoveryLegend();
  if(map.getLayer('buildings-outline')) {
    for(const [prop,value] of Object.entries(outlinePaint(historyActive))) {
      if(JSON.stringify(map.getPaintProperty('buildings-outline',prop))!==JSON.stringify(value))
        map.setPaintProperty('buildings-outline',prop,value);
    }
  }
}
function updateStatus() {
  const center = map.getCenter();
  $('map-status').textContent = `${mode.toUpperCase()} / ${tr('Zoom level')} ${map.getZoom().toFixed(2)} / ${center.lat.toFixed(4)}°N ${center.lng.toFixed(4)}°E`;
}
function rotationAllowed(allowed) {
  if (allowed) {
    map.dragRotate.enable();
    map.touchZoomRotate.enableRotation();
    if (map.touchPitch) map.touchPitch.enable();
    if (map.keyboard && map.keyboard.enableRotation) map.keyboard.enableRotation();
  } else {
    map.dragRotate.disable();
    map.touchZoomRotate.disableRotation();
    if (map.touchPitch) map.touchPitch.disable();
    if (map.keyboard && map.keyboard.disableRotation) map.keyboard.disableRotation();
  }
}
function applyCameraLimits() {
  // The old islands lie south of the present-day overview. Permit panning to
  // them while the timeline is open, but retain the normal view's frame.
  const bounds = historyActive
    ? [[overviewBounds2D[0][0],Math.min(overviewBounds2D[0][1],53.40)],overviewBounds2D[1]]
    : overviewBounds2D;
  map.setMaxBounds(mode === '2d' ? bounds : null);
  map.setMinZoom(MIN_ZOOM);
}
function setMode(next, animate = true) {
  if (!ready) return;
  mode = next;
  refreshVolga();
  // Both render layers share the same building source and feature state.
  // Leave the selected building and its open card intact when only the camera changes.
  clearHover();
  $('mode-2d').setAttribute('aria-pressed', String(mode === '2d'));
  $('mode-3d').setAttribute('aria-pressed', String(mode === '3d'));
  updateLayers();
  rotationAllowed(mode === '3d');
  applyCameraLimits();
  map.easeTo({ pitch: mode === '3d' ? 55 : 0, bearing: mode === '3d' ? -20 : 0, duration: animate ? 650 : 0 });
  updateStatus();
}
function fitArea(value, animate = true) {
  closeSelection();
  clearHover();
  const bounds = DISTRICTS[value]?.bounds || CITY_BOUNDS;
  const small = map.getContainer().clientWidth < 700;
  // Fit the whole district even on narrow screens. Avoid the desktop toolbar.
  const padding = small ? { top: 40, bottom: 40, left: 22, right: 22 } : { top: 45, bottom: 45, left: 255, right: 65 };
  map.fitBounds(bounds, { padding, maxZoom: 14.5, pitch: mode === '3d' ? 55 : 0, bearing: mode === '3d' ? -20 : 0, duration: animate ? 700 : 0 });
}
function setState(id, state) {
  if (id !== null && id !== undefined) map.setFeatureState({ source: 'buildings', sourceLayer: 'buildings', id }, state);
}
function clearHover() {
  if (hoverId !== null) setState(hoverId, { hover: false });
  hoverId = null;
  if (map) map.getCanvas().style.cursor = '';
}
function clearSelectionState() {
  profileRender++;
  if (selectedId !== null) setState(selectedId, { selected: false });
  selectedId = null;
  selectedProps = null;
  updateSelectedLandmarkPin();
  $('building-panel').hidden = true;
  $('building-detail').replaceChildren();
  if (ready) updateStatus();
}
function closeSelection() {
  if (popup) popup.remove();
  clearSelectionState();
}
function buildingAt(point, resolveMarker=false) {
  if (!ready) return null;
  const id = mode === '3d' ? 'buildings-3d' : 'buildings-2d';
  if(enabled.landmarks && !historyActive && map.getLayer(LANDMARK_MARKERS)){
    // Small overview symbols get a larger touch/click target; pick the nearest when they overlap.
    const area=resolveMarker?[[point.x-7,point.y-7],[point.x+7,point.y+7]]:point;
    const markers=map.queryRenderedFeatures(area,{layers:[LANDMARK_MARKERS]});
    const distance=f=>{const p=map.project(f.geometry.coordinates);return Math.hypot(p.x-point.x,p.y-9-point.y);};
    const marker=markers.sort((a,b)=>distance(a)-distance(b))[0];
    if(marker){
      // Match the footprint by its stable key instead of borrowing the marker's ID.
      const p=marker.properties;
      if(!resolveMarker)return {properties:p,id:null};
      const footprint=map.querySourceFeatures('buildings',{sourceLayer:'buildings',filter:['all',
        ['==',['to-string',['get','OSM_TYPE']],String(p.OSM_TYPE)],['==',['to-string',['get','OSM_ID']],String(p.OSM_ID)]]})[0];
      return footprint||{properties:p,id:null};
    }
  }
  return map.queryRenderedFeatures(point, { layers: [id] })[0] || null;
}
function makeNode(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function typeLabel(value) {
  const type = clean(value);
  return tr(BUILDING_TYPES[type] || (type && !missing(type) ? type.replaceAll('_', ' ') : 'Building'));
}
function safeImageURL(value) {
  if (missing(value)) return null;
  try {
    const url = new URL(value, document.baseURI);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
function buildingContent(properties, extended = false, external = false) {
  const p = properties || {};
  const rawTitle = cardValue(p.NAME_RU, p.NAME, p.NAME_EN);
  const mappedTitle = language === 'ru'
    ? cardValue(rawTitle, typeLabel(p.BUILDING))
    : cardValue(p.NAME_EN && !/\p{Script=Cyrillic}/u.test(p.NAME_EN) ? p.NAME_EN : '', editorialEnglish('buildingNames', rawTitle), typeLabel(p.BUILDING));
  const profile = extended ? profileEntry(p) : null;
  const title = cardValue(profile?.title?.[language], mappedTitle);
  const address = cardValue(profile?.address?.[language], buildingAddress(p));
  const override = addressOverride(p);
  const manual = positive(p.levels_manual);
  const levels = manual ?? positive(p.B_LEVELS);
  const rawLevels = clean(p.B_LEVELS);
  const exactHeight = positive(p.height_m);
  const profileYear = positive(profile?.year);
  const year = profileYear ?? positive(p.year_built);
  const container = makeNode('div');
  container.append(makeNode('h2', title, 'building-title'));
  if (extended) {
    const url = safeImageURL(p.photo);
    if (url) {
      const img = makeNode('img', '', 'building-photo');
      img.src = url;
      img.alt = title;
      img.loading = 'lazy';
      img.addEventListener('error', () => img.remove());
      container.append(img);
    }
  }
  const dl = makeNode('dl', '', 'building-data');
  function row(label, value) { if (!missing(value)) dl.append(makeNode('dt', tr(label)), makeNode('dd', String(value))); }
  row('Address', address || 'Not recorded');
  if (profile?.complex) {
    const mappedAddress = buildingAddress(p);
    row('Selected building', [cardValue(profile?.selectedTitle?.[language], mappedTitle), mappedAddress].filter(Boolean).join(' · '));
  }
  if (!missing(p.BUILDING)) row('Type', typeLabel(p.BUILDING));
  row('Floors', levels ?? (!missing(rawLevels) && rawLevels !== '0' ? `${rawLevels} (${tr('unverified')})` : 'Unknown'));
  if (year) row(profile?.complex && profileYear ? 'Complex built' : 'Built', year);
  const series = language === 'ru' ? p.series : editorialEnglish('series', p.series);
  if (clean(series)) row('Series', series);
  if (exactHeight) row('Height', `${exactHeight} ${tr('m')}`);
  if (positive(p.year_relocated)) {
    const date = clean(p.date_relocated);
    const display = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) ? new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'en-GB', {dateStyle:'long', timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')) : p.year_relocated;
    row('Relocated', display);
    row('Relocated from', ['Старый Ставрополь', 'Ставрополь-на-Волге'].includes(p.relocated_from) ? tr('Stavropol-on-the-Volga') : p.relocated_from);
  }
  container.append(dl);
  if (override) {
    const note = language === 'ru'
      ? `Официальный адрес: ${override.official_house_number_ru}. Номер корпуса уточнён жителем.`
      : `Official address: ${override.official_house_number_en}. Building section number supplied by a resident.`;
    container.append(makeNode('p', note, 'building-note'));
  }
  if (!missing(p.relocation_source)) {
    const url = safeImageURL(p.relocation_source);
    if (url) { const note = makeNode('p', '', 'building-note'); const link = makeNode('a', tr('Relocation source')); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; note.append(link); container.append(note); }
  }
  if (year && !profileYear && !missing(p.year_source) && !isTrue(p.year_verified)) container.append(makeNode('p', tr('Construction year from housing registry; not independently verified.'), 'building-note'));
  const description = cardValue(language === 'en' ? p.description_en : p.description, p.description, p.description_en);
  if (extended && !external && !missing(description)) container.append(makeNode('p', description, 'building-description'));
  if (extended && !external && !missing(p.source)) container.append(makeNode('p', `${tr('Source:')} ${p.source}`, 'building-note'));
  if (!exactHeight) container.append(makeNode('p', tr(levels ? '3D height estimated from floor count (3 m per floor).' : '3D height is illustrative; floor count is not recorded.'), 'building-note'));
  return container;
}
// Editorial profiles are indexed by stable OSM type + ID, not transient MapLibre feature IDs.
function profileEntry(p) {
  const key = `${clean(p.OSM_TYPE)}_${clean(p.OSM_ID)}`;
  const entry = Object.hasOwn(profiles, key) ? profiles[key] : null;
  const record = typeof entry === 'string' ? {slug: entry} : entry;
  return record && typeof record.slug === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(record.slug) ? record : null;
}
function profileSlug(p) { return profileEntry(p)?.slug || ''; }
function hasProfile(p) { return !!profileSlug(p); }
async function loadProfileIndex() {
  try {
    const response = await fetch(new URL('buildings/index.json?v=six-more-landmarks-2027-01-02', document.baseURI), {cache:'no-cache'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid profile index');
    profiles = data;
  } catch (error) { console.warn('Atlas profile index unavailable; using existing GIS cards.', error); }
}
function parseProfile(html, baseURL) {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const allowed = new Set(['ARTICLE','SECTION','DIV','P','H2','H3','H4','H5','H6','FIGURE','FIGCAPTION','IMG','A','UL','OL','LI','STRONG','B','EM','I','BR','HR','BLOCKQUOTE','DL','DT','DD','TABLE','THEAD','TBODY','TR','TH','TD','SPAN','SMALL','SUP','SUB']);
  for (const el of [...parsed.body.querySelectorAll('*')]) {
    if (!allowed.has(el.tagName)) { el.remove(); continue; }
    for (const attr of [...el.attributes]) {
      if (!['class','data-profile-cover','data-profile-gallery','src','href','alt','title','width','height','colspan','rowspan','lang'].includes(attr.name)) el.removeAttribute(attr.name);
    }
    for (const attr of ['src','href']) {
      if (!el.hasAttribute(attr)) continue;
      try {
        const url = new URL(el.getAttribute(attr), baseURL);
        if (!['https:','http:'].includes(url.protocol)) throw new Error('Unsafe URL');
        el.setAttribute(attr, url.href);
      } catch { el.removeAttribute(attr); }
    }
    if (el.tagName === 'A') { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
    if (el.tagName === 'IMG') { el.loading = 'lazy'; el.addEventListener('error', () => el.remove()); }
  }
  const cover = parsed.body.querySelector('[data-profile-cover]');
  if (cover) { cover.remove(); cover.classList.add('profile-cover'); if (cover.hasAttribute('data-profile-gallery')) installProfileGallery(cover); }
  const body = makeNode('div', '', 'profile-content');
  body.append(...parsed.body.childNodes);
  return {cover, body};
}
function installProfileGallery(cover) {
  const slides = [...cover.querySelectorAll('.profile-slide')].map(figure => ({
    image: figure.querySelector('img'), caption: figure.querySelector('figcaption')
  })).filter(slide => slide.image && slide.caption);
  if (slides.length < 2) return;
  const stage = makeNode('div', '', 'profile-gallery-stage');
  const dots = makeNode('div', '', 'profile-gallery-dots');
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', language === 'ru' ? 'Фотографии' : 'Photos');
  const caption = makeNode('div', '', 'profile-gallery-caption');
  caption.setAttribute('aria-live', 'polite');
  const buttons = slides.map((slide, i) => {
    const button = makeNode('button', '', 'profile-gallery-dot');
    button.type = 'button';
    button.setAttribute('aria-label', language === 'ru' ? `Фото ${i + 1} из ${slides.length}` : `Photo ${i + 1} of ${slides.length}`);
    button.addEventListener('click', () => showSlide(i));
    dots.append(button);
    return button;
  });
  function showSlide(i) {
    stage.replaceChildren(slides[i].image);
    caption.replaceChildren(...slides[i].caption.cloneNode(true).childNodes);
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)));
  }
  cover.replaceChildren(stage, dots, caption);
  showSlide(0);
}
async function renderProfile(p) {
  const generation = ++profileRender;
  const lang = language;
  const slug = profileSlug(p);
  const target = $('building-detail');
  const initial = buildingContent(p, true, !!slug);
  target.replaceChildren(initial);
  if (!slug) return;
  const loading = makeNode('p', tr('Loading profile…'), 'building-note');
  initial.append(loading);
  try {
    let profile = null;
    for (const candidate of [lang, lang === 'ru' ? 'en' : 'ru']) {
      const url = new URL(`buildings/${slug}/${candidate}.html`, document.baseURI);
      const response = await fetch(url, {cache:'no-cache'});
      if (response.ok) { profile = parseProfile(await response.text(), url); break; }
      if (response.status !== 404) throw new Error(`Profile HTTP ${response.status}`);
    }
    if (!profile) throw new Error('Profile files not found');
    if (generation !== profileRender || p !== selectedProps || lang !== language) return;
    loading.remove();
    if (profile.cover) {
      initial.querySelector('.building-photo')?.remove();
      initial.querySelector('.building-title').after(profile.cover);
    }
    initial.append(profile.body);
  } catch (error) {
    if (generation !== profileRender || p !== selectedProps || lang !== language) return;
    console.warn('Atlas profile:', error);
    const fallback = buildingContent(p, true);
    fallback.append(makeNode('p', tr('Profile unavailable; showing available building data.'), 'building-note'));
    target.replaceChildren(fallback);
  }
}

function selectBuilding(feature, lngLat) {
  closeSelection();
  selectedId = feature.id ?? null;
  setState(selectedId, { selected: true });
  const props = feature.properties;
  selectedProps = props;
  updateSelectedLandmarkPin();
  if (hasProfile(props) || isTrue(props.featured)) {
    renderProfile(props);
    $('building-panel').hidden = false;
  } else {
    popup.setLngLat(lngLat).setDOMContent(buildingContent(props)).addTo(map);
  }
  const close = document.querySelector('.maplibregl-popup-close-button'); if (close) close.setAttribute('aria-label', tr('Close popup'));
  updateStatus();
}
function installUI() {
  popup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, maxWidth: '300px', offset: 10 });
  popup.on('close', clearSelectionState);
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  $('mode-2d').addEventListener('click', () => setMode('2d'));
  $('mode-3d').addEventListener('click', () => setMode('3d'));
  $('close-detail').addEventListener('click', closeSelection);
  document.querySelectorAll('[data-group]').forEach(input => {
    input.checked=enabled[input.dataset.group];

    input.addEventListener('change', () => {
      enabled[input.dataset.group] = input.checked;
      updateLayers();
    });
  });
  map.on('mousemove', event => {
    const feature = buildingAt(event.point);
    const next = feature?.id ?? null;
    if (next !== hoverId) {
      clearHover();
      hoverId = next;
      if (hoverId !== null) setState(hoverId, { hover: true });
    }
    map.getCanvas().style.cursor = feature ? 'pointer' : '';
  });
  map.getCanvas().addEventListener('mouseleave', clearHover);
  map.on('click', event => {
    const feature = buildingAt(event.point,true);
    if (feature) selectBuilding(feature, event.lngLat);
    else closeSelection();
  });
  window.addEventListener('pageshow',()=>{if(ready)requestAnimationFrame(syncFilterControls);});
  map.on('move', updateStatus);
  map.on('zoom',syncDiscoveryLegend);
  map.on('resize', updateStatus);
  map.on('resize', updateMobileLabelLayout);
  updateMobileLabelLayout();
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeSelection(); });
  document.querySelectorAll('button:disabled, select:disabled, [data-group]:disabled').forEach(el => { el.disabled = false; });
  if (window.matchMedia('(max-width: 700px), (orientation: landscape) and (max-width: 1000px) and (max-height: 480px)').matches) document.querySelector('.layers').open = false;
}

async function init() {
  try {
    if (!window.maplibregl) throw new Error('MapLibre could not load. Check your internet connection and CDN access.');
    const styleURL = new URL('atlas-style.json?v=avtovaz-height-2027-01-02', document.baseURI);
    if(!window.pmtiles)throw new Error('The atlas tile reader could not load.');
    const protocol=new pmtiles.Protocol();
    maplibregl.addProtocol('pmtiles',protocol.tile);
    const [response,overview] = await Promise.all([fetch(styleURL),loadOverview(),loadProfileIndex().then(loadLandmarkPoints),loadAddressOverrides()]);
    if (!response.ok) throw new Error(`atlas-style.json: HTTP ${response.status}`);
    const style = await response.json();
    englishNames = overview['data/atlas-en-names.json'] || {};
    // Keep the existing atlas-style.json intact: label rules are maintained separately.
    try {
      const labelURL = new URL('atlas-labels-style.json?v=historical-islands-2027-01-02', document.baseURI);
      const labelResponse = await fetch(labelURL, {cache:'no-cache'});
      if (!labelResponse.ok) throw new Error(`HTTP ${labelResponse.status}`);
      const labels = await labelResponse.json();
      style.glyphs = new URL(labels.glyphs, labelURL).href.replace(/%7B/gi, '{').replace(/%7D/gi, '}');
      Object.assign(style.sources, labels.sources);
      // Context geometry is behind the city's own land and water, and labels remain above.
      const regionalGeometry = labels.layers.filter(layer=>layer.id==='context-water-major');
      const remainingLabels = labels.layers.filter(layer=>layer.id!=='context-water-major');
      for(const river of regionalGeometry)river.paint['fill-antialias']=true;
      const cityWaterIndex = style.layers.findIndex(layer => layer.id === 'city-water-base');
      if (cityWaterIndex >= 0) {
        const cityMask = JSON.parse(JSON.stringify(style.layers[cityWaterIndex]));
        cityMask.id = 'city-context-mask';
        cityMask.paint = {'fill-color': '#E3DED2', 'fill-opacity': 1, 'fill-antialias': false};
        cityMask.layout = {'visibility': 'visible'};
        style.layers.splice(cityWaterIndex, 0, ...regionalGeometry, cityMask);
      } else {
        style.layers.splice(1, 0, ...regionalGeometry);
      }
      style.layers.push(...remainingLabels);
    } catch (error) { console.warn('Atlas label style unavailable; continuing without new labels.', error); }

    // Strengthen only the municipal outer boundary; district boundaries stay unchanged.
    const background = style.layers.find(layer => layer.type === 'background');
    if (background) Object.assign(background.paint, {'background-color':'#E6E6E6'});
    const cityOutline = style.layers.find(layer => layer.id === 'city-outline');
    if (cityOutline) Object.assign(cityOutline.paint, {'line-color':'#705349','line-opacity':1,'line-width':['step',['zoom'],2,13,3,16,4]});
    for (const id of ['water', 'city-water-base']) {
      const layer = style.layers.find(item => item.id === id);
      if (layer) Object.assign(layer.paint, {'fill-color':'#5E89B1','fill-opacity':1});
    }
    for(const source of Object.values(style.sources)) {
      if(source.type==='geojson'&&typeof source.data==='string') {
        const name=source.data.replace(/^\.\//,'');
        if(!Object.hasOwn(overview,name))throw new Error('Missing atlas source '+name);
        source.data=overview[name];
      } else if(source.type==='vector') {
        source.url='pmtiles://'+new URL(source.url,styleURL).href;
      }
    }
    const outline=style.layers.find(layer=>layer.id==='buildings-outline');
    if(outline)Object.assign(outline.paint,outlinePaint(false));
    // Start with the same paint expression class we use for later filter/timeline changes.
    for(const layer of style.layers){
      const prop=layer.id==='buildings-2d'?'fill-color':layer.id==='buildings-3d'?'fill-extrusion-color':null;
      if(!prop)continue;
      const base=layer.paint[prop];
      buildingBaseColors.set(layer.id,base);
      layer.paint[prop]=compositeColor(base);
    }
    overviewBounds2D=overviewFrame($('map'));
    map = new maplibregl.Map({
      container: 'map', style, center: OVERVIEW_CENTER, zoom: MIN_ZOOM,
      pitch: 0, bearing: 0, minZoom: MIN_ZOOM, maxZoom: 20, maxPitch: 65, maxBounds: overviewBounds2D,
      renderWorldCopies: false, attributionControl: false
    });
    map.on('error', event => {
      console.error('Atlas / MapLibre:', event.error || event);
      if (!ready) showError(`Map loading error: ${event.error?.message || 'Check GeoJSON paths and console (F12).'}`);
      else $('map-status').textContent = tr('MAP ERROR / SEE BROWSER CONSOLE');
    });
    map.once('load', () => {
      ready = true;
      installUI();
      if(map.getLayer('context-labels-water'))volgaWaterLabelFilter=map.getFilter('context-labels-water')??null;
      installDiscovery();
      installTimeline();
      rotationAllowed(false);
      updateLayers();
      setLanguage(language);
      updateStatus();
      $('loading').hidden = true;
    });
  } catch (error) {
    showError(error.message);
  }
}
// Add only the visible map context; no device location or personal information.
$('report-error').addEventListener('click', event => {
  const link = event.currentTarget;
  const url = new URL(link.href);
  url.searchParams.delete('entry.1424671209');
  url.searchParams.set('usp', 'pp_url');
  const context = [];
  if (ready && map) {
    const center = map.getCenter();
    context.push(`${language === 'ru' ? 'Центр карты' : 'Map centre'}: ${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}; ${language === 'ru' ? 'масштаб' : 'zoom'}: ${map.getZoom().toFixed(2)}; ${mode.toUpperCase()}`);
    context.push(`${language === 'ru' ? 'Хронология' : 'Timeline'}: ${historyActive ? Math.floor(timelineNow) : (language === 'ru' ? 'современная карта' : 'present day')}`);
  }
  if (selectedProps) {
    const address = buildingAddress(selectedProps);
    if (address) context.push(`${language === 'ru' ? 'Выбранное здание' : 'Selected building'}: ${address}`);
  }
  if (context.length) url.searchParams.set('entry.1424671209', context.join(' / '));
  link.href = url.href;
});
$('lang-en').addEventListener('click', () => setLanguage('en'));
$('lang-ru').addEventListener('click', () => setLanguage('ru'));
setLanguage(language);
const intro=$('atlas-intro'), introKey='tolyatti-atlas-intro-seen-v1';
$('intro-en').addEventListener('click',()=>setLanguage('en'));
$('intro-ru').addEventListener('click',()=>setLanguage('ru'));
intro.addEventListener('close',()=>{
  try {localStorage.setItem(introKey,'1');} catch {}
  $(language==='ru'?'lang-ru':'lang-en').focus({preventScroll:true});
});
let introSeen=false;
try {introSeen=localStorage.getItem(introKey)==='1';} catch {}
if(!introSeen&&typeof intro.showModal==='function') intro.showModal();
init();
