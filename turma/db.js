/* Oficina Faísca — camada de dados da Turma.
   Dois "back-ends" com a mesma interface:
   - Firebase (Auth + Firestore), quando turma/config.js tem apiKey;
   - Modo de teste (localStorage), quando não tem.
   Coleções no Firestore: teachers, codes, students, exercises, submissions (ver firestore.rules). */
import { firebaseConfig } from './config.js';

const FB_VER = '13.4.0';
const STUDENT_DOMAIN = 'alunos.oficina-faisca.com';
const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const slug = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16);
export const studentEmail = (code, login) => `${slug(login)}.${slug(code)}@${STUDENT_DOMAIN}`;
const randCode = n => Array.from({ length: n }, () => CODE_ABC[Math.floor(Math.random() * CODE_ABC.length)]).join('');
const randPin = () => String(Math.floor(100000 + Math.random() * 900000));

export class DbError extends Error { constructor(msg, code) { super(msg); this.code = code; } }

const MSG = {
  'auth/invalid-credential': 'E-mail, usuário ou senha não conferem.',
  'auth/wrong-password': 'Senha errada.',
  'auth/user-not-found': 'Não encontrei essa conta.',
  'auth/invalid-email': 'Esse e-mail não parece certo.',
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Use “Entrar”.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/missing-password': 'Digite a senha.',
  'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem internet? Não consegui falar com o servidor.',
  'auth/operation-not-allowed': 'O login por e-mail e senha não está ligado no Firebase (Authentication → Método de login).',
  'auth/configuration-not-found': 'O Authentication ainda não foi ativado no Firebase.',
  'permission-denied': 'O servidor recusou. As regras do Firestore foram publicadas? (turma/firestore.rules)',
  'unavailable': 'Sem internet? Não consegui falar com o servidor.'
};
const friendly = e => new DbError(MSG[e && e.code] || (e && e.message) || 'Algo deu errado.', e && e.code);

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
  const db = FS.getFirestore(app);
  const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs } = FS;
  let profile = null, userCb = null, signingUp = false;
  const wrap = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw e instanceof DbError ? e : friendly(e); } };
  const all = async q => (await getDocs(q)).docs.map(d => Object.assign({ id: d.id }, d.data()));

  async function loadProfile(u) {
    if (!u) return null;
    const t = await getDoc(doc(db, 'teachers', u.uid));
    if (t.exists()) return Object.assign({ uid: u.uid, role: 'teacher' }, t.data());
    const s = await getDoc(doc(db, 'students', u.uid));
    if (s.exists()) return Object.assign({ uid: u.uid, role: 'student' }, s.data());
    if (u.email && !u.email.endsWith('@' + STUDENT_DOMAIN)) {
      // professor cujo cadastro parou no meio (ex.: regras ainda não publicadas): completa agora
      const code = await reserveCode(u.uid);
      // primeiro login do professor (conta criada no console do Firebase); as regras só deixam o e-mail do professor
      const t = { name: u.displayName || 'Professor', email: u.email, code, created: Date.now() };
      await setDoc(doc(db, 'teachers', u.uid), t);
      return Object.assign({ uid: u.uid, role: 'teacher' }, t);
    }
    return { uid: u.uid, role: 'none', email: u.email };
  }

  async function reserveCode(uid) {
    for (let i = 0; i < 8; i++) {
      const code = randCode(4);
      try { await setDoc(doc(db, 'codes', code), { tid: uid }); return code; }
      catch (e) { if (e.code !== 'permission-denied') throw e; } // código já usado → tenta outro
    }
    throw new DbError('Não consegui criar o código da turma. Tente de novo.');
  }

  const api = {
    mode: 'firebase',
    onUser(cb) {
      userCb = cb;
      AU.onAuthStateChanged(auth, async u => {
        if (signingUp) return; // o cadastro avisa quando o perfil estiver gravado
        try { profile = await loadProfile(u); } catch (e) { console.warn(e); profile = u ? { uid: u.uid, role: 'none', error: friendly(e).message } : null; }
        cb(profile);
      });
    },
    // não aparece na tela no modo Firebase: a conta do professor é criada no console
    teacherSignup: wrap(async (name, email, pass) => {
      await AU.setPersistence(auth, AU.browserLocalPersistence);
      signingUp = true;
      try {
        const cr = await AU.createUserWithEmailAndPassword(auth, email.trim(), pass);
        const code = await reserveCode(cr.user.uid);
        const t = { name: name.trim(), email: email.trim(), code, created: Date.now() };
        await setDoc(doc(db, 'teachers', cr.user.uid), t);
        profile = Object.assign({ uid: cr.user.uid, role: 'teacher' }, t);
      } finally { signingUp = false; }
      if (userCb) userCb(profile);
      return profile;
    }),
    teacherLogin: wrap(async (email, pass) => {
      await AU.setPersistence(auth, AU.browserLocalPersistence);
      await AU.signInWithEmailAndPassword(auth, email.trim(), pass);
    }),
    resetPassword: wrap(async email => { await AU.sendPasswordResetEmail(auth, email.trim()); }),
    studentLogin: wrap(async (code, login, pin) => {
      // computador da escola: a sessão do aluno termina ao fechar o navegador
      await AU.setPersistence(auth, AU.browserSessionPersistence);
      await AU.signInWithEmailAndPassword(auth, studentEmail(code, login), pin.trim());
    }),
    logout: wrap(async () => { await AU.signOut(auth); }),

    listStudents: wrap(async () => all(query(collection(db, 'students'), where('tid', '==', profile.uid)))),
    addStudent: wrap(async (name, existing) => {
      let base = slug(name.split(' ')[0]) || 'aluno', login = base, n = 2;
      const used = new Set((existing || []).map(s => s.login));
      while (used.has(login)) login = base + (n++);
      const pin = randPin();
      // conta do aluno criada numa segunda instância, para o professor continuar logado
      const sec = A.getApps().find(a => a.name === 'cadastro') || A.initializeApp(firebaseConfig, 'cadastro');
      const sAuth = AU.getAuth(sec);
      await AU.setPersistence(sAuth, AU.inMemoryPersistence);
      let cr;
      try { cr = await AU.createUserWithEmailAndPassword(sAuth, studentEmail(profile.code, login), pin); }
      catch (e) { if (e.code === 'auth/email-already-in-use') { used.add(login); return api.addStudent(name, [...used].map(l => ({ login: l }))); } throw e; }
      await AU.signOut(sAuth);
      const s = { tid: profile.uid, code: profile.code, name: name.trim(), login, pin, created: Date.now() };
      await setDoc(doc(db, 'students', cr.user.uid), s);
      return Object.assign({ id: cr.user.uid }, s);
    }),
    removeStudent: wrap(async sid => { await deleteDoc(doc(db, 'students', sid)); }),

    listExercises: wrap(async () => profile.role === 'teacher'
      ? all(query(collection(db, 'exercises'), where('tid', '==', profile.uid)))
      : all(query(collection(db, 'exercises'), where('to', 'array-contains', profile.uid)))),
    saveExercise: wrap(async ex => {
      const id = ex.id || doc(collection(db, 'exercises')).id;
      const data = Object.assign({}, ex, { tid: profile.uid, updated: Date.now() }); delete data.id;
      if (!data.created) data.created = Date.now();
      await setDoc(doc(db, 'exercises', id), data);
      return Object.assign({ id }, data);
    }),
    deleteExercise: wrap(async id => { await deleteDoc(doc(db, 'exercises', id)); }),

    listSubmissions: wrap(async () => profile.role === 'teacher'
      ? all(query(collection(db, 'submissions'), where('tid', '==', profile.uid)))
      : all(query(collection(db, 'submissions'), where('sid', '==', profile.uid)))),
    submit: wrap(async (ex, payload) => {
      const id = ex.id + '_' + profile.uid, ref = doc(db, 'submissions', id);
      const old = await getDoc(ref);
      const prev = old.exists() ? old.data() : {};
      const s = Object.assign({}, prev, payload, { eid: ex.id, sid: profile.uid, tid: profile.tid, name: profile.name, at: Date.now(),
        tries: (prev.tries || 0) + 1, everOk: !!(prev.everOk || payload.ok) });
      await setDoc(ref, s);
      return Object.assign({ id }, s);
    }),
    setFeedback: wrap(async (subId, fb) => { await updateDoc(doc(db, 'submissions', subId), Object.assign({}, fb, { fbAt: Date.now() })); })
  };
  return api;
}

/* ------------------------------------------------------------------ */
/* Modo de teste (tudo no localStorage deste navegador)               */
/* ------------------------------------------------------------------ */
function demoBackend() {
  const K = 'faiscaTurmaDemo';
  const load = () => { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } };
  let D = load() || { users: {}, teachers: {}, students: {}, exercises: {}, submissions: {}, codes: {} };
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
  const list = (o, f) => Object.entries(o).map(([id, v]) => Object.assign({ id }, v)).filter(f);
  const api = {
    mode: 'demo',
    onUser(cb) { listener = cb; profile = prof(sessionStorage.getItem(sessKey) || localStorage.getItem(sessKey)); setTimeout(() => cb(profile), 0); },
    async teacherSignup(name, email, pass) {
      email = email.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) err(MSG['auth/invalid-email']);
      if ((pass || '').length < 6) err(MSG['auth/weak-password']);
      if (Object.values(D.users).some(u => u.email === email)) err(MSG['auth/email-already-in-use']);
      const u = uid(); let code; do code = randCode(4); while (D.codes[code]);
      D.codes[code] = { tid: u }; D.users[u] = { email, pass };
      D.teachers[u] = { name: name.trim(), email, code, created: Date.now() }; persist(); return setUser(u);
    },
    async teacherLogin(email, pass) {
      email = email.trim().toLowerCase();
      const e = Object.entries(D.users).find(([, v]) => v.email === email && v.pass === pass);
      if (!e) err(MSG['auth/invalid-credential']); setUser(e[0]);
    },
    async resetPassword() { err('No modo de teste não há e-mail de recuperação.'); },
    async studentLogin(code, login, pin) {
      const email = studentEmail(code, login);
      const e = Object.entries(D.users).find(([, v]) => v.email === email && v.pass === pin.trim());
      if (!e || !D.students[e[0]]) err(MSG['auth/invalid-credential']); setUser(e[0], true);
    },
    async logout() { setUser(null); },
    async listStudents() { return list(D.students, s => s.tid === profile.uid); },
    async addStudent(name, existing) {
      let base = slug(name.split(' ')[0]) || 'aluno', login = base, n = 2;
      const used = new Set((existing || []).map(s => s.login));
      while (used.has(login)) login = base + (n++);
      const u = uid(), pin = randPin();
      D.users[u] = { email: studentEmail(profile.code, login), pass: pin };
      D.students[u] = { tid: profile.uid, code: profile.code, name: name.trim(), login, pin, created: Date.now() }; persist();
      return Object.assign({ id: u }, D.students[u]);
    },
    async removeStudent(sid) { delete D.students[sid]; persist(); },
    async listExercises() { return profile.role === 'teacher' ? list(D.exercises, e => e.tid === profile.uid) : list(D.exercises, e => (e.to || []).includes(profile.uid)); },
    async saveExercise(ex) {
      const id = ex.id || ('e' + Date.now().toString(36));
      const data = Object.assign({}, ex, { tid: profile.uid, updated: Date.now() }); delete data.id;
      if (!data.created) data.created = Date.now(); D.exercises[id] = data; persist(); return Object.assign({ id }, data);
    },
    async deleteExercise(id) { delete D.exercises[id]; persist(); },
    async listSubmissions() { return profile.role === 'teacher' ? list(D.submissions, s => s.tid === profile.uid) : list(D.submissions, s => s.sid === profile.uid); },
    async submit(ex, payload) {
      const id = ex.id + '_' + profile.uid, prev = D.submissions[id] || {};
      D.submissions[id] = Object.assign({}, prev, payload, { eid: ex.id, sid: profile.uid, tid: profile.tid, name: profile.name, at: Date.now(),
        tries: (prev.tries || 0) + 1, everOk: !!(prev.everOk || payload.ok) });
      persist(); return Object.assign({ id }, D.submissions[id]);
    },
    async setFeedback(subId, fb) { Object.assign(D.submissions[subId], fb, { fbAt: Date.now() }); persist(); }
  };
  window.addEventListener('storage', e => { if (e.key === K) D = load() || D; });
  return api;
}

export async function connect() {
  if (firebaseConfig && firebaseConfig.apiKey) {
    try { return await firebaseBackend(); }
    catch (e) { console.error('Firebase não carregou', e); throw new DbError('Não consegui carregar o sistema de login. Verifique a internet.'); }
  }
  return demoBackend();
}
