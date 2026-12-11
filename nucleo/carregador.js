(()=>{
const g=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PL=window.PROJILISTA={mods:{},manifest:null,pronto:false,
  registrar(id,api){this.mods[id]=Object.assign(this.mods[id]||{},api||{});stats()},status:()=>stats()};
window.LN_ST=()=>stats();
let M=[];const rotaDe={};
function stats(){document.querySelectorAll("#ln-grid [data-status]").forEach(el=>{const a=PL.mods[el.dataset.status];let t="";try{t=a&&a.status?a.status()||"":""}catch(e){}el.textContent=t})}
function tiles(){
  const C=[];M.forEach(m=>(m.cartoes||[]).forEach((c,i)=>C.push({m,c,o:c.ordem!=null?c.ordem:C.length})));
  C.sort((a,b)=>a.o-b.o);
  g("ln-grid").innerHTML=C.map(({m,c})=>`<a class="ln-btn" href="#${esc(c.rota)}"${c.cor?` style="--c:${esc(c.cor)}"`:""}><span class="ln-ico">${c.icone||""}</span><div><h2>${esc(c.titulo)}</h2><p>${esc(c.texto||"")}</p>${c.status?`<p class="ln-stat" data-status="${esc(m.id)}"></p>`:""}</div><span class="ln-go">${esc(c.acao||"Abrir")} →</span></a>`).join("");
}
const addScript=src=>new Promise(res=>{const s=document.createElement("script");s.src=src;s.onload=()=>res(true);s.onerror=()=>{console.error("Falha ao carregar",src);res(false)};document.body.appendChild(s)});
async function carregar(){
  let man=null;try{const r=await fetch("modulos.json",{cache:"no-cache"});if(r.ok)man=await r.json()}catch(e){}
  if(!man||!Array.isArray(man.modulos)){g("ln-grid").innerHTML='<p class="ln-err">Não foi possível carregar o app. Verifique a internet e recarregue a página.</p>';return}
  PL.manifest=man;M=man.modulos.filter(m=>m&&m.id&&m.pasta&&m.container&&m.ativo!==false);
  M.forEach(m=>(m.rotas||[]).forEach(r=>{if(!rotaDe[r])rotaDe[r]=m}));
  tiles();shell();
  const host=g("pl-mods"),htmls=await Promise.all(M.map(m=>fetch(m.pasta+"/modulo.html",{cache:"no-cache"}).then(r=>r.ok?r.text():"").catch(()=>"")));
  M.forEach((m,i)=>{if(!htmls[i]){m.falhou=1;return}
    const l=document.createElement("link");l.rel="stylesheet";l.href=m.pasta+"/estilo.css";document.head.appendChild(l);
    const t=document.createElement("template");t.innerHTML=htmls[i];const el=t.content.querySelector("#"+CSS.escape(m.container));
    if(el){el.classList.add("pl-mod");el.hidden=true}host.appendChild(t.content)});
  for(const m of M){if(m.falhou)continue;for(const s of (m.libs||[]))await addScript(s);if(!await addScript(m.pasta+"/app.js"))m.falhou=1}
  PL.pronto=true;g("pl-wait").hidden=true;shell();stats();setTimeout(stats,1500);
}
function shell(){
  const h=location.hash.replace("#",""),m=rotaDe[h];
  g("launch").hidden=!!m;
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
