/* Tolyatti Atlas / v0.2. Static GitHub Pages application. */
'use strict';

// Bounds and district centres are taken from the supplied boundaries.geojson.
const CITY_BOUNDS = [[49.147138, 53.446357], [49.776553, 53.597258]];
const DISTRICTS = {
  '2448019': { name: 'Avtozavodsky', center: [49.284068, 53.536751], bounds: [[49.147138, 53.480888], [49.374442, 53.593269]] },
  '2448021': { name: 'Central', center: [49.446493, 53.524771], bounds: [[49.294763, 53.455973], [49.532830, 53.597258]] },
  '2448020': { name: 'Komsomolsky', center: [49.539095, 53.521313], bounds: [[49.442720, 53.446357], [49.776553, 53.596195]] }
};
const GROUPS = {
  buildings: ['buildings-2d', 'buildings-outline', 'buildings-3d'],
  roads: ['roads-minor-casing', 'roads-minor', 'roads-major-casing', 'roads-major', 'roads-paths'],
  green: ['vegetation'], water: ['water', 'city-water-base'], landuse: ['landuse'],
  railways: ['railways'], boundaries: ['city-outline', 'district-outline']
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
const $ = id => document.getElementById(id);
let map, popup, hoverId = null, selectedId = null, mode = '2d', ready = false;
const markers = [];
const enabled = Object.fromEntries(Object.keys(GROUPS).map(key => [key, true]));
const clean = value => value == null ? '' : String(value).trim();
const first = (...values) => values.map(clean).find(Boolean) || '';
const isTrue = value => value === true || value === 1 || /^(true|yes|1)$/i.test(clean(value));
const positive = value => clean(value) !== '' && Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : null;

// Historical view uses accepted construction years only, never raw or commissioning dates.
const TIMELINE_MIN = 1950;
const TIMELINE_MAX = Math.max(2026, new Date().getFullYear());
const HISTORY_YEAR = ['to-number', ['coalesce', ['get', 'year_built'], 0], 0];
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
  $('timeline-mode-label').textContent = `Construction through ${year}`;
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
  $('timeline-play').textContent = '▶ Play';
  $('timeline-play').setAttribute('aria-label', 'Play construction timeline');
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
  else $('timeline-mode-label').textContent = 'Present-day map';
  requestAnimationFrame(() => map.resize());
}
function playHistory() {
  if (!historyActive) return;
  if (historyTimer !== null) { stopHistoryPlayback(); return; }
  const range = $('timeline-range');
  if (Number(range.value) >= TIMELINE_MAX) { range.value = String(TIMELINE_MIN); applyHistoryYear(); }
  $('timeline-play').textContent = 'Ⅱ Pause';
  $('timeline-play').setAttribute('aria-label', 'Pause construction timeline');
  historyTimer = setInterval(() => {
    range.value = String(Math.min(TIMELINE_MAX, Number(range.value) + 1));
    applyHistoryYear();
    if (Number(range.value) >= TIMELINE_MAX) stopHistoryPlayback();
  }, 550);
}
function installTimeline() {
  const range = $('timeline-range');
  range.min = String(TIMELINE_MIN);
  range.max = String(TIMELINE_MAX);
  document.querySelector('.timeline-ticks span:last-child').textContent = String(TIMELINE_MAX);
  for (const id of GROUPS.buildings) {
    if (!map.getLayer(id)) continue;
    const paint = id === 'buildings-2d' ? 'fill-color' : id === 'buildings-3d' ? 'fill-extrusion-color' : null;
    historyOriginal.set(id, { filter: map.getFilter(id) ?? null, paint, color: paint ? map.getPaintProperty(id, paint) : null });
  }
  $('timeline-toggle').addEventListener('click', toggleHistory);
  $('timeline-play').addEventListener('click', playHistory);
  range.addEventListener('input', () => { stopHistoryPlayback(); scheduleHistoryYear(); });
  $('timeline-unknown').addEventListener('change', scheduleHistoryYear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopHistoryPlayback(); });
  $('timeline-toggle').disabled = false;
}

function showError(message) {
  $('loading').textContent = message;
  $('loading').classList.add('error');
  $('loading').hidden = false;
  $('map-status').textContent = 'ERROR / SEE BROWSER CONSOLE';
  console.error(message);
}
function setVisibility(id, visible) {
  if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
}
function updateMarkers() {
  const visible = enabled.boundaries && map.getZoom() < 13.2;
  for (const marker of markers) marker.getElement().style.display = visible ? '' : 'none';
}
function updateLayers() {
  for (const [group, ids] of Object.entries(GROUPS)) {
    for (const id of ids) {
      let visible = enabled[group];
      if (group === 'buildings') visible = visible && (mode === '3d' ? id === 'buildings-3d' : id !== 'buildings-3d');
      setVisibility(id, visible);
    }
  }
  updateMarkers();
}
function updateStatus() {
  const center = map.getCenter();
  $('map-status').textContent = `${mode.toUpperCase()} / Z ${map.getZoom().toFixed(2)} / ${center.lat.toFixed(4)}°N ${center.lng.toFixed(4)}°E`;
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
function setMode(next, animate = true) {
  if (!ready) return;
  mode = next;
  closeSelection();
  clearHover();
  $('mode-2d').setAttribute('aria-pressed', String(mode === '2d'));
  $('mode-3d').setAttribute('aria-pressed', String(mode === '3d'));
  updateLayers();
  rotationAllowed(mode === '3d');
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
  if (selectedId !== null) setState(selectedId, { selected: false });
  selectedId = null;
  $('building-panel').hidden = true;
  $('building-detail').replaceChildren();
  if (ready) updateStatus();
}
function closeSelection() {
  if (popup) popup.remove();
  clearSelectionState();
}
function buildingAt(point) {
  if (!ready || !enabled.buildings) return null;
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
  return BUILDING_TYPES[type] || (type ? type.replaceAll('_', ' ') : 'Building');
}
function safeImageURL(value) {
  if (!clean(value)) return null;
  try {
    const url = new URL(value, document.baseURI);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
function buildingContent(properties, extended = false) {
  const p = properties || {};
  const title = first(p.NAME, p.NAME_RU, p.NAME_EN, typeLabel(p.BUILDING));
  const address = [clean(p.A_STRT), clean(p.A_HSNMBR)].filter(Boolean).join(', ');
  const manual = positive(p.levels_manual);
  const levels = manual ?? positive(p.B_LEVELS);
  const rawLevels = clean(p.B_LEVELS);
  const exactHeight = positive(p.height_m);
  const year = positive(p.year_built);
  const container = makeNode('div');
  container.append(makeNode('div', extended ? 'FEATURED BUILDING' : 'BUILDING / OSM', 'building-kicker'));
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
  function row(label, value) { if (clean(value)) dl.append(makeNode('dt', label), makeNode('dd', String(value))); }
  row('Address', address || 'Not recorded');
  row('Type', typeLabel(p.BUILDING));
  row('Floors', levels ?? (rawLevels && rawLevels !== '0' ? `${rawLevels} (unverified)` : 'Unknown'));
  if (year) row('Built', year);
  if (clean(p.series)) row('Series', p.series);
  if (exactHeight) row('Height', `${exactHeight} m`);
  row('OSM ID', first(p.OSM_TYPE) && clean(p.OSM_ID) ? `${p.OSM_TYPE} / ${p.OSM_ID}` : '');
  container.append(dl);
  if (year && clean(p.year_source) && !isTrue(p.year_verified)) container.append(makeNode('p', 'Construction year from housing registry; not independently verified.', 'building-note'));
  if (extended && clean(p.description)) container.append(makeNode('p', p.description, 'building-description'));
  if (extended && clean(p.source)) container.append(makeNode('p', `Source: ${p.source}`, 'building-note'));
  if (!exactHeight) container.append(makeNode('p', levels ? '3D height estimated from floor count (3 m per floor).' : '3D height is illustrative; floor count is not recorded.', 'building-note'));
  return container;
}
function selectBuilding(feature, lngLat) {
  closeSelection();
  selectedId = feature.id ?? null;
  setState(selectedId, { selected: true });
  const props = feature.properties;
  if (isTrue(props.featured)) {
    $('building-detail').replaceChildren(buildingContent(props, true));
    $('building-panel').hidden = false;
  } else {
    popup.setLngLat(lngLat).setDOMContent(buildingContent(props)).addTo(map);
  }
  updateStatus();
}
function installUI() {
  popup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, maxWidth: '300px', offset: 10 });
  popup.on('close', clearSelectionState);
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }), 'bottom-right');
  for (const district of Object.values(DISTRICTS)) {
    const el = makeNode('div', district.name, 'district-label');
    markers.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(district.center).addTo(map));
  }
  $('mode-2d').addEventListener('click', () => setMode('2d'));
  $('mode-3d').addEventListener('click', () => setMode('3d'));
  $('district').addEventListener('change', event => fitArea(event.target.value));
  $('reset-view').addEventListener('click', () => { $('district').value = 'all'; fitArea('all'); });
  $('close-detail').addEventListener('click', closeSelection);
  document.querySelectorAll('[data-group]').forEach(input => {
    input.addEventListener('change', () => {
      enabled[input.dataset.group] = input.checked;
      if (input.dataset.group === 'buildings' && !input.checked) { closeSelection(); clearHover(); }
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
  map.on('zoom', updateMarkers);
  map.on('resize', updateStatus);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeSelection(); });
  document.querySelectorAll('button:disabled, select:disabled, [data-group]:disabled').forEach(el => { el.disabled = false; });
  if (window.matchMedia('(max-width: 700px)').matches) document.querySelector('.layers').open = false;
}

async function init() {
  try {
    if (!window.maplibregl) throw new Error('MapLibre could not load. Check your internet connection and CDN access.');
    const styleURL = new URL('atlas-style.json', document.baseURI);
    const response = await fetch(styleURL);
    if (!response.ok) throw new Error(`atlas-style.json: HTTP ${response.status}`);
    const style = await response.json();
    // Resolve paths relative to the style file, including the GitHub project subdirectory.
    for (const source of Object.values(style.sources)) {
      if (source.type === 'geojson' && typeof source.data === 'string') source.data = new URL(source.data, styleURL).href;
    }
    map = new maplibregl.Map({
      container: 'map', style, center: [49.43, 53.52], zoom: 10.1,
      pitch: 0, bearing: 0, minZoom: 8, maxZoom: 20, maxPitch: 65,
      renderWorldCopies: false, attributionControl: false
    });
    map.on('error', event => {
      console.error('Atlas / MapLibre:', event.error || event);
      if (!ready) showError(`Map loading error: ${event.error?.message || 'Check GeoJSON paths and console (F12).'}`);
      else $('map-status').textContent = 'MAP ERROR / SEE BROWSER CONSOLE';
    });
    map.once('load', () => {
      ready = true;
      installUI();
      installTimeline();
      rotationAllowed(false);
      fitArea('all', false);
      updateLayers();
      updateStatus();
      $('loading').hidden = true;
    });
  } catch (error) {
    showError(error.message);
  }
}
init();
