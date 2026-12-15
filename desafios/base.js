/* Oficina Faísca — Desafios da mente (altas habilidades).
   Inspirados em olimpíadas e materiais de enriquecimento: Canguru de Matemática, OBMEP,
   Bebras / OBI (pensamento computacional), CS Unplugged e NRICH. Os desafios são gerados
   na hora (mudam a cada vez) e todos ficam liberados.
   Usa o motor de ciencias/core.js: SCI.hub cria a tela #des, e cada área chama SCI.area({hub:'des', ...}). */
(function () {
"use strict";
const { q, qa, el, shuffle } = SCI;

SCI.hub({ scr: 'des', name: 'Desafios da mente', meta: 'Lógica, código, espaço e estratégia', cls: 't7', order: ['logica', 'comput', 'espaco', 'estrat'] });

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rpick = a => a[Math.floor(Math.random() * a.length)];
const range = n => Array.from({ length: n }, (_, i) => i);
const ico = inner => `<svg viewBox="0 0 120 84">${inner}</svg>`;
const emo = (e, s = 54) => ico(`<text x="60" y="${42 + s * .36}" text-anchor="middle" font-size="${s}">${e}</text>`);
// confere uma resposta: certo -> próxima rodada; errado -> erro
const check = (A, cond, good, bad, next, ms = 1500) => { if (A.busy || A.won) return false; if (cond) { A.step(good, next, ms); return true; } A.bad(bad); return false; };
const btn = (t, cls = '') => `<button class="ibtn dz-btn ${cls}">${t}</button>`;

// cores e formas usadas em vários desafios
const COR = ['#EC4D6A', '#3E8EF7', '#1FB36B', '#FFC93C', '#8E6CEF', '#FF8A3D'];
const shape = (k, cx, cy, r, fill, stroke = '#1E2944') => {
  const sw = Math.max(2, r / 7);
  if (k === 0) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  if (k === 1) return `<rect x="${cx - r * .88}" y="${cy - r * .88}" width="${r * 1.76}" height="${r * 1.76}" rx="${r * .18}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  if (k === 2) return `<path d="M${cx} ${cy - r}L${cx + r * .95} ${cy + r * .75}H${cx - r * .95}z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  if (k === 3) { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return `<path d="${p}z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`; }
  if (k === 4) { let p = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return `<path d="${p}z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`; }
  return `<path d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
};

// cubos em perspectiva: alturas h[x][y]; o olho fica na frente (+y)
const ISO = { w: 26, h: 15 };
const isoCubes = (H, o = {}) => {
  const nx = H.length, ny = H[0].length, w = o.w || ISO.w, hh = o.h || ISO.h, cubes = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < H[x][y]; z++) cubes.push([x, y, z]);
  cubes.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2]);
  const P = (x, y, z) => [(x - y) * w, (x + y) * hh - z * hh * 2];
  let s = '', minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  const top = o.top || '#9FD3FF', left = o.left || '#5AA2FF', right = o.right || '#2F7BE5';
  cubes.forEach(([x, y, z]) => {
    const a = P(x, y, z + 1), b = P(x + 1, y, z + 1), c = P(x + 1, y + 1, z + 1), d = P(x, y + 1, z + 1), e = P(x + 1, y + 1, z), f = P(x, y + 1, z), g = P(x + 1, y, z);
    const pts = p => p.map(v => v.map(n => n.toFixed(1)).join(' ')).join(' L');
    s += `<path d="M${pts([a, b, c, d])}z" fill="${top}"/><path d="M${pts([d, c, e, f])}z" fill="${left}"/><path d="M${pts([c, b, g, e])}z" fill="${right}"/>`;
    s += `<path d="M${pts([a, b, c, d])}zM${pts([d, f, e, c])}M${pts([e, g, b])}" fill="none" stroke="#1E2944" stroke-width="1.6" stroke-linejoin="round"/>`;
    [a, b, c, d, e, f, g].forEach(([X, Y]) => { minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y); });
  });
  if (!cubes.length) { minX = -10; maxX = 10; minY = -10; maxY = 10; }
  let eye = '';
  if (o.eye) { const [ex, ey] = P(nx / 2, ny + 1.6, 0); eye = `<text x="${ex}" y="${ey}" font-size="30" text-anchor="middle">👁️</text>`; maxY = Math.max(maxY, ey + 6); minX = Math.min(minX, ex - 20); }
  const pad = 8;
  return `<svg viewBox="${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}">${s}${eye}</svg>`;
};
// vista plana: colunas de alturas (lista), em quadradinhos
const flatView = (cols, s = 18, fill = '#9FD3FF') => {
  const mh = Math.max(1, ...cols); let g = '';
  cols.forEach((h, i) => { for (let z = 0; z < h; z++) g += `<rect x="${i * s}" y="${(mh - 1 - z) * s}" width="${s}" height="${s}" fill="${fill}" stroke="#1E2944" stroke-width="1.6"/>`; });
  return `<svg viewBox="-3 -3 ${cols.length * s + 6} ${mh * s + 6}" style="max-height:90px">${g}</svg>`;
};

window.DES = { rnd, rpick, range, ico, emo, check, btn, COR, shape, isoCubes, flatView, q, qa, el, shuffle };

// arte do bloco na página inicial
window.addEventListener('load', () => {
  const H = SCI.hubs.des, a = H && q('.art', H.tile); if (!a) return;
  a.innerHTML = `<svg viewBox="0 0 300 150">
    <g transform="translate(30 22)">${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${c * 30}" y="${r * 30}" width="28" height="28" rx="6" fill="#fff" stroke="#C9D3E3" stroke-width="2"/>${r === 2 && c === 2 ? `<text x="${c * 30 + 14}" y="${r * 30 + 22}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#8E6CEF">?</text>` : shape((r + c) % 3, c * 30 + 14, r * 30 + 14, 9, COR[r])}`).join('')).join('')}</g>
    <g transform="translate(250 104) scale(.62)">${isoCubes([[3, 2], [2, 1]]).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
    <g transform="translate(128 24)"><rect x="0" y="0" width="64" height="44" rx="10" fill="#1E2944"/><text x="32" y="29" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="18" fill="#FFC93C">1011</text></g>
    <text x="160" y="122" text-anchor="middle" font-size="40">🧠</text></svg>`;
});
})();
