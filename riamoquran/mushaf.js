'use strict';

/* =========================================================
   MUSHAF - lecteur du Coran (texte arabe, traduction,
   audio verset par verset, signets, défilement automatique)
   Données : api.alquran.cloud (gratuit, sans clé)
   ========================================================= */
(function () {
  const $ = s => document.querySelector(s);
  const tt = (...a) => window.RiamoI18n.t(...a);
  const API = 'https://api.alquran.cloud/v1';

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // Début de chaque Juz : [sourate, verset]
  const JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];

  const LANGS = [['fr','Français'],['en','English'],['es','Español'],['tr','Türkçe'],['de','Deutsch'],['id','Indonesia'],['it','Italiano'],['ms','Melayu'],['ru','Русский'],['pt','Português'],['nl','Nederlands']];
  const RECITERS = [['ar.alafasy','Mishary Alafasy'],['ar.husary','Al-Husary'],['ar.minshawi','Al-Minshawi'],['ar.sudais','As-Sudais'],['ar.shuraim','Ash-Shuraim'],['ar.abdulbasit','Abdul Basit']];

  function appLang() { const c = window.RiamoI18n.current(); return LANGS.some(l => l[0] === c) ? c : 'fr'; }

  const S = {
    surahs: [], n: 1, ayahs: [], tr: [], sel: -1, ready: false,
    showTr: store.get('m_showTr', false), lang: store.get('m_lang', null) || appLang(), rec: store.get('m_rec', 'ar.alafasy'),
    fs: store.get('m_fs', 30), night: store.get('m_night', false), speed: store.get('m_speed', 3),
    bk: store.get('m_bk', []), playing: false, playIdx: -1, auto: false
  };

  /* ---------- Outils ---------- */
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  const arDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const tap = (node, fn) => (typeof onTap === 'function' ? onTap(node, fn) : node.addEventListener('click', fn));

  async function fetchJ(url, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 12000);
    try {
      const r = await fetch(url, { signal: c.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  let toastT = 0;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.hidden = false; clearTimeout(toastT);
    toastT = setTimeout(() => { t.hidden = true; }, 3200);
  }

  // Enlève les signes (voyelles) pour comparer des mots arabes
  const strip = s => s.replace(/[ً-ٰٟۖ-ۭـ﻿]/g, '');

  // Le texte du 1er verset contient la Basmala : on la retire (elle est affichée à part)
  function cleanText(n, a) {
    let t = a.text.replace(/^﻿/, '').trim();
    if (a.numberInSurah === 1 && n !== 1 && n !== 9) {
      const w = t.split(/\s+/);
      if (strip(w[0]) === 'بسم' && w.length > 4) t = w.slice(4).join(' ');
    }
    return t;
  }

  /* ---------- Données ---------- */
  async function loadSurahs() {
    const c = store.get('m_surahs', null);
    if (c && c.length === 114) { S.surahs = c; return; }
    const j = await fetchJ(API + '/surah');
    S.surahs = j.data.map(x => ({ n: x.number, ar: x.name, en: x.englishName, c: x.numberOfAyahs }));
    store.set('m_surahs', S.surahs);
  }

  async function getEdition(lang) {
    const key = 'm_ed_' + lang, c = store.get(key, null);
    if (c) return c;
    const j = await fetchJ(`${API}/edition/language/${lang}`);
    const list = j.data.filter(e => e.type === 'translation');
    if (!list.length) throw new Error('aucune traduction');
    const pref = { fr: 'hamidullah', en: 'sahih' }[lang];
    const e = (pref && list.find(x => x.identifier.includes(pref))) || list[0];
    store.set(key, e.identifier);
    return e.identifier;
  }

  async function loadSurah(n, ayahNo) {
    S.n = n; stopPlay();
    const box = $('#mText');
    box.className = 'm-paper' + (S.night ? ' night' : '');
    box.textContent = tt('loading');
    let ed = null;
    try { ed = await getEdition(S.lang); } catch (e) {}
    let data;
    try {
      const j = await fetchJ(`${API}/surah/${n}/editions/quran-uthmani${ed ? ',' + ed : ''}`, 15000);
      data = j.data;
    } catch (e) {
      box.textContent = '';
      box.append(el('p', null, tt('surahFail')));
      const b = el('button', 'btn outline', tt('retry')); b.addEventListener('click', () => loadSurah(n, ayahNo));
      box.append(b);
      return;
    }
    const ar = Array.isArray(data) ? data[0] : data;
    const tr = Array.isArray(data) && data[1] ? data[1] : null;
    S.ayahs = ar.ayahs.map(a => ({ n: a.number, i: a.numberInSurah, juz: a.juz, t: cleanText(n, a) }));
    S.tr = tr ? tr.ayahs.map(a => a.text) : [];
    S.sel = ayahNo ? ayahNo - 1 : -1;
    render(); updateHead();
    store.set('m_last', { n, a: ayahNo || 1 });
    if (ayahNo && ayahNo > 1) setTimeout(() => scrollToAyah(ayahNo - 1, true), 150);
    else window.scrollTo({ top: 0 });
  }

  /* ---------- Affichage ---------- */
  function render() {
    const box = $('#mText');
    box.textContent = '';
    box.className = 'm-paper' + (S.night ? ' night' : '');
    box.style.setProperty('--mfs', S.fs + 'px');
    const s = S.surahs[S.n - 1] || {};
    box.append(el('div', 'm-title', s.ar || ''), el('div', 'm-sub', `${S.n}. ${surahName(s)} · ${tt('versesCount', s.c || '')}`));
    if (S.n !== 1 && S.n !== 9) box.append(el('div', 'm-bism', 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'));

    if (S.showTr && !S.tr.length) box.append(el('p', 'm-note', tt('trUnavailable')));

    if (S.showTr && S.tr.length) {
      S.ayahs.forEach((a, k) => {
        const row = el('div', 'm-row'); row.dataset.k = k;
        const ar = el('div', 'm-ar'); ar.append(a.t + ' ', el('span', 'm-num', '﴿' + arDigits(a.i) + '﴾'));
        const tr = el('div', 'm-trt', a.i + '. ' + (S.tr[k] || ''));
        row.append(ar, tr); box.append(row);
      });
    } else {
      const p = el('p', 'm-flow');
      S.ayahs.forEach((a, k) => {
        const sp = el('span', 'v'); sp.dataset.k = k;
        sp.append(a.t + ' ', el('span', 'm-num', '﴿' + arDigits(a.i) + '﴾'), ' ');
        p.append(sp);
      });
      box.append(p);
    }
    mark();
  }

  function mark() {
    document.querySelectorAll('#mText [data-k]').forEach(n => {
      const k = Number(n.dataset.k);
      n.classList.toggle('sel', k === S.sel);
      n.classList.toggle('now', S.playing && k === S.playIdx);
    });
  }

  const surahName = s => (window.RiamoI18n.current() === 'ar' ? (s.ar || s.en) : s.en) || '';

  function updateHead() {
    const s = S.surahs[S.n - 1] || {};
    const a = S.ayahs[Math.max(0, S.sel)] || S.ayahs[0] || {};
    $('#mJuz').textContent = tt('juz', a.juz || 1);
    $('#mSurah').textContent = surahName(s) || tt('surahWord');
  }

  function scrollToAyah(k, top) {
    const n = document.querySelector(`#mText [data-k="${k}"]`);
    if (n) n.scrollIntoView({ block: top ? 'start' : 'center', behavior: 'smooth' });
  }

  function select(k) {
    S.sel = k; mark(); updateHead();
    store.set('m_last', { n: S.n, a: k + 1 });
  }
  $('#mText').addEventListener('click', e => {
    const n = e.target.closest('[data-k]');
    if (n) select(Number(n.dataset.k));
  });

  /* ---------- Fenêtres (listes) ---------- */
  function openSheet(title, node) {
    const sh = $('#sheet'), body = $('#sheetBody');
    $('#sheetTitle').textContent = title; body.textContent = ''; body.append(node);
    sh.classList.add('on');
  }
  function closeSheet() { $('#sheet').classList.remove('on'); }
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });

  function pickSurah() {
    const wrap = el('div');
    const inp = el('input', 'm-search'); inp.placeholder = tt('searchSurah'); inp.type = 'search';
    const list = el('div', 'list');
    function fill(q) {
      list.textContent = '';
      const f = q.trim().toLowerCase();
      S.surahs.filter(s => !f || String(s.n) === f || s.en.toLowerCase().includes(f) || s.ar.includes(f)).forEach(s => {
        const b = el('button', 'item'); b.append(el('span', null, `${s.n}. ${s.en}  —  ${s.ar}`), el('span', 'sub', tt('versesCount', s.c)));
        b.addEventListener('click', () => { closeSheet(); loadSurah(s.n); });
        list.append(b);
      });
    }
    inp.addEventListener('input', () => fill(inp.value)); fill('');
    wrap.append(inp, list); openSheet(tt('surahsTitle'), wrap);
  }

  function pickJuz() {
    const list = el('div', 'list');
    JUZ.forEach((j, i) => {
      const s = S.surahs[j[0] - 1] || {};
      const b = el('button', 'item'); b.append(el('span', null, tt('juzWord') + ' ' + (i + 1)), el('span', 'sub', `${surahName(s)} ${j[0]}:${j[1]}`));
      b.addEventListener('click', () => { closeSheet(); loadSurah(j[0], j[1]); });
      list.append(b);
    });
    openSheet(tt('juzWord'), list);
  }

  function addBookmark() {
    const k = S.sel >= 0 ? S.sel : (S.playIdx >= 0 ? S.playIdx : 0);
    const a = S.ayahs[k]; if (!a) return;
    if (!S.bk.some(b => b.n === S.n && b.a === a.i)) {
      S.bk.unshift({ n: S.n, a: a.i, t: Date.now() }); store.set('m_bk', S.bk);
    }
    toast(tt('bkAdded', surahName(S.surahs[S.n - 1] || {}) + ' ' + a.i));
  }

  function showBookmarks() {
    const wrap = el('div');
    const add = el('button', 'btn yellow', tt('bkAdd')); add.style.width = '100%';
    const list = el('div', 'list');
    add.addEventListener('click', () => { addBookmark(); fill(); });
    function fill() {
      list.textContent = '';
      if (!S.bk.length) list.append(el('p', 'muted', tt('bkNone')));
      S.bk.forEach((b, i) => {
        const s = S.surahs[b.n - 1] || {};
        const row = el('div', 'bk-row');
        const go = el('button', 'item'); go.append(el('span', null, `${surahName(s)} · ${tt('verse')} ${b.a}`), el('span', 'sub', s.ar || ''));
        go.addEventListener('click', () => { closeSheet(); loadSurah(b.n, b.a); });
        const del = el('button', 'btn outline', '✕'); del.setAttribute('aria-label', tt('delete'));
        del.addEventListener('click', () => { S.bk.splice(i, 1); store.set('m_bk', S.bk); fill(); });
        row.append(go, del); list.append(row);
      });
    }
    fill(); wrap.append(add, list); openSheet(tt('bookmarks'), wrap);
  }

  function showMore() {
    const wrap = el('div', 'm-more');
    function line(label, ctrl) { const r = el('div', 'm-line'); r.append(el('span', null, label), ctrl); return r; }

    const sel = (opts, val, fn) => {
      const s = el('select'); opts.forEach(o => { const op = el('option', null, o[1]); op.value = o[0]; if (o[0] === val) op.selected = true; s.append(op); });
      s.addEventListener('change', () => fn(s.value)); return s;
    };
    wrap.append(line(tt('trLang'), sel(LANGS, S.lang, v => {
      S.lang = v; store.set('m_lang', v); S.showTr = true; store.set('m_showTr', true);
      closeSheet(); loadSurah(S.n, S.sel + 1 || undefined);
    })));
    wrap.append(line(tt('reciter'), sel(RECITERS, S.rec, v => { S.rec = v; store.set('m_rec', v); toast(tt('reciterChanged')); })));

    const fz = el('div', 'm-fz');
    const minus = el('button', 'btn outline', 'A−'), plus = el('button', 'btn outline', 'A+');
    const lbl = el('span', null, S.fs + ' px');
    const setFs = d => { S.fs = Math.min(56, Math.max(18, S.fs + d)); store.set('m_fs', S.fs); lbl.textContent = S.fs + ' px'; $('#mText').style.setProperty('--mfs', S.fs + 'px'); };
    minus.addEventListener('click', () => setFs(-2)); plus.addEventListener('click', () => setFs(2));
    fz.append(minus, lbl, plus); wrap.append(line(tt('textSize'), fz));

    const th = el('button', 'btn outline', S.night ? tt('paper') : tt('night'));
    th.addEventListener('click', () => { S.night = !S.night; store.set('m_night', S.night); th.textContent = S.night ? tt('paper') : tt('night'); $('#mText').classList.toggle('night', S.night); });
    wrap.append(line(tt('readTheme'), th));

    wrap.append(el('p', 'small muted', tt('credits')));
    openSheet(tt('moreTitle'), wrap);
  }

  /* ---------- Audio verset par verset ---------- */
  const au = new Audio(); au.preload = 'none';

  function playIdx(k) {
    if (k < 0 || k >= S.ayahs.length) { stopPlay(); return; }
    if (!S.playing) { try { if (typeof stopAudio === 'function') stopAudio(); } catch (e) {} } // coupe la radio
    S.playing = true; S.playIdx = k; S.sel = k;
    au.src = `https://cdn.islamic.network/quran/audio/128/${S.rec}/${S.ayahs[k].n}.mp3`;
    const p = au.play();
    if (p && p.catch) p.catch(e => { if (e.name !== 'AbortError') { toast(tt('audioFail')); stopPlay(); } });
    mark(); updateHead(); scrollToAyah(k); setPlayIcon(); setMedia(k);
    store.set('m_last', { n: S.n, a: S.ayahs[k].i });
  }
  /* Contrôles écran verrouillé / notification (Media Session) */
  function setMedia(k) {
    if (!('mediaSession' in navigator)) return;
    const sh = S.surahs[S.n - 1] || {};
    navigator.mediaSession.metadata = new MediaMetadata({ title: `${surahName(sh)} · ${tt('verse')} ${S.ayahs[k].i}`, artist: 'Riamo Quran' });
    const ms = navigator.mediaSession;
    ms.setActionHandler('play', () => togglePlay());
    ms.setActionHandler('pause', () => togglePlay());
    ms.setActionHandler('nexttrack', () => playIdx(S.playIdx + 1));
    ms.setActionHandler('previoustrack', () => playIdx(Math.max(0, S.playIdx - 1)));
  }
  function stopPlay() { S.playing = false; S.playIdx = -1; au.pause(); mark(); setPlayIcon(); }
  function togglePlay() {
    if (S.playing) { au.pause(); S.playing = false; mark(); setPlayIcon(); return; }
    if (au.src && S.playIdx >= 0 && !au.ended) { S.playing = true; au.play().catch(() => {}); mark(); setPlayIcon(); return; }
    playIdx(S.sel >= 0 ? S.sel : 0);
  }
  function setPlayIcon() { const i = $('#mPlayIc'); if (i) i.textContent = S.playing ? '⏸' : '▶'; $('#mPlayLb').textContent = S.playing ? tt('pauseLb') : tt('playLb'); }
  au.addEventListener('ended', () => {
    if (!S.playing) return;
    if (S.playIdx + 1 < S.ayahs.length) playIdx(S.playIdx + 1);
    else if (S.n < 114) { const next = S.n + 1; loadSurah(next).then(() => playIdx(0)); }
    else stopPlay();
  });
  au.addEventListener('error', () => { if (S.playing && au.getAttribute('src')) { toast(tt('verseAudioFail')); stopPlay(); } });

  /* ---------- Défilement automatique ---------- */
  let raf = 0, last = 0, acc = 0;
  function step(ts) {
    if (!S.auto) return;
    if (!last) last = ts;
    acc += S.speed * 10 * (ts - last) / 1000; last = ts;
    const px = Math.floor(acc);
    if (px >= 1) { window.scrollBy(0, px); acc -= px; }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) { stopAuto(); return; }
    raf = requestAnimationFrame(step);
  }
  function startAuto() { S.auto = true; last = 0; acc = 0; $('#mAuto').classList.add('on'); $('#mAutoGo').textContent = '⏸'; raf = requestAnimationFrame(step); }
  function pauseAuto() { S.auto = false; cancelAnimationFrame(raf); $('#mAutoGo').textContent = '▶'; }
  function stopAuto() { pauseAuto(); $('#mAuto').classList.remove('on'); }
  function setSpeed(d) { S.speed = Math.min(15, Math.max(1, S.speed + d)); store.set('m_speed', S.speed); $('#mAutoLb').textContent = tt('speed', S.speed); }

  /* ---------- Partage ---------- */
  async function share() {
    const k = S.sel >= 0 ? S.sel : (S.playIdx >= 0 ? S.playIdx : 0), a = S.ayahs[k]; if (!a) return;
    const s = S.surahs[S.n - 1] || {};
    const txt = `${a.t} ﴿${arDigits(a.i)}﴾\n${S.tr[k] ? S.tr[k] + '\n' : ''}— ${surahName(s)} ${S.n}:${a.i}\nRiamo Quran`;
    if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(txt); toast(tt('copied')); } catch (e) { toast(tt('shareFail')); }
  }

  /* ---------- Boutons ---------- */
  tap($('#mPlay'), togglePlay);
  $('#mMarks').addEventListener('click', showBookmarks);
  $('#mAutoBtn').addEventListener('click', () => { S.auto ? stopAuto() : startAuto(); });
  $('#mShare').addEventListener('click', share);
  $('#mTr').addEventListener('click', () => {
    S.showTr = !S.showTr; store.set('m_showTr', S.showTr); render();
    if (S.sel >= 0) setTimeout(() => scrollToAyah(S.sel), 50);
  });
  $('#mMore').addEventListener('click', showMore);
  $('#mJuz').addEventListener('click', () => S.surahs.length && pickJuz());
  $('#mSurah').addEventListener('click', () => S.surahs.length && pickSurah());
  $('#mAutoGo').addEventListener('click', () => { S.auto ? pauseAuto() : startAuto(); });
  $('#mAutoPlus').addEventListener('click', () => setSpeed(1));
  $('#mAutoMinus').addEventListener('click', () => setSpeed(-1));
  $('#mAutoX').addEventListener('click', stopAuto);
  $('#mAutoLb').textContent = tt('speed', S.speed);
  setPlayIcon();
  $('#mSurah').textContent = tt('surahWord'); $('#mText').textContent = tt('loading');

  /* ---------- Ouverture de l'onglet ---------- */
  async function init() {
    if (S.ready) return;
    const box = $('#mText'); box.className = 'm-paper'; box.textContent = tt('loadingQuran');
    try { await loadSurahs(); } catch (e) {
      box.textContent = '';
      box.append(el('p', null, tt('listFail')));
      const b = el('button', 'btn outline', tt('retry')); b.addEventListener('click', init); box.append(b);
      return;
    }
    S.ready = true;
    const last = store.get('m_last', { n: 1, a: 1 });
    loadSurah(last.n, last.a);
  }

  document.addEventListener('riamo:language', () => {
    $('#mAutoLb').textContent = tt('speed', S.speed); setPlayIcon();
    if (!S.ready) { $('#mSurah').textContent = tt('surahWord'); $('#mText').textContent = tt('loading'); return; }
    if (store.get('m_lang', null) === null && appLang() !== S.lang) {       // suit la langue de l'appli tant qu'aucun choix manuel
      S.lang = appLang();
      if (S.showTr) { loadSurah(S.n, S.sel + 1 || undefined); return; }
    }
    render(); updateHead();
  });

  document.addEventListener('panelchange', e => {
    const on = e.detail === 'panel-mushaf';
    document.body.classList.toggle('mushaf-on', on);
    if (on) init();
    else { if (S.playing) { au.pause(); S.playing = false; mark(); setPlayIcon(); } stopAuto(); closeSheet(); }
  });
})();
