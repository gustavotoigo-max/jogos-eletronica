/* Oficina Faísca — Desafios da mente: Visão espacial (estilo Canguru de Matemática) */
(function () {
"use strict";
const { rnd, rpick, range, ico, emo, check, btn, COR, shape, isoCubes, flatView, q, qa, el, shuffle } = DES;
const { E } = SCI;
const strip = s => s.replace(/<svg[^>]*>|<\/svg>/g, '');

/* ---------- cubos ---------- */
// escada: as pilhas de trás nunca são mais baixas que as da frente (todas aparecem)
function stairs(nx, ny, top) {
  const h = range(nx).map(() => range(ny).map(() => 0));
  range(nx).forEach(x => range(ny).forEach(y => { const lim = Math.min(x ? h[x - 1][y] : top, y ? h[x][y - 1] : top); h[x][y] = x + y === 0 ? top : rnd(Math.max(0, lim - 2), lim); }));
  return h;
}
const numOpts = (c, lo = 1) => { const s = new Set([c]); const d = shuffle([-2, -1, 1, 2, 3]); for (const k of d) { if (s.size >= 4) break; if (c + k >= lo) s.add(c + k); } return [...s]; };

/* ---------- dado ---------- */
const pip = (v, x, y, s) => { const P = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] }[v] || []; return P.map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${s * .09}" fill="#1E2944"/>`).join(''); };
const SYM = ['★', '●', '▲', '■', '♥', '☀'];
function dieNet() {
  if (Math.random() < .5) return { cells: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], opp: [[0, 5], [1, 3], [2, 4]] };
  const a = rnd(0, 3), b = rnd(0, 3);
  return { cells: [[0, 1], [1, 1], [2, 1], [3, 1], [a, 0], [b, 2]], opp: [[0, 2], [1, 3], [4, 5]] };
}
const netSVG = (N, face, hl) => `<svg viewBox="-4 -4 ${4 * 60 + 8} ${3 * 60 + 8}" style="max-width:340px">${N.cells.map(([c, r], i) => `<rect x="${c * 60}" y="${r * 60}" width="60" height="60" rx="6" fill="${i === hl ? '#FFF6D8' : '#fff'}" stroke="#1E2944" stroke-width="3"/>${face(i, c * 60, r * 60)}`).join('')}</svg>`;

/* ---------- dobrar e furar ---------- */
const S = 120;
const holeSVG = (hs, o = {}) => {
  let shapeP = `<rect x="0" y="0" width="${S}" height="${S}" rx="4" fill="#FFFDF5" stroke="#1E2944" stroke-width="3"/>`;
  if (o.part) { // papel dobrado: contorno do papel inteiro tracejado e a parte que sobrou
    const p = { V: `M0 0H${S / 2}V${S}H0z`, H: `M0 0H${S}V${S / 2}H0z`, VH: `M0 0H${S / 2}V${S / 2}H0z`, D: `M0 0L${S} ${S}H0z` }[o.part];
    shapeP = `<rect x="0" y="0" width="${S}" height="${S}" fill="none" stroke="#B9C6D8" stroke-width="2" stroke-dasharray="5 5"/><path d="${p}" fill="#FFE08A" stroke="#1E2944" stroke-width="3" stroke-linejoin="round"/>`;
  }
  let fold = '';
  if (o.fold) fold = { V: `<path d="M${S / 2} -6V${S + 6}" stroke="#E5484D" stroke-width="3" stroke-dasharray="7 5"/><path d="M${S * .85} ${S * .3}q-20 -26 -48 -4" fill="none" stroke="#E5484D" stroke-width="3"/><path d="M${S * .45} ${S * .17}l4 12 9 -8" fill="#E5484D"/>`, H: `<path d="M-6 ${S / 2}H${S + 6}" stroke="#E5484D" stroke-width="3" stroke-dasharray="7 5"/><path d="M${S * .3} ${S * .85}q-26 -20 -4 -48" fill="none" stroke="#E5484D" stroke-width="3"/>`, D: `<path d="M-6 -6L${S + 6} ${S + 6}" stroke="#E5484D" stroke-width="3" stroke-dasharray="7 5"/><path d="M${S * .85} ${S * .4}q-10 -40 -45 -45" fill="none" stroke="#E5484D" stroke-width="3"/>` }[o.fold];
  return `<svg viewBox="-10 -10 ${S + 20} ${S + 20}" style="max-width:150px">${shapeP}${fold}${hs.map(([x, y]) => `<circle cx="${x * S}" cy="${y * S}" r="8" fill="#1E2944"/>`).join('')}</svg>`;
};
const key = hs => hs.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).sort().join(';');
function foldRound(kind) {
  const X = rpick([.15, .32]), Y = rpick([.15, .32, .62, .82]);
  let p, ok, wrong;
  if (kind === 'V') { p = [X, Y]; ok = [p, [1 - X, Y]]; wrong = [[p], [p, [X, 1 - Y]], [p, [1 - X, 1 - Y]], [p, [X + .5, Y]]]; }
  if (kind === 'H') { p = [Y, X]; ok = [p, [Y, 1 - X]]; wrong = [[p], [p, [1 - Y, X]], [p, [1 - Y, 1 - X]], [p, [Y, X + .5]]]; }
  if (kind === 'VH') { p = [X, rpick([.15, .32])]; const [x, y] = p; ok = [p, [1 - x, y], [x, 1 - y], [1 - x, 1 - y]]; wrong = [[p, [1 - x, y]], [p, [x + .5, y], [x, y + .5], [x + .5, y + .5]], [p, [x, 1 - y]], [p, [1 - x, 1 - y]]]; }
  if (kind === 'D') { const a = rpick([.15, .3, .45]), b = a + rpick([.25, .4]); p = [a, Math.min(.88, b)]; const [x, y] = p; ok = [p, [y, x]]; const far = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) > .19; wrong = [[p]].concat([[1 - y, 1 - x], [1 - x, y], [x, 1 - y], [1 - x, 1 - y]].filter(h => far(h, p) && far(h, [y, x])).map(h => [p, h])); }
  const seen = new Set([key(ok)]), opts = [ok];
  shuffle(wrong).forEach(w => { if (opts.length < 4 && !seen.has(key(w))) { seen.add(key(w)); opts.push(w); } });
  const part = kind, fold = kind === 'VH' ? 'V' : kind;
  const steps = kind === 'VH'
    ? `${holeSVG([], { fold: 'V' })}<span class="dz-big">➜</span>${holeSVG([], { part: 'V', fold: 'H' })}<span class="dz-big">➜</span>${holeSVG([p], { part: 'VH' })}`
    : `${holeSVG([], { fold })}<span class="dz-big">➜</span>${holeSVG([p], { part })}`;
  return { say: 'Dobrei o papel e furei. Como fica quando abro?', v: `<div class="dz-row">${steps}<span class="dz-big">➜ ?</span></div>`, o: opts.map(h => holeSVG(h)), a: 0, cols: 4, why: 'Cada dobra espelha o furo! ✂️' };
}

/* ---------- girar peças ---------- */
const PIECES = [[[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]], [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [2, 2]]];
const norm = P => { const mx = Math.min(...P.map(p => p[0])), my = Math.min(...P.map(p => p[1])); return P.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const pk = P => JSON.stringify(norm(P));
const rot = P => P.map(([x, y]) => [-y, x]);
const mir = P => P.map(([x, y]) => [-x, y]);
const rots = P => { const o = [P]; for (let i = 0; i < 3; i++) o.push(rot(o[o.length - 1])); return o; };
const pieceSVG = (P, c) => { P = norm(P); const w = Math.max(...P.map(p => p[0])) + 1, h = Math.max(...P.map(p => p[1])) + 1, s = 20; return `<svg viewBox="-3 -3 ${w * s + 6} ${h * s + 6}" style="max-height:96px">${P.map(([x, y]) => `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" rx="3" fill="${c}" stroke="#1E2944" stroke-width="2"/>`).join('')}</svg>`; };
function rotRound(i) {
  const P = PIECES[i], R = rots(P), M = rots(mir(P)), c = COR[rnd(0, 5)];
  const ok = rpick(R.slice(1).filter(x => pk(x) !== pk(P))), wrongs = [], seen = new Set(R.map(pk)); // a certa nunca é igualzinha ao modelo
  shuffle(M).forEach(m => { if (wrongs.length < 3 && !seen.has(pk(m))) { seen.add(pk(m)); wrongs.push(m); } });
  return { say: 'Qual é a <b>mesma peça</b>, só que girada? (sem virar do avesso)', v: `<div class="target" style="padding:14px 30px">${pieceSVG(P, c)}</div>`, o: [ok, ...wrongs].map(x => pieceSVG(x, c)), a: 0, cols: 4, why: 'Isso! As outras estão espelhadas. 🪞' };
}

/* ---------- vistas ---------- */
// no desenho, o cubo (x, y, z) some atrás de (x+k, y+k, z+k): essas construções não servem, porque a resposta dependeria de um cubo que não se vê
const hiddenCube = H => H.some((col, x) => col.some((h, y) => { for (let k = 1; x + k < H.length && y + k < col.length; k++) if (h && H[x + k][y + k] >= h + k) return true; return false; }));
function viewRound() {
  let H, f, s, m, t;
  do {
    H = range(3).map(() => range(3).map(() => rnd(0, 3))); H[0][0] = Math.max(1, H[0][0]);
    f = range(3).map(x => Math.max(...H[x])); s = range(3).map(y => Math.max(...H.map(c => c[y]))).reverse(); m = f.slice().reverse(); t = range(3).map(x => H[x].filter(v => v).length);
  } while (new Set([f, s, m, t].map(a => a.join())).size < 4 || f.includes(0) || hiddenCube(H));
  return { say: 'Como fica a construção vista de frente 👁️?', v: `<div style="max-width:300px;width:100%">${isoCubes(H, { eye: true })}</div>`, o: [f, s, m, t].map(a => flatView(a)), a: 0, cols: 4, why: 'De frente você vê a pilha mais alta de cada coluna! 👁️' };
}

/* ---------- engrenagens ---------- */
const gearPath = (R, n = 10) => { const r = R * .8; let d = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.PI / n; [[r, a - s * .55], [R, a - s * .35], [R, a + s * .35], [r, a + s * .55]].forEach(([rr, aa], k) => d += (i + k ? 'L' : 'M') + (rr * Math.cos(aa)).toFixed(1) + ' ' + (rr * Math.sin(aa)).toFixed(1)); } return d + 'z'; };
const GD = 88; // distância entre os eixos de duas engrenagens encostadas
const GN = 12; // dentes: com 12, o mesmo giro inicial (7,5°) encaixa dente com vão em qualquer vizinha das duas malhas, até na roda de 3
// direção de cada engrenagem (s = sentido da amarela) e o giro inicial que encaixa dente com vão
function gearDirs(G, s = 1, ph0 = Math.PI / GN / 2) {
  const n = G.g.length, N = GN, adj = range(n).map(i => range(n).filter(j => j !== i && Math.hypot(G.g[i][0] - G.g[j][0], G.g[i][1] - G.g[j][1]) < GD + 7));
  const d = Array(n).fill(0), ph = Array(n).fill(0), dist = Array(n).fill(0); d[0] = s; ph[0] = ph0; const Q = [0]; let lock = false;
  while (Q.length) {
    const i = Q.shift();
    adj[i].forEach(j => {
      if (!d[j]) { const th = Math.atan2(G.g[j][1] - G.g[i][1], G.g[j][0] - G.g[i][0]); d[j] = -d[i]; dist[j] = dist[i] + 1; ph[j] = 2 * th + Math.PI - ph[i] - Math.PI / N; Q.push(j); }
      else if (d[j] === d[i]) lock = true;
    });
  }
  return { d, lock, dist, edges: adj.reduce((a, x) => a + x.length, 0) / 2, ph: ph.map(a => a * 180 / Math.PI), s };
}
// sorteia um trem de n engrenagens numa malha quadrada ou de triângulos. lock: três em roda (trava) ou não.
// A amarela é a primeira; a roxa (ask) fica longe dela.
function gearTrain(n, lock) {
  for (let t = 0; t < 2000; t++) {
    const tri = lock || Math.random() < .5, nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].concat(tri ? [[1, -1], [-1, 1]] : []), cells = [[0, 0]];
    while (cells.length < n) { const [a, b] = rpick(cells), [da, db] = rpick(nb); if (!cells.some(c => c[0] === a + da && c[1] === b + db)) cells.push([a + da, b + db]); }
    const G = { g: cells.map(([a, b]) => tri ? [(a + b / 2) * GD, b * GD * Math.sqrt(3) / 2] : [a * GD, b * GD]) }, xs = G.g.map(p => p[0]), ys = G.g.map(p => p[1]);
    if (Math.max(...xs) - Math.min(...xs) > GD * 4.1 || Math.max(...ys) - Math.min(...ys) > GD * 2.1) continue;
    const D = gearDirs(G, Math.random() < .5 ? 1 : -1);
    if (D.lock !== lock) continue;
    const far = range(n).filter(i => i && (lock || n < 4 || D.dist[i] > 1));
    if (!far.length) continue;
    G.ask = rpick(far); G.box = [Math.min(...xs) - 58, Math.min(...ys) - 58, Math.max(...xs) - Math.min(...xs) + 116, Math.max(...ys) - Math.min(...ys) + 116];
    return { G, D };
  }
  return gearTrain(3, false);
}
const gearsSVG = (G, spin, D) => `<svg viewBox="${G.box.map(v => v.toFixed(1)).join(' ')}" class="big" style="max-width:${Math.round(G.box[2] * 1.28)}px">${G.g.map(([x, y], i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g><path transform="rotate(${D.ph[i].toFixed(2)})" d="${gearPath(46, GN)}" fill="${i === 0 ? '#FFC93C' : i === G.ask ? '#A68CF5' : '#C3CCDA'}" stroke="#1E2944" stroke-width="3" stroke-linejoin="round"/><path d="M0 -17V-31" stroke="#1E2944" stroke-width="4" stroke-linecap="round"/>${spin ? (D.lock ? `<animateTransform attributeName="transform" type="rotate" values="0;4;-4;0" dur=".25s" repeatCount="6"/>` : `<animateTransform attributeName="transform" type="rotate" from="0" to="${D.d[i] * 360}" dur="4s" repeatCount="indefinite"/>`) : ''}</g><circle r="${i === 0 || i === G.ask ? 16 : 11}" fill="#fff" stroke="#1E2944" stroke-width="3"/>${i === 0 ? `<text y="8" text-anchor="middle" font-size="24" font-family="Baloo 2" font-weight="800" fill="#E07A3F">${D.s > 0 ? '↻' : '↺'}</text>` : i === G.ask ? '<text y="8" text-anchor="middle" font-size="24" font-family="Baloo 2" font-weight="800" fill="#8E6CEF">?</text>' : ''}</g>`).join('')}</svg>`;

SCI.area({
  id: 'espaco', hub: 'des', name: 'Visão espacial', bg: '#EDE6FF',
  icon: () => `<svg viewBox="0 0 60 60">${strip(isoCubes([[2]], { w: 14, h: 8 })).replace(/^/, '<g transform="translate(30 36)">')}</g></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(90 70) scale(.9)">${strip(isoCubes([[3, 2, 1], [2, 1, 0], [1, 0, 0]]))}</g><g transform="translate(230 75)"><path d="${gearPath(36)}" fill="#FFC93C" stroke="#1E2944" stroke-width="3"/><circle r="9" fill="#fff" stroke="#1E2944" stroke-width="3"/></g></svg>`,
  ex: [
    {
      id: 'cubos', t: 'Conte os cubos', ico: () => `<svg viewBox="-60 -50 120 84">${strip(isoCubes([[2, 1], [1, 1]], { w: 16, h: 9 }))}</svg>`,
      h: ['Não esqueça os cubos escondidos embaixo!', 'Conte pilha por pilha: quantos cubos tem cada torre?', 'Some as torres.'],
      run: A => E.pick(A, { rounds: [[2, 3, 2], [3, 3, 3], [3, 3, 4], [3, 4, 4]].map(([nx, ny, t]) => { const H = stairs(nx, ny, t), c = H.flat().reduce((a, b) => a + b, 0), o = numOpts(c, 1); return { say: 'Quantos cubos tem aqui?', v: `<div style="max-width:340px;width:100%">${isoCubes(H)}</div>`, o: o.map(v => `<span class="dz-big">${v}</span>`), a: 0, cols: 4, why: `${c} cubos! 🧊` }; }) }, () => A.win())
    },
    {
      id: 'dado', t: 'Monte o dado', ico: () => ico(`${[[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].map(([c, r], i) => `<rect x="${24 + c * 18}" y="${10 + r * 22}" width="18" height="22" fill="#fff" stroke="#1E2944" stroke-width="2"/>${pip(i + 1, 24 + c * 18, 12 + r * 22, 18)}`).join('')}`),
      h: ['Imagine o papel dobrando para virar um cubo.', 'Duas faces que ficam separadas por uma face no meio (na mesma fila) são opostas.', 'No dado, faces opostas somam 7.'],
      run: A => {
        const rounds = [0, 1, 2, 3].map(k => {
          const N = dieNet();
          if (k < 2) {
            const pairs = shuffle([[1, 6], [2, 5], [3, 4]]), val = []; N.opp.forEach(([i, j], t) => { const [a, b] = Math.random() < .5 ? pairs[t] : pairs[t].slice().reverse(); val[i] = a; val[j] = b; });
            const [qi, qj] = rpick(N.opp), qf = Math.random() < .5 ? qi : qj, of = qf === qi ? qj : qi;
            const show = new Set([of]); shuffle(range(6).filter(i => i !== qf && i !== of)).slice(0, 2).forEach(i => show.add(i));
            const cand = range(6).map(i => i + 1).filter(v => ![...show].some(i => val[i] === v)), o = [val[qf], ...cand.filter(v => v !== val[qf])];
            return { say: 'No dado, lados opostos somam <b>7</b>. Qual número vai no <b>?</b>', v: netSVG(N, (i, x, y) => i === qf ? `<text x="${x + 30}" y="${y + 42}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="36" fill="#8E6CEF">?</text>` : show.has(i) ? pip(val[i], x + 4, y + 4, 52) : '', qf), o: o.map(v => `<svg viewBox="0 0 60 60" style="max-width:60px"><rect x="2" y="2" width="56" height="56" rx="8" fill="#fff" stroke="#1E2944" stroke-width="3"/>${pip(v, 4, 4, 52)}</svg>`), a: 0, cols: o.length, why: `${val[of]} + ${val[qf]} = 7 🎲` };
          }
          const sym = shuffle(SYM), [qi, qj] = rpick(N.opp), ask = Math.random() < .5 ? qi : qj, ans = ask === qi ? qj : qi;
          const o = [sym[ans], ...shuffle(range(6).filter(i => i !== ask && i !== ans)).slice(0, 3).map(i => sym[i])];
          return { say: `Montando o cubo, que símbolo fica <b>do lado oposto</b> ao ${sym[ask]}?`, v: netSVG(N, (i, x, y) => `<text x="${x + 30}" y="${y + 42}" text-anchor="middle" font-size="34" fill="${COR[i]}">${sym[i]}</text>`, ask), o: o.map(s => `<span style="font-size:42px">${s}</span>`), a: 0, cols: 4, why: `${sym[ask]} e ${sym[ans]} ficam opostos! 📦` };
        });
        E.pick(A, { rounds }, () => A.win());
      }
    },
    {
      id: 'dobrar', t: 'Dobra e fura', ico: () => `<svg viewBox="-10 -10 140 140">${strip(holeSVG([[.25, .3], [.75, .3]]))}</svg>`,
      h: ['Quando você abre a dobra, o furo aparece dos dois lados, como num espelho.', 'Duas dobras: o furo vira 4!', 'A linha vermelha é o espelho.'],
      run: A => E.pick(A, { rounds: ['V', 'H', 'VH', 'D'].map(foldRound) }, () => A.win())
    },
    {
      id: 'girar', t: 'Gire a peça', ico: () => `<svg viewBox="0 0 120 84"><g transform="translate(30 10)">${strip(pieceSVG(PIECES[2], '#8E6CEF'))}</g><text x="96" y="50" font-size="30" font-family="Baloo 2" font-weight="800" fill="#E07A3F">↻</text></svg>`,
      h: ['Imagine a peça de papel girando em cima da mesa.', 'Algumas peças estão viradas do avesso (espelhadas): essas não valem.', 'Procure o quadradinho que fica sozinho na ponta.'],
      run: A => E.pick(A, { rounds: shuffle(range(PIECES.length)).slice(0, 4).map(rotRound) }, () => A.win())
    },
    {
      id: 'vistas', t: 'Vista de frente', ico: () => `<svg viewBox="-70 -50 140 96">${strip(isoCubes([[2, 1], [1, 0]], { w: 16, h: 9, eye: true }))}</svg>`,
      h: ['Imagine que você está no lugar do 👁️.', 'De frente, uma pilha alta esconde as baixas que estão atrás dela.', 'Conte da esquerda para a direita.'],
      run: A => E.pick(A, { rounds: range(3).map(viewRound) }, () => A.win())
    },
    {
      id: 'engrenagens', t: 'Engrenagens', ico: () => `<svg viewBox="0 0 120 84"><g transform="translate(40 42)"><path d="${gearPath(26)}" fill="#FFC93C" stroke="#1E2944" stroke-width="2"/></g><g transform="translate(88 42)"><path transform="rotate(18)" d="${gearPath(26)}" fill="#C3CCDA" stroke="#1E2944" stroke-width="2"/></g></svg>`,
      h: ['Duas engrenagens encostadas giram para lados contrários.', 'Vá passando de uma para a outra: ↻ ↺ ↻ ↺…', 'Três engrenagens em roda travam. Quatro em roda giram!'],
      run: A => {
        // o trem muda a cada vez; travar (ou não) é sorteado em cada rodada, para a resposta não ter lugar marcado
        const rounds = [3, 4, 5, 6].map(n => { const { G, D } = gearTrain(n, Math.random() < 1 / 3), ans = D.lock ? 2 : D.d[G.ask] === 1 ? 0 : 1; return { say: `A amarela gira assim ${D.s > 0 ? '↻' : '↺'}. E a roxa <b>?</b>`, v: gearsSVG(G, false, D), o: ['<span class="dz-big">↻</span><small>horário</small>', '<span class="dz-big">↺</span><small>anti-horário</small>', '<span class="dz-big">🔒</span><small>travada</small>'], a: ans, keep: true, cols: 3, why: D.lock ? 'Travou! Em roda de 3, não dá para todas girarem. 🔒' : 'Isso! ⚙️', after: v => { v.innerHTML = gearsSVG(G, true, D); return 1600; }, wait: 1800 }; });
        E.pick(A, { rounds }, () => A.win());
      }
    }
  ]
});
})();
