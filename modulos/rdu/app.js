/* Repositório de RDU: abre o BLINDA+ no modo repositório (app.html?m=rdu), com os mesmos dados (blinda/dados/rdus) */
(()=>{
const root=document.getElementById("mod-rdu"),fr=root.querySelector("#rdu-frame");
PROJILISTA.registrar("rdu",{
  aoAbrir(){if(!fr.getAttribute("src"))fr.setAttribute("src","modulos/blinda/app.html?m=rdu")},
  status(){return ""}
});
})();
