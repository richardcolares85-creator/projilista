/* BLINDA+ dentro do Projilista: usa o Firebase do Projilista (login e banco) pela janela de cima.
   Todos os dados ficam em blinda/dados/... no Firestore; nada de dados fica no GitHub. */
(()=>{
let up=null;try{up=window.parent&&window.parent!==window?window.parent.claude:null}catch(e){}
const PFX='blinda/dados/';
let DB=null,U=null;
/* o Firebase roda na janela de cima e só aceita objetos criados lá: copia cada valor gravado para aquela janela */
let PJ=JSON;try{PJ=window.parent.JSON}catch(e){}
const toP=d=>d==null?d:PJ.parse(JSON.stringify(d));
/* diagnóstico da conexão: quando cada escuta recebeu dados do servidor e qual erro deu */
const DIAG=window.__PLDIAG={t0:Date.now(),esc:{},erros:[]};
const wSnap=(r,nome)=>(next,err)=>{const k=nome.replace(PFX,'');DIAG.esc[k]=DIAG.esc[k]||{n:0,servidor:0,ms:null};
  return r.onSnapshot(s=>{const e=DIAG.esc[k];e.n++;if(!(s.metadata&&s.metadata.fromCache)){e.servidor++;if(e.ms==null)e.ms=Date.now()-DIAG.t0}next(s)},x=>{DIAG.erros.push({k,code:x&&x.code,msg:String(x&&x.message||x).slice(0,200),em:new Date().toLocaleTimeString('pt-BR')});if(err)err(x)})};
const wDoc=r=>Object.assign({},r,{set:d=>r.set(toP(d)),update:d=>r.update(toP(d)),collection:c=>wCol(r.collection(c)),onSnapshot:wSnap(r,r.path||'doc')});
const wQ=q=>Object.assign({},q);
const wCol=c=>Object.assign({},c,{onSnapshot:wSnap(c,c.path||'col'),doc:id=>wDoc(c.doc(id)),add:async d=>wDoc(await c.add(toP(d))),where:(f,op,v)=>wQ(c.where(f,op,toP(v)))});
const wrapDb=D=>({doc:p=>wDoc(Object.assign(D.doc(PFX+p),{path:p})),collection:p=>wCol(Object.assign(D.collection(PFX+p),{path:p}))});
const dl={save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}};
const gerais=async()=>{try{const s=await DB.doc('config/admvisao').get(),v=s.exists?s.data():null;return v&&Array.isArray(v.gerais)?v.gerais.map(String):[]}catch(e){return []}};
const wrapUser=u=>Object.assign({},u,{isOwner:async()=>false,canEdit:async()=>{const g=await gerais();if(!g.length)return true;return g.includes(String(await u.id()||''))}});
window.claude={use:async n=>{if(!up)return null;
  if(n==='downloads')return dl;
  if(n==='db'){if(!DB){const d=await up.use('db');DB=d?wrapDb(d):null}return DB}
  if(n==='user'){if(!DB)await window.claude.use('db');if(!U){const u=await up.use('user');U=u?wrapUser(u):null}return U}
  return null}};
const box=html=>{let o=document.getElementById('plbox');if(!o){o=document.createElement('div');o.id='plbox';o.style.cssText='position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(32,34,45,.55);font:15px Inter,system-ui,sans-serif';document.body.appendChild(o)}
  o.innerHTML='<div style="background:#fff;color:#20222d;max-width:520px;width:calc(100% - 32px);border-radius:16px;padding:22px 24px;box-shadow:0 20px 60px rgba(0,0,0,.25)">'+html+'</div>';return o};
async function importar(D,fim){
  const btn='padding:10px 16px;border-radius:10px;border:0;background:#2a6593;color:#fff;font-weight:700;cursor:pointer';
  const pode=U?await U.canEdit():true;
  const o=box(`<h2 style="margin:0 0 8px;font-size:20px">BLINDA+ · carregar os dados</h2>
    <p style="margin:0 0 12px;color:#5f6274">${fim?'Escolha o arquivo de dados para substituir a planilha base.':'Os dados do BLINDA+ ainda não estão no Projilista.'} Escolha o arquivo <b>BLINDA_dados.json</b> que o Claude enviou.</p>
    ${pode?`<input type="file" id="plf" accept=".json,application/json" style="margin:6px 0 12px;width:100%"><button id="plgo" style="${btn}" disabled>Carregar dados</button>${fim?' <button id="plx" style="padding:10px 16px;border-radius:10px;border:1px solid #ccc;background:#fff;cursor:pointer">Cancelar</button>':''}<p id="plm" style="margin:12px 0 0;color:#5f6274"></p>`:'<p style="margin:0">Peça a um administrador para carregar os dados.</p>'}`);
  if(!pode)return new Promise(()=>{});
  return new Promise((ok,no)=>{let J=null;const f=o.querySelector('#plf'),g=o.querySelector('#plgo'),m=o.querySelector('#plm'),x=o.querySelector('#plx');
    if(x)x.onclick=()=>{o.remove();no('cancelado')};
    f.onchange=async()=>{try{J=JSON.parse(await f.files[0].text());if(!J||!J.base||!Array.isArray(J.base.rows))throw 0;m.textContent=J.base.rows.length.toLocaleString('pt-BR')+' linhas na planilha base · '+Object.keys(J.docs||{}).length+' registro(s) extra.';g.disabled=false}catch(e){J=null;g.disabled=true;m.textContent='Arquivo inválido.'}};
    g.onclick=async()=>{g.disabled=true;f.disabled=true;try{
      const s=JSON.stringify(J.base),N=700000,parts=[];for(let i=0;i<s.length;i+=N)parts.push(s.slice(i,i+N));
      for(let i=0;i<parts.length;i++){m.textContent='Gravando a planilha base… '+(i+1)+'/'+parts.length;await D.doc('base/p'+i).set({t:parts[i]})}
      await D.doc('base/meta').set({partes:parts.length,em:new Date().toISOString(),linhas:J.base.rows.length});
      const E=Object.entries(J.docs||{});for(let i=0;i<E.length;i++){m.textContent='Gravando registros… '+(i+1)+'/'+E.length;await D.doc(E[i][0]).set(E[i][1])}
      m.textContent='Pronto.';o.remove();ok(J.base)}catch(e){console.error(e);m.textContent='Não foi possível gravar no Firebase ('+(e&&(e.code||e.message)||e)+'). Verifique as regras do Firestore para blinda/dados.';g.disabled=false;f.disabled=false}}})}
async function ler(D){const meta=await D.doc('base/meta').get();if(!meta.exists)return null;const n=+meta.data().partes||0;
  const P=await Promise.all(Array.from({length:n},(_,i)=>D.doc('base/p'+i).get()));return JSON.parse(P.map(x=>x.exists?x.data().t:'').join(''))}
window.__PL={
  loadBase:async()=>{const D=await window.claude.use('db');if(!D){box('<h2 style="margin:0 0 8px">Abra pelo Projilista</h2><p style="margin:0">O BLINDA+ precisa do login do Projilista. Entre em projilista.netlify.app e abra o cartão BLINDA+.</p>');return new Promise(()=>{})}
    await window.claude.use('user');
    if(/[?&]importar/.test(location.search))return importar(D,true).catch(()=>ler(D));
    const b=await ler(D);return b||importar(D,false)},
  reimportar:async()=>{const D=await window.claude.use('db');try{await importar(D,true);location.reload()}catch(e){}}
};
})();
