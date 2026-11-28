'use strict';
/* Installation (PWA) + écran allumé pendant la TV. L’audio en arrière-plan est géré
   par la Media Session (app.js pour la radio, mushaf.js pour la récitation). */
(function () {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  // Garde l’écran allumé seulement pendant la lecture vidéo (TV), jamais pour l’audio.
  let lock = null;
  async function hold() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) {} }
  function free() { try { if (lock) lock.release(); } catch (e) {} lock = null; }
  const v = document.getElementById('tvVideo');
  if (v) { v.addEventListener('playing', hold); ['pause', 'ended', 'emptied'].forEach(ev => v.addEventListener(ev, free)); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && v && !v.paused) hold(); });
})();

/* Dans l'APK Android : prévient l'application quand un son/une vidéo joue, pour activer le service
   de lecture au premier plan (l'audio continue écran verrouillé). Sans effet dans un navigateur. */
(function () {
  if (!window.RiamoAndroid) return;
  const playing = new Set(); let timer = null;
  function report() {
    clearTimeout(timer);
    if (playing.size) window.RiamoAndroid.setPlaying(true);
    else timer = setTimeout(() => window.RiamoAndroid.setPlaying(false), 5000);   // tolère l'enchaînement des versets
  }
  function watch(el) {
    if (el.__rq) return; el.__rq = 1;
    el.addEventListener('playing', () => { playing.add(el); report(); });
    ['pause', 'ended', 'emptied', 'error'].forEach(ev => el.addEventListener(ev, () => { playing.delete(el); report(); }));
  }
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { watch(this); return orig.apply(this, arguments); };
})();
