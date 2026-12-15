/* Oficina Faísca — Desafios da mente: Estratégia e números */
(function () {
"use strict";
const { rnd, rpick, range, ico, emo, check, btn, COR, q, qa, el, shuffle } = DES;

/* ---------- pirâmide ---------- */
// tijolos: linha 0 = base (4), linha 3 = topo (1). Cada tijolo = soma dos dois de baixo.
function pyrSolve(known) {
  const k = known.map(r => r.slice()); let changed = true;
  while (changed) {
    changed = false;
    for (let r = 1; r < 4; r++) for (let i = 0; i < 4 - r; i++) {
      const t = k[r][i], a = k[r - 1][i], b = k[r - 1][i + 1], n = [t, a, b].filter(v => v != null).length;
      if (n !== 2) continue;
      if (t == null) k[r][i] = a + b; else if (a == null) k[r - 1][i] = t - b; else k[r - 1][i + 1] = t - a;
      changed = true;
    }
  }
  return k.every(r => r.every(v => v != null));
}
function pyrRound(level) {
  const base = range(4).map(() => rnd(1, level ? 9 : 6)), sol = [base];
  for (let r = 1; r < 4; r++) sol.push(range(4 - r).map(i => sol[r - 1][i] + sol[r - 1][i + 1]));
  let mask;
  if (!level) mask = sol.map((row, r) => row.map(() => r === 0));
  else {
    const cells = []; sol.forEach((row, r) => row.forEach((_, i) => cells.push([r, i])));
    for (let t = 0; t < 400; t++) {
      const pick = new Set(shuffle(cells).slice(0, 4).map(c => c.join())); mask = sol.map((row, r) => row.map((_, i) => pick.has(r + ',' + i)));
      const notBase = mask[0].filter(Boolean).length < (level === 1 ? 3 : 2), top = level === 2 ? mask[3][0] : true;
      if (notBase && top && pyrSolve(sol.map((row, r) => row.map((v, i) => mask[r][i] ? v : null)))) return { sol, mask };
    }
    mask = sol.map((row, r) => row.map((_, i) => r === 0 || (r === 3 && i === 0)));
  }
  return { sol, mask };
}

/* ---------- frutas ---------- */
const FRU = ['🍎', '🍌', '🍇'];
function fruitRound(k) {
  let [a, b, c] = shuffle(range(9).map(i => i + 1)).slice(0, 3);
  if (k === 2 && a < b) [a, b] = [b, a];
  const [A, B, C] = FRU;
  if (k === 0) return { eq: [[`${A} + ${A}`, 2 * a], [`${A} + ${B}`, a + b], [`${B} + ${C}`, b + c]], ask: `${C} + ${A}`, ans: c + a };
  if (k === 1) return { eq: [[`${A} + ${A} + ${A}`, 3 * a], [`${B} + ${B} + ${A}`, 2 * b + a], [`${C} + ${B} + ${B}`, c + 2 * b]], ask: `${A} + ${B} × ${C}`, ans: a + b * c };
  return { eq: [[`${A} + ${B}`, a + b], [`${A} − ${B}`, a - b], [`${C} × ${C}`, c * c]], ask: `${A} + ${B} + ${C}`, ans: a + b + c };
}

/* ---------- travessia ---------- */
const RIV = { lobo: '🐺', cabra: '🐐', couve: '🥬' };

SCI.area({
  id: 'estrat', hub: 'des', name: 'Estratégia e números', bg: '#FFF4D1',
  icon: () => `<svg viewBox="0 0 60 60"><text x="30" y="44" text-anchor="middle" font-size="38">♞</text></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(40 40)">${[3, 2, 1].map((n, r) => range(n).map(i => `<rect x="${i * 38 + r * 19}" y="${70 - r * 30 - 30}" width="36" height="28" rx="6" fill="#FFE08A" stroke="#E0A400" stroke-width="2.5"/>`).join('')).join('')}<text x="57" y="0" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20">?</text></g><g transform="translate(200 120)">${[0, 1, 2].map(i => `<rect x="${-40 + i * 4}" y="${-14 - i * 16}" width="${80 - i * 8}" height="14" rx="7" fill="${COR[i]}" stroke="#1E2944" stroke-width="2"/>`).join('')}<path d="M0 -70V0" stroke="#8C5A2B" stroke-width="5"/></g></svg>`,
  ex: [
    {
      id: 'nim', t: 'Último palito', ico: () => ico(range(7).map(i => `<rect x="${22 + i * 11}" y="16" width="6" height="52" rx="3" fill="#F5C07A" stroke="#8C5A2B" stroke-width="1.5"/><rect x="${22 + i * 11}" y="16" width="6" height="9" rx="3" fill="#E5484D"/>`).join('')),
      h: ['Quem pegar o ÚLTIMO palito ganha.', 'Tente deixar 4 palitos para o robô (ou 8, 12…).', 'Na 2ª partida pode pegar até 4: deixe 5, 10, 15…'],
      run: A => {
        const R = [[3, rpick([13, 15, 17, 18])], [4, rpick([17, 18, 19, 21, 22])]]; A.rounds(R.length); let r = 0;
        const play = () => {
          const [m, n0] = R[r]; let n = n0, busy = false;
          A.say(`Pegue de 1 a ${m} palitos. Quem pegar o <b>último</b> ganha! Você começa.`);
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-row"><span class="dz-big">🧒</span><span class="dz-big" style="color:var(--ink2)">vs</span><span class="dz-big">🤖</span></div><div class="dz-sticks">${range(n0).map(() => '<i></i>').join('')}</div><div class="dz-big" id="left">${n0}</div><div class="dz-row">${range(m).map(k => btn(`Pegar ${k + 1}`)).join('')}</div></div>`;
          const sticks = qa('.dz-sticks i', A.st), bs = qa('.dz-btn', A.st);
          const take = k => { for (let i = 0; i < k; i++) sticks[n0 - n + i].classList.add('gone'); n -= k; q('#left', A.st).textContent = n; tone(400 + n * 20, .07, 'triangle', .08); };
          bs.forEach((b, i) => b.onclick = () => {
            if (busy || A.busy || i + 1 > n) return; busy = true; take(i + 1);
            if (!n) { A.step('Você pegou o último! 🏆', () => { r++; play(); }, 1600); return; }
            A.say('Vez do robô… 🤖');
            A.later(() => {
              let k = n % (m + 1); if (!k || (r === 0 && Math.random() < .35)) k = rnd(1, Math.min(m, n));
              take(k);
              if (!n) { A.bad(`O robô pegou o último. Vamos de novo!`); A.later(play, 1600); return; }
              A.say(`O robô pegou ${k}. Sobraram <b>${n}</b>. Sua vez!`); busy = false;
            }, 900);
          });
        };
        play();
      }
    },
    {
      id: 'travessia', t: 'Travessia do rio', ico: () => emo('⛵', 54),
      h: ['O barco leva você e só mais um.', 'Lobo e cabra sozinhos: o lobo come a cabra. Cabra e couve sozinhas: a cabra come a couve.', 'Você pode trazer alguém de volta no barco!'],
      run: A => {
        A.rounds(1);
        const play = () => {
          const at = { lobo: 'L', cabra: 'L', couve: 'L' }; let side = 'L', pass = null, moving = false, trips = 0;
          A.say('Leve todos para o outro lado do rio! Clique para pôr no barco.');
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-river"><svg viewBox="0 0 800 300"><rect width="800" height="300" fill="#BDEFD2"/><path d="M220 0H580V300H220z" fill="#6FB2FF"/><path d="M240 60q20 -8 40 0M420 200q20 -8 40 0M330 120q20 -8 40 0M480 50q20 -8 40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><g id="items"></g><g id="boat"><path d="M-70 0h140l-24 34h-92z" fill="#B57B48" stroke="#1E2944" stroke-width="3"/><text x="-30" y="-6" text-anchor="middle" font-size="44">🧑‍🌾</text><text id="pass" x="30" y="-6" text-anchor="middle" font-size="44"></text></g></svg></div><div class="dz-row">${btn('⛵ Atravessar', 'primary')}</div><div class="dz-small">viagens: <b id="tr">0</b></div></div>`;
          const sv = q('svg', A.st), boat = q('#boat', sv), items = q('#items', sv);
          const bx = s => s === 'L' ? 300 : 500, setBoat = x => boat.setAttribute('transform', `translate(${x} 170)`);
          const draw = () => {
            items.innerHTML = Object.keys(RIV).filter(k => at[k] !== 'B').map((k, i) => { const order = Object.keys(RIV).indexOf(k), x = at[k] === 'L' ? 110 : 690; return `<text class="it" data-k="${k}" x="${x}" y="${80 + order * 80}" text-anchor="middle" font-size="58">${RIV[k]}</text>`; }).join('');
            q('#pass', sv).textContent = pass ? RIV[pass] : ''; q('#tr', A.st).textContent = trips;
            qa('.it', items).forEach(t => t.onclick = () => { if (moving || A.busy) return; const k = t.dataset.k; if (at[k] !== side) { A.say('Esse está do outro lado!'); return; } if (pass) { at[pass] = side; } pass = k; at[k] = 'B'; sfx('click'); draw(); });
          };
          q('#pass', sv).onclick = () => { if (moving || !pass) return; at[pass] = side; pass = null; sfx('click'); draw(); };
          q('#pass', sv).style.cursor = 'pointer';
          setBoat(bx(side)); draw();
          q('.dz-btn', A.st).onclick = () => {
            if (moving || A.busy) return; moving = true; trips++; const from = bx(side), to = bx(side === 'L' ? 'R' : 'L'); let t = 0;
            const left = side; let fin = false; sfx('flip');
            A.loop(dt => {
              if (fin) return; t = Math.min(1, t + dt / .9); setBoat(from + (to - from) * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)));
              if (t < 1) return;
              fin = true; moving = false; side = left === 'L' ? 'R' : 'L'; if (pass) { at[pass] = side; pass = null; } draw();
              const alone = Object.keys(at).filter(k => at[k] === left);
              if (alone.includes('lobo') && alone.includes('cabra')) { A.bad('O 🐺 comeu a 🐐! Tente de novo.'); A.later(play, 1700); moving = true; return; }
              if (alone.includes('cabra') && alone.includes('couve')) { A.bad('A 🐐 comeu a 🥬! Tente de novo.'); A.later(play, 1700); moving = true; return; }
              if (Object.values(at).every(v => v === 'R')) { moving = true; A.good(`Todos atravessaram em ${trips} viagens! ⛵`); }
            });
          };
        };
        play();
      }
    },
    {
      id: 'hanoi', t: 'Torre de Hanói', ico: () => ico(`<path d="M20 74h80M60 74V16" stroke="#8C5A2B" stroke-width="5" stroke-linecap="round"/>${[0, 1, 2].map(i => `<rect x="${34 + i * 7}" y="${60 - i * 13}" width="${52 - i * 14}" height="12" rx="6" fill="${COR[i]}" stroke="#1E2944" stroke-width="1.5"/>`).join('')}`),
      h: ['Mova um disco por vez. Disco grande nunca em cima de pequeno.', 'Com 3 discos dá para fazer em 7 movimentos.', 'Para mover a torre de 4, primeiro leve a torre de 3 para o pino do meio.'],
      run: A => {
        const R = [3, 4]; A.rounds(R.length); let r = 0;
        const play = () => {
          const n = R[r], best = 2 ** n - 1, P = [range(n).map(i => n - i), [], []]; let sel = -1, moves = 0;
          A.say(`Leve a torre toda para o pino da direita ➡ em <b>${best}</b> movimentos!`);
          A.st.innerHTML = `<div class="dz-wrap dz-pegs"><svg viewBox="0 0 720 300"></svg><div class="dz-small">movimentos: <b id="mv">0</b> · meta: ${best}</div></div>`;
          const sv = q('svg', A.st), X = [130, 360, 590];
          const draw = () => {
            sv.innerHTML = `<rect x="20" y="262" width="680" height="16" rx="8" fill="#B57B48"/>` + X.map((x, i) => `<g class="peg" data-i="${i}"><rect x="${x - 110}" y="40" width="220" height="240" fill="${sel === i ? '#FFF6D8' : 'transparent'}" rx="20"/><rect x="${x - 7}" y="70" width="14" height="194" rx="7" fill="${i === 2 ? '#1FB36B' : '#8C5A2B'}"/>${P[i].map((d, k) => { const w = 50 + d * 36, lift = sel === i && k === P[i].length - 1 ? -60 - (194 - P[i].length * 28) : 0; return `<rect x="${x - w / 2}" y="${236 - k * 28 + lift}" width="${w}" height="26" rx="13" fill="${COR[d - 1]}" stroke="#1E2944" stroke-width="2.5"/>`; }).join('')}</g>`).join('');
            q('#mv', A.st).textContent = moves;
            qa('.peg', sv).forEach(g => g.onclick = () => tap(+g.dataset.i));
          };
          const tap = i => {
            if (A.busy) return;
            if (sel < 0) { if (P[i].length) { sel = i; sfx('click'); draw(); } return; }
            if (sel === i) { sel = -1; draw(); return; }
            const d = P[sel][P[sel].length - 1], top = P[i][P[i].length - 1];
            if (top && top < d) { A.bad('Disco grande não vai em cima do pequeno!'); sel = -1; draw(); return; }
            P[i].push(P[sel].pop()); sel = -1; moves++; tone(300 + d * 80, .08, 'triangle', .1); draw();
            if (P[2].length === n) { if (moves > best) A.mistakes++; A.step(moves === best ? `Perfeito: ${moves} movimentos! 🗼` : `Conseguiu em ${moves}! Dá para fazer em ${best}.`, () => { r++; play(); }, 1900); }
          };
          draw();
        };
        play();
      }
    },
    {
      id: 'piramide', t: 'Pirâmide de números', ico: () => ico(`${[[3, 0], [2, 1], [1, 2]].map(([n, r]) => range(n).map(i => `<rect x="${24 + r * 12 + i * 24}" y="${58 - r * 20}" width="22" height="18" rx="4" fill="#FFE08A" stroke="#E0A400" stroke-width="2"/>`).join('')).join('')}`),
      h: ['Cada tijolo é a soma dos dois tijolos embaixo dele.', 'Se você sabe o de cima e um de baixo, o outro é uma subtração!', 'Comece pelos tijolos que têm duas pistas ao redor.'],
      run: A => {
        const L = [0, 1, 2]; A.rounds(L.length); let r = 0;
        const play = () => {
          const { sol, mask } = pyrRound(L[r]);
          A.say(r ? 'Agora faltam tijolos embaixo também. Use a subtração!' : 'Cada tijolo = soma dos dois de baixo. Complete!');
          A.st.innerHTML = `<div class="dz-wrap"><div class="dz-pyr">${[3, 2, 1, 0].map(rw => `<div class="row">${sol[rw].map((v, i) => `<div class="b">${mask[rw][i] ? v : `<input inputmode="numeric" maxlength="3" data-r="${rw}" data-i="${i}">`}</div>`).join('')}</div>`).join('')}</div>${btn('Pronto!', 'primary')}</div>`;
          const ins = qa('input', A.st);
          ins.forEach((inp, k) => inp.onkeydown = e => { if (e.key === 'Enter') { if (ins[k + 1]) ins[k + 1].focus(); else q('.dz-btn', A.st).click(); } });
          q('.dz-btn', A.st).onclick = () => {
            if (ins.some(i => i.value.trim() === '')) { A.say('Preencha todos os tijolos.'); return; }
            let okAll = true; ins.forEach(i => { const good = +i.value === sol[+i.dataset.r][+i.dataset.i]; i.classList.toggle('ok', good); i.classList.toggle('bad', !good); if (!good) okAll = false; });
            check(A, okAll, 'Pirâmide completa! 🔺', 'Os vermelhos não batem. Confira as somas!', () => { r++; play(); });
          };
          ins[0] && setTimeout(() => ins[0].focus(), 50);
        };
        play();
      }
    },
    {
      id: 'frutas', t: 'Quanto vale cada fruta?', ico: () => ico(`<text x="60" y="38" text-anchor="middle" font-size="26">🍎+🍌</text><text x="60" y="72" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="22">= ?</text>`),
      h: ['Comece pela linha que só tem uma fruta repetida.', 'Descoberto o 🍎, use na próxima linha.', 'Lembre: multiplicação vem antes da soma!'],
      run: A => {
        A.rounds(3); let r = 0;
        const play = () => {
          const F = fruitRound(r);
          A.say('Cada fruta vale um número. Descubra e responda!');
          A.st.innerHTML = `<div class="dz-wrap">${F.eq.map(([e, v]) => `<div class="dz-eq">${e} <b>= ${v}</b></div>`).join('')}<div class="dz-eq" style="background:#FFF6D8;border:2px solid var(--volt)">${F.ask} <b>=</b> <input class="dz-in dz-num" inputmode="numeric" maxlength="3"></div>${btn('Conferir', 'primary')}</div>`;
          const inp = q('input', A.st), go = () => { if (inp.value.trim() === '') return; check(A, +inp.value === F.ans, `Isso! ${F.ask} = ${F.ans} 🍎`, 'Não é esse. Descubra uma fruta de cada vez!', () => { r++; play(); }); };
          q('.dz-btn', A.st).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => inp.focus(), 50);
        };
        play();
      }
    }
  ]
});
})();
