'use strict';

/* =========================================================
   RIAMO CORAN - app.js
   1) Utilitaires   2) Onglets   3) GPS + villes
   4) Heures de prière   5) Mosquées   6) Radio
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const pad = n => String(n).padStart(2, '0');

// fetch avec temps maximum (évite le "Recherche…" infini)
async function fetchT(url, opts = {}, ms = 10000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...opts, signal: c.signal }); } finally { clearTimeout(t); }
}

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

// Appui "instantané" (pointerdown) : indispensable pour que audio.play() soit autorisé
function onTap(el, fn) {
  let last = 0;
  el.addEventListener('pointerdown', e => { last = Date.now(); fn(e); });
  el.addEventListener('click', e => { if (Date.now() - last > 700) fn(e); }); // clavier / accessibilité
}

const tt = (...a) => window.RiamoI18n.t(...a);
const lang2 = () => window.RiamoI18n.current();
const state = { label: null, hijri: null, mosqList: null, mosqView: 'hint', pos: null, timings: null, mosquesLoaded: false, radios: null, rtab: 'live', country: 'ma' };

/* ---------- 2) ONGLETS ---------- */
document.querySelectorAll('#mainTabs .tab').forEach(btn => {
  btn.addEventListener('click', () => showPanel(btn.dataset.panel));
});

function showPanel(id) {
  document.querySelectorAll('#mainTabs .tab').forEach(b => b.classList.toggle('active', b.dataset.panel === id));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === id));
  if (id === 'panel-mosques' && state.pos && !state.mosquesLoaded) loadMosques();
  if (id === 'panel-radio') loadRadios();
  document.dispatchEvent(new CustomEvent('panelchange', { detail: id }));
}

/* ---------- 3) GPS AUTOMATIQUE + VILLES ---------- */
function distKm(a, b, c, d) {
  const R = 6371, rad = x => x * Math.PI / 180;
  const dLat = rad(c - a), dLon = rad(d - b);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function setStatus(key) { state.statusKey = key || ''; $('#status').textContent = key ? tt(key) : ''; }

async function reverseCity(lat, lon) {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${lang2()}`);
    const j = await r.json();
    return j.city || j.locality || j.principalSubdivision || tt('myPos');
  } catch (e) { return tt('myPos'); }
}

async function setPos(lat, lon, label) {
  state.pos = { lat, lon }; state.label = label || null;
  document.dispatchEvent(new CustomEvent('riamo:pos'));
  store.set('pos', { lat, lon, label: label || null });
  $('#coords').textContent = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
  $('#city').textContent = label || tt('myPos');
  if (!label) {
    const city = await reverseCity(lat, lon);
    $('#city').textContent = city;
    store.set('pos', { lat, lon, label: null, city });
  }
  setStatus('');
  state.mosquesLoaded = false;
  loadPrayer();
  if ($('#panel-mosques').classList.contains('active')) loadMosques();
}

function locate() {
  if (!navigator.geolocation) { setStatus('gpsNA'); return; }
  setStatus('gpsLocating');
  navigator.geolocation.getCurrentPosition(
    p => setPos(p.coords.latitude, p.coords.longitude, null),
    err => {
      setStatus(err.code === 1 ? 'gpsDenied' : 'gpsFail');
      const saved = store.get('pos', null);
      if (saved && !state.pos) setPos(saved.lat, saved.lon, saved.label || saved.city || null);
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
  );
}

// Suivi automatique : si tu changes de ville (> 2 km), tout se met à jour
function watchLocation() {
  if (!navigator.geolocation) return;
  navigator.geolocation.watchPosition(p => {
    const { latitude: la, longitude: lo } = p.coords;
    if (!state.pos || distKm(state.pos.lat, state.pos.lon, la, lo) > 2) {
      if (store.get('manualCity', false) && state.pos) return; // ville choisie à la main : on ne touche pas
      setPos(la, lo, null);
    }
  }, () => {}, { enableHighAccuracy: false, maximumAge: 120000, timeout: 30000 });
}

async function changeCity() {
  const name = prompt(tt('cityPrompt'));
  if (!name) return;
  setStatus('citySearching');
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=${lang2()}`);
    const j = await r.json();
    if (!j.results || !j.results.length) { setStatus('cityNotFound'); return; }
    const c = j.results[0];
    store.set('manualCity', true);
    setPos(c.latitude, c.longitude, `${c.name}${c.country ? ', ' + c.country : ''}`);
  } catch (e) { setStatus('netError'); }
}

onTap($('#locBtn'), () => { store.set('manualCity', false); locate(); });
$('#cityBtn').addEventListener('click', changeCity);

/* ---------- 4) HEURES DE PRIÈRE ---------- */
const ROWS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

function toDate(t, addDay) {
  const [h, m] = t.split(' ')[0].split(':').map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0);
  if (addDay) d.setDate(d.getDate() + 1);
  return d;
}

function nextPrayer() {
  const now = new Date();
  for (const k of PRAYERS) { const d = toDate(state.timings[k]); if (d > now) return { k, d }; }
  return { k: 'Fajr', d: toDate(state.timings.Fajr, true) };
}

async function loadPrayer() {
  if (!state.pos) return;
  const m = $('#method').value; store.set('method', m);
  const d = new Date();
  const ds = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  try {
    const r = await fetch(`https://api.aladhan.com/v1/timings/${ds}?latitude=${state.pos.lat}&longitude=${state.pos.lon}&method=${m}`);
    const j = await r.json();
    state.timings = j.data.timings;
    state.hijri = j.data.date.hijri;
    renderDates(); renderTimes(); tick();
  } catch (e) { setStatus('timesFail'); }
}

function renderDates() {
  $('#greg').textContent = new Date().toLocaleDateString(window.RiamoI18n.locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const h = state.hijri; if (!h) return;
  const month = lang2() === 'ar' && h.month.ar ? h.month.ar : h.month.en;
  $('#hijri').textContent = `${h.day} ${month} ${h.year} ${tt('hijriSuffix')}`;
}

function renderTimes() {
  const box = $('#times'); box.textContent = '';
  const nx = nextPrayer().k;
  ROWS.forEach(k => {
    const name = tt(k);
    const row = document.createElement('div');
    row.className = 'time-row' + (k === 'Sunrise' ? ' info' : '') + (k === nx ? ' next-on' : '');
    const a = document.createElement('span'); a.textContent = name;
    const b = document.createElement('span'); b.textContent = state.timings[k].split(' ')[0];
    row.append(a, b); box.append(row);
  });
}

function tick() {
  if (!state.timings) return;
  const n = nextPrayer(), diff = Math.max(0, Math.floor((n.d - new Date()) / 1000));
  $('#nextName').textContent = tt(n.k);
  $('#nextTime').textContent = `${pad(n.d.getHours())}:${pad(n.d.getMinutes())}`;
  $('#countdown').textContent = tt('inTime', Math.floor(diff / 3600), Math.floor(diff % 3600 / 60), diff % 60);
  if (diff === 0) renderTimes();
}
setInterval(tick, 1000);
$('#method').value = store.get('method', '12');
$('#method').addEventListener('change', loadPrayer);

/* ---------- 5) MOSQUÉES À PROXIMITÉ (OpenStreetMap) ---------- */
const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

function renderMosques(list) {
  const box = $('#mosques'); box.textContent = '';
  state.mosqList = list; state.mosqView = 'list';
  if (!list.length) { box.textContent = tt('mosqNone'); return; }
  list.forEach(m => {
    const it = document.createElement('div'); it.className = 'item';
    const n = document.createElement('strong'); n.textContent = '🕌 ' + m.name;
    const s = document.createElement('span'); s.className = 'sub';
    s.textContent = `${m.d < 1 ? Math.round(m.d * 1000) + ' m' : m.d.toFixed(1) + ' km'}${m.addr ? ' · ' + m.addr : ''}`;
    const a = document.createElement('a'); a.className = 'go'; a.textContent = tt('route');
    a.href = `https://www.google.com/maps/dir/?api=1&destination=${m.la},${m.lo}`; a.target = '_blank'; a.rel = 'noopener';
    it.append(n, s, a); box.append(it);
  });
}

async function loadMosques() {
  const box = $('#mosques');
  if (!state.pos) { box.textContent = tt('mosqNeedLoc'); state.mosqView = 'need'; return; }
  const R = Number($('#radius').value) * 1000, { lat, lon } = state.pos;
  const key = `mosq_${lat.toFixed(2)}_${lon.toFixed(2)}_${R}`;
  const cached = store.get(key, null);
  if (cached && Date.now() - cached.t < 6 * 3600 * 1000) { renderMosques(cached.list); state.mosquesLoaded = true; return; }

  box.textContent = tt('mosqSearching'); state.mosqView = 'busy';
  const q = `[out:json][timeout:20];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${R},${lat},${lon});out center 60;`;
  let data = null;
  for (const s of OVERPASS) {
    try {
      const r = await fetchT(`${s}?data=${encodeURIComponent(q)}`, {}, 22000);
      if (r.ok) { data = await r.json(); break; }
    } catch (e) {}
  }
  if (!data) {
    box.textContent = ''; state.mosqView = 'err';
    const p = document.createElement('p'); p.textContent = tt('mapsDown');
    const a = document.createElement('a'); a.className = 'btn outline'; a.textContent = tt('mapsBtn');
    a.href = `https://www.google.com/maps/search/${encodeURIComponent(tt('mapsQuery'))}/@${lat},${lon},14z`; a.target = '_blank'; a.rel = 'noopener';
    a.style.display = 'inline-block'; a.style.textDecoration = 'none';
    const b = document.createElement('button'); b.className = 'btn outline'; b.textContent = tt('retry'); b.style.marginInlineStart = '8px';
    b.addEventListener('click', loadMosques);
    box.append(p, a, b);
    return;
  }

  const list = data.elements.map(el => {
    const la = el.lat ?? el.center?.lat, lo = el.lon ?? el.center?.lon, t = el.tags || {};
    return {
      la, lo,
      name: t.name || t['name:' + lang2()] || t['name:fr'] || t['name:ar'] || tt('mosqDefault'),
      addr: [t['addr:housenumber'], t['addr:street'], t['addr:city']].filter(Boolean).join(' '),
      d: distKm(lat, lon, la, lo)
    };
  }).filter(x => x.la != null).sort((a, b) => a.d - b.d).slice(0, 40);

  store.set(key, { t: Date.now(), list });
  renderMosques(list);
  state.mosquesLoaded = true;
}
$('#refreshM').addEventListener('click', () => { state.mosquesLoaded = false; loadMosques(); });
$('#radius').addEventListener('change', loadMosques);

/* ---------- 6) RADIO DU CORAN ---------- */
/* Si tu trouves un lien audio direct pour Assadissa, colle-le ici : */
const MY_URLS = {
  assadissa: [
    // 'https://exemple.com/flux-assadissa'
  ]
};

const STATIC_RADIOS = [
  { id: 'assadissa', name: 'Radio Mohammed VI du Saint Coran (Assadissa)', sub: 'SNRT · Maroc',
    urls: [...MY_URLS.assadissa,
      'https://cdnamd-hls-globecast.akamaized.net/live/ramdisk/radio_mohammed_6/hls_snrt_radio/index.m3u8'],
    site: 'https://snrtlive.ma/fr/idaat-mohammed-assadiss',
    embed: 'https://snrtlive.ma/fr/idaat-mohammed-assadiss' },
  { id: 'mix', name: 'Radio Coran – Mix', sub: 'Qurango', urls: ['https://qurango.net/radio/mix'] },
  { id: 'tarateel', name: 'Radio Coran – Tarateel', sub: 'Qurango', urls: ['https://qurango.net/radio/tarateel'] }
];

const COUNTRIES = [
  { cc: 'ma', re: /المغرب|محمد السادس|السادس|morocc|maroc|assadis/i },
  { cc: 'sa', re: /السعود|الرياض|مكة|المكرمة|المدينة|الحرم|الحرمين|saudi|makkah|mecca|ksa/i },
  { cc: 'eg', re: /مصر|القاهرة|egypt|cairo/i },
  { cc: 'all', re: null }
];

/* Annuaire radio-browser.info (gratuit) : plusieurs serveurs en secours */
const RB_SERVERS = ['https://de1.api.radio-browser.info', 'https://nl1.api.radio-browser.info', 'https://at1.api.radio-browser.info'];
async function rb(path) {
  for (const s of RB_SERVERS) {
    try {
      const r = await fetchT(`${s}/json/${path}`, {}, 9000);
      if (r.ok) return await r.json();
    } catch (e) {}
  }
  return [];
}

async function mp3quran() {
  for (const u of ['https://www.mp3quran.net/api/v3/radios?language=ar', 'https://mp3quran.net/api/v3/radios?language=ar']) {
    try {
      const r = await fetchT(u, {}, 9000);
      const j = await r.json(); const arr = j.radios || j;
      if (Array.isArray(arr) && arr.length)
        return arr.filter(x => x.url && x.name).map(x => ({ id: 'api' + x.id, name: x.name, sub: 'MP3Quran', urls: [x.url] }));
    } catch (e) {}
  }
  return [];
}

function toStations(arr) {
  const seen = new Set(), out = [];
  arr.flat().forEach(x => {
    const u = x.url_resolved || x.url;
    if (!u || seen.has(x.stationuuid)) return; seen.add(x.stationuuid);
    out.push({ id: 'rb' + x.stationuuid, name: (x.name || '').trim() || 'Radio', sub: `${x.country || ''}${x.codec ? ' · ' + x.codec : ''}`, urls: [u] });
  });
  // les liens https d'abord (les liens http sont bloqués sur un site https)
  return out.sort((a, b) => (b.urls[0].startsWith('https') ? 1 : 0) - (a.urls[0].startsWith('https') ? 1 : 0));
}

async function loadRadios() {
  if (state.radios) { renderRadio(); return; }
  $('#rlist').textContent = tt('loadingRadios');
  const q = (cc, extra) => rb(`stations/search?countrycode=${cc}&hidebroken=true&order=clickcount&reverse=true&limit=25&${extra}`);
  const [lib, ma1, ma2, ma3, sa1, sa2, eg1, eg2] = await Promise.all([
    mp3quran(), q('MA', 'tag=quran'), q('MA', 'name=mohammed'), q('MA', 'name=coran'),
    q('SA', 'tag=quran'), q('SA', 'name=quran'), q('EG', 'tag=quran'), q('EG', 'name=quran')
  ]);
  state.radios = lib;
  state.byCountry = { ma: toStations([ma2, ma1, ma3]), sa: toStations([sa1, sa2]), eg: toStations([eg1, eg2]) };

  // Assadissa : on ajoute en priorité les liens trouvés dans l'annuaire
  const ass = STATIC_RADIOS[0];
  const found = state.byCountry.ma.filter(x => /mohamm?ed ?(vi|6)|assadis|السادس/i.test(x.name));
  const extra = found.flatMap(x => x.urls).filter(u => !ass.urls.includes(u));
  ass.urls = [...MY_URLS.assadissa, ...extra, ...ass.urls.filter(u => !MY_URLS.assadissa.includes(u))];
  renderRadio();
}

function renderRadio() {
  const list = $('#rlist'), chips = $('#chips');
  let items = [];
  chips.hidden = state.rtab !== 'country';
  const by = state.byCountry || { ma: [], sa: [], eg: [] };

  if (state.rtab === 'live') items = STATIC_RADIOS;
  else if (state.rtab === 'lib') items = state.radios || [];
  else {
    chips.textContent = '';
    COUNTRIES.forEach(c => {
      const b = document.createElement('button');
      b.className = 'chip' + (c.cc === state.country ? ' active' : ''); b.textContent = tt('c' + c.cc.toUpperCase());
      onTap(b, () => { state.country = c.cc; renderRadio(); });
      chips.append(b);
    });
    const c = COUNTRIES.find(x => x.cc === state.country);
    if (c.cc === 'all') items = [...STATIC_RADIOS, ...by.ma, ...by.sa, ...by.eg, ...(state.radios || [])];
    else items = [...STATIC_RADIOS.filter(x => c.re.test(x.name + ' ' + x.sub)), ...by[c.cc], ...(state.radios || []).filter(x => c.re.test(x.name))];
    items = items.filter((x, i, a) => a.findIndex(y => y.id === x.id) === i);
  }

  list.textContent = '';
  if (!items.length) {
    list.textContent = tt('noRadio');
    return;
  }
  items.forEach(st => {
    const b = document.createElement('button'); b.className = 'item' + (cur && cur.id === st.id ? ' playing' : '');
    const n = document.createElement('span'); n.textContent = (cur && cur.id === st.id ? '▶ ' : '') + st.name;
    const s = document.createElement('span'); s.className = 'sub'; s.textContent = st.sub;
    b.append(n, s);
    onTap(b, () => play(st));   // pointerdown + audio.play()
    list.append(b);
  });
}

document.querySelectorAll('#radioTabs .tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#radioTabs .tab').forEach(b => b.classList.toggle('active', b === btn));
    state.rtab = btn.dataset.r; renderRadio();
  });
});

/* --- Lecteur audio --- */
const audio = new Audio();
audio.preload = 'none';
let cur = null, tryList = [], tryIdx = 0, token = 0, stopped = true, lastErr = '';

function setPlayer(t) { $('#player').hidden = false; $('#pstatus').textContent = t; }

function candidates(urls) {
  const out = [];
  urls.forEach(u => {
    if (u.startsWith('http://')) out.push(u.replace('http://', 'https://'));
    if (location.protocol !== 'https:' || !u.startsWith('http://')) out.push(u);
  });
  return [...new Set(out)];
}

function hideEmbed() { const b = $('#embedBox'); b.hidden = true; b.textContent = ''; }
function showEmbed(st) {
  const b = $('#embedBox'); b.textContent = ''; b.hidden = false;
  const h = document.createElement('h3'); h.textContent = tt('officialPlayer');
  const f = document.createElement('iframe');
  f.src = st.embed; f.title = st.name; f.allow = 'autoplay; encrypted-media; fullscreen';
  f.style.cssText = 'width:100%;height:420px;border:0;border-radius:14px;background:#000';
  const a = document.createElement('a'); a.className = 'btn yellow'; a.textContent = tt('openOfficial');
  a.href = st.site || st.embed; a.target = '_blank'; a.rel = 'noopener';
  a.style.cssText = 'display:block;text-align:center;margin-top:10px;text-decoration:none';
  b.append(h, f, a);
  b.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function play(st) {
  hideEmbed();
  cur = st; stopped = false;
  tryList = candidates(st.urls); tryIdx = 0;
  if (!tryList.length) {
    setPlayer(tt('noLink'));
    if (st.site) {
      const a = document.createElement('a'); a.href = st.site; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = tt('openSite');
      $('#pstatus').append(a);
    }
    return;
  }
  startTry();
  renderRadio();
}

let hls = null;
function setSource(url) {
  if (hls) { hls.destroy(); hls = null; }
  const isHls = /\.m3u8(\?|$)/i.test(url);
  if (isHls && !audio.canPlayType('application/vnd.apple.mpegurl') && window.Hls && Hls.isSupported()) {
    hls = new Hls();
    hls.on(Hls.Events.ERROR, (e, d) => { if (d.fatal && !stopped) { lastErr = 'HLS ' + d.details; tryIdx++; startTry(); } });
    hls.loadSource(url);
    hls.attachMedia(audio);
  } else {
    audio.src = url;
  }
}

function startTry() {
  if (stopped) return;
  if (tryIdx >= tryList.length) {
    if (cur && cur.embed) { setPlayer(tt('blocked')); showEmbed(cur); return; }
    setPlayer(tt('cantPlay') + (lastErr ? ' (' + lastErr + ')' : '')); return;
  }
  const my = ++token;
  setPlayer(tt('connecting'));
  setSource(tryList[tryIdx]);
  const p = audio.play();                       // <-- audio.play() lancé dans le même geste (pointerdown)
  if (p && p.catch) p.catch(e => {
    if (my !== token || stopped) return;
    if (e.name === 'AbortError') return;
    if (e.name === 'NotAllowedError') { setPlayer(tt('tapAgain')); return; }
    lastErr = e.name; tryIdx++; startTry();
  });
}

audio.addEventListener('playing', () => {
  setPlayer(tt('playingNow', cur ? cur.name : ''));
  if ('mediaSession' in navigator && cur) navigator.mediaSession.metadata = new MediaMetadata({ title: cur.name, artist: 'Riamo Quran' });
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', () => audio.play().catch(() => {}));
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('stop', () => stopAudio());
  }
});
audio.addEventListener('waiting', () => { if (!stopped) setPlayer(tt('connecting')); });
audio.addEventListener('error', () => { if (stopped || !audio.getAttribute('src')) return; lastErr = 'audio ' + (audio.error ? audio.error.code : '?'); tryIdx++; startTry(); });

function stopAudio() {
  stopped = true; token++;
  if (hls) { hls.destroy(); hls = null; }
  audio.pause(); audio.removeAttribute('src'); audio.load();
  cur = null; hideEmbed(); $('#player').hidden = true; renderRadio();
}
onTap($('#stopBtn'), stopAudio);
$('#closeBtn').addEventListener('click', () => showPanel('panel-prayer')); // la radio continue en fond

/* ---------- DÉMARRAGE ---------- */
(function init() {
  $('#city').textContent = tt('locating'); $('#mosques').textContent = tt('mosqHint');
  const saved = store.get('pos', null);
  if (saved && store.get('manualCity', false)) setPos(saved.lat, saved.lon, saved.label || saved.city || null);
  else { if (saved) { state.pos = saved; $('#city').textContent = saved.city || tt('myPos'); $('#coords').textContent = `${saved.lat.toFixed(2)}, ${saved.lon.toFixed(2)}`; loadPrayer(); } locate(); }
  watchLocation();
})();

/* ---------- CHANGEMENT DE LANGUE : on redessine ce qui est dynamique ---------- */
document.addEventListener('riamo:language', () => {
  setStatus(state.statusKey);
  if (state.timings) { renderDates(); renderTimes(); tick(); }
  if (!state.pos) $('#city').textContent = tt('locating');
  else if (!state.label) reverseCity(state.pos.lat, state.pos.lon).then(c => { if (!state.label) { $('#city').textContent = c; store.set('pos', { lat: state.pos.lat, lon: state.pos.lon, label: null, city: c }); } });
  if (state.mosqView === 'list' && state.mosqList) renderMosques(state.mosqList);
  else if (state.mosqView === 'hint') $('#mosques').textContent = tt('mosqHint');
  else if (state.mosqView === 'need') $('#mosques').textContent = tt('mosqNeedLoc');
  if (state.radios) renderRadio();
  if (cur && !stopped && !audio.paused) setPlayer(tt('playingNow', cur.name));
});
