'use strict';
/* Riamo Quran — interface multilingue : FR / EN / ES / TR / DE / ID / AR.
   Chaque clé = [fr, en, es, tr, de, id, ar]. {0} {1} {2} = paramètres.
   Les textes religieux arabes (Coran, invocations) ne sont jamais modifiés. */
(function () {
  const LANGS = ['fr', 'en', 'es', 'tr', 'de', 'id', 'ar'];
  const NAMES = { fr: 'Français', en: 'English', es: 'Español', tr: 'Türkçe', de: 'Deutsch', id: 'Indonesia', ar: 'العربية' };
  const LOCALE = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', tr: 'tr-TR', de: 'de-DE', id: 'id-ID', ar: 'ar-u-nu-latn' };

  const K = {
    /* onglets */
    prayer: ['Prières', 'Prayer', 'Oraciones', 'Namaz', 'Gebet', 'Salat', 'الصلاة'],
    mosques: ['Mosquées', 'Mosques', 'Mezquitas', 'Camiler', 'Moscheen', 'Masjid', 'المساجد'],
    radio: ['Radio', 'Radio', 'Radio', 'Radyo', 'Radio', 'Radio', 'الإذاعة'],
    mushaf: ['Mushaf', 'Quran', 'Corán', 'Kur’an', 'Koran', 'Al-Qur’an', 'المصحف'],
    adhkar: ['Adhkar', 'Dhikr', 'Adhkar', 'Zikirler', 'Adhkar', 'Dzikir', 'الأذكار'],
    tv: ['TV', 'TV', 'TV', 'TV', 'TV', 'TV', 'التلفاز'],
    language: ['Langue', 'Language', 'Idioma', 'Dil', 'Sprache', 'Bahasa', 'اللغة'],
    about: ['À propos de nous', 'About us', 'Acerca de nosotros', 'Hakkımızda', 'Über uns', 'Tentang kami', 'من نحن'],
    privacy: ['Confidentialité & politique', 'Privacy & policy', 'Privacidad y política', 'Gizlilik ve politika', 'Datenschutz & Richtlinien', 'Privasi & kebijakan', 'الخصوصية والسياسة'],

    /* prières */
    prayerTitle: ['HEURES DE PRIÈRE', 'PRAYER TIMES', 'HORARIOS DE ORACIÓN', 'NAMAZ VAKİTLERİ', 'GEBETSZEITEN', 'WAKTU SALAT', 'مواقيت الصلاة'],
    locating: ['Localisation…', 'Locating…', 'Localizando…', 'Konum aranıyor…', 'Standort wird ermittelt…', 'Mencari lokasi…', 'جارٍ تحديد الموقع…'],
    changeCity: ['Changer de ville', 'Change city', 'Cambiar ciudad', 'Şehri değiştir', 'Stadt ändern', 'Ganti kota', 'تغيير المدينة'],
    gpsTitle: ['Utiliser ma position GPS', 'Use my GPS location', 'Usar mi ubicación GPS', 'GPS konumumu kullan', 'Meinen GPS-Standort verwenden', 'Gunakan lokasi GPS saya', 'استخدم موقعي (GPS)'],
    methodAria: ['Méthode de calcul', 'Calculation method', 'Método de cálculo', 'Hesaplama yöntemi', 'Berechnungsmethode', 'Metode perhitungan', 'طريقة الحساب'],
    m12: ['UOIF (France)', 'UOIF (France)', 'UOIF (Francia)', 'UOIF (Fransa)', 'UOIF (Frankreich)', 'UOIF (Prancis)', 'اتحاد المنظمات الإسلامية (فرنسا)'],
    m21: ['Maroc', 'Morocco', 'Marruecos', 'Fas', 'Marokko', 'Maroko', 'المغرب'],
    m4: ['Umm al-Qura (Arabie saoudite)', 'Umm al-Qura (Saudi Arabia)', 'Umm al-Qura (Arabia Saudita)', 'Ümmü’l-Kurâ (Suudi Arabistan)', 'Umm al-Qura (Saudi-Arabien)', 'Umm al-Qura (Arab Saudi)', 'أم القرى (السعودية)'],
    m3: ['Ligue islamique mondiale', 'Muslim World League', 'Liga Islámica Mundial', 'Dünya İslam Birliği', 'Islamische Weltliga', 'Liga Muslim Dunia', 'رابطة العالم الإسلامي'],
    m5: ['Égypte', 'Egypt', 'Egipto', 'Mısır', 'Ägypten', 'Mesir', 'مصر'],
    next: ['PROCHAINE PRIÈRE', 'NEXT PRAYER', 'PRÓXIMA ORACIÓN', 'SONRAKİ NAMAZ', 'NÄCHSTES GEBET', 'SALAT BERIKUTNYA', 'الصلاة القادمة'],
    today: ['Horaires du jour', 'Today’s prayer times', 'Horarios de hoy', 'Bugünün namaz vakitleri', 'Heutige Gebetszeiten', 'Waktu salat hari ini', 'مواقيت اليوم'],
    Fajr: ['Fajr', 'Fajr', 'Fajr', 'Sabah', 'Fajr', 'Subuh', 'الفجر'],
    Sunrise: ['Lever du soleil', 'Sunrise', 'Amanecer', 'Güneş', 'Sonnenaufgang', 'Terbit', 'الشروق'],
    Dhuhr: ['Dhouhr', 'Dhuhr', 'Dhuhr', 'Öğle', 'Dhuhr', 'Zuhur', 'الظهر'],
    Asr: ['Asr', 'Asr', 'Asr', 'İkindi', 'Asr', 'Asar', 'العصر'],
    Maghrib: ['Maghreb', 'Maghrib', 'Maghrib', 'Akşam', 'Maghrib', 'Magrib', 'المغرب'],
    Isha: ['Icha', 'Isha', 'Isha', 'Yatsı', 'Isha', 'Isya', 'العشاء'],
    inTime: ['dans {0}h {1}m {2}s', 'in {0}h {1}m {2}s', 'en {0}h {1}m {2}s', '{0}sa {1}dk {2}sn sonra', 'in {0} Std {1} Min {2} Sek', 'dalam {0}j {1}m {2}d', 'بعد {0}س {1}د {2}ث'],
    hijriSuffix: ['H', 'H', 'H', 'H', 'H', 'H', 'هـ'],
    gpsNA: ['GPS indisponible : utilise « Changer de ville ».', 'GPS unavailable: use “Change city”.', 'GPS no disponible: usa «Cambiar ciudad».', 'GPS kullanılamıyor: «Şehri değiştir» seçeneğini kullan.', 'GPS nicht verfügbar: nutze „Stadt ändern“.', 'GPS tidak tersedia: gunakan “Ganti kota”.', 'نظام GPS غير متاح: استخدم «تغيير المدينة».'],
    gpsLocating: ['Localisation GPS en cours…', 'Getting GPS location…', 'Obteniendo ubicación GPS…', 'GPS konumu alınıyor…', 'GPS-Standort wird ermittelt…', 'Mengambil lokasi GPS…', 'جارٍ تحديد موقعك عبر GPS…'],
    gpsDenied: ['GPS refusé : autorise la localisation dans les réglages du navigateur, ou choisis une ville.', 'GPS denied: allow location in your browser settings, or choose a city.', 'GPS denegado: permite la ubicación en los ajustes del navegador o elige una ciudad.', 'GPS reddedildi: tarayıcı ayarlarından konuma izin ver veya bir şehir seç.', 'GPS verweigert: erlaube den Standort in den Browsereinstellungen oder wähle eine Stadt.', 'GPS ditolak: izinkan lokasi di pengaturan browser, atau pilih kota.', 'تم رفض GPS: اسمح بالوصول إلى الموقع من إعدادات المتصفح أو اختر مدينة.'],
    gpsFail: ['Position introuvable. Réessaie ou choisis une ville.', 'Location not found. Try again or choose a city.', 'Ubicación no encontrada. Inténtalo de nuevo o elige una ciudad.', 'Konum bulunamadı. Tekrar dene veya bir şehir seç.', 'Standort nicht gefunden. Versuche es erneut oder wähle eine Stadt.', 'Lokasi tidak ditemukan. Coba lagi atau pilih kota.', 'تعذّر تحديد الموقع. أعد المحاولة أو اختر مدينة.'],
    myPos: ['Ma position', 'My location', 'Mi ubicación', 'Konumum', 'Mein Standort', 'Lokasi saya', 'موقعي'],
    cityPrompt: ['Nom de la ville (ex : Paris, Casablanca, La Mecque) :', 'City name (e.g. Paris, Casablanca, Mecca):', 'Nombre de la ciudad (p. ej.: París, Casablanca, La Meca):', 'Şehir adı (örn. Paris, Kazablanka, Mekke):', 'Name der Stadt (z. B. Paris, Casablanca, Mekka):', 'Nama kota (mis. Paris, Casablanca, Makkah):', 'اسم المدينة (مثال: باريس، الدار البيضاء، مكة المكرمة):'],
    citySearching: ['Recherche de la ville…', 'Searching for the city…', 'Buscando la ciudad…', 'Şehir aranıyor…', 'Stadt wird gesucht…', 'Mencari kota…', 'جارٍ البحث عن المدينة…'],
    cityNotFound: ['Ville introuvable.', 'City not found.', 'Ciudad no encontrada.', 'Şehir bulunamadı.', 'Stadt nicht gefunden.', 'Kota tidak ditemukan.', 'لم يتم العثور على المدينة.'],
    netError: ['Erreur réseau.', 'Network error.', 'Error de red.', 'Ağ hatası.', 'Netzwerkfehler.', 'Kesalahan jaringan.', 'خطأ في الاتصال.'],
    timesFail: ['Impossible de charger les horaires (réseau).', 'Unable to load prayer times (network).', 'No se pudieron cargar los horarios (red).', 'Namaz vakitleri yüklenemedi (ağ).', 'Gebetszeiten konnten nicht geladen werden (Netzwerk).', 'Gagal memuat waktu salat (jaringan).', 'تعذّر تحميل المواقيت (الشبكة).'],

    /* mosquées */
    nearMosques: ['Mosquées à proximité', 'Nearby mosques', 'Mezquitas cercanas', 'Yakındaki camiler', 'Moscheen in der Nähe', 'Masjid terdekat', 'المساجد القريبة'],
    radius: ['Rayon {0} km', 'Radius {0} km', 'Radio {0} km', 'Yarıçap {0} km', 'Radius {0} km', 'Radius {0} km', 'النطاق {0} كم'],
    radiusAria: ['Rayon de recherche', 'Search radius', 'Radio de búsqueda', 'Arama yarıçapı', 'Suchradius', 'Radius pencarian', 'نطاق البحث'],
    refresh: ['Actualiser', 'Refresh', 'Actualizar', 'Yenile', 'Aktualisieren', 'Perbarui', 'تحديث'],
    mosqHint: ['Active la localisation pour voir les mosquées.', 'Enable location to see mosques.', 'Activa la ubicación para ver las mezquitas.', 'Camileri görmek için konumu etkinleştir.', 'Aktiviere den Standort, um Moscheen zu sehen.', 'Aktifkan lokasi untuk melihat masjid.', 'فعّل الموقع لعرض المساجد.'],
    mosqNeedLoc: ['Active d’abord la localisation (onglet Prières).', 'Enable location first (Prayer tab).', 'Activa primero la ubicación (pestaña Oraciones).', 'Önce konumu etkinleştir (Namaz sekmesi).', 'Aktiviere zuerst den Standort (Tab Gebet).', 'Aktifkan lokasi terlebih dahulu (tab Salat).', 'فعّل الموقع أولاً (تبويب الصلاة).'],
    mosqSearching: ['Recherche des mosquées… (jusqu’à 20 secondes)', 'Searching for mosques… (up to 20 seconds)', 'Buscando mezquitas… (hasta 20 segundos)', 'Camiler aranıyor… (en fazla 20 saniye)', 'Moscheen werden gesucht … (bis zu 20 Sekunden)', 'Mencari masjid… (hingga 20 detik)', 'جارٍ البحث عن المساجد… (حتى 20 ثانية)'],
    mosqNone: ['Aucune mosquée trouvée : augmente le rayon.', 'No mosque found: increase the radius.', 'No se encontró ninguna mezquita: aumenta el radio.', 'Cami bulunamadı: yarıçapı artır.', 'Keine Moschee gefunden: Vergrößere den Radius.', 'Masjid tidak ditemukan: perbesar radius.', 'لم يتم العثور على مسجد: وسّع النطاق.'],
    mosqDefault: ['Mosquée', 'Mosque', 'Mezquita', 'Cami', 'Moschee', 'Masjid', 'مسجد'],
    route: ['Itinéraire →', 'Directions →', 'Cómo llegar →', 'Yol tarifi →', 'Route →', 'Rute →', 'الاتجاهات ←'],
    mapsDown: ['Le service de cartes ne répond pas pour le moment.', 'The map service is not responding right now.', 'El servicio de mapas no responde por ahora.', 'Harita servisi şu anda yanıt vermiyor.', 'Der Kartendienst antwortet derzeit nicht.', 'Layanan peta sedang tidak merespons.', 'خدمة الخرائط لا تستجيب حالياً.'],
    mapsBtn: ['🗺️ Chercher dans Google Maps', '🗺️ Search in Google Maps', '🗺️ Buscar en Google Maps', '🗺️ Google Haritalar’da ara', '🗺️ In Google Maps suchen', '🗺️ Cari di Google Maps', '🗺️ البحث في خرائط جوجل'],
    mapsQuery: ['mosquée', 'mosque', 'mezquita', 'cami', 'moschee', 'masjid', 'مسجد'],
    retry: ['Réessayer', 'Retry', 'Reintentar', 'Tekrar dene', 'Erneut versuchen', 'Coba lagi', 'إعادة المحاولة'],

    /* radio */
    radioTitle: ['Radio du Coran', 'Quran radio', 'Radio del Corán', 'Kur’an radyosu', 'Koran-Radio', 'Radio Al-Qur’an', 'إذاعة القرآن الكريم'],
    liveTab: ['Live directs', 'Live', 'En directo', 'Canlı', 'Live', 'Siaran langsung', 'البث المباشر'],
    libTab: ['Bibliothèque', 'Library', 'Biblioteca', 'Kütüphane', 'Bibliothek', 'Pustaka', 'المكتبة'],
    countryTab: ['Par pays', 'By country', 'Por país', 'Ülkeye göre', 'Nach Land', 'Per negara', 'حسب الدولة'],
    cMA: ['🇲🇦 Maroc', '🇲🇦 Morocco', '🇲🇦 Marruecos', '🇲🇦 Fas', '🇲🇦 Marokko', '🇲🇦 Maroko', '🇲🇦 المغرب'],
    cSA: ['🇸🇦 Arabie saoudite', '🇸🇦 Saudi Arabia', '🇸🇦 Arabia Saudita', '🇸🇦 Suudi Arabistan', '🇸🇦 Saudi-Arabien', '🇸🇦 Arab Saudi', '🇸🇦 السعودية'],
    cEG: ['🇪🇬 Égypte', '🇪🇬 Egypt', '🇪🇬 Egipto', '🇪🇬 Mısır', '🇪🇬 Ägypten', '🇪🇬 Mesir', '🇪🇬 مصر'],
    cALL: ['🌍 Toutes', '🌍 All', '🌍 Todas', '🌍 Tümü', '🌍 Alle', '🌍 Semua', '🌍 الكل'],
    loadingRadios: ['Chargement des radios…', 'Loading radios…', 'Cargando radios…', 'Radyolar yükleniyor…', 'Radios werden geladen …', 'Memuat radio…', 'جارٍ تحميل الإذاعات…'],
    noRadio: ['Aucune radio trouvée (annuaire indisponible ?). Essaie « Toutes » ou réessaie dans un instant.', 'No radio found (directory unavailable?). Try “All” or retry in a moment.', 'No se encontró ninguna radio (¿directorio no disponible?). Prueba «Todas» o reinténtalo en un momento.', 'Radyo bulunamadı (dizin kullanılamıyor olabilir). «Tümü» seçeneğini dene veya birazdan tekrar dene.', 'Kein Radio gefunden (Verzeichnis nicht erreichbar?). Versuche „Alle“ oder probiere es gleich nochmal.', 'Radio tidak ditemukan (direktori tidak tersedia?). Coba “Semua” atau ulangi sebentar lagi.', 'لم يتم العثور على إذاعة (الدليل غير متاح؟). جرّب «الكل» أو أعد المحاولة بعد قليل.'],
    officialPlayer: ['Lecteur officiel', 'Official player', 'Reproductor oficial', 'Resmî oynatıcı', 'Offizieller Player', 'Pemutar resmi', 'المشغّل الرسمي'],
    openOfficial: ['Ouvrir la page officielle', 'Open the official page', 'Abrir la página oficial', 'Resmî sayfayı aç', 'Offizielle Seite öffnen', 'Buka halaman resmi', 'فتح الصفحة الرسمية'],
    noLink: ['⚠ Lien audio introuvable pour cette radio.', '⚠ Audio link not found for this radio.', '⚠ Enlace de audio no encontrado para esta radio.', '⚠ Bu radyo için ses bağlantısı bulunamadı.', '⚠ Audio-Link für dieses Radio nicht gefunden.', '⚠ Tautan audio untuk radio ini tidak ditemukan.', '⚠ لم يتم العثور على رابط صوتي لهذه الإذاعة.'],
    openSite: [' Ouvrir le site officiel', ' Open the official site', ' Abrir el sitio oficial', ' Resmî siteyi aç', ' Offizielle Website öffnen', ' Buka situs resmi', ' فتح الموقع الرسمي'],
    blocked: ['Lien direct bloqué : appuie sur ▶ dans le lecteur officiel (en bas de la liste).', 'Direct link blocked: press ▶ in the official player (below the list).', 'Enlace directo bloqueado: pulsa ▶ en el reproductor oficial (al final de la lista).', 'Doğrudan bağlantı engellendi: resmî oynatıcıda ▶ düğmesine bas (listenin altında).', 'Direktlink blockiert: Tippe im offiziellen Player auf ▶ (unter der Liste).', 'Tautan langsung diblokir: tekan ▶ di pemutar resmi (di bawah daftar).', 'الرابط المباشر محظور: اضغط ▶ في المشغّل الرسمي (أسفل القائمة).'],
    cantPlay: ['⚠ Impossible de lire cette radio. Essaie une autre.', '⚠ Unable to play this radio. Try another one.', '⚠ No se puede reproducir esta radio. Prueba otra.', '⚠ Bu radyo oynatılamıyor. Başka birini dene.', '⚠ Dieses Radio kann nicht abgespielt werden. Versuche ein anderes.', '⚠ Radio ini tidak dapat diputar. Coba yang lain.', '⚠ تعذّر تشغيل هذه الإذاعة. جرّب أخرى.'],
    connecting: ['Connexion…', 'Connecting…', 'Conectando…', 'Bağlanıyor…', 'Verbinde …', 'Menyambungkan…', 'جارٍ الاتصال…'],
    playingNow: ['▶ En lecture : {0}', '▶ Now playing: {0}', '▶ Reproduciendo: {0}', '▶ Çalıyor: {0}', '▶ Läuft: {0}', '▶ Sedang diputar: {0}', '▶ قيد التشغيل: {0}'],
    tapAgain: ['Touche la radio une 2e fois pour lancer le son.', 'Tap the radio a second time to start the sound.', 'Toca la radio una segunda vez para iniciar el sonido.', 'Sesi başlatmak için radyoya ikinci kez dokun.', 'Tippe das Radio ein zweites Mal an, um den Ton zu starten.', 'Ketuk radio sekali lagi untuk memulai suara.', 'المس الإذاعة مرة ثانية لبدء الصوت.'],
    stop: ['Arrêter', 'Stop', 'Detener', 'Durdur', 'Stoppen', 'Hentikan', 'إيقاف'],
    close: ['Fermer', 'Close', 'Cerrar', 'Kapat', 'Schließen', 'Tutup', 'إغلاق'],

    /* mushaf */
    juz: ['JUZ {0}', 'JUZ {0}', 'JUZ {0}', 'CÜZ {0}', 'JUZ {0}', 'JUZ {0}', 'الجزء {0}'],
    juzWord: ['Juz', 'Juz', 'Juz', 'Cüz', 'Juz', 'Juz', 'الجزء'],
    surahWord: ['Sourate', 'Surah', 'Sura', 'Sure', 'Sure', 'Surah', 'السورة'],
    surahsTitle: ['Sourates', 'Surahs', 'Suras', 'Sureler', 'Suren', 'Surah', 'السور'],
    searchSurah: ['Rechercher une sourate…', 'Search a surah…', 'Buscar una sura…', 'Sure ara…', 'Sure suchen …', 'Cari surah…', 'ابحث عن سورة…'],
    versesCount: ['{0} versets', '{0} verses', '{0} aleyas', '{0} ayet', '{0} Verse', '{0} ayat', '{0} آية'],
    loading: ['Chargement…', 'Loading…', 'Cargando…', 'Yükleniyor…', 'Wird geladen …', 'Memuat…', 'جارٍ التحميل…'],
    loadingQuran: ['Chargement du Coran…', 'Loading the Quran…', 'Cargando el Corán…', 'Kur’an yükleniyor…', 'Koran wird geladen …', 'Memuat Al-Qur’an…', 'جارٍ تحميل المصحف…'],
    surahFail: ['Impossible de charger la sourate (réseau).', 'Unable to load the surah (network).', 'No se pudo cargar la sura (red).', 'Sure yüklenemedi (ağ).', 'Sure konnte nicht geladen werden (Netzwerk).', 'Gagal memuat surah (jaringan).', 'تعذّر تحميل السورة (الشبكة).'],
    listFail: ['Impossible de charger la liste des sourates (réseau).', 'Unable to load the list of surahs (network).', 'No se pudo cargar la lista de suras (red).', 'Sure listesi yüklenemedi (ağ).', 'Die Surenliste konnte nicht geladen werden (Netzwerk).', 'Gagal memuat daftar surah (jaringan).', 'تعذّر تحميل قائمة السور (الشبكة).'],
    trUnavailable: ['Traduction indisponible pour cette langue (texte arabe seul).', 'Translation unavailable for this language (Arabic text only).', 'Traducción no disponible para este idioma (solo texto árabe).', 'Bu dil için çeviri yok (yalnızca Arapça metin).', 'Übersetzung für diese Sprache nicht verfügbar (nur arabischer Text).', 'Terjemahan tidak tersedia untuk bahasa ini (hanya teks Arab).', 'الترجمة غير متاحة لهذه اللغة (النص العربي فقط).'],
    verse: ['verset', 'verse', 'aleya', 'ayet', 'Vers', 'ayat', 'الآية'],
    bkAdded: ['Signet ajouté : {0}', 'Bookmark added: {0}', 'Marcador añadido: {0}', 'Yer imi eklendi: {0}', 'Lesezeichen hinzugefügt: {0}', 'Penanda ditambahkan: {0}', 'تمت إضافة العلامة: {0}'],
    bkAdd: ['⭐ Ajouter le verset sélectionné', '⭐ Add the selected verse', '⭐ Añadir la aleya seleccionada', '⭐ Seçili ayeti ekle', '⭐ Ausgewählten Vers hinzufügen', '⭐ Tambahkan ayat terpilih', '⭐ إضافة الآية المحددة'],
    bkNone: ['Aucun signet. Touche un verset pour le sélectionner, puis ajoute-le.', 'No bookmarks. Tap a verse to select it, then add it.', 'Sin marcadores. Toca una aleya para seleccionarla y luego añádela.', 'Yer imi yok. Bir ayete dokunarak seç, sonra ekle.', 'Keine Lesezeichen. Tippe auf einen Vers, um ihn auszuwählen, und füge ihn dann hinzu.', 'Belum ada penanda. Ketuk ayat untuk memilihnya, lalu tambahkan.', 'لا توجد علامات. المس آية لتحديدها ثم أضفها.'],
    delete: ['Supprimer', 'Delete', 'Eliminar', 'Sil', 'Löschen', 'Hapus', 'حذف'],
    bookmarks: ['Signets', 'Bookmarks', 'Marcadores', 'Yer imleri', 'Lesezeichen', 'Penanda', 'العلامات'],
    moreTitle: ['Plus', 'More', 'Más', 'Daha fazla', 'Mehr', 'Lainnya', 'المزيد'],
    trLang: ['Langue de traduction', 'Translation language', 'Idioma de traducción', 'Çeviri dili', 'Übersetzungssprache', 'Bahasa terjemahan', 'لغة الترجمة'],
    reciter: ['Récitateur', 'Reciter', 'Recitador', 'Kâri', 'Rezitator', 'Qari', 'القارئ'],
    reciterChanged: ['Récitateur changé', 'Reciter changed', 'Recitador cambiado', 'Kâri değiştirildi', 'Rezitator geändert', 'Qari diganti', 'تم تغيير القارئ'],
    textSize: ['Taille du texte', 'Text size', 'Tamaño del texto', 'Metin boyutu', 'Textgröße', 'Ukuran teks', 'حجم الخط'],
    readTheme: ['Thème de lecture', 'Reading theme', 'Tema de lectura', 'Okuma teması', 'Lesemodus', 'Tema membaca', 'نمط القراءة'],
    paper: ['☀️ Papier', '☀️ Paper', '☀️ Papel', '☀️ Kâğıt', '☀️ Papier', '☀️ Kertas', '☀️ ورقي'],
    night: ['🌙 Nuit', '🌙 Night', '🌙 Noche', '🌙 Gece', '🌙 Nacht', '🌙 Malam', '🌙 ليلي'],
    credits: ['Texte et traductions : AlQuran.cloud · Audio : Islamic Network. Les coloriages Tajweed ne sont pas inclus.', 'Text and translations: AlQuran.cloud · Audio: Islamic Network. Tajweed colouring is not included.', 'Texto y traducciones: AlQuran.cloud · Audio: Islamic Network. No se incluye el coloreado del tayuid.', 'Metin ve çeviriler: AlQuran.cloud · Ses: Islamic Network. Tecvid renklendirmesi dahil değildir.', 'Text und Übersetzungen: AlQuran.cloud · Audio: Islamic Network. Die Tadschwid-Färbung ist nicht enthalten.', 'Teks dan terjemahan: AlQuran.cloud · Audio: Islamic Network. Pewarnaan tajwid tidak disertakan.', 'النص والترجمات: AlQuran.cloud · الصوت: Islamic Network. تلوين التجويد غير مضمّن.'],
    audioFail: ['Audio impossible (réseau ou récitateur). Essaie un autre récitateur dans « Plus ».', 'Audio unavailable (network or reciter). Try another reciter in “More”.', 'Audio no disponible (red o recitador). Prueba otro recitador en «Más».', 'Ses oynatılamadı (ağ veya kâri). «Daha fazla» bölümünden başka bir kâri dene.', 'Audio nicht verfügbar (Netzwerk oder Rezitator). Versuche einen anderen Rezitator unter „Mehr“.', 'Audio tidak tersedia (jaringan atau qari). Coba qari lain di “Lainnya”.', 'تعذّر تشغيل الصوت (الشبكة أو القارئ). جرّب قارئاً آخر من «المزيد».'],
    verseAudioFail: ['Audio indisponible pour ce verset.', 'Audio unavailable for this verse.', 'Audio no disponible para esta aleya.', 'Bu ayet için ses yok.', 'Audio für diesen Vers nicht verfügbar.', 'Audio tidak tersedia untuk ayat ini.', 'الصوت غير متاح لهذه الآية.'],
    playLb: ['Jouer', 'Play', 'Reproducir', 'Oynat', 'Abspielen', 'Putar', 'تشغيل'],
    pauseLb: ['Pause', 'Pause', 'Pausa', 'Duraklat', 'Pause', 'Jeda', 'إيقاف مؤقت'],
    scrollLb: ['Défilement', 'Auto-scroll', 'Desplazamiento', 'Kaydırma', 'Scrollen', 'Gulir', 'التمرير'],
    shareLb: ['Partager', 'Share', 'Compartir', 'Paylaş', 'Teilen', 'Bagikan', 'مشاركة'],
    translationLb: ['Traduction', 'Translation', 'Traducción', 'Çeviri', 'Übersetzung', 'Terjemahan', 'الترجمة'],
    speed: ['Vitesse {0}', 'Speed {0}', 'Velocidad {0}', 'Hız {0}', 'Tempo {0}', 'Kecepatan {0}', 'السرعة {0}'],
    autoAria: ['Lecture du défilement', 'Start scrolling', 'Iniciar desplazamiento', 'Kaydırmayı başlat', 'Scrollen starten', 'Mulai gulir', 'تشغيل التمرير'],
    fasterAria: ['Plus vite', 'Faster', 'Más rápido', 'Daha hızlı', 'Schneller', 'Lebih cepat', 'أسرع'],
    slowerAria: ['Moins vite', 'Slower', 'Más lento', 'Daha yavaş', 'Langsamer', 'Lebih lambat', 'أبطأ'],
    copied: ['Verset copié ✔', 'Verse copied ✔', 'Aleya copiada ✔', 'Ayet kopyalandı ✔', 'Vers kopiert ✔', 'Ayat disalin ✔', 'تم نسخ الآية ✔'],
    shareFail: ['Partage impossible', 'Unable to share', 'No se pudo compartir', 'Paylaşılamadı', 'Teilen nicht möglich', 'Gagal membagikan', 'تعذّرت المشاركة'],

    /* TV */
    quranTv: ['Télévision du Coran', 'Quran television', 'Televisión del Corán', 'Kur’an televizyonu', 'Koran-Fernsehen', 'Televisi Al-Qur’an', 'تلفاز القرآن الكريم'],
    fill: ['Remplir', 'Fill', 'Rellenar', 'Doldur', 'Füllen', 'Isi layar', 'ملء الإطار'],
    fit: ['Ajuster', 'Fit', 'Ajustar', 'Sığdır', 'Anpassen', 'Sesuaikan', 'ملاءمة'],
    quit: ['✕ Quitter', '✕ Exit', '✕ Salir', '✕ Çık', '✕ Beenden', '✕ Keluar', '✕ خروج'],
    fullscreen: ['⛶ Plein écran', '⛶ Full screen', '⛶ Pantalla completa', '⛶ Tam ekran', '⛶ Vollbild', '⛶ Layar penuh', '⛶ ملء الشاشة'],
    tvLive: ['▶ En direct : {0}', '▶ Live: {0}', '▶ En directo: {0}', '▶ Canlı: {0}', '▶ Live: {0}', '▶ Langsung: {0}', '▶ بث مباشر: {0}'],
    tvDead: ['⚠ Cette chaîne ne répond pas pour le moment (flux coupé ou bloqué). Essaie une autre chaîne ou un site ci-dessous.', '⚠ This channel is not responding right now (stream down or blocked). Try another channel or a site below.', '⚠ Este canal no responde por ahora (señal caída o bloqueada). Prueba otro canal o un sitio de abajo.', '⚠ Bu kanal şu anda yanıt vermiyor (yayın kesik veya engelli). Başka bir kanalı veya aşağıdaki sitelerden birini dene.', '⚠ Dieser Sender antwortet derzeit nicht (Stream unterbrochen oder blockiert). Versuche einen anderen Sender oder eine der Seiten unten.', '⚠ Saluran ini sedang tidak merespons (siaran terputus atau diblokir). Coba saluran lain atau situs di bawah.', '⚠ هذه القناة لا تستجيب حالياً (البث متوقف أو محظور). جرّب قناة أخرى أو أحد المواقع أدناه.'],
    tvTouch: ['Touche ▶ sur la vidéo pour lancer.', 'Tap ▶ on the video to start.', 'Toca ▶ en el vídeo para iniciar.', 'Başlatmak için videodaki ▶ düğmesine dokun.', 'Tippe im Video auf ▶, um zu starten.', 'Ketuk ▶ pada video untuk memulai.', 'المس ▶ على الفيديو للتشغيل.'],
    tvFormat: ['Ton navigateur ne sait pas lire ce format.', 'Your browser cannot play this format.', 'Tu navegador no puede reproducir este formato.', 'Tarayıcın bu formatı oynatamıyor.', 'Dein Browser kann dieses Format nicht abspielen.', 'Browser Anda tidak dapat memutar format ini.', 'متصفحك لا يدعم تشغيل هذا التنسيق.'],
    tvFsNA: ['Le plein écran n’est pas disponible sur cet appareil.', 'Full screen is not available on this device.', 'La pantalla completa no está disponible en este dispositivo.', 'Bu cihazda tam ekran kullanılamıyor.', 'Vollbild ist auf diesem Gerät nicht verfügbar.', 'Layar penuh tidak tersedia di perangkat ini.', 'وضع ملء الشاشة غير متاح على هذا الجهاز.'],
    tvOthers: ['Autres sources :', 'Other sources:', 'Otras fuentes:', 'Diğer kaynaklar:', 'Weitere Quellen:', 'Sumber lain:', 'مصادر أخرى:'],
    linkSite: ['{0} (site)', '{0} (website)', '{0} (sitio web)', '{0} (web sitesi)', '{0} (Website)', '{0} (situs)', '{0} (الموقع)'],
    chQuran: ['Télévision du Saint Coran', 'Holy Quran TV', 'Televisión del Sagrado Corán', 'Kur’an-ı Kerim TV', 'Fernsehen des Heiligen Korans', 'Televisi Al-Qur’an Al-Karim', 'قناة القرآن الكريم'],
    chQuranSub: ['Arabie saoudite · Masjid al-Haram', 'Saudi Arabia · Masjid al-Haram', 'Arabia Saudita · Masjid al-Haram', 'Suudi Arabistan · Mescid-i Haram', 'Saudi-Arabien · Masjid al-Haram', 'Arab Saudi · Masjidil Haram', 'السعودية · المسجد الحرام'],
    chSunnah: ['Télévision de la Sunna', 'Sunnah TV', 'Televisión de la Sunna', 'Sünnet TV', 'Sunna-Fernsehen', 'Televisi Sunnah', 'قناة السنة النبوية'],
    chSunnahSub: ['Arabie saoudite · Masjid an-Nabawi (Médine)', 'Saudi Arabia · Masjid an-Nabawi (Medina)', 'Arabia Saudita · Masjid an-Nabawi (Medina)', 'Suudi Arabistan · Mescid-i Nebevî (Medine)', 'Saudi-Arabien · Masjid an-Nabawi (Medina)', 'Arab Saudi · Masjid Nabawi (Madinah)', 'السعودية · المسجد النبوي (المدينة المنورة)'],
    chMakkah: ['Makkah TV', 'Makkah TV', 'Makkah TV', 'Makkah TV', 'Makkah TV', 'Makkah TV', 'تلفاز مكة'],
    chMakkahSub: ['Flux alternatif', 'Alternative stream', 'Transmisión alternativa', 'Alternatif yayın', 'Alternativer Stream', 'Siaran alternatif', 'بث بديل'],

    /* boussole Qibla */
    qiblaTitle: ['Boussole Qibla', 'Qibla compass', 'Brújula de la Qibla', 'Kıble pusulası', 'Qibla-Kompass', 'Kompas Kiblat', 'بوصلة القبلة'],
    qiblaDeg: ['Qibla : {0}°', 'Qibla: {0}°', 'Qibla: {0}°', 'Kıble: {0}°', 'Qibla: {0}°', 'Kiblat: {0}°', 'القبلة: {0}°'],
    qiblaFacing: ['Vous êtes maintenant face à la Mecque', 'You are now facing Mecca', 'Ahora estás frente a La Meca', 'Şu an Mekke’ye dönüksünüz', 'Du blickst jetzt Richtung Mekka', 'Anda kini menghadap Makkah', 'أنت الآن في اتجاه مكة المكرمة'],
    qiblaTurn: ['Tournez-vous jusqu’à ce que la Kaaba soit en haut', 'Turn until the Kaaba is at the top', 'Gira hasta que la Kaaba quede arriba', 'Kâbe üstte olana kadar dönün', 'Drehe dich, bis die Kaaba oben ist', 'Putar hingga Ka’bah berada di atas', 'دُر حتى تصبح الكعبة في الأعلى'],
    qiblaEnable: ['Activer la boussole', 'Enable compass', 'Activar la brújula', 'Pusulayı etkinleştir', 'Kompass aktivieren', 'Aktifkan kompas', 'تفعيل البوصلة'],
    qiblaNoSensor: ['Boussole indisponible sur cet appareil. La Qibla est à {0}° depuis le nord.', 'Compass unavailable on this device. The Qibla is {0}° from north.', 'Brújula no disponible en este dispositivo. La Qibla está a {0}° desde el norte.', 'Bu cihazda pusula yok. Kıble kuzeyden {0}° yönündedir.', 'Kompass auf diesem Gerät nicht verfügbar. Die Qibla liegt {0}° von Norden.', 'Kompas tidak tersedia di perangkat ini. Kiblat berada {0}° dari utara.', 'البوصلة غير متاحة على هذا الجهاز. القبلة على بُعد {0}° من الشمال.'],
    qiblaNeedLoc: ['Active la localisation pour calculer la Qibla.', 'Enable location to compute the Qibla.', 'Activa la ubicación para calcular la Qibla.', 'Kıbleyi hesaplamak için konumu etkinleştir.', 'Aktiviere den Standort, um die Qibla zu berechnen.', 'Aktifkan lokasi untuk menghitung arah kiblat.', 'فعّل الموقع لحساب اتجاه القبلة.'],
    qiblaDenied: ['Accès à la boussole refusé.', 'Compass access denied.', 'Acceso a la brújula denegado.', 'Pusula erişimi reddedildi.', 'Zugriff auf den Kompass verweigert.', 'Akses kompas ditolak.', 'تم رفض الوصول إلى البوصلة.'],
    qiblaCalib: ['Si l’aiguille est imprécise, dessine un 8 avec ton téléphone pour le calibrer.', 'If it looks off, move your phone in a figure 8 to calibrate it.', 'Si es imprecisa, mueve el teléfono en forma de 8 para calibrarla.', 'Yanlış görünüyorsa telefonu 8 çizerek kalibre et.', 'Wenn sie ungenau ist, bewege das Handy in einer Acht zur Kalibrierung.', 'Jika kurang akurat, gerakkan ponsel membentuk angka 8 untuk kalibrasi.', 'إذا كانت غير دقيقة، حرّك هاتفك على شكل الرقم 8 لمعايرتها.'],
    cardN: ['N', 'N', 'N', 'K', 'N', 'U', 'ش'],
    cardE: ['E', 'E', 'E', 'D', 'O', 'T', 'شر'],
    cardS: ['S', 'S', 'S', 'G', 'S', 'S', 'ج'],
    cardW: ['O', 'W', 'O', 'B', 'W', 'B', 'غ'],

    /* adhkar (interface) */
    cat_matin: ['☀️ Matin', '☀️ Morning', '☀️ Mañana', '☀️ Sabah', '☀️ Morgen', '☀️ Pagi', '☀️ الصباح'],
    cat_soir: ['🌙 Soir', '🌙 Evening', '🌙 Tarde-noche', '🌙 Akşam', '🌙 Abend', '🌙 Petang', '🌙 المساء'],
    cat_priere: ['🕌 Après la prière', '🕌 After prayer', '🕌 Después de la oración', '🕌 Namazdan sonra', '🕌 Nach dem Gebet', '🕌 Setelah salat', '🕌 بعد الصلاة'],
    cat_sommeil: ['😴 Avant de dormir', '😴 Before sleep', '😴 Antes de dormir', '😴 Uyumadan önce', '😴 Vor dem Schlafen', '😴 Sebelum tidur', '😴 عند النوم'],
    cat_reveil: ['🌅 Au réveil', '🌅 On waking up', '🌅 Al despertar', '🌅 Uyanınca', '🌅 Beim Aufwachen', '🌅 Saat bangun', '🌅 عند الاستيقاظ'],
    cat_tasbih: ['📿 Tasbih libre', '📿 Free tasbih', '📿 Tasbih libre', '📿 Serbest tesbih', '📿 Freier Tasbih', '📿 Tasbih bebas', '📿 تسبيح حر'],
    progress: ['{0} / {1} terminées', '{0} / {1} completed', '{0} / {1} completadas', '{0} / {1} tamamlandı', '{0} / {1} abgeschlossen', '{0} / {1} selesai', '{0} / {1} مكتملة'],
    restart: ['Recommencer', 'Restart', 'Reiniciar', 'Yeniden başlat', 'Neu starten', 'Ulangi', 'إعادة'],
    done: ['✔ Terminé', '✔ Completed', '✔ Completado', '✔ Tamamlandı', '✔ Erledigt', '✔ Selesai', '✔ تم'],
    tap: ['{0} / {1} — touche pour compter', '{0} / {1} — tap to count', '{0} / {1} — toca para contar', '{0} / {1} — saymak için dokun', '{0} / {1} — zum Zählen tippen', '{0} / {1} — ketuk untuk menghitung', '{0} / {1} — المس للعدّ'],
    goal: ['Objectif : {0}', 'Goal: {0}', 'Objetivo: {0}', 'Hedef: {0}', 'Ziel: {0}', 'Target: {0}', 'الهدف: {0}'],
    resetZero: ['Remettre à zéro', 'Reset to zero', 'Poner a cero', 'Sıfırla', 'Auf null setzen', 'Atur ulang ke nol', 'تصفير'],
    adhSource: ['Textes tirés de la Forteresse du musulman (Hisn al-Muslim). Vérifie toujours auprès d’une source de confiance.', 'Texts taken from Fortress of the Muslim (Hisn al-Muslim). Always verify with a trusted source.', 'Textos tomados de La Fortaleza del Musulmán (Hisn al-Muslim). Verifica siempre con una fuente fiable.', 'Metinler Müslümanın Kalesi’nden (Hisnü’l-Müslim) alınmıştır. Her zaman güvenilir bir kaynaktan doğrula.', 'Texte aus der „Festung des Muslims“ (Hisn al-Muslim). Überprüfe sie stets bei einer vertrauenswürdigen Quelle.', 'Teks diambil dari Benteng Muslim (Hisnul Muslim). Selalu periksa ke sumber tepercaya.', 'النصوص مأخوذة من «حصن المسلم». تحقّق دائماً من مصدر موثوق.'],
    adsConsent: ['Pour garder l’application gratuite, nous affichons des publicités. Acceptes-tu les cookies publicitaires ?', 'To keep the app free, we show ads. Do you accept advertising cookies?', 'Para mantener la app gratuita mostramos anuncios. ¿Aceptas las cookies publicitarias?', 'Uygulamayı ücretsiz tutmak için reklam gösteriyoruz. Reklam çerezlerini kabul ediyor musun?', 'Damit die App kostenlos bleibt, zeigen wir Werbung. Akzeptierst du Werbe-Cookies?', 'Agar aplikasi tetap gratis, kami menampilkan iklan. Apakah kamu menerima cookie iklan?', 'للإبقاء على التطبيق مجانياً نعرض إعلانات. هل تقبل ملفات تعريف الارتباط الإعلانية؟'],
    adsAccept: ['Accepter', 'Accept', 'Aceptar', 'Kabul et', 'Akzeptieren', 'Terima', 'قبول'],
    adsRefuse: ['Refuser', 'Refuse', 'Rechazar', 'Reddet', 'Ablehnen', 'Tolak', 'رفض'],
    adhTrNote: ['Traductions de sens, non officielles.', 'Meaning translations, unofficial.', 'Traducciones del sentido, no oficiales.', 'Anlam çevirileridir, resmî değildir.', 'Sinngemäße Übersetzungen, inoffiziell.', 'Terjemahan makna, tidak resmi.', 'ترجمات للمعاني، غير رسمية.']
  };

  /* Traduction : t('clé', arg0, arg1…) */
  function current() {
    let l = null;
    try { l = localStorage.getItem('rq_language'); } catch (e) {}
    if (!l || !LANGS.includes(l)) {
      const nav = (navigator.language || 'fr').slice(0, 2).toLowerCase();
      l = LANGS.includes(nav) ? nav : 'fr';
    }
    return l;
  }
  function t(key, ...args) {
    const row = K[key];
    if (!row) return key;
    const s = row[LANGS.indexOf(current())] || row[0];
    return s.replace(/\{(\d+)\}/g, (m, i) => (args[i] != null ? args[i] : m));
  }
  const locale = () => LOCALE[current()];

  /* Applique la langue aux éléments statiques : data-i18n, data-i18n-arg, data-i18n-aria, data-i18n-title */
  function apply(lang) {
    lang = LANGS.includes(lang) ? lang : 'fr';
    try { localStorage.setItem('rq_language', lang); } catch (e) {}
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(e => {
      const arg = e.getAttribute('data-i18n-arg');
      e.textContent = t(e.getAttribute('data-i18n'), ...(arg != null ? [arg] : []));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.getAttribute('data-i18n-aria'))));
    document.querySelectorAll('[data-i18n-title]').forEach(e => e.setAttribute('title', t(e.getAttribute('data-i18n-title'))));
    const sel = document.getElementById('appLanguage');
    if (sel) sel.value = lang;
    document.dispatchEvent(new CustomEvent('riamo:language', { detail: lang }));
  }

  const select = document.getElementById('appLanguage');
  if (select) {
    select.textContent = '';
    LANGS.forEach(l => { const o = document.createElement('option'); o.value = l; o.textContent = NAMES[l]; select.append(o); });
    select.addEventListener('change', () => apply(select.value));
  }
  window.RiamoI18n = { apply, current, t, locale, LANGS, NAMES };
  apply(current());
})();
