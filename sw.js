/* Projilista: só o módulo Obras (Projetos de postes) funciona sem internet. O resto do app continua só online. */
const V='20261211170539',C='projilista-'+V;
const CORE=['./','index.html','nucleo/base.css','nucleo/carregador.js','nucleo/fb.js','nucleo/ai.js','modulos.json','manifest.webmanifest','icone-192.png','icone-512.png',
 'modulos/projetos/modulo.html','modulos/projetos/estilo.css','modulos/projetos/app.js'];
const EXT=['https://www.gstatic.com/firebasejs/13.3.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/13.3.0/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore-compat.js',
 'https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&family=Nunito+Sans:wght@400;600;700;800&display=swap'];
const GUARDA=new Set(CORE.map(u=>new URL(u,self.registration.scope).href));
const ESTATICO=/^https:\/\/(www\.gstatic\.com\/firebasejs\/13\.3\.0\/firebase-(app|auth|firestore)-compat\.js|fonts\.googleapis\.com\/css|fonts\.gstatic\.com\/)/;
async function aquecer(){const c=await caches.open(C);let ok=0,falha=0;
 const put=async(u,o)=>{try{const r=await fetch(u,o);if(r.ok||r.type==='opaque'){await c.put(u,r);ok++}else falha++}catch(e){falha++}};
 await Promise.all(CORE.map(u=>put(u,{cache:'no-cache'})));
 await Promise.all(EXT.map(u=>put(u,{mode:'no-cors'})));
 return{ok,falha,total:CORE.length+EXT.length}}
self.addEventListener('install',e=>{e.waitUntil(aquecer().catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('projilista-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{const d=e.data||{};if(d.t==='aquecer')e.waitUntil(aquecer().then(r=>e.source&&e.source.postMessage({t:'aquecido',...r})).catch(()=>e.source&&e.source.postMessage({t:'aquecido',ok:0,falha:1})))});
const comTempo=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('tempo')),ms);p.then(v=>{clearTimeout(t);res(v)},er=>{clearTimeout(t);rej(er)})});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){const k=u.origin+u.pathname,nav=r.mode==='navigate';
  if(!nav&&!GUARDA.has(k))return; /* outros módulos: sempre direto da internet */
  e.respondWith((async()=>{const c=await caches.open(C);
   try{const n=await comTempo(fetch(r,{cache:'no-cache'}),6000);if(n.ok&&!nav)c.put(k,n.clone()).catch(()=>{});return n}
   catch(er){const h=nav?(await c.match('index.html')||await c.match('./')):await c.match(k);if(h)return h;throw er}})());return}
 if(ESTATICO.test(r.url)){e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(r.url);if(h)return h;const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r.url,n.clone()).catch(()=>{});return n})())}
});
