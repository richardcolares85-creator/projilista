(()=>{
const COLS0=[
  {id:"asbuilt",nome:"As Built",cor:"#5bbccb"},
  {id:"analise",nome:"Análise Fiscal",cor:"#e07a2e"},
  {id:"devolvido",nome:"Devolvido Fiscal",cor:"#b3441a"},
  {id:"parcial",nome:"Parcial/Energização",cor:"#1f8a9c"},
  {id:"arquivo",nome:"Arquivo",cor:"#8a8d99"}];
let COLS=COLS0.map(c=>({...c})),NOME=Object.fromEntries(COLS.map(c=>[c.id,c.nome]));
const PAL=["#5bbccb","#e07a2e","#b3441a","#1f8a9c","#7a5cc2","#2e7d32","#c2185b","#a9741a","#4a5a6a"];
const ANT={fazer:"asbuilt",andamento:"analise",feito:"arquivo"};
const KEY="tarefas-v1",MKEY="tarefas-migrado";
let dir=[],memEdit=[],cmMen=new Set(),mail=null,nts=[],ntOn=false;
let fAtr=false,stSuja=false,adm=null,arqMax=60,act=[],arq=[],arqOn=false,arqP=null,tasks=[],cms=[],editing=null,tab="asbuilt",busca="",db=null,user=null,me=null,canW=false,ready=false;
const names={};
const $=id=>document.getElementById("tk-"+id);
const root=document.getElementById("mod-tarefas");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hoje=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const fmt=d=>String(d).split("-").reverse().slice(0,2).join("/");
const fmtFull=d=>d?String(d).split("-").reverse().join("/"):"";
const dh=ms=>{const d=new Date(ms);return d.toLocaleDateString("pt-BR")+" às "+d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
const dhx=ms=>{const d=new Date(ms);return d.toLocaleDateString("pt-BR")+" "+d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
const PRI={alta:"Alta",media:"Média",baixa:"Baixa"};
const late=t=>t.d&&t.d<hoje()&&t.s!=="arquivo";
const msg=m=>{$("msg").textContent=m;clearTimeout(msg.t);msg.t=setTimeout(()=>$("msg").textContent="",7000)};
const casa=t=>{if(!busca)return true;const q=busca.toLowerCase();return [t.c,t.t,t.os,t.end,t.bai,t.r,t.f].some(x=>String(x||"").toLowerCase().includes(q))};
const cmOf=id=>cms.filter(c=>c.tid===id).sort((a,b)=>a.at-b.at);
const quem=c=>(c.uid&&names[c.uid])||c.by||"Usuário";
const F=["c","t","os","end","bai","loc","r","f","v","o","d","p","s"];
const mapUrl=l=>{l=String(l||"").trim();if(/^https:\/\//i.test(l))return l;const m=l.match(/(-?\d{1,2}(?:[.,]\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:[.,]\d+)?)/);return m?"https://www.google.com/maps?q="+m[1].replace(",",".")+","+m[2].replace(",","."):""};
const str=(v,n)=>String(v==null?"":v).slice(0,n);
const cleanT=(id,x)=>{const t={id};F.forEach(k=>t[k]=str(x[k],k=="o"?2000:300));t.own=str(x.own,200);t.mem=Array.isArray(x.mem)?[...new Set(x.mem.map(v=>str(v,200)).filter(Boolean))].slice(0,30):[];if(!NOME[t.s])t.s=NOME[ANT[t.s]]?ANT[t.s]:COLS[0].id;if(!PRI[t.p])t.p="media";t.at=+x.at||0;return t};
const nzs=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const dirBy=id=>dir.find(u=>u.id===id);
const isEm=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v||""));
const uidEm=e=>{const u=dir.find(x=>x.email&&x.email.toLowerCase()===String(e).toLowerCase());return u?u.id:""};
const resU=id=>isEm(id)?(uidEm(id)||String(id).toLowerCase()):id;
const emailU=id=>isEm(id)?String(id).toLowerCase():(dirBy(id)||{}).email||"";
const nomeU=id=>isEm(id)?((dirBy(uidEm(id))||{}).name||String(id).toLowerCase()):(dirBy(id)&&dirBy(id).name)||names[id]||"Usuário";
const ownerOf=t=>{const o=t.own||((cmOf(t.id).find(c=>c.sys&&/^Tarefa criada/.test(c.txt))||{}).uid)||"";return o?resU(o):""};
const membersOf=t=>[...new Set([ownerOf(t),...(t.mem||[])].filter(Boolean).map(resU))];
async function loadDir(){if(user&&user.directory){try{dir=(await user.directory()).filter(u=>u&&u.id)}catch(e){}}}
const LBL={c:"Nº / código",t:"Título",os:"OS",end:"Endereço",bai:"Bairro",loc:"Localização",r:"Responsável",f:"Fiscal",v:"Valor (R$)",o:"Observações",d:"Prazo",p:"Prioridade",s:"Status"};
const shw=(k,v)=>k=="s"?NOME[v]||v:k=="p"?PRI[v]||v:k=="d"?fmtFull(v):v;
const linkApp=()=>location.origin&&/^https?:/.test(location.origin)?location.origin+location.pathname+"#tarefas":"";
const titT=t=>[t.c,t.t].filter(Boolean).join(" · ");
async function bell(uids,t,txt){if(!ntOn||!db)return;const rs=[...new Set(uids.map(resU).filter(x=>x&&x!==me&&!isEm(x)))];
  for(const u of rs){try{await db.collection("notif/"+u+"/itens").doc().set({at:Date.now(),tid:str(t.id,80),tt:str(titT(t),200),txt:str(txt,600),by:me||"",lida:0})}catch(e){}}}
async function notify(t,mem,assunto,linhas){
  if(!mail)return;const to=[...new Set(mem.filter(id=>id&&id!==me).map(emailU).filter(Boolean))];if(!to.length)return;
  const quemFez=nomeU(me),tit=[t.c,t.t].filter(Boolean).join(" · "),lk=linkApp();
  const text=`${quemFez} ${assunto}\n\nTarefa: ${tit}\nStatus: ${NOME[t.s]||""}\n\n${linhas.join("\n")}${lk?"\n\nAbrir: "+lk:""}`;
  const html=`<div style="font-family:Arial,sans-serif;font-size:14px;color:#2b2e3b"><p><b>${esc(quemFez)}</b> ${esc(assunto)}</p><p style="margin:0 0 4px"><b>Tarefa:</b> ${esc(tit)}</p><p style="margin:0 0 12px"><b>Status:</b> ${esc(NOME[t.s]||"")}</p>${linhas.length?`<ul style="padding-left:18px">${linhas.map(l=>`<li style="margin-bottom:6px;white-space:pre-line">${esc(l)}</li>`).join("")}</ul>`:""}${lk?`<p><a href="${esc(lk)}" style="color:#e07a2e">Abrir Minhas tarefas</a></p>`:""}<p style="color:#888;font-size:12px">Você recebeu este aviso porque está nesta tarefa.</p></div>`;
  try{await mail.send({to,subject:("[Tarefa] "+(t.c?t.c+" · ":"")+t.t).slice(0,180),text,html})}catch(e){if(e&&e.code==="not_configured")return;console.error(e);msg("A alteração foi salva, mas o e-mail de aviso não pôde ser enviado.")}
}
function renderMem(){
  const t=tasks.find(x=>x.id===editing),own=t?ownerOf(t):me;
  $("mem").innerHTML=memEdit.map(id=>{const u=dirBy(id)||{},pend=isEm(id);return `<li><span><b>${esc(nomeU(id))}</b>${pend?`<small>Ainda não entrou no app: passa a ver a tarefa no primeiro acesso</small>`:u.email?`<small>${esc(u.email)}</small>`:""}</span>${id===own?`<em>criador</em>`:`<button type="button" data-mrm="${esc(id)}" aria-label="Tirar ${esc(nomeU(id))} da tarefa">×</button>`}</li>`}).join("")||`<li class="tk-hint">Ninguém ainda.</li>`;
}
function sugs(box,q,skip,pick){
  const qq=nzs(q),L=dir.filter(u=>!skip.includes(u.id)&&(!qq||nzs(u.name+" "+u.email).includes(qq))).slice(0,8);
  if(!L.length){const em=String(q||"").trim().toLowerCase();
    if(isEm(em)&&!skip.map(x=>String(x).toLowerCase()).includes(em)&&!uidEm(em)){box.innerHTML=`<button type="button" role="option" aria-selected="true" data-uid="${esc(em)}"><b>Chamar ${esc(em)}</b><small>Ainda não entrou no app. Recebe o e-mail de aviso agora e vê a tarefa no primeiro acesso.</small></button>`;box.hidden=false;box._pick=pick;box._first=em;return}
    box.innerHTML=`<div class="tk-hint" style="padding:8px 10px">Ninguém encontrado entre quem já entrou no app. Se a pessoa ainda não entrou, digite o e-mail completo dela (o mesmo cadastrado no Firebase).</div>`;box.hidden=false;box._pick=null;return}
  box.innerHTML=L.map((u,i)=>`<button type="button" role="option" aria-selected="${i==0}" data-uid="${esc(u.id)}"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></button>`).join("");box.hidden=false;box._pick=pick;box._first=L[0].id;
}
const hideSug=box=>{box.hidden=true;box.innerHTML="";box._pick=null};
function conn(st,txt){const e=$("conn");e.dataset.st=st;e.textContent=txt;root.classList.toggle("tk-ro",st!=="on"||!canW);root.classList.toggle("tk-wait",st==="wait")}
async function resolveNames(){
  if(!user)return;const ids=[...new Set(cms.map(c=>c.uid).filter(u=>u&&!(u in names)))];if(me&&!(me in names))ids.push(me);if(!ids.length)return;
  try{const ps=await user.profiles(ids);ids.forEach(i=>names[i]=(ps&&ps[i]&&ps[i].name)||"");render();if(editing)renderCm()}catch(e){}
}
async function write(fn,ok){try{await fn();if(ok)msg(ok);return true}catch(e){
  if(e&&e.code==="invalid_argument"&&!canW){}else if(e&&e.code==="invalid_argument"){canW=false;conn("ro","Somente leitura")}
  msg(e&&e.code==="quota_exceeded"?"A base compartilhada está cheia.":e&&e.code==="invalid_argument"?"Você não tem permissão para alterar as tarefas.":"Não foi possível salvar. Verifique a conexão e tente de novo.");return false}}
const addSys=(tid,txt)=>db.collection("comentarios").doc().set({tid,at:Date.now(),uid:me||"",sys:1,txt});

function localTasks(){try{if(localStorage.getItem(MKEY))return [];const l=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(l)?l.filter(t=>t&&t.t&&!(t.id===1&&/^Exemplo:/.test(t.t))):[]}catch(e){return []}}
function renderMig(){const l=ready&&canW?localTasks():[];$("mig").hidden=!l.length;if(l.length)$("migt").textContent=`Este aparelho tem ${l.length} tarefa${l.length==1?"":"s"} da versão anterior, salva${l.length==1?"":"s"} só aqui.`}
$("migb").onclick=async()=>{
  const l=localTasks();if(!l.length)return;$("migb").disabled=true;msg("Enviando…");let n=0;
  for(const x of l){const id="L"+String(x.id).replace(/[^\w-]/g,"");const t=cleanT(id,x);delete t.id;t.at=+x.id||Date.now();
    if(!await write(()=>db.doc("tarefas/"+id).set(t)))break;n++;
    for(const [i,c] of (Array.isArray(x.cm)?x.cm:[]).entries()){await write(()=>db.doc("comentarios/"+id+"-"+i).set({tid:id,at:+c.at||Date.now(),uid:"",by:str(c.by,60),sys:c.sys?1:0,txt:str(c.txt,1000)}))}}
  if(n===l.length){try{localStorage.setItem(MKEY,"1")}catch(e){}msg(n+" tarefa"+(n==1?"":"s")+" enviada"+(n==1?"":"s")+" para a base compartilhada.")}
  $("migb").disabled=false;renderMig();
};

async function boot(){
  conn("wait","Conectando…");render();
  if(typeof claude==="undefined"||!claude.use){conn("off","Sem conexão com a base");return}
  try{db=await claude.use("db")}catch(e){db=null}
  if(!db){conn("off","Sem conexão com a base");return}
  try{user=await claude.use("user");if(user){me=await user.id();const w=await user.can("data.write");canW=w!==false}else canW=true}catch(e){canW=true}
  try{mail=await claude.use("mail")}catch(e){mail=null}
  $("memw").hidden=!(user&&user.directory);loadDir();
  if(user&&user.directory&&me){ntOn=true;$("bell").hidden=false;let lim=false;
    db.collection("notif/"+me+"/itens").onSnapshot(sn=>{nts=sn.docs.map(d=>{const x=d.data()||{};return{id:d.id,at:+x.at||0,tid:str(x.tid,80),tt:str(x.tt,200),txt:str(x.txt,600),by:str(x.by,200),lida:!!x.lida}}).sort((a,b)=>b.at-a.at);renderBell();
      if(!lim){lim=true;const velho=Date.now()-30*864e5;nts.forEach((n,i)=>{if((n.lida&&n.at<velho)||i>=150)db.doc("notif/"+me+"/itens/"+n.id).delete().catch(()=>{})})}},()=>{})}$("mailcfg").hidden=!(mail&&mail.setConfig);
  let first=true;const tm=setTimeout(()=>{if(first)conn("off","Base não respondeu, tentando…")},10000);
  try{const d=await db.doc("config/tarefas_status").get();if(d&&d.exists)setCols((d.data()||{}).lista)}catch(e){}
  let unT=null,atK="";
  const subT=()=>{const TC=db.collection("tarefas"),AT=COLS.filter(c=>c.id!=="arquivo").map(c=>c.id).slice(0,30),k=AT.join(",");if(unT&&k===atK)return;atK=k;if(unT)try{unT()}catch(e){}
  if(!TC.where)arqOn=true;
  unT=(TC.where?TC.where("s","in",AT):TC).onSnapshot(sn=>{
    act=sn.docs.map(d=>cleanT(d.id,d.data()||{}));if(arqOn&&!TC.where){arq=[]}mergeT();
    if(!sn.metadata.fromCache&&first){first=false;clearTimeout(tm);ready=true}
    if(ready)conn(canW?"on":"ro",canW?"Online · compartilhado":"Somente leitura");
    if(editing&&!tasks.find(t=>t.id===editing)&&$("dlg").open&&arqOn){$("dlg").close();msg("A tarefa aberta foi excluída por outro usuário.")}
    render();renderMig();
  },e=>{clearTimeout(tm);conn("off","Sem conexão com a base")})};
  subT();
  try{db.doc("config/tarefas_status").onSnapshot(d=>{setCols(d&&d.exists?(d.data()||{}).lista:null);subT();render();if($("sdlg").open&&!stSuja)stAbrir()},()=>{})}catch(e){}
  chkAdm();
  db.collection("comentarios").onSnapshot(sn=>{
    cms=sn.docs.map(d=>{const x=d.data()||{};return{id:d.id,tid:str(x.tid,80),at:+x.at||0,uid:str(x.uid,200),by:str(x.by,60),sys:!!x.sys,txt:str(x.txt,1000)}});
    render();if(editing&&$("dlg").open)renderCm();resolveNames();
  },()=>{});
  resolveNames();
}
function mergeT(){const ids=new Set(act.map(t=>t.id));tasks=act.concat(arq.filter(t=>!ids.has(t.id)&&t.s==="arquivo"))}
/* Arquivo: só carrega quando alguém abre a aba, busca ou exporta (economiza leituras da base) */
function loadArq(){if(arqOn&&!arqP)return Promise.resolve();if(arqP)return arqP;arqOn=true;render();
  arqP=new Promise(ok=>{let f=true;db.collection("tarefas").where("s","==","arquivo").onSnapshot(sn=>{arq=sn.docs.map(d=>cleanT(d.id,d.data()||{}));mergeT();render();if(f){f=false;ok()}},()=>{arqOn=false;arqP=null;render();ok()})});return arqP}
const arqLocal=(t)=>{if(!arqOn)return;arq=arq.filter(x=>x.id!==t.id);if(t.s==="arquivo")arq.push(t);mergeT();render()};
function setCols(L){const ok=(Array.isArray(L)&&L.length?L:COLS0).filter(c=>c&&c.id&&c.nome).map(c=>({id:str(c.id,40),nome:str(c.nome,40),cor:/^#[0-9a-f]{6}$/i.test(c.cor||"")?c.cor:"#8a8d99"}));
  const a=ok.find(c=>c.id==="arquivo")||{...COLS0[4]};COLS=[...ok.filter(c=>c.id!=="arquivo"),a];if(COLS.length<2)COLS=COLS0.map(c=>({...c}));
  NOME=Object.fromEntries(COLS.map(c=>[c.id,c.nome]));if(!NOME[tab])tab=COLS[0].id;
  const sv=$("s").value;$("s").innerHTML=COLS.map(c=>`<option value="${c.id}">${esc(c.nome)}</option>`).join("");if(NOME[sv])$("s").value=sv}
setCols(null);

function render(){
  const vis=tasks.filter(casa).filter(t=>!fAtr||late(t)),nl=tasks.filter(late).length;$("fatr").textContent=`Atrasadas (${nl})`;$("fatr").setAttribute("aria-pressed",String(fAtr));$("fatr").classList.toggle("on",fAtr);
  $("tabs").innerHTML=COLS.map(c=>`<button class="tk-tab" role="tab" type="button" data-tab="${c.id}" aria-selected="${tab===c.id}">${c.nome}${c.id==="arquivo"&&!arqOn?"":` (${vis.filter(t=>t.s===c.id).length})`}</button>`).join("");
  $("board").innerHTML=COLS.map((c,i)=>{
    const list=vis.filter(t=>t.s===c.id);
    return `<section class="tk-col ${tab===c.id?"":"tk-off"}"><h2><span style="color:var(--ink);font-weight:600"><i class="tk-dot" style="background:${c.cor}"></i>${c.nome}</span><span>${list.length}</span></h2>`+
    ((()=>{const big=c.id==="arquivo"&&!busca&&list.length>arqMax;const L=c.id==="arquivo"?list.sort((a,b)=>String(b.c||"").localeCompare(String(a.c||""))||b.at-a.at):list.sort((a,b)=>String(a.c||"").localeCompare(String(b.c||""))||a.at-b.at);return (big?L.slice(0,arqMax):L)})().map(t=>{
      const lt=late(t),cc=cmOf(t.id),n=cc.filter(x=>!x.sys).length,ult=cc[cc.length-1];
      return `<article class="tk-card ${t.p} ${t.s==="arquivo"?"done":""}">
        <div class="tk-t">${t.c?`<span style="color:var(--accent)">${esc(t.c)}</span> · `:""}${esc(t.t)}</div>
        <div class="tk-meta">${t.bai?`<span>${esc(t.bai)}</span>`:""}${mapUrl(t.loc)?`<a href="${esc(mapUrl(t.loc))}" target="_blank" rel="noopener">Mapa</a>`:""}${t.r?`<span>${esc(t.r)}</span>`:""}${t.f?`<span>Fiscal: ${esc(t.f)}</span>`:""}${t.v?`<span>R$ ${esc(t.v)}</span>`:""}${t.d?`<span class="${lt?"late":""}">${lt?"Atrasada · ":""}${fmt(t.d)}</span>`:""}<span>${PRI[t.p]||""}</span></div>
        ${n||ult?`<div class="tk-meta"><span>${n} comentário${n==1?"":"s"}</span>${ult?`<span>Último: ${dh(ult.at)}</span>`:""}</div>`:""}
        ${t.o?`<details class="tk-meta"><summary>Detalhes</summary><div style="white-space:pre-line">${esc(t.o)}</div></details>`:""}<div class="tk-acts">
          ${i>0?`<button type="button" data-mv="${esc(t.id)}" data-to="${COLS[i-1].id}" aria-label="Mover para ${COLS[i-1].nome}" title="${COLS[i-1].nome}">←</button>`:""}
          <button type="button" data-ed="${esc(t.id)}">Abrir</button>
          ${i<COLS.length-1?`<button type="button" data-mv="${esc(t.id)}" data-to="${COLS[i+1].id}" aria-label="Mover para ${COLS[i+1].nome}" title="${COLS[i+1].nome}">→</button>`:""}
        </div></article>`}).join("")+(c.id==="arquivo"&&!busca&&list.length>arqMax?`<button type="button" class="tk-btn tk-ghost tk-mais" data-mais="1">Mostrar mais (${list.length-arqMax} restantes)</button>`:"")||`<div class="tk-empty">${busca?"Nenhuma tarefa encontrada.":ready?"Nenhuma tarefa aqui.":"Carregando…"}</div>`)+`</section>`}).join("");
}
function renderCm(){
  const t=tasks.find(x=>x.id===editing);
  $("cmnew").hidden=!t;$("cmoff").hidden=!!t;
  if(!t){$("hist").innerHTML="";$("cmn").textContent="";return}
  const cc=cmOf(t.id),n=cc.filter(x=>!x.sys).length;$("cmn").textContent=n?`(${n})`:"";
  $("quem").textContent=me&&names[me]?"· como "+names[me]:"";
  $("hist").innerHTML=[...cc].reverse().map(c=>`<li class="${c.sys?"sys":""}"><div class="tk-when"><b>${esc(quem(c))}</b> · ${dh(c.at)}</div><div class="tk-txt">${esc(c.txt)}</div></li>`).join("")||`<li class="sys"><div class="tk-txt">Nenhum comentário ainda.</div></li>`;
}
function updLoc(){const u=mapUrl($("loc").value);$("locgo").hidden=!u;if(u)$("locgo").href=u}
$("loc").addEventListener("input",updLoc);
const st=m=>{$("dstatus").textContent=m;$("dstatus").hidden=!m};
function abrir(id){
  editing=id;const t=Object.assign({c:"",t:"",os:"",end:"",bai:"",loc:"",r:"",f:"",v:"",o:"",d:"",p:"media",s:tab},tasks.find(x=>x.id===id)||{});
  $("dtitle").textContent=id?"Editar tarefa":"Nova tarefa";
  $("c").value=t.c;$("t").value=t.t;$("os").value=t.os||"";$("end").value=t.end||"";$("bai").value=t.bai||"";$("loc").value=t.loc||"";updLoc();$("r").value=t.r;$("f").value=t.f;$("v").value=t.v;$("o").value=t.o;$("d").value=t.d;$("p").value=t.p;$("s").value=t.s;
  $("cmt").value="";cmMen.clear();hideSug($("memsug"));hideSug($("cmsug"));$("memq").value="";
  memEdit=id?membersOf(tasks.find(x=>x.id===id)||{}):[me].filter(Boolean);renderMem();loadDir().then(()=>{if(editing===id)renderMem()});
  st("");$("del").hidden=!id;renderCm();$("dlg").showModal();$("t").focus();
}
$("nova").onclick=()=>abrir(null);
$("cancel").onclick=$("close").onclick=()=>$("dlg").close();
let armDel=0;
$("del").onclick=async()=>{
  if(!armDel){armDel=1;$("del").textContent="Confirmar exclusão";setTimeout(()=>{armDel=0;$("del").textContent="Excluir"},4000);return}
  armDel=0;$("del").textContent="Excluir";
  const id=editing,cc=cmOf(id),tt=tasks.find(x=>x.id===id),mm=tt?membersOf(tt):[];$("dlg").close();
  if(await write(()=>db.doc("tarefas/"+id).delete(),"Tarefa excluída.")){arq=arq.filter(x=>x.id!==id);mergeT();render();if(tt)bell(mm,tt,`${nomeU(me)} excluiu a tarefa.`);for(const c of cc)await write(()=>db.doc("comentarios/"+c.id).delete())}
};
$("frm").onsubmit=async e=>{
  const v={c:$("c").value.trim(),t:$("t").value.trim(),os:$("os").value.trim(),end:$("end").value.trim(),bai:$("bai").value.trim(),loc:$("loc").value.trim(),r:$("r").value.trim(),f:$("f").value.trim(),v:$("v").value.trim(),o:$("o").value.trim(),d:$("d").value,p:$("p").value,s:$("s").value};
  if(!v.t){e.preventDefault();$("t").focus();return}
  if(!db||!canW){e.preventDefault();msg("Sem conexão com a base: não é possível salvar.");return}
  tab=v.s;
  if(editing){const t=tasks.find(x=>x.id===editing);if(!t)return;const dif={};F.forEach(k=>{if((t[k]||"")!==v[k])dif[k]=v[k]});
    const antes=membersOf(t),own=ownerOf(t),mem=[...new Set([own,...memEdit].filter(Boolean))],add=mem.filter(x=>!antes.includes(x)),rem=antes.filter(x=>!mem.includes(x));
    if(add.length||rem.length){dif.mem=mem;if(!t.own&&own)dif.own=own}
    if(!Object.keys(dif).length)return;
    const id=editing,de=t.s;
    if(await write(()=>db.doc("tarefas/"+id).update(dif),"Tarefa salva.")){
      if(dif.s)await write(()=>addSys(id,`Status alterado: ${NOME[de]} → ${NOME[v.s]}`));
      if(add.length)await write(()=>addSys(id,`${nomeU(me)} chamou ${add.map(nomeU).join(", ")} para a tarefa`));
      if(rem.length)await write(()=>addSys(id,`${nomeU(me)} tirou ${rem.map(nomeU).join(", ")} da tarefa`));
      const L=F.filter(k=>k in dif).map(k=>`${LBL[k]}: ${shw(k,t[k])||"(vazio)"} → ${shw(k,v[k])||"(vazio)"}`);
      if(add.length)L.push("Chamou para a tarefa: "+add.map(nomeU).join(", "));if(rem.length)L.push("Tirou da tarefa: "+rem.map(nomeU).join(", "));
      arqLocal({...t,...dif});
      const nt={...t,...v},Lb=F.filter(k=>k in dif).map(k=>k=="o"?"Observações alteradas":`${LBL[k]}: ${shw(k,t[k])||"(vazio)"} → ${shw(k,v[k])||"(vazio)"}`);
      if(Lb.length)bell(mem.filter(x=>!add.includes(x)),nt,`${nomeU(me)} alterou a tarefa: ${Lb.join("; ")}`);
      if(add.length){bell(add,nt,`${nomeU(me)} chamou você para a tarefa.`);notify(nt,add,"chamou você para a tarefa.",L)}
      if(rem.length)bell(rem,nt,`${nomeU(me)} tirou você da tarefa.`);
      if(dif.s==="arquivo")notify(nt,mem.filter(x=>!add.includes(x)),"mandou a tarefa para Arquivo.",[`Status: ${NOME[de]} → ${NOME.arquivo}`])}}
  else{const ref=db.collection("tarefas").doc(),mem=[...new Set([me,...memEdit].filter(Boolean))];
    if(await write(()=>ref.set({...v,at:Date.now(),own:me||"",mem}),"Tarefa criada.")){await write(()=>addSys(ref.id,"Tarefa criada em "+NOME[v.s]));
      if(mem.length>1)await write(()=>addSys(ref.id,`${nomeU(me)} chamou ${mem.filter(x=>x!==me).map(nomeU).join(", ")} para a tarefa`));
      const nt={...v,id:ref.id};bell(mem,nt,`${nomeU(me)} criou a tarefa e chamou você.`);
      notify(nt,mem,"criou a tarefa e chamou você.",F.filter(k=>v[k]&&k!="s").map(k=>`${LBL[k]}: ${shw(k,v[k])}`))}}
};
$("cmadd").onclick=async()=>{
  const t=tasks.find(x=>x.id===editing),txt=$("cmt").value.trim();
  if(!t)return;if(!txt){$("cmt").focus();return}
  $("cmadd").disabled=true;
  if(await write(()=>db.collection("comentarios").doc().set({tid:t.id,at:Date.now(),uid:me||"",txt:txt.slice(0,1000)}))){$("cmt").value="";
    const antes=membersOf(t),novos=[...cmMen].filter(id=>!antes.includes(id)&&txt.includes("@"+nomeU(id))),cmMen0=new Set(cmMen);cmMen.clear();let mem=antes;
    if(novos.length){mem=[...antes,...novos];if(await write(()=>db.doc("tarefas/"+t.id).update(t.own?{mem}:{mem,own:ownerOf(t)}))){await write(()=>addSys(t.id,`${nomeU(me)} chamou ${novos.map(nomeU).join(", ")} para a tarefa`));memEdit=[...new Set([...memEdit,...novos])];renderMem()}}
    const men=[...cmMen0].filter(id=>txt.includes("@"+nomeU(id))),cur=txt.length>140?txt.slice(0,139)+"…":txt;
    bell(novos,t,`${nomeU(me)} chamou você para a tarefa: “${cur}”`);if(novos.length)notify(t,novos,"chamou você para a tarefa.",[txt]);
    bell(men.filter(x=>!novos.includes(x)),t,`${nomeU(me)} mencionou você: “${cur}”`);
    bell(mem.filter(x=>!novos.includes(x)&&!men.includes(x)),t,`${nomeU(me)} comentou: “${cur}”`)}
  $("cmadd").disabled=false;$("cmt").focus();
};
$("memq").addEventListener("input",()=>{const v=$("memq").value.trim(),q=isEm(v.replace(/^@/,""))?v.replace(/^@/,""):v.replace(/^@/,"");if(!v.trim()){hideSug($("memsug"));return}
  sugs($("memsug"),q,memEdit,id=>{memEdit=[...new Set([...memEdit,id])];$("memq").value="";hideSug($("memsug"));renderMem();$("memq").focus()})});
$("memq").addEventListener("keydown",e=>{const b=$("memsug");if(e.key=="Enter"){e.preventDefault();if(!b.hidden&&b._pick&&b._first)b._pick(b._first)}else if(e.key=="Escape"&&!b.hidden){e.preventDefault();e.stopPropagation();hideSug(b)}});
$("cmt").addEventListener("input",()=>{const ta=$("cmt"),pre=ta.value.slice(0,ta.selectionStart),m=pre.match(/(^|\s)@([^\s@]{0,30})$/);if(!m||!(user&&user.directory)){hideSug($("cmsug"));return}
  sugs($("cmsug"),m[2],[],id=>{const a=ta.selectionStart,ini=a-m[2].length-1,ins="@"+nomeU(id)+" ";ta.value=ta.value.slice(0,ini)+ins+ta.value.slice(a);ta.selectionStart=ta.selectionEnd=ini+ins.length;cmMen.add(id);hideSug($("cmsug"));ta.focus()})});
$("cmt").addEventListener("keydown",e=>{const b=$("cmsug");if(b.hidden)return;if(e.key=="Enter"&&b._pick&&b._first){e.preventDefault();b._pick(b._first)}else if(e.key=="Escape"){e.preventDefault();e.stopPropagation();hideSug(b)}});
$("dlg").addEventListener("click",e=>{const o=e.target.closest(".tk-sug [data-uid]");if(o){const box=o.closest(".tk-sug");if(box._pick)box._pick(o.dataset.uid);return}
  const r=e.target.closest("[data-mrm]");if(r){memEdit=memEdit.filter(x=>x!==r.dataset.mrm);renderMem();return}
  if(!e.target.closest(".tk-sug,#tk-memq,#tk-cmt")){hideSug($("memsug"));hideSug($("cmsug"))}});
function renderBell(){const n=nts.filter(x=>!x.lida).length,b=$("belln");b.hidden=!n;b.textContent=n>99?"99+":String(n);$("bell").setAttribute("aria-label",n?`Notificações: ${n} não lida${n==1?"":"s"}`:"Notificações");
  if($("ndlg").open)renderNts();try{if(window.LN_ST)LN_ST()}catch(e){}}
function renderNts(){$("nall").disabled=!nts.some(x=>!x.lida);
  $("nlist").innerHTML=nts.length?nts.slice(0,100).map(x=>`<li><button type="button" class="tk-nt${x.lida?"":" novo"}" data-nt="${esc(x.id)}"><span class="tk-ntt">${esc(x.tt||"Tarefa")}</span><span>${esc(x.txt)}</span><small>${dh(x.at)}</small></button></li>`).join(""):`<li class="tk-hint" style="padding:12px 4px">Nenhuma notificação.</li>`}
$("bell").onclick=()=>{renderNts();$("ndlg").showModal()};
$("nclose").onclick=()=>$("ndlg").close();
$("nall").onclick=async()=>{const L=nts.filter(x=>!x.lida);$("nall").disabled=true;for(const x of L){x.lida=true;try{await db.doc("notif/"+me+"/itens/"+x.id).update({lida:1})}catch(e){}}renderBell();renderNts()};
$("nlist").addEventListener("click",async e=>{const b=e.target.closest("[data-nt]");if(!b)return;const x=nts.find(n=>n.id===b.dataset.nt);if(!x)return;
  if(!x.lida){x.lida=true;renderBell();db.doc("notif/"+me+"/itens/"+x.id).update({lida:1}).catch(()=>{})}
  let t=tasks.find(k=>k.id===x.tid);$("ndlg").close();if(!t&&db.collection("tarefas").where){await loadArq();t=tasks.find(k=>k.id===x.tid)}if(!t){msg("Esta tarefa não existe mais.");return}tab=t.s;render();abrir(t.id)});
/* aviso de tarefas atrasadas por e-mail */
let atrArm=0;
const atrPlano=()=>{const P={};tasks.filter(late).forEach(t=>membersOf(t).forEach(u=>{if(emailU(u))(P[u]=P[u]||[]).push(t)}));return P};
$("atr").onclick=async()=>{if(!mail||!canW||!adm)return;await loadDir();const P=atrPlano(),us=Object.keys(P),nt=new Set(us.flatMap(u=>P[u].map(t=>t.id))).size;
  if(!us.length){msg("Nenhuma tarefa atrasada com integrantes para avisar.");return}
  if(!atrArm){atrArm=1;$("atr").textContent=`Enviar para ${us.length} pessoa${us.length==1?"":"s"} (${nt} tarefa${nt==1?"":"s"})?`;setTimeout(()=>{atrArm=0;$("atr").textContent="Avisar atrasadas"},6000);return}
  atrArm=0;$("atr").textContent="Avisar atrasadas";$("atr").disabled=true;let ok=0;const lk=linkApp(),hj=hoje();
  for(const u of us){const L=P[u].sort((a,b)=>String(a.d).localeCompare(String(b.d))),dias=t=>Math.round((new Date(hj)-new Date(t.d))/864e5);
    const linhas=L.map(t=>`${titT(t)} · prazo ${fmtFull(t.d)} (${dias(t)} dia${dias(t)==1?"":"s"} de atraso) · ${NOME[t.s]}`);
    const text=`Olá, ${nomeU(u)}.\n\nVocê está em ${L.length} tarefa${L.length==1?"":"s"} com prazo vencido:\n\n${linhas.map(l=>"- "+l).join("\n")}${lk?"\n\nAbrir: "+lk:""}\n\nAviso enviado por ${nomeU(me)}.`;
    const html=`<div style="font-family:Arial,sans-serif;font-size:14px;color:#2b2e3b"><p>Olá, ${esc(nomeU(u))}.</p><p>Você está em <b>${L.length} tarefa${L.length==1?"":"s"} com prazo vencido</b>:</p><ul style="padding-left:18px">${L.map(t=>`<li style="margin-bottom:6px"><b>${esc(titT(t))}</b><br>Prazo ${esc(fmtFull(t.d))} · <span style="color:#c2410c">${dias(t)} dia${dias(t)==1?"":"s"} de atraso</span> · ${esc(NOME[t.s])}</li>`).join("")}</ul>${lk?`<p><a href="${esc(lk)}" style="color:#e07a2e">Abrir Minhas tarefas</a></p>`:""}<p style="color:#888;font-size:12px">Aviso enviado por ${esc(nomeU(me))}.</p></div>`;
    try{await mail.send({to:[emailU(u)],subject:`[Tarefas] ${L.length} tarefa${L.length==1?"":"s"} atrasada${L.length==1?"":"s"}`,text,html});ok++}catch(e){}}
  $("atr").disabled=false;msg(ok==us.length?`Aviso de atraso enviado para ${ok} pessoa${ok==1?"":"s"}.`:`Aviso enviado para ${ok} de ${us.length} pessoas. Verifique a conexão.`)};
/* ---------- filtro de atrasadas ---------- */
$("fatr").onclick=()=>{fAtr=!fAtr;if(fAtr){const c=COLS.find(c=>tasks.some(t=>t.s===c.id&&late(t)));if(c&&!tasks.some(t=>t.s===tab&&late(t)))tab=c.id}render()};
/* ---------- Admin (mesmos usuários da área Admin de Projetos) ---------- */
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function hashPw(pw,salt){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits"]);return b64(await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:120000,hash:"SHA-256"},k,256))}
async function admUsers(){const d=await db.doc("cfg/users").get();const x=d&&d.exists?d.data()||{}:{};return Array.isArray(x.list)?x.list:[]}
async function chkAdm(){let u=null;try{u=sessionStorage.getItem("cadpostes_adm")}catch(e){}adm=null;if(u&&db){try{if((await admUsers()).some(x=>x.u===u))adm=u}catch(e){}}applyAdm()}
function applyAdm(){$("admb").textContent=adm?"Admin ✓":"Admin";$("admb").setAttribute("aria-label",adm?"Ferramentas de administrador ("+adm+")":"Entrar como administrador");
  $("imp").hidden=!(adm&&canW);$("atr").hidden=!(adm&&mail&&ntOn);$("stcfg").hidden=!(adm&&canW);
  $("adin").hidden=!!adm;$("adok").hidden=!adm;$("adquem").textContent=adm||""}
$("admb").onclick=()=>{$("adm").textContent="";$("adu").value="";$("adp").value="";applyAdm();$("adlg").showModal();if(!adm)setTimeout(()=>$("adu").focus(),50)};
$("adclose").onclick=()=>$("adlg").close();
$("adgo").onclick=async()=>{const u=$("adu").value.trim().toLowerCase(),p=$("adp").value;if(!u||!p){$("adm").textContent="Informe usuário e senha.";return}
  $("adgo").disabled=true;$("adm").textContent="Verificando…";
  try{const x=(await admUsers()).find(z=>z.u===u);if(x&&await hashPw(p,unb(x.s))===x.h){adm=u;try{sessionStorage.setItem("cadpostes_adm",u)}catch(e){}$("adp").value="";$("adm").textContent="";applyAdm()}else $("adm").textContent="Usuário ou senha incorretos."}
  catch(e){$("adm").textContent="Não foi possível verificar agora. Confira a conexão."}$("adgo").disabled=false};
$("adp").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("adgo").click()}});
$("adout").onclick=()=>{adm=null;try{sessionStorage.removeItem("cadpostes_adm")}catch(e){}applyAdm();$("adlg").close();msg("Você saiu do modo administrador.")};
$("imp").addEventListener("click",()=>$("adlg").close(),true);$("stcfg").addEventListener("click",()=>$("adlg").close(),true);
/* ---------- status (somente admin) ---------- */
let stEd=[];
const nTasks=id=>tasks.filter(t=>t.s===id).length;
function stAbrir(){stEd=COLS.map(c=>({...c,orig:true,del:false,dest:""}));stSuja=false;$("stnovo").value="";$("stm").textContent="";stRender();if(!$("sdlg").open)$("sdlg").showModal()}
function stRender(){const vivos=stEd.filter(c=>!c.del);
  $("stlist").innerHTML=stEd.map((c,i)=>{const arq=c.id==="arquivo",n=c.orig?nTasks(c.id):0,iv=vivos.filter(x=>x.id!=="arquivo").indexOf(c);
    if(c.del)return `<li class="tk-st del"><span><s>${esc(c.nome)}</s>${n?` <label>Mover ${n} tarefa${n==1?"":"s"} para <select data-stdest="${i}">${vivos.map(v=>`<option value="${esc(v.id)}"${c.dest===v.id?" selected":""}>${esc(v.nome)}</option>`).join("")}</select></label>`:""}</span><button type="button" class="tk-btn tk-ghost" data-stun="${i}">Desfazer</button></li>`;
    return `<li class="tk-st"><i class="tk-dot" style="background:${c.cor}"></i><input data-stn="${i}" value="${esc(c.nome)}" maxlength="40" aria-label="Nome do status ${esc(c.nome)}">
      ${arq?`<small>Status final</small>`:`<button type="button" data-stup="${i}" aria-label="Subir ${esc(c.nome)}"${iv<=0?" disabled":""}>↑</button><button type="button" data-stdn="${i}" aria-label="Descer ${esc(c.nome)}"${iv>=vivos.length-2?" disabled":""}>↓</button><button type="button" data-stx="${i}" aria-label="Excluir ${esc(c.nome)}"${vivos.length<=2?" disabled":""}>Excluir</button>`}</li>`}).join("")}
$("stcfg").onclick=()=>stAbrir();
$("sclose").onclick=$("scancel").onclick=()=>$("sdlg").close();
$("stlist").addEventListener("input",e=>{const i=e.target.dataset.stn;if(i!=null){stEd[+i].nome=e.target.value;stSuja=true}});
$("stlist").addEventListener("change",e=>{const i=e.target.dataset.stdest;if(i!=null){stEd[+i].dest=e.target.value;stSuja=true}});
$("stlist").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;stSuja=true;
  const mv=(i,dir)=>{const ids=stEd.map((c,k)=>k).filter(k=>!stEd[k].del&&stEd[k].id!=="arquivo"),p=ids.indexOf(i),q=ids[p+dir];if(q==null)return;const t=stEd[i];stEd[i]=stEd[q];stEd[q]=t};
  if(d.stup!=null)mv(+d.stup,-1);else if(d.stdn!=null)mv(+d.stdn,1);
  else if(d.stx!=null){const c=stEd[+d.stx];if(c.orig){c.del=true;const v=stEd.find(x=>!x.del&&x!==c);c.dest=v?v.id:""}else stEd.splice(+d.stx,1)}
  else if(d.stun!=null)stEd[+d.stun].del=false;
  stRender()});
$("stadd").onclick=()=>{const n=$("stnovo").value.trim();if(!n){$("stm").textContent="Digite o nome do novo status.";return}
  const usadas=new Set(stEd.map(c=>c.cor)),cor=PAL.find(c=>!usadas.has(c))||PAL[stEd.length%PAL.length];
  stEd.splice(stEd.findIndex(c=>c.id==="arquivo"),0,{id:"st_"+Date.now().toString(36),nome:n.slice(0,40),cor,orig:false,del:false,dest:""});$("stnovo").value="";$("stm").textContent="";stSuja=true;stRender()};
$("stnovo").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("stadd").click()}});
$("ssave").onclick=async()=>{if(!adm||!canW)return;const vivos=stEd.filter(c=>!c.del),nomes=vivos.map(c=>c.nome.trim());
  if(nomes.some(n=>!n)){$("stm").textContent="Nenhum status pode ficar sem nome.";return}
  if(new Set(nomes.map(n=>nzs(n))).size<nomes.length){$("stm").textContent="Há dois status com o mesmo nome.";return}
  const mov=stEd.filter(c=>c.del&&c.orig&&nTasks(c.id));if(mov.some(c=>!vivos.some(v=>v.id===c.dest))){$("stm").textContent="Escolha para onde vão as tarefas dos status excluídos.";return}
  const lista=vivos.map(c=>({id:c.id,nome:c.nome.trim(),cor:c.cor}));$("ssave").disabled=true;$("stm").textContent="Salvando…";
  try{for(const c of mov){const L=tasks.filter(t=>t.s===c.id);let k=0;for(const t of L){await db.doc("tarefas/"+t.id).update({s:c.dest});if(++k%20==0)$("stm").textContent=`Movendo tarefas de ${c.nome}… ${k} de ${L.length}`}}
    await db.doc("config/tarefas_status").set({lista,by:adm,at:Date.now()});setCols(lista);stSuja=false;$("sdlg").close();render();
    msg("Status atualizados."+(mov.length?" Tarefas dos status excluídos foram movidas.":""))}
  catch(e){$("stm").textContent="Não foi possível salvar. Verifique a conexão e tente de novo."}$("ssave").disabled=false};
/* ---------- importação do Microsoft Planner ---------- */
let XP=null,impL=null;
const loadXLSX=()=>XP||(XP=new Promise((ok,no)=>{if(window.XLSX)return ok(window.XLSX);const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";sc.onload=()=>window.XLSX?ok(window.XLSX):no();sc.onerror=()=>{XP=null;no()};document.head.appendChild(sc)}));
const nzk=v=>String(v||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/\s+/g," ").trim();
const dIso=v=>{if(v==null||v==="")return"";if(v instanceof Date&&!isNaN(v))return v.getFullYear()+"-"+String(v.getMonth()+1).padStart(2,"0")+"-"+String(v.getDate()).padStart(2,"0");
  if(typeof v==="number"){const d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10)}
  const s=String(v).trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+"-"+m[2]+"-"+m[3];m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0"):""};
const BKT={"AS BUILT":"asbuilt","ANALISE FISCAL":"analise","DEVOLVIDO PARA FISCAL":"devolvido","DEVOLVIDO FISCAL":"devolvido","PARCIAL/ENERGIZACAO":"parcial","ARQUIVO":"arquivo"};
const ENDR=/^(RUA|R\.|AV\b|AV\.|AVENIDA|ESTRADA|EST\.|RAMAL|TRAVESSA|TV\b|TV\.|BECO|ALAMEDA|RODOVIA|BR-|AM-|COMUNIDADE|CONJUNTO|CONJ\b|CONJ\.|VILA|QUADRA|LOTEAMENTO|PRAÇA|PRACA)/i;
function plTask(r,umap){
  const g=k=>r[k]==null?"":String(r[k]),nome=g("Nome da tarefa").trim(),notas=g("Notas").replace(/\r/g,"").trim(),itens=g("Itens da lista de verificação").split(";").map(x=>x.trim()).filter(Boolean);
  const tudo=nome+"\n"+notas+"\n"+itens.join("\n");
  let c="",m=nome.match(/\bRD([UR])[-\s]?(\d{2})[-\s]?(\d{3,5})\b/i)||tudo.match(/\bRD([UR])[-\s]?(\d{2})[-\s]?(\d{3,5})\b/i);if(m)c=`RD${m[1].toUpperCase()}-${m[2]}-${m[3]}`;
  let os="";m=tudo.match(/\bO\.?\s?S\.?\s*(?:N[º°O.]*)?\s*[:\-]?\s*(\d[\d.]{5,}\d)/i);if(m)os=m[1];else{m=tudo.match(/\b416\s*-\s*(\d{6,})/);if(m)os="416-"+m[1]}
  let end="",bai="";const ln=notas.split("\n").map(x=>x.trim()).find(x=>ENDR.test(x));if(ln){const i=ln.lastIndexOf(" - ");if(i>0){end=ln.slice(0,i).trim();bai=ln.slice(i+3).trim()}else end=ln}
  let f="";for(const x of itens.concat(notas.split("\n"))){const q=x.trim().match(/^FISCAL\s*[:\-]?\s+(.{2,60})$/i);if(q){f=q[1].trim();break}}
  const atrib=g("Atribuído a").split(";").map(x=>x.trim()).filter(Boolean),criador=g("Criado por").trim();
  const uid=n=>umap(n);const mem=[...new Set(atrib.map(uid).filter(Boolean))],own=uid(criador)||"";
  const pr=nzk(g("Prioridade")),p=/URGENTE|ALTA|IMPORTANTE/.test(pr)?"alta":/BAIXA/.test(pr)?"baixa":"media";
  let s=BKT[nzk(g("Categoria"))]||(nzk(g("Status"))==="CONCLUIDA"?"arquivo":COLS[0].id);if(!NOME[s]){const nb=COLS.find(c=>nzk(c.nome)===nzk(g("Categoria")));s=nb?nb.id:COLS[0].id}
  const fd=v=>v?fmtFull(v):"",cria=dIso(r["Criado em"]),ini=dIso(r["Data de início"]),conc=dIso(r["Data de Conclusão"]),prazo=dIso(r["Data de conclusão"]);
  const nn=nzk(notas),extra=itens.filter(x=>!nn.includes(nzk(x)));
  const pl=[cria?"criada em "+fd(cria)+(criador?" por "+criador:""):"",ini?"início "+fd(ini):"",conc?"concluída em "+fd(conc)+(g("Concluída por")?" por "+g("Concluída por"):""):"",atrib.length?"atribuída a "+atrib.join(", "):""].filter(Boolean);
  const o=[notas,extra.length?`Lista de verificação (${g("Itens concluídos da lista de verificação")||"0/"+itens.length}): `+extra.join("; "):"",g("Rótulos")?"Rótulos no Planner: "+g("Rótulos").split(";").join(", "):"",pl.length?"Planner: "+pl.join(" · "):""].filter(Boolean).join("\n\n").slice(0,2000);
  const id="pl_"+g("Identificação da tarefa").replace(/[^\w-]/g,"_").slice(0,60);
  return{id,t:{c,t:nome.slice(0,300),os,end:end.slice(0,200),bai:bai.slice(0,80),loc:"",r:atrib.reduce((a,n)=>{const x=a?a+", "+n:n;return x.length<=60?x:a},""),f:f.slice(0,60),v:"",o,d:prazo,p,s,at:cria?Date.parse(cria+"T12:00:00"):Date.now(),own:own||me||"",mem:mem.length?mem:[own||me].filter(Boolean)}}
}
const isum=h=>{$("isum").innerHTML=h};
$("imp").onclick=async()=>{if(!adm)return;impL=null;$("ifile").value="";isum("");$("igo").disabled=true;$("idelw").hidden=true;$("idlg").showModal()};
$("iclose").onclick=$("icancel").onclick=()=>$("idlg").close();
$("ifile").onchange=async e=>{const fl=e.target.files[0];if(!fl)return;$("igo").disabled=true;isum("Lendo a planilha…");
  try{const X=await loadXLSX(),wb=X.read(new Uint8Array(await fl.arrayBuffer()),{type:"array",cellDates:true});
    const sn=wb.SheetNames.find(n=>nzk(n)==="DADOS CONSOLIDADOS")||wb.SheetNames.find(n=>{const r=X.utils.sheet_to_json(wb.Sheets[n],{header:1})[0]||[];return r.includes("Nome da tarefa")});
    if(!sn){isum("Não encontrei a aba com as tarefas (coluna “Nome da tarefa”). Confira se é a exportação do Planner.");return}
    const rows=X.utils.sheet_to_json(wb.Sheets[sn],{defval:null,raw:true}).filter(r=>r["Nome da tarefa"]);
    const usr=wb.SheetNames.find(n=>nzk(n)==="USUARIOS"),em={};if(usr)X.utils.sheet_to_json(wb.Sheets[usr],{defval:""}).forEach(u=>{const n=u["Nome do usuário"],m=u["Email"];if(n&&m)em[nzk(n)]=String(m).toLowerCase()});
    await loadDir();const byE={},byN={};dir.forEach(u=>{if(u.email)byE[u.email.toLowerCase()]=u.id;byN[nzk(u.name)]=u.id});
    const achados=new Set(),faltam=new Set();
    const umap=n=>{const k=nzk(n);if(!k)return"";const e=em[k],id=(e&&byE[e])||byN[k]||(e&&byE[e.split("@")[0]+"@"]);if(id)achados.add(n);else faltam.add(n+(e?"":" (sem e-mail)"));return id||(e&&isEm(e)?e:"")};
    const L=rows.map(r=>plTask(r,umap));
    if(db.collection("tarefas").where)await loadArq();
    const ja=new Set(tasks.map(t=>t.id)),rep=L.filter(x=>ja.has(x.id)).length,atuais=tasks.filter(t=>!/^pl_/.test(t.id));
    const cnt={};L.forEach(x=>cnt[x.t.s]=(cnt[x.t.s]||0)+1);
    impL={L,atuais};
    isum(`<p><b>${L.length} tarefa${L.length==1?"":"s"}</b> encontradas na aba “${esc(sn)}”:</p><ul>${COLS.map(c=>cnt[c.id]?`<li>${c.nome}: ${cnt[c.id]}</li>`:"").join("")}</ul>
      <p class="tk-hint">Preenchidos quando a planilha traz o dado: código RDU (${L.filter(x=>x.t.c).length}), OS (${L.filter(x=>x.t.os).length}), endereço (${L.filter(x=>x.t.end).length}), fiscal (${L.filter(x=>x.t.f).length}), prazo (${L.filter(x=>x.t.d).length}). Notas, lista de verificação e datas do Planner vão para Observações.</p>
      <p class="tk-hint">Pessoas do Planner que já usam o app viram integrantes: ${achados.size?esc([...achados].join(", ")):"nenhuma"}.${faltam.size?` Ainda não entraram no app (${faltam.size}): ${esc([...faltam].slice(0,12).join(", "))}${faltam.size>12?"…":""}. Entram como integrantes pelo e-mail do Planner e passam a ver as tarefas quando entrarem no app com esse mesmo e-mail.`:""}</p>
      ${rep?`<p class="tk-hint"><b>${rep}</b> já tinham sido importadas antes e serão substituídas pelos dados da planilha.</p>`:""}`);
    $("idelw").hidden=!atuais.length;$("idelt").textContent=`Apagar as ${atuais.length} tarefa${atuais.length==1?"":"s"} que existem hoje no app (e os comentários delas) antes de importar`;
    $("igo").disabled=false;$("igo").textContent=`Importar ${L.length} tarefa${L.length==1?"":"s"}`;
  }catch(er){console.error(er);isum("Não consegui ler a planilha. Confira se é um arquivo .xlsx exportado do Planner.")}};
$("igo").onclick=async()=>{if(!impL||!canW||!adm)return;const{L,atuais}=impL,del=!$("idelw").hidden&&$("idel").checked;$("igo").disabled=true;$("icancel").disabled=true;
  const prog=t=>isum(`<p>${t}</p>`);let feitos=0;
  try{
    if(del){prog("Apagando as tarefas atuais…");for(const t of atuais){await db.doc("tarefas/"+t.id).delete();for(const c of cmOf(t.id))await db.doc("comentarios/"+c.id).delete()}}
    if(db.batch){for(let i=0;i<L.length;i+=400){const b=db.batch();L.slice(i,i+400).forEach(x=>b.set("tarefas/"+x.id,x.t));await b.commit();feitos=Math.min(L.length,i+400);prog(`Gravando… ${feitos} de ${L.length}`)}}
    else{for(const x of L){await db.doc("tarefas/"+x.id).set(x.t);if(++feitos%50==0)prog(`Gravando… ${feitos} de ${L.length}`)}}
    impL=null;$("idlg").close();msg(`${L.length} tarefas importadas do Planner.`+(del?` ${atuais.length} tarefa${atuais.length==1?"":"s"} antiga${atuais.length==1?"":"s"} apagada${atuais.length==1?"":"s"}.`:""));
  }catch(er){console.error(er);prog(`A importação parou depois de ${feitos} tarefa${feitos==1?"":"s"}: ${esc(er&&er.message||"erro de conexão")}. Pode escolher a planilha de novo e importar outra vez: as já gravadas são substituídas, não duplicam.`)}
  $("igo").disabled=false;$("icancel").disabled=false};
const mst=t=>{$("mst").textContent=t};
$("mailcfg").onclick=async()=>{mst("");const c=(mail&&await mail.config().catch(()=>null))||{};$("ms").value=c.service||"";$("mt").value=c.template||"";$("mk").value=c.key||"";$("mf").value=c.from||"";
  mst(c.service?"Configurado. Os avisos estão sendo enviados.":"Ainda não configurado: os avisos não são enviados.");$("mdlg").showModal()};
$("mclose").onclick=()=>$("mdlg").close();
const mSave=async()=>{const c={service:$("ms").value,template:$("mt").value,key:$("mk").value,from:$("mf").value};
  if(!c.service.trim()||!c.template.trim()||!c.key.trim()){mst("Preencha Service ID, Template ID e Public Key.");return null}
  try{return await mail.setConfig(c)}catch(e){mst("Não foi possível salvar. Verifique a conexão.");return null}};
$("mfrm").onsubmit=async e=>{e.preventDefault();if(await mSave()){$("mdlg").close();msg("Aviso por e-mail configurado.")}};
$("mtest").onclick=async()=>{const b=$("mtest");b.disabled=true;mst("Salvando…");
  if(await mSave()){await loadDir();const eu=(dirBy(me)||{}).email;if(!eu){mst("Salvo, mas não encontrei seu e-mail para o teste.");b.disabled=false;return}
    mst("Enviando teste para "+eu+"…");try{await mail.send({to:[eu],subject:"[Tarefa] Teste do aviso por e-mail",text:"Se você recebeu esta mensagem, os avisos das tarefas estão funcionando.",html:"<p>Se você recebeu esta mensagem, os avisos das tarefas estão funcionando.</p>"});mst("Teste enviado para "+eu+". Confira a caixa de entrada (e o spam).")}
    catch(e){mst("O EmailJS recusou o envio: "+(e&&e.message||"erro desconhecido")+". Confira os códigos e o modelo (template).")}}
  b.disabled=false};
$("busca").addEventListener("input",e=>{busca=e.target.value.trim();if(busca)loadArq();render()});
root.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.mais){arqMax+=100;render();return}
  if(b.dataset.tab){tab=b.dataset.tab;if(tab==="arquivo")loadArq();render()}
  else if(b.dataset.mv){const t=tasks.find(x=>x.id===b.dataset.mv);if(!t||!canW)return;const de=t.s,para=b.dataset.to;b.disabled=true;
    write(()=>db.doc("tarefas/"+t.id).update({s:para})).then(ok=>{if(ok){arqLocal({...t,s:para});write(()=>addSys(t.id,`Status alterado: ${NOME[de]} → ${NOME[para]}`));bell(membersOf(t),{...t,s:para},`${nomeU(me)} mudou o status: ${NOME[de]} → ${NOME[para]}`);if(para==="arquivo")notify({...t,s:para},membersOf(t),"mandou a tarefa para Arquivo.",[`Status: ${NOME[de]} → ${NOME[para]}`])}})}
  else if(b.dataset.ed)abrir(b.dataset.ed);
});

/* ---------- exportação Excel ---------- */
const xx=s=>String(s==null?"":s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const colL=n=>{let s="";n++;while(n){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
const num=v=>{const s=String(v||"").replace(/[^\d,.-]/g,"");if(!s)return null;const n=parseFloat(s.includes(",")?s.replace(/\./g,"").replace(",","."):s);return isFinite(n)?n:null};
function sheet(rows,widths){
  const cell=(v,r,c)=>{const ref=colL(c)+(r+1),stl=r===0?' s="1"':(typeof v==="number"?' s="3"':' s="2"');
    if(typeof v==="number")return `<c r="${ref}"${stl}><v>${v}</v></c>`;
    if(v==null||v==="")return r===0?`<c r="${ref}"${stl}/>`:"";
    return `<c r="${ref}"${stl} t="inlineStr"><is><t xml:space="preserve">${xx(v)}</t></is></c>`};
  const last=colL(rows[0].length-1)+rows.length;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.map((r,i)=>`<row r="${i+1}">${r.map((v,c)=>cell(v,i,c)).join("")}</row>`).join("")}</sheetData><autoFilter ref="A1:${last}"/></worksheet>`;
}
function buildXlsx(){
  const ord=[...tasks].sort((a,b)=>COLS.findIndex(c=>c.id===a.s)-COLS.findIndex(c=>c.id===b.s)||String(a.c||"").localeCompare(String(b.c||"")));
  const R1=[["Código","Título","OS","Endereço","Bairro","Localização","Status","Responsável","Fiscal","Prazo","Prioridade","Valor (R$)","Observações","Nº de comentários","Último comentário","Histórico de comentários"]];
  ord.forEach(t=>{const all=cmOf(t.id),cs=all.filter(x=>!x.sys),u=cs[cs.length-1];
    R1.push([t.c||"",t.t||"",t.os||"",t.end||"",t.bai||"",mapUrl(t.loc)||t.loc||"",NOME[t.s],t.r||"",t.f||"",fmtFull(t.d),PRI[t.p]||"",num(t.v)??(t.v||""),t.o||"",cs.length,u?`${dhx(u.at)} - ${quem(u)}: ${u.txt}`:"",all.map(c=>`[${dhx(c.at)}] ${quem(c)}: ${c.txt}`).join("\n")])});
  const R2=[["Código","Título","Status atual","Data/hora","Autor","Tipo","Comentário"]];
  ord.forEach(t=>cmOf(t.id).forEach(c=>R2.push([t.c||"",t.t||"",NOME[t.s],dhx(c.at),quem(c),c.sys?"Sistema":"Comentário",c.txt])));
  const SH=[["Tarefas",sheet(R1,[16,60,16,36,18,34,20,20,20,12,11,14,40,12,48,70])],["Comentários",sheet(R2,[16,48,20,18,20,12,70])]];
  const XH='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',M="application/vnd.openxmlformats-officedocument.spreadsheetml",R="http://schemas.openxmlformats.org/officeDocument/2006/relationships",NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  const files=[["[Content_Types].xml",XH+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}.styles+xml"/>${SH.map((_,k)=>`<Override PartName="/xl/worksheets/sheet${k+1}.xml" ContentType="${M}.worksheet+xml"/>`).join("")}</Types>`],
  ["_rels/.rels",XH+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ["xl/workbook.xml",XH+`<workbook ${NS} xmlns:r="${R}"><sheets>${SH.map(([n],k)=>`<sheet name="${n}" sheetId="${k+1}" r:id="rId${k+1}"/>`).join("")}</sheets><definedNames>${SH.map(([n,x],k)=>`<definedName name="_xlnm._FilterDatabase" localSheetId="${k}" hidden="1">'${n}'!$A$1:$${x.match(/autoFilter ref="A1:([A-Z]+)(\d+)"/).slice(1).join("$")}</definedName>`).join("")}</definedNames></workbook>`],
  ["xl/_rels/workbook.xml.rels",XH+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${SH.map((_,k)=>`<Relationship Id="rId${k+1}" Type="${R}/worksheet" Target="worksheets/sheet${k+1}.xml"/>`).join("")}<Relationship Id="rId${SH.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
  ["xl/styles.xml",XH+`<styleSheet ${NS}><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2B2E3B"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
  ...SH.map(([,x],k)=>["xl/worksheets/sheet"+(k+1)+".xml",x])];
  return zipFiles(files);
}
$("xls").onclick=async()=>{
  if(db&&db.collection("tarefas").where){msg("Carregando o arquivo…");await loadArq()}
  if(!tasks.length){msg("Não há tarefas para exportar.");return}
  msg("Gerando planilha…");await resolveNames();
  try{
    const data=buildXlsx(),name="Tarefas "+hoje().split("-").reverse().join("-")+".xlsx";
    let dl=null;try{if(typeof claude!=="undefined")dl=await claude.use("downloads");}catch(e){}
    await sendFile(dl,name,data,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    msg("Planilha salva: "+name+" ("+tasks.length+" tarefa"+(tasks.length==1?"":"s")+").");
  }catch(e){msg(e&&e.code==="not_granted"?"Download não autorizado.":"Não foi possível gerar a planilha.")}
};

/* ---------- leitura do carimbo por foto ---------- */
const PROMPT=`A imagem mostra o carimbo (legenda) de um projeto de engenharia elétrica. Extraia os dados e responda SOMENTE com um objeto JSON, sem texto extra e sem crases, com estas chaves (string vazia se o dado não aparecer):
codigo: número do projeto/RDU exatamente como escrito (ex.: RDU-26-1745);
os: número da ordem de serviço só com dígitos e pontos, sem o prefixo "O.S." (ex.: de "O.S.068.811.182" responda "068.811.182");
descricao: a primeira linha da descrição da obra, exatamente como escrita, em maiúsculas (ex.: INTERLIGAÇÃO SE DE 112,5kVA - REAL PROTEINA COMERCIO DE CARNES LTDA), corrigindo só acentos óbvios;
endereco: logradouro, número e complemento, sem bairro e sem cidade (ex.: AV. RAUL AMORIM ANTONY, Nº 17 QD C1);
bairro: só o nome do bairro (ex.: TARUMÃ);
cidade: cidade-UF (ex.: MANAUS-AM);
blindagem: "sim" se o carimbo indicar que a obra é de BLINDAGEM (ex.: a descrição cita blindagem, rede blindada, caixa de blindagem), senão "não";
uc: número da unidade consumidora; observacao: texto após OBS:;
projeto (nome de quem fez o projeto), revisado (nome em Projeto revisado ou REV.: AS BUILT), fiscal, asbuilt (nome em AS BUILT), valor (valor da obra só com números, ex.: 22.242,41), quantidade (ex.: CDB: 09un), escala;
datas no formato AAAA-MM-DD: data_projeto, data_obra, data_revisao, data_energizacao, data_asbuilt, data_fechamento.
Nomes de pessoas em formato normal (ex.: Péricles Oliveira).`;
const iso=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?s:"";
let jsqrP=null;
const loadJsQR=()=>jsqrP||(jsqrP=new Promise((ok,no)=>{if(window.jsQR)return ok(window.jsQR);const sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js";sc.onload=()=>window.jsQR?ok(window.jsQR):no();sc.onerror=()=>{jsqrP=null;no()};document.head.appendChild(sc)}));
async function lerQR(file){
  const J=await loadJsQR(),b=await createImageBitmap(file),M=Math.max(b.width,b.height);
  const crops=[[0,0,1,1],[0,.35,.6,.65],[0,.5,.5,.5],[.5,.5,.5,.5],[0,0,.5,.5],[.5,0,.5,.5]];
  for(const [cx,cy,cw,ch] of crops)for(const w of [1200,900,1600,700,M]){
    const sw=b.width*cw,sh=b.height*ch,k=Math.min(1,w/Math.max(sw,sh)),c=document.createElement("canvas");
    c.width=Math.round(sw*k);c.height=Math.round(sh*k);const g=c.getContext("2d",{willReadFrequently:true});
    g.drawImage(b,b.width*cx,b.height*cy,sw,sh,0,0,c.width,c.height);
    const r=J(g.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:"attemptBoth"});
    if(r&&r.data){const t=r.data.trim();if(/^https?:\/\//i.test(t))return t.replace(/^http:/i,"https:");if(mapUrl(t))return t}
  }
  return "";
}
async function reduzir(file){
  const b=await createImageBitmap(file);
  const k=Math.min(1,1600/Math.max(b.width,b.height));
  const c=document.createElement("canvas");c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
  c.getContext("2d").drawImage(b,0,0,c.width,c.height);
  return new Promise(r=>c.toBlob(r,"image/jpeg",0.85));
}
$("arq-cam").onchange=$("arq").onchange=async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  st("Lendo a foto…");
  try{
    const sample=window.claude?await window.claude.use("sample"):null;
    if(!sample||!(await sample.limits()).images){const l=await lerQR(f).catch(()=>"");if(l){$("loc").value=l;updLoc();st("Localização preenchida pelo QR code. A leitura automática dos outros dados não está disponível aqui: preencha à mão.")}else st("A leitura automática não está disponível aqui e não encontrei QR code na foto.");return}
    const qr=lerQR(f).catch(()=>"");
    const img=await reduzir(f);
    const d=await sample.json(PROMPT,{images:[img],cache:false});
    const L=[];
    if(String(d.descricao||"").trim())L.push("Descrição: "+String(d.descricao).trim());
    if(d.cidade)L.push("Cidade: "+d.cidade);
    const par=(n,dt)=>[n,dt&&iso(dt)?fmt(iso(dt))+"/"+iso(dt).slice(0,4):""].filter(Boolean).join(" - ");
    if(d.uc)L.push("UC: "+d.uc);
    if(d.observacao)L.push("Obs.: "+d.observacao);
    if(d.projeto)L.push("Projeto: "+par(d.projeto,d.data_projeto));
    if(iso(d.data_obra))L.push("Data obra: "+fmt(iso(d.data_obra))+"/"+iso(d.data_obra).slice(0,4));
    if(d.revisado)L.push("Revisado: "+par(d.revisado,d.data_revisao));
    if(d.asbuilt)L.push("As built: "+par(d.asbuilt,d.data_asbuilt));
    if(iso(d.data_energizacao))L.push("Energização: "+fmt(iso(d.data_energizacao))+"/"+iso(d.data_energizacao).slice(0,4));
    if(iso(d.data_fechamento))L.push("Fechamento: "+fmt(iso(d.data_fechamento))+"/"+iso(d.data_fechamento).slice(0,4));
    if(d.quantidade)L.push("Quantidade "+d.quantidade);
    if(d.escala)L.push("Escala: "+d.escala);
    const os=String(d.os||"").replace(/^\s*O\.?\s*S\.?\s*/i,"").trim(),desc=String(d.descricao||d.titulo||"").trim();
    const blind=/^s/i.test(String(d.blindagem||"").trim())||/BLINDAG/i.test(desc)||/BLINDAG/i.test(String(d.observacao||""));
    const titulo=[String(d.codigo||"").trim(),os?"OS "+os:"",blind?"BLINDAGEM":"",String(d.bairro||"").trim().toUpperCase()].filter(Boolean).join(" - ");
    const loc=await qr;
    st("Revise os campos e toque em Salvar."+(loc?"":" Não consegui ler o QR code: cole o link do mapa em Localização."));
    const set=(id,v)=>{if(v)$(id).value=v};
    set("c",d.codigo);set("t",titulo);set("os",os);set("end",d.endereco);set("bai",d.bairro);set("loc",loc);updLoc();set("r",d.projeto);set("f",d.fiscal);set("v",d.valor);set("d",iso(d.data_energizacao));set("o",L.join("\n"));
  }catch(err){
    st(err&&err.userMsg?err.userMsg:err&&err.code==="not_granted"?"Permissão negada para ler a foto.":"Não consegui ler a foto. Tente outra imagem ou preencha manualmente.");
  }
};
window.TK={pend:()=>tasks.filter(t=>t.s!=="arquivo").length,late:()=>tasks.filter(late).length,unread:()=>nts.filter(x=>!x.lida).length,render};
boot();
})();

if(window.PROJILISTA)PROJILISTA.registrar("tarefas",{aoAbrir(){if(window.TK)TK.render()},status(){if(!window.TK)return "";const p=TK.pend(),l=TK.late(),u=TK.unread?TK.unread():0;return (p?(p==1?"1 em aberto":p+" em aberto")+(l?" · "+l+(l==1?" atrasada":" atrasadas"):""):"Nenhuma em aberto")+(u?" · 🔔 "+u+(u==1?" notificação":" notificações"):"")}});
