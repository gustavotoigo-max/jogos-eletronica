/* Oficina Faísca — Máquinas: Usinas (hidrelétrica, eólica, nuclear) para montar e controlar.
   Cada usina tem duas partes: montar (arrastar as peças para o lugar certo) e operar (controles + mostradores). */
(function () {
"use strict";
const { q, qa, clamp } = SCI;
const { ico, INK, gauge, gearSVG } = MAQ;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Baloo 2" font-weight="800" font-size="${o.s || 18}" fill="${o.c || INK}">${t}</text>`;
const f1 = n => (+n).toFixed(1);
// parte da cena: apagada antes de montar
const part = (on, svg) => `<g opacity="${on ? 1 : .18}">${svg}</g>`;
const houses = (x, y, lit, n = 5) => { let s = ''; for (let i = 0; i < n; i++) { const hx = x + i * 26, hy = y - (i % 2) * 8, on = i < lit; s += `<path d="M${hx} ${hy}l11 -12l11 12v20h-22z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="${hx + 7}" y="${hy + 5}" width="8" height="8" fill="${on ? '#FFC93C' : '#5A6684'}"/>${on ? `<circle cx="${hx + 11}" cy="${hy + 9}" r="10" fill="#FFE27A" opacity=".35"/>` : ''}`; } return s; };
const tower = (x, y, h) => `<path d="M${x - 16} ${y}L${x - 4} ${y - h}H${x + 4}L${x + 16} ${y}M${x - 12} ${y - h * .3}H${x + 12}M${x - 9} ${y - h * .6}H${x + 9}M${x - 14} ${y - h * .15}L${x + 10} ${y - h * .45}M${x + 14} ${y - h * .15}L${x - 10} ${y - h * .45}M${x - 22} ${y - h + 10}H${x + 22}" stroke="#5A6684" stroke-width="3.5" fill="none" stroke-linejoin="round"/>`;
const chip = (e, t) => `<span class="em" style="font-size:22px">${e}</span>${t}`;

// mostradores em HTML: [{id, label}] -> atualiza com set(id, html)
function gaugesBar(A, list) {
  const box = A.add(`<div class="maq-gauges">${list.map(g => `<div class="maq-g" id="g_${g.id}">${g.svg ? '<svg viewBox="-50 -48 100 58"></svg>' : ''}<div>${g.label}<b></b></div></div>`).join('')}</div>`);
  return {
    set(id, val, frac, zones) {
      const g = q('#g_' + id, box); if (!g) return;
      q('b', g).innerHTML = val;
      if (frac != null) q('svg', g).innerHTML = gauge(0, 0, 44, frac, zones || []);
    }
  };
}
// montar: usa o motor de etiquetas de ciencias/core.js
function montar(A, o) {
  SCI.E.label(A, { pic: o.pic, W: 800, H: 420, total: o.spots.length + o.rounds, spots: o.spots.map(s => ({ k: s.k, x: s.x, y: s.y, t: chip(s.e, s.t), why: s.why, no: s.no })), then: () => { A.say(o.ready); A.later(o.then, 1600); } });
}
// controle: barra de botões/controles + cena animada
function operar(A, html) {
  A.st.innerHTML = '';
  A.add(`<div class="maq-wrap"><svg class="maq-scene" viewBox="0 0 800 420" id="us"></svg></div>`);
  A.add(`<div class="maq-ctl" style="margin-top:10px;justify-content:center">${html}</div>`);
  return q('#us', A.st);
}

SCI.area({
  id: 'usinas', hub: 'maq', name: 'Usinas de energia', bg: '#DDF5EF',
  icon: () => `<svg viewBox="0 0 120 84"><path d="M60 80V30" stroke="#8C98AD" stroke-width="5"/><g transform="translate(60 30)">${[0, 1, 2].map(i => `<path d="M0 0C6 -5 26 -6 34 -2C26 3 8 4 0 0z" transform="rotate(${i * 120 - 90})" fill="#fff" stroke="${INK}" stroke-width="2"/>`).join('')}</g><circle cx="60" cy="30" r="4" fill="${INK}"/></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><path d="M0 120q60 -30 120 0t180 0V150H0z" fill="#9FDDB9"/><path d="M200 130V50" stroke="#8C98AD" stroke-width="6"/><g transform="translate(200 50)">${[0, 1, 2].map(i => `<path d="M0 0C10 -8 44 -10 56 -4C44 4 14 6 0 0z" transform="rotate(${i * 120 - 90})" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`).join('')}<circle r="6" fill="${INK}"/></g><path d="M30 128l14 -40h30l14 40" fill="#C3CCDA" stroke="${INK}" stroke-width="3"/><path d="M50 88q4 -14 -4 -24q14 4 10 -18" stroke="#C3CCDA" stroke-width="6" fill="none" stroke-linecap="round"/>${houses(240, 132, 3, 2)}</svg>`,
  ex: [
    {
      id: 'hidro', t: 'Usina hidrelétrica', ico: () => ico(`<path d="M0 40H40V80H0z" fill="#3E8EF7"/><path d="M38 20H50L60 80H30z" fill="#C3CCDA" stroke="${INK}" stroke-width="2.5"/><circle cx="84" cy="66" r="10" fill="#FFC93C" stroke="${INK}" stroke-width="2.5"/><path d="M60 72H74" stroke="#3E8EF7" stroke-width="5"/>`),
      say: 'Monte a usina hidrelétrica: arraste cada peça para o seu lugar.',
      h: ['A água desce da represa pelo cano e gira a turbina.', 'A turbina gira o gerador, que faz eletricidade.', 'Abra mais a comporta quando a cidade precisar de mais energia.'],
      run: A => hidro(A)
    },
    {
      id: 'eolica', t: 'Usina eólica', ico: () => ico(`<path d="M60 80V30" stroke="#8C98AD" stroke-width="5"/><g transform="translate(60 30)">${[0, 1, 2].map(i => `<path d="M0 0C6 -5 26 -6 34 -2C26 3 8 4 0 0z" transform="rotate(${i * 120 - 90})" fill="#fff" stroke="${INK}" stroke-width="2"/>`).join('')}</g><path d="M6 20h20M10 32h24M4 44h18" stroke="#3E8EF7" stroke-width="3" stroke-linecap="round"/>`),
      say: 'Monte a turbina eólica: arraste cada peça para o seu lugar.',
      h: ['O vento gira as pás devagar. A caixa de engrenagens multiplica a velocidade para o gerador.', 'Vento forte demais? Gire as pás (ângulo) para pegar menos vento.', 'Na tempestade, pás em 90°: “em bandeira”, sem pegar vento.'],
      run: A => eolica(A)
    },
    {
      id: 'nuclear', t: 'Usina nuclear', ico: () => ico(`<path d="M10 80V44a26 26 0 0 1 52 0V80z" fill="#DDE4EE" stroke="${INK}" stroke-width="2.5"/><rect x="28" y="50" width="16" height="26" fill="#7BE07B" stroke="${INK}" stroke-width="2"/><path d="M76 80l6 -36h20l6 36z" fill="#C3CCDA" stroke="${INK}" stroke-width="2.5"/><path d="M92 40q-6 -10 2 -20" stroke="#C3CCDA" stroke-width="5" fill="none"/>`),
      say: 'Monte a usina nuclear: arraste cada peça para o seu lugar.',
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
function hidroScene(s) {
  const b = s.built, lv = 330 - s.level * 190, flow = s.gate > .02 && b.cano;
  let o = `<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE9FF"/><stop offset="1" stop-color="#F4F9FF"/></linearGradient></defs><rect width="800" height="420" fill="url(#hsky)"/>`;
  o += `<path d="M0 140L90 70L170 130L240 90L320 150V360H0z" fill="#B8E0C8"/><rect y="360" width="800" height="60" fill="#C99A62"/><path d="M480 395H800V420H470z" fill="#6FB2FF"/>`;
  o += `<path d="M0 ${lv}H250L310 360H0z" fill="#3E8EF7" opacity=".9"/><path d="M0 ${lv}H250" stroke="#9FD3FF" stroke-width="3"/>`;
  // represa
  o += part(b.represa, `<path d="M235 110H275L325 362H205z" fill="#C3CCDA" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M228 180H290M218 260H305" stroke="#AEB9CB" stroke-width="3"/>`);
  // cano (conduto forçado) com comporta
  o += part(b.cano, `<path d="M215 335L300 350L420 372" stroke="#5A6684" stroke-width="22" fill="none" stroke-linejoin="round"/><path d="M215 335L300 350L420 372" stroke="${flow ? '#6FB2FF' : '#8C98AD'}" stroke-width="12" fill="none" stroke-linejoin="round" ${flow ? `stroke-dasharray="14 10" stroke-dashoffset="${f1(-s.t * 120 * s.gate)}"` : ''}/><rect x="206" y="${310 - s.gate * 26}" width="14" height="28" fill="#E07A3F" stroke="${INK}" stroke-width="2"/>`);
  // casa de força, turbina e gerador
  o += `<rect x="380" y="282" width="130" height="100" fill="#EEF2F8" stroke="${INK}" stroke-width="3"/><path d="M372 284H518L500 266H390z" fill="#8C98AD" stroke="${INK}" stroke-width="3"/>`;
  o += part(b.turbina, `<g transform="translate(440 362)"><circle r="20" fill="#FFC93C" stroke="${INK}" stroke-width="3"/><g transform="rotate(${f1(s.ang * 57.3)})">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 0L16 -6" transform="rotate(${i * 60})" stroke="${INK}" stroke-width="3"/>`).join('')}</g></g>${flow && b.turbina ? `<path d="M462 372Q480 385 500 398" stroke="#6FB2FF" stroke-width="8" fill="none" stroke-dasharray="10 8" stroke-dashoffset="${f1(-s.t * 80)}"/>` : ''}`);
  o += part(b.gerador, `<path d="M440 340V318" stroke="${INK}" stroke-width="6"/><rect x="410" y="290" width="60" height="30" rx="6" fill="#1FB39A" stroke="${INK}" stroke-width="3"/>${T(440, 311, 'G', { c: '#fff', s: 18 })}`);
  // torre e cidade
  o += part(b.torre, `${tower(600, 362, 150)}<path d="M470 300Q535 220 578 220M622 220Q660 240 690 300" stroke="${INK}" stroke-width="2" fill="none"/>`);
  o += houses(670, 340, b.torre ? s.lit : 0, 5);
  return o;
}
function hidro(A) {
  const st = { built: {}, level: 1, gate: 0, f: 0, t: 0, ang: 0, lit: 0 };
  const spots = [
    { k: 'represa', e: '🧱', t: 'Barragem', x: 265, y: 205, why: 'A barragem segura a água: a represa fica alta e funda.' },
    { k: 'cano', e: '🚰', t: 'Cano', x: 340, y: 356, why: 'O cano leva a água lá de baixo da represa, com muita pressão.' },
    { k: 'turbina', e: '🌀', t: 'Turbina', x: 440, y: 362, why: 'A água bate na turbina e faz ela girar.' },
    { k: 'gerador', e: '⚡', t: 'Gerador', x: 440, y: 305, why: 'A turbina gira o gerador, que faz eletricidade.' },
    { k: 'torre', e: '🗼', t: 'Torre', x: 600, y: 260, why: 'Os fios levam a energia até a cidade.' }
  ];
  const R = [
    { d: 1, lv: 1, say: 'Pronta! Abra a comporta até o gerador ficar no verde (60 Hz).' },
    { d: 1.6, lv: 1, say: 'Anoiteceu: todo mundo acendeu a luz! Precisa de mais água na turbina.' },
    { d: 1, lv: .75, say: 'Época de seca: a represa baixou e a pressão caiu. Ajuste de novo!' }
  ];
  const built = () => spots.forEach(s => st.built[s.k] = true);
  const placed = () => { st.built = {}; qa('.drop.full', A.st).forEach(d => st.built[d.dataset.k] = true); };
  let live = null;
  montar(A, {
    pic: `<svg viewBox="0 0 800 420" class="maq-scene" id="hp">${hidroScene(st)}</svg>`, spots, rounds: R.length,
    ready: 'Usina montada! Agora vamos fazer ela funcionar.',
    then: () => {
      built();
      const sv = operar(A, `<label class="maq-spd" style="font-size:16px;font-weight:800;color:var(--ink2);max-width:420px"><span>🚪 Comporta</span><input type="range" id="gate" min="0" max="100" value="0"></label>`);
      const gb = gaugesBar(A, [{ id: 'p', label: 'Pressão na turbina', svg: 1 }, { id: 'f', label: 'Gerador', svg: 1 }, { id: 'c', label: 'Casas acesas' }]);
      const gi = q('#gate', A.st); gi.oninput = () => st.gate = gi.value / 100;
      let r = 0, busy = false;
      const setR = () => { A.say(R[r].say); busy = false; chk = SCI.holdCheck(A, () => st.f >= 58 && st.f <= 62 && Math.abs(st.level - R[r].lv) < .02, () => { busy = true; A.step(['Luz na cidade! A água desce, gira a turbina e o gerador.', 'Mais água, mais energia para a noite!', 'Com menos água na represa, precisa abrir mais a comporta.'][r], () => { r++; setR(); }, 2200); }, 2); };
      let chk;
      live = dt => {
        st.t += dt; const Rr = R[r] || R[R.length - 1];
        st.level += (Rr.lv - st.level) * Math.min(1, dt * .8);
        const q2 = st.gate * Math.sqrt(st.level), pw = q2 * st.level * 2;
        st.f += (60 * pw / Rr.d - st.f) * Math.min(1, dt * 1.2);
        st.ang += st.f * dt * .25;
        const ok = st.f >= 58 && st.f <= 62;
        st.lit = st.f < 30 ? 0 : ok ? 5 : st.f < 58 ? Math.max(1, Math.round((st.f - 30) / 28 * 4)) : 5;
        sv.innerHTML = hidroScene(st);
        gb.set('p', Math.round(st.level * 100) + '%', st.level * .9);
        gb.set('f', `${Math.round(st.f)} Hz`, (st.f - 40) / 40, [[.45, .55, '#1FB36B'], [.65, 1, '#E5484D']]);
        gb.set('c', `${st.lit} de 5 ${st.f > 66 ? '⚠️ rápido demais' : ''}`);
        if (!busy && chk && r < R.length) chk(dt);
      };
      setR();
    }
  });
  A.loop(dt => { if (live) return live(dt); placed(); const sv = q('#hp', A.st); if (sv) sv.innerHTML = hidroScene(st); });
}

/* ------------------------------------------------------------------ */
/* eólica                                                              */
/* ------------------------------------------------------------------ */
function eolScene(s) {
  const b = s.built, hx = 250, hy = 130;
  let o = `<defs><linearGradient id="esky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.wind > 20 ? '#8C98AD' : '#9FD3FF'}"/><stop offset="1" stop-color="#F4F9FF"/></linearGradient></defs><rect width="800" height="420" fill="url(#esky)"/>`;
  if (s.wind > 20) o += `<g fill="#5A6684" opacity=".7"><ellipse cx="120" cy="50" rx="80" ry="24"/><ellipse cx="560" cy="40" rx="110" ry="28"/></g>`;
  // vento
  for (let i = 0; i < 6; i++) { const x = ((s.t * s.wind * 14 + i * 150) % 900) - 100, y = 60 + i * 50; o += `<path d="M${f1(x)} ${y}q20 -8 40 0t40 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>`; }
  o += `<path d="M0 380Q200 340 400 370T800 360V420H0z" fill="#9FDDB9"/>`;
  // torre
  o += part(b.torre, `<path d="M${hx + 50} 380L${hx + 40} ${hy + 30}H${hx + 60}L${hx + 50} 380z" fill="#EEF2F8" stroke="${INK}" stroke-width="3"/><path d="M${hx + 38} 380L${hx + 42} ${hy + 30}H${hx + 58}L${hx + 62} 380z" fill="#EEF2F8" stroke="${INK}" stroke-width="3"/>`);
  // nacele em corte: caixa de engrenagens e gerador
  o += `<rect x="${hx + 6}" y="${hy - 26}" width="170" height="56" rx="14" fill="#F4F9FF" stroke="${INK}" stroke-width="3"/>`;
  const sc = .3;
  o += part(b.caixa, `<g transform="translate(${hx + 56} ${hy + 2})"><g transform="rotate(${f1(s.rot * 57.3)})">${gearSVG(3, sc)}</g></g><g transform="translate(${hx + 56 + 48} ${hy + 2 - 0})"><g transform="rotate(${f1(-s.rot * 3 * 57.3 + 6)})">${gearSVG(1, sc)}</g></g>${T(hx + 80, hy + 48, s.ratio ? '×' + s.ratio : '', { s: 14, c: '#5A6684' })}`);
  o += part(b.gerador, `<path d="M${hx + 104} ${hy + 2}H${hx + 130}" stroke="${INK}" stroke-width="5"/><rect x="${hx + 128}" y="${hy - 14}" width="40" height="32" rx="6" fill="#1FB39A" stroke="${INK}" stroke-width="3"/>${T(hx + 148, hy + 8, 'G', { c: '#fff', s: 16 })}`);
  // rotor e pás (de frente). O ângulo das pás deixa elas mais finas.
  const wdt = 16 * Math.max(.12, Math.cos(s.pitch * Math.PI / 180));
  o += part(b.pas, `<g transform="translate(${hx} ${hy})"><g transform="rotate(${f1(s.rot * 57.3)})">${[0, 1, 2].map(i => `<path d="M0 0C${f1(wdt)} -10 112 -${f1(wdt * .6)} 118 0C112 ${f1(wdt * .4)} ${f1(wdt)} 8 0 0z" transform="rotate(${i * 120})" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g><circle r="12" fill="#C3CCDA" stroke="${INK}" stroke-width="3"/></g>`);
  // cabo até as casas
  o += part(b.cabo, `<path d="M${hx + 50} ${hy + 30}V372H560" stroke="#E07A3F" stroke-width="4" fill="none"/>`);
  o += houses(570, 368, b.cabo ? s.lit : 0, 7);
  return o;
}
function eolica(A) {
  const st = { built: {}, wind: 8, pitch: 0, ratio: 0, rot: 0, rpm: 0, gen: 0, t: 0, lit: 0 };
  const spots = [
    { k: 'torre', e: '🗼', t: 'Torre', x: 300, y: 300, why: 'A torre alta pega o vento mais forte lá em cima.' },
    { k: 'pas', e: '🌀', t: 'Pás', x: 250, y: 60, why: 'O vento empurra as pás e o rotor gira.' },
    { k: 'caixa', e: '⚙️', t: 'Caixa de engrenagens', x: 330, y: 132, why: 'As engrenagens fazem o giro lento das pás virar um giro rápido.' },
    { k: 'gerador', e: '⚡', t: 'Gerador', x: 398, y: 132, why: 'O gerador gira rápido e faz eletricidade.' },
    { k: 'cabo', e: '🔌', t: 'Cabo', x: 470, y: 372, why: 'O cabo leva a energia até as casas.' }
  ];
  const R = [
    { w: 8, say: 'Escolha a caixa de engrenagens para o gerador girar perto de 1500 voltas por minuto.' },
    { w: 11, say: 'O vento ficou forte! O gerador acelerou. Gire as pás para pegar menos vento.' },
    { w: 26, say: 'Tempestade! Proteja a turbina: deixe as pás “em bandeira” (90°) para ela parar.' }
  ];
  let live = null;
  montar(A, {
    pic: `<svg viewBox="0 0 800 420" class="maq-scene" id="ep">${eolScene(st)}</svg>`, spots, rounds: R.length,
    ready: 'Turbina montada! Agora vamos fazer ela funcionar.',
    then: () => {
      spots.forEach(s => st.built[s.k] = true);
      const sv = operar(A, `<span style="font-weight:800;color:var(--ink2)">⚙️ Caixa:</span><div class="maq-btns" id="rat">${[10, 50, 100].map(k => `<button class="ibtn" data-k="${k}">×${k}</button>`).join('')}</div><label class="maq-spd" style="font-size:16px;font-weight:800;color:var(--ink2);max-width:360px"><span>📐 Ângulo das pás</span><input type="range" id="pit" min="0" max="90" value="0"><output id="po">0°</output></label>`);
      const gb = gaugesBar(A, [{ id: 'w', label: 'Vento' }, { id: 'r', label: 'Pás' }, { id: 'g', label: 'Gerador', svg: 1 }, { id: 'c', label: 'Casas acesas' }]);
      qa('#rat button', A.st).forEach(b => b.onclick = () => { st.ratio = +b.dataset.k; sfx('click'); qa('#rat button', A.st).forEach(x => x.classList.toggle('on', x === b)); });
      const pi = q('#pit', A.st); pi.oninput = () => { st.pitch = +pi.value; q('#po', A.st).textContent = pi.value + '°'; };
      let r = 0, busy = false, chk, warn = false;
      const setR = () => {
        A.say(R[r].say); busy = false; warn = false;
        const test = r < 2 ? () => st.gen >= 1400 && st.gen <= 1600 : () => st.pitch >= 85 && st.rpm < 2;
        chk = SCI.holdCheck(A, test, () => { busy = true; A.step(['Energia! A caixa ×100 faz o gerador girar 100 vezes mais rápido que as pás.', 'Boa! Com as pás viradas, pegam menos vento.', 'Turbina protegida! Depois da tempestade ela volta a girar.'][r], () => { r++; setR(); }, 2400); }, r < 2 ? 2 : 1.2);
      };
      live = dt => {
        st.t += dt; const Rr = R[Math.min(r, R.length - 1)];
        st.wind += (Rr.w - st.wind) * Math.min(1, dt * 1.5);
        const target = st.wind * 1.875 * Math.cos(st.pitch * Math.PI / 180);
        st.rpm += (target - st.rpm) * Math.min(1, dt * 1.2);
        st.rot += st.rpm / 60 * Math.PI * 2 * dt;
        st.gen = st.rpm * st.ratio;
        const ok = st.gen >= 1400 && st.gen <= 1600;
        st.lit = st.gen < 600 ? 0 : ok || st.gen > 1600 ? 7 : Math.round((st.gen - 600) / 800 * 6);
        if (r === 2 && st.rpm > 30 && !warn && !busy) { warn = true; A.bad('Perigo! As pás giram rápido demais. Ângulo em 90°!'); }
        sv.innerHTML = eolScene(st);
        gb.set('w', `${Math.round(st.wind)} m/s ${st.wind > 20 ? '⛈️' : st.wind > 10 ? '💨' : '🍃'}`);
        gb.set('r', `${Math.round(st.rpm)} voltas/min`);
        gb.set('g', `${Math.round(st.gen)} voltas/min`, st.gen / 2400, [[1400 / 2400, 1600 / 2400, '#1FB36B'], [1900 / 2400, 1, '#E5484D']]);
        gb.set('c', `${st.lit} de 7`);
        if (!busy && chk && r < R.length) chk(dt);
      };
      setR();
    }
  });
  A.loop(dt => { if (live) return live(dt); st.t += dt; st.built = {}; qa('.drop.full', A.st).forEach(d => st.built[d.dataset.k] = true); const sv = q('#ep', A.st); if (sv) sv.innerHTML = eolScene(st); });
}

/* ------------------------------------------------------------------ */
/* nuclear                                                             */
/* ------------------------------------------------------------------ */
function nucScene(s) {
  const b = s.built, heat = clamp(s.heat, 0, 1.2), steam = s.P > 8;
  let o = `<rect width="800" height="420" fill="#F4F9FF"/><rect y="370" width="800" height="50" fill="#C9D3E3"/><path d="M560 392H800V420H540z" fill="#6FB2FF"/>`;
  // prédio de contenção
  o += `<path d="M30 370V210a125 125 0 0 1 250 0V370z" fill="#EEF2F8" stroke="${INK}" stroke-width="4"/>`;
  // circuito quente
  o += part(b.reator && b.vapor, `<path d="M150 250H200M150 330H200" stroke="${heat > .1 ? '#EC4D6A' : '#AEB9CB'}" stroke-width="9"/>`);
  // reator: vaso, combustível e barras de controle
  const rodY = 222 + s.rods * 108;
  o += part(b.reator, `<rect x="80" y="200" width="70" height="150" rx="30" fill="#5A6684" stroke="${INK}" stroke-width="3"/><rect x="88" y="232" width="54" height="104" rx="8" fill="#3E8EF7"/>${[0, 1, 2, 3].map(i => `<rect x="${93 + i * 13}" y="250" width="8" height="80" rx="3" fill="rgb(${Math.round(120 + heat * 110)},${Math.round(220 - heat * 40)},${Math.round(120 - heat * 80)})"/>`).join('')}<circle cx="115" cy="290" r="${f1(20 + heat * 24)}" fill="#7BE07B" opacity="${f1(heat * .35)}"/>${[0, 1, 2].map(i => `<rect x="${99 + i * 13}" y="${f1(rodY - 130)}" width="6" height="130" fill="#3A4256"/>`).join('')}<rect x="92" y="${f1(rodY - 140)}" width="46" height="10" rx="3" fill="#3A4256"/>`);
  // gerador de vapor
  o += part(b.vapor, `<rect x="196" y="200" width="54" height="150" rx="26" fill="#C3CCDA" stroke="${INK}" stroke-width="3"/>${steam ? `<text x="223" y="235" text-anchor="middle" font-size="22">💨</text>` : ''}`);
  // vapor até a turbina
  o += part(b.vapor && b.turbina, `<path d="M223 200V160H330V240" stroke="#AEB9CB" stroke-width="12" fill="none"/><path d="M223 200V160H330V240" stroke="#fff" stroke-width="6" fill="none" ${steam ? `stroke-dasharray="10 10" stroke-dashoffset="${f1(-s.t * s.P * 1.5)}"` : ''}/>`);
  // turbina e gerador
  o += part(b.turbina, `<path d="M320 240L440 224V286L320 270z" fill="#FFC93C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${[0, 1, 2, 3].map(i => `<path d="M${f1(340 + i * 26)} ${f1(240 - i * 3 + ((s.ang * 30 + i * 7) % 12))}v${f1(26 + i * 6)}" stroke="#C98F00" stroke-width="4"/>`).join('')}`);
  o += part(b.gerador, `<path d="M440 255H470" stroke="${INK}" stroke-width="7"/><rect x="468" y="230" width="66" height="50" rx="8" fill="#1FB39A" stroke="${INK}" stroke-width="3"/>${T(501, 262, 'G', { c: '#fff', s: 20 })}<path d="M534 245Q640 170 700 250" stroke="${INK}" stroke-width="2" fill="none"/>`);
  // condensador e torre de resfriamento
  o += part(b.condensador, `<rect x="330" y="300" width="110" height="46" rx="10" fill="#9FD3FF" stroke="${INK}" stroke-width="3"/><path d="M380 286V300" stroke="#AEB9CB" stroke-width="10"/><path d="M330 330H250" stroke="#3E8EF7" stroke-width="8"/>${T(385, 328, '❄️', { s: 20 })}`);
  o += part(b.torre, `<path d="M440 326H580" stroke="#3E8EF7" stroke-width="7"/><path d="M570 370Q590 300 575 230H665Q650 300 670 370z" fill="#DDE4EE" stroke="${INK}" stroke-width="3"/>${s.P > 5 ? [0, 1, 2].map(i => `<circle cx="${f1(620 + Math.sin(s.t + i) * 10)}" cy="${f1(215 - i * 22 - (s.t * 14 % 22))}" r="${16 + i * 6}" fill="#fff" opacity=".85"/>`).join('') : ''}`);
  o += houses(690, 300, b.gerador ? s.lit : 0, 4);
  return o;
}
function nuclear(A) {
  const st = { built: {}, rods: 1, heat: 0, P: 0, t: 0, ang: 0, lit: 0 };
  const spots = [
    { k: 'reator', e: '☢️', t: 'Reator', x: 115, y: 280, why: 'No reator, o urânio esquenta a água.' },
    { k: 'vapor', e: '♨️', t: 'Gerador de vapor', x: 223, y: 290, why: 'A água quente faz outra água virar vapor com pressão.' },
    { k: 'turbina', e: '🌀', t: 'Turbina', x: 380, y: 255, why: 'O vapor empurra a turbina e ela gira.' },
    { k: 'gerador', e: '⚡', t: 'Gerador', x: 501, y: 255, why: 'A turbina gira o gerador: eletricidade!' },
    { k: 'condensador', e: '❄️', t: 'Condensador', x: 385, y: 323, why: 'O condensador esfria o vapor, que vira água de novo.' },
    { k: 'torre', e: '🏭', t: 'Torre de resfriamento', x: 620, y: 300, why: 'A torre joga o calor que sobrou no ar (é só vapor de água).' }
  ];
  const R = [
    { d: 1, say: 'Levante as barras de controle devagar até a pressão ficar no verde.' },
    { d: 1.5, say: 'Anoiteceu: a cidade quer mais energia e a pressão caiu. Ajuste as barras!' },
    { d: 1, say: 'Hora da manutenção. Desligue o reator com segurança: barras todas para baixo.' }
  ];
  let live = null;
  montar(A, {
    pic: `<svg viewBox="0 0 800 420" class="maq-scene" id="np">${nucScene(st)}</svg>`, spots, rounds: R.length,
    ready: 'Usina montada! Agora vamos operar o reator.',
    then: () => {
      spots.forEach(s => st.built[s.k] = true);
      const sv = operar(A, `<label class="maq-spd" style="font-size:16px;font-weight:800;color:var(--ink2);max-width:460px"><span>⬇️ Barras de controle</span><input type="range" id="rods" min="0" max="100" value="100"><span>⬆️</span></label>`);
      const gb = gaugesBar(A, [{ id: 'h', label: 'Calor do reator', svg: 1 }, { id: 'p', label: 'Pressão do vapor', svg: 1 }, { id: 'c', label: 'Casas acesas' }]);
      const ri = q('#rods', A.st);
      // o controle mostra as barras: à esquerda = barras para dentro (mais frio)
      ri.oninput = () => { if (!scram) st.rods = 1 - ri.value / 100; };
      ri.value = 0; st.rods = 1;
      let r = 0, busy = false, chk, scram = 0;
      const setR = () => {
        A.say(R[r].say); busy = false;
        const test = r < 2 ? () => st.P >= 60 && st.P <= 80 : () => st.rods >= .95 && st.P < 10;
        chk = SCI.holdCheck(A, test, () => { busy = true; A.step(['A cidade acendeu! O calor vira vapor, o vapor gira a turbina.', 'Isso! Menos barras dentro do reator = mais calor e mais energia.', 'Reator desligado com segurança. Ótimo trabalho, operador!'][r], () => { r++; setR(); }, 2400); }, r < 2 ? 2.5 : 1);
      };
      live = dt => {
        st.t += dt; const Rr = R[Math.min(r, R.length - 1)];
        if (scram) { scram -= dt; st.rods = Math.min(1, st.rods + dt * 2); ri.value = Math.round((1 - st.rods) * 100); if (scram <= 0) { scram = 0; ri.disabled = false; } }
        st.heat += ((1 - st.rods) * 1.2 - st.heat) * Math.min(1, dt * .9);
        st.P += (100 * st.heat / Rr.d - st.P) * Math.min(1, dt * .8);
        st.ang += st.P * dt * .05;
        if (st.P > 92 && !scram) { scram = 2.5; ri.disabled = true; A.bad('Pressão alta! O sistema de segurança baixou todas as barras. Tente de novo, mais devagar.'); }
        st.lit = st.P < 25 ? 0 : Math.min(4, Math.round((st.P - 25) / 40 * 4));
        sv.innerHTML = nucScene(st);
        gb.set('h', Math.round(st.heat * 100 / 1.2) + '%', st.heat / 1.2, [[.85, 1, '#E5484D']]);
        gb.set('p', `${Math.round(st.P)} ${scram ? '🚨' : ''}`, st.P / 120, [[.5, 80 / 120, '#1FB36B'], [92 / 120, 1, '#E5484D']]);
        gb.set('c', `${st.lit} de 4`);
        if (!busy && chk && r < R.length) chk(dt);
      };
      setR();
    }
  });
  A.loop(dt => { if (live) return live(dt); st.t += dt; st.built = {}; qa('.drop.full', A.st).forEach(d => st.built[d.dataset.k] = true); const sv = q('#np', A.st); if (sv) sv.innerHTML = nucScene(st); });
}
})();
