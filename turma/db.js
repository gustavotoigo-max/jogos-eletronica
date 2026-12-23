/* Oficina Faísca — camada de dados da Turma.
   Dois "back-ends" com a mesma interface:
   - Firebase (Authentication + Firestore, plano gratuito), quando turma/config.js tem apiKey;
   - Modo de teste (tudo no localStorage deste navegador), quando não tem ou quando o endereço termina em ?teste.

   Coleções no Firestore (ver firestore.rules):
     teachers/{uid}      perfil do professor (só o e-mail de professor definido nas regras)
     students/{uid}      aluno: nome, usuário, senha (o professor precisa ver para imprimir os cartões)
     exercises/{id}      tarefa: kind circuit | code | site, para todos (toAll) ou para alguns (to: [uid])
     submissions/{eid_sid}  resposta do aluno a uma tarefa de circuito/blocos + recado do professor
     progress/{uid}      estrelas do aluno em todo o site (missões, blocos, treino, memória, ciências)
*/
import { firebaseConfig } from './config.js';

const FB_VER = '13.5.1';
export const STUDENT_DOMAIN = 'alunos.oficina-faisca.app';

export const slug = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20);
export const studentEmail = login => `${slug(login)}@${STUDENT_DOMAIN}`;
const randPin = () => String(Math.floor(100000 + Math.random() * 900000));
// senha escolhida pelo professor (mínimo 6, exigência do Firebase) ou sorteada
function pickPin(p) {
  p = String(p == null ? '' : p).trim();
  if (!p) return randPin();
  if (p.length < 6) throw new DbError('A senha precisa ter pelo menos 6 letras ou números.');
  if (p.length > 30) throw new DbError('Use uma senha com até 30 caracteres.');
  return p;
}
const loginBase = (name, wanted) => slug(wanted) || slug((name || '').split(' ')[0]) || 'aluno';

export class DbError extends Error { constructor(msg, code) { super(msg); this.code = code; } }

const MSG = {
  'auth/invalid-credential': 'Usuário ou senha não conferem.',
  'auth/invalid-login-credentials': 'Usuário ou senha não conferem.',
  'auth/wrong-password': 'Senha errada.',
  'auth/user-not-found': 'Não encontrei essa conta.',
  'auth/invalid-email': 'Esse e-mail não parece certo.',
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/missing-password': 'Digite a senha.',
  'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem internet? Não consegui falar com o servidor.',
  'auth/operation-not-allowed': 'O login por e-mail e senha não está ligado no Firebase (Authentication → Método de login).',
  'auth/configuration-not-found': 'O Authentication ainda não foi ativado no Firebase.',
  'auth/unauthorized-domain': 'Este endereço não está liberado no Firebase (Authentication → Configurações → Domínios autorizados).',
  'auth/requires-recent-login': 'Entre de novo para fazer isso.',
  'permission-denied': 'O servidor recusou. As regras do Firestore foram publicadas com o seu e-mail? (turma/firestore.rules)',
  'unavailable': 'Sem internet? Não consegui falar com o servidor.'
};
const friendly = e => new DbError(MSG[e && e.code] || (e && e.message) || 'Algo deu errado.', e && e.code);
const byName = (a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR');

/* ------------------------------------------------------------------ */
/* Firebase                                                            */
/* ------------------------------------------------------------------ */
async function firebaseBackend() {
  const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [A, AU, FS] = await Promise.all([
    import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')
  ]);
  const app = A.initializeApp(firebaseConfig);
  const auth = AU.getAuth(app);
  auth.languageCode = 'pt-BR';
  const db = FS.getFirestore(app);
  // só para testes locais: emulator: 'localhost' liga no Firebase Emulator Suite
  const emu = firebaseConfig.emulator;
  if (emu) { AU.connectAuthEmulator(auth, `http://${emu}:9099`, { disableWarnings: true }); FS.connectFirestoreEmulator(db, emu, 8080); }
  const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs } = FS;
  let profile = null;
  const wrap = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw e instanceof DbError ? e : friendly(e); } };
  const all = async q => (await getDocs(q)).docs.map(d => Object.assign({ id: d.id }, d.data()));

  // segunda instância do Firebase: cria/ajusta contas de alunos sem deslogar o professor
  async function helperAuth() {
    const sec = A.getApps().find(a => a.name === 'cadastro') || A.initializeApp(firebaseConfig, 'cadastro');
    const sAuth = AU.getAuth(sec);
    if (emu && !sAuth.emulatorConfig) AU.connectAuthEmulator(sAuth, `http://${emu}:9099`, { disableWarnings: true });
    await AU.setPersistence(sAuth, AU.inMemoryPersistence);
    return sAuth;
  }

  async function loadProfile(u) {
    if (!u) return null;
    const s = await getDoc(doc(db, 'students', u.uid));
    if (s.exists()) return Object.assign({ uid: u.uid, role: 'student' }, s.data());
    const t = await getDoc(doc(db, 'teachers', u.uid));
    if (t.exists()) return Object.assign({ uid: u.uid, role: 'teacher' }, t.data());
    if (u.email && !u.email.endsWith('@' + STUDENT_DOMAIN)) {
      // primeiro login do professor (conta criada no console do Firebase).
      // As regras só deixam gravar se o e-mail for o do professor.
      const t2 = { name: u.displayName || 'Professor', email: u.email, created: Date.now() };
      await setDoc(doc(db, 'teachers', u.uid), t2);
      return Object.assign({ uid: u.uid, role: 'teacher' }, t2);
    }
    return { uid: u.uid, role: 'none', email: u.email };
  }

  const api = {
    mode: 'firebase',
    onUser(cb) {
      AU.onAuthStateChanged(auth, async u => {
        try { profile = await loadProfile(u); }
        catch (e) { console.warn(e); profile = u ? { uid: u.uid, role: 'none', error: friendly(e).message } : null; }
        cb(profile);
      });
    },
    teacherLogin: wrap(async (email, pass) => {
      await AU.setPersistence(auth, AU.browserLocalPersistence);
      await AU.signInWithEmailAndPassword(auth, email.trim(), pass);
    }),
    resetPassword: wrap(async email => { await AU.sendPasswordResetEmail(auth, email.trim()); }),
    studentLogin: wrap(async (login, pin) => {
      // computador compartilhado: a sessão do aluno termina ao fechar o navegador
      await AU.setPersistence(auth, AU.browserSessionPersistence);
      await AU.signInWithEmailAndPassword(auth, studentEmail(login), String(pin).trim());
    }),
    logout: wrap(async () => { await AU.signOut(auth); }),

    /* ---- professor: alunos ---- */
    listStudents: wrap(async () => (await all(collection(db, 'students'))).sort(byName)),
    addStudent: wrap(async (name, wanted, existing, pass) => {
      const used = new Set((existing || []).map(s => s.login));
      const b = loginBase(name, wanted); let login = b, n = 2;
      while (used.has(login)) login = b + (n++);
      const pin = pickPin(pass), sAuth = await helperAuth();
      let cr;
      for (let i = 0; i < 20; i++) {
        try { cr = await AU.createUserWithEmailAndPassword(sAuth, studentEmail(login), pin); break; }
        catch (e) { if (e.code !== 'auth/email-already-in-use') throw e; used.add(login); login = b + (n++); }
      }
      if (!cr) throw new DbError('Não consegui criar um usuário livre. Tente outro nome.');
      await AU.signOut(sAuth);
      const s = { name: name.trim(), login, pin, created: Date.now(), shortVideo: !!profile.shortVideo };
      await setDoc(doc(db, 'students', cr.user.uid), s);
      return Object.assign({ id: cr.user.uid }, s);
    }),
    newPin: wrap(async (st, pass) => {
      const pin = pickPin(pass), sAuth = await helperAuth();
      const cr = await AU.signInWithEmailAndPassword(sAuth, studentEmail(st.login), st.pin);
      await AU.updatePassword(cr.user, pin);
      await AU.signOut(sAuth);
      await updateDoc(doc(db, 'students', st.id), { pin });
      return pin;
    }),
    renameStudent: wrap(async (st, name) => { await updateDoc(doc(db, 'students', st.id), { name: name.trim() }); }),
    removeStudent: wrap(async st => {
      // apaga também a conta de login (se a senha guardada ainda vale)
      try {
        const sAuth = await helperAuth();
        const cr = await AU.signInWithEmailAndPassword(sAuth, studentEmail(st.login), st.pin);
        await AU.deleteUser(cr.user);
      } catch (e) { console.warn('conta do aluno não apagada', e); }
      const subs = await all(query(collection(db, 'submissions'), where('sid', '==', st.id)));
      await Promise.all(subs.map(s => deleteDoc(doc(db, 'submissions', s.id))));
      await deleteDoc(doc(db, 'progress', st.id)).catch(() => {});
      await deleteDoc(doc(db, 'students', st.id));
    }),
    /* ---- professor: opção "vídeo no curto-circuito" ----
       Vale o que está no perfil do professor; cada aluno recebe uma cópia no próprio perfil (é o que ele pode ler). */
    saveShortVideo: wrap(async (on, students) => {
      await updateDoc(doc(db, 'teachers', profile.uid), { shortVideo: on });
      profile.shortVideo = on;
      await Promise.all(students.filter(s => !!s.shortVideo !== on).map(async s => { await updateDoc(doc(db, 'students', s.id), { shortVideo: on }); s.shortVideo = on; }));
    }),
    loadShortVideo: wrap(async () => { const d = await getDoc(doc(db, profile.role === 'teacher' ? 'teachers' : 'students', profile.uid)); return !!(d.exists() && d.data().shortVideo); }),
    listProgress: wrap(async () => all(collection(db, 'progress'))),

    /* ---- tarefas ---- */
    listExercises: wrap(async () => {
      if (profile.role === 'teacher') return all(collection(db, 'exercises'));
      const [a, b] = await Promise.all([
        all(query(collection(db, 'exercises'), where('to', 'array-contains', profile.uid))),
        all(query(collection(db, 'exercises'), where('toAll', '==', true)))
      ]);
      const seen = new Set(a.map(x => x.id));
      return a.concat(b.filter(x => !seen.has(x.id)));
    }),
    saveExercise: wrap(async ex => {
      const id = ex.id || doc(collection(db, 'exercises')).id;
      const data = Object.assign({}, ex, { tid: profile.uid, updated: Date.now() }); delete data.id;
      if (!data.created) data.created = Date.now();
      await setDoc(doc(db, 'exercises', id), data);
      return Object.assign({ id }, data);
    }),
    deleteExercise: wrap(async id => {
      const subs = await all(query(collection(db, 'submissions'), where('eid', '==', id)));
      await Promise.all(subs.map(s => deleteDoc(doc(db, 'submissions', s.id))));
      await deleteDoc(doc(db, 'exercises', id));
    }),

    /* ---- respostas ---- */
    listSubmissions: wrap(async () => profile.role === 'teacher'
      ? all(collection(db, 'submissions'))
      : all(query(collection(db, 'submissions'), where('sid', '==', profile.uid)))),
    submit: wrap(async (ex, payload) => {
      const id = ex.id + '_' + profile.uid, ref = doc(db, 'submissions', id);
      const old = await getDoc(ref);
      const prev = old.exists() ? old.data() : {};
      const s = Object.assign({}, prev, payload, { eid: ex.id, sid: profile.uid, name: profile.name, at: Date.now(),
        tries: (prev.tries || 0) + 1, everOk: !!(prev.everOk || payload.ok) });
      await setDoc(ref, s);
      return Object.assign({ id }, s);
    }),
    setFeedback: wrap(async (subId, fb) => { await updateDoc(doc(db, 'submissions', subId), Object.assign({}, fb, { fbAt: Date.now() })); }),
    markFeedbackSeen: wrap(async subId => { await updateDoc(doc(db, 'submissions', subId), { seenFb: Date.now() }); }),

    /* ---- andamento (estrelas) do aluno ---- */
    loadProgress: wrap(async () => { const d = await getDoc(doc(db, 'progress', profile.uid)); return d.exists() ? d.data() : null; }),
    saveProgress: wrap(async data => { await setDoc(doc(db, 'progress', profile.uid), { data, name: profile.name, at: Date.now() }); })
  };
  return api;
}

/* ------------------------------------------------------------------ */
/* Modo de teste (tudo no localStorage deste navegador)               */
/* ------------------------------------------------------------------ */
function demoBackend() {
  const K = 'faiscaTurmaDemo2';
  const load = () => { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } };
  let D = load() || { users: {}, teachers: {}, students: {}, exercises: {}, submissions: {}, progress: {} };
  const persist = () => localStorage.setItem(K, JSON.stringify(D));
  const sessKey = 'faiscaTurmaDemoUser';
  let profile = null, listener = null;
  const uid = () => 'u' + Math.random().toString(36).slice(2, 10);
  const err = m => { throw new DbError(m); };
  const prof = u => {
    if (!u) return null;
    if (D.teachers[u]) return Object.assign({ uid: u, role: 'teacher' }, D.teachers[u]);
    if (D.students[u]) return Object.assign({ uid: u, role: 'student' }, D.students[u]);
    return null;
  };
  const setUser = (u, session) => {
    localStorage.removeItem(sessKey); sessionStorage.removeItem(sessKey);
    if (u) (session ? sessionStorage : localStorage).setItem(sessKey, u);
    profile = prof(u); if (listener) setTimeout(() => listener(profile), 0); return profile;
  };
  const list = (o, f) => Object.entries(o).map(([id, v]) => Object.assign({ id }, clone(v))).filter(f || (() => true));
  const clone = o => JSON.parse(JSON.stringify(o));
  const findUser = email => Object.entries(D.users).find(([, v]) => v.email === email);
  const api = {
    mode: 'demo',
    onUser(cb) { listener = cb; profile = prof(sessionStorage.getItem(sessKey) || localStorage.getItem(sessKey)); setTimeout(() => cb(profile), 0); },
    async teacherSignup(name, email, pass) {
      email = email.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) err(MSG['auth/invalid-email']);
      if ((pass || '').length < 6) err(MSG['auth/weak-password']);
      if (findUser(email)) err(MSG['auth/email-already-in-use']);
      const u = uid(); D.users[u] = { email, pass };
      D.teachers[u] = { name: (name || 'Professor').trim(), email, created: Date.now() }; persist(); return setUser(u);
    },
    async teacherLogin(email, pass) {
      const e = findUser(email.trim().toLowerCase());
      if (!e || e[1].pass !== pass || !D.teachers[e[0]]) err(MSG['auth/invalid-credential']); setUser(e[0]);
    },
    async resetPassword() { err('No modo de teste não há e-mail de recuperação.'); },
    async studentLogin(login, pin) {
      const e = findUser(studentEmail(login));
      if (!e || e[1].pass !== String(pin).trim() || !D.students[e[0]]) err(MSG['auth/invalid-credential']); setUser(e[0], true);
    },
    async logout() { setUser(null); },
    async listStudents() { return list(D.students).sort(byName); },
    async addStudent(name, wanted, existing, pass) {
      const b = loginBase(name, wanted); let login = b, n = 2;
      while (findUser(studentEmail(login))) login = b + (n++);
      const u = uid(), pin = pickPin(pass);
      D.users[u] = { email: studentEmail(login), pass: pin };
      D.students[u] = { name: name.trim(), login, pin, created: Date.now(), shortVideo: !!profile.shortVideo }; persist();
      return Object.assign({ id: u }, D.students[u]);
    },
    async newPin(st, pass) { const pin = pickPin(pass); D.users[st.id].pass = pin; D.students[st.id].pin = pin; persist(); return pin; },
    async renameStudent(st, name) { D.students[st.id].name = name.trim(); persist(); },
    async removeStudent(st) {
      delete D.students[st.id]; delete D.users[st.id]; delete D.progress[st.id];
      Object.keys(D.submissions).forEach(k => { if (D.submissions[k].sid === st.id) delete D.submissions[k]; }); persist();
    },
    async saveShortVideo(on, students) {
      D.teachers[profile.uid].shortVideo = profile.shortVideo = on;
      students.forEach(s => { D.students[s.id].shortVideo = s.shortVideo = on; }); persist();
    },
    async loadShortVideo() { const p = prof(profile.uid); return !!(p && p.shortVideo); },
    async listProgress() { return list(D.progress); },
    async listExercises() {
      return profile.role === 'teacher' ? list(D.exercises) : list(D.exercises, e => e.toAll || (e.to || []).includes(profile.uid));
    },
    async saveExercise(ex) {
      const id = ex.id || ('e' + Date.now().toString(36));
      const data = Object.assign({}, ex, { tid: profile.uid, updated: Date.now() }); delete data.id;
      if (!data.created) data.created = Date.now(); D.exercises[id] = data; persist(); return Object.assign({ id }, data);
    },
    async deleteExercise(id) {
      delete D.exercises[id]; Object.keys(D.submissions).forEach(k => { if (D.submissions[k].eid === id) delete D.submissions[k]; }); persist();
    },
    async listSubmissions() { return profile.role === 'teacher' ? list(D.submissions) : list(D.submissions, s => s.sid === profile.uid); },
    async submit(ex, payload) {
      const id = ex.id + '_' + profile.uid, prev = D.submissions[id] || {};
      D.submissions[id] = Object.assign({}, prev, payload, { eid: ex.id, sid: profile.uid, name: profile.name, at: Date.now(),
        tries: (prev.tries || 0) + 1, everOk: !!(prev.everOk || payload.ok) });
      persist(); return Object.assign({ id }, D.submissions[id]);
    },
    async setFeedback(subId, fb) { Object.assign(D.submissions[subId], fb, { fbAt: Date.now() }); persist(); },
    async markFeedbackSeen(subId) { D.submissions[subId].seenFb = Date.now(); persist(); },
    async loadProgress() { return D.progress[profile.uid] ? clone(D.progress[profile.uid]) : null; },
    async saveProgress(data) { D.progress[profile.uid] = { data, name: profile.name, at: Date.now() }; persist(); }
  };
  window.addEventListener('storage', e => { if (e.key === K) D = load() || D; });
  return api;
}

export async function connect() {
  const teste = new URLSearchParams(location.search).has('teste');
  if (firebaseConfig && firebaseConfig.apiKey && !teste) {
    try { return await firebaseBackend(); }
    catch (e) { console.error('Firebase não carregou', e); throw new DbError('Não consegui carregar o sistema de login. Verifique a internet.'); }
  }
  return demoBackend();
}
