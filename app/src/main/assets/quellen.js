'use strict';
/* Mitgelieferter Stand von quellen.json, falls die Liste im Internet nicht erreichbar ist. */
const BUILTIN = {
 "stand": "2026-12-31",
 "vorschlaege": [
  {
   "kind": "youtube",
   "ref": "UCHpFyLQgg4h9VZuFyby7RbQ",
   "name": "サイエンスチャンネル（JST）",
   "url": "https://www.youtube.com/channel/UCHpFyLQgg4h9VZuFyby7RbQ",
   "lang": ["ja"],
   "note": {
    "ja": "科学と技術、YouTube",
    "en": "科学と技術、YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCFCtZJTuJhE18k8IXwmXTYQ",
   "name": "EBS 다큐",
   "url": "https://www.youtube.com/channel/UCFCtZJTuJhE18k8IXwmXTYQ",
   "lang": ["ko"],
   "note": {
    "ko": "다큐멘터리, YouTube",
    "en": "다큐멘터리, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCiNrmbGfxRnzVVqg4a9banQ",
   "name": "公共電視-我們的島",
   "url": "https://www.youtube.com/channel/UCiNrmbGfxRnzVVqg4a9banQ",
   "lang": ["zh"],
   "note": {
    "zh": "環境紀錄報導，YouTube",
    "en": "環境紀錄報導，YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCc7pPNFBvIhI4iV7m8plJuA",
   "name": "DW हिन्दी",
   "url": "https://www.youtube.com/channel/UCc7pPNFBvIhI4iV7m8plJuA",
   "lang": ["hi"],
   "note": {
    "hi": "विज्ञान और तकनीक, YouTube",
    "en": "विज्ञान और तकनीक, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCjr8T3-OrM9-DF_sCTuk0iA",
   "name": "DW Indonesia",
   "url": "https://www.youtube.com/channel/UCjr8T3-OrM9-DF_sCTuk0iA",
   "lang": ["id"],
   "note": {
    "id": "Sains, teknologi, dan lingkungan, YouTube",
    "en": "Sains, teknologi, dan lingkungan, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UC0LSnqrwqtMwl2YwfUpO66g",
   "name": "الجزيرة الوثائقية",
   "url": "https://www.youtube.com/channel/UC0LSnqrwqtMwl2YwfUpO66g",
   "lang": ["ar"],
   "note": {
    "ar": "أفلام وثائقية، YouTube",
    "en": "أفلام وثائقية، YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCVgvnGSFU41kIhEc09aztEg",
   "name": "Arzamas",
   "url": "https://www.youtube.com/channel/UCVgvnGSFU41kIhEc09aztEg",
   "lang": ["ru"],
   "note": {
    "ru": "История и культура, YouTube",
    "en": "История и культура, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCdVBWUBCuREx1Q2Ikw9R8Mw",
   "name": "TRT Belgesel",
   "url": "https://www.youtube.com/channel/UCdVBWUBCuREx1Q2Ikw9R8Mw",
   "lang": ["tr"],
   "note": {
    "tr": "Belgeseller, YouTube",
    "en": "Belgeseller, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCuaSMQWO4ZG4EMSXRL0fldA",
   "name": "Centrum Nauki Kopernik",
   "url": "https://www.youtube.com/channel/UCuaSMQWO4ZG4EMSXRL0fldA",
   "lang": ["pl"],
   "note": {
    "pl": "Nauka, YouTube",
    "en": "Nauka, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCx7EWheHmjCW3vX8K2d09vg",
   "name": "Geopop",
   "url": "https://www.youtube.com/channel/UCx7EWheHmjCW3vX8K2d09vg",
   "lang": ["it"],
   "note": {
    "it": "Scienza e società, YouTube",
    "en": "Scienza e società, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCkJ8uPxz6UvoI6ihgQJZnww",
   "name": "DW Brasil",
   "url": "https://www.youtube.com/channel/UCkJ8uPxz6UvoI6ihgQJZnww",
   "lang": ["pt"],
   "note": {
    "pt": "Jornalismo e reportagens, YouTube",
    "en": "Jornalismo e reportagens, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCQ1GpKa15ulyoQuxz7H4rng",
   "name": "DW Documental",
   "url": "https://www.youtube.com/channel/UCQ1GpKa15ulyoQuxz7H4rng",
   "lang": ["es"],
   "note": {
    "es": "Documentales, YouTube",
    "en": "Documentales, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCwI-JbGNsojunnHbFAc0M4Q",
   "name": "ARTE",
   "url": "https://www.youtube.com/channel/UCwI-JbGNsojunnHbFAc0M4Q",
   "lang": ["fr"],
   "note": {
    "fr": "Documentaires et culture, YouTube",
    "en": "Documentaires et culture, YouTube"
   }
  },
  {
   "kind": "youtube",
   "ref": "UCLLibJTCy3sXjHLVaDimnpQ",
   "name": "ARTE",
   "url": "https://www.youtube.com/channel/UCLLibJTCy3sXjHLVaDimnpQ",
   "lang": ["de"],
   "note": {
    "de": "Dokus und Wissen, YouTube",
    "en": "Dokus und Wissen, YouTube"
   }
  },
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
   "lang": ["fr"],
   "note": {
    "fr": "Logiciels libres et numérique"
   }
  },
  {
   "kind": "ptinst",
   "ref": "peertube.heise.de",
   "name": "heise online",
   "url": "https://peertube.heise.de",
   "lang": ["de"],
   "note": {
    "de": "Computer und Technik"
   }
  },
  {
   "kind": "ptinst",
   "ref": "mediathek.fs1.tv",
   "name": "FS1 Salzburg",
   "url": "https://mediathek.fs1.tv",
   "lang": ["de"],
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
  }
 ],
 "freigegeben": [
  {
   "host": "tilvids.com",
   "name": "TILvids"
  },
  {
   "host": "video.blender.org",
   "name": "Blender Video"
  },
  {
   "host": "peertube.beeldengeluid.nl",
   "name": "Beeld & Geluid"
  },
  {
   "host": "framatube.org",
   "name": "Framatube"
  },
  {
   "host": "peertube.heise.de",
   "name": "heise online"
  },
  {
   "host": "mediathek.fs1.tv",
   "name": "FS1 Salzburg"
  },
  {
   "host": "video.igem.org",
   "name": "iGEM"
  },
  {
   "host": "tube.rsi.cnr.it",
   "name": "Tube@CNR"
  }
 ],
 "laender": [
  {
   "kind": "youtube",
   "ref": "UCZHpIFMfoJJ_1QxNGLJTzyA",
   "name": "MrWissen2go",
   "url": "https://www.youtube.com/channel/UCZHpIFMfoJJ_1QxNGLJTzyA",
   "lang": [
    "de"
   ],
   "land": [
    "DE",
    "AT",
    "CH"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UCesjlAoEgN_Sz_cKTvKEmmw",
   "name": "Doktor Whatson",
   "url": "https://www.youtube.com/channel/UCesjlAoEgN_Sz_cKTvKEmmw",
   "lang": [
    "de"
   ],
   "land": [
    "DE",
    "AT",
    "CH"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UCdFkj0fA6VYJaty-v8_avvg",
   "name": "SRF Dokus & Reportagen",
   "url": "https://www.youtube.com/channel/UCdFkj0fA6VYJaty-v8_avvg",
   "lang": [
    "de"
   ],
   "land": [
    "CH"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UC6107grRI4m0o2-emgoDnAA",
   "name": "SmarterEveryDay",
   "url": "https://www.youtube.com/channel/UC6107grRI4m0o2-emgoDnAA",
   "lang": [
    "en"
   ],
   "land": [
    "US"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UCzR-rom72PHN9Zg7RML9EbA",
   "name": "PBS Eons",
   "url": "https://www.youtube.com/channel/UCzR-rom72PHN9Zg7RML9EbA",
   "lang": [
    "en"
   ],
   "land": [
    "US"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UCMOqf8ab-42UUQIdVoKwjlQ",
   "name": "Practical Engineering",
   "url": "https://www.youtube.com/channel/UCMOqf8ab-42UUQIdVoKwjlQ",
   "lang": [
    "en"
   ],
   "land": [
    "US"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UCAL3JXZSzSm8AlZyD3nQdBA",
   "name": "Primitive Technology",
   "url": "https://www.youtube.com/channel/UCAL3JXZSzSm8AlZyD3nQdBA",
   "lang": [
    "en"
   ],
   "land": [
    "AU"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UCoxcjq-8xIDTYp3uz647V5A",
   "name": "Numberphile",
   "url": "https://www.youtube.com/channel/UCoxcjq-8xIDTYp3uz647V5A",
   "lang": [
    "en"
   ],
   "land": [
    "GB"
   ]
  },
  {
   "kind": "youtube",
   "ref": "UCHpFyLQgg4h9VZuFyby7RbQ",
   "name": "サイエンスチャンネル（JST）",
   "url": "https://www.youtube.com/channel/UCHpFyLQgg4h9VZuFyby7RbQ",
   "lang": ["ja"],
   "land": ["JP"]
  },
  {
   "kind": "youtube",
   "ref": "UCFCtZJTuJhE18k8IXwmXTYQ",
   "name": "EBS 다큐",
   "url": "https://www.youtube.com/channel/UCFCtZJTuJhE18k8IXwmXTYQ",
   "lang": ["ko"],
   "land": ["KR"]
  },
  {
   "kind": "youtube",
   "ref": "UCiNrmbGfxRnzVVqg4a9banQ",
   "name": "公共電視-我們的島",
   "url": "https://www.youtube.com/channel/UCiNrmbGfxRnzVVqg4a9banQ",
   "lang": ["zh"],
   "land": ["TW"]
  },
  {
   "kind": "youtube",
   "ref": "UCc7pPNFBvIhI4iV7m8plJuA",
   "name": "DW हिन्दी",
   "url": "https://www.youtube.com/channel/UCc7pPNFBvIhI4iV7m8plJuA",
   "lang": ["hi"],
   "land": ["IN"]
  },
  {
   "kind": "youtube",
   "ref": "UCjr8T3-OrM9-DF_sCTuk0iA",
   "name": "DW Indonesia",
   "url": "https://www.youtube.com/channel/UCjr8T3-OrM9-DF_sCTuk0iA",
   "lang": ["id"],
   "land": ["ID"]
  },
  {
   "kind": "youtube",
   "ref": "UC0LSnqrwqtMwl2YwfUpO66g",
   "name": "الجزيرة الوثائقية",
   "url": "https://www.youtube.com/channel/UC0LSnqrwqtMwl2YwfUpO66g",
   "lang": ["ar"],
   "land": ["QA", "EG", "SA", "MA", "AE"]
  },
  {
   "kind": "youtube",
   "ref": "UCVgvnGSFU41kIhEc09aztEg",
   "name": "Arzamas",
   "url": "https://www.youtube.com/channel/UCVgvnGSFU41kIhEc09aztEg",
   "lang": ["ru"],
   "land": ["RU"]
  },
  {
   "kind": "youtube",
   "ref": "UCdVBWUBCuREx1Q2Ikw9R8Mw",
   "name": "TRT Belgesel",
   "url": "https://www.youtube.com/channel/UCdVBWUBCuREx1Q2Ikw9R8Mw",
   "lang": ["tr"],
   "land": ["TR"]
  },
  {
   "kind": "youtube",
   "ref": "UCuaSMQWO4ZG4EMSXRL0fldA",
   "name": "Centrum Nauki Kopernik",
   "url": "https://www.youtube.com/channel/UCuaSMQWO4ZG4EMSXRL0fldA",
   "lang": ["pl"],
   "land": ["PL"]
  },
  {
   "kind": "youtube",
   "ref": "UCx7EWheHmjCW3vX8K2d09vg",
   "name": "Geopop",
   "url": "https://www.youtube.com/channel/UCx7EWheHmjCW3vX8K2d09vg",
   "lang": ["it"],
   "land": ["IT"]
  },
  {
   "kind": "youtube",
   "ref": "UCkJ8uPxz6UvoI6ihgQJZnww",
   "name": "DW Brasil",
   "url": "https://www.youtube.com/channel/UCkJ8uPxz6UvoI6ihgQJZnww",
   "lang": ["pt"],
   "land": ["BR"]
  },
  {
   "kind": "youtube",
   "ref": "UCQ1GpKa15ulyoQuxz7H4rng",
   "name": "DW Documental",
   "url": "https://www.youtube.com/channel/UCQ1GpKa15ulyoQuxz7H4rng",
   "lang": ["es"],
   "land": ["ES", "MX", "AR", "CO"]
  },
  {
   "kind": "youtube",
   "ref": "UCwI-JbGNsojunnHbFAc0M4Q",
   "name": "ARTE",
   "url": "https://www.youtube.com/channel/UCwI-JbGNsojunnHbFAc0M4Q",
   "lang": ["fr"],
   "land": ["FR", "BE", "CH"]
  },
  {
   "kind": "youtube",
   "ref": "UCLLibJTCy3sXjHLVaDimnpQ",
   "name": "ARTE",
   "url": "https://www.youtube.com/channel/UCLLibJTCy3sXjHLVaDimnpQ",
   "lang": ["de"],
   "land": ["DE", "AT", "CH"]
  },
  {
   "kind": "youtube",
   "ref": "UCwRH985XgMYXQ6NxXDo8npw",
   "name": "Dinge erklärt – Kurzgesagt",
   "url": "https://www.youtube.com/channel/UCwRH985XgMYXQ6NxXDo8npw",
   "lang": ["de"],
   "land": ["DE", "AT", "CH"]
  },
  {
   "kind": "youtube",
   "ref": "UC5E9-r42JlymhLPnDv2wHuA",
   "name": "Terra X Lesch & Co",
   "url": "https://www.youtube.com/channel/UC5E9-r42JlymhLPnDv2wHuA",
   "lang": ["de"],
   "land": ["DE", "AT", "CH"]
  },
  {
   "kind": "youtube",
   "ref": "UCW39zufHfsuGgpLviKh297Q",
   "name": "DW Documentary",
   "url": "https://www.youtube.com/channel/UCW39zufHfsuGgpLviKh297Q",
   "lang": ["en"],
   "land": ["US", "GB", "CA", "AU", "IN"]
  },
  {
   "kind": "youtube",
   "ref": "UCsXVk37bltHxD1rDPwtNM8Q",
   "name": "Kurzgesagt",
   "url": "https://www.youtube.com/channel/UCsXVk37bltHxD1rDPwtNM8Q",
   "lang": ["en"],
   "land": ["US", "GB", "CA", "AU"]
  },
  {
   "kind": "youtube",
   "ref": "UCsooa4yRKGN_zEE8iknghZA",
   "name": "TED-Ed",
   "url": "https://www.youtube.com/channel/UCsooa4yRKGN_zEE8iknghZA",
   "lang": ["en"],
   "land": ["US"]
  },
  {
   "kind": "youtube",
   "ref": "UCHnyfMqiRRG1u-2MsSQLbXA",
   "name": "Veritasium",
   "url": "https://www.youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA",
   "lang": ["en"],
   "land": ["US", "AU"]
  },
  {
   "kind": "youtube",
   "ref": "UCwmZiChSryoWQCZMIQezgTg",
   "name": "BBC Earth",
   "url": "https://www.youtube.com/channel/UCwmZiChSryoWQCZMIQezgTg",
   "lang": ["en"],
   "land": ["GB"]
  },
  {
   "kind": "youtube",
   "ref": "UCpVm7bg6pXKo1Pr6k5kxG9A",
   "name": "National Geographic",
   "url": "https://www.youtube.com/channel/UCpVm7bg6pXKo1Pr6k5kxG9A",
   "lang": ["en"],
   "land": ["US"]
  },
  {
   "kind": "youtube",
   "ref": "UCAuUUnT6oDeKwE6v1NGQxug",
   "name": "TED",
   "url": "https://www.youtube.com/channel/UCAuUUnT6oDeKwE6v1NGQxug",
   "lang": ["en"],
   "land": ["US"]
  },
  {
   "kind": "youtube",
   "ref": "UCLA_DiR1FfKNvjuUpBHmylQ",
   "name": "NASA",
   "url": "https://www.youtube.com/channel/UCLA_DiR1FfKNvjuUpBHmylQ",
   "lang": ["en"],
   "land": ["US"]
  },
  {
   "kind": "ptinst",
   "ref": "tilvids.com",
   "name": "TILvids",
   "url": "https://tilvids.com",
   "lang": ["fr"],
   "land": ["FR", "BE"],
   "min": 50
  },
  {
   "kind": "ptinst",
   "ref": "framatube.org",
   "name": "Framatube",
   "url": "https://framatube.org",
   "lang": ["fr"],
   "land": ["FR"]
  },
  {
   "kind": "ptinst",
   "ref": "peertube.heise.de",
   "name": "heise online",
   "url": "https://peertube.heise.de",
   "lang": ["de"],
   "land": ["DE"]
  },
  {
   "kind": "ptinst",
   "ref": "mediathek.fs1.tv",
   "name": "FS1 Salzburg",
   "url": "https://mediathek.fs1.tv",
   "lang": ["de"],
   "land": ["AT"]
  },
  {
   "kind": "ptchan",
   "ref": "peertube.beeldengeluid.nl/openbeelden",
   "name": "Open Beelden",
   "url": "https://peertube.beeldengeluid.nl/c/openbeelden",
   "lang": ["nl"],
   "land": ["NL"]
  },
  {
   "kind": "ptinst",
   "ref": "tube.rsi.cnr.it",
   "name": "Tube@CNR",
   "url": "https://tube.rsi.cnr.it",
   "lang": ["it"],
   "land": ["IT"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Nigeria",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Nigeria",
   "land": ["NG"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Uganda",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Uganda",
   "land": ["UG"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Niger",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Niger",
   "land": ["NE"]
  },
  {
   "kind": "commons",
   "ref": "Videos from South Africa",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_South_Africa",
   "land": ["ZA"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Zambia",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Zambia",
   "land": ["ZM"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Botswana",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Botswana",
   "land": ["BW"]
  },
  {
   "kind": "commons",
   "ref": "Videos from India",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_India",
   "land": ["IN"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Nepal",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Nepal",
   "land": ["NP"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Bangladesh",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Bangladesh",
   "land": ["BD"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Thailand",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Thailand",
   "land": ["TH"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Laos",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Laos",
   "land": ["LA"]
  },
  {
   "kind": "commons",
   "ref": "Videos from China",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_China",
   "land": ["CN"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Japan",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Japan",
   "land": ["JP"]
  },
  {
   "kind": "commons",
   "ref": "Videos from South Korea",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_South_Korea",
   "land": ["KR"]
  },
  {
   "kind": "commons",
   "ref": "Videos from the United Arab Emirates",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_the_United_Arab_Emirates",
   "land": ["AE"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Turkey",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Turkey",
   "land": ["TR"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Mexico",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Mexico",
   "land": ["MX"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Peru",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Peru",
   "land": ["PE"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Germany",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Germany",
   "land": ["DE"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Austria",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Austria",
   "land": ["AT"]
  },
  {
   "kind": "commons",
   "ref": "Videos from France",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_France",
   "land": ["FR"]
  },
  {
   "kind": "commons",
   "ref": "Videos from the United Kingdom",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_the_United_Kingdom",
   "land": ["GB"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Poland",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Poland",
   "land": ["PL"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Sweden",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Sweden",
   "land": ["SE"]
  },
  {
   "kind": "commons",
   "ref": "Videos from Norway",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_Norway",
   "land": ["NO"]
  },
  {
   "kind": "commons",
   "ref": "Videos from the Czech Republic",
   "name": "Wikimedia Commons",
   "url": "https://commons.wikimedia.org/wiki/Category:Videos_from_the_Czech_Republic",
   "land": ["CZ"]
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
  "host:peertube.lyceeconnecte.fr",
  "host:www.pony.tube",
  "ptchan|peertube.uno/cinema_channel",
  "ptchan|peertube.uno/sicurezza_informatica",
  "ptchan|peertube.uno/socialnetwork_channel",
  "ptchan|peertube.uno/fibonacci_fucina",
  "host:peertube.mgtow.pl",
  "host:ufasofilmebi.net"
 ]
};
