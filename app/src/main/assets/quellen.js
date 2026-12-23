'use strict';
/* Mitgelieferter Stand von quellen.json, falls die Liste im Internet nicht erreichbar ist. */
const BUILTIN = {
 "stand": "2026-12-23",
 "vorschlaege": [
  {
   "kind": "archive",
   "ref": "collection:universal_newsreels",
   "name": "Universal Newsreels",
   "url": "https://archive.org/details/universal_newsreels",
   "note": {
    "de": "Alte Kino-Nachrichten aus den USA",
    "en": "Old US cinema newsreels",
    "es": "Antiguos noticiarios de cine de EE. UU.",
    "fr": "Anciennes actualités de cinéma des États-Unis",
    "it": "Vecchi cinegiornali degli Stati Uniti",
    "pt": "Antigos noticiários de cinema dos EUA",
    "pl": "Stare kroniki filmowe z USA",
    "tr": "ABD’den eski sinema haberleri",
    "ru": "Старая кинохроника из США",
    "ar": "نشرات أخبار سينمائية قديمة من أمريكا",
    "id": "Berita bioskop lama dari AS",
    "hi": "अमेरिका की पुरानी सिनेमा खबरें",
    "zh": "美国老新闻影片",
    "ko": "미국의 옛 극장 뉴스",
    "ja": "アメリカの昔のニュース映画"
   }
  },
  {
   "kind": "ptchan",
   "ref": "peertube.beeldengeluid.nl/openbeelden",
   "name": "Open Beelden",
   "url": "https://peertube.beeldengeluid.nl/c/openbeelden",
   "note": {
    "de": "Historische Aufnahmen aus den Niederlanden",
    "en": "Historical footage from the Netherlands",
    "es": "Imágenes históricas de los Países Bajos",
    "fr": "Images historiques des Pays-Bas",
    "it": "Filmati storici dai Paesi Bassi",
    "pt": "Imagens históricas dos Países Baixos",
    "pl": "Historyczne nagrania z Holandii",
    "tr": "Hollanda’dan tarihî görüntüler",
    "ru": "Исторические кадры из Нидерландов",
    "ar": "لقطات تاريخية من هولندا",
    "id": "Rekaman sejarah dari Belanda",
    "hi": "नीदरलैंड के ऐतिहासिक दृश्य",
    "zh": "荷兰历史影像",
    "ko": "네덜란드의 역사 영상",
    "ja": "オランダの歴史映像"
   }
  },
  {
   "kind": "ptinst",
   "ref": "tilvids.com",
   "name": "TILvids",
   "url": "https://tilvids.com",
   "note": {
    "de": "Wissen und Technik, von Hand ausgewählt",
    "en": "Hand-picked science and tech",
    "es": "Ciencia y tecnología, seleccionadas a mano",
    "fr": "Sciences et technique, choisies à la main",
    "it": "Scienza e tecnologia, scelte a mano",
    "pt": "Ciência e tecnologia, escolhidas a dedo",
    "pl": "Nauka i technika, wybrane ręcznie",
    "tr": "Elle seçilmiş bilim ve teknoloji",
    "ru": "Наука и техника, отобрано вручную",
    "ar": "علوم وتقنية مختارة يدويًا",
    "id": "Sains dan teknologi pilihan",
    "hi": "चुने हुए विज्ञान और तकनीक वीडियो",
    "zh": "人工精选的科学与科技",
    "ko": "엄선한 과학과 기술",
    "ja": "厳選された科学と技術"
   }
  },
  {
   "kind": "ptchan",
   "ref": "peertube.beeldengeluid.nl/themindoftheuniverse",
   "name": "The Mind of the Universe",
   "url": "https://peertube.beeldengeluid.nl/c/themindoftheuniverse",
   "note": {
    "de": "Große Forscher im Gespräch",
    "en": "Leading scientists in conversation",
    "es": "Conversaciones con grandes científicos",
    "fr": "Entretiens avec de grands scientifiques",
    "it": "Conversazioni con grandi scienziati",
    "pt": "Conversas com grandes cientistas",
    "pl": "Rozmowy z wybitnymi naukowcami",
    "tr": "Önde gelen bilim insanlarıyla söyleşiler",
    "ru": "Беседы с выдающимися учёными",
    "ar": "حوارات مع كبار العلماء",
    "id": "Percakapan dengan ilmuwan terkemuka",
    "hi": "प्रमुख वैज्ञानिकों से बातचीत",
    "zh": "对话顶尖科学家",
    "ko": "저명한 과학자들과의 대화",
    "ja": "一流の科学者との対話"
   }
  },
  {
   "kind": "ptinst",
   "ref": "framatube.org",
   "name": "Framatube",
   "url": "https://framatube.org",
   "lang": [
    "fr"
   ],
   "note": {
    "fr": "Logiciels libres et numérique"
   }
  },
  {
   "kind": "ptinst",
   "ref": "peertube.heise.de",
   "name": "heise online",
   "url": "https://peertube.heise.de",
   "lang": [
    "de"
   ],
   "note": {
    "de": "Computer und Technik"
   }
  },
  {
   "kind": "ptinst",
   "ref": "mediathek.fs1.tv",
   "name": "FS1 Salzburg",
   "url": "https://mediathek.fs1.tv",
   "lang": [
    "de"
   ],
   "note": {
    "de": "Bürgerfernsehen mit Kultur und Musik"
   }
  },
  {
   "kind": "ptinst",
   "ref": "video.igem.org",
   "name": "iGEM",
   "url": "https://video.igem.org",
   "note": {
    "de": "Studierende zeigen ihre Biologie-Projekte",
    "en": "Students present their biology projects",
    "es": "Estudiantes presentan sus proyectos de biología",
    "fr": "Des étudiants présentent leurs projets de biologie",
    "it": "Studenti presentano i loro progetti di biologia",
    "pt": "Estudantes apresentam os seus projetos de biologia",
    "pl": "Studenci pokazują swoje projekty biologiczne",
    "tr": "Öğrenciler biyoloji projelerini tanıtıyor",
    "ru": "Студенты показывают свои проекты по биологии",
    "ar": "طلاب يعرضون مشاريعهم في علم الأحياء",
    "id": "Mahasiswa menampilkan proyek biologi mereka",
    "hi": "छात्र अपने जीव विज्ञान प्रोजेक्ट दिखाते हैं",
    "zh": "学生展示他们的生物学项目",
    "ko": "학생들이 생물학 프로젝트를 소개해요",
    "ja": "学生が生物学プロジェクトを紹介"
   }
  },
  {
   "kind": "archive",
   "ref": "collection:opensource_movies AND licenseurl:*creativecommons* AND -subject:(adult OR erotic OR nude OR porn OR sex)",
   "name": "Freie Videos auf archive.org",
   "url": "https://archive.org/details/opensource_movies",
   "note": {
    "de": "Von Nutzern hochgeladen, nicht geprüft",
    "en": "Uploaded by users, not reviewed",
    "es": "Subidos por usuarios, sin revisar",
    "fr": "Mises en ligne par des utilisateurs, non vérifiées",
    "it": "Caricati dagli utenti, non verificati",
    "pt": "Enviados por utilizadores, não verificados",
    "pl": "Przesłane przez użytkowników, niesprawdzone",
    "tr": "Kullanıcılar yükledi, denetlenmedi",
    "ru": "Загружено пользователями, не проверено",
    "ar": "رفعها مستخدمون، دون مراجعة",
    "id": "Diunggah pengguna, tidak diperiksa",
    "hi": "उपयोगकर्ताओं ने अपलोड किए, जाँचे नहीं गए",
    "zh": "由用户上传，未经审核",
    "ko": "사용자가 올린 영상, 검토되지 않음",
    "ja": "ユーザー投稿、未確認"
   }
  }
 ],
 "gesperrt": [
  "host:player.ojamajo.moe",
  "host:po0.online",
  "host:*.apps.education.fr",
  "host:tube-sciences-technologies.apps.education.fr",
  "host:tube-arts-lettres-sciences-humaines.apps.education.fr",
  "host:tube-numerique-educatif.apps.education.fr",
  "host:tube-langues-vivantes.apps.education.fr",
  "host:tube-action-educative.apps.education.fr",
  "host:peertube.lyceeconnecte.fr"
 ]
};
