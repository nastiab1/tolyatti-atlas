/* Tolyatti Atlas / v0.3.0. Static GitHub Pages application. */
'use strict';

// Bounds and district centres are taken from the supplied boundaries.geojson.
const CITY_BOUNDS = [[49.147138, 53.446357], [49.776553, 53.597258]];
const CONTEXT_BOUNDS = [[48.456, 53.229], [50.261, 53.853]];
const MIN_ZOOM_2D = 9.8;
const MIN_ZOOM_3D = 8;
const DISTRICTS = {
  '2448019': { name: 'Avtozavodsky', center: [49.284068, 53.536751], bounds: [[49.147138, 53.480888], [49.374442, 53.593269]] },
  '2448021': { name: 'Central', center: [49.446493, 53.524771], bounds: [[49.294763, 53.455973], [49.532830, 53.597258]] },
  '2448020': { name: 'Komsomolsky', center: [49.539095, 53.521313], bounds: [[49.442720, 53.446357], [49.776553, 53.596195]] }
};
const BUILDING_LAYERS = ['buildings-2d', 'buildings-outline', 'buildings-3d'];
const STAVROPOL_SOURCE = 'stavropol-historical';
const STAVROPOL_LABEL = 'historical-stavropol-label';
const TOGGLE_LAYERS = {
  boundaries: ['city-outline', 'district-outline'],
  // The Volga and reservoir, including their labels, are part of the basemap.
  context: ['context-landuse', 'context-green', 'context-water-minor', 'context-roads-major', 'context-railways'],
  stavropol: ['historical-stavropol-water', 'historical-stavropol-shore', 'historical-stavropol-area', 'historical-stavropol-outline', STAVROPOL_LABEL]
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
const PLACE_LABELS = ['labels-district', 'labels-neighbourhood', 'labels-landscape', 'labels-block', 'context-labels-water', 'labels-city-water'];
const enabled = Object.fromEntries(Object.keys(TOGGLE_LAYERS).map(key => [key, key !== 'stavropol']));
const clean = value => value == null ? '' : String(value).trim();
const first = (...values) => values.map(clean).find(Boolean) || '';
const isTrue = value => value === true || value === 1 || /^(true|yes|1)$/i.test(clean(value));
const positive = value => clean(value) !== '' && Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : null;

const TRANSLATIONS = {
  "Interactive map": "Интерактивная карта",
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
  "02 / FILTERS": "02 / ФИЛЬТРЫ",
  "Buildings": "Здания",
  "Roads": "Дороги",
  "Green areas": "Зелёные зоны",
  "Water": "Вода",
  "Land use": "Функциональные зоны",
  "Railways": "Железные дороги",
  "District boundaries": "Границы районов",
  "Regional context": "Окружающая территория",
  "Old Stavropol": "Старый Ставрополь",
  "Approximate pre-reservoir shoreline and built-up area.": "Приблизительные контуры старого берега и застройки до затопления.",
  "(approx.)": "(прибл.)",
  "Atlas timeline": "Хронология атласа",
  "Relocation of Stavropol": "Перенос Ставрополя",
  "Relocation measures": "Меры по переносу",
  "First house moved": "Перенос первого дома",
  "Reservoir filled gradually": "Наполнение водохранилища",
  "03 / ARCHITECTURE": "03 / АРХИТЕКТУРА",
  "Loading atlas…": "Загрузка атласа…",
  "Zoom in and click a building to explore.": "Приблизь карту и нажми на здание.",
  "JavaScript is required to display the atlas.": "Для отображения атласа необходим JavaScript.",
  "04 / TIMELINE": "04 / ХРОНОЛОГИЯ",
  "Present-day map": "Современная карта",
  "▶ Play": "▶ Пуск",
  "Ⅱ Pause": "Ⅱ Пауза",
  "Show unknown dates": "Показать неизвестные даты",
  "Present at this site by selected year": "На этом месте к выбранному году",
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
  "Play construction timeline": "Воспроизвести хронологию",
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
let language = 'en';
try { if (localStorage.getItem('atlas-language') === 'ru') language = 'ru'; } catch {}
const tr = text => language === 'ru' ? (TRANSLATIONS[text] || text) : text;
const missing = value => !clean(value) || /^(unknown|not recorded|неизвестно|нет данных)$/i.test(clean(value));
const cardValue = (...values) => values.find(v => !missing(v)) ?? '';
let selectedProps = null;
function updatePlaybackLabel() {
  const playing = historyTimer !== null;
  $('timeline-play').textContent = tr(playing ? 'Ⅱ Pause' : '▶ Play');
  $('timeline-play').setAttribute('aria-label', tr(playing ? 'Pause construction timeline' : 'Play construction timeline'));
}
function setLanguage(next) {
  language = next;
  try { localStorage.setItem('atlas-language', next); } catch {}
  document.documentElement.lang = next;
  document.title = next === 'ru' ? 'Интерактивная карта — Тольятти / Атлас' : 'Interactive map — Tolyatti Atlas';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = el.dataset.i18n === 'Housing registry attribution' && next === 'en' ? 'Ministry of Construction / GIS ЖКХ; processed by «Если быть точным»' : el.dataset.i18n === 'Reset view' && next === 'en' ? '↺  Reset view' : el.dataset.i18n === 'Adapted by Tolyatti Atlas' && next === 'en' ? 'adapted by Tolyatti Atlas' : el.dataset.i18n === 'Museum heritage source' && next === 'en' ? 'Relocation history: Tolyatti City Administration' : tr(el.dataset.i18n); });
  document.querySelectorAll('[aria-label]').forEach(el => {
    if (!el.dataset.originalAria) el.dataset.originalAria = el.getAttribute('aria-label');
    el.setAttribute('aria-label', tr(el.dataset.originalAria));
  });
  $('data-credits-link').href = next === 'ru' ? 'https://github.com/nastiab1/tolyatti-atlas/blob/main/README.ru.md#данные-и-источники' : 'https://github.com/nastiab1/tolyatti-atlas#data--sources';
  $('lang-en').setAttribute('aria-pressed', String(next === 'en'));
  $('lang-ru').setAttribute('aria-pressed', String(next === 'ru'));
  if (!ready) { $('loading').textContent = tr('Loading atlas…'); $('map-status').textContent = tr('INITIALISING / 2D'); }
  $('timeline-mode-label').textContent = historyActive ? `${tr('Present through')} ${$('timeline-range').value}` : tr('Present-day map');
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
const TIMELINE_MIN = 1950;
const TIMELINE_MAX = Math.max(2026, new Date().getFullYear());
const RELOCATED_YEAR = ['to-number', ['coalesce', ['get', 'year_relocated'], 0], 0];
const HISTORY_YEAR = ['case', ['>', RELOCATED_YEAR, 0], RELOCATED_YEAR, ['to-number', ['coalesce', ['get', 'year_built'], 0], 0]];
const HISTORY_KNOWN = ['>', HISTORY_YEAR, 0];
const HISTORY_COLOR = ['case',
  ['boolean', ['feature-state', 'selected'], false], '#2C2621',
  ['boolean', ['feature-state', 'hover'], false], '#E27D40',
  HISTORY_KNOWN, '#BC4B36', '#CFC8BA'
];
let historyActive = false, historyTimer = null, historyFrame = null;
const historyOriginal = new Map();
function historyFilter(year, showUnknown) {
  const built = ['all', HISTORY_KNOWN, ['<=', HISTORY_YEAR, year]];
  return showUnknown ? ['any', built, ['!', HISTORY_KNOWN]] : built;
}
function historyCombinedFilter(original, filter) {
  return original ? ['all', original, filter] : filter;
}
function applyHistoryYear() {
  if (!historyActive || !ready) return;
  const year = Number($('timeline-range').value);
  $('timeline-year').textContent = String(year);
  $('timeline-mode-label').textContent = `${tr('Present through')} ${year}`;
  const filter = historyFilter(year, $('timeline-unknown').checked);
  closeSelection();
  clearHover();
  for (const [id, original] of historyOriginal) {
    map.setFilter(id, historyCombinedFilter(original.filter, filter));
  }
}
function scheduleHistoryYear() {
  $('timeline-year').textContent = $('timeline-range').value;
  if (historyFrame !== null) cancelAnimationFrame(historyFrame);
  historyFrame = requestAnimationFrame(() => { historyFrame = null; applyHistoryYear(); });
}
function stopHistoryPlayback() {
  if (historyTimer !== null) clearInterval(historyTimer);
  historyTimer = null;
  updatePlaybackLabel();
}
function toggleHistory() {
  if (!ready) return;
  historyActive = !historyActive;
  $('timeline-toggle').setAttribute('aria-expanded', String(historyActive));
  $('timeline-content').hidden = !historyActive;
  stopHistoryPlayback();
  if (historyFrame !== null) { cancelAnimationFrame(historyFrame); historyFrame = null; }
  closeSelection();
  clearHover();
  for (const [id, original] of historyOriginal) {
    if (original.paint) map.setPaintProperty(id, original.paint, historyActive ? HISTORY_COLOR : original.color);
    if (!historyActive) map.setFilter(id, original.filter);
  }
  if (historyActive) applyHistoryYear();
  else $('timeline-mode-label').textContent = tr('Present-day map');
  requestAnimationFrame(() => map.resize());
}
function playHistory() {
  if (!historyActive) return;
  if (historyTimer !== null) { stopHistoryPlayback(); return; }
  const range = $('timeline-range');
  if (Number(range.value) >= TIMELINE_MAX) { range.value = String(TIMELINE_MIN); applyHistoryYear(); }
  
  historyTimer = setInterval(() => {
    range.value = String(Math.min(TIMELINE_MAX, Number(range.value) + 1));
    applyHistoryYear();
    if (Number(range.value) >= TIMELINE_MAX) stopHistoryPlayback();
  }, 550);
  updatePlaybackLabel();
}
function installTimeline() {
  const range = $('timeline-range');
  range.min = String(TIMELINE_MIN);
  range.max = String(TIMELINE_MAX);
  document.querySelector('.timeline-ticks span:last-child').textContent = String(TIMELINE_MAX);
  for (const id of BUILDING_LAYERS) {
    if (!map.getLayer(id)) continue;
    const paint = id === 'buildings-2d' ? 'fill-color' : id === 'buildings-3d' ? 'fill-extrusion-color' : null;
    historyOriginal.set(id, { filter: map.getFilter(id) ?? null, paint, color: paint ? map.getPaintProperty(id, paint) : null });
  }
  $('timeline-toggle').addEventListener('click', toggleHistory);
  $('timeline-play').addEventListener('click', playHistory);
  range.addEventListener('input', () => { stopHistoryPlayback(); scheduleHistoryYear(); });
  document.querySelectorAll('[data-event-year]').forEach(button => {
    button.addEventListener('click', () => {
      stopHistoryPlayback();
      range.value = button.dataset.eventYear;
      scheduleHistoryYear();
    });
  });
  $('timeline-unknown').addEventListener('change', scheduleHistoryYear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopHistoryPlayback(); });
  $('timeline-toggle').disabled = false;
}

function showError(message) {
  $('loading').textContent = message;
  $('loading').classList.add('error');
  $('loading').hidden = false;
  $('map-status').textContent = tr('ERROR / SEE BROWSER CONSOLE');
  console.error(message);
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
  if (map.getLayer(STAVROPOL_LABEL)) {
    map.setLayoutProperty(STAVROPOL_LABEL, 'text-field', ['concat',
      ['to-string', ['coalesce', ['get', language === 'ru' ? 'name_ru' : 'name_en'], '']],
      '\n', tr('(approx.)')]);
  }
}
function updateLayers() {
  for (const [group, ids] of Object.entries(TOGGLE_LAYERS)) {
    for (const id of ids) setVisibility(id, enabled[group]);
  }
  $('stavropol-note').hidden = !enabled.stavropol;
  for (const id of BUILDING_LAYERS) setVisibility(id, (id === 'buildings-3d') === (mode === '3d'));
}
function updateStatus() {
  const center = map.getCenter();
  $('map-status').textContent = `${mode.toUpperCase()} / ${tr('Zoom level')} ${map.getZoom().toFixed(2)} / ${center.lat.toFixed(4)}°N ${center.lng.toFixed(4)}°E`;
  $('map-hint').hidden = map.getZoom() >= 13 || selectedId !== null;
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
  map.setMaxBounds(mode === '2d' ? CONTEXT_BOUNDS : null);
  map.setMinZoom(mode === '2d' ? MIN_ZOOM_2D : MIN_ZOOM_3D);
}
function setMode(next, animate = true) {
  if (!ready) return;
  mode = next;
  closeSelection();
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
  if (id !== null && id !== undefined) map.setFeatureState({ source: 'buildings', id }, state);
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
  $('building-panel').hidden = true;
  $('building-detail').replaceChildren();
  if (ready) updateStatus();
}
function closeSelection() {
  if (popup) popup.remove();
  clearSelectionState();
}
function buildingAt(point) {
  if (!ready) return null;
  const id = mode === '3d' ? 'buildings-3d' : 'buildings-2d';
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
  const title = cardValue(language === 'ru' ? p.NAME_RU : p.NAME_EN, p.NAME, p.NAME_RU, p.NAME_EN, typeLabel(p.BUILDING));
  const address = [p.A_STRT, p.A_HSNMBR].filter(v => !missing(v)).map(clean).join(', ');
  const manual = positive(p.levels_manual);
  const levels = manual ?? positive(p.B_LEVELS);
  const rawLevels = clean(p.B_LEVELS);
  const exactHeight = positive(p.height_m);
  const year = positive(p.year_built);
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
  if (!missing(p.BUILDING)) row('Type', typeLabel(p.BUILDING));
  row('Floors', levels ?? (!missing(rawLevels) && rawLevels !== '0' ? `${rawLevels} (${tr('unverified')})` : 'Unknown'));
  if (year) row('Built', year);
  if (clean(p.series)) row('Series', p.series);
  if (exactHeight) row('Height', `${exactHeight} ${tr('m')}`);
  if (positive(p.year_relocated)) {
    const date = clean(p.date_relocated);
    const display = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) ? new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'en-GB', {dateStyle:'long', timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')) : p.year_relocated;
    row('Relocated', display);
    row('Relocated from', ['Старый Ставрополь', 'Ставрополь-на-Волге'].includes(p.relocated_from) ? tr('Stavropol-on-the-Volga') : p.relocated_from);
  }
  container.append(dl);
  if (!missing(p.relocation_source)) {
    const url = safeImageURL(p.relocation_source);
    if (url) { const note = makeNode('p', '', 'building-note'); const link = makeNode('a', tr('Relocation source')); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; note.append(link); container.append(note); }
  }
  if (year && !missing(p.year_source) && !isTrue(p.year_verified)) container.append(makeNode('p', tr('Construction year from housing registry; not independently verified.'), 'building-note'));
  const description = cardValue(language === 'en' ? p.description_en : p.description, p.description, p.description_en);
  if (extended && !external && !missing(description)) container.append(makeNode('p', description, 'building-description'));
  if (extended && !external && !missing(p.source)) container.append(makeNode('p', `${tr('Source:')} ${p.source}`, 'building-note'));
  if (!exactHeight) container.append(makeNode('p', tr(levels ? '3D height estimated from floor count (3 m per floor).' : '3D height is illustrative; floor count is not recorded.'), 'building-note'));
  return container;
}
// Editorial profiles are indexed by stable OSM type + ID, not transient MapLibre feature IDs.
function profileSlug(p) {
  const key = `${clean(p.OSM_TYPE)}_${clean(p.OSM_ID)}`;
  const slug = Object.hasOwn(profiles, key) ? profiles[key] : '';
  return typeof slug === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(slug) ? slug : '';
}
function hasProfile(p) { return !!profileSlug(p); }
async function loadProfileIndex() {
  try {
    const response = await fetch(new URL('buildings/index.json', document.baseURI), {cache:'no-cache'});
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
      if (!['class','data-profile-cover','src','href','alt','title','width','height','colspan','rowspan','lang'].includes(attr.name)) el.removeAttribute(attr.name);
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
  if (cover) { cover.remove(); cover.classList.add('profile-cover'); }
  const body = makeNode('div', '', 'profile-content');
  body.append(...parsed.body.childNodes);
  return {cover, body};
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
  $('district').addEventListener('change', event => fitArea(event.target.value));
  $('reset-view').addEventListener('click', () => { $('district').value = 'all'; fitArea('all'); });
  $('close-detail').addEventListener('click', closeSelection);
  document.querySelectorAll('[data-group]').forEach(input => {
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
    const feature = buildingAt(event.point);
    if (feature) selectBuilding(feature, event.lngLat);
    else closeSelection();
  });
  map.on('move', updateStatus);
  map.on('resize', updateStatus);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeSelection(); });
  document.querySelectorAll('button:disabled, select:disabled, [data-group]:disabled').forEach(el => { el.disabled = false; });
  if (window.matchMedia('(max-width: 700px)').matches) document.querySelector('.layers').open = false;
}

function addStavropolStyle(style) {
  // A separate reference overlay: never substitute these shapes for modern water.
  style.sources[STAVROPOL_SOURCE] = {
    type: 'geojson', data: './data/stavropol-historical.geojson'
  };
  const makeLayer = (id, type, kind, paint, layout = {}) => ({
    id, type, source: STAVROPOL_SOURCE,
    filter: ['==', ['get', 'kind'], kind], paint,
    layout: { ...layout, visibility: 'none' }
  });
  const historicalGeometry = [
    makeLayer('historical-stavropol-water', 'fill', 'river',
      { 'fill-color': '#154D64', 'fill-opacity': 0.30 }),
    makeLayer('historical-stavropol-shore', 'line', 'shore',
      { 'line-color': '#143B52', 'line-width': 2, 'line-opacity': 0.92, 'line-dasharray': [2, 1.7] }),
    makeLayer('historical-stavropol-area', 'fill', 'settlement',
      { 'fill-color': '#F0BA63', 'fill-opacity': 0.78 }),
    makeLayer('historical-stavropol-outline', 'line', 'settlement',
      { 'line-color': '#573821', 'line-width': 1.5, 'line-dasharray': [2, 1.5] })
  ];
  const firstSymbol = style.layers.findIndex(layer => layer.type === 'symbol');
  style.layers.splice(firstSymbol < 0 ? style.layers.length : firstSymbol, 0, ...historicalGeometry);
  if (style.glyphs) {
    style.layers.push(makeLayer(STAVROPOL_LABEL, 'symbol', 'label',
      { 'text-color': '#40291C', 'text-halo-color': '#FCF9EF', 'text-halo-width': 1.6 },
      { 'text-field': ['get', 'name_en'], 'text-font': ['Noto Sans Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 9, 12, 14, 16],
        'text-max-width': 16, 'text-anchor': 'bottom', 'text-offset': [0, -0.5],
        'text-allow-overlap': true, 'text-ignore-placement': true }));
  }
}

async function init() {
  try {
    if (!window.maplibregl) throw new Error('MapLibre could not load. Check your internet connection and CDN access.');
    const styleURL = new URL('atlas-style.json', document.baseURI);
    const response = await fetch(styleURL);
    if (!response.ok) throw new Error(`atlas-style.json: HTTP ${response.status}`);
    const style = await response.json();
    await loadProfileIndex();
    // Keep the existing atlas-style.json intact: label rules are maintained separately.
    try {
      const labelURL = new URL('atlas-labels-style.json', document.baseURI);
      const labelResponse = await fetch(labelURL, {cache:'no-cache'});
      if (!labelResponse.ok) throw new Error(`HTTP ${labelResponse.status}`);
      const labels = await labelResponse.json();
      style.glyphs = new URL(labels.glyphs, labelURL).href.replace(/%7B/gi, '{').replace(/%7D/gi, '}');
      Object.assign(style.sources, labels.sources);
      // Context geometry is behind the city's own land and water, and labels remain above.
      const regionalGeometry = labels.layers.filter(layer => layer.id.startsWith('context-') && layer.type !== 'symbol');
      const remainingLabels = labels.layers.filter(layer => !regionalGeometry.includes(layer));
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
    addStavropolStyle(style);
    // Resolve paths relative to the style file, including the GitHub project subdirectory.
    for (const source of Object.values(style.sources)) {
      if (source.type === 'geojson' && typeof source.data === 'string') { const dataURL = new URL(source.data, styleURL); if (dataURL.pathname.endsWith('/buildings.geojson')) dataURL.searchParams.set('v', '0.3.0'); if (dataURL.pathname.endsWith('/labels.geojson')) dataURL.searchParams.set('v','0.3.7-kopylovo'); if (dataURL.pathname.endsWith('/data/context/water.geojson')) dataURL.searchParams.set('v','0.3.7-kopylovo'); source.data = dataURL.href; }
    }
    map = new maplibregl.Map({
      container: 'map', style, center: [49.43, 53.52], zoom: 10.1,
      pitch: 0, bearing: 0, minZoom: MIN_ZOOM_2D, maxZoom: 20, maxPitch: 65, maxBounds: CONTEXT_BOUNDS,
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
      installTimeline();
      rotationAllowed(false);
      fitArea('all', false);
      updateLayers();
      setLanguage(language);
      updateStatus();
      $('loading').hidden = true;
    });
  } catch (error) {
    showError(error.message);
  }
}
$('lang-en').addEventListener('click', () => setLanguage('en'));
$('lang-ru').addEventListener('click', () => setLanguage('ru'));
setLanguage(language);
init();
