/* Oficina Faísca — Máquinas: Polias e correias (simulador MAQ.board) e talha com polia móvel */
(function () {
"use strict";
const { q, qa, clamp } = SCI;
const { pulleySVG, gearSVG, ico, sky, goalLine, mast, drum, arrow, INK } = MAQ;
const P = (r, sc, x, y) => `<g transform="translate(${x} ${y})">${pulleySVG(r, sc)}</g>`;
const P1 = { t: 'p', r: 1 }, P2 = { t: 'p', r: 2 };
const beltIco = (x1, r1, x2, r2, cross, y = 42) => { return `${P(1, r1 / 40, x1, y)}${P(1, r2 / 40, x2, y)}${cross ? `<path d="M${x1} ${y - r1}L${x2} ${y + r2}M${x1} ${y + r1}L${x2} ${y - r2}" stroke="#3A4256" stroke-width="4"/>` : `<path d="M${x1} ${y - r1}L${x2} ${y - r2}M${x1} ${y + r1}L${x2} ${y + r2}" stroke="#3A4256" stroke-width="4"/>`}`; };

SCI.area({
  id: 'polias', hub: 'maq', name: 'Polias e correias', bg: '#FFE6EA',
  icon: () => `<svg viewBox="0 0 120 84">${beltIco(30, 22, 90, 14)}</svg>`,
  art: () => `<svg viewBox="0 0 300 150">${beltIco(80, 46, 220, 26, false, 75)}</svg>`,
  ex: [
    {
      id: 'correia', t: 'Ligue com a correia', ico: () => ico(beltIco(26, 16, 94, 16)),
      say: 'A roda está longe! Clique em “Correia”, depois na polia do motor e na polia da roda.',
      h: ['Correia só funciona em polia (roda lisa com sulco).', 'Clique em “Correia” lá embaixo, depois nas duas polias.', 'A correia faz as duas polias girarem para o mesmo lado.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 410), grid: { x0: 60, y0: 60, cols: 8, rows: 8 },
        motor: { i: 1, j: 4, piece: P2 },
        devs: [{ kind: 'pneu', id: 'roda', i: 10, j: 4, R: 90, leg: 190, piece: P2, icon: '🛞' }],
        tray: { belt: 1, g1: 2 }, watch: 'roda',
        check: S => S.dev('roda').rpm > 3, hold: 1.5, ok: 'A correia leva o giro longe, e as duas giram para o mesmo lado.'
      })
    },
    {
      id: 'cruzada', t: 'Correia cruzada', ico: () => ico(beltIco(26, 16, 94, 16, true)),
      say: 'Agora a roda tem que girar ao contrário do motor ↺. Qual correia usar?',
      h: ['Correia normal: mesmo sentido.', 'Correia cruzada (em X): sentido contrário.', 'Se errar, clique na correia para tirar.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 410) + `<g>${arrow(460, 220, false, 116, '#1FB36B')}</g><text x="460" y="90" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#1FB36B">meta ↺</text>`,
        grid: { x0: 60, y0: 60, cols: 8, rows: 8 },
        motor: { i: 1, j: 4, piece: P2, dirCtl: false, dir: 1 },
        devs: [{ kind: 'pneu', id: 'roda', i: 10, j: 4, R: 90, leg: 190, piece: P2, icon: '🛞' }],
        tray: { belt: 1, xbelt: 1 }, watch: 'roda',
        tick: S => { const d = S.dev('roda'); if (d.rpm > 3 && d.sgn > 0 && !S._w) { S._w = 1; A.bad('Girou igual ao motor ↻. Experimente a correia cruzada!'); } if (d.rpm < 1) S._w = 0; },
        check: S => { const d = S.dev('roda'); return d.rpm > 3 && d.sgn < 0; }, hold: 1.5, ok: 'Isso! A correia em X inverte o sentido.'
      })
    },
    {
      id: 'bike', t: 'Roda veloz', ico: () => ico(beltIco(30, 22, 92, 10)),
      say: 'Faça a roda girar a mais de 150 voltas por minuto. Escolha as polias do motor e da roda.',
      h: ['Polia GRANDE no motor e pequena na roda = mais velocidade. É assim na bicicleta!', 'Grande no motor, pequena na roda, e ligue com a correia.', 'Depois aumente a velocidade 🐇.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 410), grid: { x0: 60, y0: 60, cols: 8, rows: 8 },
        motor: { i: 2, j: 4, piece: null },
        devs: [{ kind: 'pneu', id: 'roda', i: 10, j: 4, R: 90, leg: 190, icon: '🛞' }],
        tray: { p1: 1, p2: 1, p3: 1, belt: 1 }, watch: 'roda', band: [150, 999],
        check: S => S.dev('roda').rpm >= 150, hold: 1.5, ok: 'Uau! A polia grande dá uma volta e a pequena dá três.'
      })
    },
    {
      id: 'combina', t: 'Correia + engrenagem', ico: () => ico(`${beltIco(20, 8, 70, 20)}<g transform="translate(70 42)">${gearSVG(1, .25)}</g>`),
      say: 'A engrenagem amarela já gira a verde. No eixo dela cabe também uma polia! Ponha a polia e ligue a correia no motor.',
      h: ['Duas peças no mesmo furo giram juntas: uma fica atrás e a outra na frente.', 'Arraste uma polia para o furo que brilha, onde está a engrenagem amarela.', 'Depois clique em “Correia”, na polia do motor e na polia nova.', 'O motor não aguenta? Polia pequena girando polia grande dá mais força.'],
      // A engrenagem pequena já vem encaixada na verde, num eixo em destaque: a criança vê por onde o giro vai passar
      // e descobre que polia e engrenagem dividem o mesmo eixo. Fica para ela escolher a polia (a pequena não tem força) e ligar a correia.
      run: A => {
        const MEIO = { i: 7, j: 7 }; let fase = 'inicio';
        return MAQ.board(A, {
          W: 800, H: 490, scene: sky(800, 490, 470) + mast(620, 60, 470) + goalLine(530, 700, 170),
          grid: { x0: 60, y0: 50, cols: 8, rows: 9 },
          motor: { i: 1, j: 7, piece: P1 },
          devs: [drum({ i: 7, j: 3, piece: { t: 'g', r: 3, layer: 1 }, sheave: { x: 620, y: 60, r: 16 }, L0: 470 - 44 - 60, Lmin: 20, w: 5, gain: 4, kg: '600 kg', loadSVG: `<rect x="-30" y="0" width="60" height="44" rx="6" fill="#8C98AD" stroke="${INK}" stroke-width="3"/><circle cx="12" cy="18" r="8" fill="none" stroke="${INK}" stroke-width="3"/>`, wind: -1 })],
          pre: [{ i: MEIO.i, j: MEIO.j, t: 'g', r: 1, layer: 1, fixed: true }], mark: [MEIO],
          tray: { p1: 1, p2: 1, p3: 1, belt: 1 },
          stallMsg: 'O motor não aguenta! Polia pequena girando polia grande dá mais força. Troque a polia do furo que brilha por uma maior.',
          onChange: S => {
            const pol = S.pieces.filter(p => p.t === 'p' && !p.fixed), noMeio = pol.some(p => p.ax.i === MEIO.i && p.ax.j === MEIO.j);
            const f = noMeio ? (S.belts.length ? 'correia' : 'polia') : pol.length ? 'fora' : 'inicio';
            if (f === fase) return; fase = f;
            if (f === 'polia') A.say('Isso! Agora a correia: clique em “Correia”, na polia do motor e na polia nova.');
            else if (f === 'fora') A.say('Essa polia ficou sozinha. Ponha no furo que brilha, junto da engrenagem amarela.');
            else if (f === 'correia') A.say('Ligado! O giro passa do motor para a correia, a polia, a engrenagem amarela e a verde.');
          },
          check: S => S.dev('carga').L <= 110, hold: .3, ok: 'Subiu! A correia leva o giro até a engrenagem amarela, e ela gira a verde.'
        });
      }
    },
    {
      id: 'talha', t: 'Polia móvel', ico: () => ico(`<path d="M20 8H100" stroke="#5A6684" stroke-width="6"/><path d="M48 8V60M72 8V60M84 22V70" stroke="#8A5A2B" stroke-width="3"/><circle cx="60" cy="60" r="12" fill="#FFA36B" stroke="${INK}" stroke-width="2.5"/><circle cx="78" cy="22" r="8" fill="#FFA36B" stroke="${INK}" stroke-width="2.5"/><rect x="46" y="68" width="28" height="14" rx="3" fill="#E0A76B" stroke="${INK}" stroke-width="2.5"/>`),
      say: 'Você aguenta puxar 30 kg. Escolha as polias e segure “Puxar” para subir a caixa.',
      h: ['Cada corda que segura a caixa divide o peso.', 'Com 2 cordas segurando, você faz metade da força. Com 4, um quarto!', 'Mas precisa puxar mais corda: força menor, caminho maior.'],
      run: A => talha(A)
    }
  ]
});

/* ------------------------------------------------------------------ */
/* talha: polia fixa, polia móvel e talha de 4 cordas                  */
/* ------------------------------------------------------------------ */
function talha(A) {
  const R = [{ kg: 20, n: 1, e: '📦' }, { kg: 50, n: 2, e: '🛢️' }, { kg: 110, n: 4, e: '🗿' }];
  const MAX = 30, TOP = 140, FLOOR = 380, BOX = 60, GOAL = 2; // metros
  A.rounds(R.length);
  let r = 0, n = 1, h = 0, pulled = 0, pulling = false, warned = false, busy = false;
  A.st.innerHTML = `<div class="maq-wrap"><svg class="maq-scene" viewBox="0 0 800 440" id="tv"></svg></div>
    <div class="maq-panel"><div class="maq-ctl"><div class="maq-btns" id="opts">${[1, 2, 4].map(k => `<button class="ibtn" data-n="${k}">${k === 1 ? '1 corda' : k + ' cordas'}</button>`).join('')}</div>
    <button class="ibtn primary" id="pull" style="padding:0 34px;font-size:18px;touch-action:none">💪 Puxar</button></div>
    <div class="maq-gauges" style="margin:0"><div class="maq-g">Força que precisa<b id="need"></b></div><div class="maq-g">Você aguenta<b>${MAX} kg</b></div><div class="maq-g">Corda puxada<b id="rope"></b></div></div></div>`;
  const sv = q('#tv', A.st), pull = q('#pull', A.st), BG = MAQ.site(800, 440, FLOOR);
  const setN = k => { n = k; h = 0; pulled = 0; warned = false; qa('#opts button', A.st).forEach(b => b.classList.toggle('on', +b.dataset.n === k)); sfx('click'); };
  qa('#opts button', A.st).forEach(b => b.onclick = () => setN(+b.dataset.n));
  const start = e => { e.preventDefault(); pulling = true; }, stop = () => { pulling = false; };
  A.on(pull, 'pointerdown', start); A.on(window, 'pointerup', stop); A.on(pull, 'pointerleave', stop);
  A.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement === pull) e.preventDefault(); pulling = true; } });
  A.on(window, 'keyup', e => { if (e.key === ' ' || e.key === 'Enter') pulling = false; });
  const draw = t => {
    const x0 = 360, sp = 30, pr = 14, by = FLOOR - BOX - h * 90, topY = 70; // by = topo da caixa
    const bot = by - 34; // altura das polias de baixo
    let s = BG + `<rect x="200" y="30" width="420" height="16" rx="3" fill="#FF8A3D" stroke="${INK}" stroke-width="3"/>${[0,1,2,3,4,5,6].map(i => `<path d="M${214 + i * 60} 32l30 12" stroke="#C4581E" stroke-width="3"/>`).join('')}<path d="M210 46V${FLOOR}M610 46V${FLOOR}" stroke="#FF8A3D" stroke-width="10"/>`;
    s += `<path d="M150 ${FLOOR - GOAL * 90 - BOX}H340" stroke="#1FB36B" stroke-width="4" stroke-dasharray="10 8"/><text x="120" y="${FLOOR - GOAL * 90 - BOX + 9}" font-size="26">🚩</text>`;
    // cordas
    const xs = Array.from({ length: n + 1 }, (_, k) => x0 + k * sp);
    let rope = '', pulleys = '';
    for (let k = 0; k < n; k++) {
      const atTop = (n - 1 - k) % 2 === 0;
      const xa = xs[k], xb = xs[k + 1], cx = (xa + xb) / 2, cy = atTop ? topY : bot;
      pulleys += `<g transform="translate(${cx} ${cy}) rotate(${(t * (atTop ? 200 : -200) * (pulling ? 1 : 0)) % 360})"><circle r="${pr + 1}" fill="#FFA36B" stroke="${INK}" stroke-width="3"/><path d="M-${pr - 4} 0H${pr - 4}M0 -${pr - 4}V${pr - 4}" stroke="#C4581E" stroke-width="3"/><circle r="3" fill="${INK}"/></g>`;
      pulleys += atTop ? `<path d="M${cx} ${topY}V46" stroke="${INK}" stroke-width="4"/>` : '';
    }
    // segmentos que seguram a caixa
    for (let k = 0; k < n; k++) {
      const y1 = (k === 0 && n % 2 === 0) ? 46 : topY, y2 = (k === 0 && n % 2 === 1) ? by : bot;
      rope += `M${xs[k]} ${y1}V${y2}`;
      const atTop = (n - 1 - k) % 2 === 0;
      if (!atTop) s += `<path d="M${(xs[k] + xs[k + 1]) / 2} ${bot}V${by}" stroke="${INK}" stroke-width="4"/>`;
    }
    const xp = xs[n];
    const hand = 330 + Math.min(40, pulled * 6 % 40);
    rope += `M${xp} ${topY}V${hand}`;
    s += `<path d="${rope}" stroke="#8A5A2B" stroke-width="4" fill="none"/>`;
    s += pulleys;
    const bx = x0 + (n === 1 ? -14 : (n === 2 ? sp / 2 : sp * 1.5));
    s += `<g transform="translate(${bx} ${by})"><rect x="-30" y="0" width="60" height="${BOX}" rx="8" fill="#E0A76B" stroke="${INK}" stroke-width="3"/><text y="36" text-anchor="middle" font-size="28">${R[r].e}</text><text y="${BOX - 6}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="15" fill="${INK}">${R[r].kg} kg</text></g>`;
    s += `<text x="${xp + 4}" y="${hand + 30}" font-size="44" text-anchor="middle">${pulling ? '🙆' : '🧒'}</text><text x="${xp + 70}" y="${hand - 4}" font-family="Baloo 2" font-weight="800" font-size="22" fill="${R[r].kg / n > MAX ? '#E5484D' : '#1FB36B'}">${Math.round(R[r].kg / n)} kg</text>`;
    s += `<text x="640" y="120" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="${INK}">${n} ${n === 1 ? 'corda segura' : 'cordas seguram'}</text><text x="640" y="146" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="18" fill="#5A6684">a caixa</text>`;
    sv.innerHTML = s;
    q('#need', A.st).textContent = Math.round(R[r].kg / n) + ' kg';
    q('#rope', A.st).textContent = pulled.toFixed(1).replace('.', ',') + ' m';
  };
  const setR = () => { setN(r === 0 ? 1 : n); h = 0; pulled = 0; busy = false; A.say(r === 0 ? 'Caixa de 20 kg. Segure “Puxar”!' : r === 1 ? 'Agora 50 kg. Você só aguenta 30 kg… mude as cordas!' : 'Uma estátua de 110 kg! Como você consegue?'); };
  let T = 0;
  A.loop(dt => {
    T += dt;
    if (pulling && !busy) {
      const need = R[r].kg / n;
      if (need > MAX) { if (!warned) { warned = true; A.bad(`Pesado demais! Precisa de ${Math.round(need)} kg de força. Use mais cordas.`); } }
      else { const v = .9; pulled += v * dt; h = Math.min(GOAL, h + v * dt / n); }
      if (h >= GOAL) { busy = true; pulling = false; A.step(`Subiu! Com ${n} ${n === 1 ? 'corda' : 'cordas'} você puxou ${(GOAL * n)} m de corda para subir ${GOAL} m.`, () => { r++; setR(); }, 2200); }
    }
    draw(T);
  });
  setR();
}
})();
