'use strict';
/* Quellen-Logik: jede Quelle hat ein "kind"; PROV[kind].batch liefert zufällige Videos, resolve() die abspielbare Adresse. */
const NATIVE = location.hostname === 'appassets.androidplatform.net';
const rnd = n => Math.floor(Math.random() * n);
const pickOne = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const enc = encodeURIComponent;
const https = u => { try { const x = new URL(String(u || '').replace(/^http:/, 'https:')); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
const arr = v => v == null ? [] : Array.isArray(v) ? v : [v];
const plain = s => { const d = new DOMParser().parseFromString(String(s || ''), 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim(); };
class Hint extends Error {}

async function get(url, type = 'json') {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  try {
    const r = await (NATIVE ? fetch('/proxy?u=' + enc(url), { headers: { 'X-BB': '1' }, signal: c.signal }) : fetch(url, { signal: c.signal, credentials: 'omit' }));
    if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
    return type === 'json' ? await r.json() : await r.text();
  } finally { clearTimeout(t); }
}

/* Wartet auf mehrere Quellen, aber nicht auf die langsamste: Sobald eine etwas hat, bekommen die anderen noch kurz Zeit, nach cap ist Schluss. */
const SLOW = new Error('zu langsam');
const late = () => tx`Das dauert ungewöhnlich lange. Vielleicht ist die Verbindung gerade langsam.`;
const soon = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(no, ms, SLOW); })]).finally(() => clearTimeout(t)); };
const gather = (jobs, { grace = 3000, cap = 12000, some = x => arr(x).length > 0 } = {}) => new Promise(done => {
  const r = jobs.map(() => ({ status: 'rejected', reason: SLOW })); let left = jobs.length, g = 0; const end = () => { clearTimeout(c); clearTimeout(g); done(r.slice()); }, c = setTimeout(end, cap); if (!left) return end();
  jobs.forEach((p, i) => Promise.resolve(p).then(value => { r[i] = { status: 'fulfilled', value }; if (!g && some(value)) g = setTimeout(end, grace); }, reason => { r[i] = { status: 'rejected', reason }; }).then(() => { if (!--left) end(); }));
});

const DB = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('bb.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bb.' + k, JSON.stringify(v)); } catch {} }
};
const TOPICS = [['Weltraum','space'],['Meer','ocean'],['Musik','live music'],['Geschichte','history'],['Handwerk','workshop'],['Tiere','animals'],['Trickfilm','animation'],['Kochen','cooking'],['Technik','technology'],['Reisen','travel'],['Kunst','art'],['Natur','nature'],['Eisenbahn','railway'],['Garten','garden'],['Philosophie','philosophy'],['Retro-Spiele','retro gaming'],['Fotografie','photography'],['Fahrrad','bicycle'],['Theater','theatre'],['Kurzfilm','short film'],['Wissenschaft','science'],['Stadt','city'],['Berge','mountain'],['Interview','interview']];
// Videosprachen: eigener Name, Kürzel bei archive.org, Themenwörter in der Reihenfolge von TOPICS
const SPEECH = {
  de: ['Deutsch', 'ger OR deu OR German OR Deutsch'], en: ['English', 'eng OR English'],
  es: ['Español', 'spa OR Spanish', 'espacio|mar|música|historia|artesanía|animales|animación|cocina|tecnología|viajes|arte|naturaleza|tren|jardín|filosofía|videojuegos retro|fotografía|bicicleta|teatro|cortometraje|ciencia|ciudad|montaña|entrevista'],
  fr: ['Français', 'fre OR fra OR French', "espace|mer|musique|histoire|artisanat|animaux|animation|cuisine|technologie|voyage|art|nature|train|jardin|philosophie|jeux rétro|photographie|vélo|théâtre|court métrage|science|ville|montagne|interview"],
  it: ['Italiano', 'ita OR Italian', 'spazio|mare|musica|storia|artigianato|animali|animazione|cucina|tecnologia|viaggi|arte|natura|treno|giardino|filosofia|retrogaming|fotografia|bicicletta|teatro|cortometraggio|scienza|città|montagna|intervista'],
  pt: ['Português', 'por OR Portuguese', 'espaço|mar|música|história|artesanato|animais|animação|culinária|tecnologia|viagem|arte|natureza|trem|jardim|filosofia|jogos retrô|fotografia|bicicleta|teatro|curta-metragem|ciência|cidade|montanha|entrevista'],
  pl: ['Polski', 'pol OR Polish', 'kosmos|morze|muzyka|historia|rzemiosło|zwierzęta|animacja|gotowanie|technologia|podróże|sztuka|przyroda|kolej|ogród|filozofia|retro gry|fotografia|rower|teatr|film krótkometrażowy|nauka|miasto|góry|wywiad'],
  tr: ['Türkçe', 'tur OR Turkish', 'uzay|deniz|müzik|tarih|el sanatları|hayvanlar|animasyon|yemek|teknoloji|seyahat|sanat|doğa|tren|bahçe|felsefe|retro oyun|fotoğraf|bisiklet|tiyatro|kısa film|bilim|şehir|dağ|röportaj'],
  ru: ['Русский', 'rus OR Russian', 'космос|море|музыка|история|ремесло|животные|мультфильм|кулинария|техника|путешествия|искусство|природа|железная дорога|сад|философия|ретро игры|фотография|велосипед|театр|короткометражка|наука|город|горы|интервью'],
  ar: ['العربية', 'ara OR Arabic', 'الفضاء|البحر|موسيقى|تاريخ|حرف يدوية|حيوانات|رسوم متحركة|طبخ|تكنولوجيا|سفر|فن|طبيعة|قطار|حديقة|فلسفة|ألعاب قديمة|تصوير|دراجة|مسرح|فيلم قصير|علوم|مدينة|جبال|مقابلة'],
  id: ['Bahasa Indonesia', 'ind OR Indonesian', 'luar angkasa|laut|musik|sejarah|kerajinan|hewan|animasi|memasak|teknologi|perjalanan|seni|alam|kereta api|kebun|filsafat|game retro|fotografi|sepeda|teater|film pendek|sains|kota|gunung|wawancara'],
  hi: ['हिन्दी', 'hin OR Hindi', 'अंतरिक्ष|समुद्र|संगीत|इतिहास|हस्तशिल्प|जानवर|एनिमेशन|खाना|तकनीक|यात्रा|कला|प्रकृति|रेल|बगीचा|दर्शन|पुराने गेम|फोटोग्राफी|साइकिल|नाटक|लघु फिल्म|विज्ञान|शहर|पहाड़|साक्षात्कार'],
  zh: ['中文', 'chi OR zho OR cmn OR Chinese OR Mandarin', '太空|海洋|音乐|历史|手工|动物|动画|烹饪|科技|旅行|艺术|自然|铁路|花园|哲学|复古游戏|摄影|自行车|戏剧|短片|科学|城市|山|访谈'],
  ko: ['한국어', 'kor OR Korean', '우주|바다|음악|역사|공예|동물|애니메이션|요리|기술|여행|예술|자연|기차|정원|철학|레트로 게임|사진|자전거|연극|단편 영화|과학|도시|산|인터뷰'],
  ja: ['日本語', 'jpn OR Japanese', '宇宙|海|音楽|歴史|工芸|動物|アニメーション|料理|技術|旅行|芸術|自然|鉄道|庭|哲学|レトロゲーム|写真|自転車|演劇|短編映画|科学|都市|山|インタビュー']
};
if (DICT && SPEECH[LANG][2]) SPEECH[LANG][2].split('|').forEach((w, i) => { DICT[TOPICS[i][0]] = w[0].toLocaleUpperCase(LANG) + w.slice(1); }); // Themennamen der Oberfläche
const spoken = () => S.set.lang === 'all' ? null : S.set.lang === 'deen' ? ['de', 'en'] : [S.set.lang];
function topicWords(t) { // Suchwörter eines Themas in den gewählten Sprachen
  const l = spoken() || (SPEECH[LANG][2] ? [LANG, 'en'] : ['de', 'en']); // ohne Auswahl: Sprache der App plus Englisch
  return l.map(x => x === 'de' ? t[0] : x === 'en' ? t[1] : SPEECH[x][2].split('|')[TOPICS.indexOf(t)]);
}
// Historische Filme haben sehr kleine Anteile, sonst wirkt die App wie ein Filmmuseum. mono: die ganze Seite hat nur die Sprache aus speech, auch wenn die Videos keine Angabe haben.
// min: so oft muss ein Video mindestens angesehen worden sein. q: Zusatzfilter für archive.org. w: Anteil beim Ziehen. speech: Sprachen der Quelle.
const PRESETS = [
  { kind: 'commons', ref: 'Videos by Terra X|Videos by Terra X with German subtitle file unchecked', name: 'Terra X', note: {"de": "Kurze Erklärfilme vom ZDF", "en": "Short explainers from German TV (ZDF)", "es": "Vídeos explicativos de la TV alemana (ZDF)", "fr": "Courtes explications de la télé allemande (ZDF)", "it": "Brevi video della TV tedesca (ZDF)", "pt": "Vídeos explicativos da TV alemã (ZDF)", "pl": "Krótkie filmy niemieckiej telewizji ZDF", "tr": "Alman televizyonu ZDF’den kısa anlatımlar", "ru": "Короткие ролики немецкого ТВ (ZDF)", "ar": "شروحات قصيرة من التلفزيون الألماني ZDF", "id": "Video penjelasan singkat dari TV Jerman (ZDF)", "hi": "जर्मन टीवी ZDF के छोटे व्याख्या वीडियो", "zh": "德国电视二台的科普短片", "ko": "독일 ZDF 방송의 짧은 해설 영상", "ja": "ドイツZDFの短い解説動画"}, url: 'https://commons.wikimedia.org/wiki/Category:Videos_by_Terra_X', speech: ['de'], on: true },
  { kind: 'commons', ref: 'Featured media', name: 'Wikimedia Featured', note: {"de": "Von der Wikipedia-Gemeinschaft ausgezeichnet", "en": "Awarded by the Wikipedia community", "es": "Premiados por la comunidad de Wikipedia", "fr": "Distinguées par la communauté Wikipédia", "it": "Premiati dalla comunità di Wikipedia", "pt": "Premiados pela comunidade da Wikipédia", "pl": "Wyróżnione przez społeczność Wikipedii", "tr": "Vikipedi topluluğunca ödüllendirildi", "ru": "Отмечены сообществом Википедии", "ar": "مميزة باختيار مجتمع ويكيبيديا", "id": "Pilihan komunitas Wikipedia", "hi": "विकिपीडिया समुदाय द्वारा चुने गए", "zh": "维基百科社区评选的优秀视频", "ko": "위키백과 공동체가 뽑은 영상", "ja": "ウィキペディアのコミュニティが選出"}, url: 'https://commons.wikimedia.org/wiki/Category:Featured_media', on: true },
  { kind: 'ptinst', ref: 'tilvids.com', name: 'TILvids', note: {"de": "Wissen und Technik, von Hand ausgewählt", "en": "Hand-picked science and tech", "es": "Ciencia y tecnología, seleccionadas a mano", "fr": "Sciences et technique, choisies à la main", "it": "Scienza e tecnologia, scelte a mano", "pt": "Ciência e tecnologia, escolhidas a dedo", "pl": "Nauka i technika, wybrane ręcznie", "tr": "Elle seçilmiş bilim ve teknoloji", "ru": "Наука и техника, отобрано вручную", "ar": "علوم وتقنية مختارة يدويًا", "id": "Sains dan teknologi pilihan", "hi": "चुने हुए विज्ञान और तकनीक वीडियो", "zh": "人工精选的科学与科技", "ko": "엄선한 과학과 기술", "ja": "厳選された科学と技術"}, url: 'https://tilvids.com', min: 50, speech: ['fr'], on: true },
  { kind: 'ptchan', ref: 'peertube.beeldengeluid.nl/themindoftheuniverse', name: 'The Mind of the Universe', still: true, note: {"de": "Große Forscher im Gespräch", "en": "Leading scientists in conversation", "es": "Conversaciones con grandes científicos", "fr": "Entretiens avec de grands scientifiques", "it": "Conversazioni con grandi scienziati", "pt": "Conversas com grandes cientistas", "pl": "Rozmowy z wybitnymi naukowcami", "tr": "Önde gelen bilim insanlarıyla söyleşiler", "ru": "Беседы с выдающимися учёными", "ar": "حوارات مع كبار العلماء", "id": "Percakapan dengan ilmuwan terkemuka", "hi": "प्रमुख वैज्ञानिकों से बातचीत", "zh": "对话顶尖科学家", "ko": "저명한 과학자들과의 대화", "ja": "一流の科学者との対話"}, url: 'https://peertube.beeldengeluid.nl/c/themindoftheuniverse', speech: ['en'], w: .5, on: true },
  { kind: 'archive', ref: 'collection:silent_films', q: 'year:[1895 TO 1930] AND downloads:[5000 TO 99999999] AND avg_rating:[3.5 TO 5]', name: 'Stummfilme', note: {"de": "Chaplin, Keaton und andere Klassiker", "en": "Chaplin, Keaton and other classics", "es": "Chaplin, Keaton y otros clásicos", "fr": "Chaplin, Keaton et autres classiques", "it": "Chaplin, Keaton e altri classici", "pt": "Chaplin, Keaton e outros clássicos", "pl": "Chaplin, Keaton i inne klasyki", "tr": "Chaplin, Keaton ve diğer klasikler", "ru": "Чаплин, Китон и другая классика", "ar": "تشابلن وكيتون وكلاسيكيات أخرى", "id": "Chaplin, Keaton, dan film klasik lain", "hi": "चैपलिन, कीटन और अन्य क्लासिक", "zh": "卓别林、基顿等经典默片", "ko": "채플린, 키턴 등 고전 영화", "ja": "チャップリン、キートンなどの名作"}, url: 'https://archive.org/details/silent_films', w: .12, on: true },
  // Nur bis 1930: in den großen Spielfilm-Sammlungen liegen auch Raubkopien neuerer Filme, ältere sind in den USA gemeinfrei
  { kind: 'archive', ref: 'collection:feature_films', q: 'year:[1895 TO 1930] AND downloads:[10000 TO 99999999]', name: 'Kinoklassiker', note: {"de": "Große Spielfilme bis 1930", "en": "Great feature films up to 1930", "es": "Grandes películas hasta 1930", "fr": "Grands films jusqu’en 1930", "it": "Grandi film fino al 1930", "pt": "Grandes filmes até 1930", "pl": "Wielkie filmy do 1930 roku", "tr": "1930’a kadar büyük filmler", "ru": "Великие фильмы до 1930 года", "ar": "أفلام كبرى حتى عام 1930", "id": "Film besar hingga 1930", "hi": "1930 तक की महान फ़िल्में", "zh": "1930年以前的经典长片", "ko": "1930년까지의 명작 영화", "ja": "1930年までの名作長編"}, url: 'https://archive.org/details/feature_films', w: .1, on: true },
  { kind: 'archive', ref: 'collection:(georgesmelies OR segundodechomon)', name: 'Méliès & Chomón', note: {"de": "Zaubertricks aus den Anfängen des Kinos", "en": "Magic tricks from the dawn of cinema", "es": "Trucos de magia de los inicios del cine", "fr": "Tours de magie des débuts du cinéma", "it": "Trucchi magici dagli albori del cinema", "pt": "Truques de magia dos primórdios do cinema", "pl": "Magiczne sztuczki z początków kina", "tr": "Sinemanın ilk yıllarından sihir oyunları", "ru": "Волшебные трюки из ранних лет кино", "ar": "خدع سحرية من بدايات السينما", "id": "Trik sulap dari awal mula sinema", "hi": "सिनेमा के शुरुआती दौर के जादुई करतब", "zh": "电影诞生之初的魔术奇观", "ko": "영화 초창기의 마술 트릭", "ja": "映画草創期のトリック映像"}, url: 'https://archive.org/details/georgesmelies', w: .07, on: true },
  { kind: 'archive', ref: 'collection:prelinger', q: 'downloads:[5000 TO 99999999] AND avg_rating:[3.5 TO 5]', name: 'Prelinger-Archiv', note: 'Alte Lehr- und Werbefilme', url: 'https://archive.org/details/prelinger', w: .15, on: true },
  { kind: 'archive', ref: 'collection:classic_cartoons', q: 'downloads:[5000 TO 99999999]', name: 'Klassische Cartoons', note: 'archive.org', url: 'https://archive.org/details/classic_cartoons', w: .2, on: true },
  { kind: 'archive', ref: 'collection:computerchronicles', q: 'downloads:[3000 TO 99999999]', name: 'Computer Chronicles', note: 'Computer-Fernsehen der 80er und 90er', url: 'https://archive.org/details/computerchronicles', w: .15, on: true },
  { kind: 'ptinst', ref: 'video.blender.org', name: 'Blender Video', note: 'Animationsfilme und Making-ofs', url: 'https://video.blender.org', min: 100, w: .5, on: true },
  { kind: 'nasa', ref: '', name: 'NASA', note: 'Raumfahrt', url: 'https://images.nasa.gov', on: true },
  { kind: 'loc', ref: '', name: 'Library of Congress', note: {"de": "Historische Filme und Vorträge", "en": "Historic films and talks", "es": "Películas históricas y charlas", "fr": "Films historiques et conférences", "it": "Film storici e conferenze", "pt": "Filmes históricos e palestras", "pl": "Filmy historyczne i wykłady", "tr": "Tarihî filmler ve konuşmalar", "ru": "Исторические фильмы и лекции", "ar": "أفلام تاريخية ومحاضرات", "id": "Film sejarah dan ceramah", "hi": "ऐतिहासिक फ़िल्में और व्याख्यान", "zh": "历史影片与讲座", "ko": "역사 영상과 강연", "ja": "歴史的な映画と講演"}, url: 'https://www.loc.gov/film-and-videos/', speech: ['en'], w: .15, on: true },
  { kind: 'sepia', ref: '', name: 'PeerTube-Netz', note: 'Unabhängige Videoseiten weltweit', min: 100, w: .35, on: false }, // auch raubkopierte Filme dabei, deshalb nicht von allein an und nur mit freier Lizenz
  { kind: 'ptinst', ref: 'peertube.heise.de', name: 'heise online', note: {"de": "Computer und Technik", "en": "Computers and tech, in German", "es": "Informática y tecnología, en alemán", "fr": "Informatique et technique, en allemand", "it": "Computer e tecnologia, in tedesco", "pt": "Computadores e tecnologia, em alemão", "pl": "Komputery i technika, po niemiecku", "tr": "Bilgisayar ve teknoloji, Almanca", "ru": "Компьютеры и техника, на немецком", "ar": "الحاسوب والتقنية، بالألمانية", "id": "Komputer dan teknologi, dalam bahasa Jerman", "hi": "कंप्यूटर और तकनीक, जर्मन में", "zh": "電腦與科技（德語）", "ja": "コンピューターと技術（ドイツ語）", "ko": "컴퓨터와 기술(독일어)"}, url: 'https://peertube.heise.de', speech: ['de'], mono: true, w: .6, on: true },
  { kind: 'ccc', ref: '', name: 'Chaos Computer Club', note: 'Vorträge, media.ccc.de', url: 'https://media.ccc.de', speech: ['de', 'en'], w: .5, on: true },
  { kind: 'commons', ref: '', name: 'Wikimedia Commons', note: 'Bunt gemischt', url: 'https://commons.wikimedia.org', on: false },
  { kind: 'archive', ref: 'collection:FedFlix', name: 'FedFlix', note: 'Filme aus US-Behörden, archive.org', url: 'https://archive.org/details/FedFlix', on: false } // enthält auch Kriegs- und KZ-Aufnahmen, deshalb nicht von allein an
];
const sid = s => s.kind + '|' + s.ref;

/* ---------- Liste im Internet: Vorschläge und Sperren, einmal am Tag geholt. Ändern: quellen.json im Projekt, ohne App-Update ---------- */
const LIST = 'https://raw.githubusercontent.com/QuoterBackflip/Bin-bble-breacker-2/main/quellen.json';
function readList(d) { // nur, was die App kennt und was sauber aussieht
  const word = x => typeof x === 'string' || !!x && typeof x === 'object' && typeof (x.en || x.de) === 'string';
  return { offer: arr(d.vorschlaege).filter(s => s && /^(archive|ptinst|ptchan|ptacc|youtube|feed|ccc|commons)$/.test(s.kind) && typeof s.ref === 'string' && s.ref && word(s.name) && word(s.note || '') && https(s.url)), ban: new Set(arr(d.gesperrt).filter(x => typeof x === 'string')),
    lands: arr(d.laender || BUILTIN.laender).filter(x => x && /^(ptinst|ptchan|ptacc|youtube|feed|ccc|commons|archive)$/.test(x.kind) && typeof x.ref === 'string' && x.ref && typeof x.name === 'string' && https(x.url) && arr(x.land).some(l => /^[A-Z]{2}$/.test(l))), // Quellen je Land
    allow: new Map(arr(d.freigegeben || BUILTIN.freigegeben).filter(x => x && typeof x.host === 'string').map(x => [x.host.toLowerCase(), String(x.name || x.host)])) }; // PeerTube nur von diesen Seiten: von Hand geprüft, keine offene Anmeldung
}
// Die mitgelieferte Liste gilt, solange die aus dem Internet älter ist. Sperren aus beiden bleiben immer gültig.
const newest = d => d && String(d.stand || '') >= BUILTIN.stand ? d : { ...BUILTIN, gesperrt: [...BUILTIN.gesperrt, ...arr((d || {}).gesperrt)] };
let LISTED = readList(newest(DB.get('list', null)));
async function refreshList() {
  if (Date.now() - DB.get('listAt', 0) < 20 * 3600000) return;
  const d = JSON.parse(await get(LIST, 'text')); if (!Array.isArray(d.vorschlaege)) return;
  DB.set('list', d); DB.set('listAt', Date.now()); LISTED = readList(newest(d));
}
const said = x => typeof x === 'string' ? tr(x) : x ? x[LANG] || x.en || x.de : '';
const inGroup = s => !S.set.group || arr(s.groups).includes(S.set.group);
const offers = () => LISTED.offer.filter(s => !LISTED.lands.some(x => sid(x) === sid(s)) && (!s.lang || arr(s.lang).some(x => x === LANG || x === S.set.lang)) && !S.sources.some(x => sid(x) === sid(s)) && !bannedSrc(s)).sort((a, b) => !!b.lang - !!a.lang).map(({ lang, ...s }) => ({ ...s, name: typeof s.name === 'string' ? s.name : said(s.name), note: said(s.note) }));
// Gesperrt wird ein Video („ia:kennung“), eine ganze Seite („host:beispiel.org“) oder eine Quelle bzw. ein Kanal („ptchan|seite/kanal“).
// Offene Sammlungen bei archive.org prüft niemand, die bleiben draußen.
const OPENIA = /opensource_movies|collection:\(?community/;
const bannedSrc = s => LISTED.ban.has(sid(s)) || S.block.includes(sid(s)) || s.kind === 'archive' && OPENIA.test(s.ref) || /^pt/.test(s.kind) && bannedHost(s.ref.split('/')[0]);
// „host:*.beispiel.org“ sperrt alle Seiten darunter.
const bannedHost = h => !LISTED.allow.has(String(h).toLowerCase()) || LISTED.ban.has('host:' + h) || h.split('.').some((_, i, a) => LISTED.ban.has('host:*.' + a.slice(i + 1).join('.')));
const banned = v => (LISTED.ban.has(v.key) || S.block.includes(v.key) || /^wm:/.test(v.key) && RUDE.test(v.title) || !!v.host && bannedHost(v.host) || !!v.channel && bannedSrc(v.channel));
const S = { sources: DB.get('sources', null) || PRESETS.map(p => ({ ...p, preset: true })), likes: DB.get('likes', []), later: DB.get('later', []), seen: DB.get('seen', []), set: { len: 'all', lang: 'all', count: '10', mode: 'win', auto: 'yes', steer: 'yes', scout: 'yes', subs: 'yes', even: 'yes', vol: 1, era: 0, ui: 'auto', group: '', ...DB.get('set', {}) }, log: DB.get('log', []), trash: DB.get('trash', []), junk: DB.get('junk', {}), lists: DB.get('lists', []), block: arr(DB.get('block', null)) };
const save = () => { DB.set('sources', S.sources); DB.set('likes', S.likes); DB.set('later', S.later); DB.set('seen', S.seen.slice(-1500)); DB.set('set', S.set); DB.set('log', S.log.slice(-600)); DB.set('trash', S.trash.slice(-1000)); DB.set('junk', S.junk); DB.set('lists', S.lists); DB.set('block', S.block); };
{ const old = DB.get('presets', null), had = new Set(old || S.sources.map(sid)); // neue Startquellen auch bei schon benutzter App ergänzen, gelöschte nicht zurückholen
  for (const p of PRESETS) if (!had.has(sid(p)) && !S.sources.some(x => sid(x) === sid(p))) S.sources.push({ ...p, preset: true });
  DB.set('presets', PRESETS.map(sid));
  S.sources = S.sources.map(s => { const p = s.preset && PRESETS.find(p => sid(p) === sid(s)); return p ? { ...p, preset: true, on: s.on, ...(s.groups ? { groups: s.groups } : {}) } : s; }); // Filter und Texte immer vom neuesten Stand
  if (DB.get('presetsV', 1) < 3) { for (const s of S.sources) if (s.preset && (s.ref === 'collection:FedFlix' || s.kind === 'sepia')) s.on = false; DB.set('presetsV', 3); DB.set('sources', S.sources); }
  if (DB.get('presetsV', 1) < 4) { for (const s of S.sources) if (s.preset && s.kind === 'ccc') s.on = true; DB.set('presetsV', 4); DB.set('sources', S.sources); } }
S.sources = S.sources.filter(s => !(s.kind === 'archive' && OPENIA.test(s.ref))); // offene Sammlung ohne Prüfung, gibt es nicht mehr
if (S.set.lang !== 'deen' && !SPEECH[S.set.lang]) S.set.lang = 'all';
try { localStorage.removeItem('bb.aikey'); localStorage.removeItem('bb.ai'); localStorage.removeItem('bb.ytkey'); } catch {} // Schlüssel früherer Versionen löschen
S.sources = S.sources.filter(s => s.kind !== 'ytall');
if (S.set.mode === 'tv') S.set.mode = 'win';

/* ---------- Themen: was war diese Woche dran, was fehlt ---------- */
const CAT = { Music: 'Musik', Art: 'Kunst', Travels: 'Reisen', 'How To': 'Handwerk', 'Science & Technology': 'Technik', Animals: 'Tiere', Food: 'Kochen', 10: 'Musik', 15: 'Tiere', 19: 'Reisen', 26: 'Handwerk', 28: 'Technik' };
const FIX = { nasa: 'Weltraum', ccc: 'Technik' };
function topicOf(v) {
  if (v.topic) return v.topic;
  const tags = arr(v.tags).map(x => String(x).toLowerCase()), title = ' ' + v.title.toLowerCase().replace(/[^\p{L}\p{M}]+/gu, ' ') + ' ';
  const hit = TOPICS.find(t => t.some(w => tags.includes(w.toLowerCase()) || title.includes(' ' + w.toLowerCase() + ' ')));
  return hit ? hit[0] : CAT[v.cat] || FIX[v.kind] || (/classic_cartoons/.test((v.from || {}).id) ? 'Trickfilm' : /computerchronicles/.test((v.from || {}).id) ? 'Technik' : 'Sonstiges');
}
function week() { const from = Date.now() - 7 * 864e5, m = new Map(); for (const e of S.log) if (e.t > from) m.set(e.k, (m.get(e.k) || 0) + 1); return m; }
function pickTopic() { // je öfter gesehen oder gemocht, desto seltener
  if (S.set.steer !== 'yes') return pickOne(TOPICS);
  const w = week(), fav = new Map(); for (const v of S.likes) { const k = topicOf(v); fav.set(k, (fav.get(k) || 0) + 1); }
  const g = TOPICS.map(t => 1 / (1 + (w.get(t[0]) || 0) + (fav.get(t[0]) || 0)) ** 2);
  let r = Math.random() * g.reduce((a, b) => a + b, 0); return TOPICS.find((t, i) => (r -= g[i]) <= 0) || pickOne(TOPICS);
}

/* ---------- Zeitregler: nimmt nur Videos, bei denen ein Jahr angegeben ist ---------- */
const ERAS = [['Alle'], ['Vor 1950', 1880, 1949], ['1950–1959', 1950, 1959], ['1960–1969', 1960, 1969], ['1970–1979', 1970, 1979], ['1980–1989', 1980, 1989], ['1990–1999', 1990, 1999], ['2000–2009', 2000, 2009], ['2010–2019', 2010, 2019], ['Ab 2020', 2020, 2099]];
const era = () => ERAS[S.set.era] && S.set.era > 0 ? { from: ERAS[S.set.era][1], to: ERAS[S.set.era][2] } : null;
const yearOf = x => +(String(x || '').match(/\b(1[89]\d\d|20\d\d)/) || [])[1] || 0;
// Vor 2010 sagt das Hochladejahr nichts über das Alter, da zählt nur, was ein echtes Jahr kennt.
const inEra = s => { const e = era(); return !e || /^(archive|loc)$/.test(s.kind) || e.from >= 2000 && /^(ccc|nasa)$/.test(s.kind) || e.from >= 2010 && !/^(feed|commons)$/.test(s.kind); };
const iaEra = () => { const e = era(); return e ? ` AND year:[${e.from} TO ${e.to}]` : ''; };

/* ---------- Frisches: etwa jedes zweite Video ist höchstens ein halbes Jahr alt ---------- */
const FRESH = 183 * 864e5, since = () => Date.now() - FRESH, isNew = v => v.at >= since() && v.at < Date.now() + 2 * 864e5;
const timeOf = x => Date.parse(x || '') || 0;
const canNew = s => /^(ptinst|ptchan|ptacc|sepia|youtube|feed|ccc|nasa|land)$/.test(s.kind) && !s.still; // still: da kommt nichts mehr nach

/* ---------- PeerTube ---------- */
const HOST = /^[a-z0-9.-]+\.[a-z]{2,}$/i;
function ptItem(v, host) {
  const ch = v.channel || {}, h = ch.host || (v.account || {}).host || host;
  if (!HOST.test(h) || !v.uuid || v.isLive || v.nsfw) return null;
  return { key: 'pt:' + v.uuid, kind: 'pt', host: h, id: v.uuid, title: plain(v.name), by: plain(ch.displayName || ch.name), dur: +v.duration || 0, tags: arr(v.tags), cat: (v.category || {}).label, views: v.views, free: (v.licence || {}).id >= 1 && v.licence.id <= 7, year: yearOf(v.originallyPublishedAt || v.publishedAt), at: timeOf(v.originallyPublishedAt || v.publishedAt), page: `https://${h}/w/${v.uuid}`,
    poster: https(v.thumbnailUrl) || (v.thumbnailPath ? `https://${host || h}${v.thumbnailPath}` : ''),
    channel: ch.name ? { kind: 'ptchan', ref: h + '/' + ch.name, name: plain(ch.displayName || ch.name), note: h, url: `https://${h}/c/${ch.name}` } : null };
}
const durQ = () => ({ all: '', mini: '&durationMax=179', short: '&durationMax=599', mid: '&durationMin=600&durationMax=1800', long: '&durationMin=1801' })[S.set.len] || '';
const langQ = () => (spoken() || []).flatMap(x => x === 'zh' ? ['zh', 'zh-Hans', 'zh-Hant'] : [x]).map(x => '&languageOneOf[]=' + x).join('');
const iaLang = () => spoken() ? ` AND language:(${spoken().map(x => SPEECH[x][1]).join(' OR ')})` : '';
// Welche Quellen können zur gewählten Sprache etwas sagen? Eigene Kanäle und Feeds sind bewusst gewählt und bleiben.
const inLang = s => { const l = spoken(); return !l ? true : s.kind === 'land' ? landOf(s.ref).length > 0 : !s.preset || arr(s.speech).some(x => l.includes(x)) || /^(sepia|archive|ptinst)$/.test(s.kind) || s.kind === 'nasa' && l.includes('en') || s.kind === 'ccc' && l.some(x => x === 'de' || x === 'en'); };
// Spricht eine mitgelieferte Quelle weder die Sprache der App noch Englisch, kommt sie ohne Sprachauswahl nur selten.
const near = s => spoken() || !s.preset || !s.speech || s.speech.some(x => x === LANG || x === 'en') ? 1 : .2;
/* Länder: jedes Land ist eine Quelle (kind „land“), die aus allen Quellen dieses Landes in quellen.json zieht. */
const landOf = (ref, l = spoken()) => LISTED.lands.filter(x => arr(x.land).includes(ref) && (!l || arr(x.lang).some(y => l.includes(y))) && !bannedSrc(x) && (NATIVE || x.kind !== 'youtube'));
const landNames = (() => { try { return new Intl.DisplayNames([LANG], { type: 'region' }); } catch { return null; } })();
const landName = c => landNames && landNames.of(c) || c;
for (const s of S.sources) if (s.kind === 'land') s.name = landName(s.ref); // Ländernamen in der Sprache der App
const flag = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt()));
const lands = () => [...new Set(LISTED.lands.flatMap(x => arr(x.land)))].filter(c => /^[A-Z]{2}$/.test(c) && landOf(c, null).length).sort((a, b) => landName(a).localeCompare(landName(b), LANG));
function homeLand() { // Land aus der Handysprache („de-AT“), sonst das naheliegende zur Sprache der App
  const all = lands(), r = (navigator.languages || []).map(x => (/^[a-z]{2,3}(?:-[A-Z][a-z]{3})?-([A-Z]{2})$/.exec(x) || [])[1]).find(Boolean);
  if (r) return all.includes(r) ? r : ''; const c = { de: 'DE', en: 'US', es: 'ES', fr: 'FR', it: 'IT', pt: 'BR', pl: 'PL', tr: 'TR', ru: 'RU', ar: 'EG', id: 'ID', hi: 'IN', zh: 'TW', ko: 'KR', ja: 'JP' }[LANG]; return all.includes(c) ? c : '';
}
const landSrc = ref => ({ kind: 'land', ref, name: landName(ref), note: '', url: 'https://github.com/QuoterBackflip/Bin-bble-breacker-2', found: true, on: true });
const setLand = (ref, on) => { const s = S.sources.find(x => x.kind === 'land' && x.ref === ref); if (s) { s.on = on; if (on) delete S.junk[sid(s)]; } else if (on) S.sources.push(landSrc(ref)); save(); };
// Alle eingeschalteten Länder teilen sich einen festen Anteil, damit fünf Länder nicht alles andere verdrängen.
const share = s => s.kind === 'land' ? 6 / Math.max(1, S.sources.filter(x => x.on && x.kind === 'land').length) : s.w || 1;
const eraQ = () => { const e = era(); return e ? `&startDate=${e.from}-01-01T00:00:00.000Z&endDate=${e.to}-12-31T23:59:59.000Z` : ''; };
const sepia = (q, start, count, sort = '') => get(`https://sepiasearch.org/api/v1/search/videos?search=${enc(q)}&start=${start}&count=${count}&nsfw=false${durQ()}${langQ()}${eraQ()}${sort && '&sort=' + sort}`);
// Müllfilter für mitgelieferte, vorgeschlagene und automatisch gefundene Quellen. Was jemand selbst hinzufügt, bleibt ungefiltert.
const minViews = s => s.kind === 'sepia' && spoken() && !spoken().includes('en') ? 20 : s.min || 0; // kleinere Sprachen haben weniger Zuschauer
const DULL = /^\W*(test|essai|prueba|prova|untitled|unnamed|ohne titel|sans titre)(\W|\d|$)|^(img|vid|dsc|mov|mvi|pxl|gopr|video)?[\s_-]*\d[\d\s_.-]*(\.\w{2,4})?$|\b(home movies?|outtakes?|stock (footage|scenes?|shots?)|livestream test)\b/i;
const offerOf = s => LISTED.offer.find(o => sid(o) === sid(s));
const iaQ2 = s => { const q = s.q || (offerOf(s) || {}).q; return typeof q === 'string' && q ? ' AND ' + q : ''; };
const poor = (v, s) => !!(s.preset || s.found || s.kind !== 'youtube' && offerOf(s)) && (s.kind === 'sepia' && !v.free || DULL.test(v.title) || v.views != null && v.views < minViews(s) || S.set.len === 'all' && v.dur > 0 && v.dur < 45);
function mixed(l, n = 3) { const m = new Map(); return shuffle(l).filter(v => { const k = v.channel ? sid(v.channel) : v.key, c = (m.get(k) || 0) + 1; m.set(k, c); return c <= n; }); } // höchstens n vom selben Kanal, damit keine Serie alles füllt
/* Liste nach Aufrufen sortiert: zufällig hineingreifen, aber nur so tief, wie genug Leute zugeschaut haben. Die Tiefe merkt sich cache[k]. */
async function popular(load, cache, k, min, item, ok) {
  if (cache[k] == null) {
    const d = await load(0, 50), l = arr(d.data); cache[k] = Math.min(d.total || 0, 5000);
    if (l.length < 50 || l[l.length - 1].views < min) { cache[k] = 0; cache[k + '#'] = l.map(item).filter(v => v && ok(v)); }
  }
  if (!cache[k]) return mixed(cache[k + '#']);
  for (let i = 0; i < 5; i++) {
    const at = rnd(Math.max(1, cache[k] - 49)), l = arr((await load(at, 50)).data), good = l.map(item).filter(v => v && ok(v));
    if (!l.length || l[l.length - 1].views < min) cache[k] = Math.max(50, at + l.filter(v => v.views >= min).length);
    if (good.length) return mixed(good);
  }
  return [];
}
async function paged(url, cache) { // zufällige Seite einer PeerTube-Liste
  let total = cache.total, d;
  if (total == null) { d = await get(url(0)); total = cache.total = d.total || 0; if (total <= 20) return d.data || []; }
  d = await get(url(rnd(Math.max(1, Math.min(total, 5000) - 19)))); return d.data || [];
}
/* ---------- Archive ---------- */
const secs = v => { if (/^[\d.]+$/.test(v || '')) return +v; const p = String(v || '').split(':').map(Number); return p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); };
const iaQ = (q, page, rows, extra = '') => get(`https://archive.org/advancedsearch.php?q=${enc(q)}&fl[]=identifier,title,creator,subject,year,collection&rows=${rows}&page=${page}${extra}&output=json`).then(d => d.response || { docs: [], numFound: 0 });
const iaSub = d => arr(d.subject).flatMap(x => String(x).split(';')).map(x => x.trim()).filter(Boolean).slice(0, 8);
const iaChan = c => c ? { kind: 'archive', ref: `creator:"${c.replace(/["\\]/g, '')}"`, name: c, note: 'archive.org', url: `https://archive.org/search?query=${enc(`creator:"${c}"`)}` } : null;
const iaOpen = d => arr(d.collection).includes('opensource_movies'); // frei hochgeladen, von niemandem geprüft
const iaItems = (docs, s) => arr(docs).filter(d => s.ref.startsWith('collection:') || !iaOpen(d)).map(iaItem);
const iaItem = d => { const c = plain(arr(d.creator)[0]); return { key: 'ia:' + d.identifier, kind: 'ia', id: d.identifier, title: plain(arr(d.title)[0]) || d.identifier, by: c || 'archive.org', year: yearOf(arr(d.year)[0]), dur: 0, tags: iaSub(d), page: 'https://archive.org/details/' + d.identifier, poster: 'https://archive.org/services/img/' + d.identifier, channel: iaChan(c) }; };
/* ---------- Feeds ---------- */
const xml = t => { const d = new DOMParser().parseFromString(t, 'text/xml'); return d.getElementsByTagName('parsererror').length ? null : d; };
const tag = (e, n) => e.getElementsByTagNameNS('*', n)[0];
const txt = (e, n) => plain((tag(e, n) || {}).textContent);
function feedItems(d, s) {
  return [...d.getElementsByTagNameNS('*', 'item'), ...d.getElementsByTagNameNS('*', 'entry')].map(e => {
    const m = [...e.getElementsByTagNameNS('*', 'enclosure'), ...e.getElementsByTagNameNS('*', 'content'), ...e.getElementsByTagNameNS('*', 'link')]
      .find(x => /^video\/(mp4|webm|x-m4v)/.test(x.getAttribute('type') || '') && (x.getAttribute('url') || x.getAttribute('href')));
    const src = m && https(m.getAttribute('url') || m.getAttribute('href')); if (!src) return null;
    return { key: 'f:' + src, kind: 'direct', src, title: txt(e, 'title') || s.name, by: s.name, at: timeOf(txt(e, 'pubDate') || txt(e, 'published')), dur: secs(txt(e, 'duration')), tags: [], page: https(txt(e, 'link')) || src, poster: '', channel: null };
  }).filter(Boolean);
}
const ytFeed = ref => `https://www.youtube.com/feeds/videos.xml?${ref.startsWith('UC') ? 'channel_id' : 'playlist_id'}=${ref}`;

const ytItems = (d, name, channel = null) => [...d.getElementsByTagNameNS('*', 'entry')].map(e => { const id = txt(e, 'videoId'); return /^[\w-]{11}$/.test(id) ? { key: 'yt:' + id, kind: 'yt', id, title: txt(e, 'title'), by: name, year: yearOf(txt(e, 'published')), at: timeOf(txt(e, 'published')), dur: 0, tags: [], page: 'https://www.youtube.com/watch?v=' + id, poster: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, channel } : null; }).filter(Boolean);
// Ein YouTube-Kanal aus einem Land: mal die beliebtesten, mal die neuesten langen Videos. Diese beiden Listen sind bei YouTube nicht zugesichert, dann gilt der normale Feed.
async function tubeItems(x, neu) {
  const c = { kind: 'youtube', ref: x.ref, name: x.name, note: 'YouTube', url: 'https://www.youtube.com/channel/' + x.ref };
  for (const ref of [...(neu ? ['UULF'] : shuffle(['UULP', 'UULF'])).map(p => p + x.ref.slice(2)), x.ref]) try { const d = xml(await get(ytFeed(ref), 'text')), l = d ? ytItems(d, x.name, c).filter(v => !/#shorts?\b/i.test(v.title)) : []; if (l.length) return l; } catch {}
  return [];
}
const nasaItems = r => arr(r.collection.items).map(i => { const x = i.data[0]; return { key: 'nasa:' + x.nasa_id, kind: 'nasa', id: x.nasa_id, title: plain(x.title), by: 'NASA', year: yearOf(x.date_created), at: timeOf(x.date_created), dur: 0, tags: arr(x.keywords), page: 'https://images.nasa.gov/details/' + enc(x.nasa_id), poster: https((arr(i.links).find(l => l.render === 'image') || {}).href), channel: null }; });
const cccItem = (e, a = String(e.conference_url || '').split('/').pop(), name = plain(e.conference_title) || a) => ({ key: 'ccc:' + e.guid, kind: 'ccc', id: e.guid, title: plain(e.title), by: arr(e.persons).join(', ') || name, year: yearOf(e.date || e.release_date), at: timeOf(e.date || e.release_date), dur: +e.length || 0, tags: arr(e.tags).filter(t => !/\d/.test(t)), page: https(e.frontend_link), poster: https(e.thumb_url), channel: a ? { kind: 'ccc', ref: a, name, note: 'media.ccc.de', url: 'https://media.ccc.de/c/' + a } : null });
// Freie Lizenzen verlangen meist Urheber und Lizenz, beides steht deshalb bei jedem Commons-Video.
const credit = m => { const x = k => plain((m[k] || {}).value), who = x('Artist'), lic = x('LicenseShortName'); return [who.length > 60 ? who.slice(0, 59).trimEnd() + '…' : who, lic, 'Wikimedia Commons'].filter(Boolean).join(', '); };
/* Länder-Sammlungen bei Commons: samt Unterkategorien. Klappt das nicht (zu viele Unterkategorien), nur die Kategorie selbst.
   Hochladen darf dort jeder, deshalb fliegt nach Titel raus: Gewalt, Politik, Wiki-Schulungen; außerdem winzige Bilder. */
const GRIM = /\b(wars?|warfare|battle|attack\w*|bomb\w*|airstrike|missiles?|massacre|genocide|shooting|shot dead|kill\w*|murder\w*|riots?|clash\w*|terror\w*|execut\w*|funeral|burial|corpse|dead|death|accident|crash|slaughter\w*|sacrific\w*|circumcision|police|arrest\w*|prison|torture|protest\w*|demonstration|military|army|troops|parade|krieg|unfall|polizei|demo|guerre|guerra|police|manifestation)\b/i;
const DRY = /\b(wiki\w*|edit-?a-?thon|workshop|webinar|meeting|meetup|conference|parliament|president|minister|election|campaign|press|speech|interview with|tutorial|screencast|presentation|training)\b/i;
async function landCommons(ref, c, sort = 'random', extra = '') {
  const ok = l => l.filter(v => v && v.high >= 360 && !RUDE.test(v.title) && !GRIM.test(v.title) && !DRY.test(v.title)), ask = k => commonsList(`${k}:"${ref}"${extra}`, sort, 50);
  if (c.flat) return ok(await ask('incategory'));
  const l = ok(await ask('deepcat').catch(() => [])); if (l.length || extra) return l; const f = ok(await ask('incategory')); c.flat = f.length > 0; return f;
}
async function commonsList(q, sort, count = 20) {
    const d = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrnamespace=6&gsrlimit=${count}&gsrsort=${sort}&gsrsearch=${enc('filetype:video ' + q)}&prop=videoinfo&viprop=url%7Csize%7Cderivatives%7Cextmetadata&viextmetadatafilter=Artist%7CLicenseShortName%7CDateTimeOriginal&viurlwidth=480&origin=*`);
    return arr((d.query || {}).pages).map(p => {
      const i = arr(p.videoinfo)[0]; if (!i) return null;
      const set = versions(arr(i.derivatives).filter(x => /webm|mp4/.test(x.type) && x.height <= 720).map(x => ({ url: x.src, high: x.height })));
      const src = set ? set.src : https(/\.(webm|mp4)$/i.test(i.url) && !heavy(i.size, i.duration, 6) ? i.url : ''); if (!src) return null;
      return { key: 'wm:' + p.pageid, kind: 'direct', src, light: set ? set.light : [], title: p.title.replace(/^File:|\.\w+$/g, ''), by: credit(i.extmetadata || {}), high: +i.height || 0, year: yearOf(((i.extmetadata || {}).DateTimeOriginal || {}).value), dur: +i.duration || 0, tags: [], page: https(i.descriptionurl), poster: https(i.thumburl), channel: null };
    });
  }

/* Library of Congress: Filme mit direkter Videodatei */
const locItems = d => arr(d.results).map(r => {
  if (r.access_restricted) return null;
  let src = ''; for (const x of arr(r.resources)) if (x && typeof x === 'object') src ||= Object.values(x).flat(3).map(y => typeof y === 'string' ? y : y && typeof y === 'object' && y.url || '').find(y => /^https?:\/\/tile\.loc\.gov\/.+\.mp4$/i.test(y)) || '';
  if (!(src = https(src))) return null;
  return { key: 'loc:' + String(r.id).replace(/\/$/, '').split('/').pop(), kind: 'direct', src, title: plain(r.title), by: 'Library of Congress', year: yearOf(r.date), dur: +(arr(r.resources).find(x => x && x.duration > 0) || {}).duration || 0, tags: arr(r.subject), page: https(r.id), poster: https(arr(r.image_url)[0]), channel: null };
});
const locList = (q, page) => { const e = era(); return get(`https://www.loc.gov/film-and-videos/?fo=json&q=${enc(q)}&c=25&sp=${page}&fa=online-format:video${e ? `&dates=${e.from}/${e.to}` : ''}&at=results,pagination`); };
const needApp = () => { if (!NATIVE) throw new Hint(tx`YouTube läuft nur in der installierten App.`); };
const tagged = (l, t) => t ? l.map(v => v && { ...v, topic: t[0] }) : l;
const siteLang = s => s.mono && (spoken() || []).some(x => s.speech.includes(x)) ? '' : langQ();
const latest = async (url, h) => arr((await get(url + '&start=0&count=50&sort=-publishedAt')).data).map(v => ptItem(v, h));
const PROV = { // neu: nur die jüngsten Videos holen
  sepia: async (s, c, neu) => {
    const t = pickTopic(), l = spoken(), q = l && l.some(x => SPEECH[x][2]) && Math.random() < .5 ? '' : pickOne(topicWords(t));
    return tagged(await popular((at, n) => sepia(q, at, n, '-views' + (neu ? '&startDate=' + new Date(since()).toISOString() : '')), c, 'n' + q + durQ() + langQ() + eraQ() + !!neu, minViews(s), v => ptItem(v), v => !banned(v) && !poor(v, s)), q ? t : null);
  },
  ptchan: async (s, c, neu) => { const [h, n] = s.ref.split('/'); if (neu) return latest(`https://${h}/api/v1/video-channels/${enc(n)}/videos?nsfw=false`, h); return (await paged(p => `https://${h}/api/v1/video-channels/${enc(n)}/videos?start=${p}&count=20&nsfw=false`, c)).map(v => ptItem(v, h)); },
  ptacc: async (s, c, neu) => { const [h, n] = s.ref.split('/'); if (neu) return latest(`https://${h}/api/v1/accounts/${enc(n)}/videos?nsfw=false`, h); return (await paged(p => `https://${h}/api/v1/accounts/${enc(n)}/videos?start=${p}&count=20&nsfw=false`, c)).map(v => ptItem(v, h)); },
  ptinst: async (s, c, neu) => neu ? latest(`https://${s.ref}/api/v1/videos?nsfw=false&isLocal=true${s.preset ? siteLang(s) : ''}`, s.ref) : s.min ? popular((at, n) => get(`https://${s.ref}/api/v1/videos?start=${at}&count=${n}&nsfw=false&isLocal=true&sort=-views${langQ()}`), c, 'n' + langQ(), s.min, v => ptItem(v, s.ref), v => !poor(v, s)) : (await paged(p => `https://${s.ref}/api/v1/videos?start=${p}&count=20&nsfw=false&isLocal=true${s.preset ? siteLang(s) : ''}`, c)).map(v => ptItem(v, s.ref)),
  archive: async (s, c) => {
    const q = `(${s.ref})${iaQ2(s)} AND mediatype:movies${iaEra()}${s.preset ? iaLang() : ''}`;
    if (c.n == null) c.n = (await iaQ(q, 1, 1)).numFound;
    return iaItems((await iaQ(q, 1 + rnd(Math.max(1, Math.ceil(Math.min(c.n, 9900) / 20))), 20)).docs, s);
  },
  nasa: async (s, c, neu) => {
    const q = pickOne(['moon', 'mars', 'earth', 'launch', 'station', 'galaxy', 'astronaut', 'rover', 'sun', 'apollo'].slice(0, neu ? 9 : 10)); // Apollo gibt es nur in Alt
    c[q] ??= 1;
    const d = (await get(`https://images-api.nasa.gov/search?q=${q}&media_type=video&page_size=50&page=${1 + rnd(c[q])}${neu ? '&year_start=' + new Date(since()).getFullYear() : ''}`)).collection;
    c[q] = Math.max(1, Math.min(40, Math.ceil(((d.metadata || {}).total_hits || 0) / 50)));
    return nasaItems({ collection: d });
  },
  ccc: async (s, c, neu) => {
    let a = s.ref;
    if (!a) { c.list ??= (await get('https://api.media.ccc.de/public/conferences')).conferences.filter(x => x.event_last_released_at).map(x => ({ a: x.acronym, y: yearOf(x.event_last_released_at), t: timeOf(x.event_last_released_at) })); const e = era(); a = pickOne(neu ? c.list.filter(x => x.t >= since()).sort((x, y) => y.t - x.t).slice(0, 12) : e ? c.list.filter(x => x.y >= e.from && x.y <= e.to) : c.list)?.a; if (!a) return []; }
    const d = await get('https://api.media.ccc.de/public/conferences/' + enc(a));
    const l = spoken() || [LANG, 'en'], want = [l.includes('de') && 'deu', l.includes('en') && 'eng'].filter(Boolean); // die ganze Seite ist von Anfang an an, deshalb nur Vorträge, die man versteht
    return arr(d.events).filter(e => s.ref || !want.length || !e.original_language || want.some(x => e.original_language.includes(x))).map(e => cccItem(e, a, plain(d.title)));
  },
  loc: async (s, c) => {
    const t = pickTopic(), k = t[1] + (S.set.era || 0), d = await locList(t[1], 1 + rnd(Math.min(c[k] || 1, 10)));
    c[k] = Math.max(1, Math.floor(+(d.pagination || {}).total || 1)); return tagged(locItems(d), t);
  },
  commons: s => commonsList(s.ref ? `incategory:"${s.ref}"` : pickTopic()[1], 'random'),
  youtube: async s => {
    needApp();
    const d = xml(await get(ytFeed(s.ref), 'text')); if (!d) throw new Error('Feed unlesbar');
    return ytItems(d, s.name);
  },
  land: async (s, c, neu) => { // vier Quellen des Landes auf einmal, von jeder höchstens drei Videos, damit es bunt bleibt
    const r = await Promise.allSettled(shuffle(landOf(s.ref).filter(x => !neu || canNew(x))).slice(0, 4).map(x => x.kind === 'youtube' ? tubeItems(x, neu) : (x.kind === 'commons' ? landCommons(x.ref, c[sid(x)] ??= {}) : PROV[x.kind](x, c[sid(x)] ??= {}, neu)).then(l => shuffle(l.filter(v => v && (!neu || isNew(v)) && !poor(v, { ...x, found: true }))).slice(0, 3)))), ok = r.filter(x => x.status === 'fulfilled');
    if (!ok.length && r.length) throw new Error('nicht erreichbar'); return shuffle(ok.flatMap(x => mixed(x.value)));
  },
  feed: async s => { const d = xml(await get(s.ref, 'text')); if (!d) throw new Error('Feed unlesbar'); return feedItems(d, s); }
};

/* ---------- Abspielbare Adresse ---------- */
// Untertitel: Sprache auf das Kürzel der App bringen ("eng", "English", "pt-BR" …), SRT in das Format des Players umschreiben
const code2 = s => { s = String(arr(s)[0] || '').trim(); return Object.keys(SPEECH).find(k => SPEECH[k][1].toLowerCase().split(' or ').includes(s.toLowerCase())) || (/^[a-z]{2}([-_]|$)/i.exec(s) ? s.slice(0, 2).toLowerCase() : ''); };
const toVtt = s => { s = s.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); return !s.includes('-->') ? '' : /^WEBVTT/.test(s) ? s : 'WEBVTT\n\n' + s.replace(/(\d+):(\d\d):(\d\d)[,.](\d{3})/g, (_, a, b, c, d) => `${a.padStart(2, '0')}:${b}:${c}.${d}`); };
const bestSub = l => [LANG, 'en'].map(k => l.find(x => x.lang === k && x.url)).find(Boolean);
const heavy = (bytes, sec, mbit) => bytes > 0 && sec > 0 && bytes * 8 / sec > mbit * 1e6; // so große Dateien stocken unterwegs, vor allem bei archive.org
/* Mehrere Fassungen eines Videos: src = kleinste brauchbare ab 480p (gibt es die nicht, die schärfste), light = kleinere, falls es stockt,
   more = der Rest, falls eine Datei nicht geht. Große Videos bleiben so drin. files: [{ url, high, size }] */
function versions(files) {
  const l = files.map(x => ({ ...x, url: https(x.url), high: +x.high || 0, size: +x.size || 0 })).filter(x => x.url); if (!l.length) return null;
  const by = (a, b) => (a.size && b.size ? a.size - b.size : a.high - b.high), ok = l.filter(x => x.high >= 480).sort(by), f = ok[0] || [...l].sort((a, b) => b.high - a.high)[0];
  const light = l.filter(x => x.high < f.high && x.high >= 200 && !(x.size && f.size && x.size >= f.size)).sort((a, b) => b.high - a.high);
  return { src: f.url, light: light.map(x => x.url), more: l.filter(x => x !== f && !light.includes(x)).sort(by).map(x => x.url) };
}
const ptFiles = l => l.filter(x => x.hasAudio !== false && x.hasVideo !== false && (x.resolution || {}).id > 0 && /\.(mp4|webm)$/i.test(x.fileUrl || '')).map(x => ({ url: x.fileUrl, high: x.resolution.id, size: x.size }));
const bareName = x => (x.original || x.name).replace(/\.[^./]*$/, ''); // andere Fassung derselben Datei, nicht der nächste Teil
async function resolve(v) {
  if (banned(v)) throw new Error('gesperrt');
  if (v.kind === 'direct') return { src: v.src, light: arr(v.light).slice(), more: [] };
  if (v.kind === 'yt') await get('https://www.youtube.com/oembed?format=json&url=' + enc(v.page)).catch(e => { if (/^40[0134]$/.test(e.status)) throw e; }); // nicht zum Einbetten freigegeben: Fehler, das nächste ist dran
  if (v.kind === 'yt') return { embed: `https://www.youtube.com/embed/${v.id}?autoplay=1&playsinline=1&fs=0&rel=0&enablejsapi=1&origin=${enc(location.origin)}${S.set.subs === 'yes' ? '&cc_load_policy=1&cc_lang_pref=' + LANG : ''}` };
  if (v.kind === 'pt') {
    const d = await get(`https://${v.host}/api/v1/videos/${v.id}`);
    if (d.nsfw) throw new Error('gefiltert');
    v.tags = arr(d.tags).length ? d.tags : v.tags;
    const embed = `https://${v.host}/videos/embed/${v.id}?autoplay=1&peertubeLink=0`;
    // Die Stream-Dateien sind zerstückelt und starten als einzelne Datei langsamer, deshalb nur als Ersatz
    const f = versions(ptFiles(arr(d.files))), st = versions(ptFiles(arr(d.streamingPlaylists).flatMap(p => arr(p.files))));
    const set = f && st ? { ...f, light: f.light.length ? f.light : st.light, more: [...f.more, st.src] } : f || st;
    return set ? { ...set, embed, subs: async () => arr((await get(`https://${v.host}/api/v1/videos/${v.id}/captions`)).data).map(c => ({ lang: code2((c.language || {}).id), url: https(c.fileUrl || (c.captionPath ? `https://${v.host}${c.captionPath}` : '')) })) } : { embed };
  }
  if (v.kind === 'ia') {
    const d = await get('https://archive.org/metadata/' + v.id);
    const l = arr(d.files).filter(x => /\.(mp4|webm)$/i.test(x.name) && !x.private).sort((a, b) => (/h\.?264|512kb/i.test(b.format) - /h\.?264|512kb/i.test(a.format)) || a.size - b.size), f = l[0], others = l.filter(x => f && x !== f && bareName(x) === bareName(f)).slice(0, 2);
    if (!f || heavy(f.size, secs(f.length), 3)) throw new Error('kein Video');
    v.dur = Math.round(secs(f.length));
    const at = n => `https://archive.org/download/${v.id}/${n.split('/').map(enc).join('/')}`, bare = n => n.replace(/\.[^./]*$/, ''), own = [bare(f.name), bare(f.original || f.name)];
    // „Film.en.srt“ gehört zu „Film.mp4“; ohne Kürzel (oder „asr“, automatisch erkannt) gilt die Sprache des Films
    const subs = arr(d.files).filter(x => /\.(srt|vtt)$/i.test(x.name) && !x.private).flatMap(x => { const b = bare(x.name), o = own.find(o => b === o || b.startsWith(o) && /[._-]/.test(b[o.length])); if (!o) return []; const t = b.slice(o.length + 1); return { lang: !t || /^asr$/i.test(t) ? code2((d.metadata || {}).language) : code2(t), url: at(x.name) }; });
    return { src: at(f.name), light: [], more: others.map(x => https(at(x.name))), subs: async () => subs };
  }
  if (v.kind === 'nasa') {
    const l = arr((await get('https://images-api.nasa.gov/asset/' + enc(v.id))).collection.items).map(i => https(i.href)).filter(u => /\.mp4$/i.test(u));
    const u = ['~medium', '~mobile', '~large', '~small', '~orig'].map(k => l.find(x => x.includes(k))).filter(Boolean), all = u.length ? u : l;
    if (!all[0]) throw new Error('kein Video'); return { src: all[0], light: all.slice(1).filter(x => /~(mobile|small)/.test(x)), more: all.slice(1).filter(x => !/~(mobile|small)/.test(x)) };
  }
  if (v.kind === 'ccc') {
    const all = arr((await get('https://api.media.ccc.de/public/events/' + enc(v.id))).recordings), r = all.filter(x => /^video\/(mp4|webm)/.test(x.mime_type) && https(x.recording_url));
    const mp4 = r.filter(x => /mp4/.test(x.mime_type)), set = versions((mp4.length ? mp4 : r).map(x => ({ url: x.recording_url, high: x.height, size: x.size })));
    if (!set) throw new Error('kein Video'); return { ...set, subs: async () => all.filter(x => x.mime_type === 'text/vtt' || x.mime_type === 'application/x-subrip').map(x => ({ lang: code2(x.language), url: https(x.recording_url) })) };
  }
  throw new Error('unbekannt');
}

/* ---------- Müll: weg für immer; liefert eine Quelle oft Müll, kommt sie seltener ---------- */
const junkOf = id => S.junk[id] ||= { n: 0, bad: 0 }; // n = gespielt, bad = Müll, good = gern geschaut (mindestens halb gesehen oder „Mag ich“). Wegwischen zählt nicht.
// Lieblinge kommen höchstens 1,6-mal so oft, sonst würde aus der Wundertüte wieder eine Blase.
const luck = s => { const j = S.junk[sid(s)]; if (!j) return 1; const g = j.good || 0; return j.bad < 3 ? 1 + .6 * g / (g + 5) : Math.max(.15, 1 - 1.5 * j.bad / Math.max(j.n, j.bad)); };
const chanId = v => v.channel ? 'k:' + sid(v.channel) : '';
const isTrash = v => banned(v) || S.trash.includes(v.key) || !!v.channel && !S.sources.some(s => sid(s) === sid(v.channel)) && (S.junk[chanId(v)] || {}).bad >= 2; // zweimal Müll vom selben fremden Kanal: Kanal bleibt draußen
function markTrash(v, on = true) {
  const d = on ? 1 : -1; S.trash = on ? [...S.trash, v.key] : S.trash.filter(k => k !== v.key);
  if (v.from) junkOf(v.from.id).bad += d; if (v.channel) junkOf(chanId(v)).bad += d;
  save();
}

/* ---------- Ziehen ---------- */
const pools = new Map(), caches = new Map(), cool = new Map(); let lastSrc = '', turn = Math.random() < .5;
const fits = v => (!era() || v.year >= era().from && v.year <= era().to) && fitsLen(v);
const fitsLen = v => !v.dur || ({ all: v.dur > 15, mini: v.dur < 180 && v.dur > 5, short: v.dur < 600 && v.dur > 15, mid: v.dur >= 600 && v.dur <= 1800, long: v.dur > 1800 })[S.set.len] !== false;
const resetPools = () => { pools.clear(); caches.clear(); cool.clear(); };
// Manche Quellen nennen keine Länge. Wenn sie zählt, wird sie aus der Videodatei gelesen; ohne Länge fliegt das Video raus.
const timed = () => S.set.count[0] === 'm';
async function measured(v, play) {
  if (!v.dur && (timed() || S.set.len !== 'all')) {
    if (play.src) v.dur = await new Promise(r => { const m = document.createElement('video'), done = x => { clearTimeout(t); m.removeAttribute('src'); m.load(); r(x); }, t = setTimeout(() => done(0), 9000); m.preload = 'metadata'; m.muted = true; m.onloadedmetadata = () => done(isFinite(m.duration) ? Math.round(m.duration) : 0); m.onerror = () => done(0); m.src = play.src; });
    if (!v.dur) return false;
  }
  return fits(v);
}
class None extends Error {}
async function drawFrom(s, skip = new Set(), neu = false) {
  const id = sid(s), slot = id + (neu ? '#neu' : ''), seen = new Set(S.seen); let old = null;
  if (!caches.has(slot)) caches.set(slot, {});
  for (let round = 0; round < (neu ? 2 : 3); round++) {
    let pool = pools.get(slot) || [];
    if (!pool.length) pool = shuffle((await PROV[s.kind](s, caches.get(slot), neu)).filter(v => v && (!neu || isNew(v))));
    pools.set(slot, pool);
    let tries = 0;
    while (pool.length && tries < 4) {
      const v = pool.pop(); if (!fits(v) || skip.has(v.key) || isTrash(v) || poor(v, s)) continue;
      if (seen.has(v.key)) { old ||= v; continue; }
      tries++;
      try { const play = await resolve(v); if (await measured(v, play) && !poor(v, s)) return { ...v, play, from: { id, name: s.name } }; } catch {}
    }
  }
  if (neu) throw new None(); // schon alles Neue gesehen: dann lieber etwas anderes als eine Wiederholung
  if (old) { const play = await resolve(old); if (await measured(old, play)) return { ...old, play, from: { id, name: s.name } }; } // kleine Quelle: schon alles gesehen
  throw new Error('nichts Passendes');
}
async function draw(skip) {
  const any = S.sources.filter(s => s.on && inGroup(s) && !bannedSrc(s)), era1 = any.filter(inEra), on = era1.some(inLang) ? era1.filter(inLang) : era1;
  if (on.length && !on.some(inLang)) throw new Hint(tx`Keine deiner eingeschalteten Quellen kennt Videos in dieser Sprache. Schalte das PeerTube-Netz an.`);
  if (any.length && !on.length) throw new Hint(tx`Keine deiner eingeschalteten Quellen kennt Videos aus dieser Zeit. Schalte eine von archive.org an.`);
  if (!on.length) throw new Hint(tx`Alle Quellen sind aus. Schalte unter „Quellen“ mindestens eine an.`);
  const ready = on.filter(s => (cool.get(sid(s)) || 0) < Date.now());
  const order = (ready.length ? ready : on).map(s => [Math.random() ** (1 / (luck(s) * share(s) * near(s))), s]).sort((a, b) => b[0] - a[0]).map(x => x[1]); // eine Quelle nie zweimal hintereinander, wenn es andere gibt
  if (order.length > 1 && sid(order[0]) === lastSrc) order.push(order.shift());
  let hint;
  // Jedes zweite Mal etwas Frisches, außer am Zeitregler ist eine Zeit gewählt. Klappt das nicht schnell, geht es normal weiter.
  if (!era() && (turn = !turn)) {
    const w = s => luck(s) * near(s) * (s.kind === 'land' ? share(s) / 2 : s.kind === 'nasa' ? .5 : share(s));
    const l = on.filter(s => canNew(s) && (cool.get(sid(s) + '#neu') || 0) < Date.now()).map(s => [Math.random() ** (1 / w(s)), s]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    if (l.length > 1 && sid(l[0]) === lastSrc) l.push(l.shift());
    for (const s of l.slice(0, 3)) try { const v = await soon(drawFrom(s, skip, true), 9000); lastSrc = sid(s); return v; }
      catch (e) { cool.set(sid(s) + '#neu', Date.now() + (e instanceof None ? 1800000 : 180000)); }
  }
  for (const s of order.slice(0, 12)) {
    try { const v = await drawFrom(s, skip); lastSrc = sid(s); return v; }
    catch (e) { if (e instanceof Hint) hint = e; cool.set(sid(s), Date.now() + 180000); }
  }
  throw hint && order.length === 1 ? hint : new Hint(navigator.onLine ? (era() ? tx`Aus dieser Zeit haben deine Quellen gerade nichts Passendes. Schieb den Zeitregler ein Stück weiter.` : tx`Gerade antwortet keine deiner Quellen mit einem passenden Video.`) : tx`Kein Internet.`);
}

/* ---------- Suche nach Stichwörtern, nur in eingeschalteten Quellen ---------- */
// Themen immer auf Deutsch und Englisch; eigene Wörter so, wie sie getippt sind.
async function searchBoth(q, words) {
  const list = [...new Set((words || [q]).map(x => x.trim()).filter(Boolean))], r = await gather(list.map(searchAll), { cap: 15000 }), out = new Map(), ok = r.filter(x => x.status === 'fulfilled').map(x => x.value);
  if (!ok.length) throw words ? new Hint(r[0].reason instanceof Hint && r.every(x => x.reason instanceof Hint) ? r[0].reason.message.replace(list[0], q) : tx`Die Suche ist gerade nicht erreichbar.`) : r[0].reason;
  for (let i = 0; ok.some(l => l[i]); i++) for (const l of ok) if (l[i] && !out.has(l[i].key)) out.set(l[i].key, l[i]);
  return [...out.values()];
}
async function searchAll(q) {
  const on = S.sources.filter(s => s.on && inGroup(s) && !bannedSrc(s) && inEra(s) && inLang(s)), w = q.replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ').split(/\s+/).filter(x => (x.length > 1 || /[\u3040-\u9fff\uac00-\ud7af]/.test(x)) && !/^(and|or|not)$/i.test(x)).map(x => x.replace(/^-+/, '')).filter(Boolean);
  if (!w.length) throw new Hint(tx`Gib mindestens ein Wort ein.`);
  const words = w.join(' '), low = w.map(x => x.toLowerCase());
  const run = {
    sepia: () => sepia(words, 0, 60).then(d => arr(d.data).map(v => ptItem(v))),
    ptchan: s => { const [H, n] = s.ref.split('/'); return get(`https://${H}/api/v1/video-channels/${enc(n)}/videos?search=${enc(words)}&count=30&nsfw=false`).then(d => arr(d.data).map(v => ptItem(v, H))); },
    ptacc: s => { const [H, n] = s.ref.split('/'); return get(`https://${H}/api/v1/accounts/${enc(n)}/videos?search=${enc(words)}&count=30&nsfw=false`).then(d => arr(d.data).map(v => ptItem(v, H))); },
    ptinst: s => get(`https://${s.ref}/api/v1/search/videos?search=${enc(words)}&count=30&nsfw=false&isLocal=true${s.preset ? langQ() : ''}`).then(d => arr(d.data).map(v => ptItem(v, s.ref))),
    archive: s => iaQ(`(${s.ref})${iaQ2(s)} AND mediatype:movies${iaEra()}${s.preset ? iaLang() : ''} AND (${w.map(x => `"${x}"`).join(' AND ')})`, 1, 30).then(d => iaItems(d.docs, s)),
    nasa: () => get(`https://images-api.nasa.gov/search?q=${enc(words)}&media_type=video&page_size=30`).then(nasaItems),
    land: async s => (await gather(landOf(s.ref).map(x => x.kind === 'youtube' ? tubeItems(x).then(l => l.filter(v => low.every(y => v.title.toLowerCase().includes(y)))) : x.kind === 'commons' ? landCommons(x.ref, {}, 'relevance', ' ' + words) : run[x.kind] ? run[x.kind](x) : []), { grace: 2000, cap: 9000 })).flatMap(r => r.status === 'fulfilled' ? r.value : []),
    ccc: s => get('https://api.media.ccc.de/public/events/search?q=' + enc(words)).then(d => arr(d.events).filter(e => !s.ref || String(e.conference_url).endsWith('/' + s.ref)).map(e => cccItem(e))),
    loc: () => locList(words, 1).then(locItems),
    commons: s => commonsList((s.ref ? `incategory:"${s.ref}" ` : '') + words, 'relevance')
  };
  const r = await gather(on.map(async s => (run[s.kind] ? await run[s.kind](s) : (await PROV[s.kind](s, {})).filter(v => v && low.every(x => v.title.toLowerCase().includes(x))))
    .filter(v => v && fits(v) && !isTrash(v)).map(v => ({ ...v, from: { id: sid(s), name: s.name } }))));
  if (on.length && r.every(x => x.status === 'rejected')) throw new Hint(navigator.onLine ? tx`Die Suche ist gerade nicht erreichbar.` : tx`Kein Internet.`);
  const piles = r.filter(x => x.status === 'fulfilled').map(x => shuffle(x.value)).filter(x => x.length), out = new Map();
  while (piles.some(x => x.length)) for (const x of shuffle(piles)) { const v = x.pop(); if (v && !out.has(v.key)) out.set(v.key, v); } // Quellen abwechselnd
  if (!out.size && r.some(x => x.reason === SLOW)) throw new Hint(late());
  if (!out.size) throw new Hint(tx`Zu „${q}“ haben deine Quellen nichts.`);
  return [...out.values()];
}

/* ---------- Neue Quellen entdecken ---------- */
const STOP = new Set('dass eine einer eines einem einen nicht oder aber über unter with from that this your what when have about there their video folge teil episode part official trailer live wird sind auch noch nach durch beim'.split(' '));
function keywords(v) {
  const t = arr(v.tags).map(String).filter(x => x.length > 2 && x.length < 30);
  const w = v.title.split(/[^\p{L}\p{M}]+/u).filter(x => x.length > 4 && !STOP.has(x.toLowerCase())).sort((a, b) => b.length - a.length);
  return [...new Set([...t.slice(0, 3), ...w])].slice(0, 3);
}
async function discover(words, notId) {
  const known = new Set([...S.sources.map(sid), notId]), out = new Map();
  const put = v => { const c = v && v.channel; if (!c || known.has(sid(c)) || bannedSrc(c)) return; const e = out.get(sid(c)); if (e) e.n++; else out.set(sid(c), { ...c, n: 1, sample: v.title, poster: v.poster }); };
  const jobs = [...words.map(w => sepia(w, 0, 50).then(d => arr(d.data).map(v => put(ptItem(v))))),
    ...[...LISTED.allow.keys()].filter(h => !bannedHost(h)).map(h => get(`https://${h}/api/v1/search/videos?search=${enc(words[0])}&count=20&nsfw=false&isLocal=true`).then(d => arr(d.data).map(v => put(ptItem(v, h)))))];
  const r = await gather(jobs, { some: () => out.size > 2 });
  if (r.every(x => x.status === 'rejected')) throw new Hint(tx`Die Suche ist gerade nicht erreichbar.`);
  if (!out.size && r.some(x => x.reason === SLOW)) throw new Hint(late());
  const all = shuffle([...out.values()]).sort((a, b) => b.n - a.n), pt = all.filter(x => x.kind === 'ptchan'), ia = all.filter(x => x.kind === 'archive');
  return [...pt.slice(0, 6), ...ia.slice(0, 2)];
}

/* ---------- Automatische Quellensuche: einmal am Tag, im Handy, ohne eigenen Server. Findet nur, hinzufügen muss man selbst ---------- */
const finds = () => arr(DB.get('finds', null)).filter(s => !S.sources.some(x => sid(x) === sid(s)) && !bannedSrc(s) && !LISTED.offer.some(o => sid(o) === sid(s)));
const solid = v => v && v.free && !banned(v) && !DULL.test(v.title) && v.dur >= 60 && v.dur <= 3600; // länger als eine Stunde sind im offenen Netz oft kopierte Spielfilme
const RUDE = /\b(nud(e|ity|es)|sex\w*|porn\w*|erotic\w*|genital\w*|penis|vagina\w*|masturbat\w*|striptease|ejaculat\w*|autopsy|surger(y|ies)|execution\w*|corpses?)\b/i;
const ARCH = [['silenthalloffame', 'Silent Hall of Fame'], ['globiansfilmfestival', 'Globians Film Festival']]; // von Hand geprüfte Sammlungen
const uiLangs = () => spoken() || [LANG, 'en'];
/* Je Art von Quelle ein Sucher. trust: von Redaktion oder Gemeinschaft geprüft, darf auf Knopfdruck direkt dazu; der Rest wird nur vorgeschlagen. */
const SCOUTS = {
  async site(known) { // ganze PeerTube-Seiten, nur aus der freigegebenen Liste
    return shuffle([...LISTED.allow]).filter(([h]) => !S.sources.some(s => sid(s) === 'ptinst|' + h) && !known.has('ptinst|' + h) && !bannedHost(h) && !LISTED.lands.some(x => x.ref === h && x.lang && !arr(x.lang).some(y => uiLangs().includes(y)))).slice(0, 2).map(([h, name]) => ({ kind: 'ptinst', ref: h, name, note: 'Ganze Videoseite', url: 'https://' + h, trust: true }));
  },
  async channel(known) { // einzelne PeerTube-Kanäle
    const cand = new Map(), out = [], lq = uiLangs().flatMap(x => x === 'zh' ? ['zh', 'zh-Hans', 'zh-Hant'] : [x]).map(x => '&languageOneOf[]=' + x).join(''), t = pickTopic(); let ok = false;
    for (const w of new Set(topicWords(t))) try {
      const d = await get(`https://sepiasearch.org/api/v1/search/videos?search=${enc(w)}&start=0&count=50&nsfw=false&sort=-views${lq}`); ok = true;
      for (const v of arr(d.data).map(x => ptItem(x))) if (solid(v) && v.views >= 20 && v.channel && !known.has(sid(v.channel)) && !((S.junk[chanId(v)] || {}).bad >= 2)) cand.set(sid(v.channel), v.channel);
    } catch {}
    if (!ok) throw new Error('nicht erreichbar');
    for (const c of shuffle([...cand.values()]).slice(0, 5)) try {
      const [h, n] = c.ref.split('/'), d = await get(`https://${h}/api/v1/video-channels/${enc(n)}/videos?start=0&count=20&nsfw=false&sort=-views`), v = arr(d.data).map(x => ptItem(x, h)).filter(Boolean), good = v.filter(solid);
      if (d.total >= 5 && good.length >= 5 && good.length >= v.length * .7 && good[Math.floor(good.length / 2)].views >= 20) { out.push(c); break; }
    } catch {}
    return out;
  },
  async ccc(known) { // Veranstaltungen und Vortragsreihen auf media.ccc.de
    const l = uiLangs(), want = [l.includes('de') && 'deu', l.includes('en') && 'eng'].filter(Boolean); if (!want.length || S.sources.some(s => s.kind === 'ccc' && !s.ref && s.on)) return []; // die ganze Seite ist schon an
    const all = arr((await get('https://api.media.ccc.de/public/conferences')).conferences).filter(x => x.event_last_released_at && !known.has('ccc|' + x.acronym));
    for (const x of shuffle(all).slice(0, 3)) try { const d = await get('https://api.media.ccc.de/public/conferences/' + enc(x.acronym)); if (arr(d.events).filter(e => want.some(y => String(e.original_language).includes(y))).length >= 8) return [{ kind: 'ccc', ref: x.acronym, name: plain(d.title), note: 'media.ccc.de', url: 'https://media.ccc.de/c/' + x.acronym, trust: true }]; } catch {}
    return [];
  },
  async commons(known) { // Kategorien mit frei lizenzierten Videos
    const t = pickTopic(), n = new Map(), d = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=${enc('filetype:video ' + t[1])}&prop=categories&clshow=!hidden&cllimit=500&origin=*`);
    for (const p of arr((d.query || {}).pages)) for (const k of arr(p.categories)) { const x = String(k.title).replace(/^Category:/, ''); if (/\b(videos?|films?|animations?)\b/i.test(x) && !RUDE.test(x) && !/["|]|\b(unidentified|uploaded|files|media needing|by user)\b/i.test(x)) n.set(x, (n.get(x) || 0) + 1); }
    for (const x of [...n.keys()].filter(x => !known.has('commons|' + x)).sort((a, b) => n.get(b) - n.get(a)).slice(0, 4)) try { const v = (await commonsList(`incategory:"${x}"`, 'relevance')).filter(Boolean); if (!v.some(y => RUDE.test(y.title)) && v.filter(y => y.dur >= 45 && !DULL.test(y.title)).length >= 8) return [{ kind: 'commons', ref: x, name: x, note: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/Category:' + enc(x.replace(/ /g, '_')), trust: true }]; } catch {}
    return [];
  },
  async archive(known) { // Sammlungen bei archive.org
    const x = pickOne(ARCH.filter(x => !known.has('archive|collection:' + x[0]))); if (!x || (await iaQ(`collection:${x[0]} AND mediatype:movies`, 1, 1)).numFound < 10) return [];
    return [{ kind: 'archive', ref: 'collection:' + x[0], name: x[1], note: 'archive.org', url: 'https://archive.org/details/' + x[0], trust: true }];
  }
};
/* Was der Knopf sofort hinzufügen kann: erst, was die tägliche Suche schon gefunden hat, dann aus der geprüften Liste.
   YouTube nur, wenn man dem schon zugestimmt hat. Was über den Knopf kam und wieder entfernt wurde, kommt nicht noch einmal. */
function readyNow() {
  const l = uiLangs(), gone = new Set(DB.get('autoAdded', [])), yt = NATIVE && DB.get('landOk', false), out = new Map();
  const viaLand = x => S.sources.some(s => s.kind === 'land' && s.on && arr(x.land).includes(s.ref));
  const free = x => !gone.has(sid(x)) && !S.sources.some(s => sid(s) === sid(x)) && !bannedSrc(x) && (x.kind !== 'youtube' || yt);
  for (const x of finds().filter(x => x.trust && free(x)).slice(0, 2)) out.set(sid(x), x);
  const list = [...LISTED.lands, ...LISTED.offer], land = new Set(LISTED.lands.filter(viaLand).map(sid));
  for (const x of shuffle(list.filter(x => canNew(x) && x.lang && arr(x.lang).some(y => l.includes(y)) && !land.has(sid(x)) && free(x)))) if (out.size < 3) out.set(sid(x), { kind: x.kind, ref: x.ref, name: said(x.name), note: said(x.note) || (x.kind === 'youtube' ? 'YouTube' : x.ref.split('/')[0]), url: x.url, trust: true, found: true });
  return [...out.values()];
}
const tookNow = l => DB.set('autoAdded', [...new Set([...DB.get('autoAdded', []), ...l.map(sid)])].slice(-300));
async function scout(now = false) { // now: vom Knopf unter „Quellen“, sofort. null: nichts erreichbar, false: nicht dran, sonst die Funde
  if (!now && (S.set.scout !== 'yes' || Date.now() - DB.get('scoutAt', 0) < 20 * 3600000)) return false;
  if (!navigator.onLine) return null;
  const old = arr(DB.get('finds', null)), known = new Set([...S.sources, ...old, ...LISTED.offer].map(sid));
  const r = await Promise.allSettled(Object.values(SCOUTS).map(f => f(known)));
  if (r.every(x => x.status === 'rejected')) return null; // beim nächsten Start nochmal
  const fresh = r.flatMap(x => x.status === 'fulfilled' ? x.value : []).filter(s => !bannedSrc(s)).map(s => ({ ...s, found: true }));
  DB.set('scoutAt', Date.now()); if (fresh.length) DB.set('finds', [...fresh, ...old].slice(0, 12));
  return fresh;
}

/* ---------- Link -> Quelle ---------- */
async function ytSource(u) {
  if (!NATIVE) throw new Hint(tx`YouTube-Kanäle lassen sich nur in der installierten App hinzufügen.`);
  const list = u.searchParams.get('list');
  const mk = (ref, name, url) => ({ kind: 'youtube', ref, name, note: 'YouTube', url });
  if (list && /^(PL|UU|OL)[\w-]+$/.test(list)) { const d = xml(await get(ytFeed(list), 'text')); return mk(list, d && txt(d, 'title') || 'YouTube-Playlist', 'https://www.youtube.com/playlist?list=' + list); }
  const p = u.pathname;
  let id = (p.match(/^\/channel\/(UC[\w-]{22})/) || [])[1], page = 'https://www.youtube.com' + p;
  if (!id) {
    if (u.hostname === 'youtu.be' || /^\/(watch|shorts|live)/.test(p)) {
      const vid = u.searchParams.get('v') || p.split('/').filter(Boolean).pop();
      page = (await get('https://www.youtube.com/oembed?format=json&url=' + enc('https://www.youtube.com/watch?v=' + vid))).author_url;
      id = (String(page).match(/\/channel\/(UC[\w-]{22})/) || [])[1];
    } else if (!/^\/(@|c\/|user\/)/.test(p)) throw new Hint(tx`Das ist kein Link zu einem YouTube-Kanal oder Video.`);
    if (!id) { const t = await get(page, 'text'); id = (t.match(/channel_id=(UC[\w-]{22})/) || t.match(/"externalId":"(UC[\w-]{22})"/) || [])[1]; }
  }
  if (!id) throw new Hint(tx`Den Kanal konnte ich bei YouTube nicht finden.`);
  const d = xml(await get(ytFeed(id), 'text'));
  return mk(id, d && txt(d, 'title') || 'YouTube-Kanal', 'https://www.youtube.com/channel/' + id);
}
async function fromLink(text) {
  const m = String(text).match(/https?:\/\/\S+/) || String(text).trim().match(/^[\w-]+(\.[\w-]+)+\S*$/);
  if (!m) throw new Hint(tx`Das ist kein Link. Ein Link sieht zum Beispiel so aus: https://www.youtube.com/@name`);
  let u; try { u = new URL(m[0].startsWith('http') ? m[0].replace(/^http:/, 'https:') : 'https://' + m[0]); } catch { throw new Hint(tx`Der Link ist nicht lesbar.`); }
  const h = u.hostname.replace(/^(www|m)\./, ''), p = u.pathname.split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return x; } });
  if (/^(youtube\.com|youtu\.be|music\.youtube\.com)$/.test(h)) return ytSource(u);
  if (/(^|\.)(tiktok|instagram|facebook|twitch|kick|netflix|vimeo|dailymotion|x|twitter)\.(com|tv)$/.test(h)) throw new Hint(tx`Videos von ${h} kann die App nicht abspielen. Nimm einen Link von einer der Seiten hier drunter.`);
  const same = LISTED.offer.find(s => s.url.replace(/\/$/, '') === u.href.replace(/\/$/, '')); if (same) { const { lang, ...s } = same; return { ...s, name: typeof s.name === 'string' ? s.name : said(s.name), note: said(s.note) }; }
  if (h === 'archive.org') {
    const by = p[0] === 'search' && (u.searchParams.get('query') || '').match(/^creator:"([^"]+)"$/); if (by) return iaChan(by[1]);
    if (!/^(details|download|embed)$/.test(p[0]) || !p[1] || p[1][0] === '@') throw new Hint(tx`Nimm bei archive.org den Link zu einer Sammlung oder einem Video.`);
    const d = (await get('https://archive.org/metadata/' + enc(p[1]))).metadata; if (!d) throw new Hint(tx`Das gibt es bei archive.org nicht.`);
    if (p[1] === 'opensource_movies' || arr(d.collection).includes('opensource_movies')) throw new Hint(tx`Diese Sammlung ist offen für alle und niemand prüft sie. Deshalb nimmt die App sie nicht.`);
    const col = (id, name) => ({ kind: 'archive', ref: 'collection:' + id, name, note: 'archive.org', url: 'https://archive.org/details/' + id });
    if (d.mediatype === 'collection') return col(p[1], plain(arr(d.title)[0]) || p[1]);
    const c = plain(arr(d.creator)[0]); if (c) return iaChan(c);
    const k = arr(d.collection)[0]; if (k) return col(k, k); throw new Hint(tx`Zu diesem Video gibt es keine Sammlung.`);
  }
  if (h === 'commons.wikimedia.org') {
    const c = (p[1] || '').match(/^(?:Category|Kategorie):(.+)/i); if (!c) throw new Hint(tx`Nimm bei Wikimedia Commons den Link zu einer Kategorie.`);
    const n = c[1].replace(/_/g, ' ').replace(/"/g, ''); return { kind: 'commons', ref: n, name: n, note: 'Wikimedia Commons', url: u.href };
  }
  if (h === 'media.ccc.de') {
    let a = p[0] === 'c' ? p[1] : '';
    if (p[0] === 'v' && p[1]) a = String((await get('https://api.media.ccc.de/public/events/' + enc(p[1]))).conference_url || '').split('/').pop();
    if (!a) throw new Hint(tx`Nimm den Link zu einer Veranstaltung oder einem Vortrag.`);
    const d = await get('https://api.media.ccc.de/public/conferences/' + enc(a)); return { kind: 'ccc', ref: a, name: plain(d.title), note: 'media.ccc.de', url: 'https://media.ccc.de/c/' + a };
  }
  let cfg; try { cfg = await get(`https://${u.host}/api/v1/config`); } catch {}
  if (cfg && cfg.instance && cfg.serverVersion) {
    const no = H => new Hint(tx`Zur Sicherheit spielt die App PeerTube-Videos nur von geprüften Seiten. ${H} ist noch nicht dabei. Schreib uns, dann schauen wir sie an.`);
    if (bannedHost(u.host)) throw no(u.host);
    const own = n => { const [a, b] = n.split('@'), H = b && HOST.test(b) ? b : u.host; if (bannedHost(H)) throw no(H); return [H, a]; };
    if (/^(c|video-channels)$/.test(p[0]) && p[1]) { const [H, n] = own(p[1]); const d = await get(`https://${H}/api/v1/video-channels/${enc(n)}`); return { kind: 'ptchan', ref: H + '/' + n, name: plain(d.displayName) || n, note: H, url: `https://${H}/c/${n}` }; }
    if (/^(a|accounts)$/.test(p[0]) && p[1]) { const [H, n] = own(p[1]); const d = await get(`https://${H}/api/v1/accounts/${enc(n)}`); return { kind: 'ptacc', ref: H + '/' + n, name: plain(d.displayName) || n, note: H, url: `https://${H}/a/${n}` }; }
    const vid = p[0] === 'w' && p[1] !== 'p' ? p[1] : p[0] === 'videos' ? p[2] : '';
    if (vid) { const v = ptItem(await get(`https://${u.host}/api/v1/videos/${enc(vid)}`), u.host); if (v && bannedHost(v.host)) throw no(v.host); if (v && v.channel) return v.channel; }
    return { kind: 'ptinst', ref: u.host, name: plain(cfg.instance.name) || u.host, note: 'Ganze Videoseite', url: 'https://' + u.host };
  }
  if (!NATIVE) throw new Hint(tx`Diese Seite kann ich im Browser nicht auslesen, das geht nur in der installierten App.`);
  const load = async (url, deep) => {
    const t = await get(url, 'text'), d = xml(t);
    if (d && (d.getElementsByTagNameNS('*', 'item').length || d.getElementsByTagNameNS('*', 'entry').length)) { const s = { kind: 'feed', ref: url, name: txt(d, 'title') || u.host, note: 'Feed, ' + u.host, url: u.href }; if (feedItems(d, s).length) return s; }
    if (!deep) return null;
    const a = [...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('link[rel~=alternate][type*="rss"],link[rel~=alternate][type*="atom"]')].slice(0, 3);
    for (const l of a) { const s = await load(new URL(l.getAttribute('href'), url).href, false).catch(() => null); if (s) return s; }
    return null;
  };
  let s; try { s = await load(u.href, true); } catch { throw new Hint(tx`${h} lässt sich gerade nicht öffnen. Prüfe den Link oder versuch es später nochmal.`); } if (s) return s;
  throw new Hint(tx`Auf ${h} findet die App keine Videos, die sie abspielen kann. Nimm einen Link von einer der Seiten hier drunter.`);
}
