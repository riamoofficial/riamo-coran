'use strict';
/* =========================================================
   BOUSSOLE QIBLA — direction de la Kaaba depuis ta position.
   Calcul : grand cercle vers la Kaaba (21.4225 N, 39.8262 E).
   Capteur : deviceorientationabsolute (Android) / webkitCompassHeading (iOS).
   5 styles de cadran, mémorisés sur l’appareil.
   ========================================================= */
(function () {
  const $ = s => document.querySelector(s);
  const tt = (...a) => window.RiamoI18n.t(...a);
  const KAABA = { lat: 21.4225, lon: 39.8262 };
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const norm = a => ((a % 360) + 360) % 360;
  const delta = a => ((a + 540) % 360) - 180;          // écart signé -180…180

  const THEMES = [
    { id: 'foret',   bg: '#0e5a33', tick: '#dfeee3', txt: '#dfeee3', n1: '#f3f7f2', n2: '#8fd3a8', swatch: 'radial-gradient(#0e5a33 55%,#e7efe9 58%)' },
    { id: 'rose',    bg: '#f4f1ee', tick: '#3a3a3a', txt: '#3a3a3a', n1: '#c93a3a', n2: '#3a3a3a', swatch: 'conic-gradient(#c93a3a 0 25%,#f4f1ee 0 50%,#c93a3a 0 75%,#f4f1ee 0)' },
    { id: 'emeraude', bg: '#ffffff', tick: '#1c6b43', txt: '#1c6b43', n1: '#0cc573', n2: '#6fe8bd', swatch: 'radial-gradient(#fff 55%,#1c6b43 58%)' },
    { id: 'sable',   bg: '#e7d6b8', tick: '#6b4f2a', txt: '#5a3f1d', n1: '#b3412f', n2: '#8a6a3b', swatch: 'radial-gradient(#e7d6b8 55%,#8a6a3b 58%)' },
    { id: 'nuit',    bg: '#14161a', tick: '#d4af37', txt: '#d4af37', n1: '#d4af37', n2: '#7a6422', swatch: 'radial-gradient(#14161a 55%,#d4af37 58%)' }
  ];

  let bearing = null, smooth = null, aligned = false, gotData = false, themeId = 'foret';
  try { themeId = localStorage.getItem('q_theme') || 'foret'; } catch (e) {}
  if (!THEMES.some(t => t.id === themeId)) themeId = 'foret';

  /* ----- Cadran SVG (graduations fixes, le groupe #qDial tourne) ----- */
  function build() {
    let ticks = '';
    for (let a = 0; a < 360; a += 5) {
      const major = a % 90 === 0, mid = a % 30 === 0;
      const len = major ? 16 : mid ? 12 : 7, w = major ? 3 : mid ? 2 : 1.2;
      ticks += `<line x1="150" y1="22" x2="150" y2="${22 + len}" stroke="var(--q-tick)" stroke-width="${w}" opacity="${mid ? 1 : .7}" transform="rotate(${a} 150 150)"/>`;
    }
    const L = (a, k) => `<text class="q-card" data-k="${k}" x="150" y="62" text-anchor="middle" dominant-baseline="middle" fill="var(--q-txt)" transform="rotate(${a} 150 150)">${tt(k)}</text>`;
    $('#qSvg').innerHTML = `
      <circle cx="150" cy="150" r="146" fill="var(--q-bg)" stroke="var(--q-tick)" stroke-opacity=".35" stroke-width="2"/>
      <g id="qDial">${ticks}${L(0, 'cardN')}${L(90, 'cardE')}${L(180, 'cardS')}${L(270, 'cardW')}
        <g id="qKaaba"><rect x="138" y="9" width="24" height="24" rx="4" fill="#111" stroke="#d4af37" stroke-width="2"/><rect x="138" y="16" width="24" height="5" fill="#d4af37"/></g>
      </g>
      <g id="qNeedle"><polygon points="150,44 164,150 136,150" fill="var(--q-n1)"/><polygon points="150,256 164,150 136,150" fill="var(--q-n2)"/><circle cx="150" cy="150" r="7" fill="var(--q-bg)" stroke="var(--q-tick)" stroke-width="2"/></g>`;
  }

  function applyTheme(id) {
    themeId = id;
    const t = THEMES.find(x => x.id === id) || THEMES[0];
    const w = $('#qWrap'); if (!w) return;
    w.style.setProperty('--q-bg', t.bg); w.style.setProperty('--q-tick', t.tick); w.style.setProperty('--q-txt', t.txt);
    w.style.setProperty('--q-n1', t.n1); w.style.setProperty('--q-n2', t.n2);
    try { localStorage.setItem('q_theme', id); } catch (e) {}
    document.querySelectorAll('#qThemes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  }

  /* ----- Calcul ----- */
  function compute() {
    const p = window.state && window.state.pos;
    bearing = null;
    if (p) {
      const f1 = rad(p.lat), f2 = rad(KAABA.lat), dl = rad(KAABA.lon - p.lon);
      bearing = norm(deg(Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl))));
    }
    draw();
  }

  /* ----- Affichage ----- */
  function draw() {
    const dial = $('#qDial'); if (!dial) return;
    dial.setAttribute('transform', `rotate(${smooth == null ? 0 : -smooth} 150 150)`);
    const k = $('#qKaaba');
    if (bearing == null) { k.setAttribute('visibility', 'hidden'); $('#qDeg').textContent = tt('qiblaDeg', '--'); $('#qMsg').textContent = tt('qiblaNeedLoc'); return; }
    k.setAttribute('visibility', 'visible'); k.setAttribute('transform', `rotate(${bearing} 150 150)`);
    $('#qDeg').textContent = tt('qiblaDeg', Math.round(bearing));
    const now = smooth != null && Math.abs(delta(bearing - smooth)) <= 4;
    $('#qWrap').classList.toggle('q-on', now);
    if (now && !aligned && navigator.vibrate) navigator.vibrate([30, 40, 30]);
    aligned = now;
    $('#qMsg').textContent = now ? tt('qiblaFacing') : (gotData ? tt('qiblaTurn') : tt('qiblaNoSensor', Math.round(bearing)));
    $('#qSvg').setAttribute('aria-label', tt('qiblaDeg', Math.round(bearing)));
  }

  /* ----- Capteur ----- */
  function onOri(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if ((e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    h = norm(h + ((screen.orientation && screen.orientation.angle) || 0));
    smooth = smooth == null ? h : norm(smooth + delta(h - smooth) * 0.25);
    if (!gotData) { gotData = true; $('#qEnable').hidden = true; }
    draw();
  }
  function listen() {
    window.addEventListener('deviceorientationabsolute', onOri, true);
    window.addEventListener('deviceorientation', onOri, true);
  }
  async function enable() {
    try {
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== 'granted') { $('#qMsg').textContent = tt('qiblaDenied'); return; }
      }
      listen();
    } catch (err) { $('#qMsg').textContent = tt('qiblaDenied'); }
  }

  /* ----- Démarrage ----- */
  build();
  THEMES.forEach(t => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = t.id; b.className = 'q-dot'; b.style.background = t.swatch;
    b.setAttribute('aria-label', t.id); b.addEventListener('click', () => applyTheme(t.id));
    $('#qThemes').append(b);
  });
  applyTheme(themeId);
  $('#qEnable').addEventListener('click', enable);
  const needsPermission = window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function';
  if (needsPermission) $('#qEnable').hidden = false; else if (window.DeviceOrientationEvent) listen();
  document.addEventListener('riamo:pos', compute);
  document.addEventListener('riamo:language', () => {
    document.querySelectorAll('#qSvg .q-card').forEach(n => { n.textContent = tt(n.dataset.k); });
    draw();
  });
  compute();
})();
