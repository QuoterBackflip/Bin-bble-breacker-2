'use strict';
/* Fernseher: Bedienung mit der Fernbedienung. Die Android-Hülle hängt dort „?tv“ an die Adresse, auf dem Handy passiert hier nichts.
   Beim Schauen: hoch = nächstes Video, runter = Menü, links/rechts = spulen, OK = Pause, Zurück = raus. Überall sonst wandert die Markierung. */
const TV = new URLSearchParams(location.search).has('tv');
if (TV) {
  document.documentElement.classList.add('tv');
  document.head.append(h('style', {}, `
.tv,.tv body{font-size:17px}.tv body{flex-direction:row-reverse;max-width:none}
.tv main{padding-block:27px;padding-inline:20px 48px;min-width:0}.tv section{padding:6px 10px 28px}
.tv nav{width:196px;flex:none;grid-template-columns:1fr;align-content:center;gap:6px;padding-block:27px;padding-inline:40px 10px}.tv nav::before{display:none}
.tv nav button{display:flex;align-items:center;gap:12px;font-size:16px;min-height:48px;padding:0 12px;border-radius:14px}
.tv nav button[aria-current=page] svg{color:var(--pop)}
.tv :focus{outline:4px solid var(--ink);outline-offset:3px}.tv nav button:focus{background:var(--pop);color:var(--popink);outline:0}.tv nav button:focus svg{color:inherit!important}
.tv .btn:focus,.tv .chips button:focus,.tv .tools button:focus{background:var(--pop);color:var(--popink)}.tv .tools button{border-radius:14px}
.tv #bubs button:focus,.tv #topics button:focus{background:var(--pop);color:var(--popink)}.tv .chips [aria-pressed=true]:not(:focus),.tv #topics [aria-pressed=true]:not(:focus),.tv #bubs .full:not(:focus){background:var(--card);box-shadow:inset 0 0 0 2px var(--pop);color:var(--pop)}
.tv .item .t:focus{border-radius:8px}
.tv #v-zufall{min-height:0;height:100%}.tv #start{grid-template-columns:1fr 1fr;align-items:center;align-content:center;gap:14px 24px}
.tv #go{grid-column:1;grid-row:1}.tv #themes{grid-column:2;grid-row:1}.tv #gosub{grid-column:1;grid-row:2}.tv #time{grid-column:2;grid-row:2}
.tv #watch:not([hidden]){position:fixed;inset:0;background:#000;z-index:8}.tv #stage{position:absolute;inset:0;margin:0;aspect-ratio:auto;box-shadow:none}.tv .top,.tv #controls,.tv #skip,.tv #open,.tv #share{display:none!important}
.tv .tools{grid-template-columns:repeat(4,130px)}.tv .tools button{font-size:14px}
#panel,#hud{position:absolute;inset:auto 0 0;z-index:2;padding:60px 48px 27px;background:linear-gradient(#1b103000,#1b1030e6 60px,#1b1030 60%)}#panel{max-height:72%;overflow-y:auto;scrollbar-width:none}.tv #panel .big{width:auto;min-width:260px;margin-top:12px}.tv .mrow,.tv #menu button,.tv #queue,.tv #chain{max-width:640px}
#hud{transition:opacity .3s}#hud.off{opacity:0}#hud b{display:block;font-size:22px;line-height:1.25;overflow-wrap:anywhere;unicode-bidi:plaintext}#hud small{color:var(--mute);font-size:15px;display:block}#hud .bar{height:5px;border-radius:3px;background:var(--line);margin:10px 0 8px;direction:ltr}#hud .bar i{display:block;height:100%;border-radius:3px;background:var(--pop);width:0}
#hud .row{display:flex;justify-content:space-between;gap:20px}#hud .row small:last-child{white-space:nowrap}
#pick{position:fixed;inset:0;z-index:30;background:#0009;display:grid;place-items:center}#pick div{width:420px;max-height:480px;overflow-y:auto;scrollbar-width:none;background:var(--card);border-radius:18px;padding:18px}#pick button{display:block;width:100%;text-align:start;padding:0 14px;min-height:46px;border-radius:12px}#pick button[aria-pressed=true]{color:var(--pop);font-weight:700}.tv #pick button:focus{background:var(--pop);color:var(--popink);outline:0}
.tv #news{grid-column:1/-1;grid-row:3}
.tv #offline{position:fixed;inset:0 0 auto;z-index:9}
.tv #plusbox>div{max-width:560px;max-height:486px;overflow-y:auto;scrollbar-width:none}.tv #plusbox #landpick{padding:7px;margin:0 -7px;max-height:250px;scrollbar-width:none}.tv #plusbox .btn:focus,.tv #plusbox #landpick button:focus{background:var(--pop);color:var(--popink)}.tv #plusbox #landpick [aria-pressed=true]:not(:focus){background:var(--card);box-shadow:inset 0 0 0 2px var(--pop);color:var(--pop)}
.tv #toast{left:auto;right:auto;inset-inline:236px 48px;bottom:auto;top:27px}.tv video::cue{font-size:100%}`));
  // Was es am Fernseher nicht gibt: Browser, Teilen, Vollbild-Schalter
  $('mode').closest('.opt').hidden = true; document.querySelectorAll('a.link').forEach(a => a.closest('p').remove());
  goFull = () => {};
  $('mail').onclick = () => toast(SUPPORT, '', null, 9000);
  $('privacy').onclick = () => toast('github.com/QuoterBackflip/Bin-bble-breacker-2/blob/main/DATENSCHUTZ.md', '', null, 15000);

  const panel = h('div', { id: 'panel', hidden: true }), bar = h('i'), clock = h('small'), name = h('b'), hud = h('div', { id: 'hud', className: 'off' }, name, h('div', { className: 'bar' }, bar), h('div', { className: 'row' }, h('small', {}, tx`Hoch: nächstes Video · Runter: Menü · Links und rechts: spulen · OK: Pause`), clock));
  panel.append(...['about', 'title', 'meta', 'next'].map($), document.querySelector('.tools'), ...['menu', 'chain', 'queue'].map($)); $('watch').append(hud, panel);

  /* ---------- Player ---------- */
  const yt = { at: 0, len: 0, state: 1 }; // Stand des YouTube-Players, er meldet ihn laufend
  addEventListener('message', e => { if (e.origin !== 'https://www.youtube.com') return; try { const i = JSON.parse(e.data).info || {}; if (i.currentTime != null) yt.at = i.currentTime; if (i.duration) yt.len = i.duration; if (i.playerState != null) yt.state = i.playerState; } catch {} });
  const video = () => $('screen').querySelector('video');
  const ytDo = (func, ...args) => { const i = $('screen').querySelector('iframe'); if (i) i.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), 'https://www.youtube.com'); };
  const mmss = s => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60); return (m > 59 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const paused = () => { const m = video(); return m ? m.paused : yt.state === 2; };
  let hudT = 0;
  const tick = () => { const m = video(), at = m ? m.currentTime : yt.at, len = m ? isFinite(m.duration) ? m.duration : 0 : yt.len; bar.style.width = len ? Math.min(100, at / len * 100) + '%' : '0'; clock.textContent = (paused() ? '❚❚  ' : '') + mmss(at) + (len ? ' / ' + mmss(len) : ''); };
  setInterval(() => { if (!hud.classList.contains('off')) { tick(); if (Date.now() > hudT && !paused()) hud.classList.add('off'); } }, 400);
  const peek = (ms = 4500) => { if (!cur || !panel.hidden) return; name.textContent = cur.title; hudT = Date.now() + ms; hud.classList.remove('off'); tick(); };
  const toggleplay = want => { const on = want ?? paused(), m = video(); if (m) on ? m.play().catch(() => {}) : m.pause(); else { ytDo(on ? 'playVideo' : 'pauseVideo'); yt.state = on ? 1 : 2; } peek(); };
  const seek = d => { const m = video(); if (m) { if (m.readyState) m.currentTime = Math.max(0, Math.min((m.duration || 1e9) - 1, m.currentTime + d)); } else { yt.at = Math.max(0, yt.at + d); ytDo('seekTo', yt.at, true); } peek(); };
  const open = () => { hud.classList.add('off'); panel.hidden = false; panel.scrollTop = 0; focus($('next')); rise(panel); };
  const close = () => { panel.hidden = true; menu(false); if (document.activeElement) document.activeElement.blur(); };
  const back1 = () => list && list.pos > 0 && step(list.pos - 1);

  const play0 = play; play = v => { close(); yt.at = yt.len = 0; yt.state = 1; play0(v); const m = video(); if (m) { m.controls = false; m.tabIndex = -1; } else $('screen').querySelector('iframe').tabIndex = -1; peek(7000); };
  const step0 = step; step = pos => { close(); hud.classList.add('off'); return step0(pos); };
  // Fremde Player lassen sich mit der Fernbedienung nicht steuern, solche Videos kommen am Fernseher nicht vor.
  const resolve0 = resolve; resolve = async v => { const p = await resolve0(v); if (!p.src && v.kind !== 'yt') throw new Error('nicht steuerbar'); return p; };
  const box0 = goBox; goBox = () => { close(); hud.classList.add('off'); box0(); focus($('go')); }; $('box').onclick = goBox;
  addEventListener('blur', () => setTimeout(() => { if (document.activeElement && document.activeElement.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); } })); // Tasten nie an den eingebetteten Player verlieren

  /* ---------- Auswahllisten ---------- */
  let picked = null;
  function pick(sel) {
    const l = [...sel.options].map(o => h('button', { 'aria-pressed': String(o.selected), onclick: () => { unpick(); sel.value = o.value; sel.dispatchEvent(new Event('change')); } }, o.text));
    picked = sel; document.body.append(h('div', { id: 'pick', role: 'dialog' }, h('div', {}, ...l))); focus(l[sel.selectedIndex] || l[0]);
  }
  function unpick() { const p = $('pick'); if (!p) return false; p.remove(); focus(picked); return true; }

  /* ---------- Markierung ---------- */
  let last = null, typed = false;
  const FOCUS = 'button,select,input';
  function focus(e) { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center', inline: 'nearest' }); last = e.getBoundingClientRect(); typed = false; }
  const usable = e => !e.disabled && e.getClientRects().length > 0 && e.id !== 'skip';
  const watchOn = () => !$('watch').hidden && !$('v-zufall').hidden;
  function scope() { // worin darf die Markierung wandern? null = das Video läuft, Tasten steuern den Player
    const f = (...r) => r.flatMap(x => [...x.querySelectorAll(FOCUS)]).filter(usable);
    if ($('pick')) return f($('pick'));
    if ($('plusbox')) return f($('plusbox'));
    const t = $('toast').hidden ? [] : [$('toast')];
    if (watchOn()) { if (!panel.hidden) return f(panel, ...t); const m = f($('screen')); return m.length ? m : null; }
    return f($('v-' + tab), $('nav'), ...t);
  }
  const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  function wander([dx, dy], all) {
    const act = all.includes(document.activeElement) ? document.activeElement : null;
    if (!act) return focus(last && all.length ? all.map(e => { const r = e.getBoundingClientRect(); return [Math.hypot(r.left - last.left, r.top - last.top), e]; }).sort((a, b) => a[0] - b[0])[0][1] : watchOn() ? all[0] : tab === 'zufall' ? $('go') : all[0]);
    if (dx && $('nav').contains(act) && dx === (document.dir === 'rtl' ? -1 : 1)) { const c = all.filter(e => !$('nav').contains(e) && !e.classList.contains('i')); return focus(tab === 'zufall' ? $('go') : c.find(e => e.type !== 'text' && !e.closest('#add')) || c[0]); } // vom Menü in den Inhalt
    const a = act.getBoundingClientRect(); let best = null, low = Infinity;
    for (const e of all) {
      if (e === act) continue; const r = e.getBoundingClientRect();
      const ahead = dx ? (dx > 0 ? r.left - a.right : a.left - r.right) : dy > 0 ? r.top - a.bottom : a.top - r.bottom;
      const mid = dx ? dx * (r.left + r.right - a.left - a.right) / 2 : dy * (r.top + r.bottom - a.top - a.bottom) / 2; if (mid <= 4 || ahead < -Math.min(dx ? r.width : r.height, dx ? a.width : a.height) * .6) continue;
      const side = dx ? Math.max(0, r.top - a.bottom, a.top - r.bottom) : Math.max(0, r.left - a.right, a.left - r.right), off = dx ? Math.abs(r.top + r.bottom - a.top - a.bottom) / 2 : Math.abs(r.left + r.right - a.left - a.right) / 2;
      const inNav = $('nav').contains(e); if (!dx && inNav !== $('nav').contains(act) || dx && side > 0 && !inNav && !$('nav').contains(act)) continue; // hoch/runter bleibt in der Spalte, seitlich nur in derselben Zeile
      const s = Math.max(0, ahead) + side * 3 + off * .3; if (s < low) { low = s; best = e; }
    }
    if (best && $('nav').contains(best) && !$('nav').contains(act)) best = $('nav').querySelector('[aria-current]') || best;
    if (best) return focus(best);
    if (dy < 0) (watchOn() ? panel : $('main')).scrollTop = 0; // ganz oben auch die Überschrift zeigen
    if (dy > 0) (watchOn() ? panel : $('main')).scrollTop += 200;
  }
  document.addEventListener('input', () => { typed = true; });
  addEventListener('keydown', e => {
    const k = e.key, d = DIR[k], all = scope(), act = document.activeElement;
    if (k === 'Escape') { e.preventDefault(); BB.back(); return; }
    if (!all) { // Player
      if (!d && k !== 'Enter' && k !== ' ') return; e.preventDefault(); e.stopPropagation(); if (!cur) return k === 'ArrowDown' ? undefined : k === 'ArrowUp' ? void next() : undefined;
      if (k === 'ArrowUp') { if (!e.repeat) next(); } else if (k === 'ArrowDown') open(); else if (d) seek(d[0] * (e.repeat ? 20 : 10)); else if (!e.repeat) toggleplay(); return;
    }
    if (d) {
      if (act.type === 'range' && d[0]) return; // Zeitregler
      if (act.type === 'text' && d[0] && act.value) return; // im Text bewegen
      e.preventDefault(); e.stopPropagation(); return wander(d, all);
    }
    if (k !== 'Enter') return;
    if (!all.includes(act)) { e.preventDefault(); return wander([0, 0], all); }
    if (act.tagName === 'SELECT') { e.preventDefault(); if (!e.repeat) pick(act); }
    else if (act.type === 'text' && !typed) { e.preventDefault(); if (port) port.postMessage('{"keyboard":true}'); }
  }, true);
  new MutationObserver(() => { if (watchOn() && panel.hidden && !$('pick')) { const b = [...$('screen').querySelectorAll('.msg button')].pop(); if (b && document.activeElement !== b) focus(b); } }).observe($('screen'), { childList: true });

  /* ---------- Hülle ---------- */
  const back0 = BB.back; BB.back = () => { if (unpick() || closePlus()) return true; if (watchOn() && !panel.hidden) { close(); peek(); return true; } const was = tab, r = back0(); if (r && was !== 'zufall') focus($('nav').querySelector('[aria-current]')); return r; };
  BB.key = k => { // Medientasten
    if (!watchOn() || !cur) return; if (k === 'next') next(); else if (k === 'prev') back1(); else if (k === 'fwd') seek(30); else if (k === 'rew') seek(-30); else toggleplay(k === 'play' ? true : k === 'pause' ? false : undefined);
  };
  focus($('go'));
}
