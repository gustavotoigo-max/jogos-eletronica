/* Oficina Faísca — Turma: login de alunos e professor, área do professor, tarefas com correção
   e progresso salvo no servidor (Firebase; ver db.js e COMO-CONFIGURAR.md).
   Módulo separado do index.html. Usa os globais do jogo (L, C, store, show, simulate, mini, ...) e
   reembrulha show/startLab/startMission/judge com wrappers finos. */
import { connect } from './db.js';
import { ligarVideoCurto, tocarVideoCurto } from './curto.js';

/* ------------------------------------------------------------------ */
/* utilidades                                                          */
/* ------------------------------------------------------------------ */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const when = t => { if (!t) return ''; const d = new Date(t); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
const plural = (n, s, p) => n + ' ' + (n === 1 ? s : (p || s + 's'));
const ICO = {
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ear: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
  reset: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="4.5" cy="6" r="1.6" fill="currentColor"/><circle cx="4.5" cy="12" r="1.6" fill="currentColor"/><circle cx="4.5" cy="18" r="1.6" fill="currentColor"/></svg>'
};
const KIND_ICO = {
  circuit: () => mini('lamp', {}, { b: 1 }),
  code: () => `<svg class="gi" viewBox="0 0 60 40"><rect x="4" y="5" width="40" height="12" rx="4" fill="#FFC93C"/><rect x="12" y="21" width="44" height="12" rx="4" fill="#3E8EF7"/></svg>`,
  site: () => `<svg class="gi" viewBox="0 0 60 40"><rect x="6" y="4" width="22" height="14" rx="4" fill="#1FB39A"/><rect x="32" y="4" width="22" height="14" rx="4" fill="#FF8A3D"/><rect x="6" y="22" width="22" height="14" rx="4" fill="#8E6CEF"/><rect x="32" y="22" width="22" height="14" rx="4" fill="#3E8EF7"/></svg>`
};
const KIND_NAME = { circuit: 'circuito', code: 'blocos', site: 'atividades do site' };
const CHECK_OPTS = [
  { v: 0, t: 'Desligada', s: 'Só envia. Você corrige depois.' },
  { v: 1, t: 'Diz se está certo', s: 'Mostra só “certo” ou “ainda não”.' },
  { v: 2, t: 'Mostra onde errou', s: 'Aponta a peça ou o passo errado.' },
  { v: 3, t: 'Mostra onde errou e a resposta', s: 'Também deixa ver a resposta certa.' }
];

/* ------------------------------------------------------------------ */
/* estado                                                              */
/* ------------------------------------------------------------------ */
const T = { api: null, user: null, students: [], exercises: [], subs: [], progress: [], err: null };
let EX = null; // tarefa aberta no laboratório / nos blocos: {mode:'author'|'student'|'try'|'review', kind, ex, ...}
let draft = null; // tarefa sendo criada/editada pelo professor
let siteTask = null; // tarefa de atividades do site aberta pelo aluno (para voltar a ela)

/* ------------------------------------------------------------------ */
/* telas e ganchos no jogo                                             */
/* ------------------------------------------------------------------ */
SCREENS.push('turma', 'prof');
const mainEl = document.querySelector('main');
mainEl.appendChild(el(`<section id="turma" hidden></section>`));
mainEl.appendChild(el(`<section id="prof" hidden></section>`));
document.querySelector('#home .hero').insertAdjacentElement('afterend', el(`<div id="turmaHome"></div>`));
document.querySelector('#snd').insertAdjacentElement('beforebegin', el(`<button class="ibtn tu-who" id="tuWho" aria-label="Entrar">${ICO.user}<span>Entrar</span></button>`));
const exBar = el(`<div class="panel tu-exbar" id="tuExBar" hidden></div>`);

const _show = window.show, _startLab = window.startLab, _startMission = window.startMission, _judge = window.judge;
window.show = function (s) {
  const leaving = EX && s !== EX.screen;
  const keepLab = L.labSaved;
  if (leaving) endEx();
  _show(s);
  if (leaving && EX === null) L.labSaved = keepLab;
  if (s === 'home') renderTurmaHome();
};
window.startLab = function (sample) { if (EX) endEx(true); return _startLab(sample); };
window.startMission = function (i) { if (EX) endEx(true); return _startMission(i); };
window.judge = function (tr) { if (EX && EX.kind === 'code') return codeJudge(tr); return _judge(tr); };
// na fase de captura do documento: roda antes dos outros cliques do botão Voltar (jogo e ciências)
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#back')) return;
  const stop = () => { e.stopPropagation(); e.preventDefault(); };
  // voltar de uma tarefa leva para onde ela foi aberta
  if (EX) { stop(); const back = EX.back || 'home'; exitEx(back); }
  else if (cur === 'prof' && profView !== 'list') { stop(); profView = profView === 'form' && draft && draft.id ? 'ex' : 'list'; draft = null; renderProf(); }
  else if (siteTask && cur !== 'turma' && cur !== 'home') { stop(); openSiteTask(siteTask); }
}, true);

/* ------------------------------------------------------------------ */
/* progresso (estrelas) salvo no servidor                              */
/* ------------------------------------------------------------------ */
// O jogo guarda as estrelas no localStorage ('faisca1' e 'faisca-sci'). Com um aluno logado,
// cada gravação também vai para o servidor; ao entrar em outro computador, o servidor volta para cá.
const PKEYS = ['faisca1', 'faisca-sci'], OWNER = 'faiscaDono';
const rawSet = Storage.prototype.setItem;
let syncOn = false, syncTimer = null;
Storage.prototype.setItem = function (k, v) {
  rawSet.call(this, k, v);
  if (syncOn && this === window.localStorage && PKEYS.includes(k)) queueSync();
};
const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };
function readLocal() { const o = {}; PKEYS.forEach(k => { const v = parse(localStorage.getItem(k)); if (v) o[k] = v; }); return o; }
function writeLocal(o) {
  PKEYS.forEach(k => { if (o && o[k]) rawSet.call(localStorage, k, JSON.stringify(o[k])); else localStorage.removeItem(k); });
  applyLocal();
}
function applyLocal() {
  // recarrega as estrelas nas variáveis do jogo
  const s = parse(localStorage.getItem('faisca1'));
  store = s && s.m ? Object.assign({ c: {}, g: 0, k: {} }, s) : { m: {}, c: {}, g: 0, k: {} };
  if (window.SCI && SCI.reload) SCI.reload();
  if (cur === 'home') renderHome(); else if (cur === 'missions') renderMissionList(); else if (cur === 'train' && $('#tplay').hidden) trainList();
}
function mergeMax(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { o[k] = k in a ? (k in b ? mergeMax(a[k], b[k]) : a[k]) : b[k]; }); return o;
  }
  return a === undefined || a === null ? b : a;
}
// no servidor cada chave vai como texto (as chaves das ciências têm "/")
const encode = o => { const d = {}; PKEYS.forEach(k => { if (o[k]) d[k] = JSON.stringify(o[k]); }); return d; };
const decode = d => { const o = {}; if (d) PKEYS.forEach(k => { const v = typeof d[k] === 'string' ? parse(d[k]) : d[k]; if (v) o[k] = v; }); return o; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function progressLogin(u) {
  const owner = localStorage.getItem(OWNER) || '', local = readLocal();
  let server = null;
  try { const p = await T.api.loadProgress(); server = p ? decode(p.data) : null; }
  catch (e) { console.warn(e); toastTop('Não consegui buscar suas estrelas: ' + e.message); }
  let mine;
  if (owner === u.uid) mine = mergeMax(local, server || {});            // mesmo aluno neste computador
  else if (!owner && !server) mine = local;                             // primeiro acesso: leva o que já jogou aqui
  else mine = server || {};                                             // computador de outra pessoa
  rawSet.call(localStorage, OWNER, u.uid);
  writeLocal(mine);
  syncOn = true;
  if (!same(mine, server || {})) queueSync(0);
}
function progressLogout() {
  syncOn = false; clearTimeout(syncTimer);
  if (localStorage.getItem(OWNER)) { localStorage.removeItem(OWNER); writeLocal({}); }
}
function queueSync(ms) { clearTimeout(syncTimer); syncTimer = setTimeout(flushSync, ms == null ? 1200 : ms); }
async function flushSync() {
  if (!syncOn || !T.user || T.user.role !== 'student') return;
  clearTimeout(syncTimer); syncTimer = null;
  try {
    const local = readLocal();
    // junta com o que está no servidor (o aluno pode ter jogado em outro computador ao mesmo tempo)
    const p = await T.api.loadProgress(); const merged = mergeMax(local, p ? decode(p.data) : {});
    await T.api.saveProgress(encode(merged));
    if (!same(merged, local)) writeLocal(merged);
  } catch (e) { console.warn('progresso não salvo', e); queueSync(15000); }
}
addEventListener('pagehide', () => { if (syncTimer) flushSync(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && syncTimer) flushSync(); });

/* ---- catálogo de atividades do site (para tarefas "atividades do site") ---- */
function catalog() {
  const g = [
    { id: 'm', name: 'Missões', items: MISSIONS.map((m, i) => ({ ref: 'm:' + i, t: (i + 1) + '. ' + m.t })) },
    { id: 'c', name: 'Código em blocos', items: CH.map((c, i) => ({ ref: 'c:' + i, t: (i + 1) + '. ' + c.t })) },
    { id: 'k', name: 'Treino do computador', items: TR.map(t => ({ ref: 'k:' + t.id, t: t.t })) }
  ];
  hubAreas().forEach(({ hub, areas }) => areas.forEach(a =>
    g.push({ id: 's' + a.id, name: hub + ' · ' + a.name, items: a.ex.map((e, i) => ({ ref: 's:' + a.id + '/' + e.id, t: (i + 1) + '. ' + e.t })) })));
  return g;
}
// áreas das telas de exercícios (Ciências e, se houver, outras telas como Desafios), na ordem de cada tela
function hubAreas() {
  if (!window.SCI || !SCI.areas) return [];
  if (!SCI.hubs) { const o = SCI.areas.sortKey || []; return [{ hub: 'Ciências', areas: SCI.areas.slice().sort((a, b) => o.indexOf(a.id) - o.indexOf(b.id)) }]; }
  return Object.values(SCI.hubs).map(H => {
    const o = H.order || [];
    return { hub: H.name, areas: SCI.areas.filter(a => (a.hub || 'sci') === H.scr).sort((a, b) => (o.indexOf(a.id) + 1 || 99) - (o.indexOf(b.id) + 1 || 99)) };
  }).filter(h => h.areas.length);
}
const refName = ref => { for (const g of catalog()) { const it = g.items.find(x => x.ref === ref); if (it) return { group: g.name, t: it.t }; } return { group: '', t: ref }; };
function starsOf(ref, P) {
  const f = P.faisca1 || {}, s = P['faisca-sci'] || {}, [t, k] = [ref.slice(0, 1), ref.slice(2)];
  return (t === 'm' ? (f.m || {})[k] : t === 'c' ? (f.c || {})[k] : t === 'k' ? (f.k || {})[k] : t === 's' ? s[k] : 0) || 0;
}
function openRef(ref) {
  const [t, k] = [ref.slice(0, 1), ref.slice(2)];
  if (t === 'm') startMission(+k);
  else if (t === 'c') { startCode(); setChallenge(+k); }
  else if (t === 'k') { const i = TR.findIndex(x => x.id === k); show('train'); if (i >= 0) trainStart(i); }
  else if (t === 's' && window.SCI) { const [a, e] = k.split('/'); (SCI.open || SCI.openEx)(a, e); }
}
function siteStatus(ex, P) {
  const items = ex.items || [], done = items.filter(r => starsOf(r, P) > 0).length;
  return { done, total: items.length, stars: items.reduce((a, r) => a + starsOf(r, P), 0) };
}
// resumo de estrelas por parte do site
function summary(P) {
  const f = P.faisca1 || {}, s = P['faisca-sci'] || {}, sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  return [
    { n: 'Missões', v: sum(f.m), max: MISSIONS.length * 3 },
    { n: 'Blocos', v: sum(f.c), max: CH.length * 3 },
    { n: 'Treino', v: sum(f.k), max: TR.length * 3 }
  ].concat(hubAreas().map(({ hub, areas }) => {
    const ids = new Set(areas.map(a => a.id));
    return { n: hub, v: Object.entries(s).filter(([k]) => ids.has(k.split('/')[0])).reduce((a, [, v]) => a + (+v || 0), 0), max: areas.reduce((a, x) => a + x.ex.length * 3, 0) };
  }));
}
const progOf = sid => { const p = T.progress.find(x => x.id === sid); return p ? decode(p.data) : {}; };

/* ------------------------------------------------------------------ */
/* login                                                               */
/* ------------------------------------------------------------------ */
$('#tuWho').onclick = e => {
  if (!T.user || T.user.role === 'none') { loginView = 'pick'; renderLogin(); show('turma'); return; }
  const items = [];
  if (T.user.role === 'teacher') items.push({ l: ICO.user + 'Área do professor', f: () => openProf() });
  if (T.user.role === 'student') items.push({ l: ICO.send + 'Minhas tarefas', f: () => show('home') });
  items.push({ l: ICO.out + 'Sair', f: async () => { await flushSync(); await T.api.logout(); show('home'); } });
  const r = e.currentTarget.getBoundingClientRect();
  showCtx(r.left, r.bottom + 6, items);
};

let loginView = 'pick', loginMsg = '';
const demoNote = () => T.api && T.api.mode === 'demo' ? `<div class="tu-demo">Modo de teste: as contas ficam só neste navegador. Para usar com a turma, configure o Firebase (turma/COMO-CONFIGURAR.md).</div>` : '';
function renderLogin() {
  const s = $('#turma'); siteTask = null;
  if (T.err) { s.innerHTML = `<div class="tu-login"><div class="tu-card"><h2>Ops!</h2><p class="tu-err">${esc(T.err)}</p></div></div>`; return; }
  if (loginView === 'pick') {
    s.innerHTML = `<div class="tu-login">${demoNote()}<h2 class="tu-h">Quem é você?</h2><div class="tu-pick">
      <button class="tu-big" data-v="student"><svg viewBox="0 0 120 120">${mascotSVG('happy')}</svg><b>Sou aluno</b></button>
      <button class="tu-big" data-v="teacher"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#E7EEF7"/><rect x="28" y="30" width="64" height="44" rx="6" fill="#1FB39A" stroke="#1E2944" stroke-width="4"/><path d="M38 44h30M38 56h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M60 74v18M44 98l16-6 16 6" stroke="#1E2944" stroke-width="4" stroke-linecap="round" fill="none"/></svg><b>Sou professor</b></button>
    </div></div>`;
    s.querySelectorAll('.tu-big').forEach(b => b.onclick = () => { loginView = b.dataset.v; loginMsg = ''; renderLogin(); });
    return;
  }
  if (loginView === 'student') {
    s.innerHTML = `<div class="tu-login">${demoNote()}<form class="tu-card" id="tuFS" autocomplete="off">
      <h2>Entrar</h2>
      <label>Seu usuário<input name="login" required autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="ex.: ana"></label>
      <label>Senha<input name="pin" required type="password" autocapitalize="none" autocomplete="off" placeholder="●●●●●●"></label>
      <p class="tu-err">${esc(loginMsg)}</p>
      <div class="tu-row"><button type="button" class="ibtn" data-back>Voltar</button><button class="ibtn primary">Entrar</button></div>
      <p class="tu-small">Quem dá o usuário e a senha é o professor. Suas estrelas ficam guardadas e aparecem em qualquer computador.</p>
    </form></div>`;
    const f = $('#tuFS');
    f.querySelector('[data-back]').onclick = () => { loginView = 'pick'; renderLogin(); };
    f.onsubmit = e => { e.preventDefault(); const d = new FormData(f); busy(f, T.api.studentLogin(d.get('login'), d.get('pin'))); };
    setTimeout(() => f.login.focus(), 0);
    return;
  }
  const signup = loginView === 'signup';
  s.innerHTML = `<div class="tu-login">${demoNote()}<form class="tu-card" id="tuFT">
    <h2>${signup ? 'Criar conta de professor (teste)' : 'Professor'}</h2>
    ${signup ? '<label>Seu nome<input name="name" required placeholder="como os alunos te chamam"></label>' : ''}
    <label>E-mail<input name="email" type="email" required autocomplete="username"></label>
    <label>Senha<input name="pass" type="password" required minlength="6" autocomplete="${signup ? 'new-password' : 'current-password'}"></label>
    <p class="tu-err">${esc(loginMsg)}</p>
    <div class="tu-row"><button type="button" class="ibtn" data-back>Voltar</button><button class="ibtn primary">${signup ? 'Criar conta' : 'Entrar'}</button></div>
    <p class="tu-small">${signup ? 'Já tem conta? <a href="#" data-sw="teacher">Entrar</a>' : (T.api.mode === 'demo' ? 'Primeira vez? <a href="#" data-sw="signup">Criar conta de teste</a> · ' : '') + '<a href="#" data-reset>Esqueci a senha</a>'}</p>
  </form></div>`;
  const f = $('#tuFT');
  f.querySelector('[data-back]').onclick = () => { loginView = 'pick'; renderLogin(); };
  f.querySelectorAll('[data-sw]').forEach(a => a.onclick = e => { e.preventDefault(); loginView = a.dataset.sw; loginMsg = ''; renderLogin(); });
  const rs = f.querySelector('[data-reset]');
  if (rs) rs.onclick = async e => { e.preventDefault(); const em = f.email.value; if (!em) { f.querySelector('.tu-err').textContent = 'Digite o e-mail primeiro.'; return; }
    try { await T.api.resetPassword(em); f.querySelector('.tu-err').textContent = 'Enviei um e-mail para trocar a senha.'; } catch (x) { f.querySelector('.tu-err').textContent = x.message; } };
  f.onsubmit = e => { e.preventDefault(); const d = new FormData(f);
    busy(f, signup ? T.api.teacherSignup(d.get('name'), d.get('email'), d.get('pass')) : T.api.teacherLogin(d.get('email'), d.get('pass'))); };
}
async function busy(form, p) {
  const b = form.querySelector('.primary'); b.disabled = true;
  try { await p; loginMsg = ''; } catch (e) { loginMsg = e.message; b.disabled = false; form.querySelector('.tu-err').textContent = loginMsg; sfx('bad'); }
}

async function onUser(u) {
  T.err = null; T.user = u; T.students = []; T.exercises = []; T.subs = []; T.progress = []; siteTask = null;
  const w = $('#tuWho');
  w.querySelector('span').textContent = u && u.role !== 'none' ? (u.name || 'Conta').split(' ')[0] : 'Entrar';
  w.classList.toggle('in', !!u && u.role !== 'none');
  if (u && u.role === 'none') { T.err = u.error || 'Esta conta não é de aluno nem de professor.'; }
  ligarVideoCurto(u && u.shortVideo);
  if (u && u.role === 'student') await progressLogin(u); else progressLogout();
  if (u && u.role !== 'none') await refresh();
  if (cur === 'turma' && u && u.role !== 'none') { if (u.role === 'teacher') openProf(); else show('home'); }
  else if (cur === 'prof' && (!u || u.role !== 'teacher')) show('home');
  else if (cur === 'home') renderTurmaHome();
  else if (cur === 'turma') renderLogin();
}
async function refresh() {
  if (!T.user) return;
  try {
    if (T.user.role === 'teacher') {
      [T.students, T.exercises, T.subs, T.progress] = await Promise.all([T.api.listStudents(), T.api.listExercises(), T.api.listSubmissions(), T.api.listProgress()]);
    } else [T.exercises, T.subs] = await Promise.all([T.api.listExercises(), T.api.listSubmissions()]);
    T.user.shortVideo = await T.api.loadShortVideo(); ligarVideoCurto(T.user.shortVideo);
    // aluno que ficou com a opção diferente (gravação que falhou no meio, cadastro em outra aba)
    if (T.user.role === 'teacher' && T.students.some(s => !!s.shortVideo !== T.user.shortVideo)) await T.api.saveShortVideo(T.user.shortVideo, T.students);
    T.exercises.sort((a, b) => (b.created || 0) - (a.created || 0));
  } catch (e) { console.warn(e); toastTop(e.message); }
}
function toastTop(t) { const e = el(`<div class="tu-toast">${esc(t)}</div>`); document.body.appendChild(e); setTimeout(() => e.remove(), 3500); }

/* ------------------------------------------------------------------ */
/* início: tarefas do aluno / atalho do professor                      */
/* ------------------------------------------------------------------ */
const isFresh = s => !s.fbAt || s.at > s.fbAt;
function renderTurmaHome() {
  const box = $('#turmaHome'); if (!box) return;
  const u = T.user; siteTask = null;
  if (!u || u.role === 'none') { box.innerHTML = ''; return; }
  if (u.role === 'teacher') {
    const fresh = T.subs.filter(isFresh).length;
    box.innerHTML = `<button class="tu-profbtn" id="tuOpenProf"><span class="tu-pic">${ICO.edit}</span><span><b>Área do professor</b><small>${plural(T.students.length, 'aluno')} · ${plural(T.exercises.length, 'tarefa')}</small></span>${fresh ? `<span class="tu-badge">${plural(fresh, 'resposta nova', 'respostas novas')}</span>` : ''}</button>`;
    $('#tuOpenProf').onclick = openProf; return;
  }
  const subOf = id => T.subs.find(s => s.eid === id), P = readLocal();
  box.innerHTML = `<div class="tu-hw"><div class="tu-hwhead"><h2>Minhas tarefas</h2><button class="ibtn" id="tuRef" aria-label="Atualizar">${ICO.reset}</button></div>
    ${T.exercises.length ? `<div class="tu-hwgrid">${T.exercises.map(ex => { const s = subOf(ex.id);
      const tag = ex.kind === 'site' ? siteTag(siteStatus(ex, P)) : statusTag(s);
      const cls = ex.kind === 'site' ? siteCls(siteStatus(ex, P)) : statusCls(s);
      return `<button class="tu-hwcard ${cls}" data-e="${ex.id}">
      <span class="tu-kind">${KIND_ICO[ex.kind]()}</span><b>${esc(ex.title)}</b>${tag}${s && s.feedback && s.fbAt > (s.seenFb || 0) ? '<span class="tu-badge">recado</span>' : ''}</button>`; }).join('')}</div>`
      : `<p class="tu-small">Nenhuma tarefa por enquanto. Que tal uma missão?</p>`}</div>`;
  box.querySelectorAll('.tu-hwcard').forEach(b => b.onclick = () => { const ex = T.exercises.find(e => e.id === b.dataset.e); if (ex.kind === 'site') openSiteTask(ex); else openTask(ex); });
  $('#tuRef').onclick = async () => { await refresh(); renderTurmaHome(); };
}
const statusCls = s => !s ? 'new' : (s.ok || s.grade === 'ok') ? 'ok' : s.grade === 'redo' ? 'redo' : 'sent';
function statusTag(s) {
  if (!s) return '<span class="tu-tag new">nova</span>';
  if (s.grade === 'ok' || s.ok) return '<span class="tu-tag ok">✓ certo</span>';
  if (s.grade === 'redo') return '<span class="tu-tag redo">refazer</span>';
  if (s.ok === null) return '<span class="tu-tag sent">enviada</span>';
  return '<span class="tu-tag sent">tentando</span>';
}
const siteCls = st => !st.done ? 'new' : st.done >= st.total ? 'ok' : 'sent';
const siteTag = st => st.done >= st.total && st.total ? '<span class="tu-tag ok">✓ feita</span>' : st.done ? `<span class="tu-tag sent">${st.done} de ${st.total}</span>` : '<span class="tu-tag new">nova</span>';

/* ---- tarefa de atividades do site (aluno) ---- */
function openSiteTask(ex) {
  siteTask = ex;
  const P = readLocal(), st = siteStatus(ex, P), s = $('#turma');
  _show('turma');
  s.innerHTML = `<div class="tu-site">
    <div class="listhead"><span class="tu-kind big">${KIND_ICO.site()}</span><h2>${esc(ex.title)}</h2><span class="pill">${st.done} de ${st.total}</span></div>
    ${ex.statement ? `<div class="tu-statement">${esc(ex.statement)} <button class="ibtn tu-mini2" id="tuSpeak">${ICO.ear}Ouvir</button></div>` : ''}
    <div class="tu-sitegrid">${(ex.items || []).map(r => { const n = refName(r), k = starsOf(r, P);
      return `<button class="tu-siteitem ${k ? 'done' : ''}" data-r="${esc(r)}"><small>${esc(n.group)}</small><b>${esc(n.t)}</b><span class="stars">${[1, 2, 3].map(i => starSVG(i <= k)).join('')}</span></button>`; }).join('')}</div>
  </div>`;
  const sp = $('#tuSpeak'); if (sp) sp.onclick = () => speak(ex.title + '. ' + ex.statement);
  s.querySelectorAll('.tu-siteitem').forEach(b => b.onclick = () => { sfx('click'); openRef(b.dataset.r); });
}

/* ------------------------------------------------------------------ */
/* área do professor                                                   */
/* ------------------------------------------------------------------ */
let profView = 'list', profTab = 'tasks', profEx = null;
async function openProf() {
  if (!T.user || T.user.role !== 'teacher') { loginView = 'teacher'; renderLogin(); show('turma'); return; }
  profView = 'list'; show('prof'); renderProf(); await refresh(); if (cur === 'prof' && profView === 'list') renderProf();
}
function renderProf() {
  const s = $('#prof'); if (!T.user) return;
  if (profView === 'form') return renderForm();
  if (profView === 'ex') return renderExDetail();
  s.innerHTML = `${demoNote()}<div class="listhead tu-profhead"><h2>Área do professor</h2><span class="tu-grow"></span><button class="ibtn" id="tuRefP" aria-label="Atualizar">${ICO.reset}</button></div>
    <div class="seg tu-tabs"><button data-t="tasks" class="${profTab === 'tasks' ? 'on' : ''}">Tarefas (${T.exercises.length})</button><button data-t="students" class="${profTab === 'students' ? 'on' : ''}">Alunos (${T.students.length})</button><button data-t="board" class="${profTab === 'board' ? 'on' : ''}">Andamento</button><button data-t="opts" class="${profTab === 'opts' ? 'on' : ''}">Opções</button></div>
    <div id="tuTab"></div>`;
  s.querySelectorAll('.tu-tabs button').forEach(b => b.onclick = () => { profTab = b.dataset.t; renderProf(); });
  $('#tuRefP').onclick = async () => { await refresh(); renderProf(); };
  if (profTab === 'students') renderStudents(); else if (profTab === 'board') renderBoard(); else if (profTab === 'opts') renderOpts(); else renderTasks();
}
const targets = ex => ex.toAll ? T.students : T.students.filter(s => (ex.to || []).includes(s.id));
function renderTasks() {
  const box = $('#tuTab');
  box.innerHTML = `<div class="tu-row tu-new"><button class="ibtn primary" data-k="site">${ICO.plus}Atividades do site</button><button class="ibtn primary" data-k="circuit">${ICO.plus}Tarefa de circuito</button><button class="ibtn primary" data-k="code">${ICO.plus}Tarefa de blocos</button></div>
    ${T.exercises.length ? `<div class="tu-list">${T.exercises.map(ex => {
      const who = targets(ex), whoTxt = ex.toAll ? 'todos os alunos' : plural(who.length, 'aluno');
      let counts = '';
      if (ex.kind === 'site') { const full = who.filter(st => { const x = siteStatus(ex, progOf(st.id)); return x.total && x.done >= x.total; }).length; counts = `<span class="tu-count ok" title="terminaram">✓ ${full}/${who.length}</span>`; }
      else { const subs = T.subs.filter(s => s.eid === ex.id), ok = subs.filter(s => s.ok || s.grade === 'ok').length, fresh = subs.filter(isFresh).length;
        counts = `<span class="tu-count" title="respostas">${subs.length}/${who.length}</span><span class="tu-count ok" title="certas">✓ ${ok}</span>${fresh ? `<span class="tu-badge">${plural(fresh, 'nova')}</span>` : ''}`; }
      return `<button class="tu-item" data-e="${ex.id}"><span class="tu-kind">${KIND_ICO[ex.kind]()}</span><span class="tu-grow"><b>${esc(ex.title)}</b><small>${ex.kind === 'site' ? plural((ex.items || []).length, 'atividade') : CHECK_OPTS[ex.check || 0].t} · para ${whoTxt}</small></span>${counts}</button>`; }).join('')}</div>`
      : `<p class="tu-small">Nenhuma tarefa ainda. Escolha atividades do site (missões, ciências, blocos, treino) ou crie um circuito ou programa seu, e envie para os alunos que quiser.</p>`}`;
  box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => newDraft(b.dataset.k));
  box.querySelectorAll('.tu-item').forEach(b => b.onclick = () => { profEx = b.dataset.e; profView = 'ex'; renderProf(); });
}
function renderStudents() {
  const box = $('#tuTab');
  box.innerHTML = `<form class="tu-row tu-addst" id="tuAdd"><input name="n" placeholder="Nome do aluno" required maxlength="40"><input name="u" placeholder="usuário (opcional)" maxlength="20" class="tu-user" autocapitalize="none" autocomplete="off"><input name="p" placeholder="senha (opcional)" maxlength="30" class="tu-user" autocapitalize="none" autocomplete="off" spellcheck="false"><button class="ibtn primary">${ICO.plus}Criar login</button>
      ${T.students.length ? `<button type="button" class="ibtn" id="tuPrint">${ICO.print}Imprimir cartões</button>` : ''}</form>
    <p class="tu-small">Escolha o usuário e a senha (pelo menos 6 letras ou números) ou deixe em branco para o site criar: usuário pelo primeiro nome e senha de 6 números. O progresso dele fica salvo no servidor e aparece em qualquer computador.</p>
    ${T.students.length ? `<div class="tu-tablewrap"><table class="tu-table"><thead><tr><th>Nome</th><th>Usuário</th><th>Senha</th><th>Estrelas</th><th>Último acesso</th><th></th></tr></thead><tbody>
      ${T.students.map(s => { const p = T.progress.find(x => x.id === s.id), sm = summary(progOf(s.id));
        return `<tr><td><b>${esc(s.name)}</b></td><td><code>${esc(s.login)}</code></td><td><code>${esc(s.pin)}</code></td>
        <td class="tu-stars">${sm.map(x => `<span title="${x.n}: ${x.v} de ${x.max}">${x.n} <b>${x.v}</b></span>`).join('')}</td>
        <td>${p ? when(p.at) : '–'}</td>
        <td class="tu-acts"><button class="ibtn tu-mini2" data-ren="${s.id}">${ICO.edit}Nome</button><button class="ibtn tu-mini2" data-pin="${s.id}">${ICO.key}Nova senha</button><button class="ibtn tu-mini" data-del="${s.id}" aria-label="Remover ${esc(s.name)}">${ICO.trash}</button></td></tr>`; }).join('')}
    </tbody></table></div>` : ''}`;
  const f = $('#tuAdd');
  f.onsubmit = async e => { e.preventDefault(); const n = f.n.value.trim(), u = f.u.value.trim(), pw = f.p.value.trim(); if (!n) return;
    if (pw && pw.length < 6) { toastTop('A senha precisa ter pelo menos 6 letras ou números.'); return; } f.querySelector('.primary').disabled = true;
    try { const st = await T.api.addStudent(n, u, T.students, pw); T.students.push(st); T.students.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')); sfx('place'); toastTop(`Login criado: ${st.login} / ${st.pin}`); }
    catch (x) { toastTop(x.message); }
    renderProf(); setTimeout(() => { const i = $('#tuAdd input'); if (i) i.focus(); }, 0); };
  const pr = $('#tuPrint'); if (pr) pr.onclick = printCards;
  const find = id => T.students.find(s => s.id === id);
  box.querySelectorAll('[data-ren]').forEach(b => b.onclick = async () => {
    const st = find(b.dataset.ren), n = prompt('Nome do aluno:', st.name); if (!n || !n.trim()) return;
    try { await T.api.renameStudent(st, n); st.name = n.trim(); } catch (x) { toastTop(x.message); } renderProf(); });
  box.querySelectorAll('[data-pin]').forEach(b => b.onclick = async () => {
    const st = find(b.dataset.pin);
    const pw = prompt(`Nova senha para ${st.name} (pelo menos 6 letras ou números).\nDeixe em branco para o site criar uma. A antiga deixa de valer.`, '');
    if (pw === null) return;
    try { st.pin = await T.api.newPin(st, pw); toastTop(`Nova senha de ${st.name}: ${st.pin}`); } catch (x) { toastTop(x.message); } renderProf(); });
  box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const st = find(b.dataset.del);
    if (!confirm(`Remover ${st.name} da turma? O login, as respostas e as estrelas dele serão apagados.`)) return;
    try { await T.api.removeStudent(st); T.students = T.students.filter(s => s !== st); T.subs = T.subs.filter(s => s.sid !== st.id); T.progress = T.progress.filter(p => p.id !== st.id); }
    catch (x) { toastTop(x.message); }
    renderProf();
  });
}
function renderBoard() {
  const box = $('#tuTab'), exs = T.exercises.slice().reverse();
  if (!T.students.length) { box.innerHTML = '<p class="tu-small">Crie logins na aba Alunos para ver o andamento da turma.</p>'; return; }
  const cell = (ex, st) => {
    if (!ex.toAll && !(ex.to || []).includes(st.id)) return '<td class="tu-na">·</td>';
    if (ex.kind === 'site') { const x = siteStatus(ex, progOf(st.id)); return `<td>${x.total && x.done >= x.total ? '<span class="tu-tag ok">✓</span>' : x.done ? `<span class="tu-tag sent">${x.done}/${x.total}</span>` : '<span class="tu-tag">–</span>'}</td>`; }
    const s = T.subs.find(x => x.eid === ex.id && x.sid === st.id);
    return `<td>${s ? `<button class="tu-cellbtn" data-sub="${s.id}" title="Ver resposta">${statusTag(s)}</button>` : '<span class="tu-tag">–</span>'}</td>`;
  };
  box.innerHTML = `<div class="tu-tablewrap"><table class="tu-table tu-board"><thead><tr><th>Aluno</th>${summary({}).map(x => `<th title="estrelas">${x.n}</th>`).join('')}${exs.map(ex => `<th class="tu-exth" title="${esc(ex.title)}">${esc(ex.title)}</th>`).join('')}</tr></thead><tbody>
    ${T.students.map(st => `<tr><td><b>${esc(st.name)}</b></td>${summary(progOf(st.id)).map(x => `<td class="tu-num">${x.v}<small>/${x.max}</small></td>`).join('')}${exs.map(ex => cell(ex, st)).join('')}</tr>`).join('')}
  </tbody></table></div><p class="tu-small">Estrelas: de 1 a 3 por atividade. Clique numa resposta para abrir.</p>`;
  box.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { const sub = T.subs.find(x => x.id === b.dataset.sub); openReview(T.exercises.find(e => e.id === sub.eid), sub); });
}
function renderOpts() {
  const box = $('#tuTab'), on = !!T.user.shortVideo;
  box.innerHTML = `<div class="tu-card tu-ops"><label class="tu-chk"><input type="checkbox" id="tuShortV" ${on ? 'checked' : ''}> <b>Vídeo no curto-circuito</b></label>
    <p class="tu-small">Quando um circuito entra em curto, o vídeo aparece na tela e some sozinho no fim. Vale para você e para todos os alunos com login. Quem já está com o site aberto recebe a mudança ao recarregar a página.</p>
    <div class="tu-row"><button class="ibtn" id="tuShortT">${ICO.eye}Ver o vídeo</button></div></div>`;
  const c = $('#tuShortV');
  c.onchange = async () => {
    const v = c.checked; c.disabled = true;
    try { await T.api.saveShortVideo(v, T.students); T.user.shortVideo = v; ligarVideoCurto(v); toastTop(v ? 'Vídeo no curto-circuito ligado.' : 'Vídeo no curto-circuito desligado.'); }
    catch (e) { console.warn(e); await refresh(); toastTop('Não consegui salvar: ' + e.message); }
    if (cur === 'prof' && profView === 'list' && profTab === 'opts') renderOpts();
  };
  $('#tuShortT').onclick = () => tocarVideoCurto(tocou => { if (!tocou) toastTop('O vídeo não tocou. Confira a internet e se o YouTube está liberado nesta rede.'); });
}
function printCards() {
  const site = location.href.split('#')[0];
  const w = window.open('', '_blank'); if (!w) return;
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Cartões da turma</title><style>
    body{font-family:system-ui,sans-serif;display:grid;grid-template-columns:repeat(2,1fr);gap:12px;padding:12px}
    .c{border:2px dashed #999;border-radius:14px;padding:14px;break-inside:avoid}.c h3{margin:0 0 6px}.c p{margin:3px 0;font-size:16px}.c b{font-family:monospace;font-size:20px}
    small{color:#666}</style>${T.students.map(s => `<div class="c"><h3>⚡ ${esc(s.name)}</h3><p>Usuário: <b>${esc(s.login)}</b></p><p>Senha: <b>${esc(s.pin)}</b></p><small>${esc(site)}</small></div>`).join('')}<script>print()<\/script>`);
  w.document.close();
}

/* ---- criar / editar tarefa ---- */
function newDraft(kind) {
  draft = { kind, title: '', statement: '', check: 2, timeCounts: true, fixStart: true, palette: PAL_ALL.map((p, i) => p.type ? i : -1).filter(i => i >= 0), toAll: true, to: [],
    start: null, solution: null, expected: null, items: [] };
  profView = 'form'; renderProf();
}
function editDraft(ex) {
  draft = clone(ex);
  ['start', 'solution', 'expected'].forEach(k => { if (typeof draft[k] === 'string') draft[k] = JSON.parse(draft[k]); });
  draft.items = draft.items || []; draft.to = draft.to || [];
  profView = 'form'; renderProf();
}
function siteItemsHTML(d) {
  const sel = new Set(d.items || []);
  return `<div class="tu-lbl">Atividades (${sel.size} escolhida${sel.size === 1 ? '' : 's'})
    <div class="tu-cat">${catalog().map(g => `<details ${g.items.some(i => sel.has(i.ref)) ? 'open' : ''}><summary>${esc(g.name)} <small>${g.items.filter(i => sel.has(i.ref)).length}/${g.items.length}</small></summary>
      <div class="tu-catitems">${g.items.map(i => `<label class="chip"><input type="checkbox" name="item" value="${esc(i.ref)}" ${sel.has(i.ref) ? 'checked' : ''}>${esc(i.t)}</label>`).join('')}</div></details>`).join('')}</div></div>`;
}
function renderForm() {
  const d = draft, s = $('#prof'), circ = d.kind === 'circuit', site = d.kind === 'site';
  const hasStart = circ ? d.start && d.start.comps.length : d.start && d.start.length;
  const hasSol = circ ? d.solution && d.solution.comps.length : d.expected;
  s.innerHTML = `<div class="listhead"><h2>${d.id ? 'Editar' : 'Nova'} tarefa: ${KIND_NAME[d.kind]}</h2></div>
  <form class="tu-form" id="tuForm">
    <label class="tu-lbl">Título<input name="title" required maxlength="60" value="${esc(d.title)}" placeholder="${site ? 'ex.: Semana dos átomos' : 'ex.: Duas lâmpadas com um interruptor'}"></label>
    <label class="tu-lbl">${site ? 'Recado (opcional)' : 'Enunciado'}<textarea name="statement" rows="${site ? 2 : 5}" maxlength="2000" placeholder="${site ? 'ex.: Faça estes desafios até sexta.' : 'Escreva o que o aluno precisa fazer. Ele pode ouvir o texto em voz alta.'}">${esc(d.statement)}</textarea></label>
    ${site ? siteItemsHTML(d) : `
    <div class="tu-lbl">${circ ? 'Circuito' : 'Blocos'}
      <div class="tu-build">
        <div class="tu-step ${hasStart ? 'done' : ''}"><b>1</b><span>${circ ? 'Peças que o aluno já recebe' : 'Blocos que o aluno já recebe'}<small>${hasStart ? (circ ? d.start.comps.length + ' peças' : d.start.length + ' blocos') : 'opcional'}</small></span></div>
        <div class="tu-step ${hasSol ? 'done' : ''}"><b>2</b><span>Resposta certa<small>${hasSol ? 'pronta ✓' : d.check ? 'precisa, para corrigir sozinho' : 'opcional'}</small></span></div>
        <button type="button" class="ibtn primary" id="tuBuild">${ICO.edit}${hasStart || hasSol ? 'Editar montagem' : 'Montar'}</button>
      </div>
      ${circ ? `<label class="tu-chk"><input type="checkbox" name="fixStart" ${d.fixStart ? 'checked' : ''}> As peças que o aluno recebe ficam presas no lugar</label>` : `<label class="tu-chk"><input type="checkbox" name="timeCounts" ${d.timeCounts ? 'checked' : ''}> O tempo de cada passo conta (bloco esperar)</label>`}
    </div>
    <div class="tu-lbl">Correção automática
      <div class="tu-opts">${CHECK_OPTS.map(o => `<label class="tu-opt"><input type="radio" name="check" value="${o.v}" ${+d.check === o.v ? 'checked' : ''}><span><b>${o.t}</b><small>${o.s}</small></span></label>`).join('')}</div>
    </div>`}
    ${circ ? `<div class="tu-lbl">Peças que o aluno pode pegar<div class="tu-pal">${PAL_ALL.map((p, i) => p.h ? `<div class="tu-palh">${esc(p.h)}</div>` : `<label class="tu-pp"><input type="checkbox" name="pal" value="${i}" ${d.palette.includes(i) ? 'checked' : ''}>${mini(p.type, Object.assign({ closed: p.type === 'sw' }, p), { on: true, b: p.type === 'led' ? .8 : 0 })}<span>${palName(p)}</span></label>`).join('')}</div>
      <div class="tu-row"><button type="button" class="ibtn tu-mini2" data-pal="all">Todas</button><button type="button" class="ibtn tu-mini2" data-pal="none">Nenhuma</button></div></div>` : ''}
    <div class="tu-lbl">Enviar para
      <label class="tu-chk"><input type="checkbox" name="toAll" ${d.toAll ? 'checked' : ''}> Todos os alunos (${T.students.length}), inclusive os que entrarem depois</label>
      <div class="tu-who2" ${d.toAll ? 'hidden' : ''}>${T.students.map(st => `<label class="chip"><input type="checkbox" name="to" value="${st.id}" ${d.to.includes(st.id) ? 'checked' : ''}>${esc(st.name)}</label>`).join('') || '<span class="tu-small">Crie logins na aba Alunos.</span>'}</div>
    </div>
    <p class="tu-err" id="tuFormErr"></p>
    <div class="tu-row"><button type="button" class="ibtn" id="tuCancel">Cancelar</button><button class="ibtn go">${ICO.send}${d.id ? 'Salvar e enviar' : 'Enviar aos alunos'}</button></div>
  </form>`;
  const f = $('#tuForm');
  const readForm = () => {
    d.title = f.title.value; d.statement = f.statement.value;
    if (site) d.items = [...f.querySelectorAll('[name=item]:checked')].map(i => i.value);
    else d.check = +f.querySelector('[name=check]:checked').value;
    if (circ) { d.fixStart = f.fixStart.checked; d.palette = [...f.querySelectorAll('[name=pal]:checked')].map(i => +i.value); }
    else if (!site) d.timeCounts = f.timeCounts.checked;
    d.toAll = f.toAll.checked; d.to = [...f.querySelectorAll('[name=to]:checked')].map(i => i.value);
  };
  f.toAll.onchange = () => { f.querySelector('.tu-who2').hidden = f.toAll.checked; };
  f.querySelectorAll('[data-pal]').forEach(b => b.onclick = () => f.querySelectorAll('[name=pal]').forEach(i => i.checked = b.dataset.pal === 'all'));
  f.querySelectorAll('[name=check]').forEach(r => r.onchange = () => { readForm(); renderForm(); });
  f.querySelectorAll('[name=item]').forEach(r => r.onchange = () => {
    const n = f.querySelectorAll('[name=item]:checked').length; const lb = f.querySelector('.tu-cat').parentElement.firstChild; lb.textContent = `Atividades (${n} escolhida${n === 1 ? '' : 's'})`;
    const det = r.closest('details'); det.querySelector('summary small').textContent = `${det.querySelectorAll('[name=item]:checked').length}/${det.querySelectorAll('[name=item]').length}`;
  });
  const bb = $('#tuBuild'); if (bb) bb.onclick = () => { readForm(); openAuthor(); };
  $('#tuCancel').onclick = () => { draft = null; profView = d.id ? 'ex' : 'list'; renderProf(); };
  f.onsubmit = async e => {
    e.preventDefault(); readForm();
    const err = $('#tuFormErr');
    if (!d.title.trim()) { err.textContent = 'Dê um título para a tarefa.'; return; }
    if (site && !d.items.length) { err.textContent = 'Escolha pelo menos uma atividade.'; return; }
    if (!site && d.check && !hasSol) { err.textContent = 'Para corrigir sozinho, monte a resposta certa (botão Montar, passo 2).'; return; }
    const to = d.toAll ? [] : d.to;
    if (!d.toAll && !to.length) { err.textContent = T.students.length ? 'Escolha pelo menos um aluno (ou marque “Todos”).' : 'Crie logins na aba Alunos antes de enviar.'; return; }
    const ex = Object.assign({}, d, { to, title: d.title.trim(), statement: d.statement.trim(),
      start: JSON.stringify(d.start || null), solution: JSON.stringify(d.solution || null), expected: JSON.stringify(d.expected || null) });
    delete ex.solutionProg;
    if (ex.solutionProgRec) ex.solutionProgRec = clone(ex.solutionProgRec);
    f.querySelector('.go').disabled = true;
    try { const saved = await T.api.saveExercise(ex); const i = T.exercises.findIndex(x => x.id === saved.id); if (i >= 0) T.exercises[i] = saved; else T.exercises.unshift(saved);
      const n = d.toAll ? 'todos os alunos' : plural(to.length, 'aluno');
      sfx('win'); toastTop(`Tarefa enviada para ${n}!`); draft = null; profEx = saved.id; profView = 'ex'; renderProf(); }
    catch (x) { err.textContent = x.message; f.querySelector('.go').disabled = false; }
  };
}

/* ---- detalhe da tarefa: respostas dos alunos ---- */
function renderExDetail() {
  const ex = T.exercises.find(e => e.id === profEx); if (!ex) { profView = 'list'; return renderProf(); }
  const s = $('#prof'), site = ex.kind === 'site', who = targets(ex);
  let table;
  if (site) {
    const items = ex.items || [];
    table = `<div class="tu-tablewrap"><table class="tu-table tu-board"><thead><tr><th>Aluno</th><th>Feitas</th>${items.map(r => `<th class="tu-exth" title="${esc(refName(r).group + ' · ' + refName(r).t)}">${esc(refName(r).t)}</th>`).join('')}</tr></thead><tbody>
      ${who.map(st => { const P = progOf(st.id), x = siteStatus(ex, P);
        return `<tr><td><b>${esc(st.name)}</b></td><td>${x.done >= x.total ? '<span class="tu-tag ok">✓ todas</span>' : `${x.done}/${x.total}`}</td>${items.map(r => { const k = starsOf(r, P); return `<td class="tu-st">${k ? [1, 2, 3].map(i => starSVG(i <= k)).join('') : '–'}</td>`; }).join('')}</tr>`; }).join('')}
    </tbody></table></div>`;
  } else {
    const rows = who.map(st => ({ st, sub: T.subs.find(x => x.eid === ex.id && x.sid === st.id) }));
    table = `<table class="tu-table"><thead><tr><th>Aluno</th><th>Situação</th><th>Tentativas</th><th>Enviou</th><th></th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${esc(r.st.name)}</td><td>${statusTag(r.sub)}${r.sub && r.sub.sawAnswer ? ' <span class="tu-tag sent" title="abriu a resposta certa">viu resposta</span>' : ''}${r.sub && r.sub.everOk && !r.sub.ok ? ' <span class="tu-small">(já acertou antes)</span>' : ''}${r.sub && isFresh(r.sub) ? ' <span class="tu-badge">nova</span>' : ''}</td>
      <td>${r.sub ? r.sub.tries || 1 : '–'}</td><td>${r.sub ? when(r.sub.at) : '–'}</td>
      <td>${r.sub ? `<button class="ibtn tu-mini2" data-sub="${r.sub.id}">${ICO.eye}Ver resposta</button>` : ''}</td></tr>`).join('')}
    </tbody></table>`;
  }
  s.innerHTML = `<div class="listhead"><span class="tu-kind big">${KIND_ICO[ex.kind]()}</span><h2>${esc(ex.title)}</h2></div>
    ${ex.statement ? `<div class="tu-statement">${esc(ex.statement)}</div>` : ''}
    <p class="tu-small">Para: ${ex.toAll ? 'todos os alunos' : esc(who.map(x => x.name).join(', ') || 'ninguém')}</p>
    <div class="tu-row" style="margin:10px 0 16px">${site ? '' : `<span class="pill">${CHECK_OPTS[ex.check || 0].t}</span><button class="ibtn" id="tuTry">${ICO.eye}Testar como aluno</button>`}
      <button class="ibtn" id="tuEdit">${ICO.edit}Editar</button><button class="ibtn" id="tuDel">${ICO.trash}Excluir</button><button class="ibtn" id="tuRef2" aria-label="Atualizar">${ICO.reset}</button></div>
    ${who.length ? table : '<p class="tu-small">Nenhum aluno recebeu esta tarefa ainda.</p>'}`;
  $('#tuEdit').onclick = () => editDraft(ex);
  const tr = $('#tuTry'); if (tr) tr.onclick = () => openTask(ex, 'try');
  $('#tuRef2').onclick = async () => { await refresh(); renderProf(); };
  $('#tuDel').onclick = async () => { if (!confirm('Excluir esta tarefa? Os alunos deixam de vê-la e as respostas são apagadas.')) return;
    try { await T.api.deleteExercise(ex.id); T.exercises = T.exercises.filter(e => e !== ex); T.subs = T.subs.filter(x => x.eid !== ex.id); profView = 'list'; renderProf(); } catch (x) { toastTop(x.message); } };
  s.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => openReview(ex, T.subs.find(x => x.id === b.dataset.sub)));
}

const parseEx = ex => { const o = Object.assign({}, ex); ['start', 'solution', 'expected'].forEach(k => { if (typeof o[k] === 'string') { try { o[k] = JSON.parse(o[k]); } catch (e) { o[k] = null; } } }); return o; };
const emptyCirc = () => ({ comps: [], wires: [] });
// paleta do aluno: só as peças escolhidas, mantendo os títulos de grupo que ainda têm peças
function palFor(idx) {
  const sel = new Set(idx || []), out = [];
  PAL_ALL.forEach((p, i) => { if (p.h) out.push(p); else if (sel.has(i)) out.push(p); });
  return out.filter((p, i) => !p.h || (out[i + 1] && !out[i + 1].h));
}
function setProg(p) {
  // blocos salvos guardam ids "b12": o contador global precisa passar deles
  C.prog = clone(p || []);
  const walk = l => l.forEach(b => { const n = +String(b.id).slice(1); if (n >= bid) bid = n + 1; if (b.body) walk(b.body); });
  walk(C.prog); renderBPal(); renderProg();
}

function loadBoard(state, fixed) {
  const st = clone(state || emptyCirc());
  if (fixed !== undefined) { st.comps.forEach(c => c.fixed = fixed); st.wires.forEach(w => w.fixed = fixed); }
  if (typeof simReset === 'function') simReset();
  histReset(); L.sim = null; L.comps = st.comps; L.wires = st.wires; L.sel = null; L.selW = null; L.pend = null; L.hint = null; L.done = false; L.ang = {}; L.off = {};
  let max = 0; [...L.comps, ...L.wires].forEach(o => { const n = +String(o.id).replace(/\D/g, ''); if (n > max) max = n; });
  L.nid = Math.max(L.nid, max + 1);
  update();
}
const boardState = () => ({ comps: clone(L.comps).map(c => Object.assign(c, { pressed: false, burnt: false })), wires: clone(L.wires) });

function enterEx(o) {
  // o: {mode, kind, ex, back, sub?}
  if (EX) endEx(true);
  const keepLab = L.labSaved, keepProg = clone(C.prog), keepCh = C.ch;
  EX = Object.assign({ screen: o.kind === 'circuit' ? 'lab' : 'code', keepLab, keepProg, keepCh, tries: 0, sawAnswer: false }, o);
  if (o.kind === 'circuit') {
    if (typeof setGrid === 'function') setGrid(20, 12);
    _show('lab'); L.mission = null;
    if ($('#simbar')) $('#simbar').hidden = false;
    if ($('#exSel')) $('#exSel').closest('label').hidden = true;
    $('#mbar').hidden = true; $('#labtools').hidden = false; $('#demoBtn').hidden = true; $('#clearBtn').hidden = o.mode !== 'author';
    document.querySelector('#lab .stagecol').prepend(exBar);
  } else {
    _show('code'); if (!$('#placa').firstChild) placaInit();
    C.ch = -1; C.hlOps = []; C.S = S0(); placaDraw();
    $('#chips').hidden = true; $('#cBtns').hidden = true; $('#cStrips').innerHTML = '';
    $('#cBubble').textContent = o.mode === 'author' ? 'Monte os blocos e aperte Rodar.' : 'Leia a tarefa lá em cima e aperte Rodar para testar.'; setMood('cMascot', 'happy');
    $('#code').prepend(exBar);
  }
  exBar.hidden = false;
  L.labSaved = keepLab;
}
function endEx(silent) {
  if (!EX) return;
  const e = EX; EX = null;
  exBar.hidden = true; L.hint = null;
  $('#demoBtn').hidden = false; $('#clearBtn').hidden = false; $('#chips').hidden = false;
  if ($('#exSel')) $('#exSel').closest('label').hidden = false;
  if (e.kind === 'code') { if (C.running) C.stop = true; C.prog = e.keepProg; C.ch = e.keepCh; }
  L.labSaved = e.keepLab;
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function exitEx(to) {
  const e = EX; endEx();
  if (to === 'prof') { show('prof'); renderProf(); }
  else show(to || 'home');
  if (e) L.labSaved = e.keepLab; // o laboratório livre volta como estava
  if (e && e.after) e.after();
}

/* ---- barra da tarefa ---- */
function speak(text) {
  if (!window.speechSynthesis) return toastTop('Este navegador não lê em voz alta.');
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'pt-BR'; u.rate = .95;
  const v = speechSynthesis.getVoices().find(v => /pt-BR|pt_BR/i.test(v.lang)); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function barStatement(ex) {
  return `<div class="tu-exhead"><span class="tu-kind">${KIND_ICO[ex.kind]()}</span><h3>${esc(ex.title || 'Tarefa')}</h3>${ex.statement ? `<button class="ibtn tu-mini2" id="tuSpeak">${ICO.ear}Ouvir</button>` : ''}</div>
    ${ex.statement ? `<div class="tu-statement">${esc(ex.statement)}</div>` : ''}`;
}
function wireSpeak(ex) { const b = $('#tuSpeak'); if (b) b.onclick = () => speak(ex.title + '. ' + ex.statement); }

/* ---- professor montando ---- */
function openAuthor() {
  const d = draft, circ = d.kind === 'circuit';
  enterEx({ mode: 'author', kind: d.kind, ex: d, back: 'prof', step: 1 });
  if (circ) { renderPal(PAL_ALL); loadBoard(d.start, false); }
  else setProg(d.start);
  renderAuthorBar();
}
function authorSave() {
  const d = draft, circ = d.kind === 'circuit';
  if (circ) { const st = boardState(); if (EX.step === 1) d.start = st; else d.solution = st; }
  else { if (EX.step === 1) d.start = clone(C.prog); else d.solutionProg = clone(C.prog); }
}
function renderAuthorBar() {
  const d = draft, circ = d.kind === 'circuit', step = EX.step;
  const recOk = !circ && d.expected && d.solutionProgRec && JSON.stringify(d.solutionProgRec) === JSON.stringify(C.prog);
  exBar.innerHTML = `<div class="tu-exhead"><h3>Montar: ${esc(d.title || 'nova tarefa')}</h3>
      <div class="seg"><button data-step="1" class="${step === 1 ? 'on' : ''}">1 · O aluno recebe</button><button data-step="2" class="${step === 2 ? 'on' : ''}">2 · Resposta certa</button></div>
      <span class="tu-grow"></span><button class="ibtn go" id="tuDone">${ICO.check}Pronto</button></div>
    <p class="tu-help">${step === 1
      ? (circ ? 'Coloque as peças (e fios) que o aluno já encontra na placa. Pode deixar vazio.' : 'Arraste os blocos que o aluno já encontra no programa. Pode deixar vazio.')
      : (circ ? 'Monte o circuito funcionando, do jeito certo. O sistema compara o que acende, toca e gira, em todas as posições dos interruptores e botões.'
        : (recOk ? '✓ Resposta gravada. Se mudar os blocos, aperte Rodar de novo.' : 'Monte o programa certo e aperte <b>Rodar</b> para gravar o que a placa faz.'))}</p>
    ${step === 2 ? `<div class="tu-row">${circ ? `<button class="ibtn" id="tuCopyStart">Começar a partir do passo 1</button>` : `<button class="ibtn" id="tuCopyStart">Copiar blocos do passo 1</button>`}</div>` : ''}
    <div id="tuRec"></div>`;
  if (!circ && step === 2 && d.expected) $('#tuRec').innerHTML = expStrips(d.expected, d.timeCounts);
  exBar.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
    const n = +b.dataset.step; if (n === EX.step) return; authorSave(); EX.step = n;
    if (circ) loadBoard(n === 1 ? d.start : (d.solution || d.start), false);
    else setProg(n === 1 ? d.start : (d.solutionProg || d.solutionProgRec || d.start));
    renderAuthorBar();
  });
  const cs = $('#tuCopyStart');
  if (cs) cs.onclick = () => { if (circ) loadBoard(d.start, false); else setProg(d.start); renderAuthorBar(); };
  $('#tuDone').onclick = () => {
    authorSave();
    if (!circ && d.solutionProg && d.solutionProg.length && !(d.solutionProgRec && JSON.stringify(d.solutionProgRec) === JSON.stringify(d.solutionProg))) {
      if (!confirm('A resposta certa ainda não foi gravada (aperte Rodar no passo 2). Sair mesmo assim?')) return;
    }
    exitEx('prof'); profView = 'form'; renderProf();
  };
}

/* ---- aluno resolvendo (ou professor testando) ---- */
function openTask(rawEx, how) {
  const ex = parseEx(rawEx), circ = ex.kind === 'circuit';
  const sub = how === 'try' ? null : T.subs.find(s => s.eid === ex.id && s.sid === T.user.uid);
  enterEx({ mode: how === 'try' ? 'try' : 'student', kind: ex.kind, ex, back: how === 'try' ? 'prof' : 'home', sub });
  const saved = sub && sub.data ? JSON.parse(sub.data) : null;
  if (circ) { renderPal(palFor(ex.palette)); if (saved) loadBoard(saved); else loadBoard(ex.start, !!ex.fixStart); if (saved && ex.fixStart) markFixed(ex.start); }
  else setProg(saved || ex.start);
  if (sub && sub.feedback && sub.fbAt > (sub.seenFb || 0) && how !== 'try') { T.api.markFeedbackSeen(sub.id).catch(() => {}); sub.seenFb = Date.now(); }
  renderStudentBar();
}
function markFixed(start) {
  // peças fixas do enunciado continuam presas quando o aluno volta à tarefa
  if (!start) return; const key = c => [c.type, c.x, c.y, c.rot].join(',');
  const ks = new Set(start.comps.map(key)); L.comps.forEach(c => { if (ks.has(key(c))) c.fixed = true; });
  const wk = w => [w.x1, w.y1, w.x2, w.y2].join(','); const ws = new Set(start.wires.map(wk)); L.wires.forEach(w => { if (ws.has(wk(w))) w.fixed = true; });
  update();
}
function renderStudentBar(result) {
  const { ex, sub, mode } = EX, lvl = +ex.check || 0, circ = ex.kind === 'circuit';
  const goal = lvl >= 2 && !circ && ex.expected ? expStrips(ex.expected, ex.timeCounts, result && result.got) : '';
  const fb = sub && (sub.feedback || sub.grade) ? `<div class="tu-fb ${sub.grade || ''}"><b>${sub.grade === 'ok' ? '✓ O professor marcou como certo.' : sub.grade === 'redo' ? 'O professor pediu para refazer.' : 'Recado do professor:'}</b> ${esc(sub.feedback || '')}</div>` : '';
  exBar.innerHTML = `${barStatement(ex)}${fb}
    <div class="tu-exfoot"><svg class="mascot" viewBox="0 0 120 120" id="tuMascot"></svg><div class="bubble" id="tuBubble"></div>
      <div class="tu-row">
        ${circ ? `<button class="ibtn" id="tuRestart" aria-label="Recomeçar">${ICO.reset}</button>` : ''}
        ${lvl >= 3 ? `<button class="ibtn" id="tuAnswer">${ICO.eye}Ver resposta</button>` : ''}
        ${circ ? `<button class="ibtn go" id="tuSend">${lvl ? ICO.check + 'Conferir' : ICO.send + 'Enviar'}</button>` : (lvl ? '' : `<button class="ibtn go" id="tuSend">${ICO.send}Enviar</button>`)}
      </div></div>
    <div id="tuResult">${goal}${result && result.html ? result.html : ''}</div>`;
  $('#tuMascot').innerHTML = mascotSVG(result ? (result.ok ? 'wow' : 'oops') : 'happy');
  $('#tuBubble').textContent = result ? result.msg : (mode === 'try' ? 'Testando como aluno.' :
    lvl ? (circ ? 'Monte e aperte “Conferir”.' : 'Monte o programa e aperte Rodar: eu confiro.') : (sub ? 'Você já enviou. Pode mudar e enviar de novo.' : 'Quando terminar, aperte Enviar.'));
  wireSpeak(ex);
  const rs = $('#tuRestart'); if (rs) rs.onclick = () => { loadBoard(ex.start, !!ex.fixStart); renderStudentBar(); };
  const an = $('#tuAnswer'); if (an) an.onclick = showAnswer;
  const sd = $('#tuSend'); if (sd) sd.onclick = () => circ ? checkCircuitAndSend() : sendCode(null);
}
async function doSubmit(payload) {
  if (EX.mode !== 'student') return true;
  try { const s = await T.api.submit(EX.ex, Object.assign({ sawAnswer: EX.sawAnswer || !!(EX.sub && EX.sub.sawAnswer) }, payload));
    EX.sub = s; const i = T.subs.findIndex(x => x.id === s.id); if (i >= 0) T.subs[i] = s; else T.subs.push(s); return true; }
  catch (e) { toastTop(e.message); return false; }
}
function showAnswer() {
  const ex = EX.ex; EX.sawAnswer = true;
  if (ex.kind === 'circuit') {
    if (!confirm('Trocar o seu circuito pela resposta certa?')) return;
    loadBoard(ex.solution); renderStudentBar({ ok: false, msg: 'Esta é a resposta certa. Observe e tente montar sozinho depois!' });
  } else if (ex.solutionProgRec) {
    runProgram(clone(ex.solutionProgRec), true).then(() => { if (EX) renderStudentBar({ ok: false, msg: 'Assim a placa deve funcionar.' }); });
  }
}

/* ------------------------------------------------------------------ */
/* correção de circuitos                                               */
/* ------------------------------------------------------------------ */
const inputsOf = comps => comps.filter(c => c.type === 'sw' || c.type === 'btn')
  .sort((a, b) => a.type.localeCompare(b.type) || String(a.label || '').localeCompare(String(b.label || '')) || a.y - b.y || a.x - b.x);
const outKey = c => c.type === 'led' ? 'led' + c.color : ['lamp', 'motor', 'buzzer'].includes(c.type) ? c.type : null;
const isOn = (c, s) => { const r = s.c[c.id] || {}; return c.type === 'lamp' ? (r.b || 0) > .3 : c.type === 'motor' ? !!r.speed : !!r.on; };
const keyName = k => k.startsWith('led') ? 'LED ' + LEDC[k.slice(3)].n : TYPES[k].n.toLowerCase();
const keyMini = (k, on) => k.startsWith('led') ? mini('led', { color: k.slice(3) }, { on, b: on ? 1 : 0 }) : k === 'lamp' ? mini('lamp', {}, { b: on ? 1 : 0 })
  : k === 'motor' ? `<span class="tu-mot">${mini('motor', {}, {})}<i>${on ? '↻' : '■'}</i></span>` : mini(k, {}, { on });
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
function outCounts(comps, s) { const o = {}; for (const c of comps) { const k = outKey(c); if (!k) continue; o[k] = o[k] || { n: 0, on: 0, ids: [] }; o[k].n++; o[k].ids.push(c.id); if (isOn(c, s)) o[k].on++; } return o; }
function inputCombos(n) { const r = []; for (let m = 0; m < (1 << Math.min(n, 6)); m++) r.push([...Array(n)].map((_, i) => !!(m >> i & 1))); return r; }
function checkCircuit(sol, comps, wires) {
  const res = { ok: true, problems: [], rows: [], ring: [] };
  comps = comps.map(c => Object.assign({}, c, { burnt: false }));
  const burnt = L.comps.filter(c => c.burnt).map(c => c.id);
  const iT = inputsOf(sol.comps), iS = inputsOf(comps);
  const cnt = (a, t) => a.filter(c => c.type === t).length;
  for (const t of ['sw', 'btn']) if (cnt(iT, t) !== cnt(iS, t)) { res.ok = false; res.problems.push(`Use ${cnt(iT, t)} ${t === 'sw' ? 'interruptor' : 'botão'}${cnt(iT, t) === 1 ? '' : t === 'sw' ? 'es' : 'ões'}.`); }
  const base = outCounts(sol.comps, { c: {} }), mine = outCounts(comps, { c: {} });
  for (const k of new Set([...Object.keys(base), ...Object.keys(mine)])) {
    const a = base[k] ? base[k].n : 0, b = mine[k] ? mine[k].n : 0;
    if (b < a) { res.ok = false; res.problems.push(`Falta ${a - b === 1 ? '' : (a - b) + ' '}${keyName(k)}.`); }
    if (b > a) { res.ok = false; res.problems.push(`Tem ${keyName(k)} sobrando.`); res.ring.push(...mine[k].ids.slice(a)); }
  }
  if (!res.ok) return res;
  const combos = inputCombos(iT.length);
  for (const v of combos) {
    const oT = {}, oS = {}; iT.forEach((c, i) => oT[c.id] = v[i]); iS.forEach((c, i) => oS[c.id] = v[i]);
    const sT = simulate(sol.comps, sol.wires, oT), sS = simulate(comps, wires, oS);
    const want = outCounts(sol.comps, sT), got = outCounts(comps, sS);
    const row = { v, inputs: iT, want, got, ok: true, bad: [] };
    for (const k of Object.keys(want)) if (want[k].on !== got[k].on) { row.ok = false; row.bad.push({ k, want: want[k].on, got: got[k].on, ids: got[k].ids.filter(id => isOn(comps.find(c => c.id === id), sS) !== (want[k].on > got[k].on ? true : false)) }); }
    if (sS.short) { row.ok = false; row.short = true; }
    const hot = comps.filter(c => c.type === 'led' && (sS.c[c.id] || {}).I > .07).map(c => c.id);
    if (hot.length) { row.ok = false; row.hot = hot; }
    if (!row.ok) res.ok = false;
    res.rows.push(row);
  }
  if (burnt.length) { res.ok = false; res.problems.push('Tem LED queimado. Troque e use um resistor.'); res.ring.push(...burnt); }
  return res;
}
function swLabel(inputs, v) {
  return inputs.map((c, i) => c.type === 'btn' ? mini('btn', { pressed: v[i] }) : mini('sw', { closed: v[i], label: c.label || '' })).join('');
}
function circuitHTML(r, lvl) {
  if (lvl < 2) return '';
  let h = r.problems.length ? `<ul class="tu-probs">${r.problems.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '';
  if (r.rows.length) {
    h += `<div class="goal tu-goal"><span class="gl">meta</span><div class="tt">${r.rows.map(row => {
      const keys = Object.keys(row.want);
      return `<div class="row">${row.inputs.length ? swLabel(row.inputs, row.v) + '<span class="arrow">→</span>' : ''}${keys.map(k => [...Array(row.want[k].n)].map((_, j) => keyMini(k, j < row.want[k].on)).join('')).join('')}
        <span class="mk ${row.ok ? 'ok' : 'no'}">${row.ok ? '✓' : '✗'}</span></div>`; }).join('')}</div></div>`;
  }
  return h;
}
function circuitMsg(r, lvl) { return cap(circuitMsg0(r, lvl)); }
function circuitMsg0(r, lvl) {
  if (r.ok) return 'Certinho! Circuito funcionando.';
  if (lvl < 2) return 'Ainda não está certo. Tente de novo!';
  if (r.problems.length) return r.problems[0];
  const row = r.rows.find(x => !x.ok);
  const cond = row.inputs.length ? (row.inputs.length === 1 ? (row.v[0] ? (row.inputs[0].type === 'btn' ? 'Com o botão apertado, ' : 'Com o interruptor ligado, ') : (row.inputs[0].type === 'btn' ? 'Com o botão solto, ' : 'Com o interruptor desligado, ')) : 'Na linha com ✗, ') : '';
  if (row.short) return cond + 'tem curto-circuito! A energia volta para a pilha sem passar por nada.';
  if (row.hot) return cond + 'o LED vai queimar. Coloque um resistor.';
  const b = row.bad[0];
  return cond + (b.want > b.got ? `${keyName(b.k)} devia ${b.k === 'motor' ? 'girar' : b.k === 'buzzer' ? 'tocar' : 'acender'}.` : `${keyName(b.k)} devia ficar ${b.k === 'motor' ? 'parado' : b.k === 'buzzer' ? 'quieto' : 'apagado'}.`);
}
async function checkCircuitAndSend() {
  const { ex, mode } = EX, lvl = +ex.check || 0;
  const data = JSON.stringify(boardState());
  if (!lvl) {
    if (await doSubmit({ data, ok: null })) { sfx('win'); renderStudentBar({ ok: true, msg: mode === 'try' ? 'No teste, nada é enviado.' : 'Enviado! O professor vai ver.' }); }
    return;
  }
  if (!ex.solution) { renderStudentBar({ ok: false, msg: 'Esta tarefa ainda não tem resposta certa.' }); return; }
  const r = checkCircuit(ex.solution, L.comps, L.wires);
  L.hint = null;
  if (!r.ok && lvl >= 2) {
    const row = r.rows.find(x => !x.ok); let ids = r.ring.slice();
    if (row) { if (row.hot) ids.push(...row.hot); if (row.bad.length) ids.push(...row.bad[0].ids); if (row.short) ids.push(...L.comps.filter(c => TYPES[c.type].kind === 'bat').map(c => c.id)); }
    L.hint = { ids }; renderOver();
  } else renderOver();
  const sent = await doSubmit({ data, ok: r.ok });
  if (r.ok) { sfx('win'); confetti(); } else sfx('bad');
  renderStudentBar({ ok: r.ok, msg: circuitMsg(r, lvl), html: circuitHTML(r, lvl) });
}

/* ------------------------------------------------------------------ */
/* correção de blocos                                                  */
/* ------------------------------------------------------------------ */
const CHANS = ['leds', 'motor', 'scr', 'notes'];
const CHAN_N = { leds: 'Luzes', motor: 'Ventilador', scr: 'Tela', notes: 'Som' };
function traceOf(tr) {
  const o = {}; for (const k of ['leds', 'motor', 'scr']) o[k] = chanD(tr, k).map(g => [g.v, isFinite(g.d) ? Math.round(g.d * 100) / 100 : null]);
  o.notes = tr.notes.map(n => [n, null]); o.btn = tr.ev.some(e => e.t === 'btn'); return o;
}
const lastUntimed = a => a.map((e, i) => i === a.length - 1 ? [e[0], null] : e);
function chanMatch(exp, got, timed) {
  if (exp.length !== got.length) return false;
  return exp.every((e, i) => got[i][0] === e[0] && (!timed || e[1] == null || i === exp.length - 1 || Math.abs((got[i][1] || 0) - e[1]) < .01));
}
function expStrips(exp, timed, got) {
  let h = '';
  for (const k of CHANS) {
    const e = exp[k] || [], g = got ? (got[k] || []) : null;
    if (!e.length && !(g && g.length)) continue;
    const ee = timed && k !== 'notes' ? lastUntimed(e) : e.map(x => [x[0], null]);
    h += `<div class="tu-chan"><span class="tu-chn">${CHAN_N[k]}</span>${stripHTML('meta', k, ee)}`;
    if (g) { const gg = timed && k !== 'notes' ? lastUntimed(g) : g.map(x => [x[0], null]); const ok = chanMatch(e, g, timed && k !== 'notes'); h += stripHTML('você', k, gg, ok ? 'ok' : 'no', ee); }
    h += '</div>';
  }
  return h;
}
function codeJudge(tr) {
  const t = traceOf(tr);
  if (EX.mode === 'review') { renderReviewBar(t); return; }
  if (EX.mode === 'author') {
    if (EX.step !== 2) { $('#tuRec').innerHTML = `<p class="tu-help">Este é o passo 1 (o que o aluno recebe). Para gravar a resposta, vá ao passo 2.</p>`; return; }
    draft.expected = t; draft.solutionProg = clone(C.prog); draft.solutionProgRec = clone(C.prog);
    sfx('win'); renderAuthorBar(); return;
  }
  sendCode(t);
}
async function sendCode(t) {
  const { ex, mode } = EX, lvl = +ex.check || 0, data = JSON.stringify(C.prog);
  if (!lvl) {
    if (t) { renderStudentBar({ ok: true, msg: 'Quando estiver pronto, aperte Enviar.' }); return; }
    if (!C.prog.length) { renderStudentBar({ ok: false, msg: 'Arraste blocos para o programa primeiro!' }); return; }
    if (await doSubmit({ data, ok: null })) { sfx('win'); renderStudentBar({ ok: true, msg: mode === 'try' ? 'No teste, nada é enviado.' : 'Enviado! O professor vai ver.' }); }
    return;
  }
  const exp = ex.expected; if (!exp) { renderStudentBar({ ok: false, msg: 'Esta tarefa ainda não tem resposta certa.' }); return; }
  let ok = true; const bad = [];
  for (const k of CHANS) { const m = chanMatch(exp[k] || [], t[k] || [], ex.timeCounts && k !== 'notes'); if (!m) { ok = false; bad.push(k); } }
  if (exp.btn && !t.btn) { ok = false; }
  await doSubmit({ data, ok });
  if (ok) { sfx('win'); confetti(); } else sfx('bad');
  const noWait = !ok && bad.some(k => k !== 'notes' && (exp[k] || []).length > 1 && (t[k] || []).length <= 1);
  const msg = ok ? 'Perfeito! A placa fez igualzinho.' : lvl < 2 ? 'Ainda não está certo. Tente de novo!' :
    exp.btn && !t.btn ? 'Rode e aperte o botão A na placa!' : noWait ? 'Tudo aconteceu rápido demais. Use o bloco esperar.' :
      `Olhe ${bad.map(k => CHAN_N[k].toLowerCase()).join(' e ')}: os quadrinhos vermelhos mostram o que está diferente.`;
  renderStudentBar({ ok, msg, got: lvl >= 2 ? t : null });
}

/* ------------------------------------------------------------------ */
/* professor vendo a resposta de um aluno                              */
/* ------------------------------------------------------------------ */
function openReview(rawEx, sub) {
  const ex = parseEx(rawEx);
  enterEx({ mode: 'review', kind: ex.kind, ex, sub, back: 'prof' });
  const data = sub.data ? JSON.parse(sub.data) : null;
  if (ex.kind === 'circuit') { renderPal([]); loadBoard(data || emptyCirc()); }
  else setProg(data);
  renderReviewBar();
}
function renderReviewBar(trace) {
  const { ex, sub } = EX, circ = ex.kind === 'circuit';
  let auto = '';
  if (circ && ex.solution) { const r = checkCircuit(ex.solution, L.comps, L.wires); auto = `<p class="tu-help">Conferência automática: <b>${r.ok ? '✓ certo' : '✗ ' + esc(circuitMsg(r, 2))}</b></p>${circuitHTML(r, 2)}`; }
  if (!circ && trace && ex.expected) auto = expStrips(ex.expected, ex.timeCounts, trace);
  if (!circ && !trace) auto = `<p class="tu-help">Aperte <b>Rodar</b> para ver o programa do aluno funcionando${ex.expected ? ' e comparar com a resposta' : ''}.</p>`;
  exBar.innerHTML = `<div class="tu-exhead"><h3>Resposta de ${esc(sub.name)}</h3><span class="tu-small">${esc(ex.title)} · ${plural(sub.tries || 1, 'tentativa')} · ${when(sub.at)}</span>${sub.sawAnswer ? '<span class="tu-tag sent">viu a resposta</span>' : ''}</div>
    ${auto}
    <form class="tu-review" id="tuRev"><textarea name="fb" rows="2" maxlength="500" placeholder="Recado para ${esc(sub.name)} (opcional)">${esc(sub.feedback || '')}</textarea>
      <div class="tu-row"><button type="button" class="ibtn" data-g="redo">Pedir para refazer</button><button type="button" class="ibtn go" data-g="ok">${ICO.check}Está certo</button></div></form>`;
  exBar.querySelectorAll('[data-g]').forEach(b => b.onclick = async () => {
    const fb = { feedback: $('#tuRev').fb.value.trim(), grade: b.dataset.g };
    try { await T.api.setFeedback(sub.id, fb); Object.assign(sub, fb, { fbAt: Date.now() }); sfx('win'); toastTop('Recado salvo! O aluno vê na tarefa.'); exitEx('prof'); profView = 'ex'; profEx = ex.id; renderProf(); }
    catch (x) { toastTop(x.message); }
  });
}

/* ------------------------------------------------------------------ */
/* início                                                              */
/* ------------------------------------------------------------------ */
(async () => {
  try { T.api = await connect(); T.api.onUser(onUser); }
  catch (e) { T.err = e.message; console.error(e); }
  window.__turma = { T, get EX() { return EX; }, checkCircuit, flushSync, readLocal };
  const h = location.hash.slice(1); if (h === 'turma' || h === 'prof') { if (h === 'prof') openProf(); else { renderLogin(); show('turma'); } }
})();
