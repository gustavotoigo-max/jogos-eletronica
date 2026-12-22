/* Oficina Faísca — Ciências: Terra e Universo (geografia e astronomia) */
(function () {
"use strict";
const { q, qa, el, shuffle, clamp, D, E } = SCI;
const ico = inner => `<svg viewBox="0 0 120 84">${inner}</svg>`;
const emo = (e, s = 54) => ico(`<text x="60" y="${42 + s * .36}" text-anchor="middle" font-size="${s}">${e}</text>`);
const svgPt = (sv, e) => { const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sv.getScreenCTM().inverse()); };
const PSVG = (k, r = 26) => `<svg viewBox="-40 -40 80 80" style="width:56px;height:56px">${D.planet(k, 0, 0, k === 'saturno' ? r * .7 : r)}</svg>`;
const pchip = k => `${PSVG(k)}<span>${D.PL[k].n}</span>`;
const SPACE = (W, H, seed = 2) => `<rect width="${W}" height="${H}" rx="18" fill="#14213D"/>${D.stars(W, H, 60, seed)}`;
const angDiff = (a, b) => { let d = ((a - b) % 360 + 540) % 360 - 180; return Math.abs(d); };

// fase da Lua vista do hemisfério sul. e = elongação (0 nova, 180 cheia)
function phaseDisk(e, r = 60) {
  e = ((e % 360) + 360) % 360;
  const waxing = e < 180, k = (1 - Math.cos(e * Math.PI / 180)) / 2, rx = Math.abs(Math.cos(e * Math.PI / 180)) * r;
  const lit = k < .02 ? '' : k > .98 ? `<circle r="${r}" fill="#F4F1E1"/>` : `<path d="M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${rx} ${r} 0 0 ${k < .5 ? 1 : 0} 0 ${-r}z" fill="#F4F1E1" transform="${waxing ? '' : 'scale(-1 1)'}"/>`;
  return `<g><circle r="${r}" fill="#3A4566"/>${lit}<circle r="${r}" fill="none" stroke="#5A6684" stroke-width="2"/></g>`;
}
const galaxy = (s = 1) => `<g transform="scale(${s})"><circle r="40" fill="#8E6CEF" opacity=".25"/>${[0, 1, 2, 3].map(i => `<path d="M0 0C14 -6 30 4 34 22" fill="none" stroke="#D9CCFF" stroke-width="5" stroke-linecap="round" opacity=".8" transform="rotate(${i * 90})"/>`).join('')}<circle r="9" fill="#FFF3A6"/></g>`;

/* Terra vista de cima do Polo Sul, como um globo olhado por baixo: o Brasil fica reconhecível e a Terra gira no sentido horário.
   Projeção estereográfica polar (não deforma o formato dos países); a borda do disco é o paralelo 12°N.
   Contornos simplificados em [longitude, latitude]. */
const GLOBO = {
  am: [[-77.5, 8.5], [-75.5, 10.5], [-72, 12.2], [-71.5, 10.8], [-68, 11.5], [-64, 10.5], [-61.5, 10.5], [-60, 8.5], [-57, 6], [-54, 5.8], [-51.5, 4.3], [-50, 1], [-48.5, -0.7], [-44.5, -2.5], [-41.5, -2.9], [-38.5, -3.7], [-35.3, -5.2], [-34.8, -7.2], [-35, -9], [-37, -11], [-38.5, -13], [-39, -16], [-39.7, -18.5], [-40.3, -20.3], [-41, -22], [-42, -23], [-43.5, -23], [-46.3, -24], [-48.5, -25.8], [-48.6, -28], [-50, -29.5], [-52, -32], [-53.4, -33.7], [-54.9, -34.9], [-57, -34.5], [-58.4, -34.6], [-57, -36.5], [-57.6, -38], [-62, -39], [-62.3, -41], [-65, -41], [-63.7, -42.7], [-65.5, -45], [-67.5, -46], [-65.8, -47.8], [-69, -50.5], [-68.4, -52.4], [-65.2, -54.8], [-67.5, -55.8], [-72, -54], [-74.5, -52], [-75.5, -48], [-74, -44], [-73.5, -40], [-73.2, -37], [-71.5, -33], [-71.5, -30], [-70.5, -25], [-70.3, -18.5], [-72.5, -16.5], [-76.2, -13.5], [-77.2, -12], [-79, -8.5], [-81.3, -5], [-80, -3], [-80.9, -1], [-79.5, 1], [-78.5, 2.5], [-77.3, 4], [-77.5, 7]],
  br: [[-51.5, 4.3], [-50, 1], [-48.5, -0.7], [-44.5, -2.5], [-41.5, -2.9], [-38.5, -3.7], [-35.3, -5.2], [-34.8, -7.2], [-35, -9], [-37, -11], [-38.5, -13], [-39, -16], [-39.7, -18.5], [-40.3, -20.3], [-41, -22], [-42, -23], [-43.5, -23], [-46.3, -24], [-48.5, -25.8], [-48.6, -28], [-50, -29.5], [-52, -32], [-53.4, -33.7], [-53.2, -32.7], [-55.6, -30.9], [-57.6, -30.2], [-55.9, -28.4], [-53.8, -27.2], [-54.6, -25.6], [-54.3, -24.1], [-55.6, -22.5], [-57.9, -22.1], [-57.9, -19.9], [-57.6, -18], [-58.4, -16.3], [-60.2, -16.3], [-60.5, -13.8], [-62.8, -13], [-65.3, -11.7], [-65.4, -9.8], [-68.6, -11], [-70.6, -9.5], [-72.2, -10], [-73.8, -7.4], [-72.9, -5.2], [-70, -4.3], [-69.4, -1.2], [-69.9, 1.1], [-67.1, 1.2], [-65.5, 0.8], [-64.2, 1.5], [-64, 2.5], [-63.4, 2.2], [-64.6, 4.1], [-62.8, 3.7], [-60.7, 5.2], [-59.9, 4.5], [-59.5, 2.3], [-58.9, 1.3], [-56.5, 1.9], [-54.5, 2.3], [-52.9, 2.2]],
  ac: [[-77.5, 8.7], [-79.5, 9.6], [-82, 9], [-83.6, 11], [-83.5, 15], [-88, 15], [-87.4, 13], [-85.7, 11], [-85, 9.8], [-83, 8.2], [-80.5, 7.3], [-79.9, 8.5], [-78.3, 8.3], [-77.8, 7.3]],
  af: [[-17, 16], [-17.5, 14.7], [-16.7, 12.3], [-15, 11], [-13.7, 9.5], [-13, 8.2], [-11.5, 6.9], [-9.3, 5.2], [-7.5, 4.4], [-4, 5.2], [-2, 4.8], [1, 5.9], [4.3, 6.3], [5.5, 4.6], [7, 4.3], [8.9, 4.5], [9.7, 3.2], [9.5, 1], [9, -0.7], [10, -2.8], [11.8, -4.8], [12.3, -6.1], [13.3, -8.8], [13.8, -11], [12.5, -13.5], [11.8, -16.5], [12.5, -18.5], [14.5, -22.5], [15, -26.5], [16.5, -28.6], [17.9, -32], [18.4, -34.1], [20, -34.8], [22.5, -34], [25.7, -34], [27.9, -33], [30, -31], [31.1, -29.8], [32.6, -28], [32.9, -25.9], [35.3, -24.5], [35.5, -22], [34.9, -19.9], [36.9, -17.9], [39.5, -16.4], [40.8, -14.8], [40.5, -11], [39.3, -8], [39.3, -6.8], [38.8, -5.5], [40.1, -2.8], [41.6, -1.7], [44, 1], [46.3, 3.3], [48.2, 5.5], [49.8, 8.2], [51.2, 10.5], [51.2, 11.9], [48.9, 11.3], [44.5, 10.5], [43.2, 11.6], [43, 13], [42.5, 16], [30, 16], [20, 16], [10, 16], [0, 16], [-10, 16]],
  mg: [[49.3, -12], [50.5, -15.5], [49.5, -18], [47.8, -22.5], [47, -25], [45, -25.5], [43.5, -23], [44.3, -20], [44, -16.5], [46.5, -15.5], [48, -13.5]],
  au: [[114, -22], [113.5, -26], [115, -31], [115.2, -34.3], [118, -35], [123.5, -34], [129, -31.7], [131.5, -31.5], [135.5, -34.8], [138, -33], [137.7, -35.5], [140, -38], [143.5, -38.8], [146.4, -39], [150, -37.5], [151.3, -33.8], [153.3, -28], [153, -25], [149.5, -22], [146, -19], [145.5, -15], [143.5, -14], [142.5, -10.8], [141.5, -13], [141, -17.5], [139.5, -17.5], [136, -15.5], [136.8, -12.2], [132.5, -11.3], [130.8, -12.5], [129.5, -15], [127, -14], [125, -15.5], [122.2, -18], [119, -20]],
  ng: [[131, -0.8], [135, -3.3], [138, -1.7], [141, -2.6], [145.8, -4.3], [147.8, -6], [150.5, -10.3], [147, -9.5], [144, -7.7], [141, -9.2], [138, -8.3], [138, -5.5], [133, -4], [132, -2.8]],
  bo: [[109, 1.5], [110.5, -3], [114.5, -4], [116.5, -3], [118, 1], [117.5, 6.5], [116, 7], [113, 3.5], [111, 2]],
  su: [[95.5, 5.5], [98, 4], [103.5, -1], [106, -3], [105.8, -5.8], [102, -4], [100, -1], [97, 2.5]],
  nz: [[172.7, -34.5], [174.8, -36.8], [178, -38], [176.8, -40], [175, -41.5], [174.8, -39.5], [173.8, -39], [174.6, -37.5]],
  ns: [[172.7, -40.6], [174.2, -41.8], [172.8, -43.6], [171, -44.5], [170.5, -46], [168.5, -46.6], [166.6, -45.8], [168.5, -44], [171.2, -42.3]],
  an: [[-20, -73], [-35, -77.5], [-50, -77], [-60, -73], [-61, -65], [-57, -63.3], [-62, -64.5], [-68, -68], [-75, -72], [-100, -72], [-130, -74], [-160, -77], [180, -78], [170, -72], [160, -69], [140, -66.5], [110, -66], [80, -67], [50, -66.5], [20, -70], [0, -70]]
};
// desenho com Brasília no ângulo 0 (à direita do centro); para girar a Terra basta girar o grupo
const raioLat = la => Math.tan((90 + la) * Math.PI / 360) / Math.tan(51 * Math.PI / 180); // distância ao centro, em raios do disco
const globoSul = RE => {
  const pt = ([lo, la]) => { const ro = RE * raioLat(la), t = -(lo + 47.9) * Math.PI / 180; return (ro * Math.cos(t)).toFixed(1) + ' ' + (-ro * Math.sin(t)).toFixed(1); };
  const poly = (k, at) => `<path d="M${GLOBO[k].map(pt).join('L')}z" ${at}/>`;
  return ['am', 'ac', 'af', 'mg', 'au', 'ng', 'bo', 'su', 'nz', 'ns'].map(k => poly(k, 'fill="#6FD39A"')).join('') + poly('an', 'fill="#F4F7FB"') + poly('br', 'fill="#12A150" stroke="#FFC93C" stroke-width="2.5" stroke-linejoin="round"');
};
const BRASILIA = raioLat(-15.8); // Brasília: onde fica o pino

SCI.area({
  id: 'terra', name: 'Terra e Universo', bg: '#FFE9DA',
  icon: () => `<svg viewBox="-40 -40 80 80">${D.planet('saturno', 0, 0, 20)}</svg>`,
  art: () => `<svg viewBox="0 0 300 150">${SPACE(300, 150, 5)}${D.planet('sol', 30, 75, 34)}${D.planet('terra', 120, 60, 14)}${D.planet('marte', 160, 96, 10)}${D.planet('jupiter', 210, 56, 22)}${D.planet('saturno', 268, 104, 14)}</svg>`,
  ex: [
    {
      id: 'ordem', t: 'Planetas em ordem', ico: () => ico(`<rect width="120" height="84" rx="10" fill="#14213D"/>${D.planet('sol', 4, 42, 22)}${D.planet('mercurio', 38, 42, 4)}${D.planet('venus', 52, 42, 6)}${D.planet('terra', 68, 42, 6)}${D.planet('marte', 82, 42, 5)}${D.planet('jupiter', 102, 42, 10)}`),
      say: 'Coloque os planetas em ordem, do mais perto do Sol ao mais longe.', h: ['Começa por Mercúrio, o mais perto do Sol.', 'Frase para lembrar: Minha Vó Tem Muitas Joias, Só Usa Novas (Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano, Netuno).'],
      run: A => E.order(A, { ends: [PSVG('sol', 34) + 'Sol', '<span style="font-size:30px">❄️</span>longe'], items: ['mercurio', 'venus', 'terra', 'marte', 'jupiter', 'saturno', 'urano', 'netuno'].map(k => ({ h: pchip(k) })), no: () => 'Ainda não é a vez desse. Qual vem agora, mais perto do Sol?' }, () => A.win('O Sistema Solar está em ordem!'))
    },
    {
      id: 'tamanho', t: 'Do menor ao maior', ico: () => ico(`${D.planet('mercurio', 14, 50, 5)}${D.planet('terra', 34, 50, 9)}${D.planet('netuno', 60, 50, 14)}${D.planet('jupiter', 96, 46, 22)}`),
      say: 'Agora pelo TAMANHO: do menor para o maior.', h: ['Mercúrio é o menor planeta.', 'Júpiter é o gigante: cabem mais de 1000 Terras dentro dele!', 'Marte é menor que a Terra.'],
      run: A => {
        const K = ['mercurio', 'marte', 'terra', 'netuno', 'saturno', 'jupiter'], RR = { mercurio: 2.4, marte: 3.4, terra: 6.4, netuno: 24.6, saturno: 58, jupiter: 70 };
        E.order(A, { ends: ['🐜<br>menor', '🐘<br>maior'].map(t => `<span style="font-size:22px;text-align:center">${t}</span>`), items: K.map(k => ({ h: pchip(k) })),
          end: A => { A.say('Olha o tamanho de verdade!', 'wow'); let x = 10; const g = K.map(k => { const r = Math.max(3, RR[k] * 1.5); x += r + 8; const s = `${D.planet(k, x, 150, r)}<text x="${x}" y="${150 + Math.max(r, 20) + 34}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${D.PL[k].n}</text>`; x += r + (k === 'saturno' ? 60 : 4); return s; }).join(''); A.st.appendChild(el(`<svg viewBox="0 0 ${x + 20} 300" class="big" style="margin-top:12px">${SPACE(x + 20, 300, 9)}${g}</svg>`)); return 2600; } }, () => A.win());
      }
    },
    {
      id: 'misterio', t: 'Planeta misterioso', ico: () => ico(`<rect width="120" height="84" rx="10" fill="#14213D"/>${D.planet('marte', 60, 42, 24)}<text x="88" y="30" font-size="28" font-weight="800" fill="#FFC93C">?</text>`),
      h: ['Marte é o planeta vermelho.', 'Saturno tem os anéis mais bonitos.', 'Vênus é o mais quente, por causa das nuvens que prendem o calor.'],
      run: A => {
        const card = (e, t) => `<div class="target" style="font-size:20px"><span style="font-size:42px">${e}</span><b>${t}</b></div>`;
        const P = (k, ...others) => [k, ...others].map(x => `${PSVG(x, 30)}<small>${D.PL[x].n}</small>`);
        E.pick(A, { rounds: [
          { say: 'Quem sou eu?', v: card('🔴', 'Sou vermelho e tenho o maior vulcão do Sistema Solar.'), o: P('marte', 'venus', 'jupiter'), a: 0, why: 'Marte! O vulcão se chama Monte Olimpo.' },
          { say: 'Quem sou eu?', v: card('💍', 'Tenho anéis gigantes de gelo e pedra.'), o: P('saturno', 'netuno', 'terra'), a: 0, why: 'Saturno!' },
          { say: 'Quem sou eu?', v: card('🏆', 'Sou o MAIOR planeta de todos.'), o: P('jupiter', 'saturno', 'urano'), a: 0, why: 'Júpiter, o gigante!' },
          { say: 'Quem sou eu?', v: card('🔥', 'Sou o mais quente, com nuvens que prendem o calor.'), o: P('venus', 'mercurio', 'marte'), a: 0, why: 'Vênus! Mais quente até que Mercúrio.' },
          { say: 'Quem sou eu?', v: card('💧', 'Tenho água líquida e muita vida.'), o: P('terra', 'netuno', 'urano'), a: 0, why: 'A Terra, nossa casa!' },
          { say: 'Quem sou eu?', v: card('🙃', 'Eu giro deitado, de lado!'), o: P('urano', 'netuno', 'saturno'), a: 0, why: 'Urano gira deitado.' }] }, () => A.win());
      }
    },
    {
      id: 'fases', t: 'Fases da Lua', ico: () => ico(`<rect width="120" height="84" rx="10" fill="#14213D"/><g transform="translate(60 42)">${phaseDisk(70, 28)}</g>`),
      h: ['A Lua não tem luz: ela reflete a luz do Sol.', 'Lua entre a Terra e o Sol = Lua nova (não vemos a parte iluminada).', 'Lua do outro lado da Terra = Lua cheia.'],
      run: A => {
        const R = [[180, 'cheia'], [0, 'nova'], [90, 'quarto crescente'], [270, 'quarto minguante']];
        A.rounds(4); let r = 0, e = 120, drag = false, chk = null;
        A.st.innerHTML = `<div class="sci-split"><svg viewBox="0 0 420 400" id="sv" class="big" style="touch-action:none"></svg><div class="sci-col" style="align-items:center"><div class="sci-note">Do Brasil você vê:</div><svg viewBox="-80 -80 160 160" id="ph" style="width:180px;background:#14213D;border-radius:50%"></svg><div style="font-family:var(--f-display);font-weight:800;font-size:22px" id="pn"></div></div></div>`;
        const sv = q('#sv', A.st), C = [240, 200], RO = 140;
        const name = e => { e = ((e % 360) + 360) % 360; return e < 20 || e > 340 ? 'Lua nova' : e < 70 ? 'Crescente' : e < 110 ? 'Quarto crescente' : e < 160 ? 'Crescente gibosa' : e < 200 ? 'Lua cheia' : e < 250 ? 'Minguante gibosa' : e < 290 ? 'Quarto minguante' : 'Minguante'; };
        const draw = () => { const a = (180 + e) * Math.PI / 180, mx = C[0] + RO * Math.cos(a), my = C[1] - RO * Math.sin(a);
          let rays = ''; for (let i = 0; i < 7; i++) rays += `<path d="M6 ${50 + i * 50}h40" stroke="#FFC93C" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M40 ${44 + i * 50}l8 6 -8 6" fill="none" stroke="#FFC93C" stroke-width="3"/>`;
          sv.innerHTML = `${SPACE(420, 400, 4)}<text x="10" y="28" font-family="Baloo 2" font-weight="800" font-size="18" fill="#FFC93C">☀️ luz do Sol</text>${rays}<circle cx="${C[0]}" cy="${C[1]}" r="${RO}" fill="none" stroke="#5A6684" stroke-width="2" stroke-dasharray="5 6"/>${D.planet('terra', C[0], C[1], 36)}<path d="M${C[0]} ${C[1] - 36}a36 36 0 0 1 0 72z" fill="#0B1428" opacity=".55"/><g transform="translate(${mx} ${my})" style="cursor:grab"><circle r="30" fill="#fff" opacity=".01"/><circle r="20" fill="#3A4566"/><path d="M0 -20a20 20 0 0 0 0 40z" fill="#F4F1E1"/><circle r="20" fill="none" stroke="#C5C9D1" stroke-width="2"/></g>`;
          q('#ph', A.st).innerHTML = phaseDisk(e, 70); q('#pn', A.st).textContent = name(e); };
        const setE = ev => { const p = svgPt(sv, ev); const a = Math.atan2(C[1] - p.y, p.x - C[0]) * 180 / Math.PI; e = ((a - 180) % 360 + 360) % 360; draw(); };
        A.on(sv, 'pointerdown', ev => { drag = true; sv.setPointerCapture(ev.pointerId); setE(ev); });
        A.on(sv, 'pointermove', ev => { if (drag) setE(ev); });
        A.on(sv, 'pointerup', () => drag = false);
        const setR = () => { A.say(`Arraste a Lua na órbita até ver a Lua ${R[r][1]}!`); chk = SCI.holdCheck(A, () => !drag && angDiff(e, R[r][0]) < 20, () => { A.step(`Lua ${R[r][1]}!`, () => { r++; setR(); }, 1300); }, .4); };
        A.loop(dt => chk && chk(dt));
        draw(); setR();
      }
    },
    {
      id: 'dianoite', t: 'Dia e noite', ico: () => ico(`<rect width="120" height="84" rx="10" fill="#14213D"/>${D.planet('terra', 60, 42, 28)}<path d="M60 14a28 28 0 0 1 0 56z" fill="#0B1428" opacity=".6"/>`),
      h: ['A Terra gira e o lado virado para o Sol tem dia.', 'Estamos olhando a Terra por baixo, do Polo Sul: o branco no meio é a Antártida. Vista assim, ela gira no sentido da seta.', 'Meio-dia: o Brasil está bem de frente para o Sol.', 'Amanhecer: seguindo a seta, o Brasil está entrando no lado iluminado.'],
      run: A => {
        // Terra vista do Polo Sul: gira no sentido horário (o da seta), então o Brasil amanhece embaixo (270°) e entardece em cima (90°)
        const R = [[180, 'Gire a Terra até ser MEIO-DIA no Brasil 📍.'], [0, 'Agora MEIA-NOITE!'], [270, 'Agora o AMANHECER: o Sol está nascendo.'], [90, 'E o ENTARDECER: o Sol se pondo.']];
        A.rounds(4); let r = 0, a = 30, drag = false, chk = null, grab = 0, a0 = 0;
        A.st.innerHTML = `<div class="sci-split"><svg viewBox="0 0 420 400" id="sv" class="big" style="touch-action:none"></svg><div class="sci-col" style="align-items:center"><div class="sci-note">O céu no 📍:</div><svg viewBox="0 0 200 150" id="sky" style="width:240px;border-radius:20px"></svg></div></div>`;
        const sv = q('#sv', A.st), C = [240, 205], RE = 145, TERRA = globoSul(RE);
        const draw = () => { const rad = a * Math.PI / 180;
          let rays = ''; for (let i = 0; i < 7; i++) rays += `<path d="M6 ${50 + i * 50}h40" stroke="#FFC93C" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
          const mx = C[0] + RE * BRASILIA * Math.cos(rad), my = C[1] - RE * BRASILIA * Math.sin(rad);
          sv.innerHTML = `${SPACE(420, 400, 6)}<text x="10" y="28" font-family="Baloo 2" font-weight="800" font-size="18" fill="#FFC93C">☀️ Sol</text>${rays}<defs><clipPath id="ec"><circle cx="${C[0]}" cy="${C[1]}" r="${RE}"/></clipPath></defs><circle cx="${C[0]}" cy="${C[1]}" r="${RE}" fill="#3E8EF7"/><g clip-path="url(#ec)"><g transform="translate(${C[0]} ${C[1]}) rotate(${-a})">${TERRA}</g></g><path d="M${C[0]} ${C[1] - RE}a${RE} ${RE} 0 0 1 0 ${2 * RE}z" fill="#0B1428" opacity=".62"/><path d="M${C[0] + 155} ${C[1] + 42}A161 161 0 0 1 ${C[0] + 103} ${C[1] + 123}" fill="none" stroke="#C7D5EC" stroke-width="4" stroke-linecap="round"/><path d="M${C[0] + 115} ${C[1] + 122}L${C[0] + 103} ${C[1] + 123}L${C[0] + 106.2} ${C[1] + 111.4}" fill="none" stroke="#C7D5EC" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${mx} ${my})"><text y="-2" text-anchor="middle" font-size="24">📍</text><text y="-28" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="15" fill="#fff" stroke="#14213D" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">Brasil</text></g>`;
          const alt = Math.cos((a - 180) * Math.PI / 180); // 1 meio-dia, -1 meia-noite
          const sky = alt > .15 ? '#8EC8FF' : alt > -.15 ? '#FF9E6B' : '#14213D';
          const sunY = 130 - alt * 100, side = Math.sin((a - 180) * Math.PI / 180);
          q('#sky', A.st).innerHTML = `<rect width="200" height="150" fill="${sky}"/>${alt < -.1 ? D.stars(200, 110, 25, 3) + '<circle cx="150" cy="40" r="14" fill="#F4F1E1"/>' : ''}<circle cx="${100 + side * 60}" cy="${sunY}" r="18" fill="#FFC93C"/><rect y="120" width="200" height="30" fill="#3FC07A"/><text x="40" y="128" font-size="34">🏠</text>`;
        };
        const ang = ev => { const p = svgPt(sv, ev); return Math.atan2(C[1] - p.y, p.x - C[0]) * 180 / Math.PI; };
        A.on(sv, 'pointerdown', ev => { drag = true; sv.setPointerCapture(ev.pointerId); grab = ang(ev); a0 = a; });
        A.on(sv, 'pointermove', ev => { if (!drag) return; a = ((a0 + ang(ev) - grab) % 360 + 360) % 360; draw(); });
        A.on(sv, 'pointerup', () => drag = false);
        const setR = () => { A.say(R[r][1] + ' Arraste a Terra para girar.'); chk = SCI.holdCheck(A, () => !drag && angDiff(a, R[r][0]) < 18, () => { A.step(['Meio-dia: Sol bem em cima!', 'Meia-noite: estamos do lado escuro.', 'Amanhecer!', 'Entardecer!'][r], () => { r++; setR(); }, 1300); }, .4); };
        A.loop(dt => chk && chk(dt));
        draw(); setR();
      }
    },
    {
      id: 'camadas', t: 'Camadas da Terra', ico: () => ico(`<circle cx="60" cy="42" r="38" fill="#9C6B3A"/><circle cx="60" cy="42" r="34" fill="#F5A300"/><circle cx="60" cy="42" r="20" fill="#FFD54A"/><circle cx="60" cy="42" r="10" fill="#FFF3A6"/>`),
      say: 'Arraste cada nome para a camada certa.', h: ['A crosta é a casquinha fina onde vivemos.', 'O manto é rocha quente e mole, bem grosso.', 'No centro, o núcleo interno é sólido e o externo é líquido.'],
      run: A => {
        const pic = `<svg viewBox="0 0 600 380"><g transform="translate(250 190)"><circle r="170" fill="#7A4E2A"/><circle r="160" fill="#F5772F"/><circle r="100" fill="#FFB020"/><circle r="50" fill="#FFF0A6"/></g>
          <defs><clipPath id="cwedge"><path d="M250 190L250 0H0V380H600V190z"/></clipPath></defs><g clip-path="url(#cwedge)">${D.planet('terra', 250, 190, 172)}</g>
          <path d="M250 190V20M250 190H420" stroke="#1E2944" stroke-width="2"/>
          <path d="M370 72L470 40" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M330 120L480 110" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M300 160L480 190" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M268 178L480 270" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/></svg>`;
        E.label(A, { pic, W: 600, H: 380, spots: [
          { k: 'c', t: 'Crosta', x: 520, y: 40, why: 'Crosta: onde ficam os continentes e os oceanos.' },
          { k: 'm', t: 'Manto', x: 530, y: 110, why: 'Manto: rocha quente que se mexe devagar.' },
          { k: 'ne', t: 'Núcleo externo', x: 530, y: 190, why: 'Núcleo externo: metal líquido!' },
          { k: 'ni', t: 'Núcleo interno', x: 530, y: 270, why: 'Núcleo interno: metal sólido e muito quente.' }] }, () => A.win());
      }
    },
    {
      id: 'placas', t: 'Placas tectônicas', ico: () => ico(`<rect y="44" width="120" height="40" fill="#F5772F"/><path d="M0 44h52l8 -26 8 26h52v-12H0z" fill="#9C6B3A"/><path d="M30 30h14M38 24l6 6-6 6M90 30H76M82 24l-6 6 6 6" stroke="#1E2944" stroke-width="3" fill="none"/>`),
      h: ['Placas que se batem levantam montanhas.', 'Placas que se afastam deixam o magma subir.', 'Placas que raspam de lado fazem terremotos.'],
      run: A => {
        const R = [['ap', 'Faça uma MONTANHA nascer!', 'Placas se bateram: nasceu uma montanha (como os Andes).'], ['af', 'Agora faça o magma subir e nascer chão novo!', 'Placas se afastaram: o magma sobe (como no meio do oceano Atlântico).'], ['de', 'Agora faça um TERREMOTO!', 'Placas raspando de lado: terremoto!']];
        A.rounds(3); let r = 0, busy = false;
        A.st.innerHTML = `<svg viewBox="0 0 600 300" id="sv" class="big"></svg><div class="sci-opts" style="grid-template-columns:repeat(3,minmax(0,1fr))"><button class="sci-opt" data-m="ap">➡️ ⬅️<small>Bater</small></button><button class="sci-opt" data-m="af">⬅️ ➡️<small>Afastar</small></button><button class="sci-opt" data-m="de">⬆️ ⬇️<small>Raspar de lado</small></button></div>`;
        const sv = q('#sv', A.st);
        const scene = (m, t) => { // t 0..1
          const gap = m === 'af' ? t * 60 : 0, push = m === 'ap' ? t * 30 : 0, mt = m === 'ap' ? t * 110 : 0, sh = m === 'de' ? Math.sin(t * 60) * 6 * (1 - t) : 0;
          const L = 300 - gap / 2 + push, Rr = 300 + gap / 2 - push;
          return `<rect width="600" height="300" fill="#BFE3FF"/><rect y="170" width="600" height="130" fill="#F5772F"/>${[0, 1, 2].map(i => `<path d="M${60 + i * 200} 290q40 -40 80 0" fill="none" stroke="#FFB020" stroke-width="4" opacity=".6"/>`).join('')}
            <g transform="translate(${sh} 0)"><path d="M0 130H${L}V175H0z" fill="#9C6B3A" stroke="#6B4423" stroke-width="3"/><path d="M0 130H${L}" stroke="#3FC07A" stroke-width="8"/></g>
            <g transform="translate(${-sh} ${m === 'de' ? sh : 0})"><path d="M${Rr} 130H600V175H${Rr}z" fill="#A87A4A" stroke="#6B4423" stroke-width="3"/><path d="M${Rr} 130H600" stroke="#3FC07A" stroke-width="8"/></g>
            ${mt ? `<path d="M${300 - mt * 1.1} 134L${300 - mt * .3} ${134 - mt * .7}L300 ${134 - mt}L${300 + mt * .4} ${134 - mt * .6}L${300 + mt * 1.1} 134z" fill="#8A6A4F" stroke="#6B4423" stroke-width="3"/><path d="M${300 - mt * .18} ${134 - mt * .84}L300 ${134 - mt}L${300 + mt * .2} ${134 - mt * .86}z" fill="#fff"/>` : ''}
            ${gap > 4 ? `<path d="M${L} 175Q300 ${175 - t * 50} ${Rr} 175z" fill="#E5484D"/><path d="M${L + 2} 175Q300 ${150 - t * 30} ${Rr - 2} 175" fill="none" stroke="#FFC93C" stroke-width="4"/>` : ''}
            ${m === 'de' ? [1, 2, 3].map(i => `<circle cx="300" cy="150" r="${(t * 3 * 60 + i * 50) % 180}" fill="none" stroke="#E5484D" stroke-width="3" opacity="${.8 - ((t * 3 * 60 + i * 50) % 180) / 220}"/>`).join('') : ''}
            <text x="300" y="40" text-anchor="middle" font-size="30">${m === 'de' && t > .05 && t < .95 ? '🏚️' : '🏠'}</text>`;
        };
        sv.innerHTML = scene('', 0);
        qa('.sci-opt', A.st).forEach(b => b.onclick = () => {
          if (busy || A.busy || A.won) return; busy = true; const m = b.dataset.m; let t = 0; sfx('click');
          const run = () => { if (!A.alive) return; t = Math.min(1, t + .018); sv.innerHTML = scene(m, t); if (m === 'de' && Math.random() < .2) tone(60 + Math.random() * 40, .1, 'sawtooth', .05); if (t < 1) requestAnimationFrame(run); else { busy = false; if (m === R[r][0]) { A.step(R[r][2], () => { r++; sv.innerHTML = scene('', 0); A.say(R[r][1]); }, 1900); } else A.bad(`Isso fez ${{ ap: 'uma montanha', af: 'o chão se abrir', de: 'um terremoto' }[m]}. Tente outro movimento!`); } };
          run();
        });
        A.say(R[0][1]);
      }
    },
    {
      id: 'vulcao', t: 'Vulcão', say: 'Arraste os nomes para as partes do vulcão.', ico: () => ico(`<path d="M10 80L48 24h24l38 56z" fill="#8A6A4F"/><path d="M48 24h24l-4 10c-4 6-12 6-16 0z" fill="#E5484D"/><circle cx="56" cy="12" r="8" fill="#9AA6B8"/><circle cx="68" cy="8" r="10" fill="#C5C9D1"/>`),
      h: ['O magma fica guardado na câmara, lá embaixo.', 'Ele sobe pela chaminé e sai na cratera.', 'Quando sai, o magma passa a se chamar lava.'],
      run: A => {
        const volc = (lv, er, t = 0) => `<svg viewBox="0 0 600 380"><rect width="600" height="380" fill="#BFE3FF"/><rect y="300" width="600" height="80" fill="#7A4E2A"/><path d="M80 300L250 90h100l170 210z" fill="#8A6A4F" stroke="#6B4423" stroke-width="4"/><path d="M250 90h100l-12 22q-38 18 -76 0z" fill="#5E4330"/>
          <ellipse cx="300" cy="340" rx="110" ry="30" fill="#E5484D" stroke="#A82A2F" stroke-width="4"/><path d="M288 312V100h24v212" fill="#5E4330"/><rect x="288" y="${312 - lv * 212}" width="24" height="${lv * 212}" fill="#FF6B4A"/>
          ${er ? `<path d="M262 96q-30 60 -70 110t-60 94" fill="none" stroke="#FF6B4A" stroke-width="16" stroke-linecap="round" stroke-dasharray="400" stroke-dashoffset="${400 - t * 400}"/><path d="M338 96q30 60 70 110t60 94" fill="none" stroke="#FF8A3D" stroke-width="14" stroke-linecap="round" stroke-dasharray="400" stroke-dashoffset="${400 - t * 400}"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${300 + (i - 2) * 30 * t}" cy="${70 - t * 50 - i * 6}" r="${20 + t * 26 + i * 4}" fill="#6B7280" opacity="${.7 - i * .1}"/>`).join('')}${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${300 + Math.cos(i) * t * 140}" cy="${90 - Math.sin(i * 1.7 + 1) * t * 90 - t * 40}" r="6" fill="#FFC93C"/>`).join('')}` : ''}
          <path d="M230 90L120 40" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M300 200L460 180" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M220 340L110 350" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M360 230L470 290" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4" opacity="${er ? 1 : 0}"/></svg>`;
        let pressure = 0, erupted = false;
        E.label(A, { pic: volc(.3, false), W: 600, H: 380, total: 4, spots: [
          { k: 'cr', t: 'Cratera', x: 100, y: 36, why: 'Cratera: a boca do vulcão.' },
          { k: 'ch', t: 'Chaminé', x: 500, y: 176, why: 'Chaminé: o caminho do magma.' },
          { k: 'ca', t: 'Câmara de magma', x: 100, y: 350, why: 'Câmara: onde o magma fica guardado.' }],
          then: () => {
            A.say('Agora aperte para aumentar a pressão do magma!');
            A.st.innerHTML = `<div class="pic" id="vp">${volc(.3, false)}</div><div class="sci-row" style="margin-top:10px"><button class="ibtn primary" id="pr" style="font-size:18px;padding:0 24px">🔥 Mais pressão!</button><div class="meter"><span>pressão <b id="pv">30%</b></span></div></div>`;
            const vp = q('#vp', A.st);
            q('#pr', A.st).onclick = () => {
              if (erupted) return; pressure = Math.min(1, (pressure || .3) + .12); sfx('place'); vp.innerHTML = volc(pressure, false); q('#pv', A.st).textContent = Math.round(pressure * 100) + '%';
              if (pressure >= 1) { erupted = true; let t = 0; sfx('pop'); const go = () => { if (!A.alive) return; t = Math.min(1, t + .02); vp.innerHTML = volc(1, true, t); if (t < 1) requestAnimationFrame(go); else { vp.appendChild(el(`<div class="drop full" style="left:${520 / 6}%;top:${300 / 380 * 100}%;animation:pop .3s"><div class="chip tag">Lava</div></div>`)); A.good('ERUPÇÃO! Quando o magma sai, vira lava.'); } }; go(); }
            };
          } });
      }
    },
    {
      id: 'agua', t: 'Ciclo da água', ico: () => ico(`<path d="M0 64q30 -10 60 0t60 0v20H0z" fill="#3E8EF7"/><circle cx="96" cy="16" r="10" fill="#FFC93C"/><g fill="#fff" stroke="#9FB3D1" stroke-width="2"><circle cx="40" cy="20" r="10"/><circle cx="54" cy="16" r="12"/><circle cx="66" cy="22" r="9"/></g><path d="M44 34l-3 8M54 34l-3 8M64 34l-3 8" stroke="#3E8EF7" stroke-width="3"/>`),
      say: 'Arraste cada nome para a parte certa do ciclo.', h: ['Evaporação: o Sol esquenta a água e ela sobe como vapor.', 'Condensação: o vapor esfria e vira nuvem.', 'Precipitação: a chuva cai.', 'Escoamento: a água corre pelos rios até o mar.'],
      run: A => {
        const pic = `<svg viewBox="0 0 600 380"><rect width="600" height="380" fill="#DDF0FF"/>${D.planet('sol', 540, 60, 34)}
          <path d="M0 260L120 120L210 260z" fill="#8FBF7A"/><path d="M100 144l20 -24 20 24 -10 4 -10 -6 -10 6z" fill="#fff"/><rect y="250" width="600" height="130" fill="#7BC86C"/><path d="M300 290q120 -40 300 -20V380H300z" fill="#3E8EF7"/><path d="M120 260q40 30 100 20t90 20" fill="none" stroke="#3E8EF7" stroke-width="10" stroke-linecap="round"/>
          <g fill="#fff" stroke="#9FB3D1" stroke-width="3"><circle cx="200" cy="80" r="30"/><circle cx="240" cy="66" r="38"/><circle cx="282" cy="84" r="28"/><rect x="180" y="84" width="120" height="26" rx="13" stroke="none"/></g>
          ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${190 + i * 18} 120l-6 16" stroke="#3E8EF7" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 0;-8 60" dur="${.9 + i * .07}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${.9 + i * .07}s" repeatCount="indefinite"/></path>`).join('')}
          ${[0, 1, 2].map(i => `<path d="M${430 + i * 30} 270q-8 -12 0 -24t0 -24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"><animateTransform attributeName="transform" type="translate" values="0 0;0 -90" dur="${2 + i * .3}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="${2 + i * .3}s" repeatCount="indefinite"/></path>`).join('')}
          <path d="M370 150L455 200" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M330 60L290 78" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M100 190L195 170" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/><path d="M200 340L230 290" stroke="#1E2944" stroke-width="2" stroke-dasharray="3 4"/></svg>`;
        E.label(A, { pic, W: 600, H: 380, spots: [
          { k: 'ev', t: 'Evaporação', x: 360, y: 145, why: 'Evaporação: o calor do Sol faz a água subir.' },
          { k: 'co', t: 'Condensação', x: 380, y: 50, why: 'Condensação: lá no alto o vapor esfria e vira nuvem.' },
          { k: 'pr', t: 'Precipitação', x: 80, y: 196, why: 'Precipitação: chuva (ou neve, ou granizo).' },
          { k: 'es', t: 'Escoamento', x: 180, y: 350, why: 'Escoamento: a água volta para o mar pelos rios.' }] }, () => A.win('A água dá voltas e voltas no planeta!'));
      }
    },
    {
      id: 'escala', t: 'Do pequeno ao gigante', ico: () => ico(`<rect width="120" height="84" rx="10" fill="#14213D"/>${D.planet('terra', 20, 42, 6)}${D.planet('sol', 50, 42, 14)}<g transform="translate(92 42)">${galaxy(.6)}</g>`),
      say: 'Do menor para o maior! Qual cabe dentro de qual?', h: ['A Lua é menor que a Terra.', 'O Sol é uma estrela, muito maior que Júpiter.', 'O Sistema Solar fica dentro da galáxia Via Láctea, e ela dentro do Universo.'],
      run: A => {
        const sys = `<svg viewBox="-40 -40 80 80" style="width:56px;height:56px"><circle r="38" fill="#14213D"/>${[12, 20, 30].map(r => `<circle r="${r}" fill="none" stroke="#5A6684" stroke-width="1.5"/>`).join('')}${D.planet('sol', 0, 0, 6)}<circle cx="12" cy="0" r="2.5" fill="#3E8EF7"/><circle cx="-14" cy="14" r="3.5" fill="#D9A672"/></svg>`;
        const gal = `<svg viewBox="-40 -40 80 80" style="width:56px;height:56px"><circle r="38" fill="#14213D"/>${galaxy(.85)}</svg>`;
        const uni = `<svg viewBox="-40 -40 80 80" style="width:56px;height:56px"><circle r="38" fill="#0B1428"/>${[[-18, -12], [14, -18], [0, 10], [20, 16], [-16, 18], [-4, -26]].map(([x, y]) => `<g transform="translate(${x} ${y})">${galaxy(.16)}</g>`).join('')}</svg>`;
        E.order(A, { ends: ['<span style="font-size:22px">🔍</span>menor', '<span style="font-size:22px">🔭</span>maior'], items: [{ h: pchip('lua') }, { h: pchip('terra') }, { h: pchip('jupiter') }, { h: `${PSVG('sol')}<span>Sol</span>` }, { h: `${sys}<span>Sistema Solar</span>` }, { h: `${gal}<span>Via Láctea</span>` }, { h: `${uni}<span>Universo</span>` }] }, () => A.win('O Universo é tudo isso e muito mais!'));
      }
    },
    {
      id: 'pulo', t: 'Pulo nos planetas', ico: () => ico(`<rect width="120" height="84" rx="10" fill="#14213D"/><rect y="66" width="120" height="18" fill="#C5C9D1"/><text x="44" y="40" font-size="30">🧑‍🚀</text>`),
      h: ['Quanto mais gravidade, mais o planeta puxa você para baixo.', 'A Lua puxa fraquinho: você pula 6 vezes mais alto!', 'Júpiter puxa muito forte.'],
      run: A => {
        const G = { lua: [6, '#C5C9D1', '#14213D'], marte: [2.6, '#C96A3F', '#E8B79B'], terra: [1, '#7BC86C', '#8EC8FF'], jupiter: [.4, '#D9A672', '#3B2A1E'] };
        const jump = k => { const [m, gr, sky] = G[k], hgt = Math.min(200, 40 * m); return `<svg viewBox="0 0 400 300" style="max-width:480px"><rect width="400" height="300" fill="${sky}" rx="18"/>${k === 'lua' || k === 'jupiter' ? D.stars(400, 200, 25, 2) : ''}<rect y="250" width="400" height="50" fill="${gr}"/><text x="20" y="34" font-family="Baloo 2" font-weight="800" font-size="22" fill="#fff">${D.PL[k].n}</text><path d="M330 250V${250 - hgt}" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/><text x="340" y="${256 - hgt}" font-size="16" font-weight="800" fill="#fff">${m === 1 ? '1×' : m + '×'}</text><g><text x="170" y="246" font-size="56">🧑‍🚀</text><animateTransform attributeName="transform" type="translate" values="0 0;0 ${-hgt};0 0" dur="${.6 * Math.sqrt(m) + .3}s" repeatCount="2" calcMode="spline" keySplines=".2 .7 .4 1;.6 0 .8 .3"/></g></svg>`; };
        const opt = k => `${PSVG(k, 30)}<small>${D.PL[k].n}</small>`;
        E.pick(A, { rounds: [
          { say: 'Onde você pularia MAIS ALTO?', v: '<div style="font-size:70px">🧑‍🚀</div>', o: ['lua', 'terra', 'jupiter', 'marte'].map(opt), a: 0, why: 'Na Lua! A gravidade é bem fraquinha.', after: v => { v.innerHTML = jump('lua'); return 2600; }, wait: 600 },
          { say: 'E onde você pularia MAIS BAIXINHO?', v: '<div style="font-size:70px">🧑‍🚀</div>', o: ['jupiter', 'lua', 'terra', 'marte'].map(opt), a: 0, why: 'Em Júpiter! Ele puxa muito forte.', after: v => { v.innerHTML = jump('jupiter'); return 1800; }, wait: 600 },
          { say: 'Terra ou Marte: onde se pula mais alto?', v: '<div style="font-size:70px">🧑‍🚀</div>', o: ['marte', 'terra'].map(opt), a: 0, why: 'Em Marte! Ele é menor e puxa menos.', after: v => { v.innerHTML = jump('marte'); return 2200; }, wait: 600 }] }, () => A.win());
      }
    },
    {
      id: 'estrelas', t: 'Cores das estrelas', ico: () => ico(`<rect width="120" height="84" rx="10" fill="#14213D"/><circle cx="28" cy="42" r="12" fill="#FF6B5A"/><circle cx="60" cy="42" r="12" fill="#FFE680"/><circle cx="92" cy="42" r="12" fill="#8FC3FF"/>`),
      h: ['Estrelas azuis são as mais quentes.', 'Estrelas vermelhas são as mais "frias" (mas ainda muito quentes!).', 'O Sol é uma estrela amarela, no meio.'],
      run: A => {
        const star = (c, g, n) => `<svg viewBox="-50 -50 100 100" style="max-width:110px"><defs><radialGradient id="sg${n}"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${g}" stop-opacity="0"/></radialGradient></defs><circle r="48" fill="url(#sg${n})"/><circle r="22" fill="${c}"/></svg>`;
        const S = { v: () => star('#FF6B5A', '#FF6B5A', 'v' + Math.random().toString(36).slice(2, 6)) + '<small>Vermelha</small>', a: () => star('#FFE680', '#FFC93C', 'a' + Math.random().toString(36).slice(2, 6)) + '<small>Amarela</small>', z: () => star('#8FC3FF', '#4C97FF', 'z' + Math.random().toString(36).slice(2, 6)) + '<small>Azul</small>' };
        const sky = `<svg viewBox="0 0 400 120" style="max-width:520px">${SPACE(400, 120, 11)}<text x="200" y="74" text-anchor="middle" font-size="40">🔭</text></svg>`;
        E.pick(A, { rounds: [
          { say: 'Qual estrela é a MAIS QUENTE?', v: sky, o: [S.z(), S.a(), S.v()], a: 0, why: 'Azul! Como a chama mais quente do fogão.' },
          { say: 'E a menos quente?', v: sky, o: [S.v(), S.a(), S.z()], a: 0, why: 'Vermelha: a menos quente (ainda assim, milhares de graus).' },
          { say: 'De que cor é o nosso Sol?', v: sky, o: [S.a(), S.z(), S.v()], a: 0, why: 'Amarela: o Sol é uma estrela média.' }] }, () => A.win());
      }
    }
  ]
});
})();
