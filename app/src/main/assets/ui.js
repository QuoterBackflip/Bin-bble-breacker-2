'use strict';
const $ = id => document.getElementById(id);
function h(t, p, ...k) { const e = document.createElement(t); for (const [a, b] of Object.entries(p || {})) { if (a.startsWith('on')) e.addEventListener(a.slice(2), b); else if (a in e && a !== 'role') e[a] = b; else e.setAttribute(a, b); } e.append(...k.filter(x => x != null)); return e; }
let toastT; const toast = (m, act, fn, ms = act ? 7000 : 3800) => { $('toast').replaceChildren(h('span', {}, m), ...(act ? [h('button', { onclick: () => { $('toast').hidden = true; fn(); } }, act)] : [])); $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, ms); };
const why = e => e instanceof Hint ? e.message : tx`Das hat nicht geklappt. Die Seite antwortet gerade nicht.`;
const mins = d => !d ? '' : d < 60 ? tx`${d} Sek.` : tx`${Math.round(d / 60)} Min.`;
let cur = null, ticket = 0;

const PATH = { up: '<path d="M6 14.500l6-6 6 6"/>', down: '<path d="M6 9.500l6 6 6-6"/>', dots: '<circle cx="5" cy="12" r="1.300" fill="currentColor"/><circle cx="12" cy="12" r="1.300" fill="currentColor"/><circle cx="19" cy="12" r="1.300" fill="currentColor"/>', x: '<path d="M7 7l10 10M17 7L7 17"/>', plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.500L19 7.500"/>', play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>', pause: '<path d="M8 5.500v13M16 5.500v13" stroke-width="4"/>', loud: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', heart: '<path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.300C20 15 12 20 12 20z"/>', mark: '<path d="M6.5 4h11v16L12 16l-5.5 4z"/>', list: '<path d="M4 7h16M4 12h10M4 17h10M17.500 12.500v6l4-3z"/>', still: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' };
const icon = n => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${PATH[n]}</svg>`; return t.content.firstChild; };
document.addEventListener('click', e => { // kleines i: Erklärung auf- und zuklappen
  const b = e.target.closest('.i'); if (!b) return; const p = b.closest('[data-info]').querySelector('.info'); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); if (!p.hidden) rise(p);
});

/* ---------- Farben und Bewegung ---------- */
const TONES = ['#ffcf33', '#ff7a90', '#4fe0c8', '#6cb2ff', '#ff9d4d', '#c79bff', '#a8e05f'];
const tone = k => { const i = TOPICS.findIndex(t => t[0] === k); return TONES[(i < 0 ? 0 : i) % TONES.length]; };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const move = (e, f, o) => calm.matches || !e.animate ? null : e.animate(f, { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards', ...o });
const rise = (e, delay = 0) => move(e, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { delay });
const cascade = box => [...box.children].slice(0, 14).forEach((e, i) => rise(e, i * 35));
function burst(el, color) { // Blase platzt: Ring dehnt sich, Tropfen fliegen
  if (calm.matches) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = r.width / 2;
  const fx = h('div', { className: 'fx' }); document.body.append(fx);
  const ring = h('i', { style: `left:${x - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px;border:${R / 5}px solid ${color};background:none` }); fx.append(ring);
  move(ring, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.9)', opacity: 0, borderWidth: '0px' }], { duration: 520, fill: 'both' });
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * 6.283 + Math.random() * .3, d = R * (1.3 + Math.random() * 1.5), z = 7 + Math.random() * R / 6;
    const p = h('i', { style: `left:${x + Math.cos(a) * R * .8 - z / 2}px;top:${y + Math.sin(a) * R * .8 - z / 2}px;width:${z}px;height:${z}px;background:${i % 3 ? pickOne(TONES) : color}` }); fx.append(p);
    move(p, [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 30}px) scale(.2)`, opacity: 0 }], { duration: 560 + Math.random() * 380, fill: 'both' });
  }
  setTimeout(() => fx.remove(), 1000);
}
function drawBox() { // Startseite: sechs gleich große Themenblasen, bei jedem Besuch andere
  const mk = t => { const b = h('button', { className: 'float', style: `--c:${tone(t[0])}`, 'aria-label': tx`Playlist zu ${tr(t[0])}`, onclick: () => { burst(b, tone(t[0])); topicList(t); } }, h('span', { style: tr(t[0]).length > 9 ? 'font-size:12px' : '' }, tr(t[0]))); return b; };
  const l = shuffle(TOPICS.filter(t => tr(t[0]).length < 11)).slice(0, 6).map(mk);
  $('cloud').replaceChildren(...l);
  l.forEach((b, i) => move(b.firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 520, delay: i * 45, easing: 'cubic-bezier(.3,1.5,.5,1)' }));
}
/* Länder: laufen erst, wenn man hier oder unter „Quellen“ zustimmt, weil dabei meist Daten an YouTube gehen */
const LT = {"de": ["Videos aus deinem Land?", "Schalte geprüfte Quellen aus einem oder mehreren Ländern zu. Viele laufen über YouTube. YouTube (Google) bekommt dabei Daten wie deine IP-Adresse und zeigt manchmal Werbung.", "Einschalten", "Länder", "Tippe auf ein Land, dann kommen auch Videos von dort.", "Andere Länder", "Quelle für ein Land vorschlagen", "Für welches Land?"], "en": ["Videos from your country?", "Add reviewed sources from one or more countries. Many of them run on YouTube. YouTube (Google) then receives data such as your IP address and sometimes shows ads.", "Turn on", "Countries", "Tap a country to get videos from there too.", "Other countries", "Suggest a source for a country", "Which country?"], "es": ["¿Vídeos de tu país?", "Añade fuentes revisadas de uno o varios países. Muchas funcionan con YouTube. YouTube (Google) recibirá datos como tu dirección IP y a veces muestra anuncios.", "Activar", "Países", "Toca un país para recibir también vídeos de allí.", "Otros países", "Sugerir una fuente para un país", "¿Para qué país?"], "fr": ["Des vidéos de ton pays ?", "Ajoute des sources vérifiées d’un ou plusieurs pays. Beaucoup passent par YouTube. YouTube (Google) reçoit alors des données comme ton adresse IP et affiche parfois de la publicité.", "Activer", "Pays", "Touche un pays pour recevoir aussi des vidéos de là-bas.", "Autres pays", "Proposer une source pour un pays", "Pour quel pays ?"], "it": ["Video dal tuo paese?", "Aggiungi fonti verificate da uno o più paesi. Molte passano da YouTube. YouTube (Google) riceve dati come il tuo indirizzo IP e a volte mostra pubblicità.", "Attiva", "Paesi", "Tocca un paese per ricevere anche video da lì.", "Altri paesi", "Suggerisci una fonte per un paese", "Per quale paese?"], "pt": ["Vídeos do seu país?", "Adicione fontes verificadas de um ou mais países. Muitas usam o YouTube. O YouTube (Google) recebe dados como o seu endereço IP e às vezes mostra anúncios.", "Ativar", "Países", "Toque em um país para receber vídeos de lá também.", "Outros países", "Sugerir uma fonte para um país", "Para qual país?"], "pl": ["Filmy z twojego kraju?", "Dodaj sprawdzone źródła z jednego lub kilku krajów. Wiele działa przez YouTube. YouTube (Google) otrzyma wtedy dane, np. twój adres IP, i czasem pokazuje reklamy.", "Włącz", "Kraje", "Dotknij kraju, aby dostawać też filmy stamtąd.", "Inne kraje", "Zaproponuj źródło dla kraju", "Dla jakiego kraju?"], "tr": ["Ülkenden videolar?", "Bir veya daha fazla ülkeden kontrol edilmiş kaynaklar ekle. Çoğu YouTube üzerinden çalışır. YouTube (Google) IP adresin gibi verileri alır ve bazen reklam gösterir.", "Aç", "Ülkeler", "Oradan da video almak için bir ülkeye dokun.", "Diğer ülkeler", "Bir ülke için kaynak öner", "Hangi ülke için?"], "ru": ["Видео из твоей страны?", "Добавь проверенные источники из одной или нескольких стран. Многие работают через YouTube. YouTube (Google) получит данные, например твой IP-адрес, и иногда показывает рекламу.", "Включить", "Страны", "Нажми на страну, чтобы получать видео и оттуда.", "Другие страны", "Предложить источник для страны", "Для какой страны?"], "ar": ["فيديوهات من بلدك؟", "أضف مصادر مُراجعة من بلد واحد أو أكثر. كثير منها يعمل عبر يوتيوب. سيتلقى يوتيوب (Google) بيانات مثل عنوان IP الخاص بك ويعرض إعلانات أحيانًا.", "تشغيل", "البلدان", "اضغط على بلد لتصلك فيديوهات منه أيضًا.", "بلدان أخرى", "اقتراح مصدر لبلد", "لأي بلد؟"], "id": ["Video dari negaramu?", "Tambahkan sumber yang sudah diperiksa dari satu atau beberapa negara. Banyak yang lewat YouTube. YouTube (Google) akan menerima data seperti alamat IP-mu dan kadang menampilkan iklan.", "Aktifkan", "Negara", "Ketuk sebuah negara untuk mendapat video dari sana juga.", "Negara lain", "Sarankan sumber untuk suatu negara", "Untuk negara mana?"], "hi": ["आपके देश के वीडियो?", "एक या अधिक देशों के जाँचे हुए स्रोत जोड़ें। इनमें से कई YouTube पर चलते हैं। तब YouTube (Google) को आपका IP पता जैसा डेटा मिलता है और वह कभी-कभी विज्ञापन दिखाता है।", "चालू करें", "देश", "किसी देश पर टैप करें, फिर वहाँ के वीडियो भी आएँगे।", "दूसरे देश", "किसी देश के लिए स्रोत सुझाएँ", "किस देश के लिए?"], "zh": ["想看你所在地区的视频？", "添加来自一个或多个国家和地区的审核来源。其中很多通过 YouTube 播放。YouTube（Google）会收到你的 IP 地址等数据，有时会显示广告。", "开启", "国家和地区", "点一个国家或地区，就会出现那里的视频。", "其他国家和地区", "为某个国家或地区推荐来源", "哪个国家或地区？"], "ko": ["내 나라의 영상을 볼까요?", "하나 이상의 나라에서 검토된 출처를 추가하세요. 많은 출처가 YouTube를 이용합니다. 이때 YouTube(Google)는 IP 주소 같은 데이터를 받고 가끔 광고를 표시합니다.", "켜기", "국가", "나라를 누르면 그곳의 영상도 나옵니다.", "다른 나라", "나라별 출처 추천하기", "어느 나라인가요?"], "ja": ["あなたの国の動画も見ますか？", "確認済みのソースを国ごとに追加できます。多くはYouTubeを利用します。YouTube（Google）にはIPアドレスなどのデータが送られ、広告が表示されることがあります。", "オンにする", "国と地域", "国をタップすると、そこの動画も出てきます。", "ほかの国", "国のソースを提案する", "どの国ですか？"]}[LANG];
const landOn = c => S.sources.some(s => s.kind === 'land' && s.ref === c && s.on);
function drawAsk() {
  const box = $('tube'); box.hidden = !NATIVE || DB.get('landAsked', false) || !lands().length || S.sources.some(s => s.kind === 'land'); if (box.hidden) return;
  const c = homeLand(), close = () => { DB.set('landAsked', true); box.hidden = true; }, go = cls => h('button', { className: cls, onclick: () => { close(); openLands(); } }, LT[c ? 5 : 3]);
  // Kurz halten: Was YouTube dabei erfährt, steht im Fenster, das vor dem Einschalten kommt
  const ask = e => { const from = e.currentTarget; sheet(landTag(c), LT[1], h('button', { className: 'btn main', onclick: () => { DB.set('landOk', true); closePlus(); close(); setLand(c, true); retune(); drawLands(); pop($('landnow')); toast(tx`${landName(c)} ist jetzt eine Quelle.`); $('go').focus(); } }, LT[2]), h('button', { className: 'btn', onclick: closePlus }, tx`Nicht jetzt`)); $('plusbox').back = from; };
  box.replaceChildren(h('div', { className: 'line' }, h('b', {}, LT[0]), h('button', { className: 'ib', 'aria-label': tx`Nicht jetzt`, onclick: () => { close(); $('go').focus(); } }, icon('x'))), h('div', { className: 'sub2' }, ...(c ? [h('button', { className: 'btn main', onclick: ask }, landTag(c)), go('btn')] : [go('btn main')])));
}
const landsOn = () => lands().filter(landOn), landTag = c => flag(c) + ' ' + landName(c);
function drawLands() { // eine Zeile unter „Quellen“, eine kleine Anzeige auf der Startseite; beide öffnen die Auswahl
  const on = landsOn(), text = on.length > 2 ? on.map(flag).slice(0, 6).join(' ') + (on.length > 6 ? ' +' + (on.length - 6) : '') : on.map(landTag).join(', ');
  $('lands').hidden = !lands().length; $('lands').replaceChildren(h('button', { className: 'landrow', onclick: openLands }, h('span', {}, LT[3]), h('b', {}, text || tx`Keine gewählt`), icon('down')), h('p', { className: 'note' }, tx`Nimmt Videos aus Ländern dazu, die du auswählst.`));
  $('landnow').hidden = !on.length; $('landnow').replaceChildren(h('button', { 'aria-label': LT[3] + ': ' + on.map(landName).join(', '), onclick: openLands }, icon('check'), h('span', {}, text), icon('down')));
}
// Ziel für die Markierung nach dem Schließen: Die Zeile wird beim Umschalten neu gebaut, deshalb erst dann suchen
const LANDROW = { isConnected: true, focus: () => (tab === 'quellen' ? $('lands').firstChild : !$('landnow').hidden ? $('landnow').firstChild : $('go')).focus() };
function openLands() {
  const home = homeLand(), order = lands().sort((a, b) => landOn(b) - landOn(a) || (b === home) - (a === home)), box = h('div', { className: 'chips', id: 'landpick' });
  const mark = () => { for (const b of box.children) b.setAttribute('aria-pressed', String(landOn(b.dataset.c))); drawLands(); };
  const flip = c => { const on = !landOn(c), go = () => { setLand(c, on); DB.set('landAsked', true); $('tube').hidden = true; retune(); };
    if (!on || DB.get('landOk', false) || !landOf(c, null).some(x => x.kind === 'youtube')) { go(); return mark(); }
    sheet(landTag(c), LT[1], h('button', { className: 'btn main', onclick: () => { DB.set('landOk', true); go(); drawLands(); openLands(); } }, LT[2]), h('button', { className: 'btn', onclick: openLands }, tx`Nicht jetzt`)); $('plusbox').back = LANDROW; };
  box.append(...order.map(c => h('button', { 'data-c': c, 'aria-pressed': String(landOn(c)), onclick: () => flip(c) }, landTag(c))));
  sheet(LT[3], LT[4], box, h('button', { className: 'btn main', onclick: closePlus }, tx`Fertig`), ...(document.documentElement.classList.contains('tv') ? [] : [h('button', { className: 'btn', onclick: () => suggest(null) }, LT[6])]));
  $('plusbox').back = LANDROW;
}
const ISO = 'AE AF AL AM AO AR AT AU AZ BA BD BE BF BG BH BI BJ BO BR BT BW BY CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DO DZ EC EE EG ER ES ET FI FJ FR GA GB GE GH GM GN GR GT GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KR KW KZ LA LB LK LR LS LT LU LV LY MA MD ME MG MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PS PT PY QA RO RS RU RW SA SD SE SG SI SK SL SN SO SR SS SV SY SZ TD TG TH TJ TM TN TR TT TW TZ UA UG US UY UZ VE VN YE ZA ZM ZW'.split(' ');
function suggest(s) { // Vorschlag kommt per Mail mit fertigem Eintrag für quellen.json, freigegeben wird von Hand
  const pick = h('select', { 'aria-label': LT[7] }, ...ISO.map(c => [landName(c), c]).sort((a, b) => a[0].localeCompare(b[0], LANG)).map(([n, c]) => h('option', { value: c }, n))), url = s ? null : h('input', { type: 'text', dir: 'ltr', inputMode: 'url', autocapitalize: 'off', placeholder: tx`Link einfügen`, 'aria-label': tx`Link zu einem Kanal oder Video` });
  pick.value = (/-([A-Z]{2})$/.exec(navigator.language) || [])[1] || homeLand() || 'US'; if (!pick.value) pick.value = 'US';
  const send = h('button', { className: 'btn main', onclick: async () => {
    let x = s; if (!x) { if (!url.value.trim()) return url.focus(); send.disabled = true; try { x = await fromLink(url.value); } catch (e) { send.disabled = false; return toast(why(e)); } }
    closePlus(); writeMail(`Quelle für / Source for ${pick.value}`, `${tr(x.name)}\n${x.url}\n\n${JSON.stringify({ kind: x.kind, ref: x.ref, name: x.name, url: x.url, lang: [LANG], land: [pick.value] })}`);
  } }, tx`Für alle vorschlagen`);
  sheet(LT[7], s ? tr(s.name) : LT[6], ...(url ? [url] : []), pick, send, h('button', { className: 'btn', onclick: closePlus }, tx`Nicht jetzt`)); $('plusbox').back = document.activeElement;
}
const watching = () => { $('start').hidden = true; $('find').hidden = true; $('watch').hidden = false; };
function goBox() { cool0(); clearKept(); holding = false; $('find').hidden = false; ticket++; cur = null; list = null; $('screen').replaceChildren(); $('queue').replaceChildren(); $('chain').replaceChildren(); $('q').value = ''; $('watch').hidden = true; $('start').hidden = false; drawBox(); drawAsk(); drawLands(); rise($('start')); $('main').scrollTop = 0; }

let tab = 'zufall';
function show(v) {
  const all = [...$('nav').children], i = all.findIndex(b => b.dataset.v === v), was = all.findIndex(b => b.dataset.v === tab);
  for (const b of all) { const on = b.dataset.v === v; on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); $('v-' + b.dataset.v).hidden = !on; }
  $('nav').style.setProperty('--i', i); tab = v;
  if (i !== was) move($('v-' + v), [{ opacity: 0, transform: `translateX(${i > was === (document.dir !== 'rtl') ? 26 : -26}px)` }, { opacity: 1, transform: 'none' }]);
  if (v !== 'zufall') { holding = false; const m = $('screen').querySelector('video'); if (m) m.pause(); else ytCmd('pauseVideo'); }
  if (v === 'quellen') drawSources(); if (v === 'gemerkt') drawSaved(); if (v === 'entdecken') { drawBubble(); drawTopics(); }
  $('main').scrollTop = 0;
}
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.v); };

/* ---------- Abspielen ---------- */
function ytCmd(f, ...args) { const i = $('screen').querySelector('iframe'); if (i && cur && cur.kind === 'yt') i.contentWindow.postMessage(JSON.stringify({ event: 'command', func: f, args }), 'https://www.youtube.com'); }
addEventListener('message', e => {
  if (e.origin !== 'https://www.youtube.com' || !cur || cur.kind !== 'yt') return;
  try { const d = JSON.parse(e.data); tubeInfo(d.info); if (d.event === 'onError' && !cur.ended) { cur.ended = true; toast(tx`Das Video lässt sich nicht abspielen, weiter geht’s.`); return void next(); } if (d.info && d.info.playerState === 0 && !cur.ended) { cur.ended = true; ended(); } } catch {}
});
const dots = () => h('div', { className: 'bubs3', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
const busy = m => $('screen').replaceChildren(h('div', { className: 'msg' }, dots(), m));
function frame(u) {
  return h('iframe', { src: u, allow: 'autoplay; encrypted-media; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin', title: 'Video', onload: e => { const w = e.target.contentWindow; if (!w) return; w.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*'); if (cur && cur.kind === 'yt') w.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onError'], id: 1 }), 'https://www.youtube.com'); } });
}
let subUrl = '', stuck = 0;
async function subtitles(v, m) { // läuft nebenher, das Video wartet nicht darauf
  m.querySelectorAll('track').forEach(t => t.remove()); URL.revokeObjectURL(subUrl);
  if (S.set.subs !== 'yes' || !v.play.subs) return;
  try {
    const s = bestSub(await v.play.subs()); if (!s) return;
    const text = toVtt(await get(s.url, 'text')); if (!text || cur !== v || !m.isConnected || S.set.subs !== 'yes') return;
    const t = h('track', { kind: 'subtitles', srclang: s.lang, label: s.lang.toUpperCase(), src: subUrl = URL.createObjectURL(new Blob([text], { type: 'text/vtt' })) });
    m.querySelectorAll('track').forEach(x => x.remove()); m.append(t); t.track.mode = 'showing';
  } catch {}
}
/* ---------- Gleiche Lautstärke: misst, wie laut ein Video ist, und regelt sanft nach ---------- */
// Der Ton darf nur gemessen werden, wenn die Videoseite es erlaubt (CORS). Sonst läuft das Video ganz normal ohne Ausgleich.
const noCors = new Set(); let sound = null, evenBroken = false;
const canEven = src => S.set.even === 'yes' && !evenBroken && typeof AudioContext === 'function' && !noCors.has(new URL(src).host);
async function even(v, m) {
  try {
    sound ||= new AudioContext({ latencyHint: 'playback' }); if (sound.state !== 'running') await Promise.race([sound.resume(), new Promise(r => setTimeout(r, 800))]);
    if (sound.state !== 'running' || cur !== v || !m.isConnected || m.even) return; // ohne laufende Tonausgabe wäre das Video stumm
    const src = sound.createMediaElementSource(m), low = sound.createBiquadFilter(), ear = sound.createAnalyser(), gain = m.even = sound.createGain(), cap = sound.createDynamicsCompressor();
    low.type = 'highpass'; low.frequency.value = 100; ear.fftSize = 8192; Object.entries({ threshold: -4, knee: 0, ratio: 20, attack: .003, release: .25 }).forEach(([k, x]) => { cap[k].value = x; });
    src.connect(low).connect(ear); src.connect(gain).connect(cap).connect(sound.destination);
    const buf = new Float32Array(ear.fftSize); let avg = 0, heard = 0, dead = 0;
    const t = setInterval(() => {
      if (cur !== v || !m.isConnected) { clearInterval(t); for (const n of [src, low, gain, cap]) n.disconnect(); return; }
      if (m.paused) return;
      if (sound.state !== 'running') { sound.resume().catch(() => {}); if (++dead > 8) { clearInterval(t); evenBroken = true; const at = m.currentTime; play(v); const n = $('screen').querySelector('video'); if (n) n.addEventListener('loadedmetadata', () => { n.currentTime = at; }, { once: true }); } return; }
      dead = 0; if (S.set.even !== 'yes') { gain.gain.setTargetAtTime(1, sound.currentTime, .3); return; }
      if (m.muted || m.volume < .05) return; // Schlaf-Timer blendet über m.volume aus, das wird herausgerechnet
      ear.getFloatTimeDomainData(buf); let p = 0; for (const x of buf) p += x * x; p /= buf.length * m.volume ** 2;
      if (p < 1e-5 || heard > 5 && p < avg / 30) return; // Stille und Pausen nicht hochziehen
      heard++; avg += (p - avg) * Math.max(1 / heard, .03);
      const db = Math.min(10, Math.max(-12, -20 - 10 * Math.log10(avg))); if (heard > 2) gain.gain.setTargetAtTime(10 ** (db / 20), sound.currentTime, heard < 20 ? .3 : 1.5);
    }, 200);
  } catch {}
}
/* ---------- Schneller Start: vorher prüfen, bereitlegen, bei Ärger die Fassung wechseln ---------- */
const ahead = m => { for (let i = 0; i < m.buffered.length; i++) if (m.buffered.start(i) <= m.currentTime + .3 && m.buffered.end(i) >= m.currentTime) return m.buffered.end(i) - m.currentTime; return 0; };
const loaded = (m, s) => ahead(m) >= Math.min(s, Math.max(0, (m.duration || 1e9) - m.currentTime - .5));
const comfy = m => loaded(m, 8) || m.networkState === 1 && loaded(m, 3); // genug Vorrat, oder der Browser lädt von sich aus nicht weiter vor
let warm = null, holding = false;
const kept = new Map(), free = m => { m.onerror = m.onloadedmetadata = null; m.removeAttribute('src'); m.load(); };
const cool0 = () => { if (warm) free(warm.m); warm = null; };
const clearKept = () => { for (const m of kept.values()) free(m); kept.clear(); };
function mkVideo(v) { const m = h('video', { controls: true, controlslist: 'nofullscreen', playsInline: true, preload: 'auto', poster: v.poster || '' }); if (canEven(v.play.src)) m.crossOrigin = 'anonymous'; return m; }
/* Lädt nur den Kopf der Datei: Antwortet die Seite, und kann das Handy das Format? Geht eine Fassung nicht, ist die nächste dran.
   Liefert 'ok', 'slow' (keine Antwort in der Zeit) oder 'bad'. */
const TEST = 7000;
let lean = 0; // bis dahin gleich mit der kleineren Fassung anfangen, weil die Leitung gerade zu langsam war
const slim = p => { if (Date.now() < lean && arr(p.light).length) { p.more = [p.src, ...arr(p.more)]; p.src = p.light.shift(); } };
async function test(v, now = false) { // now: jemand wartet davor, dann gleich richtig laden
  const p = v.play; if (!p.src) return 'ok'; let slow = 0; slim(p);
  const one = m => new Promise(r => { const done = x => { clearTimeout(t); m.onerror = m.onloadedmetadata = null; r(x); }, t = setTimeout(() => done('slow'), TEST); m.preload = now ? 'auto' : 'metadata'; m.onloadedmetadata = () => done('ok'); m.onerror = () => done('bad'); m.src = p.src; });
  for (;;) {
    let m = mkVideo(v), r = await one(m);
    if (r === 'bad' && m.crossOrigin) { free(m); const host = new URL(p.src).host; noCors.add(host); m = mkVideo(v); r = await one(m); if (r !== 'ok') noCors.delete(host); } // vielleicht nur ohne Tonmessung erlaubt
    if (r === 'ok') { if (kept.size < 3 && !(now && cur)) kept.set(v.key, m); else free(m); return 'ok'; }
    free(m); if (r === 'slow' && ++slow > 1) return 'slow';
    const s = arr(p.light).shift() || arr(p.more).shift(); if (s) { p.src = s; continue; }
    if (slow) return 'slow'; if (p.embed) { v.play = { embed: p.embed }; return 'ok'; } return 'bad';
  }
}
/* Ein Video im Bild. Startet es nicht oder stockt es, kommt zuerst die kleinere Fassung an derselben Stelle, dann eine andere Datei,
   dann ein neuer Versuch, und erst danach das nächste Video. Solange Daten kommen, wird ein laufendes Video nicht abgebrochen. */
const FIRST = 6000, LAST = 12000, MOST = 20000; // Start: nach 6 s die kleinere Fassung, nach 12 s das nächste Video; kommen noch Daten an, spätestens nach 20 s
function mount(v, at = 0, ready = null) {
  const m = ready || mkVideo(v), born = Date.now(); let bytes = born, t = 0, stalls = 0, ran = false; holding = false;
  const here = () => cur === v && m.isConnected, off = () => { clearInterval(t); t = 0; holding = false; const e = $('stage').querySelector('.hold'); if (e) e.remove(); };
  const idle = () => m.paused && !holding && ran; // selbst angehalten
  const swap = slow => {
    if (!here() || idle()) return true; const p = v.play, pos = m.currentTime || at; off();
    const s = arr(p.light).shift() || !slow && arr(p.more).shift(); if (s) { if (slow) { lean = Date.now() + 300000; p.more = [...arr(p.more), p.src]; } p.src = s; mount(v, pos); return true; }
    if (slow) return false; if (!v.again) { v.again = true; if (ran || ready) { mount(v, pos); return true; } }
    if (p.embed && !pos) { v.play = { embed: p.embed }; $('screen').replaceChildren(frame(p.embed)); drawControls(); return true; } return false;
  };
  const skip = () => { if (!here()) return; off(); if (v.from) cool.set(v.from.id, Date.now() + 180000); toast(tx`Das Video lässt sich nicht abspielen, weiter geht’s.`); next(); };
  const later = () => addEventListener('online', () => { if (here()) mount(v, m.currentTime || at); }, { once: true }); // Netz weg: stehen bleiben und danach weitermachen
  m.controls = !!document.fullscreenElement; m.onclick = () => { if (!document.fullscreenElement && !TV) toggleClip(); }; m.onplay = m.onpause = drawControls;
  m.onvolumechange = () => { const off = S.set.vol === 0 || quiet; if (m.muted !== off) { quiet = m.muted; if (!quiet && !S.set.vol) S.set.vol = 1; setSound(); } };
  m.onended = () => here() && ended();
  m.onprogress = () => { bytes = Date.now(); };
  m.onplaying = () => { stuck = 0; ran = true; off(); }; m.onemptied = off;
  m.onerror = () => {
    if (!here()) return; if (!navigator.onLine) return later();
    if (m.crossOrigin && !ran && !ready) { noCors.add(new URL(v.play.src).host); return mount(v, at); }
    if (!swap(false)) skip();
  };
  if (m.crossOrigin) m.addEventListener('playing', () => { if (m.crossOrigin && !m.even) even(v, m); });
  m.onwaiting = () => {
    if (!here() || t || m.seeking || m.currentTime < .1 || loaded(m, 2)) return;
    cool0(); if (++stalls >= 2 && swap(true)) return; // zweimal gestockt: lieber etwas unschärfer als ruckelnd
    holding = true; m.pause(); $('stage').append(h('div', { className: 'hold bubs3' }, h('i'), h('i'), h('i')));
    const from = ahead(m), since = Date.now(); bytes = since;
    t = setInterval(() => {
      if (!here() || !holding) return off(); if (document.hidden || !navigator.onLine) { bytes = Date.now(); return; }
      const a = ahead(m), s = (Date.now() - since) / 1000, rate = (a - from) / s; // wie viele Sekunden Video kommen je Sekunde an?
      if (s > 2 && rate < 1 && swap(true)) return; // kommt langsamer an, als es läuft
      if (loaded(m, rate > 1.3 ? 2.5 : Math.min(4 + stalls * 3, 12)) || s > 1 && m.networkState === 1 && a > 2 || s > 12 && a > 2) { off(); return void m.play().catch(() => {}); }
      if (Date.now() - bytes > 10000 && !swap(false)) skip();
    }, 250);
  };
  // Der Start hat eine feste Grenze. Nach zwei Fehlstarts in Folge liegt es eher am eigenen Netz:
  // Solange noch Daten kommen, darf das Video bis zu einer Minute laden, danach gibt es eine Meldung mit Knopf.
  let wait = 0; const w = setInterval(() => {
    if (!here()) { clearInterval(w); return; }
    if (!ran) {
      if (document.hidden || m.paused && wait > 2000 || !navigator.onLine) return; wait += 500; v.wait = (v.wait || 0) + 500;
      if (v.wait >= LAST && (Date.now() - bytes > 3000 || v.wait >= MOST)) {
        if (stuck < 2) { clearInterval(w); stuck++; skip(); }
        else if (Date.now() - bytes > 10000 || v.wait >= 60000) { clearInterval(w); off(); cool0(); free(m); stalled(list, list.pos, late()); }
      }
      else if (wait >= FIRST && arr(v.play.light).length) { clearInterval(w); swap(true); }
      return;
    }
    // läuft dieses Video sicher, das nächste vorladen
    const n = list && list.items[list.pos + 1]; if (holding || m.paused || !comfy(m) || !n || !n.play || !n.play.src || warm && warm.key === n.key) return;
    cool0(); const k = kept.get(n.key), x = k || mkVideo(n); kept.delete(n.key); warm = { key: n.key, m: x }; x.preload = 'auto'; if (!k) x.src = n.play.src;
  }, 500);
  if (at) { if (m.readyState) m.currentTime = at; else m.addEventListener('loadedmetadata', () => { m.currentTime = at; }, { once: true }); }
  if (!ready) m.src = v.play.src; else m.preload = 'auto';
  $('screen').replaceChildren(m); setSound(); m.play().catch(() => {}); subtitles(v, m); drawControls();
}
function play(v) {
  cur = v; v.wait = 0; v.again = false; Object.assign(tube, { at: 0, len: 0, state: -1, set: false }); began = Date.now(); S.seen = S.seen.filter(k => k !== v.key); S.seen.push(v.key); if (v.from) junkOf(v.from.id).n++; save();
  watching();
  if (v.play.src) {
    let ready = null; if (warm && warm.key === v.key) { ready = warm.m; warm = null; } else { cool0(); ready = kept.get(v.key) || null; }
    kept.delete(v.key); if (ready && ready.error) { free(ready); ready = null; } mount(v, 0, ready);
  } else cool0(), $('screen').replaceChildren(frame(v.play.embed));
  $('watch').style.setProperty('--tone', tone(topicOf(v))); move($('screen'), [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 450 }); rise($('title'), 60); rise($('meta'), 110);
  $('title').textContent = v.title; drawControls();
  $('meta').textContent = [...new Set([named(v.by), v.from && tr(v.from.name), /^(ia|ccc|nasa)$/.test(v.kind) && v.year || '', v.dur ? mmss(v.dur) : ''])].filter(Boolean).join(' · ');
  $('never').hidden = !(v.from && S.sources.some(s => sid(s) === v.from.id));
  $('chain').replaceChildren(); menu(false); marks(); $('main').scrollTop = 0; showHint();
  setTimeout(() => { if (cur === v) { S.log.push({ t: Date.now(), k: topicOf(v) }); save(); } }, 15000); // erst zählen, wenn wirklich geguckt wird
}

/* ---------- Bedienleiste unter dem Bild: Pause, Zeitleiste, Lautstärke. Im Vollbild übernimmt die Leiste des Players. ---------- */
const named = s => /\p{L}/u.test(s || '') ? s : ''; // manche Seiten nennen als Urheber nur eine Zahl, die sagt niemandem etwas
const mmss = s => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60), z = String(s % 60).padStart(2, '0'); return m > 59 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${z}` : `${m}:${z}`; };
const tube = { at: 0, len: 0, state: -1, set: false }; // Stand des YouTube-Players, er meldet ihn laufend
let quiet = false, fade = 1, dragTo = null; // fade: Ausblenden des Schlaf-Timers, rechnet auf die eigene Lautstärke
const media = () => $('screen').querySelector('video');
const stopped = () => { const m = media(); return m ? m.paused && !holding : tube.state !== 1 && tube.state !== 3; };
const span = () => { const m = media(); return m ? [m.currentTime, isFinite(m.duration) ? m.duration : 0] : [tube.at, tube.len]; };
function tubeInfo(i) {
  if (!i || typeof i !== 'object') return; if (i.currentTime != null) tube.at = i.currentTime; if (i.duration) tube.len = i.duration; if (i.playerState != null) tube.state = i.playerState;
  if (!tube.set && tube.state === 1) { tube.set = true; if (quiet || S.set.vol < 1) setSound(); }
}
function setSound() {
  const m = media(), off = quiet || S.set.vol === 0; if (m) { m.volume = S.set.vol * fade; m.muted = off; } else { ytCmd(off ? 'mute' : 'unMute'); ytCmd('setVolume', Math.round(S.set.vol * fade * 100)); }
  drawControls();
}
function toggleClip() {
  const m = media(), on = stopped(); if (!cur) return;
  if (m) { if (on) m.play().catch(() => {}); else { holding = false; m.pause(); } } else { ytCmd(on ? 'playVideo' : 'pauseVideo'); tube.state = on ? 1 : 2; } drawControls();
}
function face(b, name, label) { if (b.dataset.i === name) return; b.dataset.i = name; b.replaceChildren(icon(name)); b.setAttribute('aria-label', label); }
function drawControls() {
  const m = media(), on = !!cur && (!!m || cur.kind === 'yt' && !!$('screen').querySelector('iframe')); $('controls').hidden = !on;
  $('wait').hidden = !(m && !m.paused && !m.ended && m.readyState < 3 && !holding); if (!on) return;
  const [now, len] = span(), at = dragTo ?? now, off = quiet || S.set.vol === 0, p = len ? Math.min(100, at / len * 100) : 0, text = mmss(at) + (len ? ' / ' + mmss(len) : '');
  stopped() ? face($('pp'), 'play', tx`Abspielen`) : face($('pp'), 'pause', tx`Pause`); off ? face($('mute'), 'still', tx`Ton an`) : face($('mute'), 'loud', tx`Ton aus`);
  $('clock').textContent = text; $('pos').disabled = !len; if (dragTo == null) $('pos').value = p * 10; $('pos').style.setProperty('--p', p + '%'); $('pos').setAttribute('aria-valuetext', text);
  const v = off ? 0 : Math.round(S.set.vol * 100); $('vol').value = v; $('vol').style.setProperty('--p', v + '%');
}
$('pp').onclick = toggleClip;
$('mute').onclick = () => { if (quiet || S.set.vol === 0) { quiet = false; if (!S.set.vol) S.set.vol = 1; } else quiet = true; save(); setSound(); };
$('vol').oninput = e => { quiet = false; S.set.vol = e.target.value / 100; setSound(); }; $('vol').onchange = save;
$('pos').oninput = e => { dragTo = e.target.value / 1000 * span()[1]; drawControls(); };
$('pos').onchange = () => { const to = dragTo, m = media(); dragTo = null; if (to == null) return; if (m) m.currentTime = to; else { tube.at = to; ytCmd('seekTo', to, true); } drawControls(); };
for (const x of ['pointerup', 'pointercancel', 'blur']) $('pos').addEventListener(x, () => setTimeout(() => { dragTo = null; }));
setInterval(() => { if (!$('watch').hidden) drawControls(); }, 300);

/* ---------- Playlist ---------- */
// list: { items, pos, max (0 = endlos), run, err }. Wird im Hintergrund aufgefüllt, während das erste Video schon läuft.
let list = null;
const AHEAD = 4;
const total = l => l.items.reduce((a, v) => a + (v.dur || 0) - (v.lost || 0), 0); // lost: übersprungene Sekunden
const skipped = (l, to = l.items.length) => l.items.slice(0, to).filter(v => v.passed).length;
const fresh = () => ({ items: [], pos: -1, drop: [], jobs: new Set(), dry: false, max: timed() ? 0 : +S.set.count, mins: timed() ? +S.set.count.slice(1) : 0 });
const busyVideo = () => { const m = $('screen').querySelector('video'); return !!m && !m.ended && !m.error && (holding || !m.paused && !loaded(m, 8)); };
async function fill(l) {
  if (l.run || l.fixed) return; l.run = true;
  while (l === list && (l.mins ? !l.max && total(l) < l.mins * 54 :l.max ? l.items.length < l.max : l.items.length - l.pos < AHEAD + 1)) {
    for (let i = 0; i < 20 && l.items.length > l.pos + 1 && busyVideo(); i++) await new Promise(r => setTimeout(r, 500)); if (l !== list) break; // erst das laufende Video, dann weitersuchen
    try { const v = await take(l); if (l !== list) break; l.err = null; if (!v) { l.max = l.items.length; break; } if (l.mins && total(l) + v.dur > l.mins * 66) { l.drop.push(v.key); if (l.drop.length < 12) continue; if (l.items.length) break; } l.items.push(v); }
    catch (e) { l.err = e; break; }
    drawQueue(); if (l.wake) l.wake();
  }
  if (l.mins && !l.err) l.max = l.items.length;
  l.run = false; if (l === list) drawQueue(); if (l.wake) l.wake();
}
/* Holt das nächste geprüfte Video. Wartet gerade jemand davor und es dauert, suchen bis zu drei gleichzeitig: Das schnellste gewinnt, die anderen kommen danach dran. */
const dead = new Set(); // in dieser Sitzung nicht abspielbar
async function take(l) {
  let err = null;
  for (;;) {
    const hurry = l.items.length <= l.pos, add = () => { const j = grab(l, hurry).then(v => ({ v }), e => ({ e })).then(r => ({ ...r, j })); l.jobs.add(j); };
    if (!l.jobs.size) { if (l.dry || err) { if (err) throw err; return null; } add(); }
    let t; const r = await Promise.race([...l.jobs, ...(hurry && !l.dry && !err && l.jobs.size < 3 ? [new Promise(r => { t = setTimeout(r, 1800, null); })] : [])]); clearTimeout(t);
    if (!r) { add(); continue; } l.jobs.delete(r.j); // noch nichts da: einen weiteren dazunehmen
    if (r.e) err = r.e; else if (!r.v) l.dry = true;
    else if (l.items.some(x => x.key === r.v.key) || arr(l.drop).includes(r.v.key)) free2(r.v.key); else return r.v;
  }
}
const free2 = k => { const m = kept.get(k); if (m && !(list && list.items.some(x => x.key === k))) { free(m); kept.delete(k); } };
async function grab(l, now) {
  if (l.q) return fromSearch(l, now); let last = null;
  for (let i = 0; i < 4 && l === list; i++) {
    const v = await draw(new Set([...l.items.map(x => x.key), ...l.drop, ...dead])), r = await test(v, now); if (r === 'ok') return v;
    if (r === 'bad') dead.add(v.key); else last = v; if (!navigator.onLine) break;
  }
  if (last) return last; throw new Hint(navigator.onLine ? tx`Gerade antwortet keine deiner Quellen mit einem passenden Video.` : tx`Kein Internet.`); // lieber ein langsames als gar keins
}
async function fromSearch(l, now) { // nächster abspielbarer Treffer, null = keine mehr
  l.pool ||= searchBoth(l.q, l.words); const pool = await l.pool.catch(e => { l.pool = null; throw e; });
  l.since ||= Date.now(); const waits = () => l.items.length <= l.pos; // schaut gerade jemand auf die Suche?
  while (pool.length && l === list) { if (waits() && Date.now() - l.since > 12000 && arr(l.slow).length) return l.slow.shift(); // lieber ein langsames als weiter warten
    const v = pool.shift(); try { const play = await (now && !v.late ? soon(resolve(v), 8000) : resolve(v)); if (await measured(v, play)) { const x = { ...v, play }, r = await test(x, now); if (r === 'ok') return x; if (r === 'slow') (l.slow ||= []).push(x); } } catch (e) { if (e === SLOW) { v.late = true; pool.push(v); } } }
  if (arr(l.slow).length) return l.slow.shift(); if (l.items.length || l.jobs.size > 1) return null; throw new Hint(tx`Zu „${l.q}“ war nichts abspielbar.`);
}
const topicList = t => { $('q').value = tr(t[0]); search(tr(t[0]), topicWords(t)); };
function search(q, words) {
  if (S.set.mode === 'full') { watching(); goFull(); }
  return begin({ ...fresh(), q, words });
}
$('find').onsubmit = e => { e.preventDefault(); const q = $('q').value.trim(); if (q) { $('q').blur(); search(q); } else $('q').focus(); };
function begin(l) { stuck = 0; clearKept(); list = l; watching(); return step(l.pos + 1); }
function surprise() {
  watching();
  if (S.set.mode === 'full') goFull();
  cool.clear(); return begin(fresh());
}
function stalled(l, pos, text) {
  const again = () => { cool.clear(); stuck = 0; if (l.items.length || l.fixed) return step(pos); return l.q ? search(l.q, l.words) : surprise(); };
  $('screen').replaceChildren(h('div', { className: 'msg' }, text, h('button', { className: 'btn', onclick: again }, tx`Nochmal versuchen`), l.q ? h('button', { className: 'btn main', onclick: surprise }, tx`Überrasch mich`) : null));
}
async function step(pos) {
  const l = list, t = ++ticket; if (!l) return surprise();
  cur = null; $('title').textContent = ''; $('meta').textContent = ''; $('chain').replaceChildren(); marks(); drawControls();
  if (l.max && pos >= l.max || l.fixed && pos >= l.items.length) return finish();
  $('about').hidden = !l.q; $('about').textContent = l.q ? tx`Playlist zu ${l.q}` : '';
  l.pos = pos; busy(l.q ? tx`Suche „${l.q}“ …` : tx`Suche etwas Neues …`); fill(l);
  /* Nie endlos suchen lassen: Nach einer halben Minute gibt es eine Meldung mit Knöpfen. Kommt doch noch ein Video, startet es. */
  setTimeout(() => { if (t === ticket && l === list && !l.items[pos] && l.run) stalled(l, pos, late()); }, 30000);
  while (!l.items[pos] && l.run) { await new Promise(r => l.wake = r); l.wake = null; if (t !== ticket) return; }
  if (t !== ticket) return;
  let v = l.items[pos];
  if (!v) { if (pos > 0 && l.max && l.items.length) return finish(); return stalled(l, pos, why(l.err)); }
  if (!v.play) { try { v = l.items[pos] = { ...v, play: await resolve(v) }; } catch { if (t !== ticket) return; toast(tx`„${v.title}“ ist nicht mehr abrufbar.`); return step(pos + 1); } if (t !== ticket) return; }
  play(v); fill(l); drawQueue();
}
/* Übersprungenes zählt nicht: Für jedes weggewischte Video rückt ein neues nach. Von allein endet die Playlist nur, wenn wirklich geschaut wurde. */
let began = 0;
const watched = (v, m = $('screen').querySelector('video')) => { const dur = v.dur || (m && isFinite(m.duration) ? m.duration : 0); return (m ? m.currentTime : (Date.now() - began) / 1000) >= (dur ? dur / 2 : 120); };
function enjoyed(v, d = 1) { if (v.from) { const j = junkOf(v.from.id); j.good = Math.max(0, (j.good || 0) + d); save(); } }
setInterval(() => { if (cur && !cur.enjoyed && !$('watch').hidden && watched(cur)) { cur.enjoyed = true; enjoyed(cur); } }, 2000);
function pass(l) {
  const v = l.items[l.pos]; if (l.fixed || !v || v.passed) return;
  const m = $('screen').querySelector('video'), at = m ? m.currentTime : (Date.now() - began) / 1000, dur = v.dur || (m && isFinite(m.duration) ? m.duration : 0), last = l.max > 0 && l.pos >= l.max - 1;
  if (!last && watched(v)) return;
  v.passed = true; if (l.mins) { v.lost = Math.max(0, dur - at, last ? 600 : 0); l.max = 0; l.drop = []; } else if (l.max) l.max++;
}
function next() {
  const l = list; if (!l || l.pos >= l.items.length && (l.fixed || l.max && l.pos >= l.max)) return surprise(); // Ende erreicht: neue Überraschung
  if (l.pos >= 0 && !l.items[l.pos]) return step(l.pos); // sucht noch
  pass(l); return step(l.pos + 1);
}
const ended = () => { if (cur && !cur.enjoyed) { cur.enjoyed = true; enjoyed(cur); } if (nap.end) return fallAsleep(); if (S.set.auto === 'yes') list ? step(list.pos + 1) : surprise(); };
function finish() { list.pos = list.items.length; drawQueue(); $('screen').replaceChildren(h('div', { className: 'msg' }, tx`Playlist zu Ende.`, list.q ? h('button', { className: 'btn', onclick: () => search(list.q, list.words) }, tx`Nochmal suchen`) : null, h('button', { className: 'btn main', onclick: surprise }, tx`Überrasch mich`))); }
function drawQueue() {
  const l = list; if (!l) return; const neu = l.items.length > (l.shown || 0); l.shown = l.items.length;
  const rest = l.items.map((v, i) => [v, i]).filter(([, i]) => i > l.pos), left = l.max ? l.max - l.items.length : 0, gone = skipped(l), at = l.pos + 1 - skipped(l, l.pos);
  $('queue').replaceChildren(...(rest.length || l.run ? [h('h2', {}, !l.max && !l.fixed ? tx`Als Nächstes` : l.mins ? tx`Als Nächstes (${at} von ${l.items.length - gone}, zusammen ${mins(total(l))})` : tx`Als Nächstes (${at} von ${(l.max || l.items.length) - gone})`),
    ...rest.map(([v, i]) => h('div', { className: 'item' }, thumb(v.poster), h('button', { className: 't tap', onclick: () => step(i) }, h('b', {}, v.title), h('small', {}, [named(v.by), mins(v.dur)].filter(Boolean).join(' · '))),
      h('button', { className: 'ib', 'aria-label': tx`${v.title} aus der Playlist nehmen`, onclick: () => { const k = l.items.indexOf(v); if (k > l.pos) l.items.splice(k, 1); if (l.mins && !l.q) { l.max = 0; l.drop = [v.key]; } if (l.fixed || l.q) { if (l.max) l.max = l.items.length; drawQueue(); } else fill(l), drawQueue(); } }, icon('x')))),
    l.run && l.mins && !l.max ? h('p', { className: 'note' }, tx`Weitere Videos werden gesucht …`) : l.run && left > 0 ? h('p', { className: 'note' }, left === 1 ? tx`Noch ein Video wird gesucht …` : tx`Noch ${left} werden gesucht …`) : null].filter(Boolean) : []));
  if (neu) { const e = [...$('queue').querySelectorAll('.item')].pop(); if (e) rise(e); }
}
const retune = () => { if (list && !list.fixed && !list.q) { list.items.length = Math.min(list.items.length, list.pos + 1); Object.assign(list, fresh(), { items: list.items, pos: list.pos }); if (cur) fill(list); drawQueue(); } }; // Quellen oder Filter geändert: Rest neu ziehen

/* ---------- Vollbild ---------- */
function goFull() { const e = $('stage'); if (document.fullscreenElement || !e.requestFullscreen) return; e.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); }
/* Wischen im Vollbild: hoch = nächstes, runter = voriges Video. Eingebettete Player behalten ihre Berührungen, dort gilt der Rand daneben. */
let drag = null;
const slide = (from, to, o) => move($('screen'), [{ transform: `translateY(${from})` }, { transform: `translateY(${to})` }], o);
const canGo = up => up || !!list && list.pos > 0;
$('stage').addEventListener('touchstart', e => {
  hideHint(); drag = null; const p = e.touches[0]; if (!document.fullscreenElement || e.touches.length > 1) return;
  if (p.clientY < 24 || p.clientY > innerHeight - 24) return; // dort holt Android seine Leisten hervor
  drag = { x: p.clientX, y: p.clientY, t: Date.now(), d: 0, on: false };
}, { passive: true });
$('stage').addEventListener('touchmove', e => {
  if (!drag) return; const p = e.touches[0], dx = p.clientX - drag.x, dy = p.clientY - drag.y; if (e.touches.length > 1) return dragEnd(false);
  if (!drag.on) { if (Math.hypot(dx, dy) < 12) return; if (Math.abs(dy) < Math.abs(dx) * 1.3) { drag = null; return; } drag.on = true; }
  if (e.cancelable) e.preventDefault(); drag.d = canGo(dy < 0) ? dy : dy / 5; $('screen').style.transform = `translateY(${drag.d}px)`; // folgt dem Finger, am Ende der Liste nur zäh
}, { passive: false });
function dragEnd(ok) {
  const g = drag; drag = null; if (!g || !g.on) return; const up = g.d < 0, H = innerHeight, fast = Math.abs(g.d) / Math.max(1, Date.now() - g.t) > .5;
  $('screen').style.transform = '';
  if (!ok || !canGo(up) || Math.abs(g.d) < (fast ? 40 : H * .22)) return void slide(g.d + 'px', '0', { duration: 220 });
  const go = () => { if (up) next(); else step(list.pos - 1); slide(up ? '100%' : '-100%', '0', { duration: 260 }); }, a = slide(g.d + 'px', up ? '-100%' : '100%', { duration: 170, easing: 'ease-in', fill: 'both' });
  if (!a) return go(); const l = list, t = ticket; a.onfinish = () => { a.cancel(); if (l === list && t === ticket) go(); };
}
$('stage').addEventListener('touchend', () => dragEnd(true)); $('stage').addEventListener('touchcancel', () => dragEnd(false));
/* Beim ersten Vollbild zeigt eine Hand, wie es geht (einmal für normale Videos, einmal für eingebettete Player) */
let hintT = 0;
const hideHint = () => { clearTimeout(hintT); if ($('hint')) $('hint').remove(); };
function showHint() {
  hideHint(); if (!document.fullscreenElement || !cur) return;
  const edge = !cur.play.src, k = edge ? 'rand' : 'mitte', done = DB.get('hint', []); if (done.includes(k)) return; DB.set('hint', [...done, k]);
  const way = h('div', { className: 'way' }); way.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11.5V4.200a1.700 1.700 0 0 1 3.400 0V10l5.300 1.100c1.300.3 2.100 1.400 1.900 2.700l-.8 4.700c-.3 1.800-1.700 3-3.500 3h-3.200c-1.200 0-2.200-.5-3-1.400L4.700 15c-.6-.7-.5-1.700.2-2.300.6-.5 1.500-.5 2.100 0z"/></svg>';
  $('stage').append(h('div', { id: 'hint', className: edge ? 'edge' : '' }, way, h('p', {}, edge ? tx`Wisch am Rand nach oben für das nächste Video, nach unten für das vorige.` : tx`Wisch nach oben für das nächste Video, nach unten für das vorige.`)));
  move($('hint'), [{ opacity: 0 }, { opacity: 1 }], { duration: 250 }); hintT = setTimeout(hideHint, 5200);
}
document.addEventListener('fullscreenchange', () => { const m = media(); if (m && !TV) m.controls = !!document.fullscreenElement; if (document.fullscreenElement) showHint(); else { hideHint(); dragEnd(false); } });
$('full').onclick = goFull; $('skip').onclick = () => next();
function playList(vs, i = 0) { show('zufall'); begin({ items: vs.map(bare), pos: i - 1, max: 0, fixed: true }); }
async function playFrom(s) {
  show('zufall'); const t = ++ticket; cur = null; $('queue').replaceChildren(); list = null; $('title').textContent = tr(s.name); $('meta').textContent = ''; $('chain').replaceChildren(); watching(); busy(tx`Schaue rein …`);
  try { const v = await drawFrom(s); if (t === ticket) { play(v); addOffer(s); } } catch (e) { if (t === ticket) { toast(e instanceof Hint ? e.message : tx`Hier kam kein passendes Video.`); next(); } }
}
$('go').onclick = () => { burst($('go'), '#ffcf33'); surprise(); }; $('box').onclick = goBox; $('again').onclick = surprise; $('next').onclick = () => next();
$('open').onclick = () => cur && window.open(cur.page, '_blank', 'noopener');
$('never').onclick = () => { const s = cur && S.sources.find(x => cur.from && sid(x) === cur.from.id); if (!s) return; s.on = false; save(); retune(); toast(tx`${tr(s.name)} ist aus. Unter „Quellen“ kannst du sie wieder anschalten.`); next(); };

/* ---------- Melden: sperrt sofort auf diesem Gerät. Für alle gesperrt wird über „gesperrt“ in quellen.json ---------- */
const HELP = LANG === 'de' ? 'https://www.internet-beschwerdestelle.de/beschwerde-einreichen/' : 'https://www.inhope.org/EN';
function sheet(title, text, ...btns) { // kleines Fenster, gleiche Bauart wie das Plus-Fenster
  closePlus(); const b = h('div', { id: 'plusbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onclick: e => { if (e.target === b) closePlus(); } }, h('div', {}, h('h1', {}, title), h('p', {}, text), ...btns));
  b.back = $('report'); document.body.append(b); (b.querySelector('input') || b.querySelector('button')).focus();
}
function blockVideo(v, all) {
  S.block = [...new Set([...S.block, v.key, ...(v.channel ? [sid(v.channel)] : [])])];
  for (const k of ['likes', 'later']) S[k] = S[k].filter(x => !banned(x));
  S.lists = S.lists.map(l => ({ ...l, items: l.items.filter(x => !banned(x)) }));
  if (all && v.from) { const s = S.sources.find(s => sid(s) === v.from.id); if (s) s.on = false; }
  save(); resetPools(); if (list) list.items = list.items.filter((x, i) => i <= list.pos || !banned(x));
}
$('report').onclick = () => {
  const v = cur; if (!v) return; const tv = document.documentElement.classList.contains('tv');
  const mail = why => writeMail(`Meldung / Report: ${why}`, `${v.page}\n\n${v.key}\n${v.channel ? sid(v.channel) : ''}\n${v.from ? v.from.id : ''}`);
  const pick = (why, label, bad) => h('button', { className: 'btn', onclick: () => {
    blockVideo(v, bad); closePlus(); next(); toast(tx`Gesperrt. Das kommt bei dir nicht wieder.`);
    if (tv) return;
    if (!bad) return mail(why);
    sheet(tx`Danke. Es ist bei dir gesperrt.`, tx`Bitte teile und speichere das Video nicht. Melde es am besten direkt bei der offiziellen Meldestelle und sag uns Bescheid, damit wir es für alle sperren.`,
      h('button', { className: 'btn main', onclick: () => window.open(HELP, '_blank', 'noopener') }, tx`Zur Meldestelle`), h('button', { className: 'btn', onclick: () => mail(why) }, tx`E-Mail an uns`), h('button', { className: 'btn', onclick: closePlus }, tx`Fertig`));
  } }, label);
  sheet(tx`Video melden`, tx`Was stimmt nicht? Das Video wird bei dir sofort gesperrt.`, pick('ILLEGAL', tx`Illegal oder gefährdet Kinder`, true), pick('Raubkopie / Copyright', tx`Raubkopie`), pick('Sonstiges / Other', tx`Etwas anderes`), h('button', { className: 'btn', onclick: closePlus }, tx`Nicht jetzt`));
};
/* ---------- Müll ---------- */
$('trash').onclick = () => {
  const v = cur; if (!v) return; burst($('trash'), '#b9a9d6'); markTrash(v);
  const had = ['likes', 'later'].filter(k => inList(k)), keep = bare(v), lists = S.lists; S.lists = lists.map(l => ({ ...l, items: l.items.filter(x => x.key !== v.key) })); for (const k of had) S[k] = S[k].filter(x => x.key !== v.key); save();
  if (list) list.items = list.items.filter((x, i) => i <= list.pos || !isTrash(x));
  toast(tx`Weg damit. Das Video kommt nicht wieder.`, tx`Rückgängig`, () => { markTrash(v, false); S.lists = lists; for (const k of had) S[k] = [keep, ...S[k]]; save(); marks(); toast(tx`Ist wieder erlaubt.`); });
  next();
};

/* ---------- Schlaf-Timer ---------- */
const nap = { at: 0, end: false, tick: 0 };
const FADE = 40; // Sekunden zum Ausblenden
function dim(x) { // x: 1 = normal, 0 = still und dunkel
  $('dim').style.opacity = (1 - x) * .92; fade = x; setSound();
}
function setNap(v) {
  clearInterval(nap.tick); if (nap.at) dim(1); nap.at = 0; nap.end = v === 'end'; $('more').classList.toggle('on', v !== '0');
  if (+v) { nap.at = Date.now() + v * 60000; nap.tick = setInterval(() => { const left = (nap.at - Date.now()) / 1000; if (left <= 0) fallAsleep(); else if (left < FADE) dim(left / FADE); }, 500); }
}
function fallAsleep() {
  holding = false;
  const v = cur, m = $('screen').querySelector('video'), at = m && !m.ended ? m.currentTime : 0, done = m ? m.ended : v && v.ended; if (m) m.pause();
  setNap('0'); $('sleep').value = '0'; $('dim').style.opacity = 0; ticket++;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  $('screen').replaceChildren(h('div', { className: 'msg' }, tx`Gute Nacht.`, h('button', { className: 'btn main', onclick: () => { if (!v || done) return next(); play(v); const n = $('screen').querySelector('video'); if (n && at) n.addEventListener('loadedmetadata', () => { n.currentTime = at; }, { once: true }); } }, tx`Weiterschauen`)));
}
$('sleep').onchange = e => { const o = e.target; setNap(o.value); toast(o.value === '0' ? tx`Schlaf-Timer ist aus.` : o.value === 'end' ? tx`Nach diesem Video ist Schluss.` : tx`Die Box blendet nach dieser Zeit sanft aus: ${o.selectedOptions[0].text}.`); };

/* ---------- Teilen-Karte ---------- */
let port = null; // Leitung zur Android-Hülle, kommt beim Start
addEventListener('message', e => { if (!port && NATIVE && e.data === 'bb-port' && !e.source && e.ports[0]) port = e.ports[0]; });
async function picture(url) {
  if (!url) return null; const c = new AbortController(), t = setTimeout(() => c.abort(), 3000);
  try { const r = await (NATIVE ? fetch('/proxy?u=' + enc(url), { headers: { 'X-BB': '1' }, signal: c.signal }) : fetch(url, { signal: c.signal, credentials: 'omit' })); return r.ok ? await createImageBitmap(new Blob([await r.arrayBuffer()])) : null; }
  catch { return null; } finally { clearTimeout(t); }
}
async function shareCard(v) {
  const W = 1080, H = 1080, c = h('canvas', { width: W, height: H }), g = c.getContext('2d'), col = tone(topicOf(v)), img = await picture(v.poster), F = 'system-ui, Roboto, sans-serif';
  g.fillStyle = '#1b1030'; g.fillRect(0, 0, W, H);
  const ball = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ffffff99'; g.beginPath(); g.arc(x - r * .35, y - r * .42, r * .13, 0, 7); g.fill(); };
  ball(50, 1050, 84, '#ff7a90'); ball(985, 1040, 60, '#6cb2ff');
  g.save(); g.beginPath(); g.roundRect(60, 60, 960, 540, 44); g.clip(); g.fillStyle = col; g.fillRect(60, 60, 960, 540);
  if (img) { const k = Math.max(960 / img.width, 540 / img.height), w = img.width * k, z = img.height * k; g.drawImage(img, 540 - w / 2, 330 - z / 2, w, z); }
  g.restore(); ball(1030, 606, 54, '#4fe0c8'); ball(540, 330, 78, '#ffcf33'); g.fillStyle = '#2a1a00'; g.beginPath(); g.moveTo(516, 290); g.lineTo(516, 370); g.lineTo(584, 330); g.fill();
  const rtl = /^[^\p{L}]*[\u0590-\u08ff]/u.test(v.title); g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left'; const X = rtl ? 960 : 70;
  g.fillStyle = '#f8f3ff'; g.font = `800 58px ${F}`; const lines = ['']; // Titel auf höchstens drei Zeilen
  for (const w of v.title.split(' ').flatMap(w => g.measureText(w).width > 800 ? [...w] : [w + ' '])) { if (g.measureText(lines.at(-1) + w).width > 850) lines.push(w); else lines[lines.length - 1] += w; }
  if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].trimEnd().slice(0, -1) + '…'; }
  lines.forEach((l, i) => g.fillText(l.trimEnd(), X, 700 + i * 70));
  g.fillStyle = '#b9a9d6'; g.font = `500 36px ${F}`; let by = [v.by, /^(ia|ccc|nasa)$/.test(v.kind) && v.year].filter(Boolean).join(' · '); while (g.measureText(by).width > 850) by = by.slice(0, -2).trimEnd() + '…'; g.fillText(by, X, 700 + lines.length * 70);
  g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = '#ffcf33'; g.font = `700 34px ${F}`; g.fillText(tx`Gefunden mit Bubble-Breaker`, 560, 1030);
  return c;
}
$('share').onclick = async () => {
  const v = cur; if (!v) return; pop($('share'));
  const c = await shareCard(v), text = `${v.title}\n${v.page}\n\n${tx`Gefunden mit Bubble-Breaker`}`;
  if (port) return port.postMessage(JSON.stringify({ image: c.toDataURL('image/jpeg', .88).split(',')[1], text }));
  const file = new File([await new Promise(r => c.toBlob(r, 'image/jpeg', .88))], 'bubble-breaker.jpg', { type: 'image/jpeg' }), data = { files: [file], text };
  try { if (navigator.canShare && navigator.canShare(data)) return await navigator.share(data); } catch (e) { if (e.name === 'AbortError') return; }
  const url = URL.createObjectURL(file); h('a', { href: url, download: file.name }).click(); setTimeout(() => URL.revokeObjectURL(url), 9000); toast(tx`Die Karte wurde als Bild gespeichert.`);
};


/* ---------- Eigene Playlists: S.lists = [{ id, name, items }] ---------- */
function bare({ play, ended, enjoyed, passed, lost, ...v }) { return v; } // nur das Video, ohne den Stand vom Abspielen
const nameForm = (value, done, label = tx`Name der Playlist`) => { const i = h('input', { type: 'text', value, maxLength: 60, placeholder: label, 'aria-label': label }); return h('form', { onsubmit: e => { e.preventDefault(); const n = i.value.trim(); if (n) done(n); } }, i, h('button', { className: 'btn main' }, tx`Speichern`)); };
function newList(name, items = []) { const l = { id: Date.now().toString(36) + rnd(1e6).toString(36), name, items }; S.lists = [l, ...S.lists]; save(); return l; }
const putIn = (l, v) => { l.items = [...l.items, bare(v)]; save(); toast(tx`Liegt jetzt in „${l.name}“.`); };
function drawPick() { // im Menü des Players: Listen zum Antippen
  const v = cur, make = h('button', { type: 'button', onclick: () => { if (!mayList()) return; const f = nameForm('', n => { putIn(newList(n), v); drawPick(); $('toplay').focus(); }); make.replaceWith(f); f.firstChild.focus(); } }, '+ ' + tx`Neue Playlist`);
  $('plpick').replaceChildren(...S.lists.map(l => { const on = l.items.some(x => x.key === v.key), b = h('button', { type: 'button', 'aria-pressed': String(on), onclick: () => { if (on) { l.items = l.items.filter(x => x.key !== v.key); save(); toast(tx`Aus „${l.name}“ genommen.`); } else putIn(l, v); const i = S.lists.indexOf(l); drawPick(); $('plpick').children[i].focus(); } }, (on ? '✓ ' : '') + l.name); return b; }), make);
}
$('toplay').onclick = () => { const p = $('plpick'); p.hidden = !p.hidden || !cur; $('toplay').setAttribute('aria-expanded', String(!p.hidden)); if (!p.hidden) drawPick(); };
let openList = '';
function drawLists() { // unter „Gemerkt“
  const redo = () => { save(); drawSaved(); }, edit = l => {
    const box = h('div', { className: 'sub2' }, h('button', { className: 'btn', onclick: () => { box.replaceChildren(nameForm(l.name, n => { l.name = n; redo(); })); box.querySelector('input').focus(); } }, tx`Umbenennen`),
      l.items.length && !document.documentElement.classList.contains('tv') ? h('button', { className: 'btn', onclick: () => sendText(listText(l)) }, tx`Teilen`) : null,
      h('button', { className: 'btn', onclick: () => { const old = S.lists; S.lists = old.filter(x => x !== l); redo(); toast(tx`„${l.name}“ ist gelöscht.`, tx`Rückgängig`, () => { S.lists = old; redo(); }); } }, tx`Löschen`));
    const swap = (i, j) => { const a = [...l.items]; [a[i], a[j]] = [a[j], a[i]]; l.items = a; redo(); const r = $('saved').querySelectorAll('.plist .item')[j], b = r && (r.querySelector(j < i ? '.up' : '.down')); if (b && !b.disabled) b.focus(); };
    return [box, l.items.length ? h('div', { className: 'plist' }, ...l.items.map((v, i) => h('div', { className: 'item' }, h('button', { className: 't tap', onclick: () => playList(l.items, i) }, h('b', {}, v.title), h('small', {}, v.by)),
      h('button', { className: 'ib up', disabled: !i, 'aria-label': tx`${v.title} nach oben`, onclick: () => swap(i, i - 1) }, icon('up')), h('button', { className: 'ib down', disabled: i === l.items.length - 1, 'aria-label': tx`${v.title} nach unten`, onclick: () => swap(i, i + 1) }, icon('down')),
      h('button', { className: 'ib', 'aria-label': tx`${v.title} entfernen`, onclick: () => { l.items = l.items.filter(x => x !== v); redo(); } }, icon('x'))))) : h('p', { className: 'sub' }, tx`Noch leer. Öffne beim Schauen „Mehr“ und tippe auf „In Playlist legen“.`)];
  };
  const make = h('button', { className: 'new', onclick: () => { if (!mayList()) return; const f = nameForm('', n => { openList = newList(n).id; redo(); }); make.parentNode.after(f); make.remove(); f.firstChild.focus(); } }, '+ ' + tx`Neue Playlist`);
  return [h('div', { className: 'line lists' }, h('h2', {}, tx`Playlists`), make), S.lists.length ? null : blank('list', tx`Noch keine Playlist. Lege eine an und füll sie beim Schauen unter „${tr('Mehr')}“ mit „${tr('In Playlist legen')}“.`), ...S.lists.flatMap(l => [h('div', { className: 'item' }, h('button', { className: 't tap', onclick: () => { if (l.items.length) playList(l.items); else { openList = l.id; drawSaved(); } } }, h('b', {}, l.name), h('small', {}, tx`Videos: ${l.items.length}`)),
    h('button', { className: 'ib', 'aria-label': tx`Mehr zu ${l.name}`, 'aria-expanded': String(openList === l.id), onclick: () => { openList = openList === l.id ? '' : l.id; const i = S.lists.indexOf(l); drawSaved(); const b = $('saved').querySelectorAll('[aria-expanded]')[i]; if (b) b.focus(); } }, icon('dots'))), ...(openList === l.id ? edit(l).filter(Boolean) : [])])].filter(Boolean);
}
/* Teilen als lesbare Nachricht: Titel und Link untereinander, hinter dem # steht, was die App zum Abspielen braucht */
function listText(l) {
  return `Bubble-Breaker-Playlist: ${l.name}\n\n${l.items.slice(0, 60).map((v, i) => `${i + 1}. ${v.title.replace(/\s+/g, ' ')}\n${String(v.page).split('#')[0]}#bb=${[v.kind, v.host || '', v.kind === 'direct' ? v.src : v.id].map(enc).join('~')}`).join('\n')}\n\n${tx`Kopiere diese Nachricht und füge sie in Bubble-Breaker unter „Quellen“ ein, dann hast du die Playlist auch.`}`;
}
function importList(t) {
  const head = String(t || '').match(/Bubble-Breaker-Playlist: *([^\n]{1,60})/); if (!head) return false;
  const items = [], had = new Set();
  for (const m of String(t).matchAll(/(?:^|\n)\d+\. ([^\n]*)\n(https:\/\/\S+?)#bb=(\w+)~([^~\s]*)~(\S+)/g)) {
    if (items.length >= 60) break; let host, id; try { host = decodeURIComponent(m[4]); id = decodeURIComponent(m[5]); } catch { continue; }
    const kind = m[3], page = https(m[2]), ok = { pt: HOST.test(host) && /^[0-9a-f-]{36}$/i.test(id), ia: /^[\w.-]{1,200}$/.test(id), nasa: id.length < 200, ccc: /^[\w-]{1,200}$/.test(id), yt: /^[\w-]{11}$/.test(id), direct: !!https(id) && /^https:/.test(id) }[kind], key = (kind === 'direct' ? 'f' : kind) + ':' + id;
    if (!ok || !page || had.has(key)) continue; had.add(key);
    items.push({ key, kind, id, title: plain(m[1]).slice(0, 200) || page, by: new URL(page).hostname.replace(/^www\./, ''), dur: 0, tags: [], page, channel: null, ...(kind === 'pt' ? { host } : {}), ...(kind === 'direct' ? { src: https(id) } : {}), poster: kind === 'ia' ? 'https://archive.org/services/img/' + id : kind === 'yt' ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : '' });
  }
  if (!items.length) { toast(tx`Darin ist kein Video, das die App abspielen kann.`); return true; }
  if (!mayList()) return true;
  const l = newList(head[1].trim(), items); openList = l.id; $('url').value = ''; addReady(); show('gemerkt'); toast(tx`„${l.name}“ ist da. Du findest die Playlist unter „Gemerkt“.`); return true;
}

/* ---------- Menü „Mehr“ und Sprache ---------- */
const menu = on => { $('menu').hidden = !on; $('plpick').hidden = true; $('toplay').setAttribute('aria-expanded', 'false'); $('more').setAttribute('aria-expanded', String(on)); };
$('more').onclick = () => { menu($('menu').hidden); if (!$('menu').hidden) rise($('menu')); };
for (const k of LANGS) $('ui').append(h('option', { value: k }, SPEECH[k][0]));
$('ui').value = S.set.ui; $('ui').onchange = e => { S.set.ui = e.target.value; save(); location.reload(); };

/* ---------- Gefällt mir -> Kette ---------- */
const inList = k => !!cur && S[k].some(l => l.key === cur.key);
function marks() { for (const [k, id, on, off] of [['likes', 'like', tx`Gemocht`, tx`Mag ich`], ['later', 'later', tx`Gespeichert`, tx`Später`]]) { const l = inList(k), b = $(id); b.disabled = !cur; b.setAttribute('aria-pressed', l); b.lastElementChild.textContent = l ? on : off; } $('trash').disabled = $('share').disabled = !cur; }
function toggle(k) { const was = inList(k), keep = bare(cur); S[k] = was ? S[k].filter(l => l.key !== cur.key) : [keep, ...S[k]]; save(); if (k === 'likes') enjoyed(cur, was ? -1 : 1); marks(); return !was; }
const pop = e => move(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 300 });
$('later').onclick = () => { pop($('later')); if (cur && toggle('later')) toast(tx`Liegt unter „Gemerkt“ für später.`); };
$('like').onclick = async () => {
  if (!cur) return; const v = cur;
  pop($('like')); if (!toggle('likes')) { $('chain').replaceChildren(); return; }
  if (v.channel) addOffer(v.channel);
  const box = h('div', {}, h('p', { className: 'note' }, tx`Suche ähnliche Kanäle …`)); $('chain').append(box);
  try {
    const w = keywords(v), l = w.length ? await discover(w, v.channel && sid(v.channel)) : []; if (cur !== v) return;
    box.replaceChildren(...(l.length ? [h('h2', {}, tx`Von hier aus weiter`), ...l.map(card)] : [h('p', { className: 'note' }, tx`Dazu habe ich keine ähnlichen Kanäle gefunden.`)])); cascade(box);
  } catch (e) { if (cur === v) box.replaceChildren(h('p', { className: 'note' }, why(e))); }
};
const has = s => S.sources.some(x => sid(x) === sid(s));
/* ---------- Plus: einmaliger Kauf über Google Play. Grenzen gelten erst, wenn Google Play den Artikel „plus“ anbietet, bis dahin ist alles frei. Vorhandenes bleibt immer. ---------- */
const FREE = { sources: 5, lists: 1 };
const plus = { own: DB.get('plus', false), price: DB.get('plusPrice', '') };
const locked = () => !plus.own && !!plus.price;
const buyPlus = () => port && port.postMessage('{"tip":"plus"}');
const ownCount = () => S.sources.filter(s => !s.preset && !s.found && s.kind !== 'youtube' && !LISTED.offer.some(o => sid(o) === sid(s))).length;
function closePlus() { const b = $('plusbox'); if (!b) return false; b.remove(); if (b.back && b.back.isConnected) b.back.focus(); return true; }
function askPlus(why) {
  closePlus(); const go = h('button', { className: 'btn main', onclick: () => { closePlus(); buyPlus(); } }, tx`Für ${plus.price} freischalten`), b = h('div', { id: 'plusbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Bubble-Breaker Plus', onclick: e => { if (e.target === b) closePlus(); } },
    h('div', {}, h('h1', {}, 'Bubble-Breaker Plus'), h('p', {}, why), h('p', { className: 'sub' }, tx`Mit Plus hast du beliebig viele eigene Quellen und Playlists und kannst Quellen in Gruppen ordnen. Du zahlst einmalig, es ist kein Abo.`), go, h('button', { className: 'btn', onclick: closePlus }, tx`Nicht jetzt`)));
  b.back = document.activeElement; document.body.append(b); go.focus(); return false;
}
function drawPlus() { $('plus').hidden = !plus.own && !plus.price; $('plusstate').hidden = !plus.own; $('plusbuy').hidden = plus.own; $('plusbuy').replaceChildren(h('button', { onclick: buyPlus }, tx`Für ${plus.price} freischalten`)); }
const mayList = () => !locked() || S.lists.length < FREE.lists || askPlus(tx`Ohne Plus geht eine eigene Playlist.`);

function addSource(s) {
  if (!has(s) && locked() && !s.found && s.kind !== 'youtube' && !LISTED.offer.some(o => sid(o) === sid(s)) && ownCount() >= FREE.sources) return askPlus(tx`Ohne Plus gehen fünf eigene Quellen. YouTube-Kanäle und Vorschläge zählen nicht mit.`);
  if (has(s)) { toast(tx`${tr(s.name)} ist schon dabei.`); return false; }
  const { n, sample, poster, ...k } = s; S.sources.unshift({ ...k, on: true }); save(); retune(); toast(tx`${tr(s.name)} ist jetzt eine Quelle.`); return true;
}
const addBtn = s => { const b = h('button', { className: 'ib add', 'aria-label': tx`${s.name} als Quelle merken`, onclick: () => { addSource(s); done(); } }, icon('plus')), done = () => { b.disabled = true; b.className = 'ib'; b.replaceChildren(icon('check')); }; if (has(s)) done(); return b; };
function addOffer(s) { if (!has(s)) $('chain').prepend(h('div', {}, h('h2', {}, tx`Mehr davon?`), h('div', { className: 'item' }, h('div', { className: 't' }, h('b', {}, tr(s.name)), h('small', {}, said(s.note))), addBtn(s)))); }
const thumb = u => u ? h('img', { src: u, alt: '', loading: 'lazy', onerror: e => e.target.replaceWith(h('div', { className: 'ph' })) }) : h('div', { className: 'ph' });
const card = s => h('div', { className: 'item' }, thumb(s.poster), h('button', { className: 't tap', onclick: () => playFrom(s) }, h('b', {}, s.name), h('small', {}, s.sample || s.note)), addBtn(s));

/* ---------- Quellen ---------- */
function more(b, s) { // eigene Quelle: teilen, vorschlagen, entfernen
  const item = b.closest('.item'); if (b.getAttribute('aria-expanded') === 'true') { while (item.nextElementSibling && item.nextElementSibling.className === 'sub2') item.nextElementSibling.remove(); b.setAttribute('aria-expanded', 'false'); return; }
  b.setAttribute('aria-expanded', 'true');
  if (s.preset) { item.after(groupBox(s)); return void item.after(h('div', { className: 'sub2' }, h('p', { className: 'sub', style: 'width:100%' }, tx`Diese Quelle gehört zur App und lässt sich nicht löschen. Mit dem Schalter machst du sie aus.`))); }
  item.after(groupBox(s)); item.after(h('div', { className: 'sub2' },
    ...(document.documentElement.classList.contains('tv') ? [] : [h('button', { className: 'btn', onclick: () => shareSource(s) }, tx`Teilen`), h('button', { className: 'btn', onclick: () => suggest(s) }, tx`Für alle vorschlagen`)]),
    h('button', { className: 'btn', onclick: () => { S.sources = S.sources.filter(x => x !== s); pickGroup(S.set.group); drawSources(); } }, tx`Entfernen`)));
}
const shareSource = s => sendText(`${tr(s.name)}\n${s.url}\n\n${tx`Kopiere diese Nachricht und füge sie in Bubble-Breaker unter „Quellen“ ein, dann hast du die Quelle auch.`}`);
async function sendText(text) {
  if (port) return port.postMessage(JSON.stringify({ text }));
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast(text.split('\n')[0]); } } catch {}
}
/* Gruppen: stehen als Namen an den Quellen, eine Gruppe ohne Quellen gibt es nicht */
const groups = () => [...new Set(S.sources.flatMap(s => arr(s.groups)))].sort((a, b) => a.localeCompare(b));
function groupBox(s) {
  const box = h('div', { className: 'sub2' }), draw = () => {
    const make = h('button', { className: 'btn', onclick: () => { if (locked()) return askPlus(tx`Gruppen gehören zu Plus.`); const f = nameForm('', n => { put(n, true); }, tx`Name der Gruppe`); make.replaceWith(f); f.firstChild.focus(); } }, '+ ' + tx`Neue Gruppe`);
    box.replaceChildren(h('p', { className: 'sub', style: 'width:100%' }, tx`Gruppen`), ...groups().map(g => h('button', { className: 'btn', 'aria-pressed': String(arr(s.groups).includes(g)), onclick: () => put(g, !arr(s.groups).includes(g)) }, g)), make);
  }, put = (g, on) => { if (on && locked()) return askPlus(tx`Gruppen gehören zu Plus.`); s.groups = arr(s.groups).filter(x => x !== g).concat(on ? [g] : []); if (on && !s.on) { s.on = true; } pickGroup(S.set.group); draw(); const b = [...box.querySelectorAll('button')].find(b => b.textContent === g) || box.lastChild; b.focus(); };
  draw(); return box;
}
function drawGroups() {
  const l = groups(); $('groups').hidden = !l.length;
  $('groups').replaceChildren(...(l.length ? ['', ...l] : []).map(g => h('button', { 'aria-pressed': String(S.set.group === g), onclick: () => { pickGroup(g); [...$('groups').children].find(b => b.getAttribute('aria-pressed') === 'true').focus(); } }, g || tx`Alle`)));
}
function pickGroup(g) { S.set.group = groups().includes(g) ? g : ''; save(); resetPools(); retune(); goText(); drawGroups(); }
function drawSources() {
  drawGroups(); drawLands();
  const row = s => h('div', { className: 'item' },
    h('button', { className: 't tap', onclick: () => playFrom(s) }, h('b', {}, tr(s.name)), h('small', {}, bannedSrc(s) ? tx`Nicht freigegeben, wird nicht gespielt` : luck(s) < 1 ? tx`Oft Müll, kommt seltener` : luck(s) >= 1.3 ? tx`Schaust du gern, kommt öfter` : said(s.note))),
    h('button', { className: 'ib', 'aria-label': tx`Mehr zu ${tr(s.name)}`, 'aria-expanded': 'false', onclick: e => more(e.currentTarget, s) }, icon('dots')),
    h('button', { className: 'sw', role: 'switch', 'aria-checked': String(s.on), 'aria-label': tr(s.name), onclick: e => { s.on = !s.on; if (s.on) delete S.junk[sid(s)]; e.currentTarget.setAttribute('aria-checked', String(s.on)); save(); retune(); } }));
  // Hinzugefügte Vorschläge gehören in die normale Liste; „Von dir“ ist nur, was per Link oder über „Entdecken“ dazukam. Eingeschaltete zuerst.
  const known = s => s.preset || s.found || LISTED.offer.some(o => sid(o) === sid(s)), own = S.sources.filter(s => !known(s)), pre = S.sources.filter(s => known(s) && s.kind !== 'land').sort((a, b) => !!b.on - !!a.on || !!b.preset - !!a.preset);
  const idea = s => h('div', { className: 'item' }, h('button', { className: 't tap', onclick: () => playFrom(s) }, h('b', {}, tr(s.name)), h('small', {}, said(s.note))), h('button', { className: 'ib add', 'aria-label': tx`${tr(s.name)} als Quelle merken`, onclick: () => { addSource(s); drawSources(); } }, icon('plus'))), ideas = offers(), found = finds();
  $('mine').replaceChildren(...(found.length ? [h('h2', {}, tx`Automatisch gefunden`), ...found.map(idea)] : []), ...(own.length ? [h('h2', {}, tx`Von dir`), h('p', { className: 'sub' }, tx`Nur bei dir gespeichert, niemand sonst sieht sie.`), ...own.map(row)] : []), h('h2', {}, tx`Alle`), h('p', { className: 'sub' }, tx`Mit dem Schalter machst du eine Quelle an oder aus. Über die drei Punkte kannst du sie ordnen und eigene entfernen.`), ...pre.map(row), ...(ideas.length ? [h('h2', {}, tx`Vorschläge`), ...ideas.map(idea)] : []));
}
const addReady = () => { $('add').querySelector('.main').disabled = !$('url').value.trim(); }; // Plus erst, wenn etwas im Feld steht
$('url').addEventListener('input', addReady); addReady();
async function addLink(text) {
  const n = $('addnote'); n.className = 'note'; n.textContent = tx`Schaue mir den Link an …`;
  try { const s = await fromLink(text); addSource(s); $('url').value = ''; addReady(); n.textContent = ''; drawSources(); }
  catch (e) { n.className = 'note bad'; n.textContent = e.status === 404 || e.status === 410 ? tx`Unter diesem Link gibt es nichts. Prüfe, ob er vollständig ist.` : why(e); }
}
$('url').addEventListener('paste', e => { // ganze Nachricht eingefügt: Playlist übernehmen oder nur den Link herausnehmen
  const t = (e.clipboardData || { getData: () => '' }).getData('text'); if (importList(t)) return e.preventDefault();
  const m = /\n/.test(t.trim()) && t.match(/https?:\/\/\S+/); if (m) { e.preventDefault(); $('url').value = m[0]; $('url').dispatchEvent(new Event('input', { bubbles: true })); }
});
$('auto2').onclick = async () => { // Quellen automatisch suchen
  const b = $('auto2'), n = $('autonote'); b.disabled = true; n.className = 'note'; n.textContent = tx`Suche etwas Neues …`;
  try { const quick = readyNow(), r = quick.length ? quick : await scout(true), bad = r === null, add = (r || []).filter(s => s.trust && !has(s));
    if (add.length) { S.sources.push(...add.map(s => ({ ...s, on: true }))); tookNow(add); save(); retune(); }
    n.className = bad ? 'note bad' : 'note';
    n.textContent = bad ? (navigator.onLine ? tx`Die Suche ist gerade nicht erreichbar.` : tx`Kein Internet.`) : add.length ? add.map(s => tx`${s.name} ist jetzt eine Quelle.`).join(' ') : r.length ? tx`Etwas Neues gefunden. Es steht unter „Automatisch gefunden“.` : tx`Diesmal nichts Neues gefunden. Tippe nochmal, dann kommen andere Themen dran.`;
    if (!bad && r.length) drawSources();
  } finally { b.disabled = false; b.focus({ preventScroll: true }); }
};
$('add').onsubmit = e => { e.preventDefault(); if ($('url').value.trim()) addLink($('url').value); };
const goText = () => { if (S.set.group && !groups().includes(S.set.group)) S.set.group = ''; const o = $('count').selectedOptions[0].text; $('gosub').textContent = S.set.count === '0' ? tx`Eine endlose Playlist aus deinen Quellen.` : timed() ? tx`Eine Zufalls-Playlist aus deinen Quellen, etwa ${o}.` : tx`Eine Playlist mit ${S.set.count} zufälligen Videos aus deinen Quellen.`; if (S.set.group) $('gosub').textContent += ' ' + tx`Nur Quellen aus der Gruppe „${S.set.group}“.`; };
for (const [v, n] of [['all', tx`Alle`], ['deen', 'Deutsch + English'], ...Object.entries(SPEECH).map(([k, x]) => [k, x[0]])]) $('lang').append(h('option', { value: v }, n));
for (const k of ['len', 'lang', 'count', 'mode', 'auto', 'steer', 'scout', 'subs', 'even']) {
  const b = $(k), flip = b.className === 'sw', [on, off] = k === 'mode' ? ['full', 'win'] : ['yes', 'no'], show = () => { if (flip) b.setAttribute('aria-checked', String(S.set[k] === on)); else b.value = S.set[k]; }; show();
  b[flip ? 'onclick' : 'onchange'] = () => { S.set[k] = flip ? S.set[k] === on ? off : on : b.value; show(); save(); goText(); if (k === 'len' || k === 'lang') resetPools(); if (k === 'steer') resetPools(); if (k === 'subs') { const m = $('screen').querySelector('video'); if (m && cur) subtitles(cur, m); } else if (!/^(mode|auto|even|scout)$/.test(k)) retune(); }; }

const eraText = () => { const t = tr(ERAS[S.set.era][0]); $('eraout').textContent = t; $('era').setAttribute('aria-valuetext', t); $('scale').querySelectorAll('span').forEach((x, i) => x.classList.toggle('now', i === S.set.era)); $('era').style.setProperty('--p', S.set.era / (ERAS.length - 1) * 100 + '%'); $('time').classList.toggle('set', S.set.era > 0); };
$('era').max = ERAS.length - 1; $('era').value = S.set.era;
ERAS.forEach((x, i) => { const at = `inset-inline-start:${i / (ERAS.length - 1) * 100}%`; const low = i % 2 ? 'low' : ''; $('scale').append(h('i', { style: at, className: low }), h('span', { style: at, className: low }, !i ? tr(x[0]) : i === 1 ? '\u2066< 1950\u2069' : String(x[1]))); }); // Zeitskala: jede Stufe mit Jahr, abwechselnd in zwei Zeilen, damit alles lesbar bleibt
eraText();
$('era').oninput = e => { S.set.era = +e.target.value; eraText(); pop($('eraout')); };
$('era').onchange = () => { save(); resetPools(); };
goText();

/* ---------- Entdecken ---------- */
function drawBubble() {
  const w = week(), n = [...w.values()].reduce((a, b) => a + b, 0), hit = TOPICS.filter(t => w.get(t[0])).length;
  const top = [...w].filter(x => x[0] !== 'Sonstiges').sort((a, b) => b[1] - a[1])[0];
  $('bubsum').textContent = !n ? tx`Noch leer. Schau ein paar Videos, dann füllt sich das hier.` : (n === 1 ? tx`Ein Video, ${hit} von ${TOPICS.length} Themen.` : tx`${n} Videos, ${hit} von ${TOPICS.length} Themen.`) + (n >= 6 && top && top[1] / n >= .4 ? ' ' + tx`Ziemlich viel ${tr(top[0])}.` + (S.set.steer === 'yes' ? ' ' + tx`„Überrasch mich“ steuert jetzt gegen.` : '') : '');
  $('bubs').replaceChildren(...TOPICS.map(t => { const c = w.get(t[0]) || 0; return h('button', { className: c ? 'full' : '', style: fit(tr(t[0])), 'aria-label': tx`${tr(t[0])}, ${c} gesehen, Playlist starten`, onclick: e => { burst(e.currentTarget, tone(t[0])); playTopic(t); } }, h('span', {}, tr(t[0])), ...(c ? [h('small', {}, tx`${c} gesehen`)] : [])); }));
  cascade($('bubs'));
}
const playTopic = t => { wish = t; show('zufall'); topicList(t); };
let topicT = 0, wish = null; // wish: oben angetipptes Thema, dazu passen beim nächsten Besuch die Kanäle
const fit = name => { const n = Math.max(...name.split(/[\s-]/).map(x => x.length)); return n > 14 ? 'font-size:9.5px;letter-spacing:-.02em' : n > 13 ? 'font-size:10.5px' : n > 10 ? 'font-size:12.5px' : ''; }; // lange Wörter kleiner statt mitten im Wort umbrechen
/* Die Themen stehen nur einmal da, oben als Knöpfe. Hier kommen Kanäle zum zuletzt angetippten oder zu einem gezogenen Thema. */
async function findChannels(topic, drawn) {
  const t = ++topicT, still = () => t === topicT, say = (text, again) => $('found').replaceChildren(h('p', { className: 'note' }, text), ...(again ? [h('button', { className: 'btn', onclick: () => findChannels(topic, drawn) }, tx`Nochmal versuchen`)] : []));
  $('picked').textContent = drawn ? tx`Zufällig gezogen: ${tr(topic[0])}` : tr(topic[0]);
  $('playtopic').textContent = tx`Videos zu „${tr(topic[0])}“ abspielen`; $('playtopic').hidden = false; $('playtopic').onclick = () => playTopic(topic);
  $('found').setAttribute('aria-busy', 'true'); $('found').replaceChildren(h('div', { className: 'seek', role: 'status' }, dots(), tx`Suche Kanäle …`));
  try { const l = await discover(topicWords(topic)); if (!still()) return; if (l.length) { $('found').replaceChildren(...l.map(card)); cascade($('found')); } else say(tx`Hier ist gerade nichts dabei. Probier ein anderes Thema.`); }
  catch (e) { if (still()) say(why(e), true); }
  finally { if (still()) $('found').removeAttribute('aria-busy'); }
}
function drawTopics() {
  if (!$('topics').childElementCount) {
    const r = h('button', { id: 'dice', onclick: () => findChannels(pickOne(TOPICS), true) }, tx`Zufälliges Thema`);
    r.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>');
    $('topics').append(r); if (!wish) findChannels(pickOne(TOPICS), true);
  }
  if (wish) { findChannels(wish); wish = null; }
}
const blank = (i, text) => h('div', { className: 'empty' }, icon(i), h('p', {}, text)); // leere Liste: Symbol und ein Satz, wie sie sich füllt
function drawSaved() {
  const part = (k, sign, name, empty) => [h('h2', {}, name), ...(S[k].length ? [h('button', { className: 'btn main', onclick: () => playList(S[k]) }, tx`Alle abspielen`),
    ...S[k].map((v, i) => h('div', { className: 'item' }, thumb(v.poster), h('button', { className: 't tap', onclick: () => playList(S[k], i) }, h('b', {}, v.title), h('small', {}, v.by)),
      h('button', { className: 'ib', 'aria-label': tx`${v.title} entfernen`, onclick: () => { S[k] = S[k].filter(x => x !== v); save(); drawSaved(); marks(); } }, icon('x'))))] : [blank(sign, empty)])];
  $('saved').replaceChildren(...drawLists(), ...part('later', 'mark', tx`Später ansehen`, tx`Noch leer. Tippe beim Schauen auf „${tr('Später')}“, dann landet das Video hier.`), ...part('likes', 'heart', tx`Gefällt mir`, tx`Noch leer. Tippe beim Schauen auf „${tr('Mag ich')}“, dann landet das Video hier.`), ...(S.later.length && S.likes.length ? [] : [h('button', { className: 'btn see', onclick: () => { show('entdecken'); $('bubs').firstChild.focus({ preventScroll: true }); } }, tx`Entdecken`)]));
}
const SUPPORT = 'tibetania5@gmail.com'; let version = '';
function writeMail(what, text) { location.href = `mailto:${SUPPORT}?subject=${enc(`Bubble-Breaker ${version} ${what}`.replace(/ +/g, ' ').trim())}&body=${enc(text)}`; }
$('mail').onclick = () => writeMail('', '\n\n---\n' + navigator.userAgent + '\n' + LANG);
$('privacy').onclick = () => window.open('https://github.com/QuoterBackflip/Bin-bble-breacker-2/blob/main/DATENSCHUTZ.md' + (LANG === 'de' ? '' : '#privacy-policy-for-bubble-breaker'), '_blank', 'noopener');
/* von der Android-Hülle aufgerufen */
window.BB = {
  version(v) { version = v; $('ver').textContent = v; },
  /* Der Balken auf der Startseite bleibt stehen, bis aktualisiert ist; die kurze Meldung kommt einmal je Start, wenn man gerade woanders ist */
  update(on) {
    const go = () => port && port.postMessage('{"update":true}'), first = on && !$('news').firstChild;
    $('news').hidden = !on; if (!first) return;
    $('news').replaceChildren(h('span', {}, tx`Eine neue Version ist da.`), h('b', {}, tx`Aktualisieren`)); $('news').onclick = go;
    if (!$('news').getClientRects().length) toast(tx`Eine neue Version ist da.`, tx`Aktualisieren`, go, 20000);
  },
  share(t) { show('quellen'); if (!importList(t)) addLink(t); },
  tips(l) { $('tip').hidden = !l.length; $('tips').replaceChildren(...l.map(x => h('button', { 'aria-label': tx`Mit ${x.price} unterstützen`, onclick: () => port && port.postMessage(JSON.stringify({ tip: x.id })) }, x.price))); },
  plusOffer(p) { plus.price = p; DB.set('plusPrice', p); drawPlus(); },
  plus(on, fresh) { plus.own = on; DB.set('plus', on); drawPlus(); if (fresh) toast(tx`Danke! Plus ist freigeschaltet.`); },
  tip(r) { toast(r === 'thanks' ? tx`Danke! Das hilft der App sehr.` : r === 'wait' ? tx`Deine Zahlung ist noch offen. Google Play schließt sie ab, sobald sie bestätigt ist.` : tx`Der Kauf hat nicht geklappt.`); },
  back() { if (closePlus()) return true; if (document.fullscreenElement) { document.exitFullscreen(); return true; } if ($('v-zufall').hidden) { show('zufall'); return true; } if (!$('watch').hidden) { goBox(); return true; } return false; },
  pause() { holding = false; const m = $('screen').querySelector('video'); if (m) m.pause(); else ytCmd('pauseVideo'); }
};
/* Kein Netz: Streifen am oberen Rand, solange die Verbindung fehlt */
const netBar = () => { $('offline').hidden = navigator.onLine; };
addEventListener('online', netBar); addEventListener('offline', netBar); netBar();
drawPlus();
drawBox(); drawAsk(); drawLands();
setTimeout(() => refreshList().then(() => { if (tab === 'quellen') drawSources(); }).catch(() => {}), 2500);
setTimeout(() => scout().then(neu => { if (neu && neu.length && tab === 'quellen') drawSources(); }).catch(() => {}), 15000); // erst, wenn das erste Video läuft
