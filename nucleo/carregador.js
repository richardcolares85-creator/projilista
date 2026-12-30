(()=>{
const g=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PL=window.PROJILISTA={mods:{},manifest:null,pronto:false,
  registrar(id,api){this.mods[id]=Object.assign(this.mods[id]||{},api||{});stats()},status:()=>stats()};
window.LN_ST=()=>stats();
let M=[];const rotaDe={};
/* módulos desativados (modulos.json "desativacao"): bloqueados não abrem; os de consulta abrem sem salvar nada no aparelho */
let DES={bloqueados:[],consulta:{rotas:[],chaves:[],bancos:[]}};
const bloq=m=>!!m&&DES.bloqueados.includes(m.id),cons=h=>(DES.consulta.rotas||[]).includes(h);
const consAgora=()=>cons(location.hash.replace("#",""));
const proteger=()=>{const C=DES.consulta.chaves||[],B=DES.consulta.bancos||[];if(!C.length&&!B.length)return;
  const pega=k=>C.some(c=>String(k).startsWith(c));const sp=Storage.prototype,si=sp.setItem,ri=sp.removeItem;
  sp.setItem=function(k,v){if(this===localStorage&&consAgora()&&pega(k))return;return si.call(this,k,v)};
  sp.removeItem=function(k){if(this===localStorage&&consAgora()&&pega(k))return;return ri.call(this,k)};
  if(window.IDBObjectStore&&B.length){const op=IDBObjectStore.prototype;for(const f of ["put","add","delete","clear"]){const o=op[f];op[f]=function(...a){let db="";try{db=this.transaction.db.name}catch(e){}if(consAgora()&&B.includes(db))throw new DOMException("Módulo só para consulta","ReadOnlyError");return o.apply(this,a)}}}};
const avisoHtml=()=>`${esc(DES.aviso||"Este módulo agora fica no Projista da Âmbar")}${DES.link?` <a href="${esc(DES.link)}" target="_blank" rel="noopener">Abrir o Projista da Âmbar ↗</a>`:""}`;
function stats(){document.querySelectorAll("#ln-grid [data-status]").forEach(el=>{const a=PL.mods[el.dataset.status];let t="";try{t=a&&a.status?a.status()||"":""}catch(e){}el.textContent=t})}
function tiles(){
  const C=[];M.forEach(m=>(m.cartoes||[]).forEach((c,i)=>C.push({m,c,o:c.ordem!=null?c.ordem:C.length})));
  C.sort((a,b)=>a.o-b.o);
  g("ln-grid").innerHTML=C.map(({m,c})=>bloq(m)?`<div class="ln-btn ln-off" aria-disabled="true"><span class="ln-ico">${c.icone||""}</span><div><h2>${esc(c.titulo)}</h2><p>${esc(c.texto||"")}</p><p class="ln-aviso">${avisoHtml()}</p></div><span class="ln-go">Desabilitado</span></div>`
    :cons(c.rota)?`<a class="ln-btn ln-off" href="#${esc(c.rota)}"><span class="ln-ico">${c.icone||""}</span><div><h2>${esc(c.titulo)}</h2><p>${esc(c.texto||"")}</p><p class="ln-aviso">${esc(DES.aviso||"")}. Aqui fica só para consulta e exportação.</p></div><span class="ln-go">Consultar →</span></a>`
    :`<a class="ln-btn" href="#${esc(c.rota)}"${c.cor?` style="--c:${esc(c.cor)}"`:""}><span class="ln-ico">${c.icone||""}</span><div><h2>${esc(c.titulo)}</h2><p>${esc(c.texto||"")}</p>${c.status?`<p class="ln-stat" data-status="${esc(m.id)}"></p>`:""}</div><span class="ln-go">${esc(c.acao||"Abrir")} →</span></a>`).join("");
}
const addScript=src=>new Promise(res=>{const s=document.createElement("script");s.src=src;s.onload=()=>res(true);s.onerror=()=>{console.error("Falha ao carregar",src);res(false)};document.body.appendChild(s)});
async function carregar(){
  let man=null;try{const r=await fetch("modulos.json",{cache:"no-cache"});if(r.ok)man=await r.json()}catch(e){}
  if(!man||!Array.isArray(man.modulos)){g("ln-grid").innerHTML='<p class="ln-err">Não foi possível carregar o app. Verifique a internet e recarregue a página.</p>';return}
  PL.manifest=man;M=man.modulos.filter(m=>m&&m.id&&m.pasta&&m.container&&m.ativo!==false);
  if(man.desativacao)DES=Object.assign(DES,man.desativacao,{consulta:Object.assign({rotas:[],chaves:[],bancos:[]},man.desativacao.consulta||{})});proteger();
  M.forEach(m=>(m.rotas||[]).forEach(r=>{if(!rotaDe[r])rotaDe[r]=m}));const L=M.filter(m=>!bloq(m));
  tiles();shell();
  const host=g("pl-mods"),htmls=await Promise.all(L.map(m=>fetch(m.pasta+"/modulo.html",{cache:"no-cache"}).then(r=>r.ok?r.text():"").catch(()=>"")));
  L.forEach((m,i)=>{if(!htmls[i]){m.falhou=1;return}
    const l=document.createElement("link");l.rel="stylesheet";l.href=m.pasta+"/estilo.css";document.head.appendChild(l);
    const t=document.createElement("template");t.innerHTML=htmls[i];const el=t.content.querySelector("#"+CSS.escape(m.container));
    if(el){el.classList.add("pl-mod");el.hidden=true}host.appendChild(t.content)});
  for(const m of L){if(m.falhou)continue;for(const s of (m.libs||[]))await addScript(s);if(!await addScript(m.pasta+"/app.js"))m.falhou=1}
  PL.pronto=true;g("pl-wait").hidden=true;shell();stats();setTimeout(stats,1500);
}
function shell(){
  const h=location.hash.replace("#",""),m0=rotaDe[h],off=bloq(m0),m=off?null:m0;
  g("launch").hidden=!!m0;
  let P=g("pl-off");if(!P){P=document.createElement("div");P.id="pl-off";P.hidden=true;document.body.appendChild(P)}
  P.hidden=!off;if(off)P.innerHTML=`<div class="pl-offc"><h2>${esc(m0.titulo)}</h2><p>${avisoHtml()}</p><a class="pl-offv" href="#">← Voltar ao início</a></div>`;
  let F=g("pl-cons");if(!F){F=document.createElement("div");F.id="pl-cons";F.hidden=true;document.body.prepend(F)}
  F.hidden=!(m&&cons(h));if(!F.hidden)F.innerHTML=`<b>Só consulta.</b> ${avisoHtml()} Aqui dá para ver e exportar, mas nada do que for alterado é salvo.`;
  document.querySelectorAll("#pl-mods .pl-mod").forEach(el=>el.hidden=!m||el.id!==m.container);
  g("pl-wait").hidden=!m||PL.pronto;if(m&&PL.pronto&&m.falhou){g("pl-wait").hidden=false;g("pl-wait").textContent=navigator.onLine?"Não foi possível carregar "+m.titulo+". Recarregue a página.":m.titulo+" precisa de internet. Sem internet, só Obras funciona."}
  document.title=m?m.titulo+" · Projilista":"Projilista";
  if(m&&PL.pronto){if(m.rolarAoTopo!==false)scrollTo(0,0);const a=PL.mods[m.id];if(a&&a.aoAbrir)try{a.aoAbrir(h)}catch(e){console.error(e)}}
  if(!m){stats();scrollTo(0,0)}
}
addEventListener("hashchange",shell);
document.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)location.hash=b.dataset.go});
const d=new Date(),hr=d.getHours();
g("ln-saud").textContent=hr<12?"Bom dia":hr<18?"Boa tarde":"Boa noite";
const t=d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
g("ln-hoje").textContent=t.charAt(0).toUpperCase()+t.slice(1);
carregar();
})();
