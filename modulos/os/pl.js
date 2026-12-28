/* Controle de OS dentro do Projilista: usa o Firebase do Projilista (login, banco e leitura por IA) pela janela de cima.
   Os dados ficam em os/dados/... no Firestore; nada de dados fica no GitHub. Anexos não são guardados.
   O repositório de RDU (blinda/dados/rdus) é o mesmo do BLINDA+: use('rdus'). */
(()=>{
let up=null;try{up=window.parent&&window.parent!==window?window.parent.claude:null}catch(e){}
const PFX='os/dados/';
let DB=null;
/* o Firebase roda na janela de cima e só aceita objetos criados lá: copia cada valor gravado para aquela janela */
let PJ=JSON;try{PJ=window.parent.JSON}catch(e){}
const toP=d=>d==null?d:PJ.parse(JSON.stringify(d));
const wDoc=r=>Object.assign({},r,{set:d=>r.set(toP(d)),update:d=>r.update(toP(d)),collection:c=>wCol(r.collection(c))});
const wCol=c=>Object.assign({},c,{doc:id=>wDoc(c.doc(id)),add:async d=>wDoc(await c.add(toP(d))),where:(f,op,v)=>Object.assign({},c.where(f,op,toP(v)))});
const wrapDb=(D,P=PFX)=>({doc:p=>wDoc(D.doc(P+p)),collection:p=>{const c=wCol(D.collection(P+p));const d0=c.doc;c.doc=id=>d0(id||D.collection(P+p).doc().id);return c}});
let RDB=null;
const dl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}};
window.claude={use:async n=>{if(!up)return null;
  if(n==='downloads')return dl;
  if(n==='sample')return up.use('sample');
  if(n==='db'){if(!DB){const d=await up.use('db');DB=d?wrapDb(d):null}return DB}
  if(n==='rdus'){if(!RDB){const d=await up.use('db');RDB=d?wrapDb(d,'blinda/dados/'):null}return RDB}
  return null}};
})();
