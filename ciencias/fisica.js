/* Oficina Faísca — Ciências: Física */
(function () {
"use strict";
const { q, qa, el, shuffle, clamp, D, E } = SCI;
const ico = inner => `<svg viewBox="0 0 120 84">${inner}</svg>`;
const emo = (e, s = 54) => ico(`<text x="60" y="${42 + s * .36}" text-anchor="middle" font-size="${s}">${e}</text>`);

const magnet = (x, y, left, w = 150) => { // left = polo da esquerda ('N'|'S')
  const right = left === 'N' ? 'S' : 'N', col = p => p === 'N' ? '#EC4D6A' : '#3E8EF7';
  return `<g transform="translate(${x} ${y})"><rect x="0" y="-28" width="${w / 2}" height="56" rx="10" fill="${col(left)}"/><rect x="${w / 2}" y="-28" width="${w / 2}" height="56" rx="10" fill="${col(right)}"/><rect x="${w / 2 - 10}" y="-28" width="20" height="56" fill="${col(right)}"/><rect x="0" y="-28" width="${w}" height="56" rx="10" fill="none" stroke="#1E2944" stroke-width="3"/><text x="${w / 4}" y="10" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="28" fill="#fff">${left}</text><text x="${w * 3 / 4}" y="10" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="28" fill="#fff">${right}</text></g>`;
};
const magnetsSVG = (a, b, anim) => { // a, b = polos à esquerda de cada ímã
  const attract = a === b; // polos de frente: o direito do 1º (oposto de a) e o esquerdo do 2º (b)
  const dx = anim ? (attract ? 38 : -50) : 0;
  const mv = (from, to) => anim ? `<animateTransform attributeName="transform" type="translate" from="${from} 0" to="${to} 0" dur=".7s" fill="freeze" calcMode="spline" keySplines=".5 0 .5 1"/>` : '';
  return `<svg viewBox="0 0 560 140" style="max-width:600px"><g>${magnet(60, 70, a)}${mv(0, dx)}</g><g>${magnet(350, 70, b)}${mv(0, -dx)}</g>${anim ? `<text x="280" y="130" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="24" fill="${attract ? '#1FB36B' : '#EC4D6A'}">${attract ? 'Grudaram!' : 'Se empurram!'}</text>` : '<text x="280" y="80" text-anchor="middle" font-size="36">?</text>'}</svg>`;
};

SCI.area({
  id: 'fis', name: 'Física', bg: '#E3F1FF',
  icon: () => `<svg viewBox="0 0 160 80">${magnet(5, 40, 'S', 150)}</svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(10 0) scale(.9)">${magnet(20, 50, 'S', 140)}</g><path d="M60 130h180" stroke="#1E2944" stroke-width="6" stroke-linecap="round"/><path d="M150 130l-14 -22h28z" fill="#FFC93C" stroke="#1E2944" stroke-width="3"/><g transform="rotate(-8 150 106)"><rect x="40" y="100" width="220" height="10" rx="5" fill="#E07A3F" stroke="#1E2944" stroke-width="3"/><rect x="52" y="74" width="30" height="26" rx="5" fill="#8E6CEF" stroke="#1E2944" stroke-width="3"/><rect x="214" y="80" width="26" height="20" rx="5" fill="#1FB39A" stroke="#1E2944" stroke-width="3"/></g><path d="M230 20l40 30" stroke="#E5484D" stroke-width="4"/><circle cx="270" cy="50" r="7" fill="#E5484D"/></svg>`,
  ex: [
    {
      id: 'gangorra', t: 'Equilibre a gangorra', ico: () => ico(`<path d="M20 70h80" stroke="#1E2944" stroke-width="4"/><path d="M60 70l-10 -16h20z" fill="#FFC93C" stroke="#1E2944" stroke-width="3"/><rect x="12" y="44" width="96" height="8" rx="4" fill="#E07A3F" stroke="#1E2944" stroke-width="2.5"/><rect x="18" y="24" width="20" height="20" rx="4" fill="#8E6CEF"/><rect x="84" y="28" width="16" height="16" rx="4" fill="#1FB39A"/>`),
      h: ['Peso longe do meio pesa mais.', 'Peso × distância precisa ser igual dos dois lados.', 'Ex.: 2 kg na casa 2 = 4. Do outro lado: 1 kg na casa 4 = 4.'],
      run: A => {
        const R = [{ L: [[2, 2]], T: [1, 2, 4] }, { L: [[3, 4]], T: [1, 2, 3, 4] }, { L: [[4, 1], [1, 4]], T: [1, 2, 2, 3] }];
        A.rounds(R.length); let r = 0, placed = {}, ang = 0, chk = null;
        const COL = { 1: '#1FB39A', 2: '#3E8EF7', 3: '#E07A3F', 4: '#8E6CEF' };
        const blk = (kg, x) => { const s = 22 + kg * 6; return `<g transform="translate(${x} 0)"><rect x="${-s / 2}" y="${-s - 8}" width="${s}" height="${s}" rx="6" fill="${COL[kg]}" stroke="#1E2944" stroke-width="3"/><text y="${-s / 2 - 1}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="16" fill="#fff">${kg}kg</text></g>`; };
        A.st.innerHTML = `<div class="pic" id="pp"><svg viewBox="0 0 600 330" id="sv"></svg></div><div class="tray" id="tr" style="margin-top:10px"></div>`;
        const pp = q('#pp', A.st), sv = q('#sv', A.st), tr = q('#tr', A.st);
        for (let i = 1; i <= 4; i++) pp.appendChild(el(`<div class="drop" data-drop data-p="${i}" style="left:${(300 + i * 60) / 6}%;top:${150 / 330 * 100}%">${i}</div>`));
        const torque = () => R[r].L.reduce((s, [kg, p]) => s + kg * p, 0) - Object.entries(placed).reduce((s, [p, kg]) => s + kg * p, 0);
        const draw = () => {
          let left = R[r].L.map(([kg, p]) => blk(kg, -p * 60)).join(''), right = Object.entries(placed).map(([p, kg]) => `<g class="pb" data-p="${p}" style="cursor:pointer">${blk(kg, p * 60)}</g>`).join('');
          let ticks = ''; for (let i = -4; i <= 4; i++) if (i) ticks += `<circle cx="${i * 60}" cy="4" r="4" fill="#1E2944" opacity=".35"/><text x="${i * 60}" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="#5A6684">${Math.abs(i)}</text>`;
          sv.innerHTML = `<rect x="0" y="290" width="600" height="40" fill="#DDF5EF"/><path d="M300 240l-34 52h68z" fill="#FFC93C" stroke="#1E2944" stroke-width="4" stroke-linejoin="round"/><g transform="translate(300 236) rotate(${ang})"><rect x="-270" y="-8" width="540" height="16" rx="8" fill="#E07A3F" stroke="#1E2944" stroke-width="3"/>${ticks}${left}${right}</g>`;
          qa('.pb', sv).forEach(g => g.onclick = () => { const p = g.dataset.p, kg = placed[p]; delete placed[p]; addChip(kg); sfx('del'); });
        };
        const addChip = kg => { const c = el(`<div class="chip"><svg viewBox="0 0 60 50">${blk(kg, 30).replace('translate(30 0)', 'translate(30 50)')}</svg></div>`); c._kg = kg; tr.appendChild(c); };
        const setR = () => { placed = {}; tr.innerHTML = ''; R[r].T.forEach(addChip); A.say(r === 0 ? 'Arraste pesos para o lado direito até a gangorra ficar reta.' : 'Equilibre de novo!'); chk = SCI.holdCheck(A, () => Object.keys(placed).length && torque() === 0 && Math.abs(ang) < .5, () => { A.step('Equilibrou! Peso × distância igual dos dois lados.', () => { r++; setR(); }, 1500); }, .5); };
        SCI.drag(A, A.st, (c, d) => { if (!d.dataset.p) return false; const p = d.dataset.p; if (placed[p]) { tr.appendChild(c); addChip(placed[p]); } placed[p] = c._kg; c.remove(); sfx('place'); return true; });
        A.loop(dt => { const t = clamp(torque() * 1.4, -12, 12); ang += (-t - ang) * Math.min(1, dt * 4); draw(); chk && chk(dt); });
        setR();
      }
    },
    {
      id: 'atrito', t: 'Empurre a caixa', ico: () => ico(`<rect x="0" y="62" width="120" height="22" fill="#CFE9FF"/><rect x="30" y="30" width="34" height="32" rx="4" fill="#E0A76B" stroke="#1E2944" stroke-width="3"/><path d="M70 46h34M96 38l8 8-8 8" stroke="#1E2944" stroke-width="3" fill="none"/>`),
      h: ['No gelo quase não tem atrito: a caixa escorrega longe.', 'Na areia o atrito é grande: precisa de muita força.', 'Passou? Use menos força. Faltou? Use mais.'],
      run: A => {
        const S = [{ n: 'gelo', mu: .05, z: [6, 7.5], c: '#CFE9FF', t: '#9CCBF2' }, { n: 'madeira', mu: .2, z: [6, 7.5], c: '#E9C79A', t: '#C99A62' }, { n: 'areia', mu: .5, z: [3, 4.5], c: '#F4E2B5', t: '#D9BD7A' }];
        A.rounds(3); let r = 0, x = 0, v = 0, moving = false, tries = 0;
        A.st.innerHTML = `<svg viewBox="0 0 600 220" id="sv" class="big"></svg><div class="ctl" style="margin-top:10px"><label><span>Força do empurrão <output id="fo"></output></span><input type="range" id="f" min="1" max="10" step=".1" value="5"></label><button class="ibtn primary" id="go" style="align-self:center;padding:0 30px">Empurrar!</button></div>`;
        const sv = q('#sv', A.st), fi = q('#f', A.st), PX = 52, X0 = 40;
        const draw = () => {
          const s = S[r]; let tex = ''; for (let i = 0; i < 40; i++) tex += s.n === 'areia' ? `<circle cx="${(i * 47) % 600}" cy="${168 + (i * 13) % 40}" r="2" fill="${s.t}"/>` : s.n === 'madeira' ? `<path d="M${i * 60} 160v60" stroke="${s.t}" stroke-width="2"/>` : `<path d="M${(i * 53) % 600} ${170 + (i * 17) % 40}l16 -6" stroke="#fff" stroke-width="3" opacity=".8"/>`;
          const bx = X0 + x * PX;
          sv.innerHTML = `<rect x="0" y="160" width="600" height="60" fill="${s.c}"/>${tex}<rect x="${X0 + s.z[0] * PX}" y="40" width="${(s.z[1] - s.z[0]) * PX}" height="120" fill="#1FB36B" opacity=".15"/><path d="M${X0 + s.z[0] * PX} 40v120M${X0 + s.z[1] * PX} 40v120" stroke="#1FB36B" stroke-width="3" stroke-dasharray="6 6"/><text x="${X0 + (s.z[0] + s.z[1]) / 2 * PX}" y="32" text-anchor="middle" font-size="26">🚩</text>${[0, 2, 4, 6, 8, 10].map(m => `<text x="${X0 + m * PX}" y="214" text-anchor="middle" font-size="13" font-weight="800" fill="#5A6684">${m} m</text>`).join('')}<g transform="translate(${bx} 160)"><rect x="-30" y="-56" width="60" height="56" rx="6" fill="#E0A76B" stroke="#1E2944" stroke-width="3.5"/><path d="M-30 -56l60 56M30 -56l-60 56" stroke="#B9824A" stroke-width="3"/></g>${!moving && x === 0 ? `<text x="${bx - 52}" y="130" font-size="34">🫸</text>` : ''}`;
        };
        const setR = () => { x = 0; v = 0; moving = false; tries = 0; A.say(`Chão de ${S[r].n}! Empurre a caixa até a bandeira.`); draw(); };
        q('#go', A.st).onclick = () => { if (moving) return; x = 0; v = fi.value * .8; moving = true; tries++; sfx('click'); };
        fi.oninput = () => q('#fo', A.st).textContent = (+fi.value).toFixed(1);
        fi.oninput();
        A.loop(dt => {
          if (moving) {
            v -= S[r].mu * 9.8 * dt; if (v <= 0) { v = 0; moving = false;
              const s = S[r]; if (x >= s.z[0] && x <= s.z[1]) { A.step(['No gelo, pouca força já vai longe!', 'Madeira tem mais atrito que gelo.', 'Areia segura muito: precisa de força!'][r], () => { r++; setR(); }, 1600); }
              else { A.say(x > s.z[1] ? 'Passou! Tente com menos força.' : 'Faltou! Tente com mais força.', 'oops'); A.later(() => { if (!moving) { x = 0; draw(); } }, 1200); }
            }
            x += v * dt; if (x > 10.6) { x = 10.6; v = 0; }
          }
          draw();
        });
        setR();
      }
    },
    {
      id: 'imas', t: 'Ímãs: gruda ou empurra?', ico: () => `<svg viewBox="0 0 330 80">${magnet(5, 40, 'S', 150)}${magnet(170, 40, 'S', 150)}</svg>`,
      h: ['Polos diferentes (N e S) se atraem.', 'Polos iguais (N e N, S e S) se empurram.'],
      run: A => {
        const R = shuffle([['S', 'S'], ['S', 'N'], ['N', 'S'], ['N', 'N']]).map(([a, b]) => {
          const att = a === b; // polos de frente diferentes = atraem
          return { say: 'Olhe os polos que estão de frente. O que vai acontecer?', v: magnetsSVG(a, b), o: ['🧲➡️⬅️<small>Atraem</small>', '⬅️🧲➡️<small>Se repelem</small>'], a: att ? 0 : 1, why: att ? 'Polos diferentes se atraem!' : 'Polos iguais se empurram!', after: vis => { vis.innerHTML = magnetsSVG(a, b, true); return 900; } };
        });
        E.pick(A, { rounds: R, keep: true }, () => A.win());
      }
    },
    {
      id: 'ima2', t: 'O ímã puxa?', ico: () => emo('🧲', 56),
      say: 'O ímã puxa ou não puxa? Arraste.', h: ['Ímã puxa coisas de ferro e aço.', 'Alumínio, madeira e plástico o ímã não puxa.'],
      run: A => E.sort(A, {
        bins: [{ k: 'y', h: '<span class="em">🧲</span>Puxa' }, { k: 'n', h: '<span class="em">🚫</span>Não puxa' }],
        items: [['📎', 'Clipe', 'y'], ['🔩', 'Parafuso', 'y'], ['✂️', 'Tesoura', 'y'], ['📌', 'Tachinha', 'y'], ['🪵', 'Madeira', 'n'], ['✏️', 'Lápis', 'n'], ['🧸', 'Pelúcia', 'n'], ['🍃', 'Folha', 'n'], ['🧽', 'Esponja', 'n']].map(([e, t, k]) => ({ h: D.em(e, t), k }))
      }, () => A.win())
    },
    {
      id: 'laser', t: 'Raio de luz no espelho', ico: () => ico(`<rect width="120" height="84" fill="#14213D" rx="10"/><path d="M10 70H60L100 20" stroke="#FF4D6D" stroke-width="4"/><path d="M48 82l24 -24" stroke="#C8E3FF" stroke-width="6"/><circle cx="100" cy="20" r="9" fill="#FFC93C"/>`),
      h: ['A luz bate no espelho e volta com o mesmo ângulo.', 'Gire devagar e veja para onde o raio vai.'],
      run: A => {
        const R = [{ L: [40, 300], M: [300, 300], T: [300, 60] }, { L: [40, 300], M: [320, 300], T: [80, 70] }, { L: [40, 200], M: [320, 200], T: [560, 50] }];
        A.rounds(3); let r = 0, chk = null;
        A.st.innerHTML = `<svg viewBox="0 0 600 360" id="sv" class="big" style="background:#14213D;border-radius:18px"></svg><div class="ctl" style="margin-top:10px"><label><span>Girar o espelho <output id="ao"></output></span><input type="range" id="a" min="0" max="180" value="90"></label></div>`;
        const sv = q('#sv', A.st), ai = q('#a', A.st);
        let hitNow = false;
        const draw = () => {
          const { L, M, T } = R[r], th = ai.value * Math.PI / 180, md = [Math.cos(th), -Math.sin(th)], n = [-md[1], md[0]];
          const d = [1, 0], dn = d[0] * n[0] + d[1] * n[1], rf = [d[0] - 2 * dn * n[0], d[1] - 2 * dn * n[1]];
          // raio refletido até a borda
          let tEnd = 2000; [[0, 600, 0], [1, 360, 0]].forEach(([ax, max]) => { const v = rf[ax], p = M[ax]; if (v > 1e-6) tEnd = Math.min(tEnd, (max - p) / v); if (v < -1e-6) tEnd = Math.min(tEnd, (0 - p) / v); });
          const tx = T[0] - M[0], ty = T[1] - M[1], tp = tx * rf[0] + ty * rf[1], dist = Math.abs(tx * rf[1] - ty * rf[0]); hitNow = tp > 0 && dist < 22;
          const end = hitNow ? [M[0] + rf[0] * tp, M[1] + rf[1] * tp] : [M[0] + rf[0] * tEnd, M[1] + rf[1] * tEnd];
          const back = Math.abs(dn) < .05; // espelho de lado: luz passa
          sv.innerHTML = `${D.stars(600, 360, 30, 3)}<g transform="translate(${T[0]} ${T[1]})"><circle r="28" fill="${hitNow ? '#FFE680' : '#FFC93C'}" opacity="${hitNow ? .5 : .2}"/><circle r="18" fill="#FFC93C" stroke="#fff" stroke-width="3"/><circle r="8" fill="#E5484D"/></g>
            <rect x="${L[0] - 30}" y="${L[1] - 14}" width="40" height="28" rx="6" fill="#5A6684" stroke="#C8D3E3" stroke-width="2"/>
            <line x1="${L[0] + 10}" y1="${L[1]}" x2="${M[0]}" y2="${M[1]}" stroke="#FF4D6D" stroke-width="5" stroke-linecap="round"/>
            ${back ? '' : `<line x1="${M[0]}" y1="${M[1]}" x2="${end[0]}" y2="${end[1]}" stroke="#FF4D6D" stroke-width="5" stroke-linecap="round"/>`}
            <line x1="${M[0] - md[0] * 46}" y1="${M[1] - md[1] * 46}" x2="${M[0] + md[0] * 46}" y2="${M[1] + md[1] * 46}" stroke="#C8E3FF" stroke-width="10" stroke-linecap="round"/><line x1="${M[0] - md[0] * 46 + n[0] * 6}" y1="${M[1] - md[1] * 46 + n[1] * 6}" x2="${M[0] + md[0] * 46 + n[0] * 6}" y2="${M[1] + md[1] * 46 + n[1] * 6}" stroke="#7D889B" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
          q('#ao', A.st).textContent = ai.value + '°';
        };
        const setR = () => { ai.value = r === 2 ? 20 : 90; A.say(['Gire o espelho para a luz acertar o alvo!', 'Agora o alvo mudou de lugar.', 'Último: mire lá no canto!'][r]); chk = SCI.holdCheck(A, () => hitNow, () => { A.step('Acertou! A luz voltou no mesmo ângulo.', () => { r++; setR(); }, 1400); }, .6); };
        A.loop(dt => { draw(); chk(dt); });
        setR();
      }
    },
    {
      id: 'sombra', t: 'Sombras', ico: () => ico(`<circle cx="22" cy="30" r="12" fill="#FFC93C"/><path d="M22 30L110 8V80z" fill="#FFF6D8"/><rect x="56" y="38" width="10" height="26" rx="3" fill="#1FB39A"/><rect x="104" y="24" width="12" height="54" fill="#5A6684" opacity=".6"/>`),
      h: ['Lanterna perto do boneco = sombra grande.', 'Lanterna longe = sombra pequena.'],
      run: A => {
        const R = [{ h: 220, say: 'Mova a lanterna e deixe a sombra do tamanho da marca!' }, { h: 120, say: 'Agora uma sombra menor!' }, { h: 280, say: 'E agora bem grande!' }];
        A.rounds(3); let r = 0, chk = null, hs = 0;
        A.st.innerHTML = `<svg viewBox="0 0 600 340" id="sv" class="big"></svg><div class="ctl" style="margin-top:10px"><label><span>Lanterna: perto ⟷ longe</span><input type="range" id="x" min="0" max="100" value="50"></label></div>`;
        const sv = q('#sv', A.st), xi = q('#x', A.st), OX = 420, WX = 570, CY = 190, OH = 80;
        A.loop(dt => {
          const lx = 380 - xi.value * 3.2; // 60..380
          hs = OH * (WX - lx) / (OX - lx);
          const T = R[r].h, ok = Math.abs(hs - T) < 14;
          sv.innerHTML = `<rect width="600" height="340" fill="#2A3557" rx="18"/><rect x="${WX}" y="10" width="20" height="320" fill="#E7EEF7"/>
            <path d="M${lx} ${CY}L${WX} ${CY - hs / 2 - 30}V${CY + hs / 2 + 30}z" fill="#FFE680" opacity=".22"/>
            <rect x="${WX - 4}" y="${CY - hs / 2}" width="14" height="${hs}" fill="#1E2944" opacity=".85"/>
            <rect x="${WX - 8}" y="${CY - T / 2}" width="24" height="${T}" fill="none" stroke="${ok ? '#1FB36B' : '#FFC93C'}" stroke-width="4" stroke-dasharray="8 6"/>
            <g transform="translate(${OX} ${CY})"><circle cy="-28" r="12" fill="#1FB39A" stroke="#fff" stroke-width="2"/><rect x="-10" y="-16" width="20" height="40" rx="6" fill="#1FB39A" stroke="#fff" stroke-width="2"/></g>
            <g transform="translate(${lx} ${CY})"><rect x="-44" y="-12" width="40" height="24" rx="6" fill="#5A6684" stroke="#fff" stroke-width="2"/><path d="M-6 -16h12v32h-12z" fill="#FFC93C"/></g>`;
          chk && chk(dt);
        });
        const setR = () => { xi.value = [60, 20, 70][r]; A.say(R[r].say); // começa sempre longe da marca (antes a 2ª rodada já começava certa e passava sozinha)
          chk = SCI.holdCheck(A, () => Math.abs(hs - R[r].h) < 14, () => { A.step(r === 1 ? 'Longe = sombra pequena!' : 'Perto = sombra grande!', () => { r++; setR(); }, 1400); }, .8); };
        setR();
      }
    },
    {
      id: 'som', t: 'Som: grave e agudo', ico: () => ico(`<path d="M6 42q10 -30 20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#3E8EF7" stroke-width="4"/>`),
      h: ['Ondas apertadinhas = som agudo (fino).', 'Ondas largas = som grave (grosso).', 'Onda alta = som forte. Onda baixa = som fraco.'],
      run: A => {
        const R = [{ f: 2, a: .8, say: 'Faça um som GRAVE igual à onda pontilhada.' }, { f: 7, a: .8, say: 'Agora um som AGUDO!' }, { f: 4, a: .35, say: 'Agora um som médio e FRACO (baixinho).' }];
        A.rounds(3); let r = 0, chk = null;
        A.st.innerHTML = `<svg viewBox="0 0 600 260" id="sv" class="big" style="background:#14213D;border-radius:18px"></svg><div class="ctl" style="margin-top:10px"><label><span>🐘 grave ⟷ agudo 🐦</span><input type="range" id="f" min="1" max="8" step=".1" value="4"></label><label><span>🔈 fraco ⟷ forte 🔊</span><input type="range" id="a" min=".15" max="1" step=".05" value=".8"></label><button class="ibtn" id="pl" style="align-self:center">🔊 Ouvir</button></div>`;
        const sv = q('#sv', A.st), fi = q('#f', A.st), ai = q('#a', A.st);
        const wave = (f, a, ph) => { let d = ''; for (let x = 0; x <= 600; x += 4) { const y = 130 - a * 100 * Math.sin(2 * Math.PI * f * x / 600 + ph); d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1); } return d; };
        const beep = () => tone(110 * Math.pow(2, (+fi.value - 1) * .6), .35, 'sine', .25 * ai.value);
        q('#pl', A.st).onclick = beep; fi.onchange = beep; ai.onchange = beep;
        let ph = 0;
        A.loop(dt => {
          ph -= dt * 3; const T = R[r], f = +fi.value, a = r < 2 ? .8 : +ai.value;
          sv.innerHTML = `<path d="M0 130H600" stroke="#33507F" stroke-width="2"/><path d="${wave(T.f, T.a, ph)}" fill="none" stroke="#FFC93C" stroke-width="4" stroke-dasharray="8 7" opacity=".8"/><path d="${wave(f, a, ph)}" fill="none" stroke="#4CC9F0" stroke-width="5"/>`;
          chk && chk(dt);
        });
        const setR = () => { fi.value = 4; ai.value = .8; ai.closest('label').style.display = r < 2 ? 'none' : ''; A.say(R[r].say); chk = SCI.holdCheck(A, () => Math.abs(+fi.value - R[r].f) < .3 && (r < 2 || Math.abs(+ai.value - R[r].a) < .1), () => { beep(); A.step(['Grave: ondas largas.', 'Agudo: ondas apertadas.', 'Fraco: onda baixinha.'][r], () => { r++; setR(); }, 1400); }, .6); };
        setR();
      }
    },
    {
      id: 'flutua', t: 'Flutua ou afunda?', ico: () => ico(`<rect y="40" width="120" height="44" fill="#9FD3FF"/><text x="30" y="46" font-size="30">🦆</text><text x="70" y="80" font-size="26">🪨</text>`),
      say: 'Vai boiar ou afundar? Arraste.', h: ['Coisas leves para o seu tamanho boiam.', 'Gelo boia! Metal e pedra afundam.'],
      run: A => E.sort(A, {
        bins: [{ k: 'f', h: `<svg viewBox="0 0 50 40"><rect y="16" width="50" height="24" rx="4" fill="#9FD3FF"/><circle cx="25" cy="16" r="8" fill="#FFC93C"/></svg>Flutua` }, { k: 'a', h: `<svg viewBox="0 0 50 40"><rect y="6" width="50" height="34" rx="4" fill="#9FD3FF"/><circle cx="25" cy="32" r="7" fill="#5A6684"/></svg>Afunda` }],
        items: [['🪵', 'Madeira', 'f'], ['🍎', 'Maçã', 'f'], ['🧊', 'Gelo', 'f', 'Gelo é menos denso que a água: boia!'], ['🦆', 'Patinho', 'f'], ['🎾', 'Bolinha', 'f'], ['🪨', 'Pedra', 'a'], ['🔑', 'Chave', 'a'], ['🪙', 'Moeda', 'a'], ['⚓', 'Âncora', 'a'], ['🔩', 'Parafuso', 'a']].map(([e, t, k, why]) => ({ h: D.em(e, t), k, why }))
      }, () => A.win())
    },
    {
      id: 'energia', t: 'Energia se transforma', ico: () => emo('⚡', 56),
      say: 'Ligue cada coisa ao que ela faz com a energia.', h: ['Painel solar pega luz e faz eletricidade.', 'Lanterna usa a energia da pilha para fazer luz.'],
      run: A => E.match(A, { pairs: [
        { a: D.em('🔆') + ' Painel solar', b: '<span class="em">☀️➜⚡</span> Luz vira eletricidade' },
        { a: D.em('🌀') + ' Ventilador', b: '<span class="em">⚡➜💨</span> Eletricidade vira movimento' },
        { a: D.em('🔦') + ' Lanterna', b: '<span class="em">🔋➜💡</span> Pilha vira luz' },
        { a: D.em('🌬️') + ' Cata-vento gigante', b: '<span class="em">💨➜⚡</span> Vento vira eletricidade' },
        { a: D.em('🔥') + ' Fogueira', b: '<span class="em">🪵➜🌡️</span> Madeira vira calor e luz' }] }, () => A.win())
    },
    {
      id: 'queda', t: 'Quem cai primeiro?', ico: () => ico(`<text x="22" y="40" font-size="30">🪶</text><text x="66" y="40" font-size="30">🔨</text><rect y="70" width="120" height="14" fill="#C5C9D1"/>`),
      h: ['Na Terra, o ar segura a pena.', 'Sem ar, tudo cai junto!', 'Planeta com mais gravidade puxa mais forte.'],
      run: A => {
        const scene = (sky, ground, tH, tF, label) => `<svg viewBox="0 0 400 260" style="max-width:520px">${sky}<rect y="220" width="400" height="40" fill="${ground}"/><text x="20" y="34" font-family="Baloo 2" font-weight="800" font-size="22" fill="#fff">${label}</text><g><text x="130" y="100" font-size="44">🔨</text>${tH ? `<animateTransform attributeName="transform" type="translate" from="0 0" to="0 120" dur="${tH}s" fill="freeze" calcMode="spline" keySplines=".5 0 1 1"/>` : ''}</g><g><text x="230" y="100" font-size="44">🪶</text>${tF ? `<animateTransform attributeName="transform" type="translate" from="0 0" to="0 120" dur="${tF}s" fill="freeze" calcMode="spline" keySplines="${tF > 2 ? '.2 .2 .8 .8' : '.5 0 1 1'}"/>` : ''}</g></svg>`;
        const earth = (a, b) => scene('<rect width="400" height="260" fill="#8EC8FF"/><circle cx="350" cy="40" r="20" fill="#FFC93C"/>', '#7BC86C', a, b, 'Terra (com ar)');
        const moon = (a, b) => scene(`<rect width="400" height="260" fill="#14213D"/>${D.stars(400, 200, 30, 7)}<g>${D.planet('terra', 340, 50, 22)}</g>`, '#C5C9D1', a, b, 'Lua (sem ar)');
        const opts = ['🔨<small>Martelo</small>', '🪶<small>Pena</small>', '🤝<small>Juntos</small>'];
        const pl = k => `<svg viewBox="-40 -40 80 80" style="max-width:90px">${D.planet(k, 0, 0, 30)}</svg>`;
        E.pick(A, { rounds: [
          { say: 'Na Terra, soltei os dois juntos. Quem chega primeiro no chão?', v: earth(), o: opts, a: 0, keep: true, why: 'O martelo! O ar freia a pena.', after: v => { v.innerHTML = earth(.6, 3); return 3000; } },
          { say: 'E na Lua, onde não tem ar?', v: moon(), o: opts, a: 2, keep: true, why: 'Juntos! Sem ar, nada freia a pena.', after: v => { v.innerHTML = moon(1.4, 1.4); return 1700; } },
          { say: 'Onde o martelo cai mais rápido?', v: `<div class="sci-row" style="font-size:44px">🔨❓</div>`, o: [pl('lua') + '<small>Lua</small>', pl('terra') + '<small>Terra</small>', pl('jupiter') + '<small>Júpiter</small>'], a: 2, why: 'Júpiter! É gigante e puxa muito mais forte.' }] }, () => A.win());
      }
    },
    {
      id: 'pendulo', t: 'Pêndulo', ico: () => ico(`<path d="M20 6h80" stroke="#1E2944" stroke-width="4"/><path d="M60 6L84 64" stroke="#1E2944" stroke-width="2.5"/><circle cx="84" cy="66" r="10" fill="#E07A3F" stroke="#1E2944" stroke-width="3"/>`),
      h: ['Fio comprido balança devagar. Fio curto balança rápido.', 'Experimente mudar o peso: muda alguma coisa?'],
      run: A => {
        const R = [{ L: 1.8, say: 'Ajuste o fio para o seu pêndulo balançar junto com o pontilhado.' }, { L: .6, say: 'Agora o pontilhado ficou rápido!' }];
        A.rounds(3); let r = 0, t = 0, chk = null, asked = false;
        A.st.innerHTML = `<div class="sci-split"><svg viewBox="0 0 400 360" id="sv" class="big"></svg><div class="ctl" id="ctl"><label><span>Comprimento do fio <output id="lo"></output></span><input type="range" id="l" min=".4" max="2.2" step=".05" value="1.2"></label><label><span>Peso da bolinha <output id="mo"></output></span><input type="range" id="m" min="1" max="5" step="1" value="2"></label><div id="qq"></div></div></div>`;
        const sv = q('#sv', A.st), li = q('#l', A.st), mi = q('#m', A.st);
        const pend = (L, ang, col, dash, m) => { const s = 130, x = 200 + Math.sin(ang) * L * s, y = 30 + Math.cos(ang) * L * s, rr = 10 + m * 3; return `<line x1="200" y1="30" x2="${x}" y2="${y}" stroke="${col}" stroke-width="3" ${dash ? 'stroke-dasharray="6 6"' : ''}/><circle cx="${x}" cy="${y}" r="${rr}" fill="${dash ? 'none' : col}" stroke="${dash ? col : '#1E2944'}" stroke-width="3" ${dash ? 'stroke-dasharray="5 5"' : ''}/>`; };
        A.loop(dt => {
          t += dt; const L = +li.value, Lt = r < 2 ? R[r].L : L;
          q('#lo', A.st).textContent = L.toFixed(2) + ' m'; q('#mo', A.st).textContent = mi.value + ' kg';
          const w = Lx => Math.sqrt(9.8 / Lx), a0 = .45;
          sv.innerHTML = `<rect x="80" y="18" width="240" height="12" rx="6" fill="#5A6684"/>${r < 2 ? pend(Lt, a0 * Math.cos(w(Lt) * t), '#8E6CEF', true, 2) : ''}${pend(L, a0 * Math.cos(w(L) * t), '#E07A3F', false, +mi.value)}`;
          chk && chk(dt);
        });
        const setR = () => {
          t = 0;
          if (r < 2) { A.say(R[r].say); chk = SCI.holdCheck(A, () => Math.abs(+li.value - R[r].L) < .08, () => { A.step(r ? 'Fio curto: balanço rápido!' : 'Fio comprido: balanço lento!', () => { r++; setR(); }, 1400); }, 1.2); return; }
          chk = null; A.say('Mude o peso e observe. O peso muda a rapidez do balanço?');
          const qq = q('#qq', A.st); qq.innerHTML = `<div class="sci-opts" style="grid-template-columns:1fr 1fr"><button class="sci-opt" data-v="1">Sim</button><button class="sci-opt" data-v="0">Não</button></div>`;
          qa('.sci-opt', qq).forEach(b => b.onclick = () => { if (b.dataset.v === '0') { b.classList.add('ok'); A.good('Isso! Só o comprimento do fio muda o ritmo.'); } else { b.classList.add('no'); A.bad('Olhe de novo: mude só o peso e veja o ritmo.'); } });
        };
        setR();
      }
    }
  ]
});
})();
