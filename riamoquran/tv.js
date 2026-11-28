'use strict';

/* =========================================================
   TÉLÉVISION CORAN - chaînes en direct (flux HLS)
   Utilise hls.js (chargé dans index.html)
   ========================================================= */
(function () {
  const $ = s => document.querySelector(s);
  const tt = (...a) => window.RiamoI18n.t(...a);
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  const tap = (node, fn) => (typeof onTap === 'function' ? onTap(node, fn) : node.addEventListener('click', fn));

  const CHANNELS = [
    { id: 'quran', name: 'chQuran', sub: 'chQuranSub', urls: ['https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8'] },
    { id: 'sunnah', name: 'chSunnah', sub: 'chSunnahSub', urls: ['https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8'] },
    { id: 'makkah', name: 'chMakkah', sub: 'chMakkahSub', urls: ['https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8'] }
  ];
  const LINKS = [
    ['Makkah Live', 'https://makkahlive.net/'],
    ['MakkahView', 'https://www.makkahview.com/']
  ];

  const video = $('#tvVideo'), msg = $('#tvMsg');
  let hls = null, cur = null, idx = 0, token = 0;

  function kill() { if (hls) { hls.destroy(); hls = null; } }
  function say(t) { msg.textContent = t; }

  function start() {
    if (!cur) return;
    if (idx >= cur.urls.length) {
      say(tt('tvDead'));
      return;
    }
    const my = ++token, url = cur.urls[idx];
    kill(); say(tt('connecting'));
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
    } else if (window.Hls && Hls.isSupported()) {
      hls = new Hls({ lowLatencyMode: false });
      hls.on(Hls.Events.ERROR, (e, d) => { if (d.fatal && my === token) { idx++; start(); } });
      hls.loadSource(url); hls.attachMedia(video);
    } else { say(tt('tvFormat')); return; }
    const p = video.play();
    if (p && p.catch) p.catch(err => { if (my === token && err.name === 'NotAllowedError') say(tt('tvTouch')); });
  }

  video.addEventListener('playing', () => say(tt('tvLive', cur ? tt(cur.name) : '')));
  video.addEventListener('waiting', () => { if (cur) say(tt('loading')); });
  video.addEventListener('error', () => { if (cur && video.getAttribute('src')) { idx++; start(); } });

  function play(ch) {
    try { if (typeof stopAudio === 'function') stopAudio(); } catch (e) {}
    cur = ch; idx = 0; $('#tvBox').hidden = false; renderList(); start();
    $('#tvBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function stop() { token++; cur = null; kill(); video.pause(); video.removeAttribute('src'); video.load(); $('#tvBox').hidden = true; say(''); renderList(); }

  function renderList() {
    const list = $('#tvList'); list.textContent = '';
    CHANNELS.forEach(ch => {
      const b = el('button', 'item' + (cur && cur.id === ch.id ? ' playing' : ''));
      b.append(el('span', null, (cur && cur.id === ch.id ? '▶ ' : '📺 ') + tt(ch.name)), el('span', 'sub', tt(ch.sub)));
      tap(b, () => play(ch)); list.append(b);
    });
    const more = el('div', 'tv-links');
    LINKS.forEach(l => {
      const a = el('a', 'btn outline', tt('linkSite', l[0])); a.href = l[1]; a.target = '_blank'; a.rel = 'noopener'; more.append(a);
    });
    list.append(el('p', 'small muted', tt('tvOthers')), more);
  }

  function fitVideo() {
    video.classList.toggle('tv-cover');
    fitLabels();
  }
  function fitLabels() {
    const cover = video.classList.contains('tv-cover');
    ['tvFit','tvFit2'].forEach(id => { const b = document.getElementById(id); if (b) b.textContent = cover ? tt('fit') : tt('fill'); });
  }
  async function fullScreen() {
    const wrap = $('#tvWrap');
    try {
      if (!document.fullscreenElement) await (wrap.requestFullscreen ? wrap.requestFullscreen() : video.requestFullscreen());
      else await document.exitFullscreen();
    } catch (e) { say(tt('tvFsNA')); }
  }
  ['tvFit','tvFit2'].forEach(id => { const b = document.getElementById(id); if (b) b.addEventListener('click', fitVideo); });
  $('#tvFs').addEventListener('click', fullScreen);
  $('#tvExit').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else stop(); });
  $('#tvStop').addEventListener('click', stop);
  fitLabels();
  document.addEventListener('riamo:language', () => { fitLabels(); renderList(); if (cur && !$('#tvBox').hidden && video.paused === false) say(tt('tvLive', tt(cur.name))); });
  document.addEventListener('panelchange', e => {
    if (e.detail === 'panel-tv') renderList();
    else if (cur) { video.pause(); }
  });
})();
