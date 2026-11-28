'use strict';
/* Traductions de sens des adhkar (source : Hisn al-Muslim).
   Ordre : [en, es, tr, de, id, ar]. Le français reste dans adhkar.js.
   En arabe, le texte arabe est la référence : on n’affiche qu’un intitulé court (ou rien). */
(function () {
  const LANGS = ['en', 'es', 'tr', 'de', 'id', 'ar'];
  const D = {
    kursi: ['Ayat al-Kursi (The Throne Verse) — Surah Al-Baqarah, verse 255.', 'Ayat al-Kursi (El Versículo del Trono) — Sura Al-Baqara, aleya 255.', 'Ayetü’l-Kürsî (Kürsî Ayeti) — Bakara Suresi, 255. ayet.', 'Ayat al-Kursi (Thronvers) — Sure Al-Baqara, Vers 255.', 'Ayat Kursi — Surah Al-Baqarah, ayat 255.', 'آية الكرسي — سورة البقرة، الآية 255.'],
    ikhlas: ['Surah Al-Ikhlas (Sincerity) — 3 times.', 'Sura Al-Ikhlas (La Sinceridad) — 3 veces.', 'İhlâs Suresi — 3 kez.', 'Sure Al-Ikhlas (Die Aufrichtigkeit) — 3-mal.', 'Surah Al-Ikhlas — 3 kali.', 'سورة الإخلاص — ثلاث مرات.'],
    falaq: ['Surah Al-Falaq (The Daybreak) — 3 times.', 'Sura Al-Falaq (El Alba) — 3 veces.', 'Felak Suresi — 3 kez.', 'Sure Al-Falaq (Das Morgengrauen) — 3-mal.', 'Surah Al-Falaq — 3 kali.', 'سورة الفلق — ثلاث مرات.'],
    nas: ['Surah An-Nas (Mankind) — 3 times.', 'Sura An-Nas (Los Hombres) — 3 veces.', 'Nâs Suresi — 3 kez.', 'Sure An-Nas (Die Menschen) — 3-mal.', 'Surah An-Nas — 3 kali.', 'سورة الناس — ثلاث مرات.'],
    ikhlas1: ['Surah Al-Ikhlas.', 'Sura Al-Ikhlas.', 'İhlâs Suresi.', 'Sure Al-Ikhlas.', 'Surah Al-Ikhlas.', 'سورة الإخلاص.'],
    falaq1: ['Surah Al-Falaq.', 'Sura Al-Falaq.', 'Felak Suresi.', 'Sure Al-Falaq.', 'Surah Al-Falaq.', 'سورة الفلق.'],
    nas1: ['Surah An-Nas.', 'Sura An-Nas.', 'Nâs Suresi.', 'Sure An-Nas.', 'Surah An-Nas.', 'سورة الناس.'],
    asbahna: [
      'We have reached the morning and the dominion belongs to Allah; praise is for Allah. There is no deity but Allah alone, without partner. His is the dominion and His is the praise, and He is capable of all things.',
      'Hemos amanecido y la soberanía pertenece a Allah; la alabanza es para Allah. No hay más dios que Allah, Único, sin asociado. Suyo es el dominio y Suya es la alabanza, y Él tiene poder sobre todas las cosas.',
      'Sabaha erdik; mülk de Allah’ındır, hamd Allah’adır. Tek olan, ortağı bulunmayan Allah’tan başka ilah yoktur. Mülk O’nundur, hamd O’nundur ve O her şeye kadirdir.',
      'Wir haben den Morgen erreicht, und die Herrschaft gehört Allah; Lob gebührt Allah. Es gibt keinen Gott außer Allah, dem Einen, der keinen Partner hat. Ihm gehört die Herrschaft und Ihm gebührt das Lob, und Er hat Macht über alle Dinge.',
      'Kami memasuki waktu pagi dan kerajaan hanya milik Allah; segala puji bagi Allah. Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu.',
      ''],
    amsayna: [
      'We have reached the evening and the dominion belongs to Allah; praise is for Allah. There is no deity but Allah alone, without partner. His is the dominion and His is the praise, and He is capable of all things.',
      'Hemos anochecido y la soberanía pertenece a Allah; la alabanza es para Allah. No hay más dios que Allah, Único, sin asociado. Suyo es el dominio y Suya es la alabanza, y Él tiene poder sobre todas las cosas.',
      'Akşama erdik; mülk de Allah’ındır, hamd Allah’adır. Tek olan, ortağı bulunmayan Allah’tan başka ilah yoktur. Mülk O’nundur, hamd O’nundur ve O her şeye kadirdir.',
      'Wir haben den Abend erreicht, und die Herrschaft gehört Allah; Lob gebührt Allah. Es gibt keinen Gott außer Allah, dem Einen, der keinen Partner hat. Ihm gehört die Herrschaft und Ihm gebührt das Lob, und Er hat Macht über alle Dinge.',
      'Kami memasuki waktu petang dan kerajaan hanya milik Allah; segala puji bagi Allah. Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu.',
      ''],
    bikaAsbah: [
      'O Allah, by You we reach the morning and by You we reach the evening; by You we live and by You we die, and to You is the resurrection.',
      'Oh Allah, contigo amanecemos y contigo anochecemos; contigo vivimos y contigo morimos, y hacia Ti es la resurrección.',
      'Allah’ım! Seninle sabaha erdik, seninle akşama erdik, seninle yaşar, seninle ölürüz; yeniden diriliş de sanadır.',
      'O Allah, durch Dich erreichen wir den Morgen und durch Dich den Abend; durch Dich leben wir und durch Dich sterben wir, und zu Dir ist die Auferstehung.',
      'Ya Allah, dengan-Mu kami memasuki pagi dan dengan-Mu kami memasuki petang; dengan-Mu kami hidup dan dengan-Mu kami mati, dan kepada-Mu kebangkitan.',
      ''],
    bikaAmsa: [
      'O Allah, by You we reach the evening and by You we reach the morning; by You we live and by You we die, and to You is the final return.',
      'Oh Allah, contigo anochecemos y contigo amanecemos; contigo vivimos y contigo morimos, y hacia Ti es el retorno.',
      'Allah’ım! Seninle akşama erdik, seninle sabaha erdik, seninle yaşar, seninle ölürüz; dönüş de sanadır.',
      'O Allah, durch Dich erreichen wir den Abend und durch Dich den Morgen; durch Dich leben wir und durch Dich sterben wir, und zu Dir ist die Rückkehr.',
      'Ya Allah, dengan-Mu kami memasuki petang dan dengan-Mu kami memasuki pagi; dengan-Mu kami hidup dan dengan-Mu kami mati, dan kepada-Mu tempat kembali.',
      ''],
    sayyid: [
      'Sayyid al-Istighfar. O Allah, You are my Lord; there is no deity but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
      'Sayyid al-Istigfar. Oh Allah, Tú eres mi Señor; no hay más dios que Tú. Tú me creaste y yo soy Tu siervo, y cumplo Tu pacto y Tu promesa en la medida de mis fuerzas. Busco refugio en Ti del mal que he cometido. Reconozco Tu favor sobre mí y reconozco mi pecado: perdóname, pues nadie perdona los pecados sino Tú.',
      'Seyyidü’l-İstiğfar. Allah’ım! Sen benim Rabbimsin; Senden başka ilah yoktur. Beni sen yarattın, ben senin kulunum; gücüm yettiğince sana verdiğim söz ve ahid üzereyim. İşlediğim kötülüğün şerrinden sana sığınırım. Üzerimdeki nimetini ikrar eder, günahımı da itiraf ederim; beni bağışla, çünkü günahları Senden başka bağışlayacak yoktur.',
      'Sayyid al-Istighfar. O Allah, Du bist mein Herr; es gibt keinen Gott außer Dir. Du hast mich erschaffen, und ich bin Dein Diener, und ich halte Deinen Bund und Dein Versprechen, so gut ich kann. Ich suche Zuflucht bei Dir vor dem Übel dessen, was ich getan habe. Ich erkenne Deine Gunst an mir an, und ich bekenne meine Sünde; so vergib mir, denn niemand vergibt die Sünden außer Dir.',
      'Sayyidul Istighfar. Ya Allah, Engkau adalah Tuhanku; tiada tuhan selain Engkau. Engkau menciptakanku dan aku hamba-Mu; aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu atasku dan aku mengakui dosaku; maka ampunilah aku, sebab tiada yang mengampuni dosa selain Engkau.',
      'سيد الاستغفار.'],
    rida: [
      'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.',
      'Estoy satisfecho con Allah como Señor, con el Islam como religión y con Muhammad ﷺ como Profeta.',
      'Rab olarak Allah’tan, din olarak İslam’dan ve peygamber olarak Muhammed ﷺ’den razı oldum.',
      'Ich bin zufrieden mit Allah als Herrn, mit dem Islam als Religion und mit Muhammad ﷺ als Propheten.',
      'Aku ridha Allah sebagai Rabb, Islam sebagai agama, dan Muhammad ﷺ sebagai nabi.',
      ''],
    bismillah: [
      'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
      'En el nombre de Allah, con cuyo nombre nada en la tierra ni en el cielo puede dañar, y Él es el Omnioyente, el Omnisciente.',
      'Adıyla yeryüzünde de gökte de hiçbir şeyin zarar veremediği Allah’ın adıyla; O, her şeyi işiten ve bilendir.',
      'Im Namen Allahs, mit dessen Namen nichts auf der Erde und nichts im Himmel schaden kann, und Er ist der Allhörende, der Allwissende.',
      'Dengan nama Allah, yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui.',
      ''],
    subhan100: ['Glory and praise be to Allah.', 'Gloria y alabanza a Allah.', 'Allah’ı hamd ile tesbih ederim.', 'Preis und Lob gebühren Allah.', 'Mahasuci Allah dan segala puji bagi-Nya.', ''],
    lailaha10: [
      'There is no deity but Allah alone, without partner. His is the dominion and His is the praise, and He is capable of all things.',
      'No hay más dios que Allah, Único, sin asociado. Suyo es el dominio y Suya es la alabanza, y Él tiene poder sobre todas las cosas.',
      'Tek olan, ortağı bulunmayan Allah’tan başka ilah yoktur. Mülk O’nundur, hamd O’nundur ve O her şeye kadirdir.',
      'Es gibt keinen Gott außer Allah, dem Einen, der keinen Partner hat. Ihm gehört die Herrschaft und Ihm gebührt das Lob, und Er hat Macht über alle Dinge.',
      'Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu.',
      ''],
    istighfar100: ['I seek forgiveness from Allah and repent to Him.', 'Pido perdón a Allah y me arrepiento ante Él.', 'Allah’tan bağışlanma diler ve O’na tövbe ederim.', 'Ich bitte Allah um Vergebung und wende mich reuig zu Ihm.', 'Aku memohon ampun kepada Allah dan bertobat kepada-Nya.', ''],
    istighfar3: ['I seek forgiveness from Allah.', 'Pido perdón a Allah.', 'Allah’tan bağışlanma dilerim.', 'Ich bitte Allah um Vergebung.', 'Aku memohon ampun kepada Allah.', ''],
    salam: [
      'O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of Majesty and Honor.',
      'Oh Allah, Tú eres la Paz y de Ti proviene la paz. Bendito seas, oh Poseedor de la Majestad y la Generosidad.',
      'Allah’ım! Sen selamsın (esenliksin), esenlik Sendendir. Ey celal ve ikram sahibi, Sen ne yücesin!',
      'O Allah, Du bist der Frieden, und von Dir kommt der Frieden. Gesegnet seist Du, o Herr der Erhabenheit und der Ehre.',
      'Ya Allah, Engkau adalah As-Salam (Maha Sejahtera) dan dari-Mu datang keselamatan. Maha Suci Engkau, wahai Pemilik keagungan dan kemuliaan.',
      ''],
    sub33: ['Glory be to Allah.', 'Gloria a Allah.', 'Allah’ı tesbih ederim.', 'Gepriesen sei Allah.', 'Mahasuci Allah.', ''],
    hamd33: ['Praise be to Allah.', 'Alabado sea Allah.', 'Hamd Allah’a mahsustur.', 'Lob gebührt Allah.', 'Segala puji bagi Allah.', ''],
    akbar34: ['Allah is the Greatest.', 'Allah es el más grande.', 'Allah en büyüktür.', 'Allah ist der Größte.', 'Allah Mahabesar.', ''],
    bismika: ['In Your name, O Allah, I die and I live.', 'En Tu nombre, oh Allah, muero y vivo.', 'Allah’ım! Senin adınla ölür ve dirilirim.', 'In Deinem Namen, o Allah, sterbe ich und lebe ich.', 'Dengan nama-Mu, ya Allah, aku mati dan aku hidup.', ''],
    wake: [
      'Praise be to Allah who gave us life after causing us to die, and to Him is the resurrection.',
      'Alabado sea Allah, que nos devolvió la vida después de hacernos morir, y hacia Él es la resurrección.',
      'Bizi öldürdükten sonra dirilten Allah’a hamd olsun; diriliş de O’nadır.',
      'Lob gebührt Allah, der uns wieder zum Leben erweckt hat, nachdem Er uns sterben ließ, und zu Ihm ist die Auferstehung.',
      'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami, dan kepada-Nyalah kebangkitan.',
      '']
  };
  /* Renvoie la traduction d’une invocation (clé) dans la langue courante, ou null → on retombe sur le français. */
  window.RiamoAdhkarText = (key) => {
    const lang = window.RiamoI18n.current();
    if (lang === 'fr') return null;
    const row = D[key];
    return row ? row[LANGS.indexOf(lang)] : null;
  };
})();
