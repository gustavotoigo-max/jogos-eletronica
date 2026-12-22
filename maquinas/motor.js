/* Oficina Faísca — Máquinas e usinas: tela, bloco na página inicial e o simulador de engrenagens,
   polias, correias e motor (MAQ.board). Usa o motor de ciencias/core.js (SCI.hub / SCI.area).
   As áreas ficam em engrenagens.js, polias.js, pressao.js e usinas.js.

   Modelo do simulador
   - Uma placa com furos (eixos) a cada U px. Engrenagens têm raio 1, 2 ou 3 casas (10, 20 e 30 dentes),
     então duas engrenagens se encaixam quando a distância entre os eixos é a soma dos raios.
   - Cada eixo tem duas camadas (trás e frente). Duas peças no mesmo eixo giram juntas (engrenagem dupla).
   - Polias se ligam com correia (mesmo sentido) ou correia cruzada (sentido contrário).
   - O motor tem velocidade ajustável e força limitada: a carga refletida no motor é
     carga × (velocidade da saída / velocidade do motor). Se passar da força do motor, ele para.
   - Os ângulos são calculados a partir do motor a cada quadro, então os dentes ficam sempre encaixados. */
(function () {
"use strict";
const { q, qa, el: hel, clamp } = SCI;
// cria elementos SVG (o el() comum cria HTML)
const el = html => { const t = document.createElement('template'); t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${html.trim()}</svg>`; return t.content.firstElementChild.firstElementChild; };

SCI.hub({ scr: 'maq', name: 'Máquinas e usinas', meta: 'Engrenagens, polias, motor e energia', cls: 't8', order: ['engr', 'polias', 'pressao', 'usinas'] });

const U = 40, TAU = Math.PI * 2, WMAX = TAU; // motor no máximo = 60 voltas por minuto
const GC = { 1: ['#FFD45C', '#C98F00'], 2: ['#6FB2FF', '#2563C9'], 3: ['#4FD8B0', '#13906E'] };
const PC = { 1: ['#FFA36B', '#C4581E'], 2: ['#FF7F96', '#C2304B'], 3: ['#B39CFF', '#6A4BC4'] };
const INK = '#1E2944';
const f1 = n => (+n).toFixed(1);
const rpmOf = w => Math.abs(w) / TAU * 60;

/* ------------------------------------------------------------------ */
/* desenhos                                                            */
/* ------------------------------------------------------------------ */
// engrenagem com N dentes e raio primitivo R (px); o dente 0 aponta para o ângulo 0
function gearPath(N, R) {
  const m = 2 * R / N, p = TAU / N, ra = R + m * .9, rr = R - 1.1 * m; let d = '';
  for (let k = 0; k < N; k++) {
    const c = k * p;
    [[rr, c - .5 * p], [rr, c - .29 * p], [ra, c - .15 * p], [ra, c + .15 * p], [rr, c + .29 * p]].forEach(([r, a], i) => d += (k || i ? 'L' : 'M') + f1(r * Math.cos(a)) + ' ' + f1(r * Math.sin(a)));
  }
  return d + 'Z';
}
function gearSVG(r, sc = 1) {
  const R = r * U * sc, [c, k] = GC[r];
  let holes = '';
  if (r > 1) for (let i = 0; i < 4 + (r - 2) * 2; i++) { const n = 4 + (r - 2) * 2, a = i / n * TAU + .4, rr = R * .52; holes += `<circle cx="${f1(rr * Math.cos(a))}" cy="${f1(rr * Math.sin(a))}" r="${f1(R * (r === 2 ? .2 : .17))}" fill="${k}" opacity=".45"/>`; }
  return `<path d="${gearPath(10 * r, R)}" fill="${c}" stroke="${INK}" stroke-width="${2 * sc}" stroke-linejoin="round"/><circle r="${f1(R * .78)}" fill="none" stroke="${k}" stroke-width="${1.5 * sc}" opacity=".5"/>${holes}<circle cx="${f1(R * .78)}" r="${f1(4 * sc)}" fill="${INK}"/><circle r="${f1(9 * sc)}" fill="#fff" stroke="${INK}" stroke-width="${2 * sc}"/>`;
}
function pulleySVG(r, sc = 1) {
  const R = r * U * sc, [c, k] = PC[r];
  let sp = ''; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; sp += `<path d="M${f1(Math.cos(a) * 9 * sc)} ${f1(Math.sin(a) * 9 * sc)}L${f1(Math.cos(a) * (R - 9 * sc))} ${f1(Math.sin(a) * (R - 9 * sc))}" stroke="${k}" stroke-width="${f1(Math.max(4, R * .14))}" stroke-linecap="round"/>`; }
  return `<circle r="${f1(R)}" fill="${k}" stroke="${INK}" stroke-width="${2 * sc}"/><circle r="${f1(R - 5 * sc)}" fill="${c}"/>${sp}<circle cx="${f1(R - 13 * sc)}" r="${f1(3.5 * sc)}" fill="${INK}"/><circle r="${f1(9 * sc)}" fill="#fff" stroke="${INK}" stroke-width="${2 * sc}"/>`;
}
const pieceSVG = (t, r, sc) => t === 'g' ? gearSVG(r, sc) : pulleySVG(r, sc);
const chipIcon = key => {
  if (key === 'belt' || key === 'xbelt') return `<svg viewBox="-34 -20 68 40"><circle cx="-20" r="11" fill="#FFA36B" stroke="${INK}" stroke-width="2"/><circle cx="20" r="11" fill="#FFA36B" stroke="${INK}" stroke-width="2"/>${key === 'belt' ? '<path d="M-20 -13H20M-20 13H20" stroke="#3A4256" stroke-width="5" stroke-linecap="round"/>' : '<path d="M-20 -13L20 13M-20 13L20 -13" stroke="#3A4256" stroke-width="5" stroke-linecap="round"/>'}</svg>`;
  const t = key[0], r = +key[1], sc = .34 + (3 - r) * .05;
  return `<svg viewBox="-50 -50 100 100"><g>${pieceSVG(t, r, sc * (r === 3 ? 1 : r === 2 ? 1.25 : 1.9))}</g></svg>`;
};
const CHIPNAME = { g1: 'Pequena', g2: 'Média', g3: 'Grande', p1: 'Polia pequena', p2: 'Polia média', p3: 'Polia grande', belt: 'Correia', xbelt: 'Correia cruzada' };

/* ------------------------------------------------------------------ */
/* aparelhos ligados aos eixos                                         */
/* ------------------------------------------------------------------ */
const DEV = {
  motor: {
    back: (d) => `<g><rect x="-34" y="-34" width="68" height="68" rx="14" fill="#3A4256" stroke="${INK}" stroke-width="3"/><rect x="-28" y="-28" width="56" height="56" rx="10" fill="#4C5670"/>${[-18, -6, 6, 18].map(y => `<path d="M-30 ${y}h-8" stroke="#8C98AD" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M-34 30 q-30 10 -40 34" stroke="#E5484D" stroke-width="4" fill="none"/><path d="M-30 34 q-24 14 -30 30" stroke="${INK}" stroke-width="4" fill="none"/><text x="0" y="-40" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="16" fill="${INK}">MOTOR</text></g>`,
    rot: () => `<circle r="8" fill="#C3CCDA" stroke="${INK}" stroke-width="2"/><path d="M-6 0h12" stroke="${INK}" stroke-width="3"/>`
  },
  gigante: {
    back: d => { const L = d.leg || d.R + 26; return `<path d="M0 0L${-L * .5} ${L}M0 0L${L * .5} ${L}M${-L * .7} ${L}H${L * .7}" stroke="#8C98AD" stroke-width="9" stroke-linecap="round"/>`; },
    rot: d => { let s = `<circle r="${d.R}" fill="none" stroke="#8E6CEF" stroke-width="7"/><circle r="${d.R * .62}" fill="none" stroke="#B39CFF" stroke-width="4"/>`; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s += `<path d="M0 0L${f1(d.R * Math.cos(a))} ${f1(d.R * Math.sin(a))}" stroke="#B39CFF" stroke-width="3"/>`; } return s; },
    extra: d => { let s = ''; for (let i = 0; i < 8; i++) s += `<g class="cab"><path d="M0 0v10" stroke="${INK}" stroke-width="2"/><rect x="-11" y="10" width="22" height="16" rx="5" fill="${['#EC4D6A', '#FFC93C', '#1FB36B', '#3E8EF7'][i % 4]}" stroke="${INK}" stroke-width="2"/></g>`; return s; }
  },
  pneu: {
    back: d => { const L = d.leg || d.R + 20; return `<path d="M0 0L0 ${L}M-24 ${L}H24" stroke="#8C98AD" stroke-width="10" stroke-linecap="round"/>`; },
    rot: d => { let s = `<circle r="${d.R}" fill="#2B3142" stroke="${INK}" stroke-width="3"/><circle r="${d.R - 14}" fill="#C3CCDA" stroke="${INK}" stroke-width="2"/>`; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s += `<path d="M0 0L${f1((d.R - 16) * Math.cos(a))} ${f1((d.R - 16) * Math.sin(a))}" stroke="#8C98AD" stroke-width="7" stroke-linecap="round"/>`; } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; s += `<path d="M${f1((d.R - 1) * Math.cos(a))} ${f1((d.R - 1) * Math.sin(a))}L${f1((d.R - 8) * Math.cos(a))} ${f1((d.R - 8) * Math.sin(a))}" stroke="#4C5670" stroke-width="4"/>`; } return s; }
  },
  fan: {
    back: d => { const L = d.leg || d.R + 30; return `<path d="M0 0L0 ${L}M-30 ${L}h60" stroke="#8C98AD" stroke-width="9" stroke-linecap="round"/>`; },
    rot: d => [0, 1, 2].map(i => `<ellipse cx="${d.R * .52}" rx="${d.R * .5}" ry="${d.R * .2}" transform="rotate(${i * 120})" fill="#9FD3FF" stroke="${INK}" stroke-width="2.5"/>`).join(''),
    extra: d => `<g class="wind" opacity="0">${[-30, 0, 30].map(y => `<path d="M${d.R + 14} ${y}q20 -8 40 0t40 0" stroke="#3E8EF7" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g>`
  },
  gen: {
    back: d => `<g><rect x="-36" y="-30" width="72" height="60" rx="12" fill="#1FB39A" stroke="${INK}" stroke-width="3"/><text x="0" y="-38" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="15" fill="${INK}">GERADOR</text><path d="M36 0h30v-56" stroke="${INK}" stroke-width="3" fill="none"/></g>`,
    rot: () => `<circle r="12" fill="#DDF5EF" stroke="${INK}" stroke-width="2"/><path d="M-10 0h20M0 -10v20" stroke="${INK}" stroke-width="2"/>`,
    extra: () => `<g transform="translate(66 -76)"><circle class="glow" r="34" fill="#FFE27A" opacity="0"/><path d="M-14 6a18 18 0 1 1 28 0l-4 10h-20z" class="bulb" fill="#F2F6FB" stroke="${INK}" stroke-width="3"/><rect x="-10" y="16" width="20" height="10" rx="3" fill="#8C98AD" stroke="${INK}" stroke-width="2"/></g>`
  },
  drum: {
    back: () => '',
    rot: d => `<circle r="${d.rd + 6}" fill="#B9824A" stroke="${INK}" stroke-width="2.5"/><circle r="${d.rd}" fill="#E0A76B" stroke="#8A5A2B" stroke-width="2"/><path d="M${-d.rd} 0H${d.rd}M0 ${-d.rd}V${d.rd}" stroke="#8A5A2B" stroke-width="3"/>`
  }
};

/* ------------------------------------------------------------------ */
/* MAQ.board(A, cfg)                                                   */
/* ------------------------------------------------------------------ */
/* cfg: W, H, grid {x0, y0, cols, rows, skip(i,j)}, scene (svg atrás), sceneFront,
        motor {i, j, piece:{t,r,layer} | null, dir, speed, dirCtl, speedCtl},
        devs [{kind:'gigante'|'pneu'|'fan'|'gen'|'drum', id, i, j, piece, ...}],
        tray {g1:2, p2:1, belt:1, ...}, pre [{t, r, i, j}] peças soltas já colocadas,
        check(S) -> true quando a meta está cumprida, hold (s), ok (frase), watch (id do aparelho cuja velocidade aparece),
        band [min, max] faixa verde de voltas/min do aparelho watch. */
const MAQ = window.MAQ = { U, TAU, gearSVG, pulleySVG, gearPath, rpmOf, INK };
MAQ.board = function (A, cfg) {
  const W = cfg.W || 800, H = cfg.H || 460, G = cfg.grid;
  const S = { cfg, axles: new Map(), pieces: [], belts: [], devs: [], tray: Object.assign({}, cfg.tray || {}), on: true, dir: (cfg.motor && cfg.motor.dir) || 1, speed: cfg.motor && cfg.motor.speed != null ? cfg.motor.speed : .6, wm: 0, jam: false, stall: false, tref: 0, t: 0, top: false };
  let pid = 0;
  const pos = (i, j) => [G.x0 + i * U, G.y0 + j * U];
  const key = (i, j) => i + ',' + j;
  const axle = (i, j) => { const k = key(i, j); let a = S.axles.get(k); if (!a) { const [x, y] = pos(i, j); a = { k, i, j, x, y, pcs: [], dev: null, phi: 0, k_: 0, hole: false }; S.axles.set(k, a); } return a; };
  for (let i = 0; i < G.cols; i++) for (let j = 0; j < G.rows; j++) if (!G.skip || !G.skip(i, j)) axle(i, j).hole = true;
  const addPiece = (a, t, r, layer, fixed) => { const p = { id: ++pid, t, r, ax: a, layer, fixed: !!fixed }; a.pcs.push(p); S.pieces.push(p); return p; };
  // motor e aparelhos
  const M = cfg.motor; const mAx = axle(M.i, M.j); mAx.hole = true; mAx.dev = { kind: 'motor', ax: mAx }; S.motorAx = mAx;
  if (M.piece) addPiece(mAx, M.piece.t, M.piece.r, M.piece.layer || 0, true);
  (cfg.devs || []).forEach(d0 => {
    const a = axle(d0.i, d0.j); a.hole = true;
    const d = Object.assign({ R: 60, rd: 14 }, d0, { ax: a, phiPrev: 0 }); a.dev = d; S.devs.push(d);
    if (d.piece) addPiece(a, d.piece.t, d.piece.r, d.piece.layer || 0, true);
    if (d.kind === 'drum') { d.L = d.L0; }
  });
  (cfg.pre || []).forEach(p => addPiece(axle(p.i, p.j), p.t, p.r, p.layer || 0, !!p.fixed));
  const dev = id => S.devs.find(d => d.id === id);
  S.dev = dev;

  /* ---------- tela ---------- */
  const st = A.st; st.innerHTML = '';
  st.classList.add('maq-stage');
  const wrap = st.appendChild(hel(`<div class="maq-wrap"><svg class="maq-svg" viewBox="0 0 ${W} ${H}"><defs><filter id="maqSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#1E2944" flood-opacity=".35"/></filter></defs><g class="bg"></g><g class="devb"></g><g class="L0"></g><g class="L1"></g><g class="devf"></g><g class="pins"></g><g class="fx"></g></svg><div class="maq-badge" hidden></div></div>`));
  const svg = q('svg', wrap), badge = q('.maq-badge', wrap);
  const gl = n => q('.' + n, svg);
  const panel = st.appendChild(hel(`<div class="maq-panel">
    <div class="maq-ctl">
      <button class="ibtn go maq-on"></button>
      ${M.dirCtl === false ? '' : `<div class="maq-dir"><button data-d="1" title="Sentido horário">↻</button><button data-d="-1" title="Sentido anti-horário">↺</button></div>`}
      ${M.speedCtl === false ? '' : `<label class="maq-spd"><span>🐢</span><input type="range" min="0" max="100" value="${Math.round(S.speed * 100)}"><span>🐇</span></label>`}
      <div class="maq-meter" title="Força que o motor está fazendo"><span>💪</span><i><b></b></i></div>
      <div class="maq-rpm" hidden></div>
    </div>
    <div class="maq-tray"></div>
  </div>`));
  const trayEl = q('.maq-tray', panel), onBtn = q('.maq-on', panel), meterB = q('.maq-meter b', panel), rpmEl = q('.maq-rpm', panel);
  const setOn = v => { S.on = v; onBtn.className = 'ibtn maq-on ' + (v ? 'stop' : 'go'); onBtn.innerHTML = v ? '⏸ Desligar' : '▶ Ligar'; };
  setOn(true);
  onBtn.onclick = () => { sfx('click'); setOn(!S.on); };
  const dirBtns = qa('.maq-dir button', panel);
  const setDir = d => { S.dir = d; dirBtns.forEach(b => b.classList.toggle('on', +b.dataset.d === d)); };
  dirBtns.forEach(b => b.onclick = () => { sfx('click'); setDir(+b.dataset.d); });
  setDir(S.dir);
  const spd = q('.maq-spd input', panel); if (spd) spd.oninput = () => { S.speed = spd.value / 100; };

  // fundo: cena, placa e furos
  const plate = () => {
    const xs = [], ys = []; S.axles.forEach(a => { if (a.hole && !a.dev) { xs.push(a.x); ys.push(a.y); } });
    if (!xs.length) return '';
    const x1 = Math.min(...xs) - U * .55, x2 = Math.max(...xs) + U * .55, y1 = Math.min(...ys) - U * .55, y2 = Math.max(...ys) + U * .55;
    let h = `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="18" fill="#E8EEF6" stroke="#C9D3E3" stroke-width="2"/>`;
    // furos em destaque (cfg.mark): um anel que pisca mostra onde a montagem continua
    (cfg.mark || []).forEach(m => { const [x, y] = pos(m.i, m.j); h += `<circle cx="${x}" cy="${y}" r="${(m.r || 1) * U + 17}" fill="#FFF3C4" stroke="#FFC93C" stroke-width="4" stroke-dasharray="10 7"><animate attributeName="opacity" values="1;.35;1" dur="1.6s" repeatCount="indefinite"/></circle>`; });
    S.axles.forEach(a => { if (a.hole) h += `<circle cx="${a.x}" cy="${a.y}" r="5" fill="#C9D3E3"/><circle cx="${a.x}" cy="${a.y + 1}" r="3" fill="#AEB9CB"/>`; });
    return h;
  };
  gl('bg').innerHTML = (cfg.scene || '') + plate();

  /* ---------- regras de encaixe ---------- */
  const outer = p => p.t === 'g' ? p.r + .12 : p.r;
  const dist = (a, b) => Math.hypot(a.i - b.i, a.j - b.j);
  // devolve a camada (0 trás, 1 frente) onde a peça cabe, ou -1
  function fit(t, r, a, only) {
    if (!a.hole || a.pcs.length >= 2) return -1;
    const me = { t, r }; let best = -1, bestM = -1;
    for (const layer of only != null ? [only] : [0, 1]) {
      if (a.pcs.some(p => p.layer === layer)) continue;
      let ok = true, mesh = 0;
      S.axles.forEach(b => {
        if (!ok || b === a || (!b.pcs.length && !b.dev)) return;
        const d = dist(a, b);
        if (d < outer(me) + .15) ok = false; // o eixo do vizinho atravessaria esta peça
        b.pcs.forEach(p => {
          if (d < outer(p) + .15) ok = false; // este eixo atravessaria a peça do vizinho
          if (p.layer !== layer) return;
          if (t === 'g' && p.t === 'g') { if (Math.abs(d - (r + p.r)) < .01) mesh++; else if (d < r + p.r + .24) ok = false; }
          else if (d < outer(me) + outer(p) - .01) ok = false;
        });
      });
      if (ok && mesh > bestM) { best = layer; bestM = mesh; }
    }
    return best;
  }

  /* ---------- ligações: engrenagens que se tocam, correias, eixos ---------- */
  let edges = [], order = [], comps = [];
  function connect() {
    edges = [];
    const ax = [...S.axles.values()].filter(a => a.pcs.length);
    for (let x = 0; x < ax.length; x++) for (let y = x + 1; y < ax.length; y++) {
      const a = ax[x], b = ax[y], d = dist(a, b);
      a.pcs.forEach(pa => b.pcs.forEach(pb => { if (pa.t === 'g' && pb.t === 'g' && pa.layer === pb.layer && Math.abs(d - pa.r - pb.r) < .01) edges.push({ t: 'm', a, b, pa, pb }); }));
    }
    S.belts.forEach(bl => edges.push({ t: 'b', a: bl.pa.ax, b: bl.pb.ax, pa: bl.pa, pb: bl.pb, cross: bl.cross, bl }));
    // percorre a partir do motor; depois as partes soltas (só para os dentes ficarem encaixados)
    S.axles.forEach(a => { a.seen = false; a.k_ = 0; a.eff = 1; a.driven = false; });
    order = []; S.jam = false; S.jamEdges = [];
    const walk = (root, driven) => {
      root.seen = true; root.k_ = 1; root.driven = driven; const queue = [root];
      while (queue.length) {
        const a = queue.shift();
        edges.forEach(e => {
          if (e.a !== a && e.b !== a) return;
          const fwd = e.a === a, b = fwd ? e.b : e.a, pf = fwd ? e.pa : e.pb, pt = fwd ? e.pb : e.pa;
          const ratio = e.t === 'm' ? -pf.r / pt.r : (e.cross ? -1 : 1) * pf.r / pt.r;
          const kb = a.k_ * ratio;
          if (b.seen) { if (Math.abs(b.k_ - kb) > 1e-6) { if (driven) S.jam = true; S.jamEdges.push(e); } return; }
          b.seen = true; b.k_ = kb; b.driven = driven; b.eff = a.eff * (e.t === 'm' ? .96 : .95);
          order.push({ a, b, e, pf, pt, fwd }); queue.push(b);
        });
      }
    };
    walk(S.motorAx, true);
    S.axles.forEach(a => { if (!a.seen && a.pcs.length) walk(a, false); });
    S.axles.forEach(a => { if (!a.driven) a.k_ = 0; });
  }
  // ângulo da peça de destino a partir da peça de origem (dentes sempre encaixados)
  function follow(o) {
    const { a, b, e, pf, pt } = o;
    if (e.t === 'm') {
      const th = Math.atan2(b.y - a.y, b.x - a.x), Nf = pf.r * 10, Nt = pt.r * 10;
      b.phi = th + Math.PI - Math.PI / Nt + (th - a.phi) * Nf / Nt;
    } else b.phi = (e.cross ? -1 : 1) * pf.r / pt.r * a.phi;
  }

  /* ---------- desenho ---------- */
  function draw() {
    gl('L0').innerHTML = ''; gl('L1').innerHTML = ''; gl('devb').innerHTML = ''; gl('devf').innerHTML = ''; gl('pins').innerHTML = '';
    // aparelhos
    [{ dev: S.motorAx.dev, ax: S.motorAx }].concat(S.devs.map(d => ({ dev: d, ax: d.ax }))).forEach(({ dev: d, ax: a }) => {
      const D = DEV[d.kind];
      const front = d.kind === 'drum';
      const g = el(`<g transform="translate(${a.x} ${a.y})">${D.back(d)}<g class="rot">${D.rot(d)}</g>${D.extra ? D.extra(d) : ''}</g>`);
      gl(front ? 'devf' : 'devb').appendChild(g);
      d.g = g; d.rotEl = q('.rot', g); d.cabs = qa('.cab', g);
      if (d.kind === 'drum') { d.rope = el(`<path fill="none" stroke="#8A5A2B" stroke-width="3.5" stroke-linecap="round"/>`); d.loadG = el(`<g>${d.loadSVG || `<rect x="-26" y="0" width="52" height="44" rx="6" fill="#E0A76B" stroke="${INK}" stroke-width="3"/><path d="M-26 0l52 44M26 0l-52 44" stroke="#B9824A" stroke-width="3"/>`}${d.kg ? `<text y="30" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="16" fill="${INK}" paint-order="stroke" stroke="#fff" stroke-width="4">${d.kg}</text>` : ''}</g>`); gl('devf').insertBefore(d.rope, g); gl('devf').insertBefore(d.loadG, g); if (d.sheave) gl('devf').appendChild(el(`<g transform="translate(${d.sheave.x} ${d.sheave.y})"><circle r="${d.sheave.r}" fill="#C3CCDA" stroke="${INK}" stroke-width="3"/><circle r="4" fill="${INK}"/></g>`)); }
    });
    // peças
    S.pieces.forEach(p => {
      const g = el(`<g class="pc ${p.fixed ? 'fixed' : ''} ly${p.layer}" data-id="${p.id}" transform="translate(${p.ax.x} ${p.ax.y})"><g class="rot">${pieceSVG(p.t, p.r, 1)}</g>${p.fixed ? '' : ''}</g>`);
      gl('L' + p.layer).appendChild(g); p.g = g; p.rotEl = q('.rot', g);
    });
    // correias (por cima das polias da mesma camada)
    S.belts.forEach(bl => {
      const a = bl.pa.ax, b = bl.pb.ax, r1 = bl.pa.r * U, r2 = bl.pb.r * U, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), al = Math.atan2(dy, dx);
      let P1, P2, Q1, Q2;
      if (!bl.cross) { const be = Math.acos((r1 - r2) / d); P1 = [a.x + r1 * Math.cos(al + be), a.y + r1 * Math.sin(al + be)]; P2 = [b.x + r2 * Math.cos(al + be), b.y + r2 * Math.sin(al + be)]; Q1 = [a.x + r1 * Math.cos(al - be), a.y + r1 * Math.sin(al - be)]; Q2 = [b.x + r2 * Math.cos(al - be), b.y + r2 * Math.sin(al - be)]; }
      else { const be = Math.acos(Math.min(1, (r1 + r2) / d)); P1 = [a.x + r1 * Math.cos(al + be), a.y + r1 * Math.sin(al + be)]; P2 = [b.x - r2 * Math.cos(al + be), b.y - r2 * Math.sin(al + be)]; Q1 = [a.x + r1 * Math.cos(al - be), a.y + r1 * Math.sin(al - be)]; Q2 = [b.x - r2 * Math.cos(al - be), b.y - r2 * Math.sin(al - be)]; }
      const path = `M${f1(P1[0])} ${f1(P1[1])}L${f1(P2[0])} ${f1(P2[1])}M${f1(Q1[0])} ${f1(Q1[1])}L${f1(Q2[0])} ${f1(Q2[1])}`;
      const g = el(`<g class="belt" data-b="${S.belts.indexOf(bl)}"><path d="${path}" stroke="transparent" stroke-width="18"/><circle cx="${a.x}" cy="${a.y}" r="${r1}" fill="none" stroke="#3A4256" stroke-width="7"/><circle cx="${b.x}" cy="${b.y}" r="${r2}" fill="none" stroke="#3A4256" stroke-width="7"/><path d="${path}" stroke="#3A4256" stroke-width="7" stroke-linecap="round"/><path class="dash" d="${path}" stroke="#8C98AD" stroke-width="2.5" stroke-dasharray="8 10"/><circle class="dash" cx="${a.x}" cy="${a.y}" r="${r1}" fill="none" stroke="#8C98AD" stroke-width="2.5" stroke-dasharray="8 10"/><circle class="dash" cx="${b.x}" cy="${b.y}" r="${r2}" fill="none" stroke="#8C98AD" stroke-width="2.5" stroke-dasharray="8 10"/></g>`);
      gl('L' + bl.pa.layer).appendChild(g); bl.g = g; bl.dash = qa('.dash', g);
    });
    // pinos dos eixos ocupados
    S.axles.forEach(a => { if (a.pcs.length || a.dev) gl('pins').appendChild(el(`<circle cx="${a.x}" cy="${a.y}" r="5" fill="${INK}"/>`)); });
    if (S.beltFrom) markBeltFrom();
  }
  function rebuild() { connect(); draw(); frame(0); S.mistakeShown = false; if (cfg.onChange) cfg.onChange(S); }
  S.rebuild = rebuild;

  /* ---------- bandeja ---------- */
  function renderTray() {
    const keys = Object.keys(S.tray);
    trayEl.innerHTML = keys.map(k => `<button class="maq-chip ${S.tray[k] ? '' : 'empty'} ${S.sel === k ? 'sel' : ''}" data-k="${k}" title="${CHIPNAME[k]}">${chipIcon(k)}<span class="nm">${CHIPNAME[k]}</span><b>${S.tray[k]}</b></button>`).join('') + (cfg.noClear ? '' : `<button class="maq-chip clr" title="Tirar todas as peças">🧹<span class="nm">Limpar</span></button>`);
  }
  const giveBack = p => { const k = p.t + p.r; S.tray[k] = (S.tray[k] || 0) + 1; };
  function removePiece(p, keepBelts) {
    p.ax.pcs = p.ax.pcs.filter(x => x !== p); S.pieces = S.pieces.filter(x => x !== p);
    S.belts.filter(b => b.pa === p || b.pb === p).forEach(b => removeBelt(b));
    if (S.beltFrom === p) S.beltFrom = null;
  }
  function removeBelt(b) { S.belts = S.belts.filter(x => x !== b); const k = b.cross ? 'xbelt' : 'belt'; S.tray[k] = (S.tray[k] || 0) + 1; }
  S.place = (k, i, j) => { const a = axle(i, j), L = fit(k[0], +k[1], a); if (L < 0) return false; addPiece(a, k[0], +k[1], L, false); return true; };

  /* ---------- arrastar e clicar ---------- */
  const toSvg = ev => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  const nearAxle = P => { let best = null, bd = U * .6; S.axles.forEach(a => { if (!a.hole) return; const d = Math.hypot(a.x - P.x, a.y - P.y); if (d < bd) { bd = d; best = a; } }); return best; };
  let ghost = null;
  const showGhost = (k, P) => {
    const a = nearAxle(P), L = a ? fit(k[0], +k[1], a) : -1, x = a ? a.x : P.x, y = a ? a.y : P.y;
    const R = +k[1] * U + (k[0] === 'g' ? 8 : 0);
    gl('fx').innerHTML = `<g transform="translate(${x} ${y})" opacity=".75" style="pointer-events:none">${pieceSVG(k[0], +k[1], 1)}${a ? `<circle r="${R + 4}" fill="none" stroke="${L >= 0 ? '#1FB36B' : '#E5484D'}" stroke-width="4" stroke-dasharray="${L >= 0 ? 'none' : '8 6'}"/>` : ''}</g>`;
    return { a, L };
  };
  const clearGhost = () => { gl('fx').innerHTML = ''; };
  function dropPiece(k, a) {
    if (!a) return false;
    const L = fit(k[0], +k[1], a);
    if (L < 0) { A.say(a.pcs.length >= 2 ? 'Esse eixo já tem duas peças.' : 'Não cabe aí: bateria em outra peça ou eixo. Tente outro furo!', 'oops'); sfx('bad'); return false; }
    addPiece(a, k[0], +k[1], L, false); S.tray[k]--; sfx('place'); renderTray(); rebuild(); return true;
  }
  // arrastar da bandeja
  A.on(trayEl, 'pointerdown', ev => {
    const c = ev.target.closest('.maq-chip'); if (!c) return;
    if (c.classList.contains('clr')) return;
    const k = c.dataset.k; if (!S.tray[k]) { sfx('bad'); return; }
    ev.preventDefault();
    const x0 = ev.clientX, y0 = ev.clientY; let moved = false, g = null;
    const mv = e => {
      if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) > 6) moved = true;
      if (!moved || k === 'belt' || k === 'xbelt') return;
      g = showGhost(k, toSvg(e));
    };
    const up = e => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      clearGhost();
      if (!moved) { // clique: escolhe a peça (depois clique num furo)
        S.sel = S.sel === k ? null : k; S.beltFrom = null; sfx('click'); renderTray(); draw();
        if (S.sel && (k === 'belt' || k === 'xbelt')) A.say('Agora clique em uma polia e depois na outra.');
        else if (S.sel) A.say('Agora clique num furo da placa.');
        return;
      }
      if (k === 'belt' || k === 'xbelt') { const P = toSvg(e), p = pieceAt(P, 'p'); if (p) { S.sel = k; S.beltFrom = p; renderTray(); draw(); A.say('Agora clique na outra polia.'); } return; }
      const P = toSvg(e), a = nearAxle(P);
      if (a) dropPiece(k, a);
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });
  A.on(trayEl, 'click', ev => {
    const c = ev.target.closest('.maq-chip.clr'); if (!c) return;
    S.pieces.filter(p => !p.fixed).forEach(p => { removePiece(p); giveBack(p); });
    S.belts.slice().forEach(removeBelt);
    S.sel = null; S.beltFrom = null; sfx('del'); renderTray(); rebuild();
  });
  const pieceAt = (P, t) => { // peça da frente primeiro; com t, só peças desse tipo (a correia procura a polia mesmo atrás de uma engrenagem)
    let hit = null;
    [1, 0].forEach(L => S.pieces.forEach(p => { if (!hit && p.layer === L && (!t || p.t === t) && Math.hypot(p.ax.x - P.x, p.ax.y - P.y) < p.r * U + 4) hit = p; }));
    return hit;
  };
  function markBeltFrom() { const p = S.beltFrom; if (p) gl('fx').innerHTML = `<circle cx="${p.ax.x}" cy="${p.ax.y}" r="${p.r * U + 8}" fill="none" stroke="#FFC93C" stroke-width="5" stroke-dasharray="10 6"/>`; }
  function beltClick(p) {
    const k = S.sel;
    if (p.t !== 'p') { A.say('A correia só vai em polia (a roda lisa com sulco).', 'oops'); sfx('bad'); return; }
    if (S.belts.some(b => b.pa === p || b.pb === p)) { A.say('Essa polia já tem correia.', 'oops'); sfx('bad'); return; }
    if (!S.beltFrom || S.beltFrom === p) { S.beltFrom = p; sfx('click'); draw(); A.say('Agora clique na outra polia.'); return; }
    const a = S.beltFrom;
    if (a.layer !== p.layer) { // tenta passar uma das polias para a camada da outra
      const move = (x, L) => { x.ax.pcs = x.ax.pcs.filter(y => y !== x); const ok = fit(x.t, x.r, x.ax, L) === L; x.ax.pcs.push(x); if (ok) x.layer = L; return ok; };
      if (!move(p, a.layer) && !move(a, p.layer)) { A.say('Não dá para ligar essas duas: uma está atrás e a outra na frente.', 'oops'); sfx('bad'); return; }
    }
    if (dist(a.ax, p.ax) < a.r + p.r + .3) { A.say('Estão muito perto! Afaste as polias.', 'oops'); sfx('bad'); return; }
    S.belts.push({ pa: a, pb: p, cross: k === 'xbelt' }); S.tray[k]--; S.beltFrom = null; if (!S.tray[k]) S.sel = null;
    sfx('wire'); clearGhost(); renderTray(); rebuild();
  }
  A.on(svg, 'pointerdown', ev => {
    const P0 = toSvg(ev), x0 = ev.clientX, y0 = ev.clientY;
    const beltG = ev.target.closest('.belt');
    let p = pieceAt(P0);
    if (beltG && !S.sel) { const b = S.belts[+beltG.dataset.b]; if (b) { removeBelt(b); sfx('del'); renderTray(); rebuild(); } return; }
    if (S.sel === 'belt' || S.sel === 'xbelt') { p = pieceAt(P0, 'p') || p; if (p) beltClick(p); return; }
    if (S.sel && S.tray[S.sel]) { const a = nearAxle(P0); if (a && dropPiece(S.sel, a)) { if (!S.tray[S.sel]) { S.sel = null; renderTray(); } } return; }
    if (!p) return;
    // peça fixa na frente de uma peça solta do mesmo eixo: quem a criança quer pegar é a solta de trás
    if (p.fixed) p = p.ax.pcs.find(x => !x.fixed) || p;
    ev.preventDefault();
    let moved = false; const k = p.t + p.r;
    const mv = e => {
      if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) > 6) {
        if (p.fixed) return;
        moved = true; removePiece(p); rebuild();
      }
      if (moved) showGhost(k, toSvg(e));
    };
    const up = e => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      clearGhost();
      if (!moved) {
        if (p.fixed) { A.say('Essa peça é fixa. Mexa nas outras!'); sfx('click'); return; }
        removePiece(p); giveBack(p); sfx('del'); renderTray(); rebuild(); return;
      }
      const a = nearAxle(toSvg(e)), L = a ? fit(k[0], +k[1], a) : -1;
      if (L >= 0) { addPiece(a, k[0], +k[1], L, false); sfx('place'); } else giveBack(p);
      renderTray(); rebuild();
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  });

  /* ---------- física ---------- */
  function load(d) { // força que o aparelho pede no próprio eixo (1 = força do motor)
    const w = d.ax.k_ * S.wm, rpm = rpmOf(w);
    if (d.kind === 'gigante') return d.w != null ? d.w : .2;
    if (d.kind === 'pneu') return d.w != null ? d.w : .12;
    if (d.kind === 'fan') return .02 + .06 * Math.pow(rpm / 180, 2);
    if (d.kind === 'gen') return .05 + .1 * rpm / 120;
    if (d.kind === 'drum') { const winding = Math.sign(S.dir) * Math.sign(d.ax.k_) === d.wind; return winding ? (d.L <= d.Lmin + .5 ? 9 : d.w) : 0; }
    return 0;
  }
  function frame(dt) {
    S.t += dt;
    // força refletida no motor
    let tref = 0;
    S.devs.forEach(d => { if (d.ax.driven && d.ax.k_) tref += load(d) * Math.abs(d.ax.k_) / d.ax.eff; });
    S.tref = tref;
    S.stall = S.on && !S.jam && tref >= 1 && S.speed > 0;
    const target = S.on && !S.jam && !S.stall ? S.dir * S.speed * WMAX * (1 - .35 * tref) : 0;
    S.wm += (target - S.wm) * Math.min(1, dt * 6);
    if (Math.abs(S.wm) < 1e-3 && !target) S.wm = 0;
    const m = S.motorAx;
    m.phi += S.wm * dt;
    const shake = (S.jam || S.stall) && S.on && S.speed > 0 ? Math.sin(S.t * 45) * .035 : 0;
    m.phi += shake; order.forEach(follow); m.phi -= shake;
    // aparelhos
    S.devs.forEach(d => {
      const dphi = d.ax.phi - d.phiPrev; d.phiPrev = d.ax.phi;
      d.rpm = d.ax.driven ? rpmOf(d.ax.k_ * S.wm) : 0; d.sgn = Math.sign(d.ax.k_ * S.wm);
      if (d.kind === 'drum' && dt) {
        const dL = -d.rd * (d.gain || 1) * dphi * d.wind;
        d.L = clamp(d.L + dL, d.Lmin, d.L0);
      }
    });
    // desenho
    S.pieces.forEach(p => p.rotEl && p.rotEl.setAttribute('transform', `rotate(${f1(p.ax.phi * 180 / Math.PI)})`));
    [m.dev].concat(S.devs).forEach(d => {
      if (!d.rotEl) return; const deg = d.ax.phi * 180 / Math.PI;
      d.rotEl.setAttribute('transform', `rotate(${f1(deg)})`);
      if (d.cabs && d.cabs.length) d.cabs.forEach((c, i) => { const a = d.ax.phi + i / d.cabs.length * TAU; c.setAttribute('transform', `translate(${f1(d.R * Math.cos(a))} ${f1(d.R * Math.sin(a))})`); });
      if (d.kind === 'fan') { const w = q('.wind', d.g); w && w.setAttribute('opacity', f1(clamp((d.rpm - 30) / 150, 0, 1))); }
      if (d.kind === 'gen') { const on = clamp(d.rpm / (d.need || 90), 0, 1); q('.glow', d.g).setAttribute('opacity', f1(on * .8)); q('.bulb', d.g).setAttribute('fill', on > .1 ? `rgb(255,${Math.round(240 - on * 40)},${Math.round(200 - on * 150)})` : '#F2F6FB'); }
      if (d.kind === 'drum') drawRope(d);
    });
    S.belts.forEach(bl => { const off = -bl.pa.ax.phi * bl.pa.r * U; bl.dash.forEach(x => x.setAttribute('stroke-dashoffset', f1(off))); });
    meterB.style.width = Math.round(clamp(S.tref, 0, 1) * 100) + '%';
    meterB.style.background = S.tref >= 1 ? '#E5484D' : S.tref > .7 ? '#FF8A3D' : '#1FB36B';
    // aviso
    let msg = '';
    if (S.jam && S.on) msg = '🔒 Travou! Engrenagens brigando.';
    else if (S.stall) msg = S.devs.some(d => d.kind === 'drum' && d.L <= d.Lmin + .5) ? '⛔ Chegou no topo!' : '😣 Pesado demais para o motor!';
    if (badge._m !== msg) { badge._m = msg; badge.hidden = !msg; badge.textContent = msg; }
    if (cfg.watch) { const d = dev(cfg.watch); if (d) { rpmEl.hidden = false; const v = Math.round(d.rpm); const band = cfg.band; const okb = band && v >= band[0] && v <= band[1]; rpmEl.innerHTML = `<span>${d.icon || '⚙️'}</span><b class="${band ? (okb ? 'ok' : 'no') : ''}">${v}</b><small>voltas por minuto${band ? `<br>meta: ${band[1] > 900 ? 'mais de ' + band[0] : band[0] + ' a ' + band[1]}` : ''}</small>`; } }
    if (cfg.tick) cfg.tick(S, dt);
  }
  function drawRope(d) {
    const a = d.ax, sh = d.sheave;
    let path, lx, ly;
    if (d.mode === 'drag') { // corda sai de baixo do tambor e vai na horizontal até o caixote
      const y = a.y + d.rd; lx = a.x + d.L; ly = y; path = `M${a.x} ${f1(y)}H${f1(lx)}`;
      d.loadG.setAttribute('transform', `translate(${f1(lx + 26)} ${f1(d.floor - 44)})`);
      d.pos = d.L;
    } else if (sh) { // tambor -> roldana -> carga pendurada
      const y0 = sh.y; lx = sh.x + sh.r; ly = y0 + d.L;
      path = `M${a.x} ${a.y - d.rd}L${sh.x} ${sh.y - sh.r}M${f1(lx)} ${y0}V${f1(ly)}`;
      d.loadG.setAttribute('transform', `translate(${f1(lx)} ${f1(ly)})`);
      d.pos = d.L;
    }
    d.rope.setAttribute('d', path);
  }
  S.liftFrac = d => (d.L0 - d.L) / (d.L0 - d.Lmin);

  /* ---------- meta ---------- */
  A.rounds(cfg.rounds || 1);
  const chk = cfg.check ? SCI.holdCheck(A, () => cfg.check(S), () => { if (cfg.done) cfg.done(S); else A.good(cfg.ok || 'Funcionou!'); }, cfg.hold || 1.2) : null;
  let jamWas = false, stallWas = false;
  A.loop(dt => {
    frame(dt); chk && chk(dt);
    // conta como erro só a primeira vez em cada montagem
    if (S.jam && S.on && !jamWas) { jamWas = true; if (!S.mistakeShown) { S.mistakeShown = true; if (cfg.jamMsg) { A.say(cfg.jamMsg, 'oops'); sfx('bad'); } /* máquina que já vem travada: é a demonstração, não um erro da criança */ else A.bad('Travou! Quando engrenagens formam um triângulo, uma quer girar para cada lado. Tire uma.'); } }
    if (!S.jam) jamWas = false;
    const stallLoad = S.stall && !S.devs.some(d => d.kind === 'drum' && d.L <= d.Lmin + .5);
    if (stallLoad && !stallWas) { stallWas = true; if (!S.mistakeShown) { S.mistakeShown = true; A.bad(cfg.stallMsg || 'O motor não aguenta! Faça a engrenagem pequena girar a grande: fica mais devagar, mas com mais força.'); } }
    if (!S.stall) stallWas = false;
  });
  renderTray(); rebuild();
  S.renderTray = renderTray;
  MAQ.last = S; // usado nos testes
  return S;
};

/* ------------------------------------------------------------------ */
/* cenas comuns                                                        */
/* ------------------------------------------------------------------ */
// cenário: céu, nuvens andando, morros, árvores e grama
MAQ.sky = (W, H, floor) => {
  const cl = (y, sc, dur, del) => `<g class="cloud" style="animation-duration:${dur}s;animation-delay:-${del}s"><g transform="translate(0 ${y}) scale(${sc})"><path d="M0 20a18 18 0 0 1 22 -20a24 24 0 0 1 44 4a16 16 0 0 1 20 16z" fill="#fff" opacity=".95"/></g></g>`;
  const tr = (x, s) => `<g transform="translate(${x} ${floor - 28}) scale(${s})"><rect x="-3" y="0" width="6" height="30" fill="#A87A4A"/><circle cy="-6" r="18" fill="#7FD3A4"/><circle cx="-10" cy="4" r="12" fill="#6CC796"/><circle cx="10" cy="2" r="13" fill="#8FDDB2"/></g>`;
  let g = ''; for (let x = 18; x < W; x += 47) g += `<path class="sway" style="animation-delay:-${(x % 7) * .3}s" d="M${x} ${floor + 10}q-2 -8 0 -13M${x + 5} ${floor + 10}q2 -6 0 -11" stroke="#6CC796" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  return `<defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE7FF"/><stop offset="1" stop-color="#F4F9FF"/></linearGradient><linearGradient id="grG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDEBCF"/><stop offset="1" stop-color="#9FDDB9"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#skyG)"/><circle cx="${W - 70}" cy="56" r="34" fill="#FFE27A" opacity=".35"/><circle cx="${W - 70}" cy="56" r="20" fill="#FFD45C"/>${cl(30, .9, 80, 10)}${cl(70, .6, 60, 40)}
  <path d="M0 ${floor - 40}Q${W * .2} ${floor - 110} ${W * .45} ${floor - 50}T${W} ${floor - 70}V${floor}H0z" fill="#DDF0E6"/>${tr(W * .78, .9)}${tr(W * .9, .7)}
  <rect y="${floor}" width="${W}" height="${H - floor}" fill="url(#grG)"/><path d="M0 ${floor}H${W}" stroke="#7FD3A4" stroke-width="4"/>${g}`;
};
// oficina mecânica (macaco hidráulico)
MAQ.garage = (W, H, floor) => `<defs><linearGradient id="gaW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF3F9"/><stop offset="1" stop-color="#DCE5F0"/></linearGradient><linearGradient id="gaF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C3CCDA"/><stop offset="1" stop-color="#9AA6BA"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8C98AD"/><stop offset=".45" stop-color="#E3EAF4"/><stop offset="1" stop-color="#7A869C"/></linearGradient><linearGradient id="oil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F5A300"/><stop offset=".5" stop-color="#FFD45C"/><stop offset="1" stop-color="#E09400"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#gaW)"/>${[60, 120, 180, 240, 300].map(y => `<path d="M0 ${y}H${W}" stroke="#D3DDEA" stroke-width="2"/>`).join('')}
  <g transform="translate(${W - 190} 40)"><rect width="160" height="100" rx="8" fill="#C99A62" stroke="${INK}" stroke-width="2.5"/>${[0, 1, 2, 3, 4, 5, 6].map(i => [0, 1, 2, 3].map(j => `<circle cx="${12 + i * 22}" cy="${12 + j * 25}" r="2" fill="#8A5A2B"/>`).join('')).join('')}<path d="M24 20v56M20 20h8" stroke="#5A6684" stroke-width="6" stroke-linecap="round"/><path d="M56 24l14 50" stroke="#E5484D" stroke-width="7" stroke-linecap="round"/><rect x="48" y="16" width="24" height="12" rx="3" fill="#5A6684"/><path d="M98 20v50" stroke="#5A6684" stroke-width="5"/><circle cx="98" cy="20" r="9" fill="none" stroke="#5A6684" stroke-width="5"/><path d="M130 22l0 44" stroke="#3E8EF7" stroke-width="8" stroke-linecap="round"/></g>
  <g transform="translate(24 60)"><rect width="140" height="8" fill="#8A5A2B"/><rect x="10" y="-30" width="22" height="30" rx="3" fill="#EC4D6A" stroke="${INK}" stroke-width="2"/><rect x="40" y="-24" width="18" height="24" rx="3" fill="#3E8EF7" stroke="${INK}" stroke-width="2"/><rect x="66" y="-34" width="26" height="34" rx="4" fill="#FFC93C" stroke="${INK}" stroke-width="2"/><rect x="100" y="-20" width="30" height="20" rx="3" fill="#1FB39A" stroke="${INK}" stroke-width="2"/></g>
  <rect y="${floor}" width="${W}" height="${H - floor}" fill="url(#gaF)"/><path d="M0 ${floor}H${W}" stroke="${INK}" stroke-width="3"/>${Array.from({ length: Math.ceil(W / 40) }, (_, i) => `<path d="M${i * 40} ${floor + 4}l20 0l-8 10h-20z" fill="${i % 2 ? '#FFC93C' : '#1E2944'}" opacity=".7"/>`).join('')}`;
// casa de máquinas com tijolos (máquina a vapor)
MAQ.brick = (W, H, floor) => `<defs><pattern id="brk" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="#F1D2B8"/><path d="M0 0.5H48M0 12.5H48M0.5 0V12M24.5 12V24" stroke="#E0B394" stroke-width="2"/></pattern><linearGradient id="boil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3EAF4"/><stop offset=".5" stop-color="#B9C4D4"/><stop offset="1" stop-color="#8C98AD"/></linearGradient><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9AE7C"/><stop offset="1" stop-color="#B98A55"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#brk)"/><g transform="translate(330 24)"><rect width="150" height="110" rx="10" fill="#9FD3FF" stroke="${INK}" stroke-width="4"/><path d="M75 0V110M0 55H150" stroke="${INK}" stroke-width="4"/><g class="cloud" style="animation-duration:40s"><path d="M-60 40a12 12 0 0 1 16 -14a16 16 0 0 1 30 4a10 10 0 0 1 12 10z" fill="#fff"/></g></g>
  <rect y="${floor}" width="${W}" height="${H - floor}" fill="url(#wood)"/>${Array.from({ length: Math.ceil(W / 90) }, (_, i) => `<path d="M${i * 90 + (i % 2) * 40} ${floor}v${H - floor}" stroke="#A87A4A" stroke-width="2"/>`).join('')}<path d="M0 ${floor}H${W}" stroke="#8A5A2B" stroke-width="4"/>`;
// canteiro de obras (talha)
MAQ.site = (W, H, floor) => `${MAQ.sky(W, H, floor)}<g opacity=".55">${[0, 1, 2].map(i => `<rect x="${W - 150}" y="${floor - 70 - i * 70}" width="130" height="8" fill="#FF8A3D"/>`).join('')}${[0, 1, 2].map(i => `<rect x="${W - 150 + i * 61}" y="${floor - 230}" width="8" height="230" fill="#FF8A3D"/>`).join('')}${[0, 1].map(i => `<path d="M${W - 142 + i * 61} ${floor - 70 - (i % 2) * 70}l53 -62" stroke="#FF8A3D" stroke-width="4"/>`).join('')}</g><rect x="40" y="${floor - 40}" width="70" height="40" fill="#C99A62" stroke="${INK}" stroke-width="2"/><path d="M40 ${floor - 20}H110M75 ${floor - 40}V${floor}" stroke="#8A5A2B" stroke-width="2"/><path d="M130 ${floor}l18 -30l18 30z" fill="#FF8A3D" stroke="${INK}" stroke-width="2"/><path d="M137 ${floor - 12}h22" stroke="#fff" stroke-width="4"/>`;
MAQ.goalLine = (x1, x2, y, t = '🚩') => `<path d="M${x1} ${y}H${x2}" stroke="#1FB36B" stroke-width="4" stroke-dasharray="10 8"/><text x="${x2 + 4}" y="${y + 10}" font-size="26">${t}</text>`;
MAQ.mast = (x, top, floor) => `<path d="M${x - 10} ${floor}L${x} ${top}L${x + 10} ${floor}" fill="none" stroke="#8C98AD" stroke-width="7" stroke-linejoin="round"/><path d="M${x - 7} ${floor - 40}H${x + 7}M${x - 5} ${floor - 100}H${x + 5}M${x - 3} ${(floor + top) / 2 - 40}H${x + 3}" stroke="#8C98AD" stroke-width="4"/>`;
MAQ.arrow = (x, y, cw, r = 30, col = '#1FB36B') => { const a0 = cw ? -2.4 : -.74, a1 = cw ? -.74 : -2.4, P = a => [x + r * Math.cos(a), y + r * Math.sin(a)], [x1, y1] = P(a0), [x2, y2] = P(a1), t = a1 + (cw ? Math.PI / 2 : -Math.PI / 2); return `<g><path d="M${f1(x1)} ${f1(y1)}A${r} ${r} 0 0 ${cw ? 1 : 0} ${f1(x2)} ${f1(y2)}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/><path d="M${f1(x2 + 10 * Math.cos(t))} ${f1(y2 + 10 * Math.sin(t))}l${f1(-14 * Math.cos(t) + 8 * Math.cos(t + Math.PI / 2))} ${f1(-14 * Math.sin(t) + 8 * Math.sin(t + Math.PI / 2))}l${f1(-16 * Math.cos(t + Math.PI / 2))} ${f1(-16 * Math.sin(t + Math.PI / 2))}z" fill="${col}"/></g>`; };
// mostrador meia-lua: v de 0 a 1; zonas [[de, até, cor]]
MAQ.gauge = (x, y, r, v, zones = []) => {
  const an = f => Math.PI + clamp(f, 0, 1) * Math.PI, pt = (f, rr) => [x + rr * Math.cos(an(f)), y + rr * Math.sin(an(f))];
  const arc = (a, b, rr) => { const [x0, y0] = pt(a, rr), [x1, y1] = pt(b, rr); return `M${f1(x0)} ${f1(y0)}A${rr} ${rr} 0 0 1 ${f1(x1)} ${f1(y1)}`; };
  const [nx, ny] = pt(v, r * .82);
  return `<path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z" fill="#fff" stroke="${INK}" stroke-width="3"/>${zones.map(([a, b, c]) => `<path d="${arc(a, b, r * .78)}" fill="none" stroke="${c}" stroke-width="${f1(r * .2)}"/>`).join('')}<path d="M${x} ${y}L${f1(nx)} ${f1(ny)}" stroke="#E5484D" stroke-width="${f1(Math.max(2.5, r * .09))}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${f1(r * .12)}" fill="${INK}"/>`;
};
MAQ.drum = (o) => Object.assign({ kind: 'drum', id: 'carga', rd: 14, wind: -1, w: 1 }, o);

// ícones pequenos para os cartões
MAQ.ico = inner => `<svg viewBox="0 0 120 84">${inner}</svg>`;

// arte do bloco na página inicial
window.addEventListener('load', () => {
  const Hh = SCI.hubs.maq, a = Hh && q('.art', Hh.tile); if (!a) return;
  const sc = .62, Rb = 2 * U * sc, Rs = 1 * U * sc;
  a.innerHTML = `<svg viewBox="0 0 300 150">
    <g transform="translate(70 78)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="12s" repeatCount="indefinite"/>${gearSVG(2, sc)}</g></g>
    <g transform="translate(${70 + Rb + Rs} 78)"><g><animateTransform attributeName="transform" type="rotate" from="${18}" to="${18 - 720}" dur="12s" repeatCount="indefinite"/>${gearSVG(1, sc)}</g></g>
    <g transform="translate(232 76)"><path d="M0 0L-10 62M0 0L10 62" stroke="#8C98AD" stroke-width="6" stroke-linecap="round"/><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="3s" repeatCount="indefinite"/>${[0, 1, 2].map(i => `<path d="M0 0C10 -8 40 -10 52 -4C42 4 12 6 0 0z" transform="rotate(${i * 120})" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g><circle r="6" fill="${INK}"/></g>
    <text x="232" y="146" text-anchor="middle" font-size="22">⚡</text></svg>`;
});
})();
