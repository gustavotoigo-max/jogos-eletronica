/* Oficina Faísca — Máquinas: Pressão (macaco hidráulico, máquina a vapor, pressão da água) */
(function () {
"use strict";
const { q, qa, clamp, shuffle, pick } = SCI;
const { ico, INK, gauge, garage, brick } = MAQ;
const f1 = n => (+n).toFixed(1);
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Baloo 2" font-weight="800" font-size="${o.s || 18}" fill="${o.c || INK}">${t}</text>`;

SCI.area({
  id: 'pressao', hub: 'maq', name: 'Pressão', bg: '#E3F1FF',
  icon: () => `<svg viewBox="0 0 120 84"><rect x="14" y="30" width="20" height="44" fill="#FFC93C" stroke="${INK}" stroke-width="2.5"/><rect x="66" y="30" width="44" height="44" fill="#FFC93C" stroke="${INK}" stroke-width="2.5"/><rect x="34" y="62" width="32" height="12" fill="#FFC93C"/><rect x="12" y="22" width="24" height="10" fill="#8C98AD" stroke="${INK}" stroke-width="2"/><rect x="64" y="12" width="48" height="18" fill="#8C98AD" stroke="${INK}" stroke-width="2"/></svg>`,
  art: () => `<svg viewBox="0 0 300 150"><g transform="translate(40 10)">${gauge(70, 70, 54, .66, [[.45, .75, '#1FB36B'], [.8, 1, '#E5484D']])}</g><text x="215" y="110" text-anchor="middle" font-size="70">💨</text></svg>`,
  ex: [
    {
      id: 'macaco', t: 'Macaco hidráulico', ico: () => ico(`<rect x="14" y="40" width="18" height="36" fill="#FFC93C" stroke="${INK}" stroke-width="2.5"/><rect x="60" y="44" width="48" height="32" fill="#FFC93C" stroke="${INK}" stroke-width="2.5"/><rect x="32" y="66" width="28" height="10" fill="#FFC93C"/><text x="84" y="38" text-anchor="middle" font-size="30">🚗</text>`),
      say: 'Você empurra com 20 kg de força. Escolha o pistão grande e bombeie para erguer.',
      h: ['O óleo passa a mesma pressão para os dois lados.', 'Pistão 4 vezes maior = força 4 vezes maior: 20 kg × 4 = 80 kg.', 'Mas o pistão grande sobe só um pouquinho a cada bombada.', 'Faça a conta antes: escolha o menor pistão que aguenta o peso.'],
      run: A => macaco(A)
    },
    {
      id: 'vapor', t: 'Máquina a vapor', ico: () => ico(`<rect x="8" y="40" width="54" height="30" rx="14" fill="#C3CCDA" stroke="${INK}" stroke-width="2.5"/><text x="34" y="84" text-anchor="middle" font-size="18">🔥</text><circle cx="92" cy="48" r="22" fill="none" stroke="#5A6684" stroke-width="6"/><path d="M62 48H88" stroke="${INK}" stroke-width="3"/><text x="40" y="30" font-size="20">💨</text>`),
      say: 'Acenda o fogo, espere a pressão subir e abra a válvula para a máquina levantar o balde.',
      h: ['O fogo ferve a água e o vapor empurra o pistão.', 'Deixe o ponteiro no verde e abra a válvula.', 'Balde pesado precisa de mais pressão: aumente o fogo, mas sem passar do vermelho.'],
      run: A => vapor(A)
    },
    {
      id: 'agua', t: 'Pressão da água', ico: () => ico(`<rect x="34" y="10" width="40" height="66" rx="8" fill="#9FD3FF" stroke="${INK}" stroke-width="2.5"/><path d="M74 30q10 0 14 10M74 50q20 0 28 22M74 66q30 0 40 12" stroke="#3E8EF7" stroke-width="3" fill="none"/>`),
      h: ['Quanto mais fundo, mais água em cima empurrando.', 'Mais fundo = mais pressão.'],
      run: A => SCI.E.pick(A, { rounds: aguaRounds() })
    }
  ]
});

/* ------------------------------------------------------------------ */
/* macaco hidráulico                                                   */
/* ------------------------------------------------------------------ */
function macaco(A) {
  // Cada carga pede um pistão diferente. As bombadas são contadas: pistão pequeno demais não tem força,
  // grande demais sobe devagar e as bombadas acabam. Só o menor pistão que aguenta o peso resolve.
  const PUSH = 20, GOAL = 56, SIZES = [2, 4, 6, 10];
  const CARGAS = { 2: [{ kg: 30, e: '🐕', n: 'o cachorro' }, { kg: 35, e: '🐖', n: 'o porco' }], 4: [{ kg: 60, e: '🐑', n: 'a ovelha' }, { kg: 75, e: '🛵', n: 'a moto' }], 6: [{ kg: 100, e: '🎹', n: 'o piano' }, { kg: 110, e: '🐄', n: 'a vaca' }], 10: [{ kg: 180, e: '🚗', n: 'o carro' }, { kg: 190, e: '🚜', n: 'o trator' }] };
  const need = k => Math.ceil(GOAL / (60 / k) - 1e-9); // bombadas para chegar na bandeira
  const R = shuffle(SIZES).slice(0, 3).map(k => Object.assign({ k, max: need(k) + 1 }, pick(CARGAS[k])));
  A.rounds(R.length);
  let r = 0, ratio = 2, lift = 0, stroke = 0, pumping = 0, warned = false, busy = false, pres = 0, used = 0, tried = false, lift0 = 0;
  MAQ.last = { macaco: { R, get r() { return r; }, get ratio() { return ratio; }, get used() { return used; } } };
  A.st.innerHTML = `<div class="maq-wrap"><svg class="maq-scene" viewBox="0 0 800 420" id="mv"></svg></div>
    <div class="maq-panel"><div class="maq-ctl"><span style="font-weight:800;color:var(--ink2)">Pistão grande:</span><div class="maq-btns" id="sz">${SIZES.map(k => `<button class="ibtn" data-k="${k}">${k}× maior</button>`).join('')}</div></div>
    <div class="maq-ctl" style="justify-content:center"><button class="ibtn primary" id="pump" style="padding:0 40px;font-size:18px">⬇️ Bombear</button><span id="pb" style="font-weight:800;color:var(--ink2);letter-spacing:2px"></span></div></div>`;
  const sv = q('#mv', A.st), BG = garage(800, 420, 380);
  const dots = () => { q('#pb', A.st).textContent = '●'.repeat(R[r].max - used) + '○'.repeat(used); };
  const setK = k => { ratio = k; lift = 0; lift0 = 0; pumping = 0; stroke = 0; used = 0; warned = false; tried = false; qa('#sz button', A.st).forEach(b => b.classList.toggle('on', +b.dataset.k === k)); dots(); sfx('click'); };
  qa('#sz button', A.st).forEach(b => b.onclick = () => { if (!busy) setK(+b.dataset.k); });
  q('#pump', A.st).onclick = () => {
    if (busy || pumping) return;
    if (used >= R[r].max) { A.say('Acabaram as bombadas. Escolha outro pistão!', 'oops'); sfx('bad'); return; }
    pumping = 1; tried = true; used++; lift0 = lift; dots(); sfx('click');
    const force = PUSH * ratio;
    if (force < R[r].kg) { if (!warned) { warned = true; A.bad(`Não subiu! Com o pistão ${ratio}× a força é ${force} kg, e ${R[r].n} pesa ${R[r].kg} kg.`); } else sfx('bad'); }
  };
  const draw = () => {
    const ok = PUSH * ratio >= R[r].kg;
    const sx = 150, sw = 34, bw = Math.round(34 * Math.sqrt(ratio) * 1.15), bx = 520, top = 170, bot = 360;
    const sp = 200 + stroke * 50; // topo do óleo no cilindro pequeno
    const bp = 250 - lift; // topo do óleo no grande
    const oil = 'url(#oil)';
    let s = BG;
    s += `<path d="M${bx - 120} ${220 - GOAL}H${bx + 140}" stroke="#1FB36B" stroke-width="4" stroke-dasharray="10 8"/><text x="${bx + 146}" y="${220 - GOAL + 8}" font-size="24">🚩</text>`;
    // óleo e cilindros
    s += `<rect x="${sx - sw / 2}" y="${sp}" width="${sw}" height="${bot - sp}" fill="${oil}"/><rect x="${sx + sw / 2 - 2}" y="${bot - 26}" width="${bx - sx - bw / 2 - sw / 2 + 4}" height="26" fill="${oil}"/><rect x="${bx - bw / 2}" y="${bp}" width="${bw}" height="${bot - bp}" fill="${oil}"/>`;
    s += `<path d="M${sx - sw / 2} ${top}V${bot}H${bx - bw / 2}V${top + 40}M${sx + sw / 2} ${top}V${bot - 26}H${bx - bw / 2}" fill="none" stroke="${INK}" stroke-width="4"/><path d="M${bx + bw / 2} ${top + 40}V${bot}H${bx - bw / 2}" fill="none" stroke="${INK}" stroke-width="4"/>`;
    if (stroke > 0 && PUSH * ratio >= R[r].kg) s += `<path d="M${sx + sw / 2 + 6} ${bot - 13}H${bx - bw / 2 - 6}" stroke="#fff" stroke-width="4" stroke-dasharray="10 14" stroke-dashoffset="${f1(-stroke * 120)}" opacity=".8"/>`;
    // pistões
    s += `<rect x="${sx - sw / 2 + 2}" y="${sp - 16}" width="${sw - 4}" height="16" fill="url(#metal)" stroke="${INK}" stroke-width="3"/><path d="M${sx} ${sp - 16}V${sp - 70}" stroke="${INK}" stroke-width="6"/>`;
    s += `<path d="M70 ${sp - 110}L${sx + 90} ${sp - 50}" stroke="#5A6684" stroke-width="10" stroke-linecap="round"/><circle cx="${sx}" cy="${sp - 70}" r="6" fill="${INK}"/><text x="${sx + 108}" y="${sp - 40}" font-size="34">✋</text>${T(sx + 108, sp - 82, PUSH + ' kg', { c: '#3E8EF7', s: 16 })}`;
    s += `<rect x="${bx - bw / 2 + 2}" y="${bp - 22}" width="${bw - 4}" height="22" fill="url(#metal)" stroke="${INK}" stroke-width="3"/><rect x="${bx - 60}" y="${bp - 30}" width="120" height="10" rx="4" fill="#5A6684" stroke="${INK}" stroke-width="2"/>`;
    s += `<text x="${bx}" y="${bp - 36}" text-anchor="middle" font-size="70">${R[r].e}</text>${T(bx, bp - 108, R[r].kg + ' kg', { s: 20 })}`;
    // manômetros: mesma pressão nos dois lados
    s += `<g transform="translate(${(sx + bx) / 2 - 20} 300)">${gauge(0, 0, 34, pres)}${T(0, 52, 'pressão', { s: 14, c: '#5A6684' })}</g>`;
    s += tried ? T(bx, 400 + 14, `força: ${PUSH * ratio} kg`, { c: ok ? '#1FB36B' : '#E5484D', s: 18 }) : T(bx, 400 + 14, `força: ${PUSH} kg × ${ratio} = ?`, { s: 18 });
    sv.innerHTML = s;
  };
  const setR = () => {
    const c = R[r]; setK(pick(SIZES.filter(k => k !== c.k))); busy = false; // começa num pistão que não é a resposta
    A.say(r === 0 ? `Erga ${c.n} (${c.kg} kg) até a bandeira com até ${c.max} bombadas. Qual pistão? Faça a conta antes!` : `Agora ${c.n}: ${c.kg} kg, até ${c.max} bombadas. Qual pistão?`);
  };
  A.loop(dt => {
    if (pumping) {
      pumping += dt * 3.2;
      const ok = PUSH * ratio >= R[r].kg, fim = pumping >= 2;
      stroke = fim ? 0 : ok ? pumping - 1 : Math.min(.25, pumping - 1);
      // cada bombada ergue sempre 60/pistão, em qualquer computador (não depende da velocidade da tela)
      if (ok) lift = Math.min(GOAL, lift0 + (fim ? 1 : pumping - 1) * 60 / ratio);
      if (fim) pumping = 0;
      pres = clamp(R[r].kg / (ratio * 70), 0, 1) * (stroke > 0 ? 1 : .8);
      if (ok && lift >= GOAL && !busy) { busy = true; A.step(`Subiu! Pistão ${ratio}× maior: força de ${PUSH} × ${ratio} = ${PUSH * ratio} kg.`, () => { r++; setR(); }, 2200); }
      // força de sobra, mas o pistão é grande demais: as bombadas acabam antes da bandeira
      else if (fim && ok && used >= R[r].max && !busy && !warned) { warned = true; A.bad(`Acabaram as bombadas! O pistão ${ratio}× tem força de sobra, mas sobe devagar. Tente um menor.`); }
    } else pres += (R[r].kg / (ratio * 70) * (lift > 0 ? .8 : 0) - pres) * Math.min(1, dt * 3);
    draw();
  });
  setR();
}

/* ------------------------------------------------------------------ */
/* máquina a vapor                                                     */
/* ------------------------------------------------------------------ */
function vapor(A) {
  const R = [{ w: .45, kg: '10 kg', e: '🪨' }, { w: .7, kg: '30 kg', e: '🪨🪨' }];
  A.rounds(R.length);
  let r = 0, fire = 0, open = false, P = 0, th = 0, L = 0, busy = false, vent = 0, ventWarn = false, t = 0;
  const L0 = 250, Lmin = 60;
  A.st.innerHTML = `<div class="maq-wrap"><svg class="maq-scene" viewBox="0 0 800 420" id="vv"></svg></div>
    <div class="maq-panel"><div class="maq-ctl"><label class="maq-spd" style="font-size:16px;font-weight:800;color:var(--ink2)"><span>🔥 Fogo</span><input type="range" id="fire" min="0" max="100" value="0"></label></div>
    <div class="maq-ctl" style="justify-content:center"><button class="ibtn" id="valve" style="padding:0 30px;font-size:17px"></button></div></div>`;
  const sv = q('#vv', A.st), fi = q('#fire', A.st), vb = q('#valve', A.st), BG = brick(800, 420, 390);
  const setOpen = v => { open = v; vb.innerHTML = v ? '🔴 Fechar válvula' : '🟢 Abrir válvula'; vb.className = 'ibtn ' + (v ? 'stop' : 'go'); };
  setOpen(false);
  vb.onclick = () => { sfx('click'); setOpen(!open); };
  fi.oninput = () => { fire = fi.value / 100; };
  const draw = () => {
    const cx = 610, cy = 230, FR = 84, cr = 30, rx = 520; // volante e manivela
    const px = cx + cr * Math.cos(th), py = cy + cr * Math.sin(th);
    const rodL = 150, pistX = px - Math.sqrt(rodL * rodL - (py - cy) * (py - cy)); // posição do pistão
    let s = BG;
    // caldeira e fogo
    s += `<rect x="70" y="120" width="26" height="96" fill="#5A6684" stroke="${INK}" stroke-width="3"/>${[0, 1, 2, 3].map(i => { const k = ((t * .5 + i / 4) % 1); return fire > .05 ? `<circle cx="${f1(83 + k * 50)}" cy="${f1(110 - k * 100)}" r="${f1(8 + k * 22)}" fill="#8C98AD" opacity="${f1((1 - k) * .55 * fire)}"/>` : ''; }).join('')}<rect x="40" y="210" width="250" height="110" rx="50" fill="url(#boil)" stroke="${INK}" stroke-width="4"/>${[90, 160, 230].map(x => `<circle cx="${x}" cy="226" r="3" fill="#5A6684"/><circle cx="${x}" cy="304" r="3" fill="#5A6684"/>`).join('')}<path d="M60 265H270" stroke="#8C98AD" stroke-width="3"/><rect x="60" y="320" width="210" height="70" fill="#5A6684" stroke="${INK}" stroke-width="3"/>`;
    for (let i = 0; i < 5; i++) { const h = fire * (40 + 10 * Math.sin(t * 9 + i * 2)); if (h > 2) s += `<path d="M${80 + i * 40} 384q-14 ${-h * .5} 0 ${-h}q14 ${h * .5} 0 ${h}z" fill="${i % 2 ? '#FF8A3D' : '#FFC93C'}"/>`; }
    s += `<g transform="translate(160 170)">${gauge(0, 0, 38, P / 120, [[.42, .75, '#1FB36B'], [.79, 1, '#E5484D']])}</g><path d="M160 196V210" stroke="${INK}" stroke-width="5"/>`;
    // válvula de segurança
    s += `<rect x="248" y="186" width="16" height="26" fill="#8C98AD" stroke="${INK}" stroke-width="3"/>${vent > 0 ? `<g opacity="${clamp(vent, 0, 1)}">${[0, 1, 2].map(i => `<circle cx="${256 + i * 6}" cy="${172 - i * 16 - (t * 40 % 16)}" r="${10 + i * 5}" fill="#fff" stroke="#C3CCDA" stroke-width="2"/>`).join('')}</g>` : ''}`;
    // cano até o cilindro, com a válvula
    s += `<path d="M290 236H320V200H380" fill="none" stroke="#8C98AD" stroke-width="12"/><g transform="translate(330 200)"><circle r="16" fill="${open ? '#1FB36B' : '#E5484D'}" stroke="${INK}" stroke-width="3"/><path d="${open ? 'M-10 0H10' : 'M0 -10V10'}" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;
    // cilindro e pistão
    s += `<rect x="380" y="180" width="150" height="70" rx="8" fill="#DDE4EE" stroke="${INK}" stroke-width="4"/>`;
    const pp = clamp(pistX, 400, 520);
    s += `<rect x="384" y="184" width="${pp - 384}" height="62" fill="${open && P > 5 ? '#FFFFFF' : '#EEF2F8'}"/>${open && P > 5 ? `<text x="${(384 + pp) / 2}" y="222" text-anchor="middle" font-size="22">💨</text>` : ''}<rect x="${pp - 10}" y="184" width="16" height="62" fill="#8C98AD" stroke="${INK}" stroke-width="3"/><path d="M${pp + 6} 215H${pistX + 20}" stroke="${INK}" stroke-width="8"/>`;
    // biela e volante
    s += `<path d="M${pistX + 20} 215L${px} ${py}" stroke="#5A6684" stroke-width="9" stroke-linecap="round"/>`;
    s += `<path d="M${cx} ${cy}L${cx - 40} 390M${cx} ${cy}L${cx + 40} 390" stroke="#8C98AD" stroke-width="10" stroke-linecap="round"/>`;
    s += `<g transform="translate(${cx} ${cy}) rotate(${th * 180 / Math.PI})"><circle r="${FR}" fill="none" stroke="#3A4256" stroke-width="14"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 0L${FR * Math.cos(i * Math.PI / 3)} ${FR * Math.sin(i * Math.PI / 3)}" stroke="#5A6684" stroke-width="7"/>`).join('')}<circle r="20" fill="#E0A76B" stroke="${INK}" stroke-width="3"/></g><circle cx="${px}" cy="${py}" r="7" fill="${INK}"/>`;
    // corda e balde
    const sx = 716, sy = 50, ly = sy + L;
    s += `<path d="M${cx} ${cy - 20}L${sx} ${sy - 14}M${sx + 14} ${sy}V${ly}" stroke="#8A5A2B" stroke-width="3.5" fill="none"/><path d="M${sx} ${sy}V390" stroke="#8C98AD" stroke-width="6"/><circle cx="${sx}" cy="${sy}" r="14" fill="#C3CCDA" stroke="${INK}" stroke-width="3"/>`;
    s += `<path d="M${sx - 30} ${sy + Lmin + 24}H${sx + 50}" stroke="#1FB36B" stroke-width="4" stroke-dasharray="10 8"/><text x="${sx - 60}" y="${sy + Lmin + 32}" font-size="22">🚩</text>`;
    s += `<g transform="translate(${sx + 14} ${ly})"><path d="M-22 6L-18 50H18L22 6z" fill="#8C98AD" stroke="${INK}" stroke-width="3"/><path d="M-22 6Q0 -14 22 6" fill="none" stroke="${INK}" stroke-width="2.5"/><text y="34" text-anchor="middle" font-size="16">${R[r].e}</text>${T(0, 66, R[r].kg, { s: 15 })}</g>`;
    sv.innerHTML = s;
  };
  const setR = () => { L = L0; busy = false; A.say(r === 0 ? 'Acenda o fogo 🔥 e abra a válvula quando o ponteiro chegar no verde.' : 'Agora o balde está mais pesado. Precisa de mais pressão!'); };
  A.loop(dt => {
    t += dt;
    const use = open ? .22 * P : 0;
    P += (fire * 26 - use - .03 * P) * dt;
    vent = Math.max(0, vent - dt * 1.5);
    if (P > 100) { P = 100 - dt * 10; vent = 1.2; if (!ventWarn) { ventWarn = true; A.say('Pressão demais! A válvula de segurança soltou vapor. Diminua o fogo.', 'oops'); } }
    P = Math.max(0, P);
    const tq = open ? P / 100 : 0;
    const w = tq > R[r].w ? (tq - R[r].w) * 9 : 0;
    th += w * dt;
    if (w > 0 && !busy) {
      L = Math.max(Lmin, L - w * dt * 22);
      if (L <= Lmin) { busy = true; A.step('Subiu! O vapor com pressão empurra o pistão e gira a roda.', () => { r++; setR(); }, 2200); }
    }
    draw();
  });
  setR();
}

/* ------------------------------------------------------------------ */
/* pressão da água                                                     */
/* ------------------------------------------------------------------ */
function aguaRounds() {
  const bottle = (jets, mark) => `<svg viewBox="0 0 420 260" style="max-width:520px"><rect y="232" width="420" height="28" fill="#DDF5EF"/><rect x="60" y="40" width="80" height="192" rx="14" fill="#9FD3FF" stroke="${INK}" stroke-width="4"/><rect x="62" y="34" width="76" height="16" fill="#F4F9FF"/>${[0, 1, 2].map(i => { const y = 80 + i * 55, d = (jets ? [70, 140, 220][i] : 0); return `<circle cx="140" cy="${y}" r="5" fill="${INK}"/>${jets ? `<path d="M140 ${y}Q${140 + d * .55} ${y} ${140 + d} 232" stroke="#3E8EF7" stroke-width="5" fill="none"/>` : ''}${T(40, y + 6, 'ABC'[i], { s: 20 })}`; }).join('')}${mark || ''}</svg>`;
  const dam = k => { const shapes = [`M30 10H70V150H30z`, `M40 10H60L90 150H10z`, `M10 10H90L60 150H40z`]; return `<svg viewBox="0 0 100 160"><path d="${shapes[k]}" fill="#C3CCDA" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`; };
  // a resposta não mora sempre no 3º botão: a pergunta da garrafa e a fundura de cada bicho são sorteadas
  const far = Math.random() < .5, deep = SCI.shuffle([70, 140, 215]), low = deep.indexOf(215);
  const sea = `<svg viewBox="0 0 420 240" style="max-width:520px"><rect width="420" height="240" fill="#3E8EF7"/><rect width="420" height="30" fill="#F4F9FF"/><path d="M0 30q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="#3E8EF7"/>${[['🐠', 90, deep[0], 'A'], ['🤿', 220, deep[1], 'B'], ['🐙', 340, deep[2], 'C']].map(([e, x, y, l]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="40">${e}</text>${T(x + 34, y - 4, l, { c: '#fff', s: 22 })}`).join('')}</svg>`;
  return [
    { say: 'Uma garrafa cheia de água com 3 furos. ' + (far ? 'De qual furo a água sai mais longe?' : 'De qual furo a água sai mais fraca e cai mais perto?'), v: bottle(false), o: ['A (em cima)', 'B (no meio)', 'C (embaixo)'], keep: 1, a: far ? 2 : 0, why: far ? 'Embaixo! Tem mais água em cima empurrando: mais pressão.' : 'Em cima! Tem pouca água em cima empurrando: pouca pressão.', after: vis => { vis.innerHTML = bottle(true); return 900; } },
    { say: 'Qual é o formato certo para a parede de uma represa?', o: [dam(0), dam(1), dam(2)], a: 1, cols: 3, why: 'Grossa embaixo! Lá no fundo a água empurra com mais força.' },
    { say: 'Quem sente mais pressão da água?', v: sea, o: ['A 🐠', 'B 🤿', 'C 🐙'], keep: 1, a: low, why: ['O peixe', 'O mergulhador', 'O polvo'][low] + ', lá no fundo! Quanto mais fundo, mais pressão.' }
  ];
}
})();
