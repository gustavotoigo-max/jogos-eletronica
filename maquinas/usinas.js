/* Oficina Faísca — Máquinas: Usinas (hidrelétrica, eólica, nuclear) para montar e operar.
   MAQ.plant(A, cfg): a cena é desenhada uma vez; cada peça fica apagada no lugar dela até a criança
   arrastar a peça (um desenho pequeno na bandeja) para lá. Depois aparecem os controles.
   As partes que se mexem têm data-r="nome" e são atualizadas a cada quadro (update). */
(function () {
"use strict";
const { q, qa, clamp, shuffle } = SCI;
const { ico, INK, gauge, gearSVG } = MAQ;
const f1 = n => (+n).toFixed(1);
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Baloo 2" font-weight="800" font-size="${o.s || 18}" fill="${o.c || INK}">${t}</text>`;

/* ------------------------------------------------------------------ */
/* desenhos comuns                                                     */
/* ------------------------------------------------------------------ */
const cloud = (x, y, s, dur, delay) => `<g class="cloud" style="animation-duration:${dur}s;animation-delay:-${delay}s"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 20a18 18 0 0 1 22 -20a24 24 0 0 1 44 4a16 16 0 0 1 20 16z" fill="#fff" opacity=".92"/></g></g>`;
const tree = (x, y, s = 1, c = '#3FB27F') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-8" width="4" height="10" fill="#8A5A2B"/><path d="M0 -34L11 -8H-11z" fill="${c}"/><path d="M0 -26L13 -2H-13z" fill="${c}" opacity=".85"/></g>`;
const bird = (x, y, d) => `<g class="bird" style="animation-delay:-${d}s"><path d="M${x} ${y}q5 -5 10 0q5 -5 10 0" fill="none" stroke="#5A6684" stroke-width="2" stroke-linecap="round"/></g>`;
const sunMoon = (x, y) => `<g data-r="sun"><circle cx="${x}" cy="${y}" r="44" fill="#FFE27A" opacity=".35"/><circle cx="${x}" cy="${y}" r="26" fill="#FFD45C"/></g><g data-r="moon" opacity="0"><circle cx="${x}" cy="${y}" r="20" fill="#F2F6FB"/><circle cx="${x + 9}" cy="${y - 6}" r="17" fill="#22305A"/></g>`;
const stars = () => `<g data-r="stars" opacity="0">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 800}" cy="${12 + (i * 53) % 150}" r="${i % 3 ? 1.3 : 2}" fill="#fff"/>`).join('')}</g>`;
// cidade: casas e prédios com janelas que acendem (data-r="win")
function city(x, y) {
  let s = '';
  const win = (wx, wy, ww = 6, wh = 7) => `<rect data-r="win" x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="1" fill="#5A6684"/>`;
  [[x + 52, y - 118, 34, 118, '#C9D3E3'], [x + 92, y - 86, 40, 86, '#DDE4EE'], [x + 18, y - 64, 30, 64, '#E3EAF4']].forEach(([bx, by, bw, bh, c]) => {
    s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
    for (let r = 0; r < Math.floor((bh - 12) / 15); r++) for (let k = 0; k < Math.floor((bw - 6) / 12); k++) s += win(bx + 6 + k * 12, by + 8 + r * 15);
  });
  [[x - 34, y], [x - 4, y + 4], [x + 136, y + 2]].forEach(([hx, hy]) => {
    s += `<path d="M${hx} ${hy}v-18l13 -13l13 13v18z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${hx - 3} ${hy - 17}l16 -16l16 16" fill="none" stroke="#E07A3F" stroke-width="4" stroke-linecap="round"/>` + win(hx + 9, hy - 14, 8, 8);
  });
  return `<g>${s}</g>`;
}
const lightCity = (R, frac, t) => { const W = R.win || [], n = W.length, on = Math.round(clamp(frac, 0, 1) * n); W.forEach((e, i) => { const k = (i * 7) % n; e.setAttribute('fill', k < on ? (Math.sin(t * 3 + i) > .97 ? '#FFE9A6' : '#FFD45C') : '#5A6684'); }); };

/* ------------------------------------------------------------------ */
/* motor das usinas                                                    */
/* ------------------------------------------------------------------ */
MAQ.plant = function (A, cfg) {
  const st = Object.assign({ t: 0, built: {}, night: 0, nightT: 0 }, cfg.state || {});
  const parts = cfg.parts;
  A.rounds(parts.length + cfg.rounds.length);
  A.st.innerHTML = '';
  const wrap = A.add(`<div class="maq-wrap plant"><svg class="maq-scene" viewBox="0 0 800 420"><defs>${cfg.defs || ''}</defs><g>${cfg.bg}</g>${parts.map(p => `<g class="pt ghost" data-k="${p.k}">${p.svg}</g>`).join('')}<g>${cfg.fg || ''}</g><g data-r="nightov" opacity="0" style="pointer-events:none"><rect width="800" height="420" fill="#0B1638" opacity=".5"/></g><g style="pointer-events:none">${cfg.top || ''}</g><g class="zones"></g></svg></div>`);
  const sv = q('svg', wrap), zones = q('.zones', sv);
  const tray = A.add(`<div class="plant-tray">${shuffle(parts).map(p => { const [x, y, w, h] = p.box, pad = 6; return `<button class="pchip" data-k="${p.k}" title="${p.t}"><svg viewBox="${x - pad} ${y - pad} ${w + pad * 2} ${h + pad * 2}">${p.svg.replace(/data-r="[^"]*"/g, '')}</svg><span>${p.t}</span></button>`; }).join('')}</div>`);
  const ctl = A.add(`<div class="plant-ctl" hidden></div>`);
  // referências das partes que se mexem
  const R = {};
  qa('[data-r]', sv).forEach(e => (R[e.dataset.r] = R[e.dataset.r] || []).push(e));
  const set = (k, a, v) => (R[k] || []).forEach(e => e.setAttribute(a, v));
  const rot = (k, deg, cx, cy) => set(k, 'transform', `rotate(${f1(deg)} ${cx} ${cy})`);
  const flow = (k, off) => set(k, 'stroke-dashoffset', f1(off));
  const api = { st, R, set, rot, flow, sv, parts };

  /* ---------- montar ---------- */
  const toSvg = (cx, cy) => { const pt = sv.createSVGPoint(); pt.x = cx; pt.y = cy; return pt.matrixTransform(sv.getScreenCTM().inverse()); };
  const partAt = P => { let best = null, area = 1e9; parts.forEach(p => { if (st.built[p.k]) return; const [x, y, w, h] = p.box; if (P.x >= x && P.x <= x + w && P.y >= y && P.y <= y + h && w * h < area) { area = w * h; best = p; } }); return best; };
  let sel = null, hot = null;
  const showZones = on => { zones.innerHTML = on ? parts.filter(p => !st.built[p.k]).map(p => { const [x, y, w, h] = p.box; return `<rect class="zone ${hot === p ? 'hot' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>`; }).join('') : ''; };
  function place(chipEl, p) {
    const k = chipEl.dataset.k;
    if (!p) return false;
    if (p.k !== k) { const pk = parts.find(x => x.k === k); A.bad(`Aí vai ${p.art}. Onde fica ${pk.art}?`); return false; }
    st.built[k] = true; chipEl.remove();
    const g = q(`.pt[data-k="${k}"]`, sv); g.classList.remove('ghost'); g.classList.add('placed');
    sfx('place');
    const more = A.good(p.why);
    if (parts.every(x => st.built[x.k]) && more) A.later(() => { A.say(cfg.ready); A.later(startOps, 1400); }, 1500);
    return true;
  }
  A.on(tray, 'pointerdown', ev => {
    const c = ev.target.closest('.pchip'); if (!c) return;
    ev.preventDefault();
    const x0 = ev.clientX, y0 = ev.clientY; let moved = false, fly = null;
    const mv = e => {
      if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) > 6) { moved = true; fly = c.cloneNode(true); fly.classList.add('fly'); document.body.appendChild(fly); c.classList.add('lift'); }
      if (!moved) return;
      fly.style.left = e.clientX + 'px'; fly.style.top = e.clientY + 'px';
      const p = partAt(toSvg(e.clientX, e.clientY)); if (p !== hot || !zones.firstChild) { hot = p; showZones(true); }
    };
    const up = e => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (fly) fly.remove(); c.classList.remove('lift');
      if (!moved) { // clique: escolhe a peça; depois clique no lugar
        sel = sel === c ? null : c; hot = null;
        qa('.pchip', tray).forEach(b => b.classList.toggle('sel', b === sel));
        showZones(!!sel); sfx('click');
        if (sel) A.say('Agora clique no lugar dela na usina.');
        return;
      }
      const p = partAt(toSvg(e.clientX, e.clientY)); hot = null; showZones(false);
      place(c, p);
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
  A.on(sv, 'click', ev => {
    if (!sel) return;
    const p = partAt(toSvg(ev.clientX, ev.clientY)); if (!p) return;
    const c = sel; sel = null; c.classList.remove('sel'); showZones(false); place(c, p);
  });
  A.cleanup.push(() => qa('.pchip.fly').forEach(e => e.remove()));

  /* ---------- operar ---------- */
  let ops = null;
  function startOps() {
    tray.remove();
    ctl.hidden = false;
    ctl.innerHTML = `<div class="maq-ctl" style="justify-content:center">${cfg.controls}</div><div class="maq-gauges">${cfg.gauges.map(g => `<div class="maq-g" id="g_${g.id}">${g.svg ? '<svg viewBox="-50 -48 100 58"></svg>' : ''}<div>${g.label}<b></b></div></div>`).join('')}</div>`;
    api.ctl = ctl;
    api.gauge = (id, val, frac, zz) => { const g = q('#g_' + id, ctl); if (!g) return; q('b', g).innerHTML = val; if (frac != null) q('svg', g).innerHTML = gauge(0, 0, 44, frac, zz || []); };
    let r = 0, busy = false, chk = null;
    const setR = () => {
      const Rr = cfg.rounds[r]; busy = false; st.round = r; A.say(Rr.say);
      if (Rr.enter) Rr.enter(st);
      chk = SCI.holdCheck(A, () => Rr.ok(st), () => { busy = true; A.step(Rr.done, () => { r++; if (r < cfg.rounds.length) setR(); }, 2400); }, Rr.hold || 2);
    };
    cfg.setup(api);
    ops = dt => { if (!busy && chk) chk(dt); };
    setR();
  }
  A.loop(dt => {
    st.t += dt;
    st.night += (st.nightT - st.night) * Math.min(1, dt * .8);
    set('nightov', 'opacity', f1(st.night * .9));
    set('stars', 'opacity', f1(st.night)); set('moon', 'opacity', f1(st.night)); set('sun', 'opacity', f1(1 - st.night));
    cfg.update(api, dt);
    if (ops) ops(dt);
  });
  MAQ.lastPlant = api; // usado nos testes
  return api;
};

/* ------------------------------------------------------------------ */
/* área                                                                */
/* ------------------------------------------------------------------ */
SCI.area({
  id: 'usinas', hub: 'maq', name: 'Usinas de energia', bg: '#DDF5EF',
  icon: () => `<svg viewBox="0 0 120 84"><path d="M60 80V30" stroke="#8C98AD" stroke-width="5"/><g transform="translate(60 30)">${[0, 1, 2].map(i => `<path d="M0 0C6 -5 26 -6 34 -2C26 3 8 4 0 0z" transform="rotate(${i * 120 - 90})" fill="#fff" stroke="${INK}" stroke-width="2"/>`).join('')}</g><circle cx="60" cy="30" r="4" fill="${INK}"/></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><path d="M0 120q60 -30 120 0t180 0V150H0z" fill="#9FDDB9"/><path d="M200 130V50" stroke="#8C98AD" stroke-width="6"/><g transform="translate(200 50)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" repeatCount="indefinite"/>${[0, 1, 2].map(i => `<path d="M0 0C10 -8 44 -10 56 -4C44 4 14 6 0 0z" transform="rotate(${i * 120 - 90})" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g><circle r="6" fill="${INK}"/></g><path d="M30 128l14 -40h30l14 40" fill="#C3CCDA" stroke="${INK}" stroke-width="3"/><path d="M50 88q4 -14 -4 -24q14 4 10 -18" stroke="#C3CCDA" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`,
  ex: [
    {
      id: 'hidro', t: 'Usina hidrelétrica', ico: () => ico(`<path d="M0 40H40V80H0z" fill="#3E8EF7"/><path d="M38 20H50L60 80H30z" fill="#C3CCDA" stroke="${INK}" stroke-width="2.5"/><circle cx="84" cy="66" r="10" fill="#FFC93C" stroke="${INK}" stroke-width="2.5"/><path d="M60 72H74" stroke="#3E8EF7" stroke-width="5"/>`),
      say: 'Monte a hidrelétrica: arraste cada peça para o lugar apagado dela.',
      h: ['Procure o desenho apagado de cada peça na cena.', 'A água desce da represa pelo cano e gira a turbina. A turbina gira o gerador.', 'Abra mais a comporta quando a cidade precisar de mais energia.'],
      run: A => hidro(A)
    },
    {
      id: 'eolica', t: 'Usina eólica', ico: () => ico(`<path d="M60 80V30" stroke="#8C98AD" stroke-width="5"/><g transform="translate(60 30)">${[0, 1, 2].map(i => `<path d="M0 0C6 -5 26 -6 34 -2C26 3 8 4 0 0z" transform="rotate(${i * 120 - 90})" fill="#fff" stroke="${INK}" stroke-width="2"/>`).join('')}</g><path d="M6 20h20M10 32h24M4 44h18" stroke="#3E8EF7" stroke-width="3" stroke-linecap="round"/>`),
      say: 'Monte a turbina eólica: arraste cada peça para o lugar apagado dela.',
      h: ['O vento gira as pás devagar. A caixa de engrenagens multiplica a velocidade para o gerador.', 'Vento forte demais? Gire as pás (ângulo) para pegar menos vento.', 'Na tempestade, pás em 90°: “em bandeira”, sem pegar vento.'],
      run: A => eolica(A)
    },
    {
      id: 'nuclear', t: 'Usina nuclear', ico: () => ico(`<path d="M10 80V44a26 26 0 0 1 52 0V80z" fill="#DDE4EE" stroke="${INK}" stroke-width="2.5"/><rect x="28" y="50" width="16" height="26" fill="#7BE07B" stroke="${INK}" stroke-width="2"/><path d="M76 80l6 -36h20l6 36z" fill="#C3CCDA" stroke="${INK}" stroke-width="2.5"/><path d="M92 40q-6 -10 2 -20" stroke="#C3CCDA" stroke-width="5" fill="none"/>`),
      say: 'Monte a usina nuclear: arraste cada peça para o lugar apagado dela.',
      h: ['O reator esquenta a água, que vira vapor com muita pressão.', 'O vapor gira a turbina e o gerador. Depois esfria no condensador e volta.', 'Barras de controle para baixo = menos calor. Para cima = mais calor.'],
      run: A => nuclear(A)
    },
    {
      id: 'fontes', t: 'De onde vem a energia?', ico: () => ico(`<text x="30" y="56" text-anchor="middle" font-size="32">☀️</text><text x="90" y="56" text-anchor="middle" font-size="32">⚡</text><path d="M48 44H72" stroke="${INK}" stroke-width="3"/>`),
      say: 'Ligue cada usina ao que faz ela funcionar.',
      h: ['Hidrelétrica usa a força da água que desce.', 'Nuclear usa o calor do urânio.', 'Termelétrica queima carvão ou gás para fazer vapor.'],
      run: A => SCI.E.match(A, {
        pairs: [
          { a: '💧 Água da represa', b: '🏞️ Hidrelétrica', why: 'A água desce, gira a turbina e o gerador.' },
          { a: '🌬️ Vento', b: '🌀 Eólica', why: 'O vento gira as pás.' },
          { a: '⚛️ Urânio', b: '☢️ Nuclear', why: 'O urânio esquenta a água e faz vapor.' },
          { a: '☀️ Luz do Sol', b: '🔆 Solar', why: 'A placa solar transforma luz em eletricidade.' },
          { a: '🔥 Carvão ou gás', b: '🏭 Termelétrica', why: 'Queima para ferver água e fazer vapor.' }
        ], no: 'Não combina. Pense: o que gira a turbina dessa usina?'
      })
    }
  ]
});

/* ------------------------------------------------------------------ */
/* hidrelétrica                                                        */
/* ------------------------------------------------------------------ */
function hidro(A) {
  const defs = `<linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD3FF"/><stop offset="1" stop-color="#EAF5FF"/></linearGradient>
    <linearGradient id="hWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C9BFA"/><stop offset="1" stop-color="#1F5FB8"/></linearGradient>
    <linearGradient id="hConc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#AEB9CB"/><stop offset=".5" stop-color="#DDE4EE"/><stop offset="1" stop-color="#C3CCDA"/></linearGradient>
    <linearGradient id="hEarth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C99A62"/><stop offset="1" stop-color="#9C6B3A"/></linearGradient>
    <linearGradient id="hRiver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4C9BFA"/><stop offset="1" stop-color="#9FD3FF"/></linearGradient>`;
  const bg = `<rect width="800" height="420" fill="url(#hSky)"/>${stars()}${sunMoon(560, 62)}
    ${cloud(0, 40, 1, 70, 10)}${cloud(0, 90, .7, 55, 35)}${cloud(0, 24, .55, 90, 60)}${bird(360, 70, 3)}${bird(390, 84, 9)}
    <path d="M0 170L70 100L130 150L210 80L300 160L380 112L470 168L560 120L660 170L760 128L800 150V260H0z" fill="#B8E0C8"/>
    <path d="M60 104l10 -4l10 8M200 84l10 -4l10 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M330 300Q420 210 520 250T800 240V370H330z" fill="#9FDDB9"/>
    ${[[350, 300], [372, 292], [520, 262], [545, 266], [600, 256], [630, 262]].map(([x, y], i) => tree(x, y, .9 + (i % 2) * .2)).join('')}
    <rect data-r="res" x="0" y="140" width="252" height="222" fill="url(#hWater)"/>
    <g data-r="rip">${[30, 90, 150, 200].map((x, i) => `<path class="rip" style="animation-delay:-${i * .7}s" d="M${x} 150q8 -4 16 0t16 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`).join('')}</g>
    <path d="M0 362H800V420H0z" fill="url(#hEarth)"/>
    <path d="M440 392Q520 384 600 392T800 390V420H428z" fill="url(#hRiver)"/>
    <path data-r="river" d="M470 404H800" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 26" opacity=".8"/>
    <g><rect x="388" y="262" width="118" height="120" fill="#EEF2F8" stroke="${INK}" stroke-width="3"/><rect x="396" y="270" width="102" height="104" fill="#F8FBFF"/><path d="M380 264H514L498 244H396z" fill="#8C98AD" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M396 330H498" stroke="#C9D3E3" stroke-width="3"/><path d="M400 278H494" stroke="#FFC93C" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<rect x="${404 + i * 24}" y="250" width="14" height="10" rx="2" fill="#9FD3FF" stroke="${INK}" stroke-width="1.5"/>`).join('')}</g>`;
  const parts = [
    { k: 'represa', t: 'Barragem', art: 'a barragem', box: [196, 76, 140, 288], why: 'A barragem segura a água: a represa fica alta e funda.',
      svg: `<path d="M230 100H274L332 362H198z" fill="url(#hConc)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>${[150, 200, 250, 300, 340].map(y => { const xl = 230 - (y - 100) * 32 / 262, xr = 274 + (y - 100) * 58 / 262; return `<path d="M${f1(xl + 3)} ${y}H${f1(xr - 3)}" stroke="#AEB9CB" stroke-width="2"/>`; }).join('')}<path d="M278 112L330 352" stroke="#fff" stroke-width="4" opacity=".6"/><rect x="224" y="90" width="56" height="12" rx="3" fill="#8C98AD" stroke="${INK}" stroke-width="2.5"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${228 + i * 12} 90v-7" stroke="${INK}" stroke-width="2"/>`).join('')}<path d="M226 83H278" stroke="${INK}" stroke-width="2"/>` },
    { k: 'cano', t: 'Cano e comporta', art: 'o cano', box: [194, 290, 232, 96], why: 'O cano leva a água lá do fundo da represa, com muita pressão.',
      svg: `<path d="M214 338L300 354L418 374" stroke="${INK}" stroke-width="24" fill="none" stroke-linejoin="round"/><path d="M214 338L300 354L418 374" stroke="#5A6684" stroke-width="18" fill="none" stroke-linejoin="round"/><path data-r="pipe" d="M214 338L300 354L418 374" stroke="#8FC4FF" stroke-width="8" fill="none" stroke-linejoin="round" stroke-dasharray="12 12" opacity="0"/><rect x="200" y="294" width="22" height="58" rx="4" fill="#8C98AD" stroke="${INK}" stroke-width="2.5"/>${[0, 1, 2, 3].map(i => `<path d="M${203 + i * 5} 318v30" stroke="${INK}" stroke-width="1.5"/>`).join('')}<rect data-r="gate" x="197" y="300" width="28" height="12" rx="2" fill="#E07A3F" stroke="${INK}" stroke-width="2"/>` },
    { k: 'turbina', t: 'Turbina', art: 'a turbina', box: [412, 340, 74, 58], why: 'A água bate nas pás da turbina e faz ela girar.',
      svg: `<path d="M452 384L462 396H482" stroke="#5A6684" stroke-width="12" fill="none"/><path data-r="out" d="M452 384L462 396H482" stroke="#8FC4FF" stroke-width="5" fill="none" stroke-dasharray="8 8" opacity="0"/><path d="M420 370a27 23 0 1 1 46 6l-7 -2a21 17 0 1 0 -32 -5z" fill="#8C98AD" stroke="${INK}" stroke-width="2.5"/><circle cx="446" cy="366" r="18" fill="#FFD45C" stroke="${INK}" stroke-width="2.5"/><g data-r="runner">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M446 366q8 -2 14 -10" transform="rotate(${i * 51.4} 446 366)" stroke="#C98F00" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join('')}</g><circle cx="446" cy="366" r="4" fill="${INK}"/>` },
    { k: 'gerador', t: 'Gerador', art: 'o gerador', box: [410, 282, 76, 64], why: 'A turbina gira o gerador, que faz eletricidade.',
      svg: `<rect x="443" y="318" width="6" height="32" fill="#5A6684" stroke="${INK}" stroke-width="1.5"/><rect x="414" y="286" width="66" height="34" rx="9" fill="#1FB39A" stroke="${INK}" stroke-width="2.5"/><circle cx="446" cy="303" r="13" fill="#0E7F6A" stroke="${INK}" stroke-width="2"/><g data-r="rotor">${[0, 1, 2, 3].map(i => `<rect x="442" y="292" width="8" height="8" rx="2" fill="#FFC93C" transform="rotate(${i * 90} 446 303)"/>`).join('')}</g><circle cx="446" cy="303" r="3" fill="${INK}"/><path data-r="spark" d="M472 290l-5 8h5l-4 8" stroke="#FFC93C" stroke-width="2.5" fill="none" stroke-linejoin="round" opacity="0"/>` },
    { k: 'linha', t: 'Torre e fios', art: 'a torre', box: [500, 140, 160, 226], why: 'O transformador e os fios levam a energia até a cidade.',
      svg: `<rect x="506" y="330" width="30" height="32" rx="3" fill="#8C98AD" stroke="${INK}" stroke-width="2.5"/>${[0, 1, 2].map(i => `<path d="M${511 + i * 9} 330v32" stroke="#5A6684" stroke-width="2"/>`).join('')}<path d="M488 300H506V330" stroke="${INK}" stroke-width="2.5" fill="none"/><path d="M576 362L587 160H597L608 362M582 260H603M579 310H606M584 210H600M580 330L604 270M606 330L582 270M583 250L601 200M601 250L583 200M565 172H619M570 190H614" stroke="#5A6684" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M521 330Q540 250 566 172M618 172Q660 230 700 250" stroke="${INK}" stroke-width="2" fill="none"/><path data-r="pulse" d="M521 330Q540 250 566 172M618 172Q660 230 700 250" stroke="#FFE27A" stroke-width="4" stroke-dasharray="3 22" fill="none" opacity="0" stroke-linecap="round"/>` }
  ];
  const R = [
    { d: 1, lv: 1, n: 0, say: 'Agora abra a comporta até o gerador ficar no verde (60 Hz).', done: 'Luz na cidade! A água desce, gira a turbina e o gerador.' },
    { d: 1.6, lv: 1, n: 1, say: 'Anoiteceu e todo mundo acendeu a luz! Precisa de mais água na turbina.', done: 'Mais água, mais energia para a noite!' },
    { d: 1, lv: .75, n: 0, say: 'Época de seca: a represa baixou e a pressão caiu. Ajuste de novo!', done: 'Com menos água na represa, precisa abrir mais a comporta.' }
  ].map(x => Object.assign(x, { enter: s => { s.nightT = x.n; s.lvT = x.lv; s.dem = x.d; }, ok: s => s.f >= 58 && s.f <= 62 && Math.abs(s.level - x.lv) < .02 }));
  MAQ.plant(A, {
    defs, bg, parts, fg: city(646, 362), rounds: R, state: { level: 1, lvT: 1, gate: 0, f: 0, ang: 0, dem: 1 },
    ready: 'Usina montada! Agora vamos fazer ela funcionar.',
    controls: `<label class="maq-spd" style="font-size:16px;font-weight:800;color:var(--ink2);max-width:440px"><span>🚪 Comporta</span><input type="range" id="gate" min="0" max="100" value="0"></label>`,
    gauges: [{ id: 'p', label: 'Pressão da água', svg: 1 }, { id: 'f', label: 'Gerador', svg: 1 }, { id: 'c', label: 'Cidade' }],
    setup: P => { const gi = q('#gate', P.ctl); gi.oninput = () => P.st.gate = gi.value / 100; },
    update: (P, dt) => {
      const s = P.st, b = s.built;
      s.level += (s.lvT - s.level) * Math.min(1, dt * .8);
      const water = b.represa && b.cano, fl = water ? s.gate : 0;
      const pw = b.turbina ? fl * Math.sqrt(s.level) * s.level * 2 : 0;
      s.f += (60 * pw / s.dem - s.f) * Math.min(1, dt * 1.2);
      s.ang += s.f * dt * 6;
      const top = 362 - (b.represa ? 222 * s.level : 30);
      P.set('res', 'y', f1(top)); P.set('res', 'height', f1(362 - top)); P.set('rip', 'transform', `translate(0 ${f1(top - 150)})`);
      P.set('gate', 'y', f1(300 - s.gate * 26));
      P.set('pipe', 'opacity', fl > .02 ? 1 : 0); P.flow('pipe', -s.t * 160 * fl);
      P.set('out', 'opacity', fl > .02 && b.turbina ? 1 : 0); P.flow('out', -s.t * 90 * fl);
      P.flow('river', -s.t * (20 + 60 * fl));
      P.rot('runner', s.ang, 446, 366); P.rot('rotor', b.gerador ? s.ang : 0, 446, 303);
      const on = b.gerador && b.linha && s.f > 30;
      P.set('spark', 'opacity', b.gerador && s.f > 30 ? (Math.sin(s.t * 20) > 0 ? 1 : .3) : 0);
      P.set('pulse', 'opacity', on ? 1 : 0); P.flow('pulse', -s.t * 60);
      const ok = s.f >= 58 && s.f <= 62;
      s.lit = !on ? 0 : ok || s.f > 62 ? 1 : clamp((s.f - 30) / 28, .1, .85);
      lightCity(P.R, s.lit, s.t);
      if (P.gauge) {
        P.gauge('p', Math.round(s.level * 100) + '%', s.level * .9);
        P.gauge('f', `${Math.round(s.f)} Hz`, (s.f - 40) / 40, [[.45, .55, '#1FB36B'], [.65, 1, '#E5484D']]);
        P.gauge('c', s.f > 66 ? '⚠️ rápido demais' : `${Math.round(s.lit * 100)}% acesa`);
      }
    }
  });
}

/* ------------------------------------------------------------------ */
/* eólica                                                              */
/* ------------------------------------------------------------------ */
function eolica(A) {
  const HX = 262, HY = 138;
  const farT = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0L-2 -150H2L4 0z" fill="#fff" stroke="#8C98AD" stroke-width="2"/><g data-r="far${i}">${[0, 1, 2].map(k => `<path d="M0 -150C6 -156 60 -156 70 -152C60 -146 8 -146 0 -150z" transform="rotate(${k * 120} 0 -150)" fill="#fff" stroke="#8C98AD" stroke-width="2"/>`).join('')}</g><circle cy="-150" r="5" fill="#C3CCDA"/></g>`;
  const defs = `<linearGradient id="eSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FC1FF"/><stop offset="1" stop-color="#E3F1FF"/></linearGradient>
    <linearGradient id="eTow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#DDE4EE"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#C3CCDA"/></linearGradient>
    <linearGradient id="eNac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#C9D3E3"/></linearGradient>`;
  const bg = `<rect width="800" height="420" fill="url(#eSky)"/>${stars()}${sunMoon(700, 60)}
    <g data-r="clouds">${[[40, 40, 1], [300, 80, .7], [520, 30, .9], [760, 70, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 20a18 18 0 0 1 22 -20a24 24 0 0 1 44 4a16 16 0 0 1 20 16z" fill="#fff" opacity=".92"/></g>`).join('')}</g>
    ${bird(420, 60, 2)}${bird(450, 76, 8)}
    <path d="M0 300Q160 230 330 280T640 250T800 262V420H0z" fill="#B8E0C8"/>
    ${farT(560, 262, .55, 1)}${farT(660, 250, .45, 2)}${farT(740, 262, .38, 3)}
    <path d="M0 380Q200 330 420 368T800 352V420H0z" fill="#8FD0A6"/>
    <g>${Array.from({ length: 14 }, (_, i) => `<path class="sway" style="animation-delay:-${i * .3}s" d="M${30 + i * 56} ${390 - (i % 3) * 4}q-3 -10 0 -16M${36 + i * 56} ${390 - (i % 3) * 4}q3 -8 0 -14" stroke="#3FB27F" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g>
    <g>${[0, 1, 2, 3, 4, 5].map(i => `<path data-r="streak" d="M0 ${70 + i * 46}q20 -8 40 0t40 0" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}</g>`;
  const top = `<g data-r="storm" opacity="0"><rect width="800" height="420" fill="#3A4256" opacity=".45"/><g class="rain">${Array.from({ length: 40 }, (_, i) => `<path d="M${(i * 41) % 800} ${(i * 67) % 400}l-8 18" stroke="#C9D3E3" stroke-width="2"/>`).join('')}</g></g>`;
  const blade = k => `<g data-r="blade" transform="rotate(${k * 120} ${HX} ${HY})"><path d="M${HX} ${HY}C${HX + 10} ${HY - 13} ${HX + 104} ${HY - 9} ${HX + 118} ${HY - 2}C${HX + 104} ${HY + 5} ${HX + 12} ${HY + 9} ${HX} ${HY}z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M${HX + 102} ${HY - 7}l15 4l-13 5z" fill="#EC4D6A"/></g>`;
  const parts = [
    { k: 'torre', t: 'Torre', art: 'a torre', box: [270, 160, 64, 230], why: 'A torre alta pega o vento mais forte lá em cima.',
      svg: `<ellipse cx="302" cy="384" rx="30" ry="6" fill="#8C98AD"/><path d="M290 384L295 160H309L314 384z" fill="url(#eTow)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M293 300H311M294 230H310" stroke="#C3CCDA" stroke-width="2"/><rect x="297" y="362" width="10" height="18" rx="2" fill="#8C98AD" stroke="${INK}" stroke-width="2"/>` },
    { k: 'caixa', t: 'Caixa de engrenagens', art: 'a caixa de engrenagens', box: [270, 110, 76, 56], why: 'As engrenagens fazem o giro lento das pás virar um giro rápido.',
      svg: `<path d="M272 122Q272 114 282 114H404Q416 114 418 126V152Q416 162 404 162H282Q272 162 272 154z" fill="url(#eNac)" stroke="${INK}" stroke-width="3"/><rect x="280" y="118" width="130" height="40" rx="8" fill="#F4F9FF" stroke="#AEB9CB" stroke-width="2"/><path d="M268 138H308" stroke="#5A6684" stroke-width="5"/><g data-r="gbig"><g transform="translate(314 138)">${gearSVG(2, .2)}</g></g><g data-r="gsmall"><g transform="translate(338 138)">${gearSVG(1, .2)}</g></g>` },
    { k: 'gerador', t: 'Gerador', art: 'o gerador', box: [350, 114, 62, 46], why: 'O gerador gira rápido e faz eletricidade.',
      svg: `<path d="M338 138H362" stroke="#5A6684" stroke-width="4"/><rect x="360" y="122" width="44" height="32" rx="6" fill="#1FB39A" stroke="${INK}" stroke-width="2.5"/><circle cx="382" cy="138" r="10" fill="#0E7F6A"/><g data-r="grot">${[0, 1, 2].map(i => `<rect x="380" y="129" width="4" height="8" fill="#FFC93C" transform="rotate(${i * 120} 382 138)"/>`).join('')}</g><path data-r="spark" d="M398 116l-4 7h4l-3 7" stroke="#FFC93C" stroke-width="2.5" fill="none" opacity="0"/>` },
    { k: 'pas', t: 'Pás', art: 'as pás', box: [140, 18, 244, 244], why: 'O vento empurra as pás e o rotor gira.',
      svg: `<g data-r="rotor">${[0, 1, 2].map(blade).join('')}</g><path d="M${HX - 16} ${HY}Q${HX - 14} ${HY - 13} ${HX + 4} ${HY - 13}V${HY + 13}Q${HX - 14} ${HY + 13} ${HX - 16} ${HY}z" fill="#C3CCDA" stroke="${INK}" stroke-width="2.5"/>` },
    { k: 'cabo', t: 'Cabo e transformador', art: 'o cabo', box: [300, 280, 250, 108], why: 'O cabo desce pela torre e leva a energia até as casas.',
      svg: `<path d="M302 162V372H352" stroke="#E07A3F" stroke-width="3.5" fill="none" stroke-dasharray="7 4"/><rect x="352" y="352" width="34" height="30" rx="3" fill="#8C98AD" stroke="${INK}" stroke-width="2.5"/>${[0, 1, 2].map(i => `<path d="M${357 + i * 10} 352v30" stroke="#5A6684" stroke-width="2"/>`).join('')}<path d="M386 362H420V300H430M520 300H536V320" stroke="${INK}" stroke-width="2" fill="none"/><path d="M430 300Q475 316 520 300" stroke="${INK}" stroke-width="2" fill="none"/><path d="M426 384V296M524 384V296" stroke="#8A5A2B" stroke-width="5"/><path data-r="pulse" d="M302 162V372H352M386 362H420V300H430Q475 316 520 300H536V320" stroke="#FFE27A" stroke-width="4" stroke-dasharray="3 22" fill="none" opacity="0" stroke-linecap="round"/>` }
  ];
  const R = [
    { w: 8, say: 'Agora escolha a caixa de engrenagens para o gerador girar perto de 1500 voltas por minuto.', done: 'Energia! A caixa ×100 faz o gerador girar 100 vezes mais rápido que as pás.', ok: s => s.gen >= 1400 && s.gen <= 1600 },
    { w: 11, say: 'O vento ficou forte! O gerador acelerou. Gire as pás para pegar menos vento.', done: 'Boa! Com as pás viradas, pegam menos vento.', ok: s => s.gen >= 1400 && s.gen <= 1600 },
    { w: 26, say: 'Tempestade! Proteja a turbina: deixe as pás “em bandeira” (90°) para ela parar.', done: 'Turbina protegida! Depois da tempestade ela volta a girar.', ok: s => s.pitch >= 85 && s.rpm < 2, hold: 1.2 }
  ].map(x => Object.assign(x, { enter: s => { s.windT = x.w; s.warn = false; } }));
  MAQ.plant(A, {
    defs, bg, parts, fg: city(640, 380), top, rounds: R, state: { wind: 7, windT: 7, pitch: 0, ratio: 0, rot: 0, rpm: 0, gen: 0, cx: 0, sx: 0 },
    ready: 'Turbina montada! Agora vamos fazer ela funcionar.',
    controls: `<span style="font-weight:800;color:var(--ink2)">⚙️ Caixa:</span><div class="maq-btns" id="rat">${[10, 50, 100].map(k => `<button class="ibtn" data-k="${k}">×${k}</button>`).join('')}</div><label class="maq-spd" style="font-size:16px;font-weight:800;color:var(--ink2);max-width:360px"><span>📐 Ângulo das pás</span><input type="range" id="pit" min="0" max="90" value="0"><output id="po">0°</output></label>`,
    gauges: [{ id: 'w', label: 'Vento' }, { id: 'r', label: 'Pás' }, { id: 'g', label: 'Gerador', svg: 1 }, { id: 'c', label: 'Casas' }],
    setup: P => {
      const s = P.st;
      qa('#rat button', P.ctl).forEach(b => b.onclick = () => { s.ratio = +b.dataset.k; sfx('click'); qa('#rat button', P.ctl).forEach(x => x.classList.toggle('on', x === b)); });
      const pi = q('#pit', P.ctl); pi.oninput = () => { s.pitch = +pi.value; q('#po', P.ctl).textContent = pi.value + '°'; };
    },
    update: (P, dt) => {
      const s = P.st, b = s.built;
      s.wind += (s.windT - s.wind) * Math.min(1, dt * 1.5);
      const target = b.pas ? s.wind * 1.875 * Math.cos(s.pitch * Math.PI / 180) : 0;
      s.rpm += (target - s.rpm) * Math.min(1, dt * 1.2);
      s.rot += s.rpm / 60 * 360 * dt;
      s.gen = b.caixa && b.gerador ? s.rpm * s.ratio : 0;
      // rotor (o ângulo deixa a pá mais fina) e turbinas do fundo
      P.rot('rotor', s.rot, HX, HY);
      const wdt = Math.max(.15, Math.cos(s.pitch * Math.PI / 180));
      (P.R.blade || []).forEach((e, k) => e.setAttribute('transform', `rotate(${k * 120} ${HX} ${HY}) translate(0 ${HY}) scale(1 ${f1(wdt)}) translate(0 ${-HY})`));
      [1, 2, 3].forEach(i => P.rot('far' + i, s.t * 60 * (.6 + i * .15) * s.wind / 8 + i * 40, 0, -150));
      // engrenagens da caixa (no desenho a pequena gira 2×) e gerador
      const gb = b.caixa ? s.rot : 0;
      P.rot('gbig', gb, 314, 138); P.rot('gsmall', 162 - 2 * gb, 338, 138);
      P.rot('grot', b.gerador ? s.rot * (s.ratio ? 8 : 0) : 0, 382, 138);
      // vento, nuvens e tempestade
      s.cx = (s.cx + s.wind * dt * 4) % 900; s.sx += s.wind * dt * 28;
      P.set('clouds', 'transform', `translate(${f1(s.cx - 100)} 0)`);
      (P.R.streak || []).forEach((p, i) => p.setAttribute('transform', `translate(${f1(((s.sx + i * 170) % 980) - 120)} 0)`));
      P.set('storm', 'opacity', f1(clamp((s.wind - 15) / 10, 0, 1)));
      const ok = s.gen >= 1400 && s.gen <= 1600, on = b.cabo && s.gen > 600;
      P.set('spark', 'opacity', s.gen > 600 ? (Math.sin(s.t * 20) > 0 ? 1 : .3) : 0);
      P.set('pulse', 'opacity', on ? 1 : 0); P.flow('pulse', -s.t * 60);
      const lit = !on ? 0 : ok || s.gen > 1600 ? 1 : clamp((s.gen - 600) / 800, .1, .85);
      lightCity(P.R, lit, s.t);
      if (s.round === 2 && s.rpm > 30 && !s.warn) { s.warn = true; A.say('Perigo! As pás giram rápido demais. Ângulo em 90°!', 'oops'); sfx('bad'); } // aviso, não erro: o vento sobe sozinho
      if (P.gauge) {
        P.gauge('w', `${Math.round(s.wind)} m/s ${s.wind > 20 ? '⛈️' : s.wind > 10 ? '💨' : '🍃'}`);
        P.gauge('r', `${Math.round(s.rpm)} voltas/min`);
        P.gauge('g', `${Math.round(s.gen)} voltas/min`, s.gen / 2400, [[1400 / 2400, 1600 / 2400, '#1FB36B'], [1900 / 2400, 1, '#E5484D']]);
        P.gauge('c', `${Math.round(lit * 100)}% acesas`);
      }
    }
  });
}

/* ------------------------------------------------------------------ */
/* nuclear                                                             */
/* ------------------------------------------------------------------ */
function nuclear(A) {
  const defs = `<linearGradient id="nSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD3FF"/><stop offset="1" stop-color="#EAF5FF"/></linearGradient>
    <linearGradient id="nConc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C3CCDA"/><stop offset=".5" stop-color="#EEF2F8"/><stop offset="1" stop-color="#AEB9CB"/></linearGradient>
    <linearGradient id="nTow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C3CCDA"/><stop offset=".45" stop-color="#F4F9FF"/><stop offset="1" stop-color="#AEB9CB"/></linearGradient>
    <clipPath id="nClip"><rect x="60" y="150" width="100" height="210"/></clipPath><radialGradient id="nGlow"><stop offset="0" stop-color="#7FE3FF" stop-opacity=".95"/><stop offset="1" stop-color="#3E8EF7" stop-opacity="0"/></radialGradient>`;
  const bg = `<rect width="800" height="420" fill="url(#nSky)"/>${stars()}${sunMoon(640, 56)}${cloud(0, 30, .9, 80, 20)}${cloud(0, 80, .6, 60, 50)}
    <path d="M0 250Q150 200 300 240T600 220T800 236V380H0z" fill="#B8E0C8"/>${[[606, 226], [626, 224], [700, 232], [722, 236]].map(([x, y]) => tree(x, y, .8)).join('')}
    <rect y="372" width="800" height="48" fill="#C9D3E3"/><path d="M520 398Q600 390 680 398T800 396V420H500z" fill="#6FB2FF"/><path data-r="river" d="M540 408H800" stroke="#fff" stroke-width="2.5" stroke-dasharray="12 24" opacity=".8"/>
    <path d="M26 372V214A118 118 0 0 1 262 214V372z" fill="url(#nConc)" stroke="${INK}" stroke-width="4"/><path d="M40 372V216A104 104 0 0 1 248 216V372z" fill="#F8FBFF" stroke="#C9D3E3" stroke-width="2"/>
    <rect x="292" y="196" width="250" height="176" fill="#EEF2F8" stroke="${INK}" stroke-width="3"/><rect x="300" y="204" width="234" height="160" fill="#F8FBFF"/><path d="M286 198H548L534 180H300z" fill="#8C98AD" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const parts = [
    { k: 'reator', t: 'Reator', art: 'o reator', box: [62, 146, 90, 220], why: 'No reator, o urânio esquenta a água.',
      svg: `<rect x="68" y="180" width="80" height="180" rx="34" fill="#5A6684" stroke="${INK}" stroke-width="3"/><rect x="78" y="204" width="60" height="146" rx="22" fill="#3E8EF7"/><ellipse data-r="glow" cx="108" cy="292" rx="40" ry="56" fill="url(#nGlow)" opacity="0"/>${[0, 1, 2, 3].map(i => `<rect data-r="fuel" x="${86 + i * 12}" y="262" width="8" height="70" rx="3" fill="#7BE07B" stroke="${INK}" stroke-width="1.2"/>`).join('')}<g clip-path="url(#nClip)"><g data-r="rods">${[0, 1, 2].map(i => `<path d="M${96 + i * 12} 40V140" stroke="#8C98AD" stroke-width="2"/><rect x="${93 + i * 12}" y="140" width="6" height="62" rx="1" fill="#2B3142"/>`).join('')}</g></g>${[0, 1, 2].map(i => `<rect x="${91 + i * 12}" y="150" width="10" height="22" rx="2" fill="#8C98AD" stroke="${INK}" stroke-width="1.5"/>`).join('')}${[0, 1, 2, 3, 4].map(i => `<circle data-r="bub" cx="${88 + i * 11}" cy="${250 - i * 9}" r="3" fill="#fff" opacity="0"/>`).join('')}` },
    { k: 'vapor', t: 'Gerador de vapor', art: 'o gerador de vapor', box: [146, 172, 96, 194], why: 'A água quente faz outra água virar vapor com pressão.',
      svg: `<path d="M148 230H190M148 320H190" stroke="#EC4D6A" stroke-width="10"/><path data-r="hot" d="M148 230H190M190 320H148" stroke="#FFB3BF" stroke-width="4" stroke-dasharray="8 8"/><circle cx="168" cy="320" r="12" fill="#C3CCDA" stroke="${INK}" stroke-width="2.5"/><g data-r="pump">${[0, 1, 2, 3].map(i => `<path d="M168 320l0 -9" transform="rotate(${i * 90} 168 320)" stroke="${INK}" stroke-width="3"/>`).join('')}</g><rect x="190" y="180" width="46" height="180" rx="22" fill="#C3CCDA" stroke="${INK}" stroke-width="3"/><path d="M200 330V230Q213 206 226 230V330" stroke="#EC4D6A" stroke-width="3" fill="none"/><path d="M204 330V236Q213 218 222 236V330" stroke="#EC4D6A" stroke-width="3" fill="none"/><g data-r="sgb" opacity="0">${[0, 1, 2].map(i => `<circle class="bubble" style="animation-delay:-${i * .6}s" cx="${204 + i * 9}" cy="300" r="3.5" fill="#fff"/>`).join('')}</g>` },
    { k: 'turbina', t: 'Turbina', art: 'a turbina', box: [304, 200, 116, 66], why: 'O vapor empurra as pás da turbina e ela gira.',
      svg: `<path d="M213 182V150H330V222" stroke="#AEB9CB" stroke-width="14" fill="none" stroke-linejoin="round"/><path data-r="steam" d="M213 182V150H330V222" stroke="#fff" stroke-width="7" fill="none" stroke-dasharray="10 10" stroke-linejoin="round" opacity="0"/><path d="M318 222L414 210V262L318 250z" fill="#FFD45C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${[0, 1, 2, 3, 4].map(i => { const x = 330 + i * 18, h = 12 + i * 2.5; return `<path data-r="tb" d="M${x} ${f1(236 - h)}V${f1(236 + h)}" stroke="#C98F00" stroke-width="5" stroke-dasharray="4 4"/>`; }).join('')}<path d="M318 236H414" stroke="${INK}" stroke-width="3"/>` },
    { k: 'gerador', t: 'Gerador', art: 'o gerador', box: [412, 206, 116, 58], why: 'A turbina gira o gerador: eletricidade!',
      svg: `<path d="M414 236H440" stroke="#5A6684" stroke-width="7"/><rect x="438" y="214" width="78" height="44" rx="10" fill="#1FB39A" stroke="${INK}" stroke-width="3"/>${[0, 1, 2, 3].map(i => `<path data-r="gs" d="M${450 + i * 16} 220V252" stroke="#0E7F6A" stroke-width="6" stroke-dasharray="5 5"/>`).join('')}<path data-r="spark" d="M520 212l-5 8h5l-4 8" stroke="#FFC93C" stroke-width="2.5" fill="none" opacity="0"/><path d="M516 236H560Q600 230 640 300" stroke="${INK}" stroke-width="2" fill="none"/>` },
    { k: 'condensador', t: 'Condensador', art: 'o condensador', box: [300, 270, 130, 90], why: 'O condensador esfria o vapor, que vira água de novo.',
      svg: `<path d="M366 262V282" stroke="#AEB9CB" stroke-width="10"/><rect x="312" y="282" width="110" height="52" rx="10" fill="#CFE9FF" stroke="${INK}" stroke-width="3"/>${[0, 1, 2].map(i => `<path d="M320 ${294 + i * 13}H414" stroke="#3E8EF7" stroke-width="4"/>`).join('')}<path d="M312 320H272V346H236" stroke="#3E8EF7" stroke-width="8" fill="none"/><path data-r="cold" d="M312 320H272V346H236" stroke="#CFE9FF" stroke-width="3" fill="none" stroke-dasharray="8 8"/>` },
    { k: 'torre', t: 'Torre de resfriamento', art: 'a torre', box: [430, 150, 160, 222], why: 'A torre joga no ar o calor que sobrou. A fumaça é só vapor de água.',
      svg: `<path d="M422 312H470V360H520" stroke="#3E8EF7" stroke-width="8" fill="none"/><path data-r="tflow" d="M422 312H470V360H520" stroke="#CFE9FF" stroke-width="3" fill="none" stroke-dasharray="8 8"/><path d="M514 372Q536 290 520 210H580Q564 290 586 372z" fill="url(#nTow)" stroke="${INK}" stroke-width="3"/><path d="M522 230H578M518 260H582" stroke="#C9D3E3" stroke-width="2"/><g data-r="plume" opacity="0">${[0, 1, 2, 3].map(i => `<circle class="puff" style="animation-delay:-${i}s" cx="550" cy="200" r="16" fill="#fff"/>`).join('')}</g>` }
  ];
  const R = [
    { d: 1, n: 0, say: 'Agora levante as barras de controle devagar até a pressão ficar no verde.', done: 'A cidade acendeu! O calor vira vapor, o vapor gira a turbina.', ok: s => s.P >= 60 && s.P <= 80, hold: 2.5 },
    { d: 1.5, n: 1, say: 'Anoiteceu: a cidade quer mais energia e a pressão caiu. Ajuste as barras!', done: 'Isso! Menos barras dentro do reator = mais calor e mais energia.', ok: s => s.P >= 60 && s.P <= 80, hold: 2.5 },
    { d: 1.5, n: 0, say: 'Hora da manutenção. Desligue o reator com segurança: barras todas para baixo.', done: 'Reator desligado com segurança. Ótimo trabalho, operador!', ok: s => s.rods >= .95 && s.P < 10, hold: 1 }
  ].map(x => Object.assign(x, { enter: s => { s.dem = x.d; s.nightT = x.n; } }));
  let ri = null;
  MAQ.plant(A, {
    defs, bg, parts, fg: city(680, 372), rounds: R, state: { rods: 1, heat: 0, P: 0, ang: 0, dem: 1, scram: 0 },
    ready: 'Usina montada! Agora vamos operar o reator.',
    controls: `<label class="maq-spd" style="font-size:16px;font-weight:800;color:var(--ink2);max-width:480px"><span>⬇️ Barras de controle</span><input type="range" id="rods" min="0" max="100" value="0"><span>⬆️</span></label>`,
    gauges: [{ id: 'h', label: 'Calor do reator', svg: 1 }, { id: 'p', label: 'Pressão do vapor', svg: 1 }, { id: 'c', label: 'Cidade' }],
    setup: P => { ri = q('#rods', P.ctl); ri.oninput = () => { if (!P.st.scram) P.st.rods = 1 - ri.value / 100; }; },
    update: (P, dt) => {
      const s = P.st, b = s.built;
      if (s.scram) { s.scram -= dt; s.rods = Math.min(1, s.rods + dt * 2); if (ri) ri.value = Math.round((1 - s.rods) * 100); if (s.scram <= 0) { s.scram = 0; if (ri) ri.disabled = false; } }
      s.heat += ((1 - s.rods) * 1.2 - s.heat) * Math.min(1, dt * .9);
      const loop = b.reator && b.vapor;
      s.P += ((loop ? 100 * s.heat / s.dem : 0) - s.P) * Math.min(1, dt * .8);
      const run = loop && b.turbina ? s.P : 0;
      s.ang += run * dt * .8;
      if (s.P > 92 && !s.scram && ri) { s.scram = 2.5; ri.disabled = true; A.bad('Pressão alta! O sistema de segurança baixou todas as barras. Tente de novo, mais devagar.'); }
      const h = clamp(s.heat / 1.2, 0, 1);
      P.set('rods', 'transform', `translate(0 ${f1(s.rods * 130)})`);
      P.set('fuel', 'fill', `rgb(${Math.round(123 + h * 120)},${Math.round(224 - h * 30)},${Math.round(123 - h * 90)})`);
      P.set('glow', 'opacity', f1(h * .9));
      (P.R.bub || []).forEach((e, i) => { const y = 340 - ((s.t * 40 * h + i * 22) % 110); e.setAttribute('cy', f1(y)); e.setAttribute('opacity', h > .1 ? .8 : 0); });
      P.flow('hot', -s.t * 40 * (loop ? .3 + h : 0)); P.rot('pump', loop ? s.t * 400 : 0, 168, 320);
      P.set('sgb', 'opacity', f1(clamp(s.P / 40, 0, 1)));
      P.flow('steam', -s.t * s.P * 1.4); P.set('steam', 'opacity', b.vapor && s.P > 8 ? 1 : 0);
      P.flow('tb', -s.ang * 6); P.flow('gs', b.gerador ? -s.ang * 6 : 0);
      const cool = b.condensador ? run / 80 : 0;
      P.flow('cold', -s.t * 50 * cool); P.flow('tflow', -s.t * 50 * (b.torre ? cool : 0)); P.flow('river', -s.t * (20 + 40 * cool));
      P.set('plume', 'opacity', f1(b.torre ? clamp(run / 60, 0, 1) : 0));
      const on = b.gerador && run > 25;
      P.set('spark', 'opacity', on ? (Math.sin(s.t * 20) > 0 ? 1 : .3) : 0);
      const lit = on ? clamp((run - 25) / 40, .1, 1) : 0;
      lightCity(P.R, lit, s.t);
      if (P.gauge) {
        P.gauge('h', Math.round(h * 100) + '%', h, [[.85, 1, '#E5484D']]);
        P.gauge('p', `${Math.round(s.P)} ${s.scram ? '🚨' : ''}`, s.P / 120, [[.5, 80 / 120, '#1FB36B'], [92 / 120, 1, '#E5484D']]);
        P.gauge('c', `${Math.round(lit * 100)}% acesa`);
      }
    }
  });
}
})();
