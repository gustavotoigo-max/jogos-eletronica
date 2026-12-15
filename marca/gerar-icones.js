// Gera os PNGs, o favicon.ico e a imagem de compartilhamento a partir dos SVGs desta pasta.
// Uso (na raiz do repositório): node marca/gerar-icones.js   — precisa do Playwright com Chromium.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const svg = f => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64');

async function png(page, src, size, out, pad = 0, bg = 'transparent') {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:${bg}"><img src="${src}" style="display:block;width:${size - 2 * pad}px;height:${size - 2 * pad}px;margin:${pad}px"></body>`);
  await page.screenshot({ path: path.join(dir, out), omitBackground: bg === 'transparent' });
}

// .ico com PNGs embutidos (16, 32, 48)
function ico(files, out) {
  const imgs = files.map(f => fs.readFileSync(path.join(dir, f)));
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
  let off = head.length;
  imgs.forEach((b, i) => {
    const s = b.readUInt32BE(16), e = 6 + 16 * i;
    head.writeUInt8(s >= 256 ? 0 : s, e); head.writeUInt8(s >= 256 ? 0 : s, e + 1);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(b.length, e + 8); head.writeUInt32LE(off, e + 12); off += b.length;
  });
  fs.writeFileSync(path.join(dir, out), Buffer.concat([head, ...imgs]));
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const s of [16, 32, 48]) await png(p, svg('favicon.svg'), s, `tmp-${s}.png`);
  ico(['tmp-16.png', 'tmp-32.png', 'tmp-48.png'], '../favicon.ico');
  for (const s of [16, 32, 48]) fs.unlinkSync(path.join(dir, `tmp-${s}.png`));
  await png(p, svg('logo.svg'), 192, 'icone-192.png');
  await png(p, svg('logo.svg'), 512, 'icone-512.png');
  await png(p, svg('logo-maskable.svg'), 512, 'icone-maskable-512.png');
  await png(p, svg('logo-maskable.svg'), 180, 'apple-touch-icon.png');

  // Imagem de compartilhamento (WhatsApp, redes sociais): 1200×630, com o mascote do site
  const site = await b.newPage();
  await site.goto('file://' + path.join(dir, '..', 'index.html'));
  await site.waitForTimeout(800);
  const mascot = await site.$eval('#heroMascot', e => e.outerHTML);
  await site.close();
  await p.setViewportSize({ width: 1200, height: 630 });
  await p.setContent(fs.readFileSync(path.join(dir, 'compartilhar.html'), 'utf8').replace('<!--MASCOTE-->', mascot).replace('LOGO_SRC', svg('logo.svg')));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(dir, 'compartilhar.png') });
  await b.close();
})();
