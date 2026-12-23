/* Oficina Faísca — Ciências: navegação, motores de exercício e desenhos comuns.
   Arquivo separado do index.html. Usa os globais do jogo (show, cur, SCREENS, sfx, tone,
   mascotSVG, starSVG, showWin). SCI.hub({...}) cria cada tela (Ciências = #sci). As áreas ficam em
   quimica.js, fisica.js, matematica.js e terra.js, que chamam SCI.area({...}). */
(function () {
"use strict";
const q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let uid = 0; const nid = p => (p || 'u') + (++uid);

const SCI = window.SCI = { areas: [], q, qa, el, shuffle, clamp, nid, E: {}, D: {} };
let store = {}; try { store = JSON.parse(localStorage.getItem('faisca-sci')) || {}; } catch (e) { }
const save = () => { try { localStorage.setItem('faisca-sci', JSON.stringify(store)); } catch (e) { } };
SCI.area = a => SCI.areas.push(a);

/* ------------------------------------------------------------------ */
/* tela, bloco na página inicial e ganchos                            */
/* ------------------------------------------------------------------ */
// SCI.hub({scr, name, meta, cls, order}) cria uma tela com bloco na página inicial.
// As áreas escolhem a tela com hub: 'des' (sem hub = Ciências).
SCI.hubs = {};
SCI.hub = function (H) {
SCI.hubs[H.scr] = H;
SCREENS.push(H.scr);
const sec = el(`<section id="${H.scr}" class="sci-hub" hidden></section>`);
q('main').appendChild(sec);
const tile = el(`<button class="tile ${H.cls || ''}"><div class="art"></div><h2>${H.name}</h2><div class="meta">${H.meta}</div></button>`);
H.tile = tile;
const tiles = q('#home .tiles'); if (tiles) tiles.appendChild(tile);
tile.onclick = () => { view = 'areas'; show(H.scr); };

let view = 'areas', area = null, idx = 0, api = null;
const mine = () => SCI.areas.filter(a => (a.hub || 'sci') === H.scr);
const areasSorted = () => mine().sort((a, b) => H.order.indexOf(a.id) - H.order.indexOf(b.id));
const starsOf = (a, e) => store[a.id + '/' + e.id] || 0;
const areaStars = a => a.ex.reduce((s, e) => s + starsOf(a, e), 0);
const totalStars = () => mine().reduce((s, a) => s + areaStars(a), 0);
const totalMax = () => mine().reduce((s, a) => s + a.ex.length * 3, 0);

const _show = window.show;
window.show = function (s) {
  if (s !== H.scr) kill();
  const r = _show.apply(this, arguments);
  if (s === H.scr) render();
  if (s === 'home') homeMeta();
  return r;
};
function homeMeta() { const t = totalStars(); const m = q('.meta', tile); if (m) m.innerHTML = t ? `${starSVG(true)} ${t} / ${totalMax()}` : H.meta; }
H.homeMeta = homeMeta;
q('#back').addEventListener('click', e => {
  if (cur !== H.scr || view === 'areas') return;
  e.stopImmediatePropagation();
  if (view === 'play') { kill(); view = 'list'; } else view = 'areas';
  render();
}, true);
new MutationObserver(() => { if (sec.hidden) kill(); }).observe(sec, { attributes: true, attributeFilter: ['hidden'] });

/* ------------------------------------------------------------------ */
/* listas                                                              */
/* ------------------------------------------------------------------ */
function render() {
  if (view === 'areas') return renderAreas();
  if (view === 'list') return renderList();
  return renderPlay();
}
function renderAreas() {
  kill();
  sec.innerHTML = `<div class="sci-head"><h2>${H.name}</h2><span class="pill">${starSVG(true)} ${totalStars()} / ${totalMax()}</span></div><div class="sci-areas"></div>`;
  const g = q('.sci-areas', sec);
  areasSorted().forEach(a => {
    const b = el(`<button class="tile"><div class="art" style="background:${a.bg}">${a.art()}</div><h2>${a.name}</h2><div class="meta">${starSVG(true)} ${areaStars(a)} / ${a.ex.length * 3} · ${a.ex.length} desafios</div></button>`);
    b.onclick = () => { area = a; view = 'list'; sfx('click'); render(); window.scrollTo(0, 0); };
    g.appendChild(b);
  });
}
function renderList() {
  kill();
  const a = area;
  sec.innerHTML = `<div class="sci-head"><div class="ico" style="background:${a.bg}">${a.icon()}</div><h2>${a.name}</h2><span class="pill">${starSVG(true)} ${areaStars(a)} / ${a.ex.length * 3}</span></div><div class="sci-grid"></div>`;
  const g = q('.sci-grid', sec);
  a.ex.forEach((e, i) => {
    const s = starsOf(a, e);
    const b = el(`<button class="tcard"><span class="n">${i + 1}</span><div class="ico" style="background:${a.bg}">${e.ico()}</div><b>${e.t}</b><div class="stars">${[1, 2, 3].map(k => starSVG(k <= s)).join('')}</div></button>`);
    b.onclick = () => open(i);
    g.appendChild(b);
  });
}
function open(i) { idx = i; view = 'play'; sfx('click'); render(); window.scrollTo(0, 0); }
/* ------------------------------------------------------------------ */
/* tela de jogo + API dos exercícios                                   */
/* ------------------------------------------------------------------ */
const IC = {
  prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hint: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="#FFC93C" stroke="#1E2944" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function renderPlay() {
  kill();
  const a = area, e = a.ex[idx];
  sec.innerHTML = `
  <div class="sci-nav">
    <button class="ibtn" id="sciPrev" aria-label="Anterior">${IC.prev}</button>
    <div class="sci-chips">${a.ex.map((x, i) => `<button data-i="${i}" class="${i === idx ? 'on' : ''} ${starsOf(a, x) ? 'done' : ''}" title="${x.t}">${i + 1}</button>`).join('')}</div>
    <button class="ibtn" id="sciNext" aria-label="Próximo">${IC.next}</button>
  </div>
  <div class="sci-play-head">
    <svg class="mascot" viewBox="0 0 120 120" id="sciMascot">${mascotSVG()}</svg>
    <div><div class="ttl"><span>${idx + 1}.</span><b>${e.t}</b></div><div class="bubble" id="sciBubble"></div><div class="dots" id="sciDots"></div></div>
    <div class="btns"><button class="ibtn sci-hint-btn" id="sciHint" aria-label="Dica">${IC.hint}</button><button class="ibtn" id="sciAgain" aria-label="Recomeçar">${IC.again}</button></div>
  </div>
  <div class="sci-stage" id="sciStage"></div>`;
  q('#sciPrev', sec).onclick = () => open((idx - 1 + a.ex.length) % a.ex.length);
  q('#sciNext', sec).onclick = () => open((idx + 1) % a.ex.length);
  qa('.sci-chips button', sec).forEach(b => b.onclick = () => open(+b.dataset.i));
  q('#sciAgain', sec).onclick = () => { sfx('click'); start(); };
  q('#sciHint', sec).onclick = () => api && api.hint();
  start();
}
function kill() { if (api) { api.alive = false; api.cleanup.forEach(f => { try { f(); } catch (e) { } }); api = null; } }
function start() {
  kill();
  const a = area, e = a.ex[idx], stage = q('#sciStage', sec);
  stage.innerHTML = ''; stage.className = 'sci-stage';
  const A = api = {
    alive: true, cleanup: [], mistakes: 0, hints: 0, hi: 0, round: 0, nr: 0, st: stage, ex: e, hintFn: null,
    say(t, mood) { const b = q('#sciBubble', sec); if (!b) return; b.innerHTML = '<span>' + t + '</span>'; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); q('#sciMascot', sec).innerHTML = mascotSVG(mood || 'happy'); },
    rounds(n) { A.nr = n; A.round = 0; A.dots(); },
    dots() { const d = q('#sciDots', sec); if (d) d.innerHTML = A.nr > 1 ? Array.from({ length: A.nr }, (_, i) => `<i class="${i < A.round ? 'on' : ''}"></i>`).join('') : ''; },
    good(t) { if (!A.alive) return false; A.round++; A.dots(); sfx('flip'); tone(880, .12, 'triangle', .12, .05); if (t) A.say(t, 'wow'); if (A.round >= A.nr) { A.later(() => A.win(), 900); return false; } return true; },
    step(t, next, ms = 1400) { if (A.busy || !A.alive) return false; const more = A.good(t); if (more) { A.busy = true; A.later(() => { A.busy = false; next(); }, ms); } return more; },
    bad(t) { if (!A.alive) return; if (!(A.nr && A.round >= A.nr)) A.mistakes++; sfx('bad'); if (t) A.say(t, 'oops'); stage.classList.remove('wig'); void stage.offsetWidth; stage.classList.add('wig'); },
    hint() { let t = A.hintFn ? A.hintFn() : null; const hs = e.h || []; if (!t && hs.length) { t = hs[Math.min(A.hi, hs.length - 1)]; A.hi++; } if (!t) t = 'Você consegue! Tente e veja o que acontece.'; A.hints++; sfx('click'); A.say('💡 ' + t, 'wow'); },
    win(msg) {
      if (!A.alive || A.won) return; A.won = true;
      const pen = A.mistakes + A.hints, stars = pen === 0 ? 3 : pen <= 3 ? 2 : 1, k = a.id + '/' + e.id;
      if (stars > (store[k] || 0)) { store[k] = stars; save(); window.dispatchEvent(new CustomEvent('faisca:progresso', { detail: { chave: k, estrelas: stars, erros: A.mistakes, dicas: A.hints } })); }
      const ch = q(`.sci-chips button[data-i="${idx}"]`, sec); if (ch) ch.classList.add('done');
      showWin(e.t, stars, msg || (stars === 3 ? 'Perfeito!' : 'Tente de novo com menos erros e dicas para ganhar 3 estrelas.'),
        () => open((idx + 1) % a.ex.length), () => { view = 'list'; render(); });
    },
    later(f, ms) { const t = setTimeout(() => { if (A.alive) f(); }, ms); A.cleanup.push(() => clearTimeout(t)); },
    on(t, ev, f, o) { t.addEventListener(ev, f, o); A.cleanup.push(() => t.removeEventListener(ev, f, o)); },
    loop(f) { let last = performance.now(); const step = now => { if (!A.alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; f(dt, now / 1000); requestAnimationFrame(step); }; requestAnimationFrame(step); },
    add(html) { const n = el(html); stage.appendChild(n); return n; }
  };
  A.say(e.say || '');
  try { e.run(A); } catch (err) { console.error(err); A.say('Ops, algo deu errado aqui.', 'oops'); }
}

H.open = (areaId, exId) => { const a = mine().find(x => x.id === areaId); if (!a) return false; area = a; const i = exId ? a.ex.findIndex(e => e.id === exId) : -1; if (i >= 0) { idx = i; view = 'play'; } else view = 'list'; show(H.scr); window.scrollTo(0, 0); return true; };
H.sync = homeMeta;
H.refresh = () => { homeMeta(); if (cur === H.scr && view !== 'play') render(); };
return H;
};
SCI.hub({ scr: 'sci', name: 'Ciências', meta: 'Química, física, matemática e Universo', cls: 't6', order: ['quim', 'fis', 'mat', 'terra'] });
// abre um exercício de qualquer tela: SCI.open('logica', 'sudoku')
SCI.open = (areaId, exId) => Object.values(SCI.hubs).some(H => H.open(areaId, exId));
// usados pela Turma: abrir um desafio direto (tarefa do professor) e recarregar as estrelas (login do aluno)
SCI.openEx = (aid, eid) => SCI.open(aid, eid);
SCI.reload = () => {
  try { store = JSON.parse(localStorage.getItem('faisca-sci')) || {}; } catch (e) { store = {}; }
  Object.values(SCI.hubs).forEach(H => H.refresh());
};
// estrelas salvas: { 'area/exercicio': 1..3 }
SCI.progresso = () => ({ ...store });

/* ------------------------------------------------------------------ */
/* arrastar ou clicar-e-clicar                                         */
/* ------------------------------------------------------------------ */
// itens .chip arrastáveis; alvos com [data-drop]. onDrop(chip, alvo) -> true aceita
let selChip = null;
function dragSetup(A, root, onDrop) {
  const targets = () => qa('[data-drop]', root);
  A.on(root, 'pointerdown', ev => {
    const c = ev.target.closest('.chip'); if (!c || !root.contains(c) || c.classList.contains('placed')) return;
    ev.preventDefault();
    const x0 = ev.clientX, y0 = ev.clientY; let moved = false, hot = null;
    c.setPointerCapture && c.setPointerCapture(ev.pointerId);
    const mv = e => {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!moved && Math.hypot(dx, dy) > 6) { moved = true; c.classList.add('drag'); c.classList.remove('back'); }
      if (!moved) return;
      c.style.transform = `translate(${dx}px,${dy}px) rotate(-3deg)`;
      c.style.pointerEvents = 'none';
      const t = document.elementFromPoint(e.clientX, e.clientY); const d = t && t.closest('[data-drop]');
      if (hot !== d) { hot && hot.classList.remove('hot'); hot = d && root.contains(d) ? d : null; hot && hot.classList.add('hot'); }
    };
    const up = () => {
      c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up);
      c.style.pointerEvents = ''; c.classList.remove('drag'); hot && hot.classList.remove('hot');
      if (!moved) { // clique: seleciona
        if (selChip === c) { c.classList.remove('sel'); selChip = null; return; }
        selChip && selChip.classList.remove('sel'); selChip = c; c.classList.add('sel'); sfx('click'); return;
      }
      const ok = hot && onDrop(c, hot);
      if (!ok) { c.classList.add('back'); c.style.transform = ''; }
      else c.style.transform = '';
    };
    c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  });
  A.on(root, 'click', ev => {
    const d = ev.target.closest('[data-drop]'); if (!d || !selChip || !root.contains(selChip)) return;
    const c = selChip; c.classList.remove('sel'); selChip = null; onDrop(c, d);
  });
  A.cleanup.push(() => { selChip = null; });
  return targets;
}
SCI.drag = dragSetup;

/* ------------------------------------------------------------------ */
/* motores                                                              */
/* ------------------------------------------------------------------ */
// escolha: rounds [{say, v (html), o:[html], a: índice certo, why, after(visEl)}]
SCI.E.pick = (A, o, done) => {
  const R = o.rounds; A.rounds(R.length); let r = 0;
  const show = () => {
    const x = R[r]; A.st.innerHTML = '';
    A.say(x.say);
    const vis = A.add(`<div class="sci-vis">${typeof x.v === 'function' ? x.v() : (x.v || '')}</div>`);
    const order = o.keep || x.keep ? x.o.map((_, i) => i) : shuffle(x.o.map((_, i) => i));
    const box = A.add(`<div class="sci-opts" style="${x.cols ? `grid-template-columns:repeat(${x.cols},minmax(0,1fr))` : ''}"></div>`);
    order.forEach(i => {
      const b = el(`<button class="sci-opt">${x.o[i]}</button>`);
      b.onclick = () => {
        if (A.busy || box.classList.contains('done')) return;
        if (i === x.a) {
          b.classList.add('ok'); box.classList.add('done');
          const fin = () => { if (!A.step(x.why || 'Isso!', () => { r++; show(); }, x.wait || 1400) && done) A.later(done, 900); };
          if (x.after) { const ms = x.after(vis, A) || 0; A.later(fin, ms); } else fin();
        } else { b.classList.add('no'); A.bad(x.no || o.no || 'Hmm, não é esse. Tente outro!'); if (x.wrong) x.wrong(vis, i, A); }
      };
      box.appendChild(b);
    });
  };
  show();
};

// separar: bins [{k, h}], items [{h, k, why}]
SCI.E.sort = (A, o, done) => {
  A.rounds(o.items.length);
  A.st.innerHTML = '';
  const tray = A.add(`<div class="tray"></div>`);
  shuffle(o.items).forEach(it => { const c = el(`<div class="chip">${it.h}</div>`); c._it = it; tray.appendChild(c); });
  const bins = A.add(`<div class="bins">${o.bins.map(b => `<div class="bin" data-drop data-k="${b.k}"><div class="bh">${b.h}</div><div class="in"></div></div>`).join('')}</div>`);
  dragSetup(A, A.st, (c, d) => {
    if (!c._it || !d.classList.contains('bin')) return false;
    if (d.dataset.k === c._it.k) {
      q('.in', d).appendChild(c); c.classList.add('placed'); c.style.transform = '';
      if (o.onPlace) o.onPlace(c, d);
      if (!A.good(c._it.why || pick(['Isso!', 'Certo!', 'Muito bem!', 'Boa!']))) { if (done) A.later(done, 900); }
      return true;
    }
    d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash');
    A.bad(c._it.no || o.no || 'Esse não vai aí. Pense de novo!'); return false;
  });
};
const pick = a => a[Math.floor(Math.random() * a.length)];
SCI.pick = pick;

// ordenar: items [{h, n}] na ordem certa; ends [htmlInicio, htmlFim]
SCI.E.order = (A, o, done) => {
  const N = o.items.length; A.rounds(N); let k = 0;
  A.st.innerHTML = '';
  const slots = A.add(`<div class="slots">${o.ends ? `<div class="end">${o.ends[0]}</div>` : ''}${o.items.map((_, i) => `<div class="slot2 ${i ? '' : 'next'}" data-drop data-i="${i}"><span class="k">${i + 1}</span></div>`).join('')}${o.ends ? `<div class="end">${o.ends[1]}</div>` : ''}</div>`);
  const tray = A.add(`<div class="tray"></div>`);
  shuffle(o.items.map((it, i) => ({ ...it, i }))).forEach(it => { const c = el(`<div class="chip">${it.h}</div>`); c._i = it.i; tray.appendChild(c); });
  const place = c => {
    if (c._i !== k) { A.bad(o.no ? o.no(o.items[c._i], k) : 'Ainda não é a vez desse. Qual vem agora?'); return false; }
    const s = q(`.slot2[data-i="${k}"]`, slots); s.classList.remove('next'); s.classList.add('full'); s.appendChild(c); c.classList.add('placed'); c.style.transform = '';
    k++; const n = q(`.slot2[data-i="${k}"]`, slots); n && n.classList.add('next');
    if (!A.good(o.items[c._i].why)) { const fin = () => done ? done() : null; if (o.end) A.later(() => { const ms = o.end(A); A.later(fin, ms || 0); }, 300); else if (done) A.later(done, 900); }
    return true;
  };
  dragSetup(A, A.st, (c, d) => place(c));
  // clicar numa ficha também a coloca, se for a vez dela
  A.on(tray, 'dblclick', ev => { const c = ev.target.closest('.chip'); if (c) place(c); });
};

// etiquetas: pic (svg), W,H do viewBox, spots [{k, x, y, t (texto)}]
SCI.E.label = (A, o, done) => {
  A.rounds(o.total || o.spots.length);
  let placed = 0;
  const wrap = A.add(`<div class="pic">${o.pic}</div>`);
  o.spots.forEach(s => wrap.appendChild(el(`<div class="drop" data-drop data-k="${s.k}" style="left:${s.x / o.W * 100}%;top:${s.y / o.H * 100}%">?</div>`)));
  const tray = A.add(`<div class="tray" style="margin-top:12px"></div>`);
  shuffle(o.spots).forEach(s => { const c = el(`<div class="chip tag" style="font-size:15px;padding:8px 14px">${s.t}</div>`); c._k = s.k; tray.appendChild(c); });
  dragSetup(A, A.st, (c, d) => {
    if (!d.classList.contains('drop') || d.classList.contains('full')) return false;
    if (d.dataset.k === c._k) {
      d.textContent = ''; d.appendChild(c); d.classList.add('full'); c.classList.add('placed'); c.style.transform = '';
      const s = o.spots.find(x => x.k === c._k), more = A.good(s.why);
      if (++placed === o.spots.length) { if (more && o.then) A.later(o.then, 1100); else if (!more && done) A.later(done, 900); }
      return true;
    }
    const w = o.spots.find(x => x.k === c._k); A.bad(w.no || 'Esse nome é de outra parte. Tente outro lugar!'); return false;
  });
};

// pares: pairs [{a, b}] (html). Clique um da esquerda e o par na direita.
SCI.E.match = (A, o, done) => {
  A.rounds(o.pairs.length);
  const box = A.add(`<div class="pairs"><div class="side" id="pl"></div><div class="side" id="pr"></div></div>`);
  const L = q('#pl', box), R = q('#pr', box);
  let sel = null, n = 0;
  shuffle(o.pairs.map((p, i) => ({ ...p, i }))).forEach(p => { const b = el(`<button class="pc">${p.a}</button>`); b._i = p.i; L.appendChild(b); });
  shuffle(o.pairs.map((p, i) => ({ ...p, i }))).forEach(p => { const b = el(`<button class="pc">${p.b}</button>`); b._i = p.i; R.appendChild(b); });
  const click = (b, side) => {
    if (b.classList.contains('ok')) return;
    if (!sel || sel.side === side) { sel && sel.b.classList.remove('sel'); sel = { b, side }; b.classList.add('sel'); sfx('click'); return; }
    const other = sel.b; other.classList.remove('sel'); sel = null;
    if (other._i === b._i) {
      n++; [other, b].forEach(x => { x.classList.add('ok'); x.insertAdjacentHTML('beforeend', `<span class="tagn">${n}</span>`); });
      if (!A.good(o.pairs[b._i].why)) { if (done) A.later(done, 900); }
    } else A.bad(o.no || 'Esses dois não combinam. Tente outro par!');
  };
  qa('.pc', L).forEach(b => b.onclick = () => click(b, 'L'));
  qa('.pc', R).forEach(b => b.onclick = () => click(b, 'R'));
};

// alvo segurado: chama test() a cada quadro; quando fica certo por `hold` s, ok()
SCI.holdCheck = (A, test, ok, hold = .8) => { let t = 0, fired = false; return dt => { if (fired) return; if (test()) { t += dt; if (t >= hold) { fired = true; ok(); } } else t = 0; }; };

/* ------------------------------------------------------------------ */
/* desenhos comuns                                                     */
/* ------------------------------------------------------------------ */
const EL = SCI.D.EL = [null,
  ['H', 'Hidrogênio', 0], ['He', 'Hélio', 2], ['Li', 'Lítio', 4], ['Be', 'Berílio', 5], ['B', 'Boro', 6], ['C', 'Carbono', 6], ['N', 'Nitrogênio', 7], ['O', 'Oxigênio', 8], ['F', 'Flúor', 10], ['Ne', 'Neônio', 10],
  ['Na', 'Sódio', 12], ['Mg', 'Magnésio', 12], ['Al', 'Alumínio', 14], ['Si', 'Silício', 14], ['P', 'Fósforo', 16], ['S', 'Enxofre', 16], ['Cl', 'Cloro', 18], ['Ar', 'Argônio', 22], ['K', 'Potássio', 20], ['Ca', 'Cálcio', 20]];
// bolinhas: próton, nêutron, elétron
SCI.D.ball = (kind, x, y, r = 8) => {
  const c = { p: ['#FF6B7F', '#D93A55', '+'], n: ['#C3CCDA', '#8E9BB0', ''], e: ['#6FB2FF', '#2F7BE5', '−'] }[kind];
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${r / 5}"/><circle cx="${-r * .3}" cy="${-r * .35}" r="${r * .3}" fill="#fff" opacity=".55"/>${c[2] ? `<text y="${r * .38}" text-anchor="middle" font-size="${r * 1.2}" font-weight="800" fill="#fff" font-family="Nunito,sans-serif">${c[2]}</text>` : ''}</g>`;
};
// átomo de Bohr: p prótons, n nêutrons, e elétrons; s = escala
SCI.D.atom = (p, n, e, o = {}) => {
  const balls = []; let pi = 0, ni = 0;
  for (let i = 0; i < p + n; i++) { const wantP = (pi / Math.max(1, p)) <= (ni / Math.max(1, n)); if ((wantP && pi < p) || ni >= n) { balls.push('p'); pi++; } else { balls.push('n'); ni++; } }
  const N = balls.length, br = N > 20 ? 6.5 : 8;
  let nuc = '';
  for (let i = N - 1; i >= 0; i--) { const rr = br * .95 * Math.sqrt(i), th = i * 2.39996; nuc += SCI.D.ball(balls[i], rr * Math.cos(th), rr * Math.sin(th), br); }
  const nucR = br * .95 * Math.sqrt(Math.max(0, N - 1)) + br;
  const caps = [2, 8, 8, 18], R0 = Math.max(46, nucR + 22); let sh = '', left = e, k = 0;
  const shells = o.shells == null ? 1 : o.shells;
  while ((left > 0 || k < shells) && k < 4) {
    const c = Math.min(left, caps[k]), r = R0 + k * 30, dur = 7 + k * 4;
    let es = ''; for (let j = 0; j < c; j++) { const a = j / c * Math.PI * 2 + k * .4; es += SCI.D.ball('e', r * Math.cos(a), r * Math.sin(a), 7.5); }
    sh += `<circle r="${r}" fill="none" stroke="#B9C6D8" stroke-width="2" stroke-dasharray="4 5"/><g>${es}${o.still ? '' : `<animateTransform attributeName="transform" type="rotate" from="0" to="${k % 2 ? -360 : 360}" dur="${dur}s" repeatCount="indefinite"/>`}</g>`;
    left -= c; k++;
  }
  return `<g>${sh}<g>${nuc}</g></g>`;
};
// cores e moléculas (bolas e varetas)
const AC = SCI.D.AC = { H: ['#FFFFFF', '#AEB8C8', 13], C: ['#4A5468', '#252C3B', 19], O: ['#FF5B61', '#C22F35', 18], N: ['#5AA2FF', '#2F6FD0', 18], Cl: ['#4ED18A', '#22985A', 21], Na: ['#A68CF5', '#6F52D6', 21], S: ['#FFD54A', '#C9A000', 20], U: ['#7BE07B', '#2E9A3A', 24] };
SCI.D.atomBall = (s, x, y, sc = 1) => { const c = AC[s], r = c[2] * sc; return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.5"/><ellipse cx="${-r * .32}" cy="${-r * .38}" rx="${r * .38}" ry="${r * .26}" fill="#fff" opacity=".6"/><text y="${r * .36}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="${r * 1}" fill="${s === 'H' || s === 'S' ? '#1E2944' : '#fff'}">${s}</text></g>`; };
SCI.D.mol = (atoms, bonds, sc = 1) => {
  let b = '';
  bonds.forEach(([i, j, ord = 1]) => {
    const [, x1, y1] = atoms[i], [, x2, y2] = atoms[j], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * 5, ny = dx / L * 5;
    const offs = ord === 1 ? [0] : ord === 2 ? [-1, 1] : [-1.6, 0, 1.6];
    offs.forEach(f => b += `<line x1="${x1 + nx * f}" y1="${y1 + ny * f}" x2="${x2 + nx * f}" y2="${y2 + ny * f}" stroke="#8C98AD" stroke-width="${ord === 1 ? 6 : 4.5}" stroke-linecap="round"/>`);
  });
  return `<g>${b}${atoms.map(([s, x, y]) => SCI.D.atomBall(s, x, y, sc)).join('')}</g>`;
};
const MOL = SCI.D.MOL = {
  H2O: { n: 'Água', f: 'H₂O', c: { H: 2, O: 1 }, a: [['O', 0, 0], ['H', -34, 26], ['H', 34, 26]], b: [[0, 1], [0, 2]] },
  O2: { n: 'Gás oxigênio', f: 'O₂', c: { O: 2 }, a: [['O', -22, 0], ['O', 22, 0]], b: [[0, 1, 2]] },
  H2: { n: 'Gás hidrogênio', f: 'H₂', c: { H: 2 }, a: [['H', -18, 0], ['H', 18, 0]], b: [[0, 1]] },
  CO2: { n: 'Gás carbônico', f: 'CO₂', c: { C: 1, O: 2 }, a: [['C', 0, 0], ['O', -48, 0], ['O', 48, 0]], b: [[0, 1, 2], [0, 2, 2]] },
  CH4: { n: 'Metano', f: 'CH₄', c: { C: 1, H: 4 }, a: [['C', 0, 0], ['H', 0, -42], ['H', 0, 42], ['H', -42, 0], ['H', 42, 0]], b: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  NH3: { n: 'Amônia', f: 'NH₃', c: { N: 1, H: 3 }, a: [['N', 0, -6], ['H', -38, 22], ['H', 38, 22], ['H', 0, 38]], b: [[0, 1], [0, 2], [0, 3]] },
  N2: { n: 'Gás nitrogênio', f: 'N₂', c: { N: 2 }, a: [['N', -22, 0], ['N', 22, 0]], b: [[0, 1, 3]] },
  NaCl: { n: 'Sal de cozinha', f: 'NaCl', c: { Na: 1, Cl: 1 }, a: [['Na', -24, 0], ['Cl', 24, 0]], b: [[0, 1]] },
  O3: { n: 'Ozônio', f: 'O₃', c: { O: 3 }, a: [['O', 0, -14], ['O', -36, 14], ['O', 36, 14]], b: [[0, 1, 2], [0, 2]] },
  C2H6O: { n: 'Álcool', f: 'C₂H₆O', c: { C: 2, H: 6, O: 1 }, a: [['C', -30, 0], ['C', 20, 0], ['O', 64, -16], ['H', -30, -38], ['H', -30, 38], ['H', -66, 0], ['H', 20, -38], ['H', 20, 38], ['H', 96, -2]], b: [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [2, 8]] }
};
SCI.D.molSVG = (k, w = 200, h = 130, sc = 1) => { const m = MOL[k]; return `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}">${SCI.D.mol(m.a.map(([s, x, y]) => [s, x * sc, y * sc]), m.b, sc)}</svg>`; };

// planetas
const PL = SCI.D.PL = {
  sol: { n: 'Sol', c: ['#FFF3A6', '#FFC93C', '#F58A07'] },
  mercurio: { n: 'Mercúrio', c: ['#D9D4CF', '#A39D98', '#6F6A66'] },
  venus: { n: 'Vênus', c: ['#FFF0C4', '#EBC679', '#B98A3A'] },
  terra: { n: 'Terra', c: ['#9FD3FF', '#3E8EF7', '#1F5FB8'] },
  marte: { n: 'Marte', c: ['#FFB38A', '#E0603A', '#9C3418'] },
  jupiter: { n: 'Júpiter', c: ['#FBE3C2', '#D9A672', '#9C6B3A'] },
  saturno: { n: 'Saturno', c: ['#FFF1C9', '#E8C985', '#B5904A'] },
  urano: { n: 'Urano', c: ['#D8FBFB', '#8FE0E6', '#4AAFB8'] },
  netuno: { n: 'Netuno', c: ['#A9C8FF', '#4C6FF0', '#2A3FB0'] },
  lua: { n: 'Lua', c: ['#F2F2F2', '#C5C9D1', '#8E95A3'] }
};
SCI.D.planet = (k, x, y, r) => {
  const p = PL[k], g = nid('pg'), cl = nid('pc');
  let extra = '';
  if (k === 'terra') extra = `<g clip-path="url(#${cl})"><path d="M${-r * .6} ${-r * .5}q${r * .3} ${-r * .3} ${r * .6} 0t${r * .2} ${r * .5}q${-r * .3} ${r * .3} ${-r * .5} ${r * .1}z M${r * .1} ${r * .2}q${r * .4} ${-r * .2} ${r * .6} ${r * .2}t${-r * .3} ${r * .6}q${-r * .4} 0 ${-r * .3} ${-r * .8}z" fill="#3FC07A"/><ellipse cx="0" cy="${-r * .95}" rx="${r * .6}" ry="${r * .22}" fill="#fff"/></g>`;
  if (k === 'jupiter' || k === 'saturno') extra = `<g clip-path="url(#${cl})" opacity=".55">${[-.55, -.25, .1, .42].map((f, i) => `<rect x="${-r}" y="${r * f}" width="${2 * r}" height="${r * (i % 2 ? .12 : .18)}" fill="${p.c[2]}"/>`).join('')}${k === 'jupiter' ? `<ellipse cx="${r * .35}" cy="${r * .3}" rx="${r * .22}" ry="${r * .12}" fill="#C0502E"/>` : ''}</g>`;
  if (k === 'marte') extra = `<g clip-path="url(#${cl})"><circle cx="${-r * .3}" cy="${r * .2}" r="${r * .15}" fill="#B54424" opacity=".6"/><circle cx="${r * .35}" cy="${-r * .25}" r="${r * .1}" fill="#B54424" opacity=".6"/><ellipse cx="0" cy="${-r * .97}" rx="${r * .4}" ry="${r * .14}" fill="#fff"/></g>`;
  if (k === 'lua' || k === 'mercurio') extra = `<g opacity=".35">${[[-.35, -.2, .18], [.3, .25, .14], [.1, -.45, .1], [-.2, .45, .12]].map(([a, b, c]) => `<circle cx="${r * a}" cy="${r * b}" r="${r * c}" fill="${p.c[2]}"/>`).join('')}</g>`;
  const glow = k === 'sol' ? `<circle r="${r * 1.35}" fill="url(#${g}h)"/>` : '';
  const ringB = k === 'saturno' ? `<ellipse rx="${r * 1.9}" ry="${r * .5}" fill="none" stroke="#D8BC7E" stroke-width="${r * .22}" opacity=".9" transform="rotate(-14)"/>` : '';
  const ringF = k === 'saturno' ? `<path d="M${-r * 1.9 * .97} ${r * .12} A ${r * 1.9} ${r * .5} 0 0 0 ${r * 1.9 * .97} ${-r * .12}" fill="none" stroke="#C9A865" stroke-width="${r * .22}" transform="rotate(-14)"/>` : k === 'urano' ? `<ellipse rx="${r * .35}" ry="${r * 1.5}" fill="none" stroke="#B8EEF0" stroke-width="2" opacity=".8"/>` : '';
  return `<g transform="translate(${x} ${y})"><defs><radialGradient id="${g}" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="${p.c[0]}"/><stop offset=".55" stop-color="${p.c[1]}"/><stop offset="1" stop-color="${p.c[2]}"/></radialGradient>${k === 'sol' ? `<radialGradient id="${g}h"><stop offset=".6" stop-color="#FFC93C" stop-opacity=".5"/><stop offset="1" stop-color="#FFC93C" stop-opacity="0"/></radialGradient>` : ''}<clipPath id="${cl}"><circle r="${r}"/></clipPath></defs>${glow}${ringB}<circle r="${r}" fill="url(#${g})"/>${extra}${ringF}</g>`;
};
SCI.D.planetSVG = (k, s = 60) => `<svg viewBox="${-s} ${-s} ${2 * s} ${2 * s}">${SCI.D.planet(k, 0, 0, k === 'saturno' ? s * .5 : s * .8)}</svg>`;
SCI.D.stars = (W, H, n = 40, seed = 1) => { let s = seed, o = ''; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) o += `<circle cx="${rnd() * W}" cy="${rnd() * H}" r="${rnd() * 1.6 + .4}" fill="#fff" opacity="${rnd() * .6 + .3}"/>`; return o; };
SCI.D.em = (e, t) => `<span class="em">${e}</span>${t ? `<span>${t}</span>` : ''}`;
SCI.D.btn = (t, cls = '') => `<button class="ibtn ${cls}">${t}</button>`;

/* ------------------------------------------------------------------ */
/* arte do bloco na página inicial                                     */
/* ------------------------------------------------------------------ */
function homeArt() {
  const a = q('.art', SCI.hubs.sci.tile); if (!a) return;
  a.innerHTML = `<svg viewBox="0 0 300 150"><g transform="translate(78 78) scale(.62)">${SCI.D.atom(3, 4, 3)}</g>${SCI.D.planet('saturno', 200, 56, 22)}${SCI.D.planet('terra', 248, 112, 16)}<g transform="translate(180 116) scale(.7)">${SCI.D.mol(MOL.H2O.a, MOL.H2O.b)}</g></svg>`;
}
window.addEventListener('load', () => {
  homeArt();
  Object.values(SCI.hubs).forEach(H => { H.sync(); if (location.hash === '#' + H.scr && typeof cur !== 'undefined' && cur !== H.scr) show(H.scr); });
});
})();
