# Riamo Quran — version enrichie

## Contenu
- `index.html` : interface et six onglets.
- `style.css` : styles responsive, TV et espacement du badge Netlify.
- `app.js` : horaires, géolocalisation, mosquées et radios (code d'origine).
- `mushaf.js` : lecture du Coran, traductions, récitations et signets (code d'origine).
- `adhkar.js` : invocations et compteur sauvegardé localement.
- `tv.js` : lecteur TV HLS, plein écran et modes « Remplir / Ajuster ».
- `i18n.js` : sélecteur de langue FR / EN / ES / TR / DE / ID / **AR** (interface de droite à gauche en arabe), ~145 libellés traduits. Langue détectée automatiquement au premier lancement.
- `adhkar-i18n.js` : traductions de sens de tous les adhkar (EN / ES / TR / DE / ID ; en arabe, texte arabe seul avec intitulé court).
- `about.html`, `privacy.html` : pages d'information.

## Déploiement Netlify
1. Décompresse `riamo-quran-complet.zip`.
2. Ouvre Netlify et sélectionne ton site.
3. Va dans **Deploys** puis dépose le dossier du projet (ou son contenu) dans la zone de déploiement manuel.
4. Ouvre l'adresse du site et teste les onglets sur téléphone.

## À personnaliser avant publication
- Dans `about.html`, remplace `TON_COMPTE` par les vrais comptes de réseaux sociaux.
- Dans `privacy.html`, remplace `TON_EMAIL@exemple.com` par une adresse de contact réelle.
- Vérifie les flux radio / TV dans ton pays : les flux externes peuvent être modifiés, indisponibles ou soumis à des restrictions CORS / géographiques.

## Notes techniques
- Les fichiers JavaScript ont été vérifiés avec `node --check`.
- Le projet est un site statique : aucun serveur ni installation Termux n'est nécessaire.
- Les horaires, la recherche de villes, les mosquées, le Coran, les radios et les flux TV dépendent de services tiers et d'une connexion Internet.
- Le sélecteur couvre sept langues. Les traductions des adhkar sont des traductions de sens non officielles : fais-les relire par un locuteur natif avant une large diffusion.
- `about.html` et `privacy.html` restent en français.

## Installation comme application (PWA) et audio en arrière-plan
- `manifest.webmanifest`, `sw.js`, `icons/` : l'app s'installe depuis Chrome (« Ajouter à l'écran d'accueil ») et s'ouvre hors navigateur.
- `background.js` : enregistre le service worker et garde l'écran allumé uniquement pendant la TV.
- Media Session : la radio et la récitation du Mushaf affichent leurs commandes sur l'écran verrouillé.
- Pour un vrai fichier APK : pwabuilder.com (à partir de l'adresse Netlify) ou Android Studio avec un service au premier plan.
- `captures/` : 2 visuels de présentation (données d'exemple).

## Publier sur GitHub + Cloudflare Pages (riamoquran.pages.dev)
1. GitHub : crée un dépôt `riamoquran`, puis envoie tous les fichiers de ce dossier à la racine.
2. Cloudflare : Workers & Pages → Create → Pages → Connect to Git → choisis le dépôt.
   Framework : None · Build command : (vide) · Output directory : `/` (racine).
3. Nom du projet `riamoquran` → adresse `riamoquran.pages.dev` (si le nom est libre).
4. Monetag : ajoute ce site dans ton compte, puis colle `src` et `zone` dans `ads.js`. Un bandeau de consentement s'affiche avant tout chargement publicitaire.
5. Mets ton vrai e-mail dans `privacy.html` (il reste `TON_EMAIL@exemple.com`).

## APK Android (lecture audio écran verrouillé)
Le dossier `android/` est une application Android native (WebView + service de lecture au premier plan).
1. Mets tous les fichiers sur GitHub (dont `.github/workflows/build-apk.yml`).
2. Onglet **Actions** → **Build APK** → **Run workflow**.
3. Quand c'est vert, ouvre l'exécution et télécharge l'artefact `riamo-quran-apk` (zip contenant `app-debug.apk`), puis installe-le (autoriser les sources inconnues).
L'adresse du site chargé est dans `android/app/build.gradle` (`SITE_URL`). Non testé sur un vrai téléphone.
