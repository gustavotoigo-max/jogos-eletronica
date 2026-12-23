/* Oficina Faísca — Máquinas: Engrenagens e motor (simulador MAQ.board) */
(function () {
"use strict";
const { gearSVG, ico, sky, goalLine, mast, drum, arrow, INK } = MAQ;
const g = (r, sc, x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${gearSVG(r, sc)}</g>`;
const G1 = { t: 'g', r: 1 }, G2 = { t: 'g', r: 2 }, G3 = { t: 'g', r: 3 };
const crate = kg => `<rect x="-30" y="0" width="60" height="44" rx="6" fill="${kg > 300 ? '#8C98AD' : '#E0A76B'}" stroke="${INK}" stroke-width="3"/>${kg > 300 ? '<path d="M-30 10h60M-30 22h60M-30 34h60" stroke="#5A6684" stroke-width="2"/>' : '<path d="M-30 0l60 44M30 0l-60 44" stroke="#B9824A" stroke-width="3"/>'}`;

SCI.area({
  id: 'engr', hub: 'maq', name: 'Engrenagens e motor', bg: '#FFF4D1',
  icon: () => `<svg viewBox="0 0 120 84">${g(2, .42, 42, 42)}${g(1, .42, 42 + 50.4, 42, 18)}</svg>`,
  art: () => `<svg viewBox="0 0 300 150">${g(3, .5, 90, 75)}${g(1, .5, 90 + 80, 75, 18)}${g(2, .5, 90 + 80 + 60, 75, 9)}</svg>`,
  ex: [
    {
      id: 'liga', t: 'Ligue a roda-gigante', ico: () => ico(`<circle cx="78" cy="38" r="30" fill="none" stroke="#8E6CEF" stroke-width="4"/>${g(1, .4, 30, 46)}${g(1, .4, 62, 46, 18)}`),
      say: 'Arraste engrenagens para os furos até o motor girar a roda-gigante.',
      h: ['As engrenagens precisam se tocar, dente com dente.', 'Duas engrenagens pequenas cabem entre o motor e a roda. Uma média também!', 'Furos na mesma linha do motor e da roda.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 400), grid: { x0: 60, y0: 60, cols: 6, rows: 8 },
        motor: { i: 1, j: 4, piece: G1 },
        devs: [{ kind: 'gigante', id: 'roda', i: 7, j: 4, R: 110, leg: 180, piece: G1, icon: '🎡' }],
        tray: { g1: 3, g2: 2 }, watch: 'roda',
        check: S => S.dev('roda').rpm > 3, hold: 1.5, ok: 'A roda-gigante gira! O motor passa a força de dente em dente.'
      })
    },
    {
      id: 'sentido', t: 'Para que lado gira?', ico: () => ico(`${g(1, .4, 30, 42)}${g(1, .4, 62, 42, 18)}${arrow(30, 42, true, 24)}${arrow(62, 42, false, 24, '#EC4D6A')}`),
      say: 'O pneu precisa girar para a frente ↻ (como o relógio). O motor só gira assim ↻.',
      h: ['Cada engrenagem gira para o lado contrário da vizinha.', 'Conte: motor ↻, próxima ↺, próxima ↻…', 'Com uma engrenagem no meio, o pneu gira igual ao motor.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 400) + `<g transform="translate(340 220)">${arrow(0, 0, true, 104, '#1FB36B')}</g><text x="340" y="96" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#1FB36B">meta ↻</text>`,
        grid: { x0: 60, y0: 60, cols: 6, rows: 8 },
        motor: { i: 1, j: 4, piece: G1, dirCtl: false, dir: 1 },
        devs: [{ kind: 'pneu', id: 'roda', i: 7, j: 4, R: 70, leg: 180, piece: G1, icon: '🛞' }],
        tray: { g1: 3, g2: 2 }, watch: 'roda',
        tick: (S) => { const d = S.dev('roda'); if (d.rpm > 3 && d.sgn < 0 && !S._w) { S._w = 1; A.bad('Está girando para trás ↺. Mude o número de engrenagens no meio!'); } if (d.rpm < 1) S._w = 0; },
        check: S => { const d = S.dev('roda'); return d.rpm > 3 && d.sgn > 0; }, hold: 1.5, ok: 'Isso! Número ímpar de engrenagens no meio: o pneu gira igual ao motor.'
      })
    },
    {
      id: 'forca', t: 'Levante a caixa pesada', ico: () => ico(`${g(3, .25, 40, 46)}${g(1, .25, 40 - 40, 46, 18)}<path d="M60 20H96V50" stroke="#8A5A2B" stroke-width="3" fill="none"/><rect x="84" y="50" width="24" height="20" rx="3" fill="#E0A76B" stroke="${INK}" stroke-width="2.5"/>`),
      say: 'Ponha uma engrenagem no eixo do guincho 🪝 e levante a caixa até a bandeira.',
      h: ['Engrenagem do mesmo tamanho não dá força. O motor cansa!', 'Pequena girando GRANDE = mais força (e mais devagar).', 'Coloque a engrenagem grande no eixo do guincho.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 400) + mast(560, 70, 400) + goalLine(470, 640, 150),
        grid: { x0: 60, y0: 60, cols: 6, rows: 8 },
        motor: { i: 1, j: 5, piece: G1 },
        devs: [drum({ i: 5, j: 5, sheave: { x: 560, y: 70, r: 16 }, L0: 400 - 44 - 70, Lmin: 20, w: 2.2, gain: 2, kg: '200 kg', loadSVG: crate(200), wind: -1 })],
        tray: { g1: 2, g2: 1, g3: 1 },
        check: S => S.dev('carga').L <= 80, hold: .3, ok: 'Subiu! A engrenagem grande gira devagar, mas com muita força.'
      })
    },
    {
      id: 'rapido', t: 'Ventilador bem rápido', ico: () => ico(`${g(3, .25, 36, 42)}${g(1, .25, 76, 42, 18)}<g transform="translate(76 42)">${[0, 1, 2].map(i => `<ellipse cx="20" rx="18" ry="7" transform="rotate(${i * 120})" fill="#9FD3FF" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`),
      say: 'Faça o ventilador girar a mais de 150 voltas por minuto. Ponha uma engrenagem no motor.',
      h: ['GRANDE girando pequena = mais velocidade.', 'Coloque a engrenagem grande no eixo do motor.', 'Depois aumente a velocidade do motor 🐇.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 400),
        grid: { x0: 60, y0: 60, cols: 7, rows: 8 },
        motor: { i: 3, j: 4, piece: null },
        devs: [{ kind: 'fan', id: 'fan', i: 7, j: 4, R: 74, leg: 180, piece: G1, icon: '🌀' }],
        tray: { g1: 1, g2: 1, g3: 1 }, watch: 'fan', band: [150, 999],
        check: S => S.dev('fan').rpm >= 150, hold: 1.5, ok: 'Vuuush! A grande gira a pequena 3 vezes mais rápido.'
      })
    },
    {
      id: 'dupla', t: 'Engrenagem dupla', ico: () => ico(`${g(3, .25, 50, 42)}${g(1, .25, 50, 42, 18)}${g(3, .25, 50 + 40, 42 - 0, 6)}`),
      say: 'Essa pedra é pesadíssima! No furo que brilha cabem duas engrenagens juntas. Quais?',
      h: ['Duas peças no mesmo furo giram juntas: uma fica atrás e a outra na frente.', 'No furo que brilha: a grande e a pequena, as duas juntas.', 'A grande pega no motor; a pequena da frente pega na grande do guincho. Força × 3 × 3 = 9!'],
      run: A => MAQ.board(A, {
        W: 800, H: 480, scene: sky(800, 480, 460) + mast(600, 70, 460) + goalLine(510, 680, 170),
        grid: { x0: 60, y0: 50, cols: 7, rows: 9 },
        motor: { i: 1, j: 7, piece: G1, dir: -1 },
        devs: [drum({ i: 5, j: 3, piece: { t: 'g', r: 3, layer: 1 }, sheave: { x: 600, y: 70, r: 16 }, L0: 460 - 44 - 70, Lmin: 20, w: 5.5, gain: 4, kg: '800 kg', loadSVG: crate(800), wind: -1 })],
        tray: { g1: 1, g2: 1, g3: 1 }, mark: [{ i: 5, j: 7 }], // o furo onde as duas se juntam fica em destaque
        check: S => S.dev('carga').L <= 100, hold: .3, ok: 'Que força! Duas reduções seguidas multiplicam a força do motor.'
      })
    },
    {
      id: 'velocidade', t: 'Na velocidade certa', ico: () => ico(`<circle cx="76" cy="40" r="30" fill="none" stroke="#8E6CEF" stroke-width="4"/><text x="30" y="56" font-size="34">🐢</text>`),
      say: 'A roda-gigante precisa girar devagar: entre 10 e 14 voltas por minuto. Monte e ajuste a velocidade.',
      h: ['Primeiro ligue o motor à roda com engrenagens.', 'Depois mexa no controle 🐢 🐇 até o número ficar verde.', 'Pequena girando média: a média gira na metade da velocidade.'],
      run: A => MAQ.board(A, {
        W: 800, H: 440, scene: sky(800, 440, 410),
        grid: { x0: 60, y0: 60, cols: 7, rows: 8 },
        motor: { i: 1, j: 4, piece: G1, speed: .9 },
        devs: [{ kind: 'gigante', id: 'roda', i: 8, j: 4, R: 130, leg: 190, piece: G2, icon: '🎡' }],
        tray: { g1: 2, g2: 1 }, watch: 'roda', band: [10, 14],
        check: S => { const v = S.dev('roda').rpm; return v >= 10 && v <= 14; }, hold: 2.5, ok: 'Velocidade perfeita para um passeio!'
      })
    },
    {
      id: 'travou', t: 'A máquina travou!', ico: () => ico(`${g(1, .3, 30, 30)}${g(2, .3, 30 + 36, 30, 9)}${g(3, .3, 30, 30 + 48, 6)}<text x="92" y="74" font-size="26">🔒</text>`),
      say: 'Alguém montou essa máquina e ela travou. Tire uma engrenagem para o pneu girar.',
      h: ['Três engrenagens em triângulo: cada uma quer girar para um lado. Trava!', 'Clique numa engrenagem para tirar.', 'Tire a engrenagem grande de baixo. A média precisa ficar: ela liga o motor ao pneu.'],
      run: A => MAQ.board(A, {
        W: 800, H: 460, scene: sky(800, 460, 430),
        grid: { x0: 140, y0: 50, cols: 7, rows: 9 },
        motor: { i: 1, j: 2, piece: G1 },
        devs: [{ kind: 'pneu', id: 'roda', i: 7, j: 2, R: 56, leg: 300, piece: G1, icon: '🛞' }],
        pre: [{ t: 'g', r: 2, i: 4, j: 2 }, { t: 'g', r: 3, i: 1, j: 6 }],
        tray: {}, watch: 'roda', jamMsg: 'Viu? Travou. Agora tire uma engrenagem!',
        check: S => !S.jam && S.dev('roda').rpm > 3, hold: 1.5, ok: 'Destravou! Engrenagens em triângulo sempre brigam.'
      })
    },
    {
      id: 'livre', t: 'Oficina livre', ico: () => ico(`${g(2, .3, 34, 40)}${g(1, .3, 34 + 36, 40, 18)}<circle cx="100" cy="22" r="10" fill="#FFE27A" stroke="${INK}" stroke-width="2"/>`),
      say: 'Invente a sua máquina! Use engrenagens, polias e correias para ligar o ventilador, a lâmpada e o pneu.',
      h: ['Clique numa peça na placa para tirar.', 'Correia: clique em “Correia”, depois em uma polia e na outra.', 'Duas peças no mesmo furo giram juntas.'],
      run: A => MAQ.board(A, {
        W: 820, H: 470, scene: sky(820, 470, 450),
        grid: { x0: 50, y0: 50, cols: 11, rows: 10 },
        motor: { i: 2, j: 5, piece: null },
        devs: [
          { kind: 'fan', id: 'fan', i: 13, j: 2, R: 60, leg: 300, icon: '🌀' },
          { kind: 'gen', id: 'luz', i: 13, j: 7, need: 60, icon: '💡' },
          { kind: 'pneu', id: 'roda', i: 17, j: 4, R: 60, leg: 200, icon: '🛞' }
        ],
        tray: { g1: 4, g2: 3, g3: 2, p1: 2, p2: 2, p3: 1, belt: 2, xbelt: 1 },
        check: S => S.devs.filter(d => d.rpm > 5).length >= 2, hold: 3, ok: 'Sua máquina liga duas coisas! Continue inventando.'
      })
    }
  ]
});
})();
