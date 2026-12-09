(()=>{
const cfg={apiKey:"AIzaSyB6bmMJ3vWM4URR2ogP47b3eM2YgnB51rI",authDomain:"ambar-tarefas.firebaseapp.com",projectId:"ambar-tarefas",storageBucket:"ambar-tarefas.firebasestorage.app",messagingSenderId:"44051055618",appId:"1:44051055618:web:14d5b1b8efa63f9e34531b"};
const g=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let ready;window.__fbReady=new Promise(r=>ready=r);
if(typeof firebase==="undefined"){g("fb-msg").textContent="Não foi possível carregar o Firebase. Verifique a internet e recarregue a página.";return}
firebase.initializeApp(cfg);
const auth=firebase.auth(),fs=firebase.firestore();
/* conexão por long polling: funciona atrás de proxy, firewall, antivírus e bloqueadores que seguram a conexão contínua do Firestore */
try{fs.settings({experimentalForceLongPolling:true,merge:true})}catch(e){console.warn('Firestore settings',e)}
const code=e=>(console.error("Firestore",e),{code:e&&e.code==="permission-denied"?"invalid_argument":e&&e.code==="resource-exhausted"?"quota_exceeded":"unavailable",message:String(e&&e.message||e)});
const wrap=p=>p.catch(e=>{throw code(e)});
/* Firestore não aceita listas dentro de listas: esses documentos vão como texto JSON */
const nested=v=>Array.isArray(v)?v.some(x=>Array.isArray(x)||nested(x)):v&&typeof v==="object"?Object.values(v).some(nested):false;
const enc=d=>nested(d)?{__json:JSON.stringify(d)}:d;
const dec=d=>{if(d&&typeof d.__json==="string"){try{return JSON.parse(d.__json)}catch(e){}}return d};
const snapDoc=d=>({id:d.id,exists:d.exists,data:()=>d.exists?dec(d.data()):undefined,metadata:{fromCache:d.metadata.fromCache,hasPendingWrites:d.metadata.hasPendingWrites}});
const snapQ=s=>{const docs=s.docs.map(snapDoc);return{docs,size:docs.length,empty:!docs.length,metadata:{fromCache:s.metadata.fromCache,hasPendingWrites:s.metadata.hasPendingWrites},docChanges:()=>[]}};
const docRef=p=>{const r=fs.doc(p);return{id:r.id,path:p,get:async()=>snapDoc(await wrap(r.get())),set:d=>wrap(r.set(enc(d))),update:d=>nested(d)?wrap(r.get().then(x=>r.set(enc(Object.assign({},dec(x.data()||{}),d))))):wrap(r.update(d)),delete:()=>wrap(r.delete()),
  onSnapshot:(n,e)=>r.onSnapshot(s=>n(snapDoc(s)),er=>e&&e(code(er))),collection:c=>col(p+"/"+c)}};
const col=c=>{const r=fs.collection(c);return{path:c,doc:id=>docRef(c+"/"+(id||r.doc().id)),add:async d=>{const x=docRef(c+"/"+r.doc().id);await x.set(d);return x},
  get:async()=>snapQ(await wrap(r.get())),onSnapshot:(n,e)=>r.onSnapshot(s=>n(snapQ(s)),er=>e&&e(code(er))),
  where:(f,op,v)=>{const q=r.where(f,op,v);return{get:async()=>snapQ(await wrap(q.get())),onSnapshot:(n,e)=>q.onSnapshot(s=>n(snapQ(s)),er=>e&&e(code(er)))}}}};
const DB={doc:docRef,collection:col,batch:()=>{const b=fs.batch();return{set:(p,d)=>{b.set(fs.doc(p),enc(d))},delete:p=>{b.delete(fs.doc(p))},commit:()=>wrap(b.commit())}}};

/* perfis: nome que aparece nos comentários */
const names={},emails={};let perfisOk,perfisP=new Promise(r=>perfisOk=r);
const nomePadrao=e=>{const p=String(e||"").split("@")[0].replace(/[._-]+/g," ").trim();return p.replace(/\b\w/g,c=>c.toUpperCase())||"Usuário"};
const USER={id:async()=>auth.currentUser?auth.currentUser.uid:null,me:async()=>({id:auth.currentUser&&auth.currentUser.uid,name:names[auth.currentUser&&auth.currentUser.uid]||""}),
  can:async()=>true,canEdit:async()=>true,isOwner:async()=>false,
  directory:async()=>{await perfisP;return Object.keys(names).map(id=>({id,name:names[id]||nomePadrao(emails[id]),email:emails[id]||""})).filter(u=>u.email).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"))},
  profiles:async ids=>{await perfisP;return Object.fromEntries((ids||[]).map(i=>[i,{id:i,name:names[i]||""}]))}};
/* e-mail: grava em "mail"; a extensão Trigger Email do Firebase faz o envio */
const MAIL={send:async m=>{const to=(Array.isArray(m.to)?m.to:[m.to]).filter(Boolean).slice(0,50);if(!to.length)return;await wrap(fs.collection("mail").add({to,message:{subject:String(m.subject||"").slice(0,200),text:String(m.text||"").slice(0,20000),html:String(m.html||"").slice(0,60000)},por:auth.currentUser?auth.currentUser.uid:"",em:Date.now()}))}};
window.claude={use:async n=>{if(n==="sample")return window.__ambarAI||null;await window.__fbReady;return n==="db"?DB:n==="user"?USER:n==="mail"?MAIL:null}};

function showUser(){const u=auth.currentUser;if(!u)return;g("fb-uname").textContent=names[u.uid]||nomePadrao(u.email);g("fb-umail").textContent=u.email||""}
let started=false;
auth.onAuthStateChanged(async u=>{
  document.body.classList.toggle("fb-out",!u);
  if(!u){if(started)location.reload();return}
  started=true;
  fs.collection("perfis").onSnapshot(s=>{s.docs.forEach(d=>{const x=d.data()||{};names[d.id]=String(x.name||"").slice(0,60);emails[d.id]=String(x.email||"").slice(0,120)});perfisOk();showUser()},()=>perfisOk());
  try{const r=fs.doc("perfis/"+u.uid),d=await r.get(),x=d.exists?d.data()||{}:{};if(!x.name)await r.set({name:nomePadrao(u.email),email:u.email||""},{merge:true});else if(x.email!==(u.email||""))await r.set({email:u.email||""},{merge:true})}catch(e){}
  showUser();ready();
});

/* tela de login */
const msg=t=>{g("fb-msg").textContent=t};
const ERR={"auth/invalid-credential":"E-mail ou senha incorretos.","auth/wrong-password":"E-mail ou senha incorretos.","auth/user-not-found":"E-mail ou senha incorretos.","auth/invalid-email":"E-mail inválido.","auth/too-many-requests":"Muitas tentativas. Aguarde alguns minutos e tente de novo.","auth/network-request-failed":"Sem conexão com a internet.","auth/user-disabled":"Este usuário foi desativado.","auth/unauthorized-domain":"Este endereço ainda não foi autorizado no Firebase (Authentication → Configurações → Domínios autorizados)."};
g("fb-form").addEventListener("submit",async e=>{e.preventDefault();const em=g("fb-email").value.trim(),pw=g("fb-pass").value;if(!em||!pw){msg("Preencha e-mail e senha.");return}
  g("fb-go").disabled=true;msg("Entrando…");
  try{await auth.signInWithEmailAndPassword(em,pw);msg("")}catch(er){msg(ERR[er.code]||"Não foi possível entrar ("+er.code+").")}
  g("fb-go").disabled=false});
g("fb-reset").addEventListener("click",async()=>{const em=g("fb-email").value.trim();if(!em){msg("Digite seu e-mail acima e toque de novo em \"Esqueci minha senha\".");g("fb-email").focus();return}
  try{await auth.sendPasswordResetEmail(em);msg("Se o e-mail estiver cadastrado, você vai receber um link para criar nova senha.")}catch(er){msg(ERR[er.code]||"Não foi possível enviar o e-mail.")}});
g("fb-out").addEventListener("click",()=>auth.signOut());
g("fb-ren").addEventListener("click",()=>{g("fb-nome").value=g("fb-uname").textContent;g("fb-edit").hidden=false;g("fb-nome").focus()});
g("fb-cancel").addEventListener("click",()=>{g("fb-edit").hidden=true});
g("fb-edit").addEventListener("submit",async e=>{e.preventDefault();const n=g("fb-nome").value.trim().slice(0,60),u=auth.currentUser;if(!n||!u)return;
  try{await fs.doc("perfis/"+u.uid).set({name:n,email:u.email||""},{merge:true});names[u.uid]=n;showUser();g("fb-edit").hidden=true}catch(er){alert("Não foi possível salvar o nome.")}});
})();
