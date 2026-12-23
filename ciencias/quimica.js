/* Oficina Faísca — Ciências: Química */
(function () {
"use strict";
const { q, qa, el, shuffle, clamp, D, E } = SCI;
const EL = D.EL;
const ico = inner => `<svg viewBox="0 0 120 84">${inner}</svg>`;
const emo = (e, s = 54) => ico(`<text x="60" y="${42 + s * .36}" text-anchor="middle" font-size="${s}">${e}</text>`);

/* ---------- montar átomos (e íons) ---------- */
function builder(A, rounds, mode) {
  A.rounds(rounds.length); let r = 0;
  const cur = { p: 1, n: 0, e: 1 };
  A.st.innerHTML = `<div class="sci-split">
    <div class="sci-vis"><svg viewBox="-175 -175 350 350" id="atomV" class="big"></svg></div>
    <div class="sci-col">
      <div class="target" id="tg"></div>
      ${[['p', 'Prótons', 'carga +'], ['n', 'Nêutrons', 'sem carga'], ['e', 'Elétrons', 'carga −']].map(([k, t, s]) => `
      <div class="cnt" data-k="${k}"><svg viewBox="-12 -12 24 24">${D.ball(k, 0, 0, 10)}</svg><div><b>${t}</b><br><small style="color:var(--ink2);font-weight:700">${s}</small></div>
        <button data-d="-1" aria-label="tirar">−</button><output>0</output><button data-d="1" aria-label="pôr">+</button></div>`).join('')}
      <div class="meter" id="mt"></div>
      <button class="ibtn primary" id="ok" style="align-self:center;padding:0 26px">Pronto!</button>
    </div></div>`;
  const tg = q('#tg', A.st), mt = q('#mt', A.st), av = q('#atomV', A.st);
  const sup = c => c === 0 ? '' : (Math.abs(c) > 1 ? Math.abs(c) : '') + (c > 0 ? '⁺' : '⁻');
  const supTxt = c => c === 0 ? '' : (Math.abs(c) > 1 ? Math.abs(c) : '') + (c > 0 ? '+' : '−');
  function draw() {
    av.innerHTML = D.atom(cur.p, cur.n, cur.e);
    qa('.cnt', A.st).forEach(c => q('output', c).textContent = cur[c.dataset.k]);
    const e = EL[cur.p], ch = cur.p - cur.e;
    mt.innerHTML = `<span>${e ? e[1] : '—'}</span><span>massa <b>${cur.p + cur.n}</b></span><span>carga <b style="color:${ch > 0 ? '#D93A55' : ch < 0 ? '#2F7BE5' : 'inherit'}">${ch > 0 ? '+' + ch : ch < 0 ? '−' + (-ch) : '0'}</b></span>`;
  }
  function setRound() {
    const t = rounds[r];
    if (mode === 'ion') { cur.p = t.p; cur.n = t.n; cur.e = t.p; } else { cur.p = 1; cur.n = 0; cur.e = 0; }
    qa('.cnt', A.st).forEach(c => { const lock = mode === 'ion' && c.dataset.k !== 'e'; qa('button', c).forEach(b => b.disabled = lock); c.style.opacity = lock ? .55 : 1; });
    const e = EL[t.p], ch = t.p - t.e;
    if (mode === 'ion') {
      tg.innerHTML = `<div class="sym">${e[0]}<sup style="font-size:24px">${supTxt(ch)}</sup></div><div class="tx"><b>Íon de ${e[1].toLowerCase()}</b><br>carga ${ch > 0 ? '+' + ch : '−' + (-ch)}</div>`;
      A.say(t.say || `Faça a carga ficar ${ch > 0 ? '+' + ch : '−' + (-ch)}. Mexa só nos elétrons!`);
    } else if (t.full) {
      tg.innerHTML = `<div class="sym">${e[0]}</div><div class="tx"><b>${e[1]}</b><br>${t.p} próton${t.p > 1 ? 's' : ''} · ${t.n} nêutron${t.n !== 1 ? 's' : ''} · ${t.e} elétron${t.e > 1 ? 's' : ''}</div>`;
      A.say(t.say || `Monte o átomo de ${e[1].toLowerCase()}!`);
    } else {
      tg.innerHTML = `<div class="sym">${e[0]}</div><div class="tx"><b>${e[1]}</b><br>número atômico <b>${t.p}</b> · massa <b>${t.p + t.n}</b><br>átomo neutro</div>`;
      A.say(t.say || `Agora sem contar pra você: ${e[1].toLowerCase()}!`);
    }
    draw();
  }
  qa('.cnt button', A.st).forEach(b => b.onclick = () => {
    const k = b.closest('.cnt').dataset.k, d = +b.dataset.d;
    cur[k] = clamp(cur[k] + d, k === 'p' ? 1 : 0, 20); sfx(d > 0 ? 'place' : 'del'); draw();
  });
  A.hintFn = () => {
    const t = rounds[r];
    if (mode === 'ion') return 'Carga = prótons − elétrons. Tirar elétrons deixa positivo; pôr elétrons deixa negativo.';
    if (cur.p !== t.p) return `O número atômico é o número de prótons. Precisa de ${t.p}.`;
    if (cur.n !== t.n) return `Massa = prótons + nêutrons. ${t.p + t.n} − ${t.p} = ${t.n} nêutrons.`;
    if (cur.e !== t.e) return 'Átomo neutro tem o mesmo número de elétrons e prótons.';
    return 'Está certinho! Aperte Pronto.';
  };
  q('#ok', A.st).onclick = () => {
    if (A.busy) return;
    const t = rounds[r];
    if (cur.p === t.p && cur.n === t.n && cur.e === t.e) {
      av.closest('.sci-vis').classList.remove('ok-flash'); void av.offsetWidth; av.closest('.sci-vis').classList.add('ok-flash');
      A.step(t.why || `Isso! ${EL[t.p][1]} montado.`, () => { r++; setRound(); }, 1500);
    } else {
      let m = 'Quase!';
      if (cur.p !== t.p) m = 'Os prótons não batem. Quantos prótons esse elemento tem?';
      else if (cur.n !== t.n) m = 'Confira os nêutrons: massa = prótons + nêutrons.';
      else if (cur.e !== t.e) m = mode === 'ion' ? 'A carga ainda não está certa. Conte prótons − elétrons.' : 'Neutro: elétrons iguais aos prótons.';
      A.bad(m);
    }
  };
  setRound();
}

/* ---------- desenhos ---------- */
const nucleus = (p, n, s = 1.6) => `<svg viewBox="-80 -80 160 160" style="max-width:300px"><g transform="scale(${s})">${D.atom(p, n, 0, { shells: 0 })}</g></svg>`;
const lampMini = on => `<svg viewBox="0 0 40 40"><circle cx="20" cy="16" r="11" fill="${on ? '#FFE680' : '#E7EEF7'}" stroke="#1E2944" stroke-width="2.5"/>${on ? '<circle cx="20" cy="16" r="17" fill="#FFC93C" opacity=".3"/>' : ''}<rect x="14" y="27" width="12" height="8" rx="2" fill="#9AA6B8" stroke="#1E2944" stroke-width="2"/></svg>`;
const parts = k => {
  if (k === 's') return `<svg viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="10" fill="#E3F1FF"/>${[0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => `<circle cx="${12 + i * 12}" cy="${12 + j * 12}" r="5" fill="#3E8EF7"/>`).join('')).join('')}</svg>`;
  if (k === 'l') return `<svg viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="10" fill="#E3F1FF"/>${[[12, 34], [24, 40], [36, 34], [48, 42], [16, 48], [30, 50], [44, 52], [20, 26], [40, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#3E8EF7"/>`).join('')}</svg>`;
  return `<svg viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="10" fill="#E3F1FF"/>${[[10, 12], [44, 10], [28, 30], [50, 40], [12, 46], [34, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#3E8EF7"/><path d="M${x + 6} ${y}l6 -3" stroke="#3E8EF7" stroke-width="2"/>`).join('')}</svg>`;
};
function structSVG(k) {
  let g = '';
  if (k === 'metal') { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g += `<circle cx="${14 + i * 18}" cy="${12 + j * 14}" r="6.5" fill="#B5BFCE" stroke="#7D889B" stroke-width="1.5"/><text x="${14 + i * 18}" y="${15 + j * 14}" font-size="9" text-anchor="middle" font-weight="800" fill="#1E2944">+</text>`; for (let i = 0; i < 9; i++) g += `<circle cx="${8 + (i * 37) % 90}" cy="${6 + (i * 23) % 56}" r="2.6" fill="#3E8EF7"/>`; }
  if (k === 'sal') { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g += `<circle cx="${14 + i * 18}" cy="${12 + j * 14}" r="${(i + j) % 2 ? 7 : 5.5}" fill="${(i + j) % 2 ? '#4ED18A' : '#A68CF5'}"/>`; }
  if (k === 'diam') { const pts = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) pts.push([12 + i * 18 + (j % 2) * 9, 10 + j * 14]); pts.forEach(([x, y], a) => pts.forEach(([x2, y2], b) => { if (b > a && Math.hypot(x - x2, y - y2) < 19) g += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#8C98AD" stroke-width="2"/>`; })); pts.forEach(([x, y]) => g += `<circle cx="${x}" cy="${y}" r="4.5" fill="#4A5468"/>`); }
  if (k === 'borr') { ['M6 14q14 -12 26 4t28 -2t32 10', 'M4 40q20 10 30 -6t28 6t30 -12', 'M10 58q16 -16 34 -2t22 -14t26 8', 'M20 6q6 20 22 22t30 30'].forEach((d, i) => { g += `<path d="${d}" fill="none" stroke="${['#E07A3F', '#EC4D6A', '#8E6CEF', '#1FB39A'][i]}" stroke-width="3.5" stroke-linecap="round"/>`; }); }
  return `<svg viewBox="0 0 100 64"><rect width="100" height="64" rx="10" fill="#F2F6FB"/>${g}</svg>`;
}
// usina nuclear simples
const plant = `<svg viewBox="0 0 220 150"><rect x="0" y="120" width="220" height="30" fill="#BFE6B5"/><path d="M30 120 40 50h50l10 70z" fill="#E7EEF7" stroke="#1E2944" stroke-width="3"/><path d="M40 50q25 -12 50 0" fill="none" stroke="#1E2944" stroke-width="3"/><g opacity=".8"><circle cx="58" cy="32" r="13" fill="#fff"/><circle cx="74" cy="24" r="16" fill="#fff"/><circle cx="90" cy="34" r="11" fill="#fff"/><animateTransform attributeName="transform" type="translate" values="0 4;0 -4;0 4" dur="3s" repeatCount="indefinite"/></g><rect x="120" y="76" width="60" height="44" fill="#FFC93C" stroke="#1E2944" stroke-width="3"/><path d="M128 76a22 22 0 0 1 44 0" fill="#FFE680" stroke="#1E2944" stroke-width="3"/><text x="150" y="108" font-size="20" text-anchor="middle">⚛️</text><path d="M180 100h28M196 88v32" stroke="#1E2944" stroke-width="3"/></svg>`;
const fissionSVG = `<svg viewBox="0 0 300 140"><g><g transform="translate(150 70)">${D.atom(8, 12, 0, { shells: 0 })}<animateTransform attributeName="transform" type="translate" values="150 70;150 70;120 70;120 70" keyTimes="0;.4;.6;1" dur="2.4s" repeatCount="indefinite"/></g><g transform="translate(150 70)">${D.atom(7, 9, 0, { shells: 0 })}<animateTransform attributeName="transform" type="translate" values="150 70;150 70;190 70;190 70" keyTimes="0;.4;.6;1" dur="2.4s" repeatCount="indefinite"/></g></g>${D.ball('n', 30, 70, 7).replace('<g ', '<g opacity="1" ')}<circle cx="150" cy="70" r="10" fill="#FFE680" opacity="0"><animate attributeName="opacity" values="0;0;.9;0" keyTimes="0;.38;.45;.7" dur="2.4s" repeatCount="indefinite"/><animate attributeName="r" values="10;10;60;70" keyTimes="0;.38;.5;1" dur="2.4s" repeatCount="indefinite"/></circle></svg>`;
const fusionSVG = `<svg viewBox="0 0 300 140"><g>${D.ball('p', 0, 0, 9)}<animateTransform attributeName="transform" type="translate" values="40 70;140 70;140 70" keyTimes="0;.45;1" dur="2.4s" repeatCount="indefinite"/></g><g>${D.ball('p', 0, 0, 9)}<animateTransform attributeName="transform" type="translate" values="260 70;160 70;160 70" keyTimes="0;.45;1" dur="2.4s" repeatCount="indefinite"/></g><circle cx="150" cy="70" r="10" fill="#FFE680" opacity="0"><animate attributeName="opacity" values="0;0;.9;0" keyTimes="0;.42;.5;.8" dur="2.4s" repeatCount="indefinite"/><animate attributeName="r" values="10;10;55;65" keyTimes="0;.42;.6;1" dur="2.4s" repeatCount="indefinite"/></circle></svg>`;

/* ---------- área ---------- */
SCI.area({
  id: 'quim', name: 'Química', bg: '#EDE6FF',
  icon: () => `<svg viewBox="-80 -80 160 160"><g transform="scale(1.05)">${D.atom(2, 2, 2, { still: true })}</g></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(90 75) scale(.6)">${D.atom(6, 6, 6)}</g><g transform="translate(220 70)">${D.mol(D.MOL.CO2.a, D.MOL.CO2.b, .9)}</g><g transform="translate(225 122) scale(.8)">${D.mol(D.MOL.H2O.a, D.MOL.H2O.b)}</g></svg>`,
  ex: [
    {
      id: 'atomo', t: 'Monte o átomo', ico: () => `<svg viewBox="-80 -80 160 160"><g transform="scale(.95)">${D.atom(3, 4, 3, { still: true })}</g></svg>`,
      h: ['Use + e − para pôr e tirar partículas.', 'Prótons ficam no núcleo e dão o nome ao átomo.', 'Massa = prótons + nêutrons.'],
      run: A => builder(A, [
        { p: 1, n: 0, e: 1, full: 1, say: 'Monte o hidrogênio: 1 próton e 1 elétron.' },
        { p: 2, n: 2, e: 2, full: 1 },
        { p: 3, n: 4, e: 3 },
        { p: 6, n: 6, e: 6, why: 'Carbono! É o átomo da vida.' }
      ])
    },
    {
      id: 'partes', t: 'Partes do átomo', ico: () => `<svg viewBox="-70 -70 140 140"><g transform="scale(1.2)">${D.atom(2, 2, 2, { still: true })}</g><text x="40" y="-40" font-size="34" font-weight="800" fill="#8E6CEF">?</text></svg>`,
      say: 'Arraste cada nome para o seu lugar.', h: ['O próton tem sinal +. O elétron tem sinal −.', 'O núcleo é o centro, onde ficam prótons e nêutrons.'],
      run: A => {
        const nuc = [['p', -15, -8], ['n', 15, -8], ['n', -15, 18], ['p', 15, 18], ['p', 0, 5]];
        const pic = `<svg viewBox="0 0 600 360"><g transform="translate(300 180)"><circle r="130" fill="none" stroke="#B9C6D8" stroke-width="3" stroke-dasharray="6 7"/><circle r="70" fill="none" stroke="#B9C6D8" stroke-width="3" stroke-dasharray="6 7"/><circle r="40" fill="#FFF6D8" stroke="#FFC93C" stroke-width="3"/>${nuc.map(([k, x, y]) => D.ball(k, x, y, 15)).join('')}${D.ball('e', 70, 0, 13)}${D.ball('e', -70, 0, 13)}${D.ball('e', 92, -92, 13)}</g>
          <path d="M130 70 L284 168" stroke="#1E2944" stroke-width="2.5" stroke-dasharray="3 4"/><path d="M470 70 L316 170" stroke="#1E2944" stroke-width="2.5" stroke-dasharray="3 4"/><path d="M490 290 L394 90" stroke="#1E2944" stroke-width="2.5" stroke-dasharray="3 4"/><path d="M110 290 L262 196" stroke="#1E2944" stroke-width="2.5" stroke-dasharray="3 4"/></svg>`;
        E.label(A, { pic, W: 600, H: 360, spots: [
          { k: 'p', t: 'Próton (+)', x: 130, y: 62, why: 'Próton: carga positiva, fica no núcleo.' },
          { k: 'n', t: 'Nêutron (0)', x: 470, y: 62, why: 'Nêutron: sem carga, também no núcleo.' },
          { k: 'e', t: 'Elétron (−)', x: 490, y: 298, why: 'Elétron: carga negativa, gira em volta.' },
          { k: 'c', t: 'Núcleo', x: 110, y: 298, why: 'Núcleo: o centro do átomo.' }] }, () => A.win());
      }
    },
    {
      id: 'quem', t: 'Quem sou eu?', ico: () => `<svg viewBox="-60 -50 120 100"><g transform="scale(1.4)">${D.atom(3, 4, 0, { shells: 0 })}</g><text x="30" y="-18" font-size="30" font-weight="800" fill="#8E6CEF">?</text></svg>`,
      h: ['Conte só as bolinhas vermelhas: os prótons.', 'O número de prótons é o número atômico. Ele dá o nome ao átomo.'],
      run: A => {
        const R = [[2, 2, [2, 1, 4]], [3, 4, [3, 4, 7]], [6, 6, [6, 12, 5]], [8, 8, [8, 16, 7]]].map(([p, n, zs]) => ({
          say: 'Que átomo é esse? Conte os prótons (vermelhos).', v: nucleus(p, n),
          o: zs.map(z => `${EL[z][0]}<small>${EL[z][1]}</small>`), a: 0, why: `${p} prótons: ${EL[p][1]}!`, no: 'Conte de novo só os vermelhos.'
        }));
        E.pick(A, { rounds: R }, () => A.win());
      }
    },
    {
      id: 'ions', t: 'Íons: muda a carga', ico: () => `<svg viewBox="-70 -70 140 140"><g transform="scale(1.2)">${D.atom(3, 4, 2, { still: true })}</g><text x="38" y="-34" font-size="44" font-weight="800" fill="#D93A55">+</text></svg>`,
      h: ['Carga = prótons − elétrons.', 'Para ficar positivo, tire elétrons. Para ficar negativo, ponha elétrons.'],
      run: A => builder(A, [
        { p: 3, n: 4, e: 2, say: 'Lítio perdeu um elétron. Faça o Li⁺!' },
        { p: 9, n: 10, e: 10, say: 'Flúor ganhou um elétron. Faça o F⁻!' },
        { p: 12, n: 12, e: 10 },
        { p: 8, n: 8, e: 10, why: 'O²⁻: dois elétrons a mais!' }
      ], 'ion')
    },
    {
      id: 'mols', t: 'Monte moléculas', ico: () => `<svg viewBox="-70 -50 140 100">${D.mol(D.MOL.H2O.a, D.MOL.H2O.b, 1.1)}</svg>`,
      h: ['O número pequeno diz quantos átomos. H₂O = 2 H e 1 O.', 'Sem número pequeno quer dizer 1 átomo.'],
      run: A => {
        const R = ['H2O', 'O2', 'CO2', 'CH4', 'NH3']; A.rounds(R.length); let r = 0, have = {};
        A.st.innerHTML = `<div class="sci-split"><div class="sci-col"><div class="target" id="tg"></div><div class="sci-vis" style="background:var(--paper);border-radius:18px;min-height:260px"><svg viewBox="-160 -100 320 200" id="bench" class="big"></svg></div></div>
          <div class="sci-col"><div class="sci-note">Toque para pôr um átomo</div><div class="atomtray">${['H', 'C', 'N', 'O'].map(s => `<button class="abtn" data-s="${s}"><svg viewBox="-26 -26 52 52">${D.atomBall(s, 0, 0, 1.2)}</svg></button>`).join('')}</div><button class="ibtn" id="clr" style="align-self:center">Limpar</button></div></div>`;
        const bench = q('#bench', A.st), tg = q('#tg', A.st);
        const pos = [[-90, -50], [0, -60], [90, -50], [-100, 30], [-30, 10], [40, 30], [110, 20], [-60, 70], [20, 75], [90, 75]];
        const draw = () => { let i = 0, s = ''; Object.entries(have).forEach(([k, n]) => { for (let j = 0; j < n; j++) { const [x, y] = pos[i++ % pos.length]; s += `<g>${D.atomBall(k, x, y, 1.15)}</g>`; } }); bench.innerHTML = s; };
        const setR = () => { const m = D.MOL[R[r]]; have = {}; draw(); tg.innerHTML = `<div class="sym">${m.f}</div><div class="tx"><b>${m.n}</b></div>`; A.say(`Monte ${m.f}: ${m.n.toLowerCase()}.`); };
        qa('.abtn', A.st).forEach(b => b.onclick = () => {
          if (A.busy || A.won) return;
          const m = D.MOL[R[r]], s = b.dataset.s; have[s] = (have[s] || 0) + 1; sfx('place'); draw();
          if (have[s] > (m.c[s] || 0)) { A.bad(m.c[s] ? `Tem ${s} demais! ${m.f} tem ${m.c[s]}.` : `${m.f} não tem ${s}.`); A.later(() => { have[s]--; draw(); }, 600); return; }
          const done = Object.keys(m.c).every(k => have[k] === m.c[k]);
          if (done) { A.later(() => { bench.innerHTML = `<g>${D.mol(m.a.map(([s, x, y]) => [s, x * 1.6, y * 1.6]), m.b, 1.5)}<animateTransform attributeName="transform" type="scale" values="0.3;1.1;1" dur=".6s" fill="freeze"/></g>`; A.step(`${m.f}: ${m.n}!`, () => { r++; setR(); }, 1800); }, 300); }
        });
        q('#clr', A.st).onclick = () => { have = {}; draw(); sfx('del'); };
        setR();
      }
    },
    {
      id: 'formula', t: 'Qual é a fórmula?', ico: () => `<svg viewBox="-70 -50 140 100">${D.mol(D.MOL.CH4.a, D.MOL.CH4.b, .9)}</svg>`,
      h: ['Conte as bolinhas de cada cor.', 'Branco = H, preto = C, vermelho = O, azul = N.'],
      run: A => {
        const big = k => `<div style="max-width:360px;width:100%">${D.molSVG(k, 260, 170, 1.5)}</div>`;
        E.pick(A, { rounds: [
          { say: 'Conte os átomos. Qual é a fórmula?', v: big('CH4'), o: ['CH₄', 'C₄H', 'CH₂'], a: 0, why: 'Metano: 1 carbono e 4 hidrogênios.' },
          { say: 'E esta?', v: big('NH3'), o: ['NH₃', 'N₃H', 'NH'], a: 0, why: 'Amônia: 1 nitrogênio e 3 hidrogênios.' },
          { say: 'E esta, que a gente solta ao respirar?', v: big('CO2'), o: ['CO₂', 'C₂O', 'CO'], a: 0, why: 'Gás carbônico: 1 C e 2 O.' },
          { say: 'Esta protege a Terra do sol forte.', v: big('O3'), o: ['O₃', 'O₂', 'H₂O'], a: 0, why: 'Ozônio: 3 oxigênios.' },
          { say: 'Desafio! Conte com calma.', v: big('C2H6O'), o: ['C₂H₆O', 'CH₆O', 'C₂H₄O'], a: 0, why: 'Álcool: 2 C, 6 H e 1 O.' }] }, () => A.win());
      }
    },
    {
      id: 'estados', t: 'Esquenta e esfria', ico: () => emo('🌡️', 52),
      h: ['Mais quente = partículas mais agitadas.', 'Água derrete a 0 °C e ferve a 100 °C.'],
      run: A => {
        A.st.innerHTML = `<div class="sci-split"><canvas id="cv" width="560" height="380" style="width:100%;border-radius:18px;background:#F2F6FB"></canvas>
          <div class="ctl"><div style="font-family:var(--f-display);font-size:34px;font-weight:800;text-align:center" id="st"></div>
          <label><span>Temperatura <output id="to"></output></span><input type="range" id="tr" min="-30" max="140" value="-20"></label>
          <div class="sci-note">❄️ esfriar · esquentar 🔥</div></div></div>`;
        const cv = q('#cv', A.st), g = cv.getContext('2d'), tr = q('#tr', A.st);
        const W = 380, H = 360, X0 = 20, Y0 = 10, N = 36, R = 13;
        const P = Array.from({ length: N }, (_, i) => { const cx = X0 + W / 2 - 3 * 2 * R * 1.05 + (i % 6) * 2 * R * 1.05 + R, cy = Y0 + H - R - Math.floor(i / 6) * 2 * R * 1.05; return { x: cx, y: cy, lx: cx, ly: cy, vx: 0, vy: 0 }; });
        const goals = [['l', 'Derreta o gelo! Deixe a água líquida.'], ['g', 'Agora ferva! Vire vapor.'], ['s', 'Congele tudo de novo!']];
        A.rounds(3); let r = 0; A.say(goals[0][1]);
        const T = () => +tr.value, state = () => T() < 0 ? 's' : T() < 100 ? 'l' : 'g';
        const name = { s: '🧊 Sólido', l: '💧 Líquido', g: '💨 Gasoso' };
        const chk = () => SCI.holdCheck(A, () => state() === goals[r][0], () => { if (A.good(['Derreteu! As partículas soltaram.', 'Ferveu! As partículas voaram.', 'Congelou! Bem presinhas.'][r])) { r++; A.later(() => { A.say(goals[r][1]); hc = chk(); }, 1200); } }, 1);
        let hc = chk();
        A.loop(dt => {
          const t = T(), s = state(); q('#to', A.st).textContent = t + ' °C'; q('#st', A.st).textContent = name[s];
          const heat = (t + 40) / 180;
          P.forEach(p => {
            if (s === 's') { p.vx = p.vy = 0; const a = 1 + heat * 6; p.x += (p.lx + (Math.random() - .5) * a - p.x) * .3; p.y += (p.ly + (Math.random() - .5) * a - p.y) * .3; return; }
            if (s === 'l') { p.vy += 900 * dt; p.vx += (Math.random() - .5) * 600 * heat * dt * 10; p.vy += (Math.random() - .5) * 300 * dt * 10 * heat; p.vx *= .96; p.vy *= .96; }
            else { const sp = Math.hypot(p.vx, p.vy) || 1, want = 250 + heat * 250; p.vx += (Math.random() - .5) * 40; p.vy += (Math.random() - .5) * 40; p.vx *= want / sp; p.vy *= want / sp; }
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < X0 + R) { p.x = X0 + R; p.vx = Math.abs(p.vx); } if (p.x > X0 + W - R) { p.x = X0 + W - R; p.vx = -Math.abs(p.vx); }
            if (p.y < Y0 + R) { p.y = Y0 + R; p.vy = Math.abs(p.vy); } if (p.y > Y0 + H - R) { p.y = Y0 + H - R; p.vy = -Math.abs(p.vy) * (s === 'l' ? .3 : 1); }
          });
          if (s !== 's') for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 2 * R && d > 0) { const o = (2 * R - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (s === 'g') { const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { a.vx += rv * nx; a.vy += rv * ny; b.vx -= rv * nx; b.vy -= rv * ny; } } } }
          g.clearRect(0, 0, 560, 380);
          g.fillStyle = '#fff'; g.strokeStyle = '#B9C6D8'; g.lineWidth = 4; g.beginPath(); g.roundRect ? g.roundRect(X0 - 4, Y0 - 4, W + 8, H + 8, 16) : g.rect(X0 - 4, Y0 - 4, W + 8, H + 8); g.fill(); g.stroke();
          const col = s === 's' ? '#7FB8FF' : s === 'l' ? '#3E8EF7' : '#A9C8FF';
          P.forEach(p => { g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1F5FB8'; g.stroke(); g.beginPath(); g.arc(p.x - 4, p.y - 4, 4, 0, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); });
          // termômetro
          const tx = 470, ty0 = 40, ty1 = 320, f = (t + 30) / 170;
          g.fillStyle = '#fff'; g.strokeStyle = '#1E2944'; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(tx - 14, ty0 - 14, 28, ty1 - ty0 + 20, 14) : g.rect(tx - 14, ty0 - 14, 28, ty1 - ty0 + 20); g.fill(); g.stroke();
          g.beginPath(); g.arc(tx, ty1 + 22, 24, 0, 7); g.fillStyle = '#E5484D'; g.fill(); g.stroke();
          g.fillStyle = '#E5484D'; g.fillRect(tx - 7, ty1 - (ty1 - ty0) * f, 14, (ty1 - ty0) * f + 10);
          g.fillStyle = '#5A6684'; g.font = '800 15px Nunito,sans-serif';
          [[0, '0°'], [100, '100°']].forEach(([v, l]) => { const y = ty1 - (ty1 - ty0) * (v + 30) / 170; g.fillRect(tx + 16, y - 1, 12, 3); g.fillText(l, tx + 32, y + 5); });
          hc(dt);
        });
      }
    },
    {
      id: 'slg', t: 'Sólido, líquido ou gás?', ico: () => emo('🧊', 56),
      say: 'Arraste cada coisa para o grupo certo.', h: ['Sólido tem forma própria.', 'Líquido escorre e toma a forma do copo.', 'Gás se espalha e ocupa tudo.'],
      run: A => E.sort(A, {
        bins: [{ k: 's', h: `${parts('s')}Sólido` }, { k: 'l', h: `${parts('l')}Líquido` }, { k: 'g', h: `${parts('g')}Gás` }],
        items: [['🧊', 'Gelo', 's'], ['🪨', 'Pedra', 's'], ['🪵', 'Madeira', 's'], ['🔑', 'Chave', 's'], ['🥛', 'Leite', 'l'], ['🍯', 'Mel', 'l', 'Mel é grosso, mas escorre: é líquido!'], ['🧃', 'Suco', 'l'], ['💧', 'Água', 'l'], ['♨️', 'Vapor', 'g'], ['🎈', 'Ar do balão', 'g'], ['💨', 'Vento', 'g']]
          .map(([e, t, k, why]) => ({ h: D.em(e, t), k, why }))
      }, () => A.win())
    },
    {
      id: 'estrutura', t: 'Por dentro dos materiais', ico: () => `<svg viewBox="0 0 100 64">${structSVG('sal').replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>`,
      say: 'Ligue cada material ao jeito que ele é por dentro.', h: ['Metal tem elétrons livres passeando.', 'O sal é feito de sódio e cloro alternados, em cubinhos.', 'O diamante é só carbono, todo preso firme.', 'Borracha e plástico são correntes compridas.'],
      run: A => E.match(A, { pairs: [
        { a: D.em('🥄') + ' Metal', b: structSVG('metal') + 'Elétrons livres', why: 'Os elétrons livres deixam o metal conduzir eletricidade!' },
        { a: D.em('🧂') + ' Sal', b: structSVG('sal') + 'Na e Cl alternados', why: 'Sal: cristal de sódio e cloro.' },
        { a: D.em('💎') + ' Diamante', b: structSVG('diam') + 'Carbonos bem presos', why: 'Diamante: carbonos muito presos. Por isso é duríssimo.' },
        { a: D.em('🧤') + ' Borracha', b: structSVG('borr') + 'Correntes longas', why: 'Borracha: correntes compridas que esticam.' }] }, () => A.win())
    },
    {
      id: 'conduz', t: 'Conduz eletricidade?', ico: () => `<svg viewBox="0 0 120 84"><g transform="translate(36 12) scale(1.3)">${lampMini(1).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>`,
      say: 'Quais deixam a lâmpada acender?', h: ['Metais conduzem: têm elétrons livres.', 'Grafite e água salgada também conduzem!', 'Borracha, plástico, vidro e madeira seca isolam.'],
      run: A => E.sort(A, {
        bins: [{ k: 'y', h: `${lampMini(1)}Conduz` }, { k: 'n', h: `${lampMini(0)}Não conduz` }],
        items: [['🔩', 'Parafuso', 'y'], ['🪙', 'Moeda', 'y'], ['🥄', 'Colher de metal', 'y'], ['✏️', 'Grafite', 'y', 'Grafite é carbono que conduz!'], ['🌊', 'Água salgada', 'y', 'O sal solta íons que levam a corrente.'], ['🎈', 'Borracha', 'n'], ['🪵', 'Madeira seca', 'n'], ['🥃', 'Vidro', 'n'], ['🧶', 'Lã', 'n'], ['🧴', 'Plástico', 'n']]
          .map(([e, t, k, why]) => ({ h: D.em(e, t), k, why }))
      }, () => A.win())
    },
    {
      id: 'fissao', t: 'Usina nuclear', ico: () => `<svg viewBox="0 0 220 150">${plant.replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>`,
      h: ['Um nêutron quebra o urânio e solta mais nêutrons.', 'As barras de controle engolem nêutrons. Mais barras = menos reação.'],
      run: A => {
        A.rounds(2);
        A.st.innerHTML = `<div class="sci-split"><canvas id="cv" width="600" height="400" style="width:100%;border-radius:18px;background:#14213D"></canvas>
          <div class="ctl" id="ctl"><button class="ibtn primary" id="shoot" style="font-size:18px">Lançar nêutron ➜</button></div></div>`;
        const cv = q('#cv', A.st), g = cv.getContext('2d'), ctl = q('#ctl', A.st);
        let phase = 0, t = 0, neu = [], frags = [], flash = 0, hit = false;
        // fase 0: um núcleo grande
        A.say('Lance um nêutron no urânio!');
        const big = { x: 380, y: 200 };
        q('#shoot', A.st).onclick = () => { if (phase === 0 && !neu.length && !hit) { neu.push({ x: 40, y: 200, vx: 420, vy: 0, life: 9 }); sfx('click'); } };
        // fase 1: reator
        let P = 8, rods = 1, hold = 0, hot = false, splits = [];
        const U = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) U.push({ x: 80 + i * 90, y: 70 + j * 90 });
        function toReactor() {
          phase = 1; neu = []; frags = [];
          A.say('Agora controle o reator! Deixe a energia na faixa verde.');
          ctl.innerHTML = `<label><span>Barras de controle <output id="ro"></output></span><input type="range" id="rr" min="0" max="100" value="100"></label><div class="sci-note">⬆ mais barras = menos reação</div><div id="pw" style="height:30px;border-radius:12px;background:#E7EEF7;position:relative;overflow:hidden"><div style="position:absolute;left:45%;width:20%;top:0;bottom:0;background:#BDEFD2"></div><div id="pb" style="position:absolute;left:0;top:6px;bottom:6px;width:0;background:#FFC93C;border-radius:8px"></div></div><div class="sci-note" id="pt">Energia</div>`;
        }
        A.loop(dt => {
          t += dt; g.clearRect(0, 0, 600, 400);
          if (phase === 0) {
            if (!hit) { g.save(); g.translate(big.x, big.y); drawNuc(g, 34, 1); g.restore(); g.fillStyle = '#fff'; g.font = '800 20px Nunito'; g.fillText('Urânio', big.x - 32, big.y + 66); }
            neu.forEach(n => { n.x += n.vx * dt; n.y += n.vy * dt; n.life -= dt; if (!hit && phase === 0 && Math.hypot(n.x - big.x, n.y - big.y) < 40 && n.vx > 0 && n.y === 200) { hit = true; n.life = 0; flash = 1; sfx('pop'); frags = [{ x: big.x, y: big.y, vx: -60, vy: -90, r: 24, n: 'Bário' }, { x: big.x, y: big.y, vx: 60, vy: 90, r: 20, n: 'Criptônio' }]; for (let k = 0; k < 3; k++) { const a = -0.6 + k * .6; neu.push({ x: big.x, y: big.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 3 }); } A.later(() => { A.step('Fissão! O urânio quebrou e soltou energia e 3 nêutrons.', toReactor, 1600); }, 900); } });
            neu = neu.filter(n => n.life > 0 && n.x < 640); neu.forEach(n => drawNeu(g, n.x, n.y));
            frags.forEach(f => { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .97; f.vy *= .97; g.save(); g.translate(f.x, f.y); drawNuc(g, f.r, .85); g.restore(); g.fillStyle = '#fff'; g.font = '800 16px Nunito'; g.fillText(f.n, f.x - 28, f.y + f.r + 22); });
            if (flash > 0) { g.fillStyle = `rgba(255,230,128,${flash * .8})`; g.beginPath(); g.arc(big.x, big.y, 60 + (1 - flash) * 160, 0, 7); g.fill(); flash -= dt * 1.2; }
            return;
          }
          // reator
          const k = 1.3 - .6 * rods; // 0.7 (barras dentro) a 1.3 (fora)
          P += ((k - 1) * 1.0 * P + .6) * dt; P = Math.max(0, P);
          if (P > 100 && !hot) { hot = true; A.bad('Esquentou demais! As barras desceram sozinhas.'); q('#rr', A.st).value = 100; P = 60; }
          if (P < 80) hot = false;
          const rr = q('#rr', A.st); if (rr) { rods = rr.value / 100; q('#ro', A.st).textContent = rr.value + '%'; q('#pb', A.st).style.width = Math.min(100, P) + '%'; q('#pb', A.st).style.background = P > 85 ? '#E5484D' : P >= 45 && P <= 65 ? '#1FB36B' : '#FFC93C'; }
          // brilho
          const glow = Math.min(1, P / 100); const gr = g.createRadialGradient(300, 200, 20, 300, 200, 330); gr.addColorStop(0, `rgba(80,200,255,${.15 + glow * .5})`); gr.addColorStop(1, 'rgba(20,33,61,0)'); g.fillStyle = gr; g.fillRect(0, 0, 600, 400);
          if (Math.random() < P * dt * .25) { const u = U[Math.floor(Math.random() * U.length)]; splits.push({ x: u.x, y: u.y, t: 0 }); for (let j = 0; j < 3; j++) { const a = Math.random() * 7; neu.push({ x: u.x, y: u.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, life: .5 }); } }
          U.forEach(u => { g.save(); g.translate(u.x, u.y); drawNuc(g, 16, .9); g.restore(); });
          splits = splits.filter(s => (s.t += dt) < .4); splits.forEach(s => { g.fillStyle = `rgba(255,230,128,${.8 - s.t * 2})`; g.beginPath(); g.arc(s.x, s.y, 16 + s.t * 70, 0, 7); g.fill(); });
          neu.forEach(n => { n.x += n.vx * dt; n.y += n.vy * dt; n.life -= dt; }); neu = neu.filter(n => n.life > 0); neu.forEach(n => drawNeu(g, n.x, n.y));
          // barras
          const depth = rods * 330; g.fillStyle = '#9AA6B8'; for (let i = 0; i < 5; i++) { g.fillRect(122 + i * 90, 0, 14, depth); g.fillStyle = '#5A6684'; g.fillRect(122 + i * 90, depth - 8, 14, 8); g.fillStyle = '#9AA6B8'; }
          const inBand = P >= 45 && P <= 65; hold = inBand ? hold + dt : 0;
          const pt = q('#pt', A.st); if (pt) pt.textContent = inBand ? `Estável… ${Math.max(0, 4 - hold).toFixed(1)} s` : P > 65 ? 'Forte demais: desça as barras' : 'Fraco: suba as barras';
          if (hold >= 4 && !A.won && A.round < 2) { A.good('Reator estável! Energia sem perigo.'); }
        });
        function drawNuc(g, r, a) { g.globalAlpha = a; const n = Math.round(r / 2.3); for (let i = n - 1; i >= 0; i--) { const rr = r * .72 * Math.sqrt(i / n), th = i * 2.4; g.beginPath(); g.arc(rr * Math.cos(th), rr * Math.sin(th), r * .3, 0, 7); g.fillStyle = i % 2 ? '#C3CCDA' : '#7BE07B'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#2E9A3A'; g.stroke(); } g.globalAlpha = 1; }
        function drawNeu(g, x, y) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = '#E7EEF7'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }
      }
    },
    {
      id: 'meiavida', t: 'Meia-vida', ico: () => ico(Array.from({ length: 16 }, (_, i) => `<circle cx="${30 + (i % 4) * 20}" cy="${12 + Math.floor(i / 4) * 20}" r="7" fill="${[1, 4, 6, 9, 11, 14].includes(i) ? '#7BE07B' : '#C3CCDA'}"/>`).join('')),
      h: ['Em cada meia-vida, metade dos átomos radioativos se transforma.', 'Metade de 64 é 32. Metade de 32 é 16…'],
      run: A => {
        const Qs = [{ k: 1, o: [32, 16, 48], say: 'Temos 64 átomos radioativos. Quantos sobram depois de 1 meia-vida?' }, { k: 2, o: [16, 32, 8], say: 'E depois de 2 meias-vidas?' }, { k: 3, o: [8, 4, 16], say: 'E depois de 3 meias-vidas?' }];
        A.rounds(3); let r = 0, alive = [], halves = 0;
        A.st.innerHTML = `<div class="sci-split"><div class="sci-col"><svg viewBox="0 0 330 330" id="g" class="big" style="max-width:420px;margin:auto"></svg><div class="sci-row"><button class="ibtn primary" id="hv">⏳ Passar 1 meia-vida</button><button class="ibtn" id="rs">Recomeçar</button></div><div class="meter"><span>Radioativos <b id="cnt">64</b></span><span>Meias-vidas <b id="hl">0</b></span></div></div><div class="sci-col"><div class="sci-note">Teste no botão e depois responda:</div><div class="sci-opts" id="op" style="grid-template-columns:1fr"></div></div></div>`;
        const G = q('#g', A.st);
        const draw = flashIdx => { G.innerHTML = Array.from({ length: 64 }, (_, i) => { const x = 25 + (i % 8) * 40, y = 25 + Math.floor(i / 8) * 40, on = alive[i]; return `<g transform="translate(${x} ${y})">${on ? '<circle r="17" fill="#7BE07B" opacity=".35"><animate attributeName="r" values="14;19;14" dur="1.4s" repeatCount="indefinite"/></circle>' : ''}<circle r="13" fill="${on ? '#7BE07B' : '#C3CCDA'}" stroke="${on ? '#2E9A3A' : '#9AA6B8'}" stroke-width="2.5"/>${flashIdx && flashIdx.has(i) ? '<circle r="13" fill="#FFE680"><animate attributeName="r" values="13;26" dur=".5s" fill="freeze"/><animate attributeName="opacity" values="1;0" dur=".5s" fill="freeze"/></circle>' : ''}</g>`; }).join(''); q('#cnt', A.st).textContent = alive.filter(Boolean).length; q('#hl', A.st).textContent = halves; };
        const reset = () => { alive = Array(64).fill(true); halves = 0; draw(); };
        q('#hv', A.st).onclick = () => { const on = alive.map((v, i) => v ? i : -1).filter(i => i >= 0); if (on.length < 2) return; const kill = new Set(shuffle(on).slice(0, on.length / 2)); kill.forEach(i => alive[i] = false); halves++; sfx('pop'); draw(kill); };
        q('#rs', A.st).onclick = () => { reset(); sfx('click'); };
        const setR = () => { const Q = Qs[r]; reset(); A.say(Q.say); const op = q('#op', A.st); op.innerHTML = ''; op.classList.remove('done'); shuffle(Q.o).forEach(v => { const b = el(`<button class="sci-opt">${v}</button>`); b.onclick = () => { if (v === Q.o[0]) { b.classList.add('ok'); op.classList.add('done'); A.step(`Isso! ${64} → ${[32, 16, 8].slice(0, Q.k).join(' → ')}.`, () => { r++; setR(); }, 1600); } else { b.classList.add('no'); A.bad('Use o botão para testar e conte.'); } }; op.appendChild(b); }); };
        setR();
      }
    },
    {
      id: 'fusao', t: 'Fissão ou fusão?', ico: () => `<svg viewBox="0 0 120 84">${D.planet('sol', 60, 42, 28)}</svg>`,
      h: ['Fissão: um núcleo grande se quebra.', 'Fusão: núcleos pequenos se juntam. É o que acontece no Sol.'],
      // a ordem das perguntas é sorteada (as duas animações primeiro), para a resposta não cair sempre no mesmo botão
      run: A => E.pick(A, { keep: true, rounds: [shuffle([
        { say: 'O que está acontecendo aqui?', v: fissionSVG, o: ['Fissão<small>quebrar</small>', 'Fusão<small>juntar</small>'], a: 0, why: 'Fissão: o núcleo grande se divide.' },
        { say: 'O que está acontecendo aqui?', v: fusionSVG, o: ['Fissão<small>quebrar</small>', 'Fusão<small>juntar</small>'], a: 1, why: 'Fusão: dois núcleos pequenos viram um.' }]), shuffle([
        { say: 'Como o Sol produz luz e calor?', v: `<svg viewBox="-80 -80 160 160" style="max-width:240px">${D.planet('sol', 0, 0, 52)}</svg>`, o: ['Fissão<small>quebrar</small>', 'Fusão<small>juntar</small>'], a: 1, why: 'No Sol, hidrogênios se fundem e viram hélio.' },
        { say: 'E uma usina nuclear como Angra?', v: `<div style="max-width:340px;width:100%">${plant}</div>`, o: ['Fissão<small>quebrar</small>', 'Fusão<small>juntar</small>'], a: 0, why: 'A usina quebra urânio: fissão. O calor ferve água e gira turbinas.' }])].flat() }, () => A.win())
    }
  ]
});
})();
