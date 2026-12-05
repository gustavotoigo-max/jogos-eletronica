/* Oficina Faísca — dados da Turma, sem servidor.
   A lista de alunos e as tarefas ficam no arquivo turma/dados.json, dentro do próprio repositório.
   - Aluno: entra com usuário e senha (a senha fica no arquivo só como hash SHA-256).
     O andamento dele (o que acertou, o que montou) fica salvo no navegador dele.
   - Professor: entra com a senha dele, edita alunos e tarefas no navegador e baixa um novo
     dados.json para publicar no GitHub. Até publicar, as mudanças ficam só no navegador dele.
   Não é um cofre: serve para uma turma, não para dados sigilosos. */

const FILE = 'turma/dados.json';
const DRAFT_KEY = 'faiscaTurmaRascunho', PINS_KEY = 'faiscaTurmaSenhas', SESS_KEY = 'faiscaTurmaSessao', PROG_KEY = 'faiscaTurmaProgresso';

export const slug = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16);
export class DbError extends Error {}
const err = m => { throw new DbError(m); };
const randPin = () => String(Math.floor(1000 + Math.random() * 9000));
const randSalt = () => Array.from({ length: 24 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
const getJSON = (store, k, d) => { try { return JSON.parse(store.getItem(k)) || d; } catch (e) { return d; } };

// SHA-256 em JS puro: funciona também fora de HTTPS (onde crypto.subtle não existe)
function sha256hex(text) {
  const K = [], H = [];
  for (let n = 2, c = 0; c < 64; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; }
    if (p) { if (c < 8) H[c] = (Math.pow(n, 1 / 2) % 1) * 4294967296 | 0; K[c++] = (Math.pow(n, 1 / 3) % 1) * 4294967296 | 0; } }
  const bytes = Array.from(new TextEncoder().encode(text)), bits = bytes.length * 8;
  bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (bits >>> (i * 8)) & 255);
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < bytes.length; o += 64) {
    const w = []; for (let i = 0; i < 16; i++) w[i] = bytes[o + 4 * i] << 24 | bytes[o + 4 * i + 1] << 16 | bytes[o + 4 * i + 2] << 8 | bytes[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => H[i] = (H[i] + v) | 0);
  }
  return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
async function sha(text) {
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  }
  return sha256hex(text);
}
const studentHash = (D, login, pin) => sha(`${D.sal}:aluno:${slug(login)}:${String(pin).trim()}`);
const teacherHash = (D, pass) => sha(`${D.sal}:professor:${pass}`);

const emptyData = () => ({ versao: 1, atualizado: 0, sal: randSalt(), professor: '', alunos: [], tarefas: [] });

export async function connect() {
  // 1) o arquivo publicado
  let pub;
  try {
    const r = await fetch(FILE + '?t=' + Date.now(), { cache: 'no-store' });
    pub = r.ok ? await r.json() : emptyData();
  } catch (e) { pub = emptyData(); }
  if (!pub.sal) pub.sal = randSalt();
  pub.alunos = pub.alunos || []; pub.tarefas = pub.tarefas || [];

  // 2) rascunho do professor (só neste navegador), se ainda for baseado no arquivo publicado
  let draft = getJSON(localStorage, DRAFT_KEY, null);
  if (draft && draft.base !== pub.atualizado) {
    // o arquivo publicado mudou: se for o próprio rascunho publicado, ótimo; se não, o publicado vence
    draft = null; localStorage.removeItem(DRAFT_KEY);
  }

  let profile = null, listener = null;
  const pins = () => getJSON(localStorage, PINS_KEY, {});
  const savePins = p => localStorage.setItem(PINS_KEY, JSON.stringify(p));
  // o professor trabalha sobre o rascunho; o aluno sempre sobre o publicado
  const work = () => draft ? draft.data : pub;
  const touch = () => {
    if (!draft) draft = { base: pub.atualizado, data: JSON.parse(JSON.stringify(pub)) };
    draft.data.atualizado = Date.now(); localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  };
  const setUser = u => {
    profile = u; if (u) sessionStorage.setItem(SESS_KEY, JSON.stringify(u)); else sessionStorage.removeItem(SESS_KEY);
    if (listener) setTimeout(() => listener(profile), 0); return profile;
  };
  const progress = () => getJSON(localStorage, PROG_KEY, {});

  const api = {
    mode: 'file',
    get needsTeacherPassword() { return !work().professor; },
    get unpublished() { return !!draft; },
    onUser(cb) {
      listener = cb;
      const s = getJSON(sessionStorage, SESS_KEY, null);
      // sessão de aluno só vale se ele ainda está na lista
      profile = s && (s.role === 'teacher' || pub.alunos.some(a => a.login === s.login)) ? s : null;
      setTimeout(() => cb(profile), 0);
    },
    async setTeacherPassword(pass) {
      if ((pass || '').length < 4) err('Use pelo menos 4 letras ou números.');
      touch(); draft.data.professor = await teacherHash(draft.data, pass); touch();
      return setUser({ uid: 'professor', role: 'teacher', name: 'Professor' });
    },
    async teacherLogin(pass) {
      const D = work();
      if (!D.professor) err('Ainda não há senha de professor.');
      if (await teacherHash(D, pass) !== D.professor) err('Senha errada.');
      return setUser({ uid: 'professor', role: 'teacher', name: 'Professor' });
    },
    async studentLogin(login, pin) {
      const a = pub.alunos.find(x => x.login === slug(login));
      if (!a || await studentHash(pub, a.login, pin) !== a.senha) err('Usuário ou senha não conferem.');
      return setUser({ uid: a.login, login: a.login, role: 'student', name: a.nome });
    },
    async logout() { setUser(null); },

    /* professor */
    async listStudents() { const p = pins(); return work().alunos.map(a => ({ id: a.login, login: a.login, name: a.nome, pin: p[a.login] || '' })); },
    async addStudent(name) {
      touch(); const D = draft.data;
      const base = slug(name.split(' ')[0]) || 'aluno'; let login = base, n = 2;
      while (D.alunos.some(a => a.login === login)) login = base + (n++);
      const pin = randPin();
      D.alunos.push({ nome: name.trim(), login, senha: await studentHash(D, login, pin) }); touch();
      const p = pins(); p[login] = pin; savePins(p);
      return { id: login, login, name: name.trim(), pin };
    },
    async newPin(login) {
      touch(); const a = draft.data.alunos.find(x => x.login === login); const pin = randPin();
      a.senha = await studentHash(draft.data, login, pin); touch();
      const p = pins(); p[login] = pin; savePins(p); return pin;
    },
    async removeStudent(login) {
      touch(); const D = draft.data; D.alunos = D.alunos.filter(a => a.login !== login);
      D.tarefas.forEach(t => { t.to = (t.to || []).filter(l => l !== login); }); touch();
    },
    async listExercises() {
      if (profile && profile.role === 'student') return pub.tarefas.filter(t => t.toAll || (t.to || []).includes(profile.login));
      return work().tarefas.slice();
    },
    async saveExercise(ex) {
      touch(); const D = draft.data;
      const id = ex.id || ('t' + Date.now().toString(36));
      const data = Object.assign({}, ex, { id, updated: Date.now() }); if (!data.created) data.created = Date.now();
      const i = D.tarefas.findIndex(t => t.id === id); if (i >= 0) D.tarefas[i] = data; else D.tarefas.unshift(data);
      touch(); return data;
    },
    async deleteExercise(id) { touch(); draft.data.tarefas = draft.data.tarefas.filter(t => t.id !== id); touch(); },
    exportFile() { return JSON.stringify(work(), null, 1); },
    discardDraft() { draft = null; localStorage.removeItem(DRAFT_KEY); },

    /* andamento do aluno (só neste navegador) */
    async listSubmissions() {
      if (!profile || profile.role !== 'student') return [];
      const P = progress()[profile.login] || {};
      return Object.entries(P).map(([eid, s]) => Object.assign({ id: eid, eid }, s));
    },
    async submit(ex, payload) {
      const all = progress(), mine = all[profile.login] = all[profile.login] || {}, prev = mine[ex.id] || {};
      mine[ex.id] = Object.assign({}, prev, payload, { at: Date.now(), tries: (prev.tries || 0) + 1, everOk: !!(prev.everOk || payload.ok) });
      localStorage.setItem(PROG_KEY, JSON.stringify(all));
      return Object.assign({ id: ex.id, eid: ex.id }, mine[ex.id]);
    }
  };
  return api;
}
