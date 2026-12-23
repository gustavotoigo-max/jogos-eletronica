/* Oficina Faísca — Ciências: Matemática */
(function () {
"use strict";
const { q, qa, el, shuffle, clamp, D, E } = SCI;
const ico = inner => `<svg viewBox="0 0 120 84">${inner}</svg>`;
const emo = (e, s = 54) => ico(`<text x="60" y="${42 + s * .36}" text-anchor="middle" font-size="${s}">${e}</text>`);
const svgPt = (sv, e) => { const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sv.getScreenCTM().inverse()); };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = SCI.pick;
const ok = (A, cond, good, bad, next) => { if (A.busy || A.won) return false; if (cond) { A.step(good, next, 1500); return true; } A.bad(bad); return false; };

/* balança: lado = {b: caixas, c: cubos} */
function balanceSVG(L, R, x, tilt = 0) {
  const side = (s, cx) => { let g = '', i = 0; const tot = s.b + s.c, per = 4;
    const put = h => { const col = i % per, row = Math.floor(i / per); g += `<g transform="translate(${cx - (Math.min(tot, per) - 1) * 17 + col * 34} ${-22 - row * 32})">${h}</g>`; i++; };
    for (let k = 0; k < s.b; k++) put(`<rect x="-15" y="-15" width="30" height="30" rx="5" fill="#8E6CEF" stroke="#1E2944" stroke-width="2.5"/><text y="8" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${x == null ? 22 : 18}" fill="#fff">${x == null ? '?' : x}</text>`);
    for (let k = 0; k < s.c; k++) put(`<rect x="-13" y="-13" width="26" height="26" rx="4" fill="#FFC93C" stroke="#1E2944" stroke-width="2.5"/><text y="6" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="15">1</text>`);
    return g; };
  return `<svg viewBox="0 0 600 300" style="max-width:640px"><path d="M300 90v170M240 280h120" stroke="#1E2944" stroke-width="8" stroke-linecap="round"/><g transform="rotate(${tilt} 300 90)"><path d="M100 90h400" stroke="#1E2944" stroke-width="8" stroke-linecap="round"/>
    <g transform="translate(150 ${90})"><g transform="rotate(${-tilt})"><path d="M0 0L-60 120M0 0L60 120" stroke="#5A6684" stroke-width="2"/><g transform="translate(0 120)"><path d="M-90 0h180l-20 16h-140z" fill="#9AA6B8" stroke="#1E2944" stroke-width="3"/>${side(L, 0)}</g></g></g>
    <g transform="translate(450 ${90})"><g transform="rotate(${-tilt})"><path d="M0 0L-60 120M0 0L60 120" stroke="#5A6684" stroke-width="2"/><g transform="translate(0 120)"><path d="M-90 0h180l-20 16h-140z" fill="#9AA6B8" stroke="#1E2944" stroke-width="3"/>${side(R, 0)}</g></g></g></g><circle cx="300" cy="90" r="10" fill="#FFC93C" stroke="#1E2944" stroke-width="3"/></svg>`;
}

// sólidos e planificações
const SOL = {
  cubo: '<path d="M30 40h50v50h-50z" fill="#9FD3FF"/><path d="M30 40l20 -20h50l-20 20z" fill="#CFE9FF"/><path d="M80 40l20 -20v50l-20 20z" fill="#6FB2FF"/>',
  piramide: '<path d="M60 10L22 80h56z" fill="#FFD27A"/><path d="M60 10L78 80l22 -14z" fill="#F5A300"/><path d="M22 80h56l22 -14" fill="none" stroke="#1E2944" stroke-width="2"/>',
  cilindro: '<path d="M28 24v56a32 10 0 0 0 64 0V24" fill="#BDEFD2"/><ellipse cx="60" cy="24" rx="32" ry="10" fill="#DDF5EF"/>',
  cone: '<path d="M60 10L28 78a32 10 0 0 0 64 0z" fill="#FFB3C1"/><ellipse cx="60" cy="78" rx="32" ry="10" fill="#FF8FA3" opacity=".6"/>',
  prisma: '<path d="M20 80l20 -50 20 50z" fill="#D9CCFF"/><path d="M40 30h50l20 50H60z" fill="#B9A6F5"/><path d="M60 80h50" stroke="#1E2944" stroke-width="2"/>'
};
const sq = (x, y, s = 18, c = '#9FD3FF') => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}" stroke="#1E2944" stroke-width="1.8"/>`;
const NET = {
  cubo: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].map(([i, j]) => sq(20 + i * 20, 8 + j * 20)).join(''),
  piramide: `${sq(45, 30, 26, '#FFD27A')}<path d="M45 30l13 -24 13 24M71 30l24 13 -24 13M71 56l-13 24 -13 -24M45 56l-24 -13 24 -13" fill="#F5C054" stroke="#1E2944" stroke-width="1.8"/>`,
  cilindro: `<rect x="22" y="26" width="76" height="34" fill="#BDEFD2" stroke="#1E2944" stroke-width="1.8"/><circle cx="60" cy="14" r="12" fill="#DDF5EF" stroke="#1E2944" stroke-width="1.8"/><circle cx="60" cy="72" r="12" fill="#DDF5EF" stroke="#1E2944" stroke-width="1.8"/>`,
  cone: `<path d="M60 8L22 56A44 44 0 0 0 98 56z" fill="#FFB3C1" stroke="#1E2944" stroke-width="1.8"/><circle cx="60" cy="70" r="12" fill="#FF8FA3" stroke="#1E2944" stroke-width="1.8"/>`,
  prisma: `${[0, 1, 2].map(i => `<rect x="${24 + i * 24}" y="26" width="24" height="34" fill="#B9A6F5" stroke="#1E2944" stroke-width="1.8"/>`).join('')}<path d="M48 26l12 -20 12 20zM48 60l12 20 12 -20z" fill="#D9CCFF" stroke="#1E2944" stroke-width="1.8"/>`
};
const solid = k => `<svg viewBox="0 0 120 92"><g stroke="#1E2944" stroke-width="2.5" stroke-linejoin="round">${SOL[k]}</g></svg>`;
const net = k => `<svg viewBox="0 0 120 86">${NET[k]}</svg>`;

// roleta: setores [[cor, fração]]
const spinner = (secs, spinTo) => {
  let a = -90, s = '';
  secs.forEach(([c, f]) => { const a2 = a + f * 360, r = 80, p = d => [100 + r * Math.cos(d * Math.PI / 180), 100 + r * Math.sin(d * Math.PI / 180)], [x1, y1] = p(a), [x2, y2] = p(a2); s += f >= 1 ? `<circle cx="100" cy="100" r="80" fill="${c}"/>` : `<path d="M100 100L${x1} ${y1}A80 80 0 ${f > .5 ? 1 : 0} 1 ${x2} ${y2}z" fill="${c}" stroke="#fff" stroke-width="3"/>`; a = a2; });
  return `<svg viewBox="0 0 200 210" style="max-width:150px"><circle cx="100" cy="100" r="86" fill="#1E2944"/>${s}<g><path d="M100 100L100 34" stroke="#1E2944" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="100" r="10" fill="#1E2944"/>${spinTo != null ? `<animateTransform attributeName="transform" type="rotate" from="0 100 100" to="${spinTo} 100 100" dur="2s" fill="freeze" calcMode="spline" keySplines=".1 .7 .3 1"/>` : ''}</g></svg>`;
};
const AZ = '#3E8EF7', AM = '#FFC93C', VM = '#EC4D6A', VD = '#1FB36B';

SCI.area({
  id: 'mat', name: 'Matemática', bg: '#DDF5EF',
  icon: () => `<svg viewBox="0 0 60 60"><text x="30" y="44" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="40" fill="#1FB39A">π</text></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(0 14) scale(.36)">${balanceSVG({ b: 1, c: 2 }, { b: 0, c: 5 }).replace(/<svg[^>]*>|<\/svg>/g, '')}</g><g transform="translate(205 15) scale(.85)">${[0, 1, 2, 3].map(i => `<path d="M50 50L${50 + 45 * Math.cos((i * 90 - 90) * Math.PI / 180)} ${50 + 45 * Math.sin((i * 90 - 90) * Math.PI / 180)}A45 45 0 0 1 ${50 + 45 * Math.cos((i * 90) * Math.PI / 180)} ${50 + 45 * Math.sin((i * 90) * Math.PI / 180)}z" fill="${i < 3 ? '#FFC93C' : '#FFF1C7'}" stroke="#E07A3F" stroke-width="3"/>`).join('')}</g><text x="248" y="122" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="22" fill="#1E2944">3/4</text></svg>`,
  ex: [
    {
      id: 'balanca', t: 'Balança misteriosa', ico: () => `<svg viewBox="0 0 600 300">${balanceSVG({ b: 1, c: 2 }, { b: 0, c: 5 }).replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>`,
      h: ['A balança está equilibrada: os dois lados pesam igual.', 'Tire o mesmo dos dois lados, de cabeça: cubos e também caixas.', 'Sobraram só caixas de um lado? Divida os cubos igualmente entre elas.'],
      run: A => {
        // sorteada a cada vez: uma caixa, caixas iguais, caixas dos dois lados e conta em dois passos
        const gen = lv => {
          let L, Rr, x;
          if (lv === 0) { x = rnd(2, 6); const c = rnd(1, Math.min(4, 9 - x)); L = { b: 1, c }; Rr = { b: 0, c: x + c }; }
          else if (lv === 1) { const b = rnd(2, 3); x = rnd(2, b === 2 ? 5 : 3); L = { b, c: 0 }; Rr = { b: 0, c: b * x }; }
          else if (lv === 2) { x = rnd(2, 5); const c = rnd(1, 3); L = { b: 2, c }; Rr = { b: 1, c: x + c }; }
          else if (rnd(0, 1)) { x = rnd(2, 4); const c = rnd(1, Math.min(3, 10 - 2 * x)); L = { b: 2, c }; Rr = { b: 0, c: 2 * x + c }; }
          else { x = rnd(2, 4); const c = rnd(0, 1); L = { b: 3, c }; Rr = { b: 1, c: 2 * x + c }; }
          if (rnd(0, 1)) [L, Rr] = [Rr, L];
          const o = [x]; shuffle([x + 1, x - 1, x + 2, 2 * x, Math.abs(L.c - Rr.c), L.c + Rr.c, Math.max(L.c, Rr.c)]).forEach(v => { if (o.length < 4 && v > 0 && !o.includes(v)) o.push(v); });
          return [L, Rr, x, o];
        };
        const R = [0, 1, 2, 3].map(gen);
        E.pick(A, { rounds: R.map(([L, Rr, x, o]) => ({
          say: 'A balança está equilibrada. Quanto vale cada caixa ❓?', v: balanceSVG(L, Rr, null), o, a: 0, why: `Cada caixa vale ${x}!`,
          after: v => { v.innerHTML = balanceSVG(L, Rr, x); return 600; },
          wrong: (v, i) => { const y = o[i], d = (L.b * y + L.c) - (Rr.b * y + Rr.c); v.innerHTML = balanceSVG(L, Rr, y, clamp(-d * 3, -14, 14)); A.later(() => { if (!v.querySelector('svg') || A.won) return; v.innerHTML = balanceSVG(L, Rr, null); }, 1300); }
        })) }, () => A.win());
      }
    },
    {
      id: 'pizza', t: 'Frações de pizza', ico: () => emo('🍕', 56),
      h: ['O número de baixo diz em quantas partes a pizza foi cortada.', 'O número de cima diz quantas partes pintar.', '1/2 é metade, mesmo cortada em 8: 4 pedaços!'],
      run: A => {
        // sorteada a cada vez; nas duas últimas a pizza vem cortada em outro número de pedaços (frações equivalentes)
        const d1 = pick([3, 4]), d2 = pick([5, 6]);
        const R = [[rnd(1, d1 - 1), d1], [rnd(2, d2 - 1), d2], [pick([3, 5, 7]), 8], pick([[1, 2, 6], [1, 2, 8], [1, 3, 6], [1, 4, 8], [3, 4, 8], [2, 3, 6]]), pick([[2, 4, 6], [3, 6, 8], [4, 6, 3], [6, 8, 4], [4, 8, 6], [2, 6, 3]])];
        A.rounds(R.length); let r = 0, on = [];
        A.st.innerHTML = `<div class="sci-split"><svg viewBox="0 0 300 300" id="pz" class="big" style="max-width:380px;margin:auto"></svg><div class="sci-col" style="align-items:center"><div class="target"><div class="sym" id="fr" style="font-size:54px"></div><div class="tx">Pinte essa parte<br>da pizza</div></div><div class="meter"><span>pintado <b id="pc">0</b></span></div><button class="ibtn primary" id="ok" style="padding:0 30px">Pronto!</button></div></div>`;
        const pz = q('#pz', A.st);
        const draw = () => { const [n, d, cut] = R[r], k = cut || d; let s = '<circle cx="150" cy="150" r="140" fill="#E8B36B" stroke="#B9824A" stroke-width="6"/>'; for (let i = 0; i < k; i++) { const a1 = (i / k) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / k) * 2 * Math.PI - Math.PI / 2, R0 = 126, p1 = [150 + R0 * Math.cos(a1), 150 + R0 * Math.sin(a1)], p2 = [150 + R0 * Math.cos(a2), 150 + R0 * Math.sin(a2)], mid = (a1 + a2) / 2; s += `<path class="cell" data-i="${i}" d="M150 150L${p1}A${R0} ${R0} 0 ${k === 1 ? 1 : 0} 1 ${p2}z" fill="${on[i] ? '#FF6B4A' : '#FFE08A'}" stroke="#B9824A" stroke-width="3"/>${on[i] ? [0.45, .7].map(f => `<circle cx="${150 + R0 * f * Math.cos(mid)}" cy="${150 + R0 * f * Math.sin(mid)}" r="9" fill="#C0392B" opacity=".85" pointer-events="none"/>`).join('') : ''}`; } pz.innerHTML = s; q('#pc', A.st).textContent = on.filter(Boolean).length + '/' + k; };
        pz.addEventListener('click', e => { const c = e.target.closest('.cell'); if (!c) return; const i = +c.dataset.i; on[i] = !on[i]; sfx('click'); draw(); });
        const setR = () => { const [n, d, cut] = R[r]; on = []; q('#fr', A.st).innerHTML = `<sup>${n}</sup>⁄<sub>${d}</sub>`; A.say(cut ? `Esta pizza tem ${cut} pedaços. Pinte ${n}/${d} dela!` : `Pinte ${n}/${d} da pizza.`); draw(); };
        q('#ok', A.st).onclick = () => { const [n, d, cut] = R[r], k = cut || d, c = on.filter(Boolean).length; ok(A, c * d === n * k, cut ? `${c}/${k} é igual a ${n}/${d}!` : 'Isso mesmo!', c * d > n * k ? 'Pintou demais!' : 'Falta pintar.', () => { r++; setR(); }); };
        setR();
      }
    },
    {
      id: 'reta', t: 'Reta numérica', ico: () => ico(`<path d="M6 50h108" stroke="#1E2944" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${15 + i * 15} 44v12" stroke="#1E2944" stroke-width="2"/>`).join('')}<text x="66" y="38" font-size="26">🐸</text>`),
      h: ['Números negativos ficam à esquerda do zero.', '2,5 fica no meio do caminho entre 2 e 3.'],
      run: A => {
        const R = [rnd(3, 9), -rnd(2, 9), rnd(1, 8) + .5, -(rnd(1, 8) + .5)]; A.rounds(R.length); let r = 0, v = 0, drag = false;
        A.st.innerHTML = `<svg viewBox="0 0 640 220" id="sv" class="big" style="touch-action:none"></svg><div class="sci-row" style="margin-top:10px"><button class="ibtn primary" id="ok" style="padding:0 30px">Pular aqui!</button></div>`;
        const sv = q('#sv', A.st), X = n => 320 + n * 29;
        const draw = () => { let t = ''; for (let n = -10; n <= 10; n++) t += `<path d="M${X(n)} 140v${n % 5 ? 14 : 24}" stroke="#1E2944" stroke-width="${n ? 2.5 : 4}"/>${n % 1 === 0 ? `<text x="${X(n)}" y="190" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="${n ? 17 : 21}" fill="${n < 0 ? '#E5484D' : n > 0 ? '#1F5FB8' : '#1E2944'}">${n}</text>` : ''}`; for (let n = -9.5; n <= 9.5; n++) t += `<path d="M${X(n)} 140v8" stroke="#1E2944" stroke-width="1.5" opacity=".5"/>`;
          sv.innerHTML = `<path d="M20 140H620" stroke="#1E2944" stroke-width="4"/><path d="M620 140l-12 -7v14zM20 140l12 -7v14z" fill="#1E2944"/>${t}<g transform="translate(${X(v)} 140)" style="cursor:grab"><circle r="30" cy="-48" fill="#FFF6D8" opacity=".01"/><text y="-22" text-anchor="middle" font-size="46">🐸</text><path d="M0 -10v10" stroke="#1FB36B" stroke-width="4"/></g><text x="${X(v)}" y="64" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#5A6684">${String(v).replace('.', ',')}</text>`; };
        const setV = e => { const p = svgPt(sv, e); v = clamp(Math.round((p.x - 320) / 29 * 2) / 2, -10, 10); draw(); };
        A.on(sv, 'pointerdown', e => { drag = true; sv.setPointerCapture(e.pointerId); setV(e); });
        A.on(sv, 'pointermove', e => { if (drag) setV(e); });
        A.on(sv, 'pointerup', () => drag = false);
        const setR = () => { v = 0; A.say(`Arraste o sapo até o número ${String(R[r]).replace('.', ',')}.`); draw(); };
        q('#ok', A.st).onclick = () => ok(A, v === R[r], 'Pulo certeiro!', v < R[r] ? 'Ficou para a esquerda. Vá mais para a direita.' : 'Ficou para a direita. Vá mais para a esquerda.', () => { r++; setR(); });
        setR();
      }
    },
    {
      id: 'padrao', t: 'Qual vem depois?', ico: () => ico(`<text x="8" y="54" font-family="Baloo 2" font-weight="800" font-size="28" fill="#1E2944">2 4 6 ?</text>`),
      h: ['Veja quanto muda de um para o outro.', 'Às vezes soma, às vezes multiplica!'],
      run: A => {
        const seq = a => `<div class="sci-row">${a.map(x => `<div style="min-width:64px;height:70px;border-radius:16px;background:${x === '?' ? '#FFF6D8' : 'var(--paper)'};border:2px ${x === '?' ? 'dashed var(--volt2)' : 'solid var(--line)'};display:flex;align-items:center;justify-content:center;font-family:var(--f-display);font-weight:800;font-size:32px;padding:0 10px">${x}</div>`).join('')}</div>`;
        // sequências sorteadas a cada vez; a dica do botão 💡 acompanha a rodada
        let dica = ''; A.hintFn = () => A.hi < 2 ? null : dica;
        const ar = (n, f) => Array.from({ length: n }, (_, i) => f(i));
        const num = (say, t, why, hint, wrongs) => { const ans = t[t.length - 1], o = [ans]; [...wrongs, ans + 1, ans - 1, ans + 2, ans + 10].forEach(w => { if (o.length < 3 && w > 0 && !o.includes(w)) o.push(w); }); return { say, v: () => { dica = hint; return seq([...t.slice(0, -1), '?']); }, o: o.map(String), a: 0, why }; };
        const soma = () => { const a = rnd(1, 9), d = rnd(2, 6), t = ar(5, i => a + i * d); return num('Que número vem agora?', t, `Soma ${d} a cada vez!`, 'Quanto aumenta de um número para o outro?', [t[4] + d, t[4] - 1]); };
        const formas = () => {
          const F = shuffle(['🔴', '🔺', '🟦', '⭐', '🟢', '🟨']).slice(0, 3), u = pick([[0, 1, 1], [0, 0, 1], [0, 1, 2], [0, 1, 1, 2], [0, 0, 1, 2], [0, 1, 0, 2]]), p = u.length, n = p * 2 + rnd(0, p === 3 ? 2 : 1);
          return { say: 'E aqui, qual forma vem?', v: () => { dica = 'Procure o pedaço que se repete.'; return seq([...ar(n, i => F[u[i % p]]), '?']); }, o: F, a: u[n % p], why: `O padrão é ${u.map(i => F[i]).join('')}.` };
        };
        const meio = () => pick([
          () => { const k = rnd(1, 3), t = ar(5, i => (k + i) * (k + i)); return num('Hmm… e agora?', t, `${k}×${k}, ${k + 1}×${k + 1}, ${k + 2}×${k + 2}… e ${k + 4}×${k + 4} = ${t[4]}!`, 'Tente multiplicar um número por ele mesmo.', [t[3] + t[3] - t[2], t[4] + 2]); },
          () => { const a = rnd(30, 50), d = rnd(3, 7), t = ar(5, i => a - i * d); return num('Hmm… e agora?', t, `Tira ${d} a cada vez!`, 'Os números estão diminuindo. Quanto diminui de cada vez?', [t[4] + 1, t[4] - d]); },
          () => { const a = rnd(1, 5), k = rnd(1, 3), t = [a]; for (let i = 0; i < 4; i++) t.push(t[i] + k + i); return num('Hmm… e agora?', t, `Soma ${k}, depois ${k + 1}, depois ${k + 2}… agora soma ${k + 3}!`, 'O pulo aumenta a cada vez.', [t[3] + k + 2, t[4] + 2]); }])();
        const vezes = () => { const m = pick([2, 2, 3]), a = m === 2 ? rnd(1, 5) : rnd(1, 2), t = ar(5, i => a * m ** i); return num('Este cresce depressa!', t, `Cada um é o ${m === 2 ? 'dobro' : 'triplo'} do anterior.`, 'Aqui não é soma: tente multiplicar.', [t[3] + t[3] - t[2], t[4] + t[0] * m, t[4] - t[1]]); };
        const desafio = () => pick([
          () => { const a = rnd(1, 3), b = rnd(1, 4), t = [a, b]; for (let i = 2; i < 7; i++) t.push(t[i - 1] + t[i - 2]); return num('Desafio! Qual é a regra?', t, `${t[4]} + ${t[5]} = ${t[6]}. Cada um é a soma dos dois de antes!${a === 1 && b === 1 ? ' É a sequência de Fibonacci!' : ''}`, 'Tente somar os dois números de antes.', [t[5] + t[5] - t[4], t[6] + 2]); },
          () => { const a = rnd(1, 4), b = pick([10, 20, 50]), d = pick([5, 10]), t = [a, b, a + 1, b + d, a + 2, b + 2 * d, a + 3]; return num('Desafio! Qual é a regra?', t, `São duas sequências misturadas: ${a}, ${a + 1}, ${a + 2}, ${a + 3} e ${b}, ${b + d}, ${b + 2 * d}.`, 'Olhe um número sim, um não.', [b + 3 * d, b + 2 * d + 1]); },
          () => { const a = rnd(1, 3), t = [a]; for (let i = 0; i < 4; i++) t.push(t[i] * 2 + 1); return num('Desafio! Qual é a regra?', t, `Dobra e soma 1: ${t[3]} × 2 + 1 = ${t[4]}.`, 'Dobre o número. Quase! O que falta?', [t[3] * 2, t[3] + t[3] - t[2]]); }])();
        E.pick(A, { rounds: [soma(), formas(), meio(), vezes(), desafio()] }, () => A.win());
      }
    },
    {
      id: 'simetria', t: 'Espelho mágico', ico: () => ico(`<path d="M60 4v76" stroke="#E5484D" stroke-width="3" stroke-dasharray="5 4"/>${[[2, 1], [3, 1], [1, 2], [2, 2], [3, 3]].map(([c, rr]) => `<rect x="${12 + c * 11}" y="${8 + rr * 14}" width="10" height="12" fill="#1FB39A"/><rect x="${98 - c * 11}" y="${8 + rr * 14}" width="10" height="12" fill="#1FB39A"/>`).join('')}`),
      h: ['O lado direito é o espelho do esquerdo.', 'Quadradinho colado na linha do espelho: o reflexo também fica colado nela.'],
      run: A => {
        const C = 10, Rw = 8, S = 44;
        // manchas sorteadas na metade esquerda, sempre com um quadradinho colado no espelho; a última cresce também na diagonal
        const gen = (n, diag) => {
          const y0 = rnd(2, 5), S = new Map([[y0 + ',4', [y0, 4]]]), D = diag ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (let g = 0; S.size < n && g < 2000; g++) { const [y, x] = pick([...S.values()]), [dy, dx] = pick(D), ny = y + dy, nx = x + dx; if (ny >= 0 && ny < Rw && nx >= 0 && nx < 5) S.set(ny + ',' + nx, [ny, nx]); }
          return [...S.values()];
        };
        const P = [gen(9, false), gen(13, false), gen(16, true)];
        A.rounds(P.length); let r = 0, on = new Set();
        A.st.innerHTML = `<svg viewBox="0 0 ${C * S + 20} ${Rw * S + 20}" id="sv" class="big" style="max-width:560px;margin:auto"></svg><div class="sci-row" style="margin-top:10px"><button class="ibtn" id="clr">Limpar</button><button class="ibtn primary" id="ok" style="padding:0 30px">Pronto!</button></div>`;
        const sv = q('#sv', A.st);
        const draw = () => { const left = new Set(P[r].map(([y, x]) => y + ',' + x)); let s = ''; for (let y = 0; y < Rw; y++) for (let x = 0; x < C; x++) { const k = y + ',' + x, L = x < 5, fill = L ? (left.has(k) ? '#1FB39A' : '#F2F6FB') : (on.has(k) ? '#3E8EF7' : '#fff'); s += `<rect class="${L ? '' : 'cell'}" data-k="${k}" x="${10 + x * S}" y="${10 + y * S}" width="${S - 3}" height="${S - 3}" rx="6" fill="${fill}" stroke="#D6E0EC" stroke-width="2"/>`; } sv.innerHTML = s + `<path d="M${10 + 5 * S - 1.5} 2V${Rw * S + 18}" stroke="#E5484D" stroke-width="4" stroke-dasharray="10 6"/>`; };
        sv.addEventListener('click', e => { const c = e.target.closest('.cell'); if (!c) return; const k = c.dataset.k; on.has(k) ? on.delete(k) : on.add(k); sfx('click'); draw(); });
        q('#clr', A.st).onclick = () => { on.clear(); draw(); };
        const setR = () => { on = new Set(); A.say(['Pinte o lado direito como um espelho!', 'Outro desenho para espelhar!', 'Último! Capricha.'][r]); draw(); };
        q('#ok', A.st).onclick = () => { const want = new Set(P[r].map(([y, x]) => y + ',' + (C - 1 - x))); const same = want.size === on.size && [...want].every(k => on.has(k)); ok(A, same, 'Simetria perfeita!', 'Ainda não ficou igual ao espelho. Compare linha por linha.', () => { r++; setR(); }); };
        setR();
      }
    },
    {
      id: 'angulos', t: 'Ângulos', ico: () => ico(`<path d="M20 70h80M20 70L70 20" stroke="#1E2944" stroke-width="4" stroke-linecap="round"/><path d="M50 70a30 30 0 0 0 -9 -21" fill="none" stroke="#E07A3F" stroke-width="4"/>`),
      h: ['90° é o ângulo reto, como o canto de um caderno.', '180° é uma linha reta.', '45° é metade do ângulo reto.', '135° é um ângulo reto (90°) e mais metade (45°).'],
      run: A => {
        // ângulos sorteados a cada vez; as duas últimas rodadas são sem números
        const NOME = { 90: 'um ângulo reto', 45: 'metade de um ângulo reto', 180: 'uma linha reta (meia-volta)', 135: 'um ângulo reto e meio' };
        const mid = shuffle([pick([30, 45, 60]), pick([120, 135, 150]), pick([15, 75, 105, 165])]), cego = shuffle([90, 45, 135, 180]).slice(0, 2);
        const R = [[90, 1, 'Faça um ângulo de 90° (ângulo reto).'], ...mid.map(t => [t, 1, `Agora ${t}°.`]), [cego[0], 0, `Sem os números! Faça ${NOME[cego[0]]}.`], [cego[1], 0, `De novo sem números: ${NOME[cego[1]]}.`]];
        A.rounds(R.length); let r = 0, a = 30, drag = false;
        A.st.innerHTML = `<svg viewBox="0 0 600 340" id="sv" class="big" style="touch-action:none"></svg><div class="sci-row" style="margin-top:10px"><button class="ibtn primary" id="ok" style="padding:0 30px">Pronto!</button></div>`;
        const sv = q('#sv', A.st), O = [300, 290], L = 230;
        const draw = () => { const rad = a * Math.PI / 180, ex = O[0] + L * Math.cos(rad), ey = O[1] - L * Math.sin(rad), show = R[r][1]; let ticks = ''; for (let d = 0; d <= 180; d += 15) { const rr = d * Math.PI / 180; ticks += `<path d="M${O[0] + 250 * Math.cos(rr)} ${O[1] - 250 * Math.sin(rr)}L${O[0] + (d % 45 ? 238 : 228) * Math.cos(rr)} ${O[1] - (d % 45 ? 238 : 228) * Math.sin(rr)}" stroke="#9AA6B8" stroke-width="2.5"/>${show && d % 45 === 0 ? `<text x="${O[0] + 272 * Math.cos(rr)}" y="${O[1] - 272 * Math.sin(rr) + 6}" text-anchor="middle" font-size="15" font-weight="800" fill="#9AA6B8">${d}°</text>` : ''}`; }
          sv.innerHTML = `<path d="M${O[0] - 250} ${O[1]}A250 250 0 0 1 ${O[0] + 250} ${O[1]}" fill="#F2F6FB" stroke="#D6E0EC" stroke-width="3"/>${ticks}<path d="M${O[0]} ${O[1]}L${O[0] + 60} ${O[1]}A60 60 0 0 0 ${O[0] + 60 * Math.cos(rad)} ${O[1] - 60 * Math.sin(rad)}z" fill="#FFE08A" opacity=".8"/>${a === 90 ? `<path d="M${O[0] + 26} ${O[1]}v-26h-26" fill="none" stroke="#E07A3F" stroke-width="3"/>` : ''}<path d="M${O[0]} ${O[1]}h${L}" stroke="#1E2944" stroke-width="7" stroke-linecap="round"/><path d="M${O[0]} ${O[1]}L${ex} ${ey}" stroke="#E07A3F" stroke-width="7" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="16" fill="#FFC93C" stroke="#1E2944" stroke-width="3" style="cursor:grab"/><circle cx="${O[0]}" cy="${O[1]}" r="8" fill="#1E2944"/>${show ? `<text x="${O[0]}" y="${O[1] - 76}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="30" fill="#1E2944">${a}°</text>` : ''}`; };
        const setA = e => { const p = svgPt(sv, e); let d = Math.atan2(O[1] - p.y, p.x - O[0]) * 180 / Math.PI; if (d < -90) d = 180; d = clamp(d, 0, 180); a = Math.round(d / 5) * 5; draw(); };
        A.on(sv, 'pointerdown', e => { drag = true; sv.setPointerCapture(e.pointerId); setA(e); });
        A.on(sv, 'pointermove', e => { if (drag) setA(e); });
        A.on(sv, 'pointerup', () => drag = false);
        const setR = () => { a = R[r][0] >= 90 ? 30 : 150; A.say(R[r][2]); draw(); };
        q('#ok', A.st).onclick = () => { const T = R[r][0], tol = R[r][1] ? 0 : 10; ok(A, Math.abs(a - T) <= tol, R[r][1] ? 'Isso!' : `Muito bem! Deu ${a}°.`, a < T ? 'Abra mais o ângulo.' : 'Feche um pouco o ângulo.', () => { r++; setR(); }); };
        setR();
      }
    },
    {
      id: 'area', t: 'Área e perímetro', ico: () => ico(`${[0, 1, 2, 3].map(i => [0, 1, 2].map(j => `<rect x="${24 + i * 18}" y="${12 + j * 18}" width="18" height="18" fill="#BDEFD2" stroke="#1FB39A" stroke-width="2"/>`).join('')).join('')}`),
      h: ['Área = quantos quadradinhos cabem dentro.', 'Perímetro = a volta toda, somando os lados.', 'Retângulo 3 × 4: área 12, perímetro 3+4+3+4 = 14.'],
      run: A => {
        const R = [['a', 12, 'Faça um retângulo com área 12 (12 quadradinhos).'], ['q', 16, 'Faça um quadrado com área 16.'], ['p', 14, 'Faça um retângulo com perímetro 14.'], ['ap', [12, 14], 'Desafio: área 12 E perímetro 14!']];
        A.rounds(R.length); let r = 0, w = 2, h = 2, drag = false;
        const S = 44, GX = 12, GY = 8;
        A.st.innerHTML = `<div class="sci-split"><svg viewBox="0 0 ${GX * S + 20} ${GY * S + 20}" id="sv" class="big" style="touch-action:none"></svg><div class="sci-col" style="align-items:center"><div class="meter" style="flex-direction:column;align-items:center"><span>lados <b id="wh"></b></span><span>área <b id="ar"></b></span><span>perímetro <b id="pe"></b></span></div><button class="ibtn primary" id="ok" style="padding:0 30px">Pronto!</button></div></div>`;
        const sv = q('#sv', A.st);
        const draw = () => { let s = ''; for (let x = 0; x < GX; x++) for (let y = 0; y < GY; y++) { const inn = x < w && y < h; s += `<rect x="${10 + x * S}" y="${10 + y * S}" width="${S}" height="${S}" fill="${inn ? '#BDEFD2' : '#fff'}" stroke="${inn ? '#1FB39A' : '#E7EEF7'}" stroke-width="2"/>`; } sv.innerHTML = s + `<rect x="10" y="10" width="${w * S}" height="${h * S}" fill="none" stroke="#E07A3F" stroke-width="5"/><circle cx="${10 + w * S}" cy="${10 + h * S}" r="15" fill="#FFC93C" stroke="#1E2944" stroke-width="3" style="cursor:grab"/>`; q('#wh', A.st).textContent = `${w} × ${h}`; q('#ar', A.st).textContent = w * h; q('#pe', A.st).textContent = 2 * (w + h); };
        const setP = e => { const p = svgPt(sv, e); w = clamp(Math.round((p.x - 10) / S), 1, GX); h = clamp(Math.round((p.y - 10) / S), 1, GY); draw(); };
        A.on(sv, 'pointerdown', e => { drag = true; sv.setPointerCapture(e.pointerId); setP(e); });
        A.on(sv, 'pointermove', e => { if (drag) setP(e); });
        A.on(sv, 'pointerup', () => drag = false);
        const setR = () => { w = 2; h = 2; A.say(R[r][2] + ' Arraste a bolinha amarela.'); draw(); };
        q('#ok', A.st).onclick = () => { const [k, v] = R[r], ar = w * h, pe = 2 * (w + h); const good = k === 'a' ? ar === v : k === 'q' ? ar === v && w === h : k === 'p' ? pe === v : ar === v[0] && pe === v[1]; ok(A, good, 'Isso aí!', k === 'p' ? 'Some todos os lados: deu ' + pe + '.' : k === 'q' ? 'Quadrado tem os lados iguais e área 16.' : 'Conte os quadradinhos e a volta.', () => { r++; setR(); }); };
        setR();
      }
    },
    {
      id: 'grafico', t: 'Gráfico de barras', ico: () => ico(`<path d="M14 76h96M14 76V8" stroke="#1E2944" stroke-width="3"/>${[44, 28, 16, 34].map((v, i) => `<rect x="${24 + i * 22}" y="${76 - v * 1.4}" width="16" height="${v * 1.4}" rx="3" fill="${['#FFC93C', '#EC4D6A', '#8E6CEF', '#E5484D'][i]}"/>`).join('')}`),
      h: ['Cada barra mostra quantos votos.', 'Leia o número na linha da altura da barra.'],
      run: A => {
        // votos sorteados a cada vez (todos diferentes: um só vencedor), para a resposta não morar sempre no mesmo botão
        const vals = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4);
        const DATA = [['🍌', '#FFC93C', 'Banana', 'a'], ['🍎', '#E5484D', 'Maçã', 'a'], ['🍇', '#8E6CEF', 'Uva', 'a'], ['🍓', '#EC4D6A', 'Morango', 'o']].map(([e, c, n, art], i) => ({ e, c, n, art, v: vals[i] }));
        const top = DATA.reduce((a, b) => b.v > a.v ? b : a), low = DATA.reduce((a, b) => b.v < a.v ? b : a), one = SCI.pick(DATA.filter(d => d !== top)), tot = vals.reduce((a, b) => a + b, 0);
        const near = c => [c, ...shuffle([-3, -2, -1, 1, 2, 3].filter(k => c + k > 0)).slice(0, 2).map(k => c + k)].map(String);
        const chart = `<svg viewBox="0 0 520 300" style="max-width:560px">${[0, 2, 4, 6, 8, 10].map(v => `<path d="M60 ${260 - v * 22}H500" stroke="#E7EEF7" stroke-width="2"/><text x="44" y="${265 - v * 22}" text-anchor="end" font-size="16" font-weight="800" fill="#5A6684">${v}</text>`).join('')}${[1, 3, 5, 7, 9].map(v => `<path d="M60 ${260 - v * 22}H500" stroke="#F2F6FB" stroke-width="1.5"/>`).join('')}<path d="M60 260H500M60 260V30" stroke="#1E2944" stroke-width="3"/>${DATA.map((d, i) => `<rect x="${90 + i * 105}" y="${260 - d.v * 22}" width="60" height="${d.v * 22}" rx="8" fill="${d.c}"/><text x="${120 + i * 105}" y="292" text-anchor="middle" font-size="26">${d.e}</text>`).join('')}</svg>`;
        E.pick(A, { rounds: [
          { say: 'A turma votou na fruta favorita. Qual ganhou?', v: chart, o: DATA.map(d => d.e), a: DATA.indexOf(top), keep: true, why: `${top.n}: ${top.v} votos!` },
          { say: `Quantos votos teve ${one.art} ${one.e}?`, v: chart, o: near(one.v), a: 0, why: `${one.n}: ${one.v} votos.` },
          { say: `${top.art.toUpperCase()} ${top.e} teve quantos votos a mais que ${low.art} ${low.e}?`, v: chart, o: [top.v - low.v, top.v, top.v + low.v].map(String), a: 0, why: `${top.v} − ${low.v} = ${top.v - low.v}.` },
          { say: 'Quantas crianças votaram no total?', v: chart, o: near(tot), a: 0, why: `${vals.join(' + ')} = ${tot}.` }] }, () => A.win());
      }
    },
    {
      id: 'solidos', t: 'Sólidos e planificações', ico: () => solid('cubo'),
      say: 'Desmonte cada sólido: ligue à sua planificação.', h: ['Conte as faces: o cubo tem 6 quadrados.', 'Cilindro tem 2 círculos e um retângulo enrolado.', 'Pirâmide: base quadrada e 4 triângulos.'],
      run: A => E.match(A, { pairs: ['cubo', 'piramide', 'cilindro', 'cone', 'prisma'].map(k => ({ a: solid(k) + ({ cubo: 'Cubo', piramide: 'Pirâmide', cilindro: 'Cilindro', cone: 'Cone', prisma: 'Prisma' }[k]), b: net(k) })) }, () => A.win())
    },
    {
      id: 'roleta', t: 'Roleta da sorte', ico: () => `<svg viewBox="0 0 200 210">${spinner([[AZ, .75], [AM, .25]]).replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>`,
      h: ['Quanto maior a parte azul, mais chance de cair no azul.', '1 parte de 4 iguais = 1/4.'],
      run: A => {
        const sp = (s, lbl) => spinner(s).replace('<svg ', `<svg data-l="${lbl}" `) + `<small>${lbl}</small>`;
        // as roletas trocam de lugar (e de letra) a cada vez: a certa não é sempre a B
        const trio = (list, right) => { const L = shuffle(list.map((s, i) => ({ s, ok: i === right }))); return { o: L.map((x, i) => sp(x.s, 'ABC'[i])), a: L.findIndex(x => x.ok), l: 'ABC'[L.findIndex(x => x.ok)] }; };
        const T1 = trio([[[AZ, .25], [AM, .75]], [[AZ, .75], [VM, .25]], [[AZ, .5], [VD, .5]]], 1), T3 = trio([[[AZ, .5], [AM, .25], [VM, .25]], [[AZ, 1 / 3], [AM, 1 / 3], [VM, 1 / 3]], [[AZ, .6], [AM, .2], [VM, .2]]], 1);
        const C3 = shuffle([[AZ, '🟦', 'Azul'], [AM, '🟨', 'Amarelo'], [VM, '🟥', 'Vermelho']]);
        E.pick(A, { rounds: [
          { say: 'Em qual roleta é mais fácil cair no AZUL?', v: '', o: T1.o, a: T1.a, keep: true, why: `${T1.l}: o azul ocupa 3/4 da roleta!`, after: v => { v.innerHTML = spinner([[AZ, .75], [VM, .25]], 1080 + 200); return 2200; } },
          { say: 'Qual a chance de cair no azul?', v: spinner([[AZ, .25], [AM, .25], [VM, .25], [VD, .25]]), o: ['1/4', '1/2', '3/4'], a: 0, why: '1 parte de 4: 1/4.' },
          { say: 'Em qual roleta todas as cores têm a MESMA chance?', v: '', o: T3.o, a: T3.a, keep: true, why: `${T3.l}: três partes iguais.` },
          { say: 'Nesta roleta, o que é mais provável?', v: spinner([[C3[0][0], .5], [C3[1][0], .125], [C3[2][0], .375]]), o: C3.map(c => `${c[1]}<small>${c[2]}</small>`), a: 0, why: `${C3[0][2]}: metade da roleta.` }] }, () => A.win());
      }
    },
    {
      id: 'tesouro', t: 'Mapa do tesouro', ico: () => emo('🗺️', 54),
      h: ['Primeiro ande para o lado (número de baixo).', 'Depois suba (número do lado).', '(3, 5): 3 para o lado, 5 para cima.'],
      run: A => {
        // tesouros sorteados: os dois primeiros com x ≠ y (trocar a ordem dá errado), um no eixo de cada lado
        let R; do { R = [[rnd(1, 7), rnd(1, 6)], [rnd(1, 7), rnd(1, 6)], [0, rnd(1, 6)], [rnd(1, 7), rnd(1, 6)], [rnd(1, 7), 0]]; } while (R[0][0] === R[0][1] || R[1][0] === R[1][1] || new Set(R.map(p => p.join())).size < 5);
        A.rounds(R.length); let r = 0, found = [];
        const S = 60, OX = 70, OY = 400;
        A.st.innerHTML = `<svg viewBox="0 0 580 450" id="sv" class="big" style="max-width:620px;margin:auto"></svg>`;
        const sv = q('#sv', A.st);
        const draw = (mark) => { let s = `<rect x="${OX - 20}" y="${OY - 6 * S - 20}" width="${7 * S + 40}" height="${6 * S + 40}" rx="30" fill="#F6E3B4"/><path d="M${OX - 20} ${OY - 3 * S}q60 -40 120 0t140 -10" fill="none" stroke="#9FD3FF" stroke-width="10" opacity=".6"/><text x="${OX + 5.4 * S}" y="${OY - 1.4 * S}" font-size="40">🌴</text><text x="${OX + .6 * S}" y="${OY - 4.6 * S}" font-size="34">⛰️</text>`;
          for (let i = 0; i <= 7; i++) s += `<path d="M${OX + i * S} ${OY}V${OY - 6 * S}" stroke="#C99A62" stroke-width="1.5" stroke-dasharray="4 5"/><text x="${OX + i * S}" y="${OY + 30}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#1F5FB8">${i}</text>`;
          for (let j = 0; j <= 6; j++) s += `<path d="M${OX} ${OY - j * S}H${OX + 7 * S}" stroke="#C99A62" stroke-width="1.5" stroke-dasharray="4 5"/><text x="${OX - 30}" y="${OY - j * S + 7}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#E07A3F">${j}</text>`;
          s += `<path d="M${OX} ${OY}H${OX + 7 * S + 10}M${OX} ${OY}V${OY - 6 * S - 10}" stroke="#1E2944" stroke-width="3.5"/>`;
          for (let i = 0; i <= 7; i++) for (let j = 0; j <= 6; j++) s += `<circle class="cell" data-x="${i}" data-y="${j}" cx="${OX + i * S}" cy="${OY - j * S}" r="14" fill="#fff" opacity=".01"/>`;
          found.forEach(([x, y]) => s += `<text x="${OX + x * S}" y="${OY - y * S + 12}" text-anchor="middle" font-size="34" pointer-events="none">💰</text>`);
          if (mark) s += `<text x="${OX + mark[0] * S}" y="${OY - mark[1] * S + 12}" text-anchor="middle" font-size="30" pointer-events="none" opacity=".8">❌</text>`;
          sv.innerHTML = s; };
        sv.addEventListener('click', e => { const c = e.target.closest('.cell'); if (!c || A.busy || A.won) return; const x = +c.dataset.x, y = +c.dataset.y, [tx, ty] = R[r];
          if (x === tx && y === ty) { found.push([x, y]); draw(); A.step('Achou o tesouro!', () => { r++; setR(); }, 1200); }
          else { draw([x, y]); A.bad(`Você cavou em (${x}, ${y}). Primeiro anda para o lado, depois sobe.`); } });
        const setR = () => { A.say(`O tesouro está em <b>(${R[r][0]}, ${R[r][1]})</b>. Clique para cavar!`); draw(); };
        setR();
      }
    }
  ]
});
})();
