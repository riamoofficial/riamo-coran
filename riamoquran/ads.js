'use strict';
/* Publicité Monetag — DÉSACTIVÉE tant que `src` est vide.
   1) Crée ton compte sur monetag.com, ajoute riamoquran.pages.dev et fais valider le site.
   2) Monetag te donne une balise <script src="…" data-zone="…">. Recopie ses deux valeurs ci-dessous.
   Conseil : choisis des formats discrets (bannière / native). Les pop-ups et pages intrusives
   dérangent la lecture du Coran et peuvent faire fuir les utilisateurs. */
const RIAMO_ADS = {
  src: '',      // ex. 'https://…/tag.min.js' (adresse du script fournie par Monetag)
  zone: ''      // ex. '1234567' (numéro de zone fourni par Monetag)
};
(function () {
  if (!RIAMO_ADS.src) return;
  const CONSENT = 'rq_ads_consent';
  const get = () => { try { return localStorage.getItem(CONSENT); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(CONSENT, v); } catch (e) {} };
  function load() {
    const s = document.createElement('script');
    s.src = RIAMO_ADS.src; s.async = true; s.setAttribute('data-cfasync', 'false');
    if (RIAMO_ADS.zone) s.setAttribute('data-zone', RIAMO_ADS.zone);
    document.head.append(s);
  }
  function ask() {                       // bandeau de consentement (RGPD)
    const t = k => window.RiamoI18n.t(k);
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:60;background:#0d1117;border:1px solid #e6b422;border-radius:14px;padding:12px;color:#f2f2f2;font-size:14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap';
    const p = document.createElement('span'); p.style.flex = '1 1 200px'; p.textContent = t('adsConsent');
    const ok = document.createElement('button'); ok.className = 'btn yellow'; ok.textContent = t('adsAccept');
    const no = document.createElement('button'); no.className = 'btn outline'; no.textContent = t('adsRefuse');
    ok.onclick = () => { set('1'); bar.remove(); load(); };
    no.onclick = () => { set('0'); bar.remove(); };
    bar.append(p, ok, no); document.body.append(bar);
  }
  const c = get();
  if (c === '1') load(); else if (c === null) ask();
})();
