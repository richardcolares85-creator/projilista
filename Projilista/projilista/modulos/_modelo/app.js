(()=>{
// Tudo dentro desta função: nada vaza para os outros itens.
const root=document.getElementById("mod-modelo");
let aberto=0;
// Dados compartilhados (Firebase): const db=await claude.use("db"); db.collection("minha_colecao")...
PROJILISTA.registrar("modelo",{
  aoAbrir(rota){aberto++;root.querySelector("#md-info").textContent="Aberto "+aberto+" vez(es) nesta sessão.";},
  status(){return "";}   // texto pequeno que aparece no cartão da página inicial
});
})();
