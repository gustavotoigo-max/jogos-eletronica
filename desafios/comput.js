/* Oficina Faísca — Desafios da mente: Pensamento computacional (estilo Bebras e CS Unplugged) */
(function () {
"use strict";
const { rnd, rpick, range, ico, emo, check, btn, COR, q, qa, el, shuffle } = DES;

/* ---------- robô ---------- */
const DIR = { '↑': [-1, 0], '↓': [1, 0], '←': [0, -1], '→': [0, 1] };
function parseMap(M) {
  const n = M.length; let R, S; const rock = M.map((row, r) => [...row].map((ch, c) => { if (ch === 'R') R = [r, c]; if (ch === '*') S = [r, c]; return ch === '#'; }));
  // menor caminho (para o limite de comandos)
  const dist = M.map(row => [...row].map(() => -1)); dist[R[0]][R[1]] = 0; const Q = [R];
  while (Q.length) { const [r, c] = Q.shift(); Object.values(DIR).forEach(([dr, dc]) => { const a = r + dr, b = c + dc; if (a >= 0 && b >= 0 && a < n && b < n && !rock[a][b] && dist[a][b] < 0) { dist[a][b] = dist[r][c] + 1; Q.push([a, b]); } }); }
  return { n, R, S, rock, best: dist[S[0]][S[1]] };
}

// mapas sorteados a cada vez. Níveis 0 e 1: pedras ao acaso, com caminho garantido (o limite de setas é o menor caminho + 2).
// Nível 2: o caminho é uma escada, que só cabe no limite de 3 setas porque o programa repete.
function robotMap(level) {
  const n = 6, rc = i => [Math.floor(i / n), i % n];
  for (let t = 0; t < 3000; t++) {
    const g = range(n).map(() => Array(n).fill('.')), put = (i, ch) => { const [r, c] = rc(i); g[r][c] = ch; };
    if (level < 2) {
      const cells = shuffle(range(n * n));
      cells.slice(2, 2 + (level ? 11 : 8)).forEach(i => put(i, '#')); put(cells[0], 'R'); put(cells[1], '*');
      const m = g.map(r => r.join('')), best = parseMap(m).best;
      if (best >= (level ? 9 : 6) && best <= (level ? 12 : 8)) return { m };
    } else {
      const loop = rnd(3, 5), dv = rpick([-1, 1]), dh = rpick([-1, 1]), prog = shuffle([dv < 0 ? '↑' : '↓', dh < 0 ? '←' : '→']);
      let r = dv < 0 ? rnd(loop, n - 1) : rnd(0, n - 1 - loop), c = dh < 0 ? rnd(loop, n - 1) : rnd(0, n - 1 - loop);
      const R = r * n + c, path = new Set([R]);
      for (let k = 0; k < loop; k++) prog.forEach(d => { r += DIR[d][0]; c += DIR[d][1]; path.add(r * n + c); });
      // uma pedra no outro começo possível: a ordem das setas importa
      const alt = [rc(R)[0] + DIR[prog[1]][0], rc(R)[1] + DIR[prog[1]][1]], free = shuffle(range(n * n).filter(i => !path.has(i)));
      if (Math.random() < .6) put(alt[0] * n + alt[1], '#');
      free.slice(0, 8).forEach(i => put(i, '#')); put(R, 'R'); put(r * n + c, '*');
      return { m: g.map(x => x.join('')), loop, max: 3 };
    }
  }
  return { m: ['R.....', '.##.#.', '...#..', '.#...#', '.#.#..', '...#.*'] };
}

/* ---------- tubos ---------- */
const BCOL = ['#EC4D6A', '#3E8EF7', '#FFC93C', '#1FB36B', '#8E6CEF'];

/* ---------- caminho mais curto ---------- */
const GRAPHS = [
  { p: { S: [60, 170], A: [210, 70], B: [210, 270], C: [380, 70], D: [380, 270], T: [530, 170] }, e: [['S', 'A'], ['S', 'B'], ['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'C'], ['C', 'D'], ['C', 'T'], ['D', 'T']] },
  { p: { S: [50, 170], A: [170, 60], B: [170, 280], C: [300, 170], D: [430, 60], E: [430, 280], T: [555, 170] }, e: [['S', 'A'], ['S', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D'], ['C', 'D'], ['C', 'E'], ['B', 'E'], ['D', 'E'], ['D', 'T'], ['E', 'T']] }
];
function dijkstra(G, w) {
  const d = {}; Object.keys(G.p).forEach(k => d[k] = Infinity); d.S = 0; const done = new Set();
  while (done.size < Object.keys(d).length) {
    const u = Object.keys(d).filter(k => !done.has(k)).sort((a, b) => d[a] - d[b])[0]; done.add(u);
    G.e.forEach(([a, b], i) => { if (a === u && d[a] + w[i] < d[b]) d[b] = d[a] + w[i]; if (b === u && d[b] + w[i] < d[a]) d[a] = d[b] + w[i]; });
  }
  return d.T;
}

/* ---------- cifra ---------- */
const WORDS = ['CASA', 'BOLA', 'GATO', 'PILHA', 'ROBO', 'LUZ', 'FIO', 'MOTOR', 'LAMPADA', 'ESTRELA', 'PLANETA', 'IMA', 'CHAVE', 'SOM', 'FAISCA', 'CIRCUITO'];
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const shift = (w, k) => [...w].map(ch => ABC[(ABC.indexOf(ch) + k + 26) % 26]).join('');

SCI.area({
  id: 'comput', hub: 'des', name: 'Pensamento computacional', bg: '#E3F1FF',
  icon: () => `<svg viewBox="0 0 60 60"><text x="30" y="44" text-anchor="middle" font-size="38">🤖</text></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(30 20)">${range(16).map(i => `<rect x="${(i % 4) * 28}" y="${Math.floor(i / 4) * 28}" width="26" height="26" rx="5" fill="${[5, 6, 9].includes(i) ? '#8E9BB0' : '#fff'}" stroke="#C9D3E3" stroke-width="2"/>`).join('')}<text x="13" y="21" text-anchor="middle" font-size="20">🤖</text><text x="97" y="105" text-anchor="middle" font-size="20">⭐</text></g><g transform="translate(170 30)">${[0, 1, 2].map(i => `<rect x="${i * 38}" y="0" width="30" height="90" rx="12" fill="rgba(227,241,255,.8)" stroke="#8E9BB0" stroke-width="3"/>${[0, 1, 2].map(j => `<circle cx="${i * 38 + 15}" cy="${76 - j * 24}" r="10" fill="${BCOL[(i + j) % 3]}" stroke="#1E2944" stroke-width="2"/>`).join('')}`).join('')}</g></svg>`,
  ex: [
    {
      id: 'robo', t: 'Programe o robô', ico: () => emo('🤖', 54),
      h: ['Cada seta anda uma casa.', 'Planeje o caminho inteiro antes de apertar ▶.', 'No último, o programa repete! Pense num pedaço de escada.'],
      run: A => {
        A.rounds(3); let r = 0;
        const play = () => {
          const M = robotMap(r), G = parseMap(M.m), max = M.max || G.best + 2; let prog = [], running = false;
          A.say(M.loop ? `O programa vai <b>repetir ${M.loop}×</b>! Use no máximo ${max} setas.` : `Leve o 🤖 até a ⭐ com no máximo ${max} setas.`);
          A.st.innerHTML = `<div class="sci-split"><div class="dz-wrap"><div class="dz-board" style="grid-template-columns:repeat(${G.n},56px)">${G.rock.map((row, i) => row.map((k, j) => `<div class="c ${k ? 'rock' : ''}">${k ? '🪨' : i === G.S[0] && j === G.S[1] ? '⭐' : ''}</div>`).join('')).join('')}<div class="bot">🤖</div></div></div>
            <div class="dz-wrap">${M.loop ? `<div class="dz-big">🔁 ${M.loop}×</div>` : ''}<div class="dz-prog"></div><div class="dz-cmds dz-row">${Object.keys(DIR).map(d => `<button data-d="${d}">${d}</button>`).join('')}</div><div class="dz-row">${btn('▶ Rodar', 'primary')}${btn('Apagar')}</div></div></div>`;
          const bot = q('.bot', A.st), P = q('.dz-prog', A.st);
          const put = ([r0, c0]) => { bot.style.left = (5 + c0 * 59) + 'px'; bot.style.top = (5 + r0 * 59) + 'px'; };
          const drawP = (hl = -1) => { P.innerHTML = range(max).map(i => prog[i] ? `<button data-i="${i}" class="${i === hl ? 'run' : ''}">${prog[i]}</button>` : '<span class="dz-slot"></span>').join(''); qa('button', P).forEach(b => b.onclick = () => { if (running) return; prog.splice(+b.dataset.i, 1); drawP(); }); };
          put(G.R); drawP();
          qa('.dz-cmds button', A.st).forEach(b => b.onclick = () => { if (running || prog.length >= max) return; prog.push(b.dataset.d); sfx('click'); drawP(); });
          const [run, clr] = qa('.dz-btn', A.st);
          clr.onclick = () => { if (running) return; prog = []; drawP(); put(G.R); };
          run.onclick = () => {
            if (running || !prog.length || A.busy) return; running = true;
            const steps = []; for (let k = 0; k < (M.loop || 1); k++) prog.forEach((d, i) => steps.push([d, i]));
            let pos = G.R.slice(), s = 0; put(pos);
            const tick = () => {
              if (s >= steps.length) {
                running = false;
                if (pos[0] === G.S[0] && pos[1] === G.S[1]) { A.step('Chegou! 🤖⭐', () => { r++; play(); }); return; }
                A.bad('Não chegou na ⭐. Ajuste o programa!'); A.later(() => put(G.R), 700); drawP(); return;
              }
              const [d, i] = steps[s++], [dr, dc] = DIR[d], a = pos[0] + dr, b = pos[1] + dc; drawP(i);
              if (a < 0 || b < 0 || a >= G.n || b >= G.n || G.rock[a][b]) { running = false; A.bad(a < 0 || b < 0 || a >= G.n || b >= G.n ? 'Ops, saiu do mapa!' : 'Bateu na pedra! 🪨'); A.later(() => { put(G.R); drawP(); }, 700); return; }
              pos = [a, b]; put(pos); tone(500 + s * 30, .08, 'square', .05); A.later(tick, 380);
            };
            tick();
          };
        };
        play();
      }
    },
    {
      id: 'tubos', t: 'Tubos de cores', ico: () => ico([0, 1, 2].map(i => `<rect x="${26 + i * 26}" y="10" width="18" height="64" rx="8" fill="#E3F1FF" stroke="#8E9BB0" stroke-width="2"/>${[0, 1, 2].map(j => `<circle cx="${35 + i * 26}" cy="${64 - j * 18}" r="7" fill="${BCOL[(i * 2 + j) % 3]}" stroke="#1E2944" stroke-width="1.5"/>`).join('')}`).join('')),
      h: ['Só a bolinha de cima sai.', 'Ela só pode cair num tubo vazio ou em cima da mesma cor.', 'Use os tubos vazios para guardar bolinhas por um tempo.'],
      run: A => {
        const R = [3, 4]; A.rounds(R.length); let r = 0;
        const play = () => {
          const nc = R[r], cap = 4; let T;
          do { const balls = shuffle([].concat(...range(nc).map(c => Array(cap).fill(c)))); T = range(nc).map(i => balls.slice(i * cap, i * cap + cap)).concat([[], []]); } while (T.some(t => t.length === cap && t.every(v => v === t[0])));
          let sel = -1, moves = 0;
          A.say('Separe as cores: cada tubo com uma cor só!');
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-tubes"></div><div class="dz-small">movimentos: <b id="mv">0</b></div></div>`;
          const W = q('.dz-tubes', A.st);
          const draw = () => { W.innerHTML = T.map((t, i) => `<div class="dz-tube ${i === sel ? 'sel' : ''}" data-i="${i}">${t.map(c => `<span class="ball" style="background:${BCOL[c]}"></span>`).join('')}</div>`).join(''); q('#mv', A.st).textContent = moves; qa('.dz-tube', W).forEach(d => d.onclick = () => tap(+d.dataset.i)); };
          const tap = i => {
            if (A.busy) return;
            if (sel < 0) { if (T[i].length) { sel = i; sfx('click'); draw(); } return; }
            if (sel === i) { sel = -1; draw(); return; }
            const a = T[sel], b = T[i], c = a[a.length - 1];
            if (b.length >= cap || (b.length && b[b.length - 1] !== c)) { A.bad(b.length >= cap ? 'Esse tubo está cheio!' : 'Só em cima da mesma cor!'); sel = -1; draw(); return; }
            b.push(a.pop()); sel = -1; moves++; tone(600, .06, 'sine', .08); draw();
            if (T.every(t => !t.length || (t.length === cap && t.every(v => v === t[0])))) A.step(`Separou tudo em ${moves} movimentos! 🎨`, () => { r++; play(); }, 1800);
          };
          draw();
        };
        play();
      }
    },
    {
      id: 'binario', t: 'Números binários', ico: () => ico(`${[8, 4, 2, 1].map((v, i) => `<rect x="${12 + i * 25}" y="14" width="22" height="34" rx="4" fill="${i === 1 ? '#3E8EF7' : '#fff'}" stroke="#1E2944" stroke-width="2"/><text x="${23 + i * 25}" y="70" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="16">${i === 1 ? 0 : 1}</text>`).join('')}`),
      h: ['Cada cartão tem o dobro de pontos do cartão da direita.', 'Comece pelo maior cartão que cabe no número.', 'Cartão virado para cima = 1. Virado para baixo = 0. Assim o computador guarda números!'],
      run: A => {
        const R = [[4, rpick([5, 6, 9, 10, 12])], [4, rpick([7, 11, 13, 14])], [5, rnd(17, 23)], [5, rnd(24, 31)]];
        A.rounds(R.length); let r = 0;
        const play = () => {
          const [n, tgt] = R[r], vals = range(n).map(i => 2 ** (n - 1 - i)), on = vals.map(() => false);
          A.say(`Vire os cartões para mostrar <b>${tgt}</b> pontos!`);
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-big">🎯 ${tgt}</div><div class="dz-cards">${vals.map((v, i) => `<div class="dz-card off" data-i="${i}"><div class="dots">${'<i></i>'.repeat(v)}</div><b>${v}</b></div>`).join('')}</div><div class="dz-bits"></div><div class="dz-small">pontos: <b id="sum" style="font-size:22px">0</b></div></div>`;
          const draw = () => { qa('.dz-card', A.st).forEach((c, i) => c.classList.toggle('off', !on[i])); q('.dz-bits', A.st).innerHTML = on.map(v => `<span style="color:${v ? 'var(--sky)' : 'var(--ink2)'}">${v ? 1 : 0}</span>`).join(''); const s = vals.reduce((a, v, i) => a + (on[i] ? v : 0), 0); q('#sum', A.st).textContent = s; return s; };
          qa('.dz-card', A.st).forEach(c => c.onclick = () => { if (A.busy) return; const i = +c.dataset.i; on[i] = !on[i]; sfx('flip'); if (draw() === tgt) A.step(`${tgt} em binário é ${on.map(v => v ? 1 : 0).join('')}!`, () => { r++; play(); }, 1900); });
          draw();
        };
        play();
      }
    },
    {
      id: 'cifra', t: 'Mensagem secreta', ico: () => ico(`<rect x="20" y="22" width="80" height="40" rx="8" fill="#1E2944"/><text x="60" y="50" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#FFC93C">DDVD</text>`),
      h: ['A chave diz quantas letras a mensagem andou para a frente.', 'Para decifrar, ande para trás no alfabeto.', 'No último, teste chaves até aparecer uma palavra de verdade.'],
      run: A => {
        const ws = shuffle(WORDS), K = [1, rnd(2, 4), rnd(5, 11)]; A.rounds(K.length); let r = 0;
        const abc = `<div class="dz-abc">${[...ABC].map((ch, i) => `<span>${ch}<i>${i + 1}</i></span>`).join('')}</div>`;
        const play = () => {
          const w = ws[r], k = K[r], code = shift(w, k);
          A.st.innerHTML = `<div class="dz-wrap">${abc}<div class="dz-row"><span class="dz-big">🔑 ${r < 2 ? '+' + k : '?'}</span><div class="dz-word">${[...code].map(ch => `<span>${ch}</span>`).join('')}</div></div><div id="ans" class="dz-wrap"></div></div>`;
          const ans = q('#ans', A.st);
          if (r < 2) {
            A.say(`Cada letra andou <b>${k}</b> para a frente. Decifre e digite!`);
            ans.innerHTML = `<div class="dz-row"><input class="dz-in" maxlength="${w.length}" autocomplete="off" spellcheck="false">${btn('Conferir', 'primary')}</div>`;
            const inp = q('input', ans), go = () => { const v = inp.value.toUpperCase().normalize('NFD').replace(/[^A-Z]/g, ''); if (v.length < w.length) { A.say(`A palavra tem ${w.length} letras.`); return; } check(A, v === w, `Decifrou: ${w}! 🕵️`, 'Hmm, confira letra por letra.', () => { r++; play(); }); };
            q('.dz-btn', ans).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => inp.focus(), 50);
          } else {
            A.say('Agora a chave é segredo! Gire a chave até ler uma palavra.');
            ans.innerHTML = `<div class="dz-word dec"></div><div class="ctl" style="width:min(420px,100%)"><label><span>chave <output>0</output></span><input type="range" min="0" max="25" value="0"></label></div>${btn('É essa!', 'primary')}`;
            const rg = q('input', ans), out = q('output', ans), dec = q('.dz-word.dec', ans);
            const upd = () => { out.textContent = rg.value; dec.innerHTML = [...shift(code, -rg.value)].map(ch => `<span>${ch}</span>`).join(''); };
            rg.oninput = upd; upd();
            q('.dz-btn', ans).onclick = () => check(A, +rg.value === k, `A chave era ${k}: ${w}! 🔓`, 'Isso não é uma palavra. Continue girando!', () => { r++; play(); });
          }
        };
        play();
      }
    },
    {
      id: 'caminho', t: 'Caminho mais curto', ico: () => ico(`<path d="M14 60L44 20L76 60L106 24" fill="none" stroke="#8E9BB0" stroke-width="4"/><circle cx="14" cy="60" r="9" fill="#FFC93C" stroke="#1E2944" stroke-width="2"/><circle cx="44" cy="20" r="7" fill="#fff" stroke="#1E2944" stroke-width="2"/><circle cx="76" cy="60" r="7" fill="#fff" stroke="#1E2944" stroke-width="2"/><circle cx="106" cy="24" r="9" fill="#1FB36B" stroke="#1E2944" stroke-width="2"/>`),
      h: ['Some os números das estradas que você usar.', 'O caminho com menos estradas nem sempre é o mais curto!', 'Clique na última cidade para voltar uma casa.'],
      run: A => {
        A.rounds(GRAPHS.length); let r = 0;
        const play = () => {
          const G = GRAPHS[r], w = G.e.map(() => rnd(1, 9)), best = dijkstra(G, w); let path = ['S'];
          const adj = (a, b) => G.e.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a));
          const total = () => path.slice(1).reduce((s, n, i) => s + w[adj(path[i], n)], 0);
          A.say('Vá da 🏠 até a 🏁 pelo caminho <b>mais curto</b>!');
          A.st.innerHTML = `<div class="dz-wrap"><svg viewBox="0 0 600 340" class="big" style="max-width:720px"></svg><div class="dz-small">total: <b id="tt" style="font-size:24px">0</b></div></div>`;
          const sv = q('svg', A.st);
          const draw = () => {
            const used = new Set(path.slice(1).map((n, i) => adj(path[i], n)));
            sv.innerHTML = G.e.map(([a, b], i) => { const [x1, y1] = G.p[a], [x2, y2] = G.p[b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${used.has(i) ? '#F5A300' : '#C9D3E3'}" stroke-width="${used.has(i) ? 12 : 9}" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="17" fill="#fff" stroke="#1E2944" stroke-width="2.5"/><text x="${mx}" y="${my + 7}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20">${w[i]}</text>`; }).join('') +
              Object.entries(G.p).map(([k, [x, y]]) => `<g class="cell" data-k="${k}"><circle cx="${x}" cy="${y}" r="30" fill="${path.includes(k) ? '#FFF6D8' : '#fff'}" stroke="${path[path.length - 1] === k ? '#F5A300' : '#1E2944'}" stroke-width="4"/><text x="${x}" y="${y + 12}" text-anchor="middle" font-size="30">${k === 'S' ? '🏠' : k === 'T' ? '🏁' : '🌳'}</text></g>`).join('');
            q('#tt', A.st).textContent = total();
            qa('.cell', sv).forEach(g => g.onclick = () => tap(g.dataset.k));
          };
          const tap = k => {
            if (A.busy) return; const last = path[path.length - 1];
            if (k === last && path.length > 1) { path.pop(); sfx('click'); draw(); return; }
            if (adj(last, k) < 0 || path.includes(k)) { A.say('Escolha uma cidade ligada à última por uma estrada.'); return; }
            path.push(k); sfx('click'); draw();
            if (k === 'T') { const t = total(); if (!check(A, t === best, `${t} é o menor caminho! 🏁`, `Deu ${t}. Dá para chegar com menos!`, () => { r++; play(); })) A.later(() => { path = ['S']; draw(); }, 900); }
          };
          draw();
        };
        play();
      }
    },
    {
      id: 'ordenar', t: 'Ordene as caixas', ico: () => `<svg viewBox="0 0 200 120">${DES.miniBal('📦', '📦', 12).replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>`,
      h: ['Escolha duas caixas para pesar.', 'Compare vizinhas: se a da esquerda for mais pesada, troque!', 'Repita passando pela fila até não precisar trocar mais.'],
      run: A => {
        const N = [4, 5]; A.rounds(N.length); let r = 0;
        const play = () => {
          const n = N[r], L = 'ABCDE'.slice(0, n).split(''), wt = {}; shuffle(range(n)).forEach((v, i) => wt[L[i]] = v);
          let row = shuffle(L); while (row.every((x, i) => i === 0 || wt[row[i - 1]] < wt[x])) row = shuffle(L);
          let sel = [], weighs = 0;
          A.say('Ordene da <b>mais leve</b> ⬅ até a <b>mais pesada</b> ➡. Pese duas por vez!');
          A.st.innerHTML = `<div class="dz-wrap"><div id="bal" style="min-height:120px">${DES.miniBal('', '', 0)}</div><div class="dz-row" id="row"></div><div class="dz-row">${btn('⇄ Trocar')}${btn('Pronto!', 'primary')}</div><div class="dz-small">pesagens: <b id="wg">0</b></div></div>`;
          const R = q('#row', A.st), B = q('#bal', A.st), [sw, ok] = qa('.dz-btn', A.st);
          const box = (k, on) => `<button class="sci-opt ${on ? 'on' : ''}" data-k="${k}" style="width:86px;min-height:86px;${on ? 'border-color:var(--volt2);background:#FFF6D8' : ''}"><span style="font-size:36px">📦</span><b style="font-size:22px;color:${COR[L.indexOf(k)]}">${k}</b></button>`;
          const draw = () => { R.innerHTML = `<span class="dz-small">leve</span>${row.map(k => box(k, sel.includes(k))).join('')}<span class="dz-small">pesada</span>`; qa('.sci-opt', R).forEach(b => b.onclick = () => tap(b.dataset.k)); q('#wg', A.st).textContent = weighs; };
          const tap = k => {
            if (A.busy) return;
            if (sel.includes(k)) sel = sel.filter(x => x !== k); else { if (sel.length === 2) sel = []; sel.push(k); }
            sfx('click');
            if (sel.length === 2) { const [a, b] = row.filter(x => sel.includes(x)); weighs++; B.innerHTML = DES.miniBal(a, b, wt[a] > wt[b] ? -12 : 12); }
            draw();
          };
          sw.onclick = () => { if (sel.length !== 2) { A.say('Escolha duas caixas para trocar.'); return; } const i = row.indexOf(sel[0]), j = row.indexOf(sel[1]); [row[i], row[j]] = [row[j], row[i]]; sfx('flip'); draw(); };
          ok.onclick = () => check(A, row.every((x, i) => i === 0 || wt[row[i - 1]] < wt[x]), `Em ordem, com ${weighs} pesagens! ⚖️`, 'Ainda tem caixa fora de ordem. Pese de novo!', () => { r++; play(); });
          draw();
        };
        play();
      }
    },
    {
      id: 'paridade', t: 'Truque da paridade', ico: () => ico(range(16).map(i => `<circle cx="${36 + (i % 4) * 16}" cy="${14 + Math.floor(i / 4) * 16}" r="6" fill="${[1, 4, 6, 9, 10, 15].includes(i) ? '#1E2944' : '#fff'}" stroke="${i % 4 === 3 || i > 11 ? '#8E6CEF' : '#1E2944'}" stroke-width="2"/>`).join('')),
      h: ['Conte as bolinhas escuras de cada linha e coluna.', 'Na parte roxa, pinte para cada linha e coluna ficar com número PAR de escuras.', 'A bolinha trocada deixa sua linha E sua coluna ímpares.'],
      run: A => {
        A.rounds(3); let r = 0; const n = 5;
        const make = () => { const g = range(n).map(() => range(n).map(() => Math.random() < .45)); range(n - 1).forEach(i => { g[i][n - 1] = g[i].slice(0, n - 1).filter(Boolean).length % 2 === 1; }); range(n).forEach(j => { g[n - 1][j] = range(n - 1).filter(i => g[i][j]).length % 2 === 1; }); return g; };
        const even = g => range(n).every(i => g[i].filter(Boolean).length % 2 === 0) && range(n).every(j => range(n).filter(i => g[i][j]).length % 2 === 0);
        const play = () => {
          const g = make(), isP = (i, j) => i === n - 1 || j === n - 1;
          A.st.innerHTML = `<div class="dz-wrap"><div style="position:relative"><div class="dz-grid dz-par" style="--n:${n};--s:52px;background:#E7EEF7"></div></div><div class="dz-row" id="act"></div></div>`;
          const G = q('.dz-grid', A.st), act = q('#act', A.st);
          const draw = (click) => { G.innerHTML = g.map((row, i) => row.map((v, j) => `<button class="c ${v ? 'on' : ''} ${isP(i, j) ? 'p' : ''}" data-i="${i}" data-j="${j}"></button>`).join('')).join(''); qa('.c', G).forEach(b => b.onclick = () => click(+b.dataset.i, +b.dataset.j)); };
          if (r === 0) {
            range(n).forEach(i => range(n).forEach(j => { if (isP(i, j)) g[i][j] = false; }));
            A.say('Pinte as bolinhas <b>roxas</b> para cada linha e coluna ter um número <b>par</b> de escuras.');
            const click = (i, j) => { if (!isP(i, j) || A.busy) return; g[i][j] = !g[i][j]; sfx('click'); draw(click); };
            draw(click); act.innerHTML = btn('Pronto!', 'primary');
            q('.dz-btn', act).onclick = () => check(A, even(g), 'Tudo par! Agora vem a mágica… 🎩', 'Alguma linha ou coluna está ímpar. Conte de novo!', () => { r++; play(); });
          } else {
            A.say('Olhe bem… vou trocar <b>uma</b> bolinha escondido! 🎩');
            draw(() => { }); act.innerHTML = btn('Pode trocar!', 'primary');
            q('.dz-btn', act).onclick = () => {
              act.innerHTML = ''; const cover = el('<div class="dz-cover">🎩</div>'); G.parentNode.appendChild(cover); sfx('flip');
              const fi = rnd(0, n - 1), fj = rnd(0, n - 1); g[fi][fj] = !g[fi][fj];
              A.later(() => {
                cover.remove(); A.say('Qual bolinha eu troquei? 🤔');
                const click = (i, j) => { if (A.busy) return; if (!check(A, i === fi && j === fj, 'Descobriu! É assim que computadores acham erros. 🧠', 'Não foi essa. Procure a linha e a coluna ímpares!', () => { r++; play(); })) return; qa('.c', G)[i * n + j].style.boxShadow = '0 0 0 5px var(--good)'; };
                draw(click);
              }, 1300);
            };
          }
        };
        play();
      }
    }
  ]
});
})();
