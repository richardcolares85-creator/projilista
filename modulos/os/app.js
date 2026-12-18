(()=>{
const root=document.getElementById("mod-os"),fr=root.querySelector("#os-frame");
PROJILISTA.registrar("os",{
  aoAbrir(){if(!fr.getAttribute("src"))fr.setAttribute("src","modulos/os/app.html")},
  status(){return ""}
});
})();
