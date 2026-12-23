/* Oficina Faísca — Desafios da mente: mais dez desafios, que entram nas quatro áreas que já existem.
   Lógica: apague as luzes, moeda falsa, contas no quadrado. Computação: portas lógicas, máquina de ordenar, esconde-esconde.
   Espaço: mapa colorido, um traço só. Estratégia: jarras de água, rainhas em paz.
   Tudo é sorteado a cada vez e conferido por um resolvedor: sempre tem solução, e toda solução certa é aceita. */
(function () {
"use strict";
const { rnd, rpick, range, ico, check, btn, COR, q, qa, shuffle } = DES;
const INK = '#1E2944';
const add = (id, ...ex) => SCI.areas.find(a => a.id === id).ex.push(...ex);
const blink = (...els) => els.forEach(e => { if (!e) return; e.classList.remove('dz-hint'); void e.getBoundingClientRect(); e.classList.add('dz-hint'); });
const bits = m => { let c = 0; while (m) { c++; m &= m - 1; } return c; };
const T = (x, y, t, s = 22, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${s}" fill="${c}">${t}</text>`;

/* ------------------------------------------------------------------ */
/* apague as luzes                                                     */
/* ------------------------------------------------------------------ */
// k apertos sorteados a partir de tudo apagado: sempre dá para apagar de novo
function lightsGen(n, k) {
  const N = n * n, mask = range(N).map(i => { const c = i % n, r = (i - c) / n; let m = 1 << i; if (r) m |= 1 << (i - n); if (r < n - 1) m |= 1 << (i + n); if (c) m |= 1 << (i - 1); if (c < n - 1) m |= 1 << (i + 1); return m; });
  let st = 0; while (!st) shuffle(range(N)).slice(0, k).forEach(i => st ^= mask[i]);
  return { n, mask, st };
}
// o menor conjunto de apertos que apaga tudo (a ordem não importa, e apertar duas vezes não muda nada)
function lightsSolve(mask, st) {
  const N = mask.length, eff = new Uint16Array(1 << N); let best = 0, bc = 99;
  for (let m = 0; m < 1 << N; m++) { if (m) { const low = m & -m; eff[m] = eff[m ^ low] ^ mask[31 - Math.clz32(low)]; } if (eff[m] === st && bits(m) < bc) { bc = bits(m); best = m; } }
  return best;
}

/* ------------------------------------------------------------------ */
/* contas no quadrado (tipo KenKen)                                    */
/* ------------------------------------------------------------------ */
function kenGen(n, level) {
  const N = n * n, nb = c => { const x = c % n, y = (c - x) / n, o = []; if (x) o.push(c - 1); if (x < n - 1) o.push(c + 1); if (y) o.push(c - n); if (y < n - 1) o.push(c + n); return o; };
  const okCage = (cg, v) => { const a = cg.cells.map(c => v[c]), s = a.reduce((x, y) => x + y, 0), p = a.reduce((x, y) => x * y, 1), mx = Math.max(...a), mn = Math.min(...a); return cg.op === '+' ? s === cg.t : cg.op === '×' ? p === cg.t : cg.op === '−' ? mx - mn === cg.t : cg.op === '÷' ? mx === mn * cg.t : a[0] === cg.t; };
  const count = (cages, cage) => { // conta as soluções (para em 2)
    const v = new Array(N).fill(0), last = cages.map(g => Math.max(...g.cells)); let c = 0;
    const go = i => {
      if (i === N) { c++; return; } const x = i % n, y = (i - x) / n;
      for (let d = 1; d <= n && c < 2; d++) {
        let ok = true; for (let k = 1; k <= x && ok; k++) if (v[i - k] === d) ok = false; for (let k = 1; k <= y && ok; k++) if (v[i - k * n] === d) ok = false; if (!ok) continue;
        v[i] = d; const g = cage[i]; if (last[g] !== i || okCage(cages[g], v)) go(i + 1); v[i] = 0;
      }
    };
    go(0); return c;
  };
  let fall = null;
  for (let t = 0; t < 800; t++) {
    const rp = shuffle(range(n)), cp = shuffle(range(n)), sp = shuffle(range(n)), sol = range(N).map(i => sp[(rp[(i - i % n) / n] + cp[i % n]) % n] + 1);
    const cage = new Array(N).fill(-1), cages = [];
    shuffle(range(N)).forEach(i => {
      if (cage[i] >= 0) return; const cells = [i], want = rpick([[1, 2, 2], [1, 2, 2, 3], [2, 2, 3, 3]][level]); cage[i] = cages.length;
      while (cells.length < want) { const o = []; cells.forEach(c => nb(c).forEach(d => { if (cage[d] < 0) o.push(d); })); if (!o.length) break; const d = rpick(o); cage[d] = cages.length; cells.push(d); }
      cells.sort((a, b) => a - b); cages.push({ cells });
    });
    cages.forEach(g => {
      const a = g.cells.map(c => sol[c]), mx = Math.max(...a), mn = Math.min(...a);
      const ops = g.cells.length === 1 ? [''] : g.cells.length === 2 ? (level ? ['+', '−', '×', ...(level > 1 && mx % mn === 0 ? ['÷'] : [])] : ['+', '−']) : ['+', '×'];
      g.op = rpick(ops); g.t = g.op === '+' ? a.reduce((x, y) => x + y, 0) : g.op === '×' ? a.reduce((x, y) => x * y, 1) : g.op === '−' ? mx - mn : g.op === '÷' ? mx / mn : a[0];
    });
    if (count(cages, cage) !== 1) continue;
    const P = { n, sol, cage, cages, okCage, count: () => count(cages, cage) }; fall = fall || P;
    if (cages.filter(g => g.cells.length === 1).length <= [2, 2, 1][level]) return P;
  }
  return fall || kenGen(n, level);
}
const KCOL = ['#FFE6EA', '#E3F1FF', '#E6F8EE', '#FFF4D1', '#EFE8FF', '#FFEBDD'];

/* ------------------------------------------------------------------ */
/* portas lógicas                                                      */
/* ------------------------------------------------------------------ */
const GATE = { E: (a, b) => a && b, OU: (a, b) => a || b, XOR: (a, b) => a !== b, NE: (a, b) => !(a && b), NOU: (a, b) => !(a || b) };
const GNAME = { E: ['E', 'acende só com as duas ligadas'], OU: ['OU', 'acende com uma ou com as duas'], XOR: ['OU exclusivo', 'acende só com uma ligada'], NE: ['NÃO-E', 'apaga só com as duas ligadas'], NOU: ['NÃO-OU', 'acende só com as duas desligadas'] };
const gateEval = (x, v) => (x.k ? GATE[x.op](gateEval(x.k[0], v), gateEval(x.k[1], v)) : !!v[x.i]) !== !!x.not;
function gateGen(level) {
  const leaf = i => ({ i }), g = (a, b) => ({ op: rpick(['E', 'OU']), k: [a, b] });
  for (;;) {
    let root, n;
    if (level === 0) { n = 2; root = g(leaf(0), leaf(1)); }
    else if (level === 1) {
      n = 3; root = Math.random() < .5 ? g(g(leaf(0), leaf(1)), leaf(2)) : g(leaf(0), g(leaf(1), leaf(2)));
      const inner = root.k.find(x => x.k); root.op = inner.op === 'E' ? 'OU' : 'E'; rpick([...root.k, ...inner.k]).not = true;
    } else { n = 4; root = g(g(leaf(0), leaf(1)), g(leaf(2), leaf(3))); shuffle([...root.k, ...root.k[0].k, ...root.k[1].k]).slice(0, 2).forEach(x => x.not = true); }
    const all = range(1 << n).map(m => range(n).map(i => m >> i & 1)), on = all.filter(v => gateEval(root, v)).length;
    if (!on || on === all.length) continue;
    // a meta é o lado mais raro (acesa ou apagada): chutar não resolve
    const goal = on * 2 < all.length ? true : on * 2 > all.length ? false : Math.random() < .5, sat = goal ? on : all.length - on;
    if (level && sat * 8 > all.length * 3) continue;
    return { n, root, goal, sat, start: rpick(all.filter(v => gateEval(root, v) !== goal)) };
  }
}
function gateSVG(C) {
  const ys = range(C.n).map(i => 46 + i * 78), nodes = [];
  const lay = x => { x.id = nodes.length; nodes.push(x); if (!x.k) { x.h = 0; x.y = ys[x.i]; x.out = 104; return; } x.k.forEach(lay); x.h = 1 + Math.max(x.k[0].h, x.k[1].h); x.gx = 140 + x.h * 150; x.y = (x.k[0].y + x.k[1].y) / 2; x.out = x.gx + 34; };
  lay(C.root);
  const lampX = C.root.gx + 170, W = lampX + 70, H = C.n * 78 + 14;
  const nob = x => x.not ? `<g transform="translate(${x.out} ${x.y})"><path d="M0 -11L20 0L0 11z" fill="#FFD9DF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="25" cy="0" r="5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${T(12, -15, 'NÃO', 12, '#EC4D6A')}</g>` : '';
  const wire = (x, ex, ey) => `<path class="wire" data-n="${x.id}" d="M${x.out + (x.not ? 30 : 0)} ${x.y}H${ex - 24}V${ey}H${ex}"/>`;
  let s = wire(C.root, lampX - 24, C.root.y) + nob(C.root);
  const draw = x => {
    if (!x.k) { s += `<g class="sw" data-i="${x.i}" role="button" aria-label="chave ${'ABCD'[x.i]}">${T(18, x.y + 8, 'ABCD'[x.i], 24)}<rect x="40" y="${x.y - 18}" width="64" height="36" rx="18"/><circle cx="58" cy="${x.y}" r="12"/></g>`; return; }
    x.k.forEach((c, j) => { s += wire(c, x.gx - 26, x.y + (j ? 14 : -14)) + nob(c); draw(c); });
    const [fill, lab, d] = x.myst ? ['#E6DDFF', '?', 'M-34 -30H26a8 8 0 0 1 8 8V22a8 8 0 0 1 -8 8H-34z'] : x.op === 'E' ? ['#CFE4FF', 'E', 'M-34 -30H4A30 30 0 0 1 4 30H-34z'] : ['#D5F3E2', 'OU', 'M-36 -30Q-18 0 -36 30Q14 30 34 0Q14 -30 -36 -30z'];
    s += `<g transform="translate(${x.gx} ${x.y})"><path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${T(-4, 8, lab)}</g>`;
  };
  draw(C.root);
  s += `<g class="lamp" transform="translate(${lampX} ${C.root.y})"><circle class="glow" r="44" fill="#FFE27A"/><path d="M-9 22h18v14h-18z" fill="#8C98AD" stroke="${INK}" stroke-width="2.5"/><circle class="bulb" r="25" stroke="${INK}" stroke-width="3"/><path d="M-8 6q8 -15 16 0" fill="none" stroke="${INK}" stroke-width="2.5"/></g>`;
  return { svg: `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`, nodes, W };
}

/* ------------------------------------------------------------------ */
/* máquina de ordenar (rede de ordenação)                              */
/* ------------------------------------------------------------------ */
const netRun = (slots, v) => { v = v.slice(); slots.forEach(col => col.forEach((on, i) => { if (on && v[i] > v[i + 1]) [v[i], v[i + 1]] = [v[i + 1], v[i]]; })); return v; };
const perms = p => p.length <= 1 ? [p] : p.flatMap((x, i) => perms(p.filter((_, j) => j !== i)).map(r => [x, ...r]));
// uma entrada que a máquina não ordena (ou null, se ela ordena todas)
const netFail = (n, slots) => shuffle(perms(range(n).map(i => i + 1))).find(p => netRun(slots, p).some((x, i) => x !== i + 1)) || null;

/* ------------------------------------------------------------------ */
/* mapa colorido                                                       */
/* ------------------------------------------------------------------ */
function mapGen(W, H, k) {
  const N = W * H, nb = c => { const x = c % W, y = (c - x) / W, o = []; if (x) o.push(c - 1); if (x < W - 1) o.push(c + 1); if (y) o.push(c - W); if (y < H - 1) o.push(c + W); return o; };
  let fall = null;
  for (let t = 0; t < 400; t++) {
    const reg = new Array(N).fill(-1); shuffle(range(N)).slice(0, k).forEach((c, i) => reg[c] = i);
    for (let free = N - k; free;) { const c = rnd(0, N - 1); if (reg[c] < 0) continue; const o = nb(c).filter(d => reg[d] < 0); if (!o.length) continue; reg[rpick(o)] = reg[c]; free--; }
    const adj = range(k).map(() => new Set()); range(N).forEach(c => nb(c).forEach(d => { if (reg[c] !== reg[d]) adj[reg[c]].add(reg[d]); }));
    const can = m => { const col = new Array(k).fill(-1), go = i => { if (i === k) return true; for (let c = 0; c < m; c++) { if ([...adj[i]].some(j => col[j] === c)) continue; col[i] = c; if (go(i + 1)) return true; } col[i] = -1; return false; }; return go(0); };
    const M = { W, H, k, reg, adj, chrom: [1, 2, 3, 4].find(can), can }; fall = fall || M;
    if (M.chrom >= 3 && range(k).every(i => reg.filter(v => v === i).length >= 2)) return M;
  }
  return fall;
}

/* ------------------------------------------------------------------ */
/* um traço só                                                         */
/* ------------------------------------------------------------------ */
// sorteia um passeio que não repete linha: o desenho formado por ele sempre pode ser feito num traço só
function traceGen(W, H, L, needOdd) {
  const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  for (;;) {
    const used = new Set(); let cur = rnd(0, W * H - 1), n = 0;
    for (; n < L; n++) {
      const x = cur % W, y = (cur - x) / W, o = [];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const to = ny * W + nx; if (used.has(key(cur, to))) continue;
        if (dx && dy && used.has(key(y * W + nx, ny * W + x))) continue; // a outra diagonal do mesmo quadrado cruzaria esta
        o.push(to);
      }
      if (!o.length) break; const to = rpick(o); used.add(key(cur, to)); cur = to;
    }
    if (n < L) continue;
    const edges = [...used].map(k => k.split('-').map(Number)), deg = {}; edges.flat().forEach(v => deg[v] = (deg[v] || 0) + 1);
    const odd = Object.keys(deg).map(Number).filter(v => deg[v] % 2);
    if ((needOdd && odd.length !== 2) || Math.max(...Object.values(deg)) < 3) continue;
    return { W, H, edges, odd };
  }
}

/* ------------------------------------------------------------------ */
/* jarras de água                                                      */
/* ------------------------------------------------------------------ */
// menor sequência de jogadas até alguma jarra ter `goal` litros. f = encher, e = esvaziar, p = despejar na outra
function jugBfs(a, b, from, goal) {
  const key = s => s[0] * 32 + s[1], prev = new Map([[key(from), null]]), Q = [from];
  const moves = ([x, y]) => { const t = Math.min(x, b - y), u = Math.min(y, a - x); return [[[a, y], 'f0'], [[x, b], 'f1'], [[0, y], 'e0'], [[x, 0], 'e1'], [[x - t, y + t], 'p0'], [[x + u, y - u], 'p1']]; };
  while (Q.length) {
    const s = Q.shift();
    if (s[0] === goal || s[1] === goal) { const path = []; for (let p = prev.get(key(s)); p; p = prev.get(key(p.s))) path.unshift(p.m); return path; }
    for (const [nx, m] of moves(s)) if (!prev.has(key(nx))) { prev.set(key(nx), { s, m }); Q.push(nx); }
  }
  return null;
}
const JUGS = [[3, 5], [3, 7], [4, 7], [5, 7], [3, 8], [5, 8], [4, 9], [5, 9], [7, 9], [2, 5], [2, 7], [3, 4], [4, 5], [5, 6], [6, 7]];
function jugGen(level) {
  const [lo, hi] = [[2, 4], [5, 6], [7, 10]][level], all = [];
  JUGS.forEach(([a, b]) => { for (let t = 1; t < b; t++) { if (t === a) continue; const p = jugBfs(a, b, [0, 0], t); if (p && p.length >= lo && p.length <= hi) all.push({ a, b, t, best: p.length }); } });
  return rpick(all);
}

/* ------------------------------------------------------------------ */
/* rainhas em paz                                                      */
/* ------------------------------------------------------------------ */
function queenSols(n) { const out = [], col = []; const go = r => { if (r === n) { out.push(col.slice()); return; } for (let c = 0; c < n; c++) if (col.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr)) { col[r] = c; go(r + 1); col.length = r; } }; go(0); return out; }

DES.T = { lightsGen, lightsSolve, kenGen, gateGen, gateEval, netRun, netFail, mapGen, traceGen, jugBfs, jugGen, queenSols }; // usado nos testes

/* ================================================================== */
/* LÓGICA                                                              */
/* ================================================================== */
add('logica',
  {
    id: 'luzes', t: 'Apague as luzes', ico: () => ico(`<rect x="22" y="2" width="76" height="80" rx="14" fill="${INK}"/>` + range(9).map(i => `<circle cx="${36 + (i % 3) * 24}" cy="${18 + Math.floor(i / 3) * 24}" r="9" fill="${[1, 3, 4, 5, 7].includes(i) ? '#FFC93C' : '#3A4A72'}"/>`).join('')),
    h: ['Cada lâmpada troca ela mesma e as vizinhas de cima, de baixo e dos lados.', 'Apertar duas vezes a mesma lâmpada não muda nada. E a ordem dos apertos não importa!'],
    run: A => {
      const R = [[3, 2], [3, 4], [4, 5]]; A.rounds(R.length); let r = 0;
      const play = () => {
        const G = lightsGen(...R[r]), n = G.n, best = bits(lightsSolve(G.mask, G.st)); let st = G.st, moves = 0, over = false;
        A.say(r ? `Apague <b>todas</b>! Dá para fazer com <b>${best}</b> apertos.` : 'Cada lâmpada troca ela e as <b>vizinhas</b>. Apague <b>todas</b>!');
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-lights" style="--n:${n}">${range(n * n).map(i => `<button class="l" aria-label="lâmpada ${i + 1}">💡</button>`).join('')}</div><div class="dz-small">apertos: <b id="mv">0</b> · mínimo: <b>${best}</b></div></div>`;
        const L = qa('.dz-lights .l', A.st), draw = () => { L.forEach((b, i) => b.classList.toggle('on', !!(st >> i & 1))); q('#mv', A.st).textContent = moves; };
        A.hintFn = () => { if (A.hi < 2) return null; const m = lightsSolve(G.mask, st); blink(L[31 - Math.clz32(m & -m)]); return 'Aperte a lâmpada que está piscando.'; };
        L.forEach((b, i) => b.onclick = () => {
          if (A.busy || over) return; st ^= G.mask[i]; moves++; tone(300 + bits(st) * 40, .08, 'triangle', .08); draw();
          if (!st) { over = true; A.step(moves <= best ? `Tudo apagado com ${moves} apertos: o mínimo! 🌙` : `Tudo apagado! Você usou ${moves} apertos (dá com ${best}).`, () => { r++; play(); }, 1600); }
        });
        draw();
      };
      play();
    }
  },
  {
    id: 'moeda', t: 'Moeda falsa', ico: () => ico(`<path d="M60 16V70M40 72H80" stroke="#8C98AD" stroke-width="6" stroke-linecap="round"/><path d="M22 30L98 16" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M22 30V50M98 16V36" stroke="${INK}" stroke-width="2"/><path d="M6 50H38M82 36H114" stroke="#5A6684" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="40" r="8" fill="#FFC93C" stroke="#9A6B00" stroke-width="2"/><circle cx="98" cy="26" r="8" fill="#FFE9A6" stroke="#9A6B00" stroke-width="2"/>`),
    h: ['A moeda falsa é mais LEVE: o prato em que ela está sobe.', 'As moedas que ficam FORA da balança também contam: se os pratos ficam iguais, a falsa está fora!', 'Divida em 3 grupos iguais: um em cada prato e um fora.'],
    run: A => {
      const R = [[3, 1], [6, 2], [9, 2]]; A.rounds(R.length);
      let r = 0, n = 0, cand = [], where = [], left = 0, over = false, hist = [], Z = [], beam = null;
      A.hintFn = () => A.hi < 3 ? null : `Pelas pesagens, a falsa só pode ser: <b>${cand.map(i => i + 1).join(', ')}</b>.`;
      // tilt(1): o prato da esquerda sobe (é o mais leve)
      const tilt = k => { beam.style.transform = `rotate(${k * 6}deg)`; Z[1].style.transform = `translateY(${-k * 20}px)`; Z[2].style.transform = `translateY(${k * 20}px)`; };
      const draw = () => { Z.forEach((z, k) => z.innerHTML = range(n).filter(i => where[i] === k).map(i => `<button class="dz-coin" data-c="${i}">${i + 1}</button>`).join('')); q('#wl', A.st).textContent = left; q('#hs', A.st).innerHTML = hist.map(h => `<div class="r">${h}</div>`).join(''); };
      const answer = i => {
        if (cand.length === 1 && cand[0] === i) { over = true; A.step(`Isso! A moeda ${i + 1} é a falsa. 🕵️`, () => { r++; play(); }, 1600); }
        else if (!cand.includes(i)) A.bad(`A moeda ${i + 1} não pode ser: as pesagens já mostraram.`);
        else { over = true; A.bad(`Ainda não dá para ter certeza: podia ser a ${cand.find(x => x !== i) + 1} também. Vamos de novo!`); A.later(play, 2800); }
      };
      const weigh = () => {
        const L = range(n).filter(i => where[i] === 1), Rr = range(n).filter(i => where[i] === 2);
        if (!L.length || L.length !== Rr.length) { A.say('Ponha o <b>mesmo número</b> de moedas em cada prato.', 'oops'); return; }
        if (!left) { A.say('Acabaram as pesagens. Qual é a falsa?', 'oops'); return; }
        // a balança responde sempre do jeito que deixa mais moedas suspeitas: só o raciocínio certo vence, sorte não
        const opt = [[1, cand.filter(i => L.includes(i))], [-1, cand.filter(i => Rr.includes(i))], [0, cand.filter(i => !L.includes(i) && !Rr.includes(i))]], mx = Math.max(...opt.map(o => o[1].length)), [k, c] = rpick(opt.filter(o => o[1].length === mx));
        cand = c; left--; tilt(k); sfx('flip');
        hist.push(`<b>${L.map(i => i + 1).join(' ')}</b> ⚖️ <b>${Rr.map(i => i + 1).join(' ')}</b> → ${k ? `o prato da ${k > 0 ? 'esquerda' : 'direita'} subiu` : 'ficaram iguais'}`); draw();
        A.say(k ? `O prato da <b>${k > 0 ? 'esquerda' : 'direita'}</b> subiu: ele é mais leve!` : 'Os pratos ficaram <b>iguais</b>. Onde está a falsa?');
        if (!left && cand.length > 1) { over = true; A.later(() => { A.bad(`Acabaram as pesagens e ainda há ${cand.length} moedas suspeitas. Vamos de novo!`); A.later(play, 2800); }, 1600); }
      };
      A.on(A.st, 'click', ev => {
        if (A.busy || over) return; const c = ev.target.closest('[data-c]'), a = ev.target.closest('[data-a]');
        if (c) { where[+c.dataset.c] = (where[+c.dataset.c] + 1) % 3; tilt(0); sfx('click'); draw(); } else if (a) answer(+a.dataset.a); else if (ev.target.closest('.dz-btn')) weigh();
      });
      const play = () => {
        [n, left] = R[r]; cand = range(n); where = range(n).map(() => 0); over = false; hist = [];
        A.say(`Uma moeda é falsa: ela é <b>mais leve</b>. Descubra qual com ${left === 1 ? '<b>1 pesagem</b> só' : `<b>${left} pesagens</b>`}!`);
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-scale"><svg viewBox="0 0 600 96"><path d="M300 28V90M250 91H350" stroke="#8C98AD" stroke-width="10" stroke-linecap="round"/><g class="beam"><path d="M70 30H530" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M70 30V96M530 30V96" stroke="${INK}" stroke-width="3"/></g><circle cx="300" cy="30" r="9" fill="#FFC93C" stroke="${INK}" stroke-width="3"/></svg><div class="pans"><div class="pan" id="pL"></div><div class="pan" id="pR"></div></div></div>
          <div class="dz-small">toque na moeda: prato da esquerda → prato da direita → mesa</div><div class="dz-row dz-table" id="tb"></div>
          <div class="dz-row">${btn('⚖️ Pesar', 'primary')}<span class="dz-small">pesagens que restam: <b id="wl"></b></span></div><div class="dz-hist" id="hs"></div>
          <div class="dz-row"><span class="dz-small">A falsa é a:</span>${range(n).map(i => `<button class="dz-coin sm" data-a="${i}">${i + 1}</button>`).join('')}</div></div>`;
        Z = [q('#tb', A.st), q('#pL', A.st), q('#pR', A.st)]; beam = q('.beam', A.st); draw();
      };
      play();
    }
  },
  {
    id: 'kenken', t: 'Contas no quadrado', ico: () => ico(`<rect x="24" y="6" width="72" height="72" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M24 30H72M48 30V78M72 6V54H96" fill="none" stroke="${INK}" stroke-width="3"/><rect x="26" y="8" width="44" height="20" fill="#FFE6EA"/><rect x="50" y="56" width="44" height="20" fill="#E6F8EE"/>${T(36, 23, '5+', 13, '#5A6684')}${T(84, 22, '2', 15)}${T(60, 71, '3×', 13, '#5A6684')}`),
    h: ['Comece pelas áreas de uma casa só: o número já está dado.', 'O número pequeno é o resultado da conta: 5+ quer dizer que os números da área somam 5.', 'Não pode repetir número na linha nem na coluna.'],
    run: A => {
      const R = [[3, 0], [4, 1], [4, 2]]; A.rounds(R.length); let r = 0, cur = 1, pal = [];
      A.on(document, 'keydown', e => { const k = +e.key; if (k >= 1 && k <= pal.length) pal[k - 1].click(); });
      const play = () => {
        const [n, lv] = R[r], K = kenGen(n, lv), N = n * n, g = new Array(N).fill(0), line = (i, j) => j % n === i % n || (j - j % n) === (i - i % n), tint = []; let over = false; cur = 1;
        K.cages.forEach((cg, k) => { const used = new Set(); cg.cells.forEach(c => range(N).forEach(d => { if (K.cage[d] < k && Math.abs(d % n - c % n) + Math.abs(Math.floor(d / n) - Math.floor(c / n)) === 1) used.add(tint[K.cage[d]]); })); tint[k] = range(6).find(i => !used.has(i)) || 0; });
        A.say(r ? `Agora com números de <b>1 a ${n}</b>!` : 'Cada linha e cada coluna tem <b>1, 2 e 3</b>, sem repetir. O número pequeno é o resultado da <b>conta</b> da área colorida.');
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-ken" style="--n:${n}"></div><div class="dz-pal">${range(n).map(i => `<button>${i + 1}</button>`).join('')}</div></div>`;
        const G = q('.dz-ken', A.st); pal = qa('.dz-pal button', A.st);
        pal.forEach((b, i) => b.onclick = () => { cur = i + 1; pal.forEach((x, j) => x.classList.toggle('on', j === i)); sfx('click'); }); pal[0].classList.add('on');
        const wrong = () => { const s = new Set(); range(N).forEach(i => { if (g[i] && range(N).some(j => j !== i && g[j] === g[i] && line(i, j))) s.add(i); }); K.cages.forEach(cg => { if (cg.cells.every(c => g[c]) && !K.okCage(cg, g)) cg.cells.forEach(c => s.add(c)); }); return s; };
        const draw = () => {
          const B = wrong();
          G.innerHTML = range(N).map(i => { const k = K.cage[i], cg = K.cages[k], x = i % n, top = i >= n ? (K.cage[i - n] === k ? 1 : 3) : 0, lef = x ? (K.cage[i - 1] === k ? 1 : 3) : 0, bc = w => w === 3 ? INK : '#C9D3E3';
            return `<button class="c ${B.has(i) ? 'bad' : ''}" data-i="${i}" style="background:${KCOL[tint[k]]};border-width:${top}px 0 0 ${lef}px;border-color:${bc(top)} ${INK} ${INK} ${bc(lef)}">${cg.cells[0] === i ? `<small>${cg.t}${cg.op}</small>` : ''}${g[i] || ''}</button>`; }).join('');
          return B;
        };
        A.hintFn = () => { if (A.hi < 3) return null; const i = range(N).find(j => g[j] !== K.sol[j]); if (i == null) return null; blink(qa('.c', G)[i]); return `Na casa que pisca vai o <b>${K.sol[i]}</b>.`; };
        G.onclick = ev => {
          const c = ev.target.closest('.c'); if (!c || A.busy || over) return; const i = +c.dataset.i; g[i] = g[i] === cur ? 0 : cur; sfx('click'); const B = draw();
          if (g[i] && B.has(i)) { A.bad(range(N).some(j => j !== i && g[j] === g[i] && line(i, j)) ? 'Repetiu na linha ou na coluna!' : 'A conta dessa área não fecha. Confira!'); return; }
          if (g.every(v => v) && !B.size) { over = true; A.step('Resolvido! 🎉', () => { r++; play(); }); }
        };
        draw();
      };
      play();
    }
  }
);

/* ================================================================== */
/* COMPUTAÇÃO                                                          */
/* ================================================================== */
add('comput',
  {
    id: 'portas', t: 'Portas lógicas', ico: () => ico(`<path d="M10 28H44M10 56H44M82 42H104" stroke="#F5A300" stroke-width="5" stroke-linecap="round"/><path d="M40 14H58A28 28 0 0 1 58 70H40z" fill="#CFE4FF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${T(58, 50, 'E')}<circle cx="108" cy="42" r="9" fill="#FFE27A" stroke="${INK}" stroke-width="2.5"/>`),
    h: ['Porta E: só deixa passar se as DUAS entradas estiverem ligadas.', 'Porta OU: basta UMA entrada ligada. Porta NÃO: troca ligado por desligado.', 'Comece pela lâmpada e volte para trás: o que cada porta precisa receber?'],
    run: A => {
      A.rounds(4); let r = 0, C = null, v = [], over = false, live = false, seen = new Set(), sv = null, tk = 0;
      const val = x => gateEval(x, v), lamp = () => q('.lamp', sv);
      const light = h => C.nodes.filter(x => h == null || x.h === h).forEach(x => q(`.wire[data-n="${x.id}"]`, sv).classList.toggle('on', val(x)));
      const clear = () => { qa('.wire', sv).forEach(w => w.classList.remove('on')); lamp().classList.remove('lit'); };
      const sync = () => qa('.sw', sv).forEach(g => g.classList.toggle('on', !!v[+g.dataset.i]));
      const flip = i => { if (A.busy || over) return; v[i] = v[i] ? 0 : 1; sfx('click'); sync(); if (live) { seen.add(v.join('')); light(); lamp().classList.toggle('lit', val(C.root)); } else clear(); };
      const next = () => { r++; play(); };
      const test = () => {
        if (A.busy || over) return; over = true; sfx('wire'); const my = tk, H = C.root.h;
        range(H + 1).forEach(h => A.later(() => { if (my === tk) light(h); }, h * 450)); // a energia anda porta por porta
        A.later(() => {
          if (my !== tk) return; const ok = val(C.root) === C.goal; lamp().classList.toggle('lit', val(C.root)); over = ok;
          if (!check(A, ok, C.goal ? 'Acendeu! 💡' : 'Ficou apagada, como pedido! 🌙', C.goal ? 'A lâmpada não acendeu. Siga o caminho da energia!' : 'A lâmpada acendeu, e era para ficar apagada. Siga o caminho da energia!', next, 1700)) A.later(() => { if (my === tk) clear(); }, 1800);
        }, (H + 1) * 450);
      };
      A.on(document, 'keydown', e => { const i = 'abcd'.indexOf(e.key.toLowerCase()); if (C && i >= 0 && i < C.n && !e.target.closest('input')) flip(i); });
      const play = () => {
        tk++; over = false; live = r === 3;
        if (live) { const op = rpick(Object.keys(GATE)); C = { n: 2, op, root: { op, myst: 1, k: [{ i: 0 }, { i: 1 }] } }; v = [0, 0]; } else { C = gateGen(Math.min(r, 2)); v = C.start.slice(); }
        const S = gateSVG(C), opts = live ? shuffle([C.op, ...shuffle(Object.keys(GATE).filter(k => k !== C.op)).slice(0, 2)]) : []; C.nodes = S.nodes; seen = new Set([v.join('')]);
        A.say(live ? 'Porta misteriosa! Mexa nas chaves, olhe a lâmpada e descubra: qual porta é o <b>?</b>' : r ? `Meta: lâmpada <b>${C.goal ? 'acesa 💡' : 'apagada 🌙'}</b>. Pense antes de testar!` : `Mexa nas chaves para a lâmpada ficar <b>${C.goal ? 'acesa 💡' : 'apagada 🌙'}</b>. Depois aperte <b>Testar</b>.`);
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-circ" style="max-width:${S.W}px">${S.svg}</div><div class="dz-row">${live ? opts.map(k => `<button class="sci-opt" data-k="${k}" style="width:210px"><b>${GNAME[k][0]}</b><small>${GNAME[k][1]}</small></button>`).join('') : `<span class="dz-big">🎯 ${C.goal ? '💡' : '🌙'}</span>${btn('▶ Testar', 'primary')}`}</div></div>`;
        sv = q('svg', A.st); sync(); qa('.sw', sv).forEach(g => g.onclick = () => flip(+g.dataset.i));
        if (!live) { q('.dz-btn', A.st).onclick = test; return; }
        light(); lamp().classList.toggle('lit', val(C.root));
        qa('.sci-opt', A.st).forEach(b => b.onclick = () => {
          if (A.busy || over) return; if (seen.size < 4) { A.say('Teste primeiro as <b>4 combinações</b> das duas chaves!', 'oops'); return; }
          const ok = b.dataset.k === C.op; if (ok) { over = true; b.classList.add('ok'); } check(A, ok, `É a porta ${GNAME[C.op][0]}! 🕵️`, 'Não é essa. Compare com o que a lâmpada fez.', next);
        });
      };
      play();
    }
  },
  {
    id: 'rede', t: 'Máquina de ordenar', ico: () => ico(`<path d="M12 22H108M12 42H108M12 62H108" stroke="#8E9BB0" stroke-width="4" stroke-linecap="round"/><path d="M44 22V42M68 42V62M92 22V42" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${[[44, 22], [44, 42], [68, 42], [68, 62], [92, 22], [92, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${INK}"/>`).join('')}<circle cx="20" cy="22" r="9" fill="${COR[2]}" stroke="${INK}" stroke-width="2"/><circle cx="20" cy="62" r="9" fill="${COR[0]}" stroke="${INK}" stroke-width="2"/>`),
    h: ['Cada ponte compara duas bolas: a menor sobe e a maior desce.', 'Pense no pior caso: a maior bola começando lá em cima. Ela consegue descer até o último fio?', 'Compare os vizinhos, depois os outros vizinhos, e repita até a maior e a menor chegarem ao lugar.'],
    run: A => {
      const R = [[2, 1, 1], [3, 3, 3], [4, 5, 6]]; A.rounds(R.length); let r = 0;
      const play = () => {
        const [n, m, K] = R[r], slots = range(m).map(() => range(n - 1).map(() => false)), X = c => 150 + c * 92, Y = i => 44 + i * 62, W = X(m - 1) + 150, H = Y(n - 1) + 44; let over = false, running = false, tk = 0;
        const start = shuffle(range(n).map(i => i + 1));
        A.say(r ? `Monte uma máquina que ordene <b>qualquer</b> entrada, com até <b>${K} pontes</b>. A menor bola tem que sair em cima.` : 'Toque no tracejado para pôr uma <b>ponte</b>. Ela compara duas bolas: a menor sobe, a maior desce.');
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-net" style="max-width:${W}px"><svg viewBox="0 0 ${W} ${H}">${range(n).map(i => `<path d="M40 ${Y(i)}H${W - 40}" stroke="#B9C6D8" stroke-width="5" stroke-linecap="round"/><circle cx="${W - 40}" cy="${Y(i)}" r="21" fill="#fff" stroke="#B9C6D8" stroke-width="2.5" stroke-dasharray="5 5"/>${T(W - 40, Y(i) + 7, i + 1, 20, '#B9C6D8')}`).join('')}${range(m).map(c => range(n - 1).map(i => `<g class="slot" data-c="${c}" data-i="${i}"><rect x="${X(c) - 34}" y="${Y(i) + 2}" width="68" height="58" fill="transparent"/><path class="off" d="M${X(c)} ${Y(i) + 12}V${Y(i + 1) - 12}"/><path class="bar" d="M${X(c)} ${Y(i)}V${Y(i + 1)}"/><circle class="bar dot" cx="${X(c)}" cy="${Y(i)}" r="7"/><circle class="bar dot" cx="${X(c)}" cy="${Y(i + 1)}" r="7"/></g>`).join('')).join('')}${range(n).map(k => `<g class="ball"><circle r="19" stroke="${INK}" stroke-width="3"/>${T(0, 7, '', 20, '#fff')}</g>`).join('')}</svg></div>
          <div class="dz-row">${btn('👀 Experimentar')}${btn('Pronto!', 'primary')}<span class="dz-small">pontes: <b id="pc">0</b>/${K}</span></div></div>`;
        const sv = q('svg', A.st), B = qa('.ball', sv), [exp, okb] = qa('.dz-btn', A.st);
        const sync = () => { qa('.slot', sv).forEach(g => g.classList.toggle('on', slots[+g.dataset.c][+g.dataset.i])); q('#pc', A.st).textContent = slots.flat().filter(Boolean).length; };
        // anima as bolas passando pela máquina; no fim chama done(saída)
        const anim = (inp, done) => {
          running = true; const my = ++tk, pos = inp.map((_, i) => i), put = (k, x) => B[k].style.transform = `translate(${x}px,${Y(pos[k])}px)`; // pos[k]: fio em que está a bola k
          B.forEach((b, k) => { q('circle', b).setAttribute('fill', COR[inp[k] - 1]); q('text', b).textContent = inp[k]; b.style.transition = 'none'; put(k, 40); }); void sv.getBoundingClientRect(); B.forEach(b => b.style.transition = '');
          if (!done) { running = false; return; }
          let t = 250; const at = (f, ms) => { A.later(() => { if (my === tk) f(); }, t); t += ms; };
          range(m).forEach(c => {
            if (!slots[c].some(Boolean)) return;
            at(() => B.forEach((_, k) => put(k, X(c) - 28)), 430);
            at(() => { slots[c].forEach((on, i) => { if (!on) return; const a = pos.indexOf(i), b = pos.indexOf(i + 1); q(`.slot[data-c="${c}"][data-i="${i}"]`, sv).classList.add('cmp'); if (inp[a] > inp[b]) { pos[a] = i + 1; pos[b] = i; tone(520, .07, 'triangle', .08); } }); B.forEach((_, k) => put(k, X(c) + 28)); }, 480);
            at(() => qa('.slot.cmp', sv).forEach(g => g.classList.remove('cmp')), 0);
          });
          at(() => B.forEach((_, k) => put(k, W - 40)), 520);
          at(() => { running = false; done(range(n).map(w => inp[pos.indexOf(w)])); }, 0);
        };
        sv.onclick = ev => {
          const g = ev.target.closest('.slot'); if (!g || running || over || A.busy) return; const c = +g.dataset.c, i = +g.dataset.i;
          if (!slots[c][i] && slots.flat().filter(Boolean).length - (i && slots[c][i - 1] ? 1 : 0) - (i < n - 2 && slots[c][i + 1] ? 1 : 0) >= K) { A.say(`Só ${K === 1 ? '<b>1</b> ponte' : `<b>${K}</b> pontes`}! Tire uma para pôr outra.`, 'oops'); return; }
          slots[c][i] = !slots[c][i]; if (slots[c][i]) { if (i) slots[c][i - 1] = false; if (i < n - 2) slots[c][i + 1] = false; } // duas pontes não dividem o mesmo fio na mesma coluna
          sfx(slots[c][i] ? 'place' : 'del'); sync();
        };
        exp.onclick = () => { if (running || over || A.busy) return; anim(shuffle(range(n).map(i => i + 1)), () => { }); };
        okb.onclick = () => {
          if (running || over || A.busy) return; const f = netFail(n, slots); over = true;
          anim(f || range(n).map(i => n - i), out => { if (f) { over = false; A.bad(`Entrou <b>${f.join(' ')}</b> e saiu <b>${out.join(' ')}</b>. Ainda não ordena tudo!`); } else A.step('Ordena <b>qualquer</b> entrada! 🎉', () => { r++; play(); }, 1800); });
        };
        sync(); anim(start, null);
      };
      play();
    }
  },
  {
    id: 'busca', t: 'Esconde-esconde', ico: () => ico(range(5).map(i => `<rect x="${12 + i * 20}" y="${30}" width="16" height="30" rx="4" fill="${i === 2 ? '#E6F8EE' : '#F5C07A'}" stroke="#8C5A2B" stroke-width="2" opacity="${i === 0 || i === 4 ? .35 : 1}"/>`).join('') + `<text x="60" y="56" text-anchor="middle" font-size="16">🐭</text><path d="M20 20H44M100 20H76" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M38 14l8 6l-8 6M82 14l-8 6l8 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
    h: ['Cada resposta joga fora um pedaço das casas. Quanto maior o pedaço, melhor!', 'Escolha a casa do MEIO das que sobraram: assim metade vai embora, seja qual for a resposta.'],
    run: A => {
      const R = [[rnd(10, 14), 4], [rnd(26, 31), 5], [rnd(90, 120), 7]]; A.rounds(R.length); let r = 0, lo = 1, hi = 1, D = [];
      A.hintFn = () => { if (A.hi < 2) return null; blink(D[Math.floor((lo + hi) / 2) - 1]); return 'A casa do <b>meio</b> das que sobraram está piscando.'; };
      const play = () => {
        const [N, Tn] = R[r]; lo = 1; hi = N; let left = Tn, over = false;
        A.say(`O ratinho 🐭 se escondeu numa casa de <b>1 a ${N}</b>. Ache em até <b>${Tn} tentativas</b>!`);
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-row"><span class="dz-big" id="ms">🐭 ❓</span><span class="dz-tries">${range(Tn).map(() => '<i></i>').join('')}</span></div><div class="dz-doors" style="--c:${N <= 14 ? 7 : N <= 31 ? 8 : 15}">${range(N).map(i => `<button>${i + 1}</button>`).join('')}</div></div>`;
        D = qa('.dz-doors button', A.st); const ms = q('#ms', A.st), tr = qa('.dz-tries i', A.st);
        D.forEach((b, i) => b.onclick = () => {
          const g = i + 1; if (A.busy || over || g < lo || g > hi) return; tr[Tn - left].classList.add('off'); left--;
          if (lo === hi) { over = true; b.classList.add('hit'); b.textContent = '🐭'; ms.textContent = '🐭 🧀'; A.step(`Achou na casa ${g}, com ${Tn - left} tentativas! 🧀`, () => { r++; play(); }, 1800); return; }
          // o ratinho fica sempre no lado em que sobram mais casas: só dividindo ao meio dá tempo
          const less = g - lo > hi - g || (g - lo === hi - g && Math.random() < .5); if (less) hi = g - 1; else lo = g + 1;
          ms.innerHTML = less ? `⬅ é <b>menor</b> que ${g}` : `é <b>maior</b> que ${g} ➡`; tone(less ? 330 : 520, .1, 'triangle', .1);
          D.forEach((d, j) => d.classList.toggle('out', j + 1 < lo || j + 1 > hi));
          if (!left) { over = true; A.later(() => { A.bad(`Acabaram as tentativas e ainda ${hi > lo ? `sobraram ${hi - lo + 1} casas` : 'sobrou 1 casa'}. Vamos de novo!`); A.later(play, 2800); }, 800); }
        });
      };
      play();
    }
  }
);

/* ================================================================== */
/* ESPAÇO                                                              */
/* ================================================================== */
add('espaco',
  {
    id: 'mapa', t: 'Mapa colorido', ico: () => ico(`<rect x="14" y="8" width="92" height="68" rx="10" fill="#9FD3FF"/><path d="M22 14H62V44H22z" fill="${COR[0]}"/><path d="M62 14H98V36H62z" fill="${COR[1]}"/><path d="M22 44H46V70H22z" fill="${COR[3]}"/><path d="M46 44H62V36H98V70H46z" fill="${COR[2]}"/><path d="M22 14H98V70H22zM62 14V44M22 44H62M46 44V70M62 36H98" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`),
    h: ['Escolha uma cor embaixo e toque num país para pintar. Tocar de novo com a mesma cor apaga.'],
    run: A => {
      const R = [[5, 4, 5], [6, 4, 7], [6, 5, 9]]; A.rounds(R.length); let r = 0, cur = 0, pal = [];
      A.on(document, 'keydown', e => { const k = +e.key; if (k >= 1 && k <= pal.length) pal[k - 1].click(); });
      const play = () => {
        const { W, H, k, reg, adj, chrom } = mapGen(...R[r]), S = 64, col = new Array(k).fill(-1), PAL = ['#EC4D6A', '#3E8EF7', '#FFC93C', '#1FB36B'].slice(0, chrom), w = W * S, h = H * S; let over = false, cells = '', lines = ''; cur = 0;
        range(W * H).forEach(c => { const x = c % W, y = (c - x) / W; cells += `<rect class="cell" data-r="${reg[c]}" x="${x * S}" y="${y * S}" width="${S + .6}" height="${S + .6}" fill="#FBF6E9"/>`; if (x < W - 1 && reg[c] !== reg[c + 1]) lines += `M${(x + 1) * S} ${y * S}v${S}`; if (y < H - 1 && reg[c] !== reg[c + W]) lines += `M${x * S} ${(y + 1) * S}h${S}`; });
        const wave = y => `<path class="wv" d="M-60 ${y}${'q8 -5 16 0t16 0'.repeat(Math.ceil(w / 32) + 4)}"/>`;
        A.say(`Pinte o mapa com <b>${chrom} cores</b>. Países <b>vizinhos</b> não podem ter a mesma cor!`);
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-map" style="--w:${w + 48}px"><svg viewBox="-24 -24 ${w + 48} ${h + 48}"><defs><clipPath id="dzSea"><rect x="-24" y="-24" width="${w + 48}" height="${h + 48}" rx="26"/></clipPath><clipPath id="dzLand"><rect width="${w}" height="${h}" rx="10"/></clipPath></defs><g clip-path="url(#dzSea)"><rect x="-24" y="-24" width="${w + 48}" height="${h + 48}" fill="#9FD3FF"/>${wave(-11)}${wave(h + 14)}</g><g clip-path="url(#dzLand)">${cells}</g><path d="${lines}" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/><rect width="${w}" height="${h}" rx="10" fill="none" stroke="${INK}" stroke-width="5"/></svg></div><div class="dz-pal">${PAL.map(c => `<button><span class="dz-peg" style="background:${c};width:34px;height:34px"></span></button>`).join('')}</div></div>`;
        const E = qa('.cell', A.st), of = i => E.filter(c => +c.dataset.r === i), free = i => range(chrom).filter(c => ![...adj[i]].some(j => col[j] === c));
        const paint = () => E.forEach(c => c.setAttribute('fill', col[+c.dataset.r] < 0 ? '#FBF6E9' : PAL[col[+c.dataset.r]]));
        pal = qa('.dz-pal button', A.st); pal.forEach((b, i) => b.onclick = () => { cur = i; pal.forEach((x, j) => x.classList.toggle('on', j === i)); sfx('click'); }); pal[0].classList.add('on');
        A.hintFn = () => {
          if (A.hi < 1) return null; const un = range(k).filter(i => col[i] < 0), zero = un.find(i => !free(i).length), one = un.find(i => free(i).length === 1);
          if (zero != null) { blink(...of(zero)); return 'O país que pisca ficou sem cor possível. Troque a cor de um vizinho dele.'; }
          if (one != null) { blink(...of(one)); return 'Olhe o país que pisca: só sobra <b>uma</b> cor para ele.'; }
          blink(...of(un.sort((a, b) => adj[b].size - adj[a].size)[0])); return 'Comece pelo país com mais vizinhos: é o que pisca.';
        };
        q('svg', A.st).onclick = ev => {
          const c = ev.target.closest('.cell'); if (!c || A.busy || over) return; const g = +c.dataset.r;
          if (col[g] === cur) col[g] = -1;
          else { const clash = [...adj[g]].filter(j => col[j] === cur); if (clash.length) { blink(...E.filter(x => clash.includes(+x.dataset.r))); A.bad('Um vizinho já tem essa cor! Escolha outra.'); return; } col[g] = cur; }
          sfx('place'); paint();
          if (col.every(x => x >= 0)) { over = true; A.step('Mapa pronto! Nenhum vizinho com cor igual. 🗺️', () => { r++; play(); }, 1600); }
        };
      };
      play();
    }
  },
  {
    id: 'traco', t: 'Um traço só', ico: () => ico(`<path d="M30 70V34L60 12L90 34V70H30L90 34H30L90 70" fill="none" stroke="#8E6CEF" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${[[30, 70], [30, 34], [60, 12], [90, 34], [90, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/>`).join('')}<text x="100" y="24" font-size="20">✏️</text>`),
    h: ['Conte quantas linhas saem de cada ponto. Isso ajuda a escolher onde começar.'],
    run: A => {
      const R = [[3, 3, 6, false], [4, 3, 9, true], [4, 3, 13, true]]; A.rounds(R.length); let r = 0;
      const play = () => {
        const { W, H, edges, odd } = traceGen(...R[r]), S = 110, X = n => 50 + (n % W) * S, Y = n => 50 + Math.floor(n / W) * S, nodes = [...new Set(edges.flat())]; let path = [], used = [], over = false;
        A.say(r ? 'Passe por <b>todas</b> as linhas, sem repetir nenhuma. Por onde começar?' : 'Desenhe tudo <b>sem tirar o lápis</b> e sem passar duas vezes na mesma linha. Toque num ponto para começar!');
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-trace" style="--w:${(W - 1) * S + 100}px"><svg viewBox="0 0 ${(W - 1) * S + 100} ${(H - 1) * S + 100}">${edges.map(([a, b]) => `<path class="e" d="M${X(a)} ${Y(a)}L${X(b)} ${Y(b)}"/>`).join('')}<g id="dr"></g>${nodes.map(n => `<circle class="n" data-n="${n}" cx="${X(n)}" cy="${Y(n)}" r="13"/>`).join('')}<text id="pen" font-size="30" text-anchor="middle" style="pointer-events:none"></text>${nodes.map(n => `<circle class="hitn" data-n="${n}" cx="${X(n)}" cy="${Y(n)}" r="34"/>`).join('')}</svg></div><div class="dz-row">${btn('↩ Voltar')}${btn('🔄 Recomeçar')}<span class="dz-small">linhas: <b id="lc">0</b>/${edges.length}</span></div></div>`;
        const sv = q('svg', A.st), dr = q('#dr', sv), pen = q('#pen', sv), N = qa('.n', sv), [un, re] = qa('.dz-btn', A.st);
        const draw = anim => {
          dr.innerHTML = used.map((_, i) => `<path class="d" d="M${X(path[i])} ${Y(path[i])}L${X(path[i + 1])} ${Y(path[i + 1])}"/>`).join('');
          if (anim && dr.lastChild) { const p = dr.lastChild, len = p.getTotalLength(); p.style.transition = 'none'; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; void p.getBoundingClientRect(); p.style.transition = ''; p.style.strokeDashoffset = 0; }
          const c = path[path.length - 1]; N.forEach(e => e.classList.toggle('cur', +e.dataset.n === c)); pen.textContent = c == null ? '' : '✏️'; if (c != null) { pen.setAttribute('x', X(c) + 22); pen.setAttribute('y', Y(c) - 12); }
          q('#lc', A.st).textContent = used.length;
        };
        A.hintFn = () => { if (A.hi < 1) return null; if (!odd.length) return 'Aqui de todo ponto sai um número <b>par</b> de linhas: comece onde quiser. Você termina no mesmo ponto!'; blink(...N.filter(e => odd.includes(+e.dataset.n))); return 'Dos pontos que piscam sai um número <b>ímpar</b> de linhas. Comece em um deles: você termina no outro!'; };
        sv.onclick = ev => {
          const t = ev.target.closest('.hitn'); if (!t || A.busy || over) return; const n = +t.dataset.n, c = path[path.length - 1];
          if (c == null) { path = [n]; sfx('click'); draw(); return; }
          const e = edges.findIndex(x => x.includes(c) && x.includes(n) && c !== n); if (e < 0 || used.includes(e)) { A.say('Não tem linha livre daqui até aí.', 'oops'); return; }
          used.push(e); path.push(n); tone(380 + used.length * 30, .07, 'triangle', .08); draw(true);
          if (used.length === edges.length) { over = true; A.step('Tudo num traço só! ✏️', () => { r++; play(); }, 1600); }
          else if (!edges.some((x, i) => !used.includes(i) && x.includes(n))) { over = true; A.bad('Ficou sem saída e ainda sobrou linha! Tente outro caminho.'); A.later(() => { path = []; used = []; over = false; draw(); }, 1600); }
        };
        un.onclick = () => { if (A.busy || over || !path.length) return; path.pop(); used.pop(); sfx('del'); draw(); };
        re.onclick = () => { if (A.busy || over) return; path = []; used = []; sfx('del'); draw(); };
        draw();
      };
      play();
    }
  }
);

/* ================================================================== */
/* ESTRATÉGIA                                                          */
/* ================================================================== */
add('estrat',
  {
    id: 'jarras', t: 'Jarras de água', ico: () => ico(`<path d="M22 20V70H50V20" fill="#E3F1FF" stroke="#8E9BB0" stroke-width="4" stroke-linejoin="round"/><rect x="24" y="44" width="24" height="24" fill="#3E8EF7"/><path d="M66 6V70H102V6" fill="#E3F1FF" stroke="#8E9BB0" stroke-width="4" stroke-linejoin="round"/><rect x="68" y="30" width="32" height="38" fill="#3E8EF7"/>${T(36, 16, '3', 16)}${T(84, 24, '5', 16, '#fff')}`),
    h: ['Você pode encher uma jarra, esvaziar, ou despejar uma na outra até encher ou acabar.', 'Encha uma jarra e despeje na outra: o que SOBRA na primeira é uma medida nova!'],
    run: A => {
      A.rounds(3); let r = 0;
      const play = () => {
        const J = jugGen(r), cap = [J.a, J.b], lit = v => v === 1 ? '1 litro' : v + ' litros'; let s = [0, 0], moves = 0, over = false;
        const TXT = { f0: `Encha a jarra de ${J.a}.`, f1: `Encha a jarra de ${J.b}.`, e0: `Esvazie a jarra de ${J.a}.`, e1: `Esvazie a jarra de ${J.b}.`, p0: `Despeje a jarra de ${J.a} na de ${J.b}.`, p1: `Despeje a jarra de ${J.b} na de ${J.a}.` };
        const jug = k => `<div class="dz-jug"><b class="amt"></b><div class="glass" style="--cap:${cap[k]}"><div class="w"></div></div><span class="cap">cabem ${cap[k]} litros</span><button class="ibtn dz-btn" data-m="f${k}">🚰 Encher</button><button class="ibtn dz-btn" data-m="e${k}">Esvaziar</button></div>`;
        A.say(`Deixe exatamente <b>${lit(J.t)}</b> em uma das jarras. Elas não têm marcas: só dá para encher, esvaziar e despejar!`);
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-jugs">${jug(0)}<div class="dz-jug"><span class="dz-big">🎯 ${J.t} L</span><button class="ibtn dz-btn" data-m="p0" aria-label="despejar para a direita">Despejar ➡</button><button class="ibtn dz-btn" data-m="p1" aria-label="despejar para a esquerda">⬅ Despejar</button><span class="dz-small">jogadas: <b id="mv">0</b></span></div>${jug(1)}</div></div>`;
        const Wt = qa('.dz-jug .w', A.st), Am = qa('.dz-jug .amt', A.st);
        const draw = () => { [0, 1].forEach(k => { Wt[k].style.height = s[k] / cap[k] * 100 + '%'; Am[k].textContent = s[k] + ' L'; Am[k].style.color = s[k] === J.t ? 'var(--good)' : ''; }); q('#mv', A.st).textContent = moves; };
        A.hintFn = () => { if (A.hi < 2) return null; const p = jugBfs(J.a, J.b, s, J.t); return p && p.length ? TXT[p[0]] : null; };
        qa('.dz-btn', A.st).forEach(b => b.onclick = () => {
          if (A.busy || over) return; const m = b.dataset.m, [x, y] = s, t = Math.min(x, J.b - y), u = Math.min(y, J.a - x);
          const nx = m === 'f0' ? [J.a, y] : m === 'f1' ? [x, J.b] : m === 'e0' ? [0, y] : m === 'e1' ? [x, 0] : m === 'p0' ? [x - t, y + t] : [x + u, y - u];
          if (nx[0] === x && nx[1] === y) return; s = nx; moves++; sfx(m[0] === 'e' ? 'del' : 'place'); draw();
          if (s.includes(J.t)) { over = true; A.step(moves <= J.best ? `${lit(J.t)} em ${moves} jogadas: o mínimo! 💧` : `${lit(J.t)}! Você usou ${moves} jogadas (dá com ${J.best}).`, () => { r++; play(); }, 1900); }
        });
        draw();
      };
      play();
    }
  },
  {
    id: 'rainhas', t: 'Rainhas em paz', ico: () => ico(range(16).map(i => `<rect x="${28 + (i % 4) * 16}" y="${10 + Math.floor(i / 4) * 16}" width="16" height="16" fill="${(i % 4 + Math.floor(i / 4)) % 2 ? '#F5D9A6' : '#FFF4D1'}"/>`).join('') + `<rect x="28" y="10" width="64" height="64" fill="none" stroke="${INK}" stroke-width="3"/>` + [[1, 0], [3, 1], [0, 2], [2, 3]].map(([x, y]) => `<text x="${36 + x * 16}" y="${23 + y * 16}" text-anchor="middle" font-size="14" fill="${INK}">♛</text>`).join('')),
    h: ['A rainha ataca na linha, na coluna e nas duas diagonais. As casas riscadas estão atacadas.', 'Cada linha e cada coluna vai ter exatamente uma rainha. Se travar, tire uma e tente outra casa.'],
    run: A => {
      const R = [4, 5, 6]; A.rounds(R.length); let r = 0;
      const play = () => {
        const n = R[r], S0 = rpick(queenSols(n)), fr = rnd(0, n - 1), fc = S0[fr], ok = queenSols(n).filter(s => s[fr] === fc); let Q = [], over = false; // Q: casas [linha, coluna] que a criança pôs
        const att = (a, b) => [[fr, fc], ...Q].some(([x, y]) => x === a || y === b || Math.abs(x - a) === Math.abs(y - b));
        A.say(`Coloque <b>${n} rainhas</b> sem que uma ataque a outra. Uma já veio no lugar!`);
        A.st.innerHTML = `<div class="dz-wrap"><div class="dz-queens" style="--n:${n};--s:${n === 6 ? 58 : 66}px">${range(n * n).map(i => `<button class="c ${(i % n + Math.floor(i / n)) % 2 ? 'd' : ''}" aria-label="casa ${i + 1}"></button>`).join('')}</div><div class="dz-small">rainhas: <b id="qc"></b>/${n}</div></div>`;
        const C = qa('.dz-queens .c', A.st);
        const draw = () => { C.forEach((b, i) => { const a = Math.floor(i / n), c = i % n, fix = a === fr && c === fc, has = fix || Q.some(([x, y]) => x === a && y === c), h = has ? '<span>♛</span>' : ''; b.classList.toggle('fix', fix); b.classList.toggle('att', !has && att(a, c)); if (b.innerHTML !== h) b.innerHTML = h; }); q('#qc', A.st).textContent = Q.length + 1; };
        A.hintFn = () => {
          if (A.hi < 2) return null; const s = ok.find(t => Q.every(([x, y]) => t[x] === y));
          if (s) { const row = range(n).find(a => a !== fr && !Q.some(([x]) => x === a)); blink(C[row * n + s[row]]); return 'Uma rainha cabe na casa que pisca.'; }
          const k = Math.max(0, Q.findIndex((_, i) => ok.some(t => Q.every(([x, y], j) => j === i || t[x] === y)))); blink(C[Q[k][0] * n + Q[k][1]]); return 'Do jeito que está não dá para terminar. Tire a rainha que pisca.';
        };
        C.forEach((b, i) => b.onclick = () => {
          if (A.busy || over) return; const a = Math.floor(i / n), c = i % n, k = Q.findIndex(([x, y]) => x === a && y === c);
          if (a === fr && c === fc) { A.say('Essa rainha já veio no lugar: ela não sai.', 'oops'); return; }
          if (k >= 0) { Q.splice(k, 1); sfx('del'); } else if (att(a, c)) { sfx('bad'); A.say('Aí ela seria atacada! Escolha uma casa sem risco.', 'oops'); return; } else { Q.push([a, c]); sfx('place'); }
          draw();
          if (Q.length + 1 === n) { over = true; A.step(`${n} rainhas em paz! 👑`, () => { r++; play(); }, 1600); }
          else if (k < 0 && range(n * n).every(j => att(Math.floor(j / n), j % n))) A.say('Não sobrou casa livre! Tire uma rainha e tente outro lugar.', 'oops');
        });
        draw();
      };
      play();
    }
  }
);
})();
