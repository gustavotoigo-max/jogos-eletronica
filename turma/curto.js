/* Oficina Faísca — vídeo no curto-circuito (opção do professor, desligada por padrão).
   Quando ligada, um curto no simulador abre o vídeo por cima da tela; ao terminar, ele some e o jogo
   segue como sempre (aviso, som e fonte esquentando). O index.html chama window.onCurto(depois).
   O vídeo é o arquivo turma/curto.mp4, baixado inteiro antes do curto para abrir na hora.
   Se o arquivo não existir, toca o mesmo vídeo pelo YouTube. */
const ARQUIVO = new URL('./curto.mp4', import.meta.url).href;
const VIDEO = 'jUlWSfHzJGQ'; // https://youtube.com/shorts/jUlWSfHzJGQ
const LIMITE = 10000;        // sem conseguir tocar nesse tempo (internet, bloqueio), segue sem o vídeo
const FOLGA = 3000;          // contato que fica piscando: não repete o vídeo logo depois de fechar

let ligado = false, aberto = null, fechouEm = -Infinity, apiYT = null, arquivo = null;

// baixa o arquivo do site uma vez; resolve com o endereço local dele, ou null se não houver arquivo
function carregarArquivo() {
  if (!arquivo) arquivo = fetch(ARQUIVO).then(async r => {
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('vídeo: ' + r.status);
    return URL.createObjectURL(await r.blob());
  }).catch(e => { console.warn(e); arquivo = null; return null; }); // sem internet: tenta de novo na próxima
  return arquivo;
}

function carregarYT() {
  if (!apiYT) apiYT = new Promise((ok, erro) => {
    if (window.YT && YT.Player) return ok(YT);
    window.onYouTubeIframeAPIReady = () => ok(YT);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { s.remove(); apiYT = null; erro(new Error('YouTube não carregou')); };
    document.head.appendChild(s);
  });
  return apiYT;
}

export function ligarVideoCurto(v) {
  ligado = !!v;
  if (ligado) carregarArquivo().then(url => { if (!url) return carregarYT(); }).catch(() => {}); // deixa pronto para abrir na hora
}

/* Abre o vídeo e chama depois(tocou) uma única vez, quando ele termina, é pulado ou não consegue tocar. */
export function tocarVideoCurto(depois) {
  if (aberto) return;
  const ov = document.createElement('div');
  ov.className = 'tu-curto';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Vídeo do curto-circuito');
  ov.innerHTML = '<div class="tu-curto-v"><div></div></div><button class="ibtn">Pular</button>';
  let player = null, tocou = false, mudo = null;
  const fechar = () => {
    if (aberto !== ov) return;
    aberto = null; fechouEm = performance.now(); clearTimeout(limite); clearTimeout(mudo);
    document.removeEventListener('keydown', tecla, true);
    try { if (player) player.destroy(); } catch (e) { console.warn(e); }
    ov.remove();
    depois(tocou);
  };
  // com o vídeo na tela, o teclado não mexe no circuito que está atrás
  const tecla = e => {
    e.stopPropagation();
    if (e.key === 'Escape') fechar(); else if (e.key === 'Tab') { e.preventDefault(); pular.focus(); }
  };
  const pular = ov.querySelector('button');
  const limite = setTimeout(fechar, LIMITE);
  aberto = ov;
  pular.onclick = fechar;
  document.addEventListener('keydown', tecla, true);
  document.body.appendChild(ov);
  pular.focus();
  const comecou = () => { tocou = true; clearTimeout(limite); };
  const doSite = url => {
    const v = document.createElement('video');
    v.playsInline = true; v.muted = muted; // respeita o botão de som do site
    v.onplaying = comecou; v.onended = fechar; v.onerror = fechar;
    v.src = url;
    ov.querySelector('.tu-curto-v > div').replaceWith(v);
    player = { destroy() { v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); } };
    // alguns navegadores só deixam começar sozinho sem som
    v.play().catch(() => { if (aberto === ov) { v.muted = true; return v.play(); } }).catch(fechar);
  };
  const pelaInternet = () => carregarYT().then(YT => {
    if (aberto !== ov) return;
    player = new YT.Player(ov.querySelector('.tu-curto-v > div'), {
      host: 'https://www.youtube-nocookie.com', videoId: VIDEO, width: '100%', height: '100%',
      playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3 },
      events: {
        onReady: () => {
          if (aberto !== ov) return;
          if (muted) player.mute(); // respeita o botão de som do site
          player.playVideo();
          // alguns navegadores só deixam começar sozinho sem som
          mudo = setTimeout(() => { if (!tocou) { player.mute(); player.playVideo(); } }, 2500);
        },
        onStateChange: e => {
          if (e.data === YT.PlayerState.PLAYING) { comecou(); }
          if (e.data === YT.PlayerState.ENDED) fechar();
        },
        onError: fechar
      }
    });
  });
  carregarArquivo().then(url => { if (aberto === ov) return url ? doSite(url) : pelaInternet(); }).catch(fechar);
}

// chamado pelo simulador quando começa um curto; devolve true se o vídeo assumiu a tela
window.onCurto = depois => {
  if (!ligado || aberto || performance.now() - fechouEm < FOLGA) return false;
  tocarVideoCurto(depois);
  return true;
};
