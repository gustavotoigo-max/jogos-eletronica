/* Oficina Faísca — Desafios da mente: Lógica */
(function () {
"use strict";
const { rnd, rpick, range, ico, emo, check, btn, COR, shape, q, qa, el, shuffle } = DES;
const { E } = SCI;

/* ---------- sudoku ---------- */
// solução válida qualquer: padrão base + embaralhar símbolos, linhas e colunas dentro dos blocos
function sudokuSol(n, bh, bw) {
  let g = range(n).map(r => range(n).map(c => (r * bw + Math.floor(r / bh) + c) % n));
  const sym = shuffle(range(n)); g = g.map(r => r.map(v => sym[v]));
  const rows = [].concat(...shuffle(range(n / bh)).map(b => shuffle(range(bh)).map(i => b * bh + i)));
  const cols = [].concat(...shuffle(range(n / bw)).map(b => shuffle(range(bw)).map(i => b * bw + i)));
  return rows.map(r => cols.map(c => g[r][c]));
}
// conta as soluções (para em 2): os buracos só são abertos se a solução continuar única
function sudokuCount(g, n, bh, bw) {
  let cnt = 0;
  const ok = (r, c, v) => { for (let k = 0; k < n; k++) if (g[r][k] === v || g[k][c] === v) return false; const r0 = r - r % bh, c0 = c - c % bw; for (let i = 0; i < bh; i++) for (let j = 0; j < bw; j++) if (g[r0 + i][c0 + j] === v) return false; return true; };
  const rec = () => { if (cnt > 1) return; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c] == null) { for (let v = 0; v < n && cnt < 2; v++) if (ok(r, c, v)) { g[r][c] = v; rec(); g[r][c] = null; } return; } cnt++; };
  rec(); return cnt;
}
function sudokuHoles(sol, n, bh, bw, holes) {
  const g = sol.map(x => x.slice()); let k = 0;
  for (const i of shuffle(range(n * n))) { if (k >= holes) break; const r = Math.floor(i / n), c = i % n, v = g[r][c]; g[r][c] = null; if (sudokuCount(g, n, bh, bw) === 1) k++; else g[r][c] = v; }
  return g;
}
const SUD_SYM = n => n === 4 ? range(4).map(i => `<svg viewBox="0 0 40 40">${shape([0, 2, 1, 3][i], 20, 20, 15, COR[i])}</svg>`) : range(n).map(i => String(i + 1));

/* ---------- grade lógica ---------- */
const KIDS = [['👧🏽', 'Ana'], ['👦🏻', 'Leo'], ['👧🏼', 'Bia'], ['👦🏾', 'Davi'], ['🧒🏽', 'Rafa']];
const PETS = ['🐶', '🐱', '🐰', '🐢', '🦜'];
// pistas: ['x', criança, bicho] não tem; ['v', criança, bicho] tem; ['ko', criança, [bicho, bicho]] tem um dos dois;
// ['po', bicho, [criança, criança]] o bicho é de uma das duas. nível 0: só ✖ e um ✔; 1: mistura com "ou"; 2: quase só "ou"
const clueFits = (p, [t, a, b]) => t === 'x' ? p[a] !== b : t === 'v' ? p[a] === b : t === 'ko' ? b.includes(p[a]) : b.some(k => p[k] === a);
function logicClues(n, lv = 0) {
  const perms = [];
  const perm = (a, k) => { if (k === n) return perms.push(a.slice()); for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
  perm(range(n), 0);
  const count = cl => perms.filter(p => cl.every(c => clueFits(p, c))).length;
  for (let t = 0; ; t++) {
    const sol = shuffle(range(n)), neg = [], ou = [];
    range(n).forEach(k => range(n).forEach(j => { if (sol[k] !== j) { neg.push(['x', k, j]); ou.push(['ko', k, shuffle([sol[k], j])]); } if (k !== j) ou.push(['po', sol[k], shuffle([k, j])]); }));
    let pool;
    if (lv === 0) { pool = shuffle(neg); if (n > 3) { const k = rnd(0, n - 1); pool.unshift(['v', k, sol[k]]); } }
    else pool = lv === 1 ? shuffle(ou.concat(neg)) : shuffle(ou).concat(shuffle(neg));
    const cl = [];
    for (const c of pool) { if (count(cl) === 1) break; cl.push(c); }
    for (let i = cl.length - 1; i >= 0; i--) { const r = cl.slice(0, i).concat(cl.slice(i + 1)); if (count(r) === 1) cl.splice(i, 1); }
    const nou = cl.filter(c => c[0] === 'ko' || c[0] === 'po').length;
    // com "ou": pelo menos 3 pistas desse tipo e uma lista que caiba na tela
    if (lv === 0 || t > 60 || (nou >= 3 && cl.length <= (n > 4 ? 8 : 7))) return { sol, cl: shuffle(cl) };
  }
}
DES.logicClues = logicClues; DES.clueFits = clueFits; // usado nos testes

/* ---------- matriz de figuras ---------- */
const fig = (f, s = 60) => {
  const n = f.n || 1, r = n === 1 ? s * .3 : n === 2 ? s * .2 : s * .16;
  const pos = n === 1 ? [[.5, .5]] : n === 2 ? [[.3, .5], [.7, .5]] : [[.5, .28], [.27, .7], [.73, .7]];
  return `<svg viewBox="0 0 ${s} ${s}">${pos.map(([x, y]) => shape(f.s, x * s, y * s, r, COR[f.c])).join('')}</svg>`;
};
const same = (a, b) => a.s === b.s && a.c === b.c && (a.n || 1) === (b.n || 1);
function matrixRound(kind) {
  const S = shuffle([0, 1, 2, 3, 4]).slice(0, 3), C = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3), N = [1, 2, 3];
  const cell = (r, c) => kind === 0 ? { s: S[r], c: C[c] } : kind === 1 ? { s: S[r], c: C[0], n: N[c] } : kind === 2 ? { s: S[(r + c) % 3], c: C[(r + 2 * c) % 3] } : { s: S[(r + c) % 3], c: C[r], n: N[(c + 2 * r) % 3] };
  const ans = cell(2, 2), opts = [ans];
  const tweak = () => { const k = rnd(0, 2), f = { ...ans }; if (k === 0) f.s = rpick(S.concat([5])); else if (k === 1) f.c = rpick(C.concat([3])); else f.n = rpick(N); return f; };
  let guard = 0; while (opts.length < 4 && guard++ < 200) { const f = tweak(); if (!opts.some(o => same(o, f))) opts.push(f); }
  const grid = `<div class="dz-grid" style="--n:3;--s:96px">${range(9).map(i => { const r = Math.floor(i / 3), c = i % 3; return `<div class="c fix" style="background:#fff">${i === 8 ? '<span style="color:#8E6CEF;font-size:48px">?</span>' : fig(cell(r, c))}</div>`; }).join('')}</div>`;
  return { v: grid, o: opts.map(f => fig(f)), a: 0, ans };
}

/* ---------- balanças ---------- */
const FR = ['🍎', '🍐', '🍊', '🍇', '🍌', '🍉'];
const miniBal = (L, R, tilt) => `<svg viewBox="0 0 200 120" style="width:190px"><path d="M100 30v74M70 110h60" stroke="#1E2944" stroke-width="5" stroke-linecap="round"/><g transform="rotate(${tilt} 100 30)"><path d="M30 30h140" stroke="#1E2944" stroke-width="5" stroke-linecap="round"/>
  ${[[42, L], [158, R]].map(([x, e]) => `<g transform="translate(${x} 30) rotate(${-tilt})"><path d="M0 0L-22 46M0 0L22 46" stroke="#5A6684" stroke-width="1.5"/><path d="M-32 46h64l-8 9h-48z" fill="#9AA6B8" stroke="#1E2944" stroke-width="2"/><text y="42" text-anchor="middle" font-size="30">${e}</text></g>`).join('')}</g><circle cx="100" cy="30" r="5" fill="#FFC93C" stroke="#1E2944" stroke-width="2"/></svg>`;
DES.miniBal = miniBal;
function balRound(n, askLight) {
  const items = shuffle(FR).slice(0, n); // items[0] = mais pesado ... items[n-1] = mais leve
  const comps = shuffle(range(n - 1).map(i => { const heavyLeft = Math.random() < .5; return heavyLeft ? miniBal(items[i], items[i + 1], -12) : miniBal(items[i + 1], items[i], 12); }));
  const a = askLight ? items[n - 1] : items[0];
  const o = shuffle(items.slice()), ai = o.indexOf(a);
  return { say: askLight ? 'Qual é o <b>mais leve</b>?' : 'Qual é o <b>mais pesado</b>?', v: `<div class="dz-row">${comps.join('')}</div>`, o: o.map(e => `<span style="font-size:46px">${e}</span>`), a: ai, keep: true, why: askLight ? `${a} é o mais leve!` : `${a} é o mais pesado!` };
}

/* ---------- código secreto ---------- */
const peg = c => `<span class="dz-peg ${c == null ? 'empty' : ''}" style="${c == null ? '' : 'background:' + COR[c]}"></span>`;

/* ---------- nonograma ---------- */
// desenhos com solução única, que saem só com as pistas (conferidos por um solucionador)
const NONO = [
  [ // 5×5 fáceis
    ['.#.#.', '#####', '#####', '.###.', '..#..'], ['..#..', '.###.', '#####', '.#.#.', '.###.'], ['..#..', '..#..', '#####', '..#..', '..#..'], ['#....', '##...', '###..', '####.', '#####'],
    ['..#..', '.###.', '#####', '.###.', '..#..'], ['..#..', '.###.', '#####', '..#..', '.###.'], ['.###.', '#####', '#####', '..#..', '..#..'], ['..#..', '.###.', '.###.', '#####', '#.#.#'], ['.#..#', '###.#', '#####', '###.#', '.#..#']
  ],
  [ // 5×5 que pedem mais atenção
    ['..#..', '.###.', '#.#.#', '..#..', '..#..'], ['..#..', '..##.', '..#..', '#####', '.###.'], ['###..', '###..', '#....', '#....', '#....'], ['..##.', '.##..', '####.', '..##.', '.##..'],
    ['#####', '..#..', '..#..', '..#..', '.###.'], ['.##..', '#..#.', '.##..', '..#..', '..##.'], ['#...#', '#####', '#.#.#', '#####', '.#.#.'], ['.##..', '###..', '.####', '.####', '..##.'], ['.###.', '#####', '..#..', '..#..', '.##..']
  ],
  [ // 6×6
    ['######', '#.##.#', '######', '##..##', '######', '.#..#.'], ['..##..', '.####.', '.####.', '.####.', '######', '#.##.#'], ['..##..', '.####.', '######', '######', '..##..', '..##..'], ['..##..', '.####.', '######', '#.##.#', '#.##.#', '######'],
    ['.##..#', '####.#', '######', '######', '####.#', '.##..#'], ['.####.', '######', '######', '..##..', '..##..', '.####.'], ['#....#', '##..##', '######', '#.##.#', '######', '.####.'], ['..#...', '..##..', '..###.', '..#...', '######', '.####.'],
    ['#.##.#', '######', '######', '##..##', '##..##', '##..##'], ['.###..', '#...#.', '.###..', '..#...', '..##..', '..###.'], ['..##..', '######', '.####.', '.####.', '##..##', '#....#'], ['.####.', '######', '######', '.####.', '..##..', '..##..'], ['..##..', '######', '#....#', '#.##.#', '#....#', '######']
  ]
];
const runs = a => { const r = []; let k = 0; a.forEach(v => { if (v) k++; else if (k) { r.push(k); k = 0; } }); if (k) r.push(k); return r.length ? r : [0]; };

/* ---------- quadrado mágico ---------- */
function magicSol() {
  let g = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  for (let i = rnd(0, 3); i > 0; i--) g = range(3).map(r => range(3).map(c => g[2 - c][r]));
  if (Math.random() < .5) g = g.map(r => r.slice().reverse());
  return g;
}

SCI.area({
  id: 'logica', hub: 'des', name: 'Lógica', bg: '#FFE6EA',
  icon: () => `<svg viewBox="0 0 60 60"><text x="30" y="44" text-anchor="middle" font-size="38">🧩</text></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(40 15)">${range(16).map(i => { const r = Math.floor(i / 4), c = i % 4, v = [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0][i]; return `<rect x="${c * 30}" y="${r * 30}" width="28" height="28" rx="5" fill="#fff" stroke="#C9D3E3" stroke-width="2"/>${[1, 4, 6, 11, 13].includes(i) ? '' : shape([0, 2, 1, 3][v], c * 30 + 14, r * 30 + 14, 9, COR[v])}`; }).join('')}</g><text x="225" y="98" text-anchor="middle" font-size="64">🔐</text></svg>`,
  ex: [
    {
      id: 'sudoku', t: 'Sudoku de formas', ico: () => ico(range(16).map(i => { const r = Math.floor(i / 4), c = i % 4, v = (r * 2 + Math.floor(r / 2) + c) % 4; return `<rect x="${32 + c * 14}" y="${12 + r * 14}" width="13" height="13" fill="#fff" stroke="#C9D3E3"/>${i % 3 ? shape([0, 2, 1, 3][v], 38.5 + c * 14, 18.5 + r * 14, 4.5, COR[v], 'none') : ''}`; }).join('')),
      h: ['Cada linha, cada coluna e cada quadrado grosso têm todas as peças, sem repetir.', 'Procure a linha (ou coluna) em que só falta uma peça.', 'Use o teclado: números 1 a 6 escolhem a peça.'],
      run: A => {
        const R = [[4, 2, 2, 6], [4, 2, 2, 10], [6, 2, 3, 20]];
        A.rounds(R.length); let r = 0, cur = 0, pal = [];
        A.on(document, 'keydown', e => { const k = +e.key; if (k >= 1 && k <= pal.length) pal[k - 1].click(); });
        const play = () => {
          const [n, bh, bw, holes] = R[r], sol = sudokuSol(n, bh, bw), sym = SUD_SYM(n);
          const g = sudokuHoles(sol, n, bh, bw, holes), fix = g.map(x => x.map(v => v != null));
          cur = 0;
          A.say(n === 4 ? 'Complete: cada <b>linha</b>, <b>coluna</b> e <b>quadrado</b> com as 4 formas!' : 'Agora com números de 1 a 6!');
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-grid" style="--n:${n};--s:${n === 4 ? 70 : 56}px"></div><div class="dz-pal"></div></div>`;
          const G = q('.dz-grid', A.st), P = q('.dz-pal', A.st);
          range(n).forEach(i => { const b = el(`<button>${sym[i]}</button>`); b.onclick = () => { cur = i; qa('button', P).forEach((x, j) => x.classList.toggle('on', j === i)); sfx('click'); }; P.appendChild(b); });
          P.firstChild.classList.add('on'); pal = qa('button', P);
          const conflicts = () => { const bad = new Set(); range(n).forEach(a => range(n).forEach(b => { const v = g[a][b]; if (v == null) return; range(n).forEach(k => { if (k !== b && g[a][k] === v) bad.add(a * n + b); if (k !== a && g[k][b] === v) bad.add(a * n + b); }); const r0 = a - a % bh, c0 = b - b % bw; range(bh).forEach(i => range(bw).forEach(j => { const rr = r0 + i, cc = c0 + j; if ((rr !== a || cc !== b) && g[rr][cc] === v) bad.add(a * n + b); })); })); return bad; };
          const draw = () => { const bad = conflicts(); G.innerHTML = ''; range(n * n).forEach(i => { const a = Math.floor(i / n), b = i % n; const c = el(`<button class="c ${fix[a][b] ? 'fix' : ''} ${bad.has(i) && !fix[a][b] ? 'bad' : ''} ${b % bw === bw - 1 && b < n - 1 ? 'bR' : ''} ${a % bh === bh - 1 && a < n - 1 ? 'bB' : ''}">${g[a][b] == null ? '' : sym[g[a][b]]}</button>`); if (!fix[a][b]) c.onclick = () => put(a, b); G.appendChild(c); }); };
          const put = (a, b) => {
            if (A.busy) return;
            g[a][b] = g[a][b] === cur ? null : cur; sfx('click');
            const bad = conflicts(); draw();
            if (g[a][b] != null && bad.has(a * n + b)) { A.bad('Repetiu! Olhe a linha, a coluna e o quadrado.'); return; }
            if (g.every(x => x.every(v => v != null)) && !bad.size) A.step('Resolvido! 🎉', () => { r++; play(); });
          };
          draw();
        };
        play();
      }
    },
    {
      id: 'quemtem', t: 'Quem tem qual bicho?', ico: () => emo('🕵️', 54),
      h: ['✖ quer dizer "não tem". ✔ quer dizer "tem".', 'Marque ✖ na grade para cada pista. Clique de novo para ✔.', '"ou" quer dizer que é um dos dois. Então todos os outros levam ✖!', 'Cada bicho tem um dono só: achou um ✔, o resto da linha e da coluna é ✖.', 'Se numa linha ou coluna só sobrou um lugar sem ✖, ali é ✔!'],
      run: A => {
        const N = [[4, 0], [4, 1], [5, 2]]; A.rounds(N.length); let r = 0;
        const play = () => {
          const [n, lv] = N[r], { sol, cl } = logicClues(n, lv), kids = KIDS.slice(0, n), pets = PETS.slice(0, n);
          const kid = k => `${kids[k][0]}<b>${kids[k][1]}</b>`, OU = '<em>ou</em>';
          const clue = ([t, a, b]) => t === 'ko' ? `${kid(a)}<i class="v">✔</i>${pets[b[0]]}${OU}${pets[b[1]]}` : t === 'po' ? `${pets[a]}<i class="v">✔</i>${kid(b[0])}${OU}${kid(b[1])}` : `${kid(a)}<i class="${t}">${t === 'v' ? '✔' : '✖'}</i>${pets[b]}`;
          const m = kids.map(() => pets.map(() => 0));
          A.say(['Leia as pistas e descubra o bicho de cada criança! 🕵️', 'Agora tem pistas com "ou": é um dos dois!', 'Cinco crianças! Junte as pistas com calma.'][r]);
          A.st.innerHTML = `<div class="sci-split dz-q"><div class="dz-clues">${cl.map(c => `<div class="dz-clue">${clue(c)}</div>`).join('')}</div>
            <div class="dz-wrap"><table class="dz-logic${n > 4 ? ' n5' : ''}"><tr><th></th>${pets.map(p => `<th>${p}</th>`).join('')}</tr>${kids.map((k, i) => `<tr><th>${k[0]}<small>${k[1]}</small></th>${pets.map((_, j) => `<td><button data-k="${i}" data-p="${j}"></button></td>`).join('')}</tr>`).join('')}</table>${btn('Pronto!', 'primary')}</div></div>`;
          qa('.dz-logic button', A.st).forEach(b => b.onclick = () => { const i = +b.dataset.k, j = +b.dataset.p; m[i][j] = (m[i][j] + 1) % 3; b.className = ['', 'x', 'v'][m[i][j]]; b.textContent = ['', '✖', '✔'][m[i][j]]; sfx('click'); });
          q('.dz-btn', A.st).onclick = () => {
            const full = m.every(row => row.filter(v => v === 2).length === 1);
            if (!full) { A.bad('Marque um ✔ em cada linha.'); return; }
            check(A, m.every((row, i) => row[sol[i]] === 2), 'Detetive de primeira! 🕵️', 'Alguma pista não bate. Confira de novo!', () => { r++; play(); });
          };
        };
        play();
      }
    },
    {
      id: 'matriz', t: 'Matriz de figuras', ico: () => ico(range(9).map(i => { const r = Math.floor(i / 3), c = i % 3; return i === 8 ? `<text x="${36 + c * 22}" y="${22 + r * 22}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="16" fill="#8E6CEF">?</text>` : shape(r, 36 + c * 22, 16 + r * 22, 7, COR[c]); }).join('')),
      h: ['Olhe cada linha: o que muda e o que fica igual?', 'Agora olhe as colunas.', 'Forma, cor e quantidade: cada uma segue uma regra.'],
      run: A => E.pick(A, { rounds: [0, 1, 2, 3].map(k => { const m = matrixRound(k); return { say: 'Qual figura completa a matriz?', v: m.v, o: m.o, a: 0, cols: 4, why: 'Achou a regra! 🧠', after: v => { const c = qa('.c', v)[8]; if (c) c.innerHTML = fig(m.ans); return 400; } }; }) }, () => A.win())
    },
    {
      id: 'balancas', t: 'Quem pesa mais?', ico: () => `<svg viewBox="0 0 200 120">${miniBal('🍎', '🍐', -12).replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>`,
      h: ['O lado que desce é o mais pesado.', 'Monte uma fila: quem é mais pesado que quem?', 'Se 🍎 pesa mais que 🍐 e 🍐 mais que 🍊, então 🍎 pesa mais que 🍊.'],
      run: A => E.pick(A, { rounds: [balRound(3, false), balRound(4, true), balRound(5, false), balRound(5, true)] }, () => A.win())
    },
    {
      id: 'codigo', t: 'Código secreto', ico: () => ico(`${[0, 1, 2, 3].map(i => `<circle cx="${24 + i * 24}" cy="34" r="10" fill="${COR[[0, 3, 1, 2][i]]}" stroke="#1E2944" stroke-width="2"/>`).join('')}<circle cx="44" cy="64" r="5" fill="#1E2944"/><circle cx="58" cy="64" r="5" fill="#fff" stroke="#1E2944" stroke-width="2"/>`),
      h: ['⚫ = cor certa no lugar certo. ⚪ = cor certa no lugar errado.', 'Teste poucas cores de cada vez para descobrir quais existem.', 'Depois troque só a posição para descobrir o lugar.'],
      run: A => {
        const R = [[3, 4, 6], [4, 6, 8]]; A.rounds(R.length); let r = 0;
        const play = () => {
          const [len, nc, max] = R[r], secret = shuffle(range(nc)).slice(0, len); let guess = [], tries = 0;
          A.say(`Descubra o código de ${len} cores! Cores não se repetem.`);
          A.st.innerHTML = `<div class="sci-split"><div class="dz-wrap"><div class="dz-row" id="g"></div><div class="dz-pal" id="pal">${range(nc).map(c => `<button data-c="${c}">${peg(c)}</button>`).join('')}</div><div class="dz-row">${btn('↩')}${btn('Testar', 'primary')}</div><div class="dz-small">⚫ cor e lugar certos · ⚪ só a cor certa</div></div><div class="dz-hist" id="h"></div></div>`;
          const G = q('#g', A.st), H = q('#h', A.st), [undo, test] = qa('.dz-btn', A.st);
          const draw = () => { G.innerHTML = range(len).map(i => peg(guess[i])).join(''); qa('#pal button', A.st).forEach(b => b.classList.toggle('used', guess.includes(+b.dataset.c))); };
          qa('#pal button', A.st).forEach(b => b.onclick = () => { if (guess.length < len) { guess.push(+b.dataset.c); sfx('click'); draw(); } });
          undo.onclick = () => { guess.pop(); draw(); };
          test.onclick = () => {
            if (A.busy) return;
            if (guess.length < len) { A.say(`Escolha ${len} cores.`); return; }
            tries++; const bl = guess.filter((c, i) => secret[i] === c).length, wh = guess.filter(c => secret.includes(c)).length - bl;
            H.insertAdjacentHTML('afterbegin', `<div class="r"><b>${tries}</b>${guess.map(peg).join('')}<span class="dz-fb">${'<i class="b"></i>'.repeat(bl)}${'<i class="w"></i>'.repeat(wh)}</span></div>`);
            if (bl === len) { A.step(`Quebrou o código em ${tries} tentativas! 🔓`, () => { r++; play(); }, 1800); return; }
            if (tries > max) A.mistakes++;
            sfx('flip'); A.say(bl + wh ? `${'⚫'.repeat(bl)}${'⚪'.repeat(wh)} Continue!` : 'Nenhuma dessas cores! Isso também ajuda.');
            guess = []; draw();
          };
          draw();
        };
        play();
      }
    },
    {
      id: 'nonograma', t: 'Desenho escondido', ico: () => ico(NONO[0][0].map((row, r) => [...row].map((v, c) => `<rect x="${38 + c * 9}" y="${18 + r * 9}" width="8" height="8" fill="${v === '#' ? '#1E2944' : '#fff'}" stroke="#C9D3E3"/>`).join('')).join('') + `<text x="20" y="30" font-family="Baloo 2" font-weight="800" font-size="10">1 1</text>`),
      h: ['Os números dizem quantos quadrados pintados em seguida há na linha (ou coluna).', '"5" numa linha de 5: pinte tudo!', 'Clique duas vezes para marcar ✖ onde não pode pintar.'],
      run: A => {
        const pics = NONO.map(rpick); A.rounds(pics.length); let r = 0;
        const play = () => {
          const P = pics[r], n = P.length, sol = P.map(s => [...s].map(ch => ch === '#'));
          const rc = sol.map(runs), cc = range(n).map(c => runs(sol.map(x => x[c])));
          const g = sol.map(x => x.map(() => 0));
          A.say('Pinte os quadrados e descubra o desenho!');
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-nono" style="grid-template-columns:auto repeat(${n},48px)"></div></div>`;
          const B = q('.dz-nono', A.st);
          const draw = () => {
            const cur = g.map(x => x.map(v => v === 1));
            let h = '<div></div>' + cc.map((c, i) => `<div class="h v ${runs(cur.map(x => x[i])).join() === c.join() ? 'ok' : ''}">${c.map(x => `<span>${x}</span>`).join('')}</div>`).join('');
            g.forEach((row, i) => { h += `<div class="h ${runs(cur[i]).join() === rc[i].join() ? 'ok' : ''}">${rc[i].map(x => `<span>${x}</span>`).join('')}</div>` + row.map((v, j) => `<button class="c ${v === 1 ? 'on' : ''}" data-i="${i}" data-j="${j}">${v === 2 ? '✖' : ''}</button>`).join(''); });
            B.innerHTML = h;
            qa('.c', B).forEach(b => { b.onclick = () => tap(+b.dataset.i, +b.dataset.j, 1); b.oncontextmenu = e => { e.preventDefault(); tap(+b.dataset.i, +b.dataset.j, 2); }; });
            return cur;
          };
          const tap = (i, j, how) => {
            if (A.busy) return;
            g[i][j] = how === 2 ? (g[i][j] === 2 ? 0 : 2) : (g[i][j] + 1) % 3; sfx('click');
            const cur = draw();
            if (cur.every((row, i2) => runs(row).join() === rc[i2].join()) && range(n).every(c => runs(cur.map(x => x[c])).join() === cc[c].join())) A.step('Apareceu o desenho! 🖼️', () => { r++; play(); }, 1800);
          };
          draw();
        };
        play();
      }
    },
    {
      id: 'magico', t: 'Quadrado mágico', ico: () => ico([[2, 7, 6], [9, 5, 1], [4, 3, 8]].map((row, r) => row.map((v, c) => `<rect x="${33 + c * 18}" y="${12 + r * 18}" width="18" height="18" fill="#FFF6D8" stroke="#E0A400" stroke-width="1.5"/><text x="${42 + c * 18}" y="${26 + r * 18}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="13">${v}</text>`).join('')).join('')),
      h: ['Cada linha, coluna e diagonal precisa somar 15.', 'O 5 fica no meio.', 'Os números pares (2, 4, 6, 8) ficam nos cantos.'],
      run: A => {
        const K = [4, 2]; A.rounds(K.length); let r = 0, key = () => { };
        const play = () => {
          const sol = magicSol(), fix = range(9).map(() => false);
          fix[4] = true; shuffle([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, K[r] - 1).forEach(i => fix[i] = true);
          const g = range(9).map(i => fix[i] ? sol[Math.floor(i / 3)][i % 3] : null); let cur = null;
          A.say('Some <b>15</b> em todas as linhas, colunas e diagonais!');
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-row"><div class="dz-grid" style="--n:3;--s:82px"></div><div class="dz-clues" id="sums" style="font-family:var(--f-display);font-weight:800"></div></div><div class="dz-pal"></div></div>`;
          const G = q('.dz-grid', A.st), P = q('.dz-pal', A.st), S = q('#sums', A.st);
          const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], nm = ['linha 1', 'linha 2', 'linha 3', 'coluna 1', 'coluna 2', 'coluna 3', 'diagonal ↘', 'diagonal ↙'];
          const draw = () => {
            G.innerHTML = g.map((v, i) => `<button class="c ${fix[i] ? 'fix' : ''}" data-i="${i}">${v == null ? '' : v}</button>`).join('');
            P.innerHTML = range(9).map(k => k + 1).map(v => `<button data-v="${v}" class="${g.includes(v) ? 'used' : ''} ${cur === v ? 'on' : ''}">${v}</button>`).join('');
            S.innerHTML = lines.map((L, k) => { const vs = L.map(i => g[i]), full = vs.every(v => v != null), s = vs.reduce((a, v) => a + (v || 0), 0); return `<span style="font-size:14px;color:${full ? (s === 15 ? 'var(--good)' : 'var(--bad)') : 'var(--ink2)'}">${nm[k]}: ${s}</span>`; }).join('');
            qa('button', P).forEach(b => b.onclick = () => { cur = +b.dataset.v; sfx('click'); draw(); });
            qa('.c', G).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (fix[i] || A.busy) return; if (g[i] != null) g[i] = null; else if (cur != null) { g[i] = cur; cur = null; } sfx('click'); draw(); done(); });
          };
          const done = () => {
            if (g.some(v => v == null)) return;
            check(A, lines.every(L => L.reduce((a, i) => a + g[i], 0) === 15), 'Mágico! Tudo soma 15. ✨', 'Alguma soma não deu 15. Troque números de lugar!', () => { r++; play(); });
          };
          key = k => { if (!g.includes(k)) { cur = k; draw(); } };
          draw();
        };
        A.on(document, 'keydown', e => { const k = +e.key; if (k >= 1 && k <= 9 && !A.busy) key(k); });
        play();
      }
    }
  ]
});
})();
