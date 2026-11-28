'use strict';

/* =========================================================
   ADHKAR - invocations du matin, du soir, après la prière...
   Avec compteur à toucher (sauvegardé par jour)
   ========================================================= */
(function () {
  const $ = s => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const tt = (...a) => window.RiamoI18n.t(...a);
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ----- Les textes ----- */
  const T = {
    kursi: { n: 1, ar: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ', fr: 'Ayat al-Kursi (Le Verset du Trône) — Sourate Al-Baqara, verset 255.' },
    ikhlas: { n: 3, ar: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ • ٱللَّهُ ٱلصَّمَدُ • لَمْ يَلِدْ وَلَمْ يُولَدْ • وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ', fr: 'Sourate Al-Ikhlas (Le Monothéisme pur) — 3 fois.' },
    falaq: { n: 3, ar: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ • مِن شَرِّ مَا خَلَقَ • وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ • وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ • وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', fr: 'Sourate Al-Falaq (L\'Aube naissante) — 3 fois.' },
    nas: { n: 3, ar: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ • مَلِكِ ٱلنَّاسِ • إِلَٰهِ ٱلنَّاسِ • مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ • ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ • مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ', fr: 'Sourate An-Nas (Les Hommes) — 3 fois.' },
    asbahna: { n: 1, ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', fr: 'Nous voici au matin, et la royauté appartient à Allah ; louange à Allah. Il n\'y a de divinité qu\'Allah, Seul, sans associé. À Lui la royauté, à Lui la louange, et Il est capable de toute chose.' },
    amsayna: { n: 1, ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', fr: 'Nous voici au soir, et la royauté appartient à Allah ; louange à Allah. Il n\'y a de divinité qu\'Allah, Seul, sans associé. À Lui la royauté, à Lui la louange, et Il est capable de toute chose.' },
    bikaAsbah: { n: 1, ar: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', fr: 'Ô Allah, c\'est par Toi que nous atteignons le matin et par Toi le soir ; par Toi nous vivons et par Toi nous mourons, et vers Toi est la résurrection.' },
    bikaAmsa: { n: 1, ar: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ', fr: 'Ô Allah, c\'est par Toi que nous atteignons le soir et par Toi le matin ; par Toi nous vivons et par Toi nous mourons, et vers Toi est le retour.' },
    sayyid: { n: 1, ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', fr: 'Sayyid al-istighfar. Ô Allah, Tu es mon Seigneur, il n\'y a de divinité que Toi. Tu m\'as créé et je suis Ton serviteur, fidèle à mon engagement et à Ta promesse autant que je le peux. Je cherche refuge auprès de Toi contre le mal que j\'ai commis. Je reconnais Ton bienfait envers moi et je reconnais mon péché : pardonne-moi, car nul ne pardonne les péchés en dehors de Toi.' },
    rida: { n: 3, ar: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا', fr: 'Je suis satisfait d\'Allah comme Seigneur, de l\'Islam comme religion et de Muhammad ﷺ comme Prophète.' },
    bismillah: { n: 3, ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', fr: 'Au nom d\'Allah, avec le nom duquel rien sur terre ni dans le ciel ne peut nuire, et Il est l\'Audient, l\'Omniscient.' },
    subhan100: { n: 100, ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', fr: 'Gloire et louange à Allah.' },
    lailaha10: { n: 10, ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', fr: 'Il n\'y a de divinité qu\'Allah, Seul, sans associé. À Lui la royauté, à Lui la louange, et Il est capable de toute chose.' },
    istighfar100: { n: 100, ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', fr: 'Je demande pardon à Allah et je me repens à Lui.' },
    istighfar3: { n: 3, ar: 'أَسْتَغْفِرُ اللَّهَ', fr: 'Je demande pardon à Allah.' },
    salam: { n: 1, ar: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', fr: 'Ô Allah, Tu es la Paix et de Toi vient la paix. Béni sois-Tu, Ô Détenteur de la Majesté et de la Générosité.' },
    sub33: { n: 33, ar: 'سُبْحَانَ اللَّهِ', fr: 'Gloire à Allah.' },
    hamd33: { n: 33, ar: 'الْحَمْدُ لِلَّهِ', fr: 'Louange à Allah.' },
    akbar34: { n: 34, ar: 'اللَّهُ أَكْبَرُ', fr: 'Allah est le Plus Grand.' },
    falaq1: { n: 1, ar: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ • مِن شَرِّ مَا خَلَقَ • وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ • وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ • وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', fr: 'Sourate Al-Falaq.' },
    nas1: { n: 1, ar: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ • مَلِكِ ٱلنَّاسِ • إِلَٰهِ ٱلنَّاسِ • مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ • ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ • مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ', fr: 'Sourate An-Nas.' },
    ikhlas1: { n: 1, ar: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ • ٱللَّهُ ٱلصَّمَدُ • لَمْ يَلِدْ وَلَمْ يُولَدْ • وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ', fr: 'Sourate Al-Ikhlas.' },
    bismika: { n: 1, ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', fr: 'C\'est en Ton nom, Ô Allah, que je meurs et que je vis.' },
    wake: { n: 1, ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', fr: 'Louange à Allah qui nous a redonné la vie après nous avoir fait mourir, et c\'est vers Lui la résurrection.' }
  };
  Object.keys(T).forEach(k => { T[k].k = k; });
  const c = (k, n) => Object.assign({}, T[k], n ? { n } : {});

  const CATS = [
    { id: 'matin', items: [c('kursi'), c('ikhlas'), c('falaq'), c('nas'), c('asbahna'), c('bikaAsbah'), c('sayyid'), c('rida'), c('bismillah'), c('subhan100'), c('lailaha10'), c('istighfar100')] },
    { id: 'soir', items: [c('kursi'), c('ikhlas'), c('falaq'), c('nas'), c('amsayna'), c('bikaAmsa'), c('sayyid'), c('rida'), c('bismillah'), c('subhan100'), c('lailaha10'), c('istighfar100')] },
    { id: 'priere', items: [c('istighfar3'), c('salam'), c('kursi'), c('sub33'), c('hamd33'), c('akbar34'), c('lailaha10', 1)] },
    { id: 'sommeil', items: [c('kursi'), c('ikhlas1'), c('falaq1'), c('nas1'), c('bismika'), c('sub33'), c('hamd33'), c('akbar34')] },
    { id: 'reveil', items: [c('wake')] },
    { id: 'tasbih', free: true }
  ];

  const today = () => new Date().toISOString().slice(0, 10);
  let cur = CATS[0];

  function key(cat) { return 'adh_' + cat.id + '_' + today(); }

  function render() {
    const chips = $('#adhChips'), list = $('#adhList');
    chips.textContent = '';
    CATS.forEach(cat => {
      const b = el('button', 'chip' + (cat === cur ? ' active' : ''), tt('cat_' + cat.id));
      b.addEventListener('click', () => { cur = cat; render(); window.scrollTo({ top: 0 }); });
      chips.append(b);
    });
    list.textContent = '';
    if (cur.free) { renderFree(list); return; }

    const counts = store.get(key(cur), []);
    let done = 0;
    cur.items.forEach((it, i) => { if ((counts[i] || 0) >= it.n) done++; });

    const prog = el('div', 'adh-prog');
    prog.append(el('span', null, tt('progress', done, cur.items.length)));
    const bar = el('div', 'adh-bar'), fill = el('div', 'adh-fill'); fill.style.width = Math.round(done / cur.items.length * 100) + '%';
    bar.append(fill); prog.append(bar);
    const rs = el('button', 'btn outline', tt('restart'));
    rs.addEventListener('click', () => { store.set(key(cur), []); render(); });
    prog.append(rs); list.append(prog);

    cur.items.forEach((it, i) => {
      const n = counts[i] || 0, fin = n >= it.n;
      const card = el('div', 'adh-card' + (fin ? ' done' : ''));
      card.append(el('div', 'adh-ar', it.ar));
      const tr = window.RiamoAdhkarText ? window.RiamoAdhkarText(it.k) : null;
      const desc = tr == null ? it.fr : tr;           // null = français ; '' = arabe, texte seul
      if (desc) card.append(el('div', 'adh-fr', desc));
      const btn = el('button', 'cnt-btn', fin ? tt('done') : tt('tap', n, it.n));
      btn.addEventListener('click', () => {
        const cs = store.get(key(cur), []);
        if ((cs[i] || 0) >= it.n) return;
        cs[i] = (cs[i] || 0) + 1; store.set(key(cur), cs);
        if (navigator.vibrate) navigator.vibrate(cs[i] >= it.n ? [30, 40, 30] : 15);
        const scrollY = window.scrollY; render(); window.scrollTo({ top: scrollY });
      });
      card.append(btn); list.append(card);
    });
    list.append(el('p', 'small muted', tt('adhSource') + (tt('adhTrNote') && window.RiamoI18n.current() !== 'ar' ? ' ' + tt('adhTrNote') : '')));
  }

  function renderFree(list) {
    const k = 'adh_free'; let n = store.get(k, 0), goal = store.get('adh_goal', 33);
    const card = el('div', 'adh-card');
    const big = el('div', 'tasbih-n', String(n));
    const lab = el('div', 'adh-fr', tt('goal', goal));
    const go = el('button', 'cnt-btn tasbih-go', '＋');
    go.addEventListener('click', () => {
      n++; store.set(k, n); big.textContent = n;
      if (navigator.vibrate) navigator.vibrate(n % goal === 0 ? [40, 40, 40] : 12);
    });
    const goals = el('div', 'tasbih-goals');
    [33, 99, 100].forEach(g => {
      const b = el('button', 'chip' + (g === goal ? ' active' : ''), String(g));
      b.addEventListener('click', () => { store.set('adh_goal', g); render(); });
      goals.append(b);
    });
    const rs = el('button', 'btn outline', tt('resetZero'));
    rs.addEventListener('click', () => { store.set(k, 0); render(); });
    card.append(big, lab, goals, go, rs); list.append(card);
  }

  document.addEventListener('riamo:language', () => render());
  document.addEventListener('panelchange', e => { if (e.detail === 'panel-adhkar') render(); });
})();
