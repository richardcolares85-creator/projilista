(()=>{
const root=document.getElementById("mod-blinda"),fr=root.querySelector("#bl-frame");
PROJILISTA.registrar("blinda",{
  aoAbrir(rota){
    const src=rota==="blinda-importar"?"modulos/blinda/app.html?importar":"modulos/blinda/app.html";
    if(fr.getAttribute("src")!==src)fr.setAttribute("src",src)},
  status(){return ""}
});
})();
