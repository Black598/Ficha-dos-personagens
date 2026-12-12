
// Firebase modular (tree-shakeable) com a mesma superfície usada pelo app.
// Os componentes continuam chamando db.collection(...).doc(...).set(...) etc.,
// mas por baixo só entram os imports modulares de firebase/app|auth|firestore.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signInAnonymously, signOut, onAuthStateChanged, sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { getFirestore, collection, collectionGroup, doc, query, where, orderBy, limit, limitToLast, startAt, startAfter, endAt, endBefore, onSnapshot, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, runTransaction, writeBatch, serverTimestamp, arrayUnion, arrayRemove, increment, deleteField } from 'firebase/firestore';

let app=null;
const ensureApp=(config)=>{ if(app) return app; if(getApps().length){app=getApp();return app;} if(!config) return null; app=initializeApp(config); return app; };
const wrapUser=(u)=>{
  if(!u) return u;
  if(u.__wrapped) return u;
  const w=new Proxy(u,{get:(t,p)=>{
    if(p==='__wrapped') return true;
    if(p==='updateProfile') return (profile)=>updateProfile(t,profile);
    const v=t[p]; return typeof v==='function'?v.bind(t):v;
  }});
  return w;
};
const wrapCred=(c)=>c&&c.user?{...c,user:wrapUser(c.user)}:c;
class AuthWrap{
  get _auth(){ if(this.__auth) return this.__auth; const a=ensureApp(); if(a) this.__auth=getAuth(a); return this.__auth; }
  get currentUser(){ return wrapUser(this._auth.currentUser); }
  onAuthStateChanged(cb){ return onAuthStateChanged(this._auth,(u)=>cb(wrapUser(u))); }
  signInWithEmailAndPassword(e,p){ return signInWithEmailAndPassword(this._auth,e,p).then(wrapCred); }
  createUserWithEmailAndPassword(e,p){ return createUserWithEmailAndPassword(this._auth,e,p).then(wrapCred); }
  signInWithPopup(provider){ return signInWithPopup(this._auth,provider).then(wrapCred); }
  signInAnonymously(){ return signInAnonymously(this._auth).then(wrapCred); }
  signOut(){ return signOut(this._auth); }
  sendPasswordResetEmail(e){ return sendPasswordResetEmail(this._auth,e); }
}

class DocSnap{
  constructor(s){ this._s=s; this.id=s.id; this.exists=s.exists(); this.ref=new DocRef(s.ref); }
  data(){ return this._s.data(); }
  get(f){ return this._s.get(f); }
}
class QuerySnap{
  constructor(s){ this._s=s; this.docs=s.docs.map(d=>new DocSnap(d)); this.empty=s.empty; this.size=s.size; }
  forEach(cb){ this.docs.forEach(cb); }
  docChanges(){ return this._s.docChanges().map(c=>({...c,doc:new DocSnap(c.doc)})); }
}
class DocRef{
  constructor(ref){ this._ref=ref; this.id=ref.id; this.path=ref.path; }
  get parent(){ return new QueryRef(this._ref.parent,[]); }
  collection(name){ return new QueryRef(collection(this._ref,name),[]); }
  set(data,opts){ return opts?setDoc(this._ref,data,opts):setDoc(this._ref,data); }
  update(data){ return updateDoc(this._ref,data); }
  delete(){ return deleteDoc(this._ref); }
  get(){ return getDoc(this._ref).then(s=>new DocSnap(s)); }
  onSnapshot(cb,err){ return onSnapshot(this._ref,(s)=>cb(new DocSnap(s)),err); }
}
class QueryRef{
  constructor(ref,constraints){ this._ref=ref; this._c=constraints||[]; this.id=ref.id; this.path=ref.path; }
  _q(){ return this._c.length?query(this._ref,...this._c):this._ref; }
  doc(id){ return new DocRef(id?doc(this._ref,id):doc(this._ref)); }
  add(data){ return addDoc(this._ref,data).then(r=>new DocRef(r)); }
  where(f,op,v){ return new QueryRef(this._ref,[...this._c,where(f,op,v)]); }
  orderBy(f,dir){ return new QueryRef(this._ref,[...this._c,dir?orderBy(f,dir):orderBy(f)]); }
  limit(n){ return new QueryRef(this._ref,[...this._c,limit(n)]); }
  limitToLast(n){ return new QueryRef(this._ref,[...this._c,limitToLast(n)]); }
  startAt(...a){ return new QueryRef(this._ref,[...this._c,startAt(...a)]); }
  startAfter(...a){ return new QueryRef(this._ref,[...this._c,startAfter(...a)]); }
  endAt(...a){ return new QueryRef(this._ref,[...this._c,endAt(...a)]); }
  endBefore(...a){ return new QueryRef(this._ref,[...this._c,endBefore(...a)]); }
  get(){ return getDocs(this._q()).then(s=>new QuerySnap(s)); }
  onSnapshot(cb,err){ return onSnapshot(this._q(),(s)=>cb(new QuerySnap(s)),err); }
}

const unwrap=(r)=>r&&r._ref?r._ref:r;
class Db{
  get _db(){ if(this.__db) return this.__db; const a=ensureApp(); if(a) this.__db=getFirestore(a); return this.__db; }
  collection(name){ return new QueryRef(collection(this._db,name),[]); }
  collectionGroup(name){ return new QueryRef(collectionGroup(this._db,name),[]); }
  doc(path){ return new DocRef(doc(this._db,path)); }
  runTransaction(fn){ return runTransaction(this._db,async(tx)=>fn({
    get:(r)=>tx.get(unwrap(r)).then(s=>new DocSnap(s)),
    set:(r,d,o)=>{ o?tx.set(unwrap(r),d,o):tx.set(unwrap(r),d); },
    update:(r,d)=>{ tx.update(unwrap(r),d); },
    delete:(r)=>{ tx.delete(unwrap(r)); },
  })); }
  batch(){ const b=writeBatch(this._db); return {
    set:(r,d,o)=>{ o?b.set(unwrap(r),d,o):b.set(unwrap(r),d); },
    update:(r,d)=>{ b.update(unwrap(r),d); },
    delete:(r)=>{ b.delete(unwrap(r)); },
    commit:()=>b.commit(),
  }; }
}
let authSingleton=null, dbSingleton=null;
const firebase={
  initializeApp:(config)=>ensureApp(config), app:()=>ensureApp(),
  get apps(){ return getApps(); },
  auth:()=>authSingleton||(authSingleton=new AuthWrap()),
  firestore:()=>dbSingleton||(dbSingleton=new Db()),
};
firebase.auth.GoogleAuthProvider=GoogleAuthProvider;
firebase.firestore.FieldValue={ serverTimestamp, arrayUnion, arrayRemove, increment, delete:deleteField };
export default firebase;
