new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
window.initQueda=function(){
if(window.QD)return window.QD;
const ROOT=document.getElementById('mod-queda');
const $=q=>ROOT.querySelector(q);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,d=1)=>Number.isFinite(+v)?Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
const TIPOS={mpx:'Multiplex',cc:'Concêntrico',nu:'Nu',spc:'Space cable',iso:'Isolado'};
const CAB0=[
 ['cc10','cc','Al 10 mm²',10,3.95,0.085],['cc16','cc','Al 16 mm²',16,2.45,0.085],['cc25','cc','Al 25 mm²',25,1.54,0.08],['cc35','cc','Al 35 mm²',35,1.11,0.08],['cc50','cc','Al 50 mm²',50,0.822,0.08],['cc70','cc','Al 70 mm²',70,0.568,0.078],['cc95','cc','Al 95 mm²',95,0.410,0.077],['cc120','cc','Al 120 mm²',120,0.324,0.076],
 ['al16','mpx','Al 16 mm²',16,2.45,0.10],['al35','mpx','Al 35 mm²',35,1.11,0.10],['al50','mpx','Al 50 mm²',50,0.822,0.095],['al70','mpx','Al 70 mm²',70,0.568,0.095],['al95','mpx','Al 95 mm²',95,0.410,0.095],['al120','mpx','Al 120 mm²',120,0.324,0.09],['al185','mpx','Al 185 mm²',185,0.210,0.09],
 ['ca4','nu','CA 4 AWG (21,2 mm²)',21.2,1.65,0.38],['ca2','nu','CA 2 AWG (33,6 mm²)',33.6,1.04,0.37],['ca10','nu','CA 1/0 AWG (53,5 mm²)',53.5,0.654,0.35],['ca20','nu','CA 2/0 AWG (67,4 mm²)',67.4,0.520,0.34],['ca40','nu','CA 4/0 AWG (107 mm²)',107,0.327,0.32],
 ['sp35','spc','Al 35 mm²',35,1.11,0.26],['sp50','spc','Al 50 mm²',50,0.822,0.26],['sp70','spc','Al 70 mm²',70,0.568,0.25],['sp120','spc','Al 120 mm²',120,0.324,0.24],['sp185','spc','Al 185 mm²',185,0.210,0.23],
 ['cu10','iso','Cu 10 mm²',10,2.19,0.11],['cu16','iso','Cu 16 mm²',16,1.38,0.10],['cu25','iso','Cu 25 mm²',25,0.870,0.10],['cu35','iso','Cu 35 mm²',35,0.627,0.10],['cu50','iso','Cu 50 mm²',50,0.463,0.095],['cu70','iso','Cu 70 mm²',70,0.321,0.095],['cu95','iso','Cu 95 mm²',95,0.231,0.09]]
 .map(([id,tipo,nome,sec,r,x])=>({id,tipo,nome,sec,r,x}));
const cl=c=>c?`${TIPOS[c.tipo]||'Cabo'} ${c.nome}`:'?';
function migra(s){if(!Array.isArray(s.cabos))s.cabos=[];
 for(const c of s.cabos)if(!c.tipo){const d=CAB0.find(x=>x.id===c.id);c.tipo=d?d.tipo:'mpx'}
 for(const d of CAB0)if(!s.cabos.some(c=>c.id===d.id))s.cabos.push({...d});
 if(!C0(s,s.lastCabo))s.lastCabo='cc95';return s}
const C0=(s,id)=>s.cabos.find(c=>c.id===id);
const KEY='queda-bt-v1',svg=$('#net');
const HINT={sel:'Arraste postes para reposicionar, arraste o fundo para mover a vista e toque num poste ou vão para editar.',
 add:'Toque no desenho para criar um poste ligado ao poste selecionado. Toque num poste existente para ramificar a partir dele.',
 link:'Toque em dois postes para criar um vão entre eles.',trafo:'Toque em qualquer poste para colocar o transformador nele.'};
function base(){return{meta:{nome:'',inst:'',v:220,sis:'3f',fp:0.92,lim:5},poles:[],spans:[],trafo:null,cabos:CAB0.map(c=>({...c})),seq:1,lastCabo:'cc95'}}
function exemplo(){const s=base();s.meta.nome='Rede exemplo';s.meta.inst='Rua das Acácias, trecho 1';
 const pp=[['P1',0,0,5],['P2',35,0,8],['P3',70,0,6],['P4',105,0,10],['P5',140,0,7],['P6',175,0,5],['P7',70,35,6],['P8',70,70,9],['P9',105,70,4]];
 pp.forEach(([n,x,y,k])=>s.poles.push({id:'p'+s.seq++,nome:n,x,y,kva:k}));
 const id=n=>s.poles.find(p=>p.nome===n).id;
 [['P1','P2','cc95'],['P2','P3','cc95'],['P3','P4','cc95'],['P4','P5','al35'],['P5','P6','al35'],['P3','P7','al35'],['P7','P8','al35'],['P8','P9','al16']]
  .forEach(([a,b,c])=>s.spans.push({id:'s'+s.seq++,a:id(a),b:id(b),len:35,cabo:c}));
 s.trafo=id('P1');return s}
let S=null,hist=[],mode='sel',sel=null,linkFrom=null,view={x:0,y:0,s:3},R={pole:{},span:{},order:[]};
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.poles))S=base();migra(S);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const snap=()=>{hist.push(JSON.stringify(S));if(hist.length>80)hist.shift()};
const P=id=>S.poles.find(p=>p.id===id),C=id=>S.cabos.find(c=>c.id===id);
const msg=t=>{$('#hint').textContent=t||HINT[mode]};
const lim=()=>+S.meta.lim>0?+S.meta.lim:5;
const st=d=>d==null?'off':d>lim()?'bad':d>0.8*lim()?'warn':'ok';
const STX={ok:'Dentro do limite',warn:'Próximo do limite',bad:'Acima do limite',off:'Sem alimentação'};

function calc(tr){
 const r={pole:{},span:{},order:[],max:0,crit:null,total:0};const V=+S.meta.v,k3=S.meta.sis!=='1f';
 if(!tr||!P(tr)||!(V>0))return r;
 const fp=Math.min(1,Math.max(0.05,+S.meta.fp||0.92)),sn=Math.sqrt(1-fp*fp),adj={};
 S.poles.forEach(p=>adj[p.id]=[]);S.spans.forEach(s=>{if(adj[s.a]&&adj[s.b]){adj[s.a].push([s.b,s]);adj[s.b].push([s.a,s])}});
 const par={[tr]:null},ps={},o=[tr];
 for(let i=0;i<o.length;i++)for(const[w,s]of adj[o[i]]){if(!(w in par)){par[w]=o[i];ps[w]=[s];o.push(w)}else if(par[w]===o[i]&&!ps[w].includes(s))ps[w].push(s)}
 const acc={};o.forEach(id=>acc[id]=Math.max(0,+P(id).kva||0));
 for(let i=o.length-1;i>0;i--)acc[par[o[i]]]+=acc[o[i]];
 const drop={[tr]:0};
 const zf=s=>{const c=C(s.cabo)||{r:0,x:0};return (+s.len||0)/1000*(c.r*fp+c.x*sn)};
 o.forEach((id,i)=>{if(!i)return;const L=ps[id],I=acc[id]*1000/(V*(k3?Math.sqrt(3):1)),zs=L.map(zf),zeq=zs.every(z=>z>0)?1/zs.reduce((a,z)=>a+1/z,0):Math.min(...zs);
  const pct=(k3?Math.sqrt(3):2)*I*zeq/V*100;drop[id]=drop[par[id]]+pct;
  L.forEach((s,j)=>{r.span[s.id]={I:L.length>1&&zs[j]>0?I*zeq/zs[j]:I,pct,from:par[id],to:id,np:L.length}})});
 o.forEach(id=>{r.pole[id]={acc:acc[id],drop:drop[id]};if(drop[id]>=r.max){r.max=drop[id];r.crit=id}});
 r.order=o;r.total=acc[tr];r.I=r.total*1000/(V*(k3?Math.sqrt(3):1));return r}

function update(){R=calc(S.trafo);draw();tables();summary();save()}

function summary(){
 const k3=S.meta.sis!=='1f',std=k3?[15,30,45,75,112.5,150,225,300]:[5,10,15,25,37.5,50,75,100];
 const tr=S.trafo?std.find(v=>v>=R.total-1e-9):null,off=S.poles.length-R.order.length;
 const c=R.crit?P(R.crit):null,k=R.order.length?st(R.max):'off';
 $('#sum').innerHTML=`<div class="${k}"><b>${R.order.length?fmt(R.max,2)+' %':'–'}</b><span>Queda máxima${c?' · em '+esc(c.nome):''} · limite ${fmt(lim(),1)} %</span></div>
 <div><b>${fmt(R.total,1)} kVA</b><span>Demanda no transformador${S.trafo&&P(S.trafo)?' ('+esc(P(S.trafo).nome)+')':''}</span></div>
 <div><b>${R.order.length?fmt(R.I,0)+' A':'–'}</b><span>Corrente na saída do trafo</span></div>
 <div><b>${S.trafo?(tr!=null?fmt(tr,tr%1?1:0)+' kVA':'> '+std[std.length-1]+' kVA'):'–'}</b><span>Trafo padrão mínimo${off?' · '+off+' poste(s) sem alimentação':''}</span></div>`}

function tables(){
 const ord=[...R.order,...S.poles.map(p=>p.id).filter(id=>!R.pole[id])];
 $('#tP').innerHTML='<thead><tr><th>Poste</th><th class="n">Carga (kVA)</th><th class="n">A jusante (kVA)</th><th class="n">Queda acum. (%)</th><th>Situação</th></tr></thead><tbody>'+
  (ord.length?ord.map(id=>{const p=P(id),r=R.pole[id],k=r?st(r.drop):'off';
   return `<tr data-p="${esc(id)}"><td><b>${esc(p.nome)}</b>${id===S.trafo?' · trafo':''}</td><td class="n">${fmt(p.kva,1)}</td><td class="n">${r?fmt(r.acc,1):'–'}</td><td class="n">${r?fmt(r.drop,2):'–'}</td><td class="st ${k}">${STX[k]}</td></tr>`}).join('')
   :'<tr><td colspan="5" class="mute">Nenhum poste ainda.</td></tr>')+'</tbody>';
 $('#tS').innerHTML='<thead><tr><th>Vão</th><th class="n">Comprimento (m)</th><th>Cabo</th><th class="n">Corrente (A)</th><th class="n">Queda no vão (%)</th></tr></thead><tbody>'+
  (S.spans.length?S.spans.map(s=>{const r=R.span[s.id],a=P(r?r.from:s.a),b=P(r?r.to:s.b),c=C(s.cabo);
   return `<tr data-s="${esc(s.id)}"><td><b>${esc(a?.nome)} → ${esc(b?.nome)}</b>${s.imp?`<br><small class="mute">${esc(s.imp)}</small>`:''}</td><td class="n"><input class="vlen" type="number" inputmode="decimal" min="0" step="1" value="${Math.round((+s.len||0)*10)/10}" data-vs="${esc(s.id)}" aria-label="Comprimento do vão ${esc(a?.nome)} – ${esc(b?.nome)} em metros"></td><td>${esc(cl(c))}</td><td class="n">${r?fmt(r.I,1):'–'}${r&&r.np>1?`<br><small class="mute">${r.np} em paralelo</small>`:''}</td><td class="n">${r?fmt(r.pct,2):'–'}</td></tr>`}).join('')
   :'<tr><td colspan="5" class="mute">Nenhum vão ainda.</td></tr>')+'</tbody>'}
for(const t of ['#tP','#tS'])$(t).addEventListener('click',e=>{if(e.target.closest('input'))return;const r=e.target.closest('tr[data-p],tr[data-s]');if(!r)return;
 select(r.dataset.p?{t:'p',id:r.dataset.p}:{t:'s',id:r.dataset.s});draw();svg.scrollIntoView({behavior:'smooth',block:'center'})});

function pairOff(){const g={},o={};S.spans.forEach(v=>{const k=[v.a,v.b].sort().join('|');(g[k]=g[k]||[]).push(v.id)});for(const k in g)g[k].forEach((id,i)=>o[id]=(i-(g[k].length-1)/2)*12);return o}
function draw(){
 const W=svg.clientWidth||600,H=svg.clientHeight||400;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const X=x=>(x-view.x)*view.s,Y=y=>(y-view.y)*view.s;let h='';
 const OFF=pairOff();for(const s of S.spans){const a=P(s.a),b=P(s.b);if(!a||!b)continue;const r=R.span[s.id],c=C(s.cabo),k=r?st(R.pole[r.to].drop):'off';
  const d0=OFF[s.id]||0,L0=Math.hypot(X(b.x)-X(a.x),Y(b.y)-Y(a.y))||1,ox=-(Y(b.y)-Y(a.y))/L0*d0,oy=(X(b.x)-X(a.x))/L0*d0;
  const x1=X(a.x)+ox,y1=Y(a.y)+oy,x2=X(b.x)+ox,y2=Y(b.y)+oy,L=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/L,ny=(x2-x1)/L,sg=d0<0?-1:1,mx=(x1+x2)/2+nx*16*sg,my=(y1+y2)/2+ny*16*sg-6;
  const tp=c&&TIPOS[c.tipo]?c.tipo:'mpx',w=(c?1.5+Math.sqrt(c.sec)/2.6:1.5)+(tp==='cc'?2.5:0),on=sel&&sel.t==='s'&&sel.id===s.id,ln=`x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
  h+=`<g data-s="${esc(s.id)}" class="sp ${k} t-${tp}${on?' on':''}"><line class="hit" ${ln}/><line class="ln" ${ln} stroke-width="${w}"/>${tp==='cc'?`<line class="in" ${ln} stroke-width="${w*0.4}"/>`:''}`;
  const gp=S.spans.filter(x=>(x.a===s.a&&x.b===s.b)||(x.a===s.b&&x.b===s.a)),gi=gp.indexOf(s);
  if(L>70&&gi===0){const It=gp.reduce((t,x)=>t+(R.span[x.id]?R.span[x.id].I:0),0);h+=gp.length>1?`<text x="${mx}" y="${my}">${fmt(s.len,0)} m · ${gp.length} cabos em paralelo${r?`<tspan x="${mx}" dy="13">${fmt(It,0)} A · ${fmt(r.pct,2)} %</tspan>`:''}</text>`:`<text x="${mx}" y="${my}">${fmt(s.len,0)} m · ${esc(cl(c))}${r?`<tspan x="${mx}" dy="13">${fmt(r.I,0)} A · ${fmt(r.pct,2)} %</tspan>`:''}</text>`}
  h+='</g>'}
 for(const p of S.poles){const r=R.pole[p.id],k=r?st(r.drop):'off',isT=p.id===S.trafo,on=sel&&sel.t==='p'&&sel.id===p.id,lk=linkFrom===p.id;
  h+=`<g data-p="${esc(p.id)}" class="po ${k}${on?' on':''}${lk?' lk':''}" transform="translate(${X(p.x)},${Y(p.y)})"><circle class="hit" r="22"/>${on||lk?'<circle class="ring" r="18"/>':''}`+
   (isT?'<circle class="tr" cx="-5" r="8"/><circle class="tr" cx="5" r="8"/>':'<circle class="dot" r="8"/>')+
   `<text class="nm" y="-19">${esc(p.nome)}${isT?' · TR':''}</text><text y="27">${fmt(p.kva,1)} kVA</text><text class="pc" y="41">${r?fmt(r.drop,2)+' %':S.trafo?'sem alimentação':'–'}</text></g>`}
 if(!S.poles.length)h+=`<text class="empty" x="${W/2}" y="${H/2}">Toque em “Importar de Postes e Cabos” ou em “+ Poste” para começar</text>`;
 const raw=110/view.s,e=10**Math.floor(Math.log10(raw)),m=[5,2,1].map(f=>f*e).find(v=>v<=raw)||e,px=m*view.s;
 h+=`<g transform="translate(14,${H-16})"><line x1="0" x2="${px}" stroke="currentColor" stroke-width="2" style="color:var(--ink)"/><text x="${px/2}" y="-6">${fmt(m,0)} m (desenho)</text></g>`;
 svg.innerHTML=h}

function select(x){sel=x;panel()}
function panel(){const el=$('#props');
 if(sel&&sel.t==='p'&&P(sel.id)){const p=P(sel.id);
  el.innerHTML=`<h3>Poste ${esc(p.nome)}${p.id===S.trafo?' · transformador':''}</h3><div class="row"><label>Nome<input id="pN"></label><label>Carga (kVA)<input id="pK" type="number" inputmode="decimal" min="0" step="0.5"></label></div>
  <div class="acts">${p.id===S.trafo?'':'<button id="pT" class="pri">Transformador neste poste</button>'}<button id="pD" class="dang">Excluir poste</button></div>`;
  $('#pN').value=p.nome;$('#pK').value=p.kva;
  $('#pN').oninput=e=>{p.nome=e.target.value;update()};$('#pK').oninput=e=>{p.kva=+e.target.value||0;update()};
  if($('#pT'))$('#pT').onclick=()=>{snap();S.trafo=p.id;update();panel()};
  $('#pD').onclick=delSel;return}
 if(sel&&sel.t==='s'&&S.spans.find(s=>s.id===sel.id)){const s=S.spans.find(s=>s.id===sel.id);
  el.innerHTML=`<h3>Vão ${esc(P(s.a)?.nome)} – ${esc(P(s.b)?.nome)}</h3><div class="row"><label>Comprimento (m)<input id="sL" type="number" inputmode="decimal" min="0" step="1"></label>
  <label>Tipo e cabo<select id="sC">${Object.keys(TIPOS).map(t=>{const l=S.cabos.filter(c=>(TIPOS[c.tipo]?c.tipo:'mpx')===t);return l.length?`<optgroup label="${TIPOS[t]}">${l.map(c=>`<option value="${esc(c.id)}">${esc(cl(c))}</option>`).join('')}</optgroup>`:''}).join('')}</select></label></div>
  <p class="mute" id="sInfo" style="margin-top:8px"></p>${(()=>{const n=S.spans.filter(x=>(x.a===s.a&&x.b===s.b)||(x.a===s.b&&x.b===s.a)).length;return n>1?`<p class="mute" style="margin-top:4px">${n} cabos em paralelo neste trecho: a corrente se divide entre eles.</p>`:''})()}${s.imp?`<p class="mute" style="margin-top:4px">Importado de CABOS: ${esc(s.imp)}</p>`:''}<div class="acts"><button id="sPar">+ Outro cabo neste vão</button><button id="sD" class="dang">Excluir vão</button></div>`;
  $('#sL').value=s.len;$('#sC').value=s.cabo;const inf=()=>{const c=C(s.cabo);$('#sInfo').textContent=c?`Tipo: ${TIPOS[c.tipo]||'–'} · seção ${fmt(c.sec,1)} mm² · R ${fmt(c.r,3)} Ω/km · X ${fmt(c.x,3)} Ω/km`:''};inf();
  $('#sL').oninput=e=>{s.len=+e.target.value||0;update()};$('#sC').onchange=e=>{snap();s.cabo=S.lastCabo=e.target.value;inf();update()};
  $('#sD').onclick=delSel;$('#sPar').onclick=()=>{msg(ligar(s.a,s.b));update();panel()};return}
 sel=null;el.innerHTML='<p class="mute">Nada selecionado. Toque num poste ou vão do desenho, ou numa linha das tabelas, para editar.</p>'}
$('#props').addEventListener('focusin',e=>{if(e.target.matches('input'))snap()});

function delSel(){if(!sel)return;snap();
 if(sel.t==='p'){S.poles=S.poles.filter(p=>p.id!==sel.id);S.spans=S.spans.filter(s=>s.a!==sel.id&&s.b!==sel.id);if(S.trafo===sel.id)S.trafo=S.poles[0]?.id||null}
 else S.spans=S.spans.filter(s=>s.id!==sel.id);
 linkFrom=null;select(null);update()}
function nome(){let n=S.poles.length+1;while(S.poles.some(p=>p.nome==='P'+n))n++;return 'P'+n}
function ligar(a,b){const np=S.spans.filter(s=>(s.a===a&&s.b===b)||(s.a===b&&s.b===a)).length;
 if(np){snap();const pa=P(a),pb=P(b),f=S.spans.find(s=>(s.a===a&&s.b===b)||(s.a===b&&s.b===a));const ns={id:'s'+S.seq++,a,b,len:f.len,cabo:S.lastCabo};S.spans.push(ns);select({t:'s',id:ns.id});
  return `Mais um cabo entre ${pa.nome} e ${pb.nome} (agora ${np+1} em paralelo): escolha o cabo no painel. A queda considera os cabos em paralelo.`}
 const seen=new Set([a]),q=[a];while(q.length){const u=q.shift();for(const s of S.spans){const w=s.a===u?s.b:s.b===u?s.a:null;if(w&&!seen.has(w)){seen.add(w);q.push(w)}}}
 if(seen.has(b))return 'Esses postes já estão ligados pela rede. Anéis não são permitidos (rede radial).';
 snap();const pa=P(a),pb=P(b);S.spans.push({id:'s'+S.seq++,a,b,len:Math.max(1,Math.round(Math.hypot(pa.x-pb.x,pa.y-pb.y))),cabo:S.lastCabo});
 return `Vão ${pa.nome} – ${pb.nome} criado. Toque em outro poste para continuar ligando.`}

const pts=new Map();let g=null;
const loc=e=>{const b=svg.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
const toW=q=>({x:q.x/view.s+view.x,y:q.y/view.s+view.y});
const clampS=s=>Math.min(20,Math.max(0.15,s));
function tap(t,q){
 if(mode==='add'&&t.t==='bg'){snap();const w=toW(q),p={id:'p'+S.seq++,nome:nome(),kva:5,x:w.x,y:w.y},f=sel&&sel.t==='p'?P(sel.id):null;S.poles.push(p);
  if(f)S.spans.push({id:'s'+S.seq++,a:f.id,b:p.id,len:Math.max(1,Math.round(Math.hypot(p.x-f.x,p.y-f.y))),cabo:S.lastCabo});
  if(!S.trafo)S.trafo=p.id;select({t:'p',id:p.id});update();return}
 if(mode==='link'&&t.t==='p'){if(!linkFrom||linkFrom===t.id){linkFrom=t.id;msg('Agora toque no segundo poste.');draw();return}
  msg(ligar(linkFrom,t.id));linkFrom=t.id;update();return}
 if(mode==='trafo'&&t.t==='p'){const old=R.max;snap();S.trafo=t.id;select({t:'p',id:t.id});update();
  msg(`Transformador em ${P(t.id).nome}: queda máxima ${fmt(R.max,2)} % (antes ${fmt(old,2)} %).`);return}
 if(t.t==='bg'){linkFrom=null;select(null);draw();return}
 select({t:t.t,id:t.id});draw()}
svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);const q=loc(e);pts.set(e.pointerId,q);
 if(pts.size===2){const[a,b]=[...pts.values()];g={t:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,s0:view.s,c:toW({x:(a.x+b.x)/2,y:(a.y+b.y)/2})};return}
 const el=e.target.closest('[data-p],[data-s]');
 g={t:el?(el.dataset.p?'p':'s'):'bg',id:el?(el.dataset.p||el.dataset.s):null,q0:q,vx:view.x,vy:view.y,moved:false};
 if(g.t==='p'){const p=P(g.id);g.px=p.x;g.py=p.y}});
svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!g)return;const q=loc(e);pts.set(e.pointerId,q);
 if(g.t==='pinch'){if(pts.size<2)return;const[a,b]=[...pts.values()],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  view.s=clampS(g.s0*Math.hypot(a.x-b.x,a.y-b.y)/g.d0);view.x=g.c.x-m.x/view.s;view.y=g.c.y-m.y/view.s;draw();return}
 const dx=q.x-g.q0.x,dy=q.y-g.q0.y;if(!g.moved&&Math.hypot(dx,dy)<6)return;
 const movePole=g.t==='p'&&mode!=='link'&&mode!=='trafo';
 if(!g.moved){g.moved=true;if(movePole)snap()}
 if(movePole){const p=P(g.id);p.x=g.px+dx/view.s;p.y=g.py+dy/view.s;S.spans.forEach(s=>{if(s.a===p.id||s.b===p.id){const a=P(s.a),b=P(s.b);if(a&&b)s.len=Math.max(1,Math.round(Math.hypot(a.x-b.x,a.y-b.y)))}});R=calc(S.trafo)}else{view.x=g.vx-dx/view.s;view.y=g.vy-dy/view.s}
 draw()});
svg.addEventListener('pointerup',e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(!g)return;
 if(g.t==='pinch'){if(!pts.size)g=null;return}if(!g.moved)tap(g,loc(e));else if(g.t==='p'&&mode!=='link'&&mode!=='trafo'){update();if(sel)panel()}else save();g=null});
svg.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);g=null});
svg.addEventListener('wheel',e=>{e.preventDefault();const q=loc(e),w=toW(q);view.s=clampS(view.s*Math.exp(-e.deltaY*0.0015));view.x=w.x-q.x/view.s;view.y=w.y-q.y/view.s;draw()},{passive:false});
function zoom(f){const W=svg.clientWidth,H=svg.clientHeight,w=toW({x:W/2,y:H/2});view.s=clampS(view.s*f);view.x=w.x-W/2/view.s;view.y=w.y-H/2/view.s;draw()}
function fit(){const W=svg.clientWidth||600,H=svg.clientHeight||400;if(!S.poles.length){view={x:-W/6,y:-H/6,s:3};draw();return}
 const xs=S.poles.map(p=>p.x),ys=S.poles.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 view.s=clampS(Math.min((W-110)/((x1-x0)||1),(H-130)/((y1-y0)||1),6));view.x=(x0+x1)/2-W/2/view.s;view.y=(y0+y1)/2-H/2/view.s;draw()}

ROOT.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;linkFrom=null;
 ROOT.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===b));msg();draw()});
$('#bZi').onclick=()=>zoom(1.3);$('#bZo').onclick=()=>zoom(1/1.3);$('#bFit').onclick=fit;
$('#bBest').onclick=()=>{if(!S.poles.length)return;let b=null;const cand=R.order.length?R.order:S.poles.map(p=>p.id);
 for(const id of cand){const r=calc(id);if(!b||r.order.length>b.n||(r.order.length===b.n&&r.max<b.max-1e-9))b={id,max:r.max,n:r.order.length}}
 const old=R.max;if(b.id===S.trafo){msg(`O transformador já está na melhor posição (${P(b.id).nome}, queda máxima ${fmt(b.max,2)} %).`);return}
 snap();S.trafo=b.id;select({t:'p',id:b.id});update();msg(`Transformador movido para ${P(b.id).nome}: queda máxima ${fmt(R.max,2)} % (antes ${fmt(old,2)} %). Use Desfazer para voltar.`)};
function undo(){if(!hist.length){msg('Nada para desfazer.');return}S=JSON.parse(hist.pop());linkFrom=null;loadAll();msg('Alteração desfeita.')}
$('#bUndo').onclick=undo;
document.addEventListener('keydown',e=>{if(ROOT.hidden||e.target.matches('input,select,textarea'))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}else if(e.key==='Delete'||e.key==='Backspace'){if(sel){e.preventDefault();delSel()}}else if(e.key==='Escape'){linkFrom=null;select(null);draw()}});

const MF=[['mNome','nome'],['mInst','inst'],['mV','v'],['mSis','sis'],['mFp','fp'],['mLim','lim']];
MF.forEach(([id,k])=>{const el=$('#'+id);el.addEventListener('focus',snap);el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{S.meta[k]=el.type==='number'?+el.value:el.value;update()})});
function cabos(){$('#tC').innerHTML='<thead><tr><th>Tipo</th><th>Nome</th><th class="n">Seção (mm²)</th><th class="n">R (Ω/km)</th><th class="n">X (Ω/km)</th><th></th></tr></thead><tbody>'+
 S.cabos.map((c,i)=>`<tr><td><select data-i="${i}" data-k="tipo">${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}"${c.tipo===k?' selected':''}>${v}</option>`).join('')}</select></td><td><input data-i="${i}" data-k="nome" value="${esc(c.nome)}"></td><td><input data-i="${i}" data-k="sec" type="number" inputmode="decimal" value="${esc(c.sec)}"></td><td><input data-i="${i}" data-k="r" type="number" inputmode="decimal" step="0.001" value="${esc(c.r)}"></td><td><input data-i="${i}" data-k="x" type="number" inputmode="decimal" step="0.001" value="${esc(c.x)}"></td><td>${S.spans.some(s=>s.cabo===c.id)?'':`<button data-del="${i}" aria-label="Remover cabo">×</button>`}</td></tr>`).join('')+'</tbody>'}
$('#tC').addEventListener('focusin',e=>{if(e.target.matches('input'))snap()});
$('#tC').addEventListener('input',e=>{const t=e.target;if(!t.dataset.k)return;const c=S.cabos[+t.dataset.i];c[t.dataset.k]=t.dataset.k==='nome'||t.dataset.k==='tipo'?t.value:+t.value||0;update()});
$('#tC').addEventListener('change',e=>{if(e.target.dataset.k==='tipo'){S.cabos[+e.target.dataset.i].tipo=e.target.value;panel();update()}});
$('#tC').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;snap();S.cabos.splice(+b.dataset.del,1);cabos();panel();update()});
$('#bCab').onclick=()=>{snap();S.cabos.push({id:'c'+S.seq++,tipo:'mpx',nome:'Novo cabo',sec:25,r:1,x:0.1});cabos();panel();update()};
$('#bCopy').onclick=async()=>{const t=JSON.stringify(S);$('#json').value=t;try{await navigator.clipboard.writeText(t);msg('Dados copiados. Guarde-os num arquivo de texto.')}catch(e){$('#json').select();msg('Os dados estão na caixa de texto: selecione e copie.')}};
$('#bLoad').onclick=()=>{try{const o=JSON.parse($('#json').value);if(!Array.isArray(o.poles)||!Array.isArray(o.spans))throw 0;snap();S=migra(Object.assign(base(),o));loadAll();fit();msg('Projeto carregado.')}catch(e){msg('Não foi possível ler esses dados. Confira se o texto colado está completo.')}};
$('#bEx').onclick=()=>{snap();S=exemplo();loadAll();fit();msg('Exemplo carregado. Use Desfazer para voltar.')};
$('#bNew').onclick=()=>{snap();S=base();loadAll();fit();msg('Projeto em branco. Use Desfazer se foi sem querer.')};

/* ---------- importação do menu Projetos (Postes e Cabos) ---------- */
function libFor(desc){const d=String(desc||'').toUpperCase().replace(/\(UC\)/g,'');if(!d.trim())return null;
 const cobre=/COBRE|\bCU\b/.test(d),t=/CONC[EÊ]NTRIC/.test(d)?(cobre?'iso':'cc'):/\bNU\b/.test(d)?(cobre?'iso':'nu'):/COBERTO|SPACER|COMPACT/.test(d)?'spc':cobre?'iso':'mpx';
 const D2=d.replace(/MM[²2]|MM/g,' ');let sec=null;
 const par=D2.match(/\(\s*(\d+(?:[.,]\d+)?)\s*\)/),awg=D2.match(/(\d)\s*\/\s*0\s*AWG|(\d+)\s*AWG/),mcm=D2.match(/(\d+(?:[.,]\d+)?)\s*MCM/),mx=D2.match(/\d\s*X\s*(?:1\s*X\s*)?(\d+(?:[.,]\d+)?)/);
 const AW={'4':21.2,'2':33.6,'1':42.4,'1/0':53.5,'2/0':67.4,'3/0':85,'4/0':107};
 if(cobre&&par)sec=+par[1].replace(',','.');else if(awg)sec=AW[awg[1]?awg[1]+'/0':awg[2]]||null;else if(mcm)sec=+mcm[1].replace(',','.')*0.5067;else if(mx)sec=+mx[1].replace(',','.');
 else{const m=D2.match(/(\d+(?:[.,]\d+)?)\s*(?:-|\+|XLPE|$)/)||D2.match(/\b(\d{2,3})\b/);if(m)sec=+m[1].replace(',','.')}
 let L=S.cabos.filter(c=>c.tipo===t);if(!L.length)L=S.cabos;if(!sec)return{id:L[0].id,ok:false,sec:null,tipo:t};
 let best=null;for(const c of L){const dd=Math.abs(Math.log((+c.sec||1)/sec));if(!best||dd<best.dd)best={id:c.id,dd}}
 return{id:best.id,ok:best.dd<0.12,sec,tipo:t}}
function impPanel(open){const el=$('#qImp');if(!open){el.hidden=true;return}
 const fn=window.PO_REDE;const A=fn?fn('inst'):null,B=fn?fn('ret'):null,E=fn?fn('ex'):null,EI=fn?fn('exi'):null;
 if(!A){el.innerHTML='<p>Abra o menu Projetos uma vez para carregar o projeto de postes.</p><div class="acts"><button data-qi="x">Fechar</button></div>';el.hidden=false;return}
 const d=x=>`${x.poles.length} poste(s), ${x.poles.filter(p=>p.gps).length} com GPS, ${x.spans.length} vão(s)`;
 el.innerHTML=`<p><b>Importar do projeto${A.rdu?' '+esc(A.rdu):''}</b>: os postes entram na posição do GPS e os vãos com o condutor de fase lançado em CABOS. O desenho atual é substituído (use Desfazer para voltar). As cargas em kVA de postes com o mesmo nome são mantidas.</p>
 <div class="row"><label>Rede<select id="qTab"><option value="exi">Existente + a instalar: ${esc(d(EI))}</option><option value="inst">Só a instalar: ${esc(d(A))}</option><option value="ex">Só a existente: ${esc(d(E))}</option><option value="ret">A retirar: ${esc(d(B))}</option></select></label></div>
 <div class="acts"><button class="pri" data-qi="go">Importar e substituir o desenho</button><button data-qi="x">Cancelar</button></div>`;el.hidden=false}
function importar(tab){const R0=window.PO_REDE&&window.PO_REDE(tab);if(!R0||!R0.poles.length){msg('O projeto de postes está vazio.');return}
 snap();const old=S,kva={};old.poles.forEach(p=>kva[p.nome]=p.kva);
 const n=base();n.meta={...old.meta};n.cabos=old.cabos;n.lastCabo=old.lastCabo;if(R0.rdu&&!n.meta.nome)n.meta.nome=(/^RDU/i.test(R0.rdu)?'':'RDU ')+R0.rdu;
 S=n;const ids=R0.poles.map(p=>{const id='p'+n.seq++;n.poles.push({id,nome:p.nome,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10,kva:kva[p.nome]??0});return id});
 let semCabo=0,aprox=0,ignMT=0;const grp={};R0.spans.forEach(s=>{const k=[s.a,s.b].sort().join('|');(grp[k]=grp[k]||[]).push(s)});
 R0.spans.forEach(s=>{const m=libFor(s.fase);const k=[s.a,s.b].sort().join('|');if(m&&m.tipo==='spc'&&grp[k].some(o=>{const mm=libFor(o.fase);return mm&&mm.tipo!=='spc'})){ignMT++;return}if(!m)semCabo++;else if(!m.ok)aprox++;
  n.spans.push({id:'s'+n.seq++,a:ids[s.a],b:ids[s.b],len:Math.max(0,Math.round((+s.len||0)*10)/10),cabo:m?m.id:n.lastCabo,imp:s.fase?String(s.fase).replace(/\s*\(UC\)/i,''):'sem condutor de fase'})});
 const t=R0.poles.findIndex(p=>p.trafo);n.trafo=ids[t>=0?t:0]||null;
 select(null);loadAll();fit();impPanel(false);
 const semG=R0.poles.filter(p=>!p.gps).length,z=n.poles.filter(p=>!p.kva).length;
 msg(`Importados ${n.poles.length} poste(s) e ${n.spans.length} vão(s) da rede ${({ret:'a retirar',ex:'existente',exi:'existente + a instalar'})[tab]||'a instalar'}.`+(z?` Informe a carga (kVA) de ${z} poste(s).`:'')+(semG?` ${semG} poste(s) sem GPS ficaram numa fila abaixo: arraste para a posição certa.`:'')+(semCabo?` ${semCabo} vão(s) sem condutor de fase: escolha o cabo.`:'')+(aprox?` ${aprox} vão(s) com cabo aproximado: confira.`:'')+(ignMT?` ${ignMT} cabo(s) coberto (média tensão) ignorado(s) por estarem no mesmo trecho de um cabo de baixa tensão.`:'')+(t<0?' Nenhum poste tem trafo lançado: o transformador ficou no primeiro poste.':''))}
$('#bImp').onclick=()=>impPanel($('#qImp').hidden);
$('#qImp').addEventListener('click',e=>{const b=e.target.closest('[data-qi]');if(!b)return;if(b.dataset.qi==='go')importar($('#qTab').value);else impPanel(false)});

/* ---------- PDF ---------- */
let DL=null;try{window.claude?.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
const T=v=>String(v??'').replace(/→/g,'>').replace(/Ω/g,'ohm').replace(/[–—−]/g,'-').replace(/φ/g,'fi').replace(/√3/g,'1,732').replace(/[^\x00-\xFF]/g,'');
const RGB={ok:[31,138,156],warn:[184,120,0],bad:[209,52,42],off:[140,150,158]};
async function exportPDF(btn){
 const J=window.jspdf;if(!J||!J.jsPDF){msg('Não foi possível carregar o gerador de PDF. Verifique a conexão e recarregue a página.');return}
 if(!DL){try{DL=await window.claude?.use('downloads')}catch(e){}}
 const doc=new J.jsPDF({unit:'mm',format:'a4'}),M=14,W=182,m=S.meta,k3=m.sis!=='1f';let y=14;
 doc.setFillColor(224,122,46);doc.rect(M,y,72,6,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(8);doc.text('MEMORIAL DE CÁLCULO · QUEDA DE TENSÃO',M+2,y+4.1);
 doc.setTextColor(43,46,59);doc.setFontSize(12);doc.text('Âmbar',M+W,y+3.2,{align:'right'});doc.setTextColor(224,122,46);doc.setFontSize(6);doc.text('ENERGIA',M+W,y+6,{align:'right',charSpace:1});
 y+=14;doc.setTextColor(18);doc.setFont('helvetica','bold');doc.setFontSize(18);doc.text(doc.splitTextToSize(T(m.nome||'Rede de baixa tensão'),W),M,y);
 y+=8;doc.setFont('helvetica','normal');doc.setFontSize(9);
 const info=[['Instalação',m.inst||'-'],['Tensão',fmt(m.v,0)+' V'+(k3?' (fase-fase)':' (F-N)')],['Sistema',k3?'Trifásico':'Monofásico'],['Fator de potência',fmt(m.fp,2)],['Limite de queda',fmt(lim(),1)+' %'],['Data',new Date().toLocaleDateString('pt-BR')]];
 info.forEach(([a,b],i)=>{const x=M+(i%2)*W/2,yy=y+Math.floor(i/2)*5;doc.setTextColor(107,119,128);doc.text(T(a)+':',x,yy);doc.setTextColor(18);doc.text(doc.splitTextToSize(T(b),W/2-34)[0],x+30,yy)});
 y+=17;
 const c=R.crit?P(R.crit):null,std=k3?[15,30,45,75,112.5,150,225,300]:[5,10,15,25,37.5,50,75,100],tr=std.find(v=>v>=R.total-1e-9);
 const sm=[[R.order.length?fmt(R.max,2)+' %':'-','Queda máxima'+(c?' em '+c.nome:'')],[fmt(R.total,1)+' kVA','Demanda'+(S.trafo&&P(S.trafo)?' (trafo em '+P(S.trafo).nome+')':'')],[R.order.length?fmt(R.I,0)+' A':'-','Corrente na saída do trafo'],[S.trafo?(tr!=null?fmt(tr,tr%1?1:0)+' kVA':'> '+std[std.length-1]+' kVA'):'-','Trafo padrão mínimo']];
 doc.setDrawColor(208,211,219);doc.line(M,y-4,M+W,y-4);
 sm.forEach(([a,b],i)=>{const x=M+i*W/4;doc.setFont('helvetica','bold');doc.setFontSize(15);doc.setTextColor(...(i===0&&R.order.length?RGB[st(R.max)]:[18,18,18]));doc.text(T(a),x,y+3);
  doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(107,119,128);doc.text(doc.splitTextToSize(T(b),W/4-3),x,y+8)});
 y+=15;doc.line(M,y,M+W,y);y+=6;
 doc.setTextColor(18);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('Diagrama da rede',M,y);y+=3;
 const bh=112;doc.setFillColor(242,243,246);doc.rect(M,y,W,bh,'F');
 if(S.poles.length){const xs=S.poles.map(p=>p.x),ys=S.poles.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),pad=16;
  const sc=Math.min((W-2*pad)/((x1-x0)||1),(bh-2*pad)/((y1-y0)||1),3),ox=M+W/2-(x0+x1)/2*sc,oy=y+bh/2-(y0+y1)/2*sc,X=v=>ox+v*sc,Y=v=>oy+v*sc;
  const OFP=pairOff();for(const s of S.spans){const a0=P(s.a),b0=P(s.b);if(!a0||!b0)continue;const dd=(OFP[s.id]||0)/12*1.2/sc,Ld=Math.hypot(b0.x-a0.x,b0.y-a0.y)||1,a={x:a0.x-(b0.y-a0.y)/Ld*dd,y:a0.y+(b0.x-a0.x)/Ld*dd},b={x:b0.x-(b0.y-a0.y)/Ld*dd,y:b0.y+(b0.x-a0.x)/Ld*dd};const r=R.span[s.id],cb=C(s.cabo),k=r?st(R.pole[r.to].drop):'off',tp=cb?cb.tipo:'mpx',lw=(cb?0.25+Math.sqrt(cb.sec)/28:0.3)+(tp==='cc'?0.5:0);
   doc.setDrawColor(...RGB[k]);doc.setLineWidth(lw);doc.setLineDashPattern(tp==='nu'?[1.6,0.9]:tp==='spc'?[2.2,0.6,0.5,0.6]:[],0);doc.line(X(a.x),Y(a.y),X(b.x),Y(b.y));
   if(tp==='cc'){doc.setDrawColor(242,243,246);doc.setLineWidth(lw*0.4);doc.line(X(a.x),Y(a.y),X(b.x),Y(b.y))}
   doc.setLineDashPattern([],0);const L=Math.hypot(X(b.x)-X(a.x),Y(b.y)-Y(a.y))||1;
   if(L>14){const nx=-(Y(b.y)-Y(a.y))/L,ny=(X(b.x)-X(a.x))/L,mx=(X(a.x)+X(b.x))/2+nx*3.2,my=(Y(a.y)+Y(b.y))/2+ny*3.2;doc.setFontSize(5.5);doc.setTextColor(60,70,78);doc.setFont('helvetica','normal');
    doc.text(T(`${fmt(s.len,0)} m · ${cl(cb)}`),mx,my-0.6,{align:'center'});if(r)doc.text(T(`${fmt(r.I,0)} A · ${fmt(r.pct,2)} %`),mx,my+1.8,{align:'center'})}}
  for(const p of S.poles){const r=R.pole[p.id],k=r?st(r.drop):'off',x=X(p.x),yy=Y(p.y);doc.setLineWidth(0.5);
   if(p.id===S.trafo){doc.setDrawColor(224,122,46);doc.setFillColor(255,255,255);doc.circle(x-1,yy,1.8,'FD');doc.circle(x+1,yy,1.8,'D')}else{doc.setFillColor(...RGB[k]);doc.circle(x,yy,1.5,'F')}
   doc.setFont('helvetica','bold');doc.setFontSize(6.5);doc.setTextColor(18);doc.text(T(p.nome+(p.id===S.trafo?' · TR':'')),x,yy-3,{align:'center'});
   doc.setFont('helvetica','normal');doc.setFontSize(5.5);doc.text(T(fmt(p.kva,1)+' kVA'),x,yy+4.2,{align:'center'});
   doc.setFont('helvetica','bold');doc.setTextColor(...RGB[k]);doc.text(T(r?fmt(r.drop,2)+' %':'sem alimentação'),x,yy+6.6,{align:'center'})}}
 y+=bh+4;doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(107,119,128);
 doc.text('Linha cheia: multiplex/isolado · tracejada: nu · traço-ponto: space cable · dupla: concêntrico. Cor: dentro do limite, perto do limite (âmbar), acima (vermelho).',M,y);
 y+=6;const ord=[...R.order,...S.poles.map(p=>p.id).filter(id=>!R.pole[id])];
 const tb=(title,head,body,num,stCol)=>{if(y>255){doc.addPage();y=18}doc.setTextColor(18);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(title,M,y);
  doc.autoTable({startY:y+2,head:[head],body,margin:{left:M,right:M},styles:{fontSize:8,cellPadding:1.6,textColor:[18,18,18]},headStyles:{fillColor:[43,46,59],textColor:255},alternateRowStyles:{fillColor:[242,243,246]},
   columnStyles:Object.fromEntries(num.map(i=>[i,{halign:'right'}])),didParseCell:d=>{if(d.section==='body'&&d.column.index===stCol){const k=Object.keys(STX).find(x=>STX[x]===d.cell.raw);if(k){d.cell.styles.textColor=RGB[k];d.cell.styles.fontStyle='bold'}}}});
  y=doc.lastAutoTable.finalY+9};
 tb('Postes',['Poste','Carga (kVA)','A jusante (kVA)','Queda acum. (%)','Situação'],ord.map(id=>{const p=P(id),r=R.pole[id],k=r?st(r.drop):'off';return[T(p.nome+(id===S.trafo?' (trafo)':'')),fmt(p.kva,1),r?fmt(r.acc,1):'-',r?fmt(r.drop,2):'-',STX[k]]}),[1,2,3],4);
 tb('Vãos',['Vão','Compr. (m)','Tipo','Cabo','Corrente (A)','Queda no vão (%)'],S.spans.map(s=>{const r=R.span[s.id],a=P(r?r.from:s.a),b=P(r?r.to:s.b),cb=C(s.cabo);return[T(`${a?.nome} > ${b?.nome}`),fmt(s.len,1),T(cb?TIPOS[cb.tipo]||'-':'-'),T(cb?cb.nome:'?'),r?fmt(r.I,1):'-',r?fmt(r.pct,2):'-']}),[1,4,5],-1);
 const used=S.cabos.filter(cb=>S.spans.some(s=>s.cabo===cb.id));
 tb('Cabos utilizados',['Tipo','Cabo','Seção (mm²)','R (ohm/km)','X (ohm/km)','Comprimento total (m)'],used.map(cb=>[T(TIPOS[cb.tipo]||'-'),T(cb.nome),fmt(cb.sec,1),fmt(cb.r,3),fmt(cb.x,3),fmt(S.spans.filter(s=>s.cabo===cb.id).reduce((a,s)=>a+(+s.len||0),0),1)]),[2,3,4,5],-1);
 if(y>250){doc.addPage();y=18}doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(18);doc.text('Método',M,y);y+=5;doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(60,70,78);
 doc.text(doc.splitTextToSize(T(`Queda por vão: dV = k · I · L · (R·cos fi + X·sen fi); com cabos em paralelo no mesmo trecho, usa-se a impedância equivalente em paralelo, com k = ${k3?'1,732 (trifásico)':'2 (monofásico)'}, I = corrente da carga a jusante do vão (${k3?'S / (1,732 · V)':'S / V'}) e L em km. A queda em cada poste é a soma das quedas dos vãos entre o transformador e o poste, em porcentagem da tensão nominal. Cargas concentradas nos postes, sem fator de diversidade. Valores de R e X típicos, a confirmar com o fabricante ou a norma da concessionária.`),W),M,y);
 const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(7);doc.setTextColor(140,150,158);doc.text(T((m.nome||'Rede BT')+(m.inst?' · '+m.inst:'')),M,290);doc.text(`Página ${i} de ${n}`,M+W,290,{align:'right'})}
 const fn='queda-tensao-'+((m.nome||'rede').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'rede')+'.pdf';
 const data=doc.output('arraybuffer');
 if(DL){try{await DL.save({filename:fn,data});msg('PDF exportado: '+fn)}
  catch(e){const cd=e&&e.code;msg(cd==='declined'?'Exportação cancelada.':cd==='host_unavailable'?'Este app não consegue salvar arquivos aqui. Abra no navegador ou no computador para exportar o PDF.':cd==='rate_limited'?'Já há um pedido de download aberto. Aguarde e tente de novo.':'Não foi possível salvar o PDF neste ambiente.')}return}
 const u=URL.createObjectURL(new Blob([data],{type:'application/pdf'})),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);msg('PDF exportado: '+fn)}
ROOT.querySelectorAll('.bPdf').forEach(b=>b.onclick=()=>exportPDF(b));
function loadAll(){MF.forEach(([id,k])=>$('#'+id).value=S.meta[k]??'');select(sel);cabos();update()}
const ro=new ResizeObserver(()=>draw());ro.observe(svg);
loadAll();msg();
$('#tS').addEventListener('change',e=>{const t=e.target;if(!t.classList||!t.classList.contains('vlen'))return;const s=S.spans.find(x=>x.id===t.dataset.vs);if(!s)return;snap();s.len=Math.max(0,+String(t.value).replace(',','.')||0);update();if(sel&&sel.t==='s'&&sel.id===s.id)panel()});
window.QD={show(){requestAnimationFrame(()=>{fit();msg()})},libFor,state:()=>S};
return window.QD};

if(window.PROJILISTA)PROJILISTA.registrar("queda",{aoAbrir(){try{window.initQueda().show()}catch(e){console.error(e)}}});
