const demo=[
{title:"Celular Android",category:"Tecnología",price:120000,description:"Buen estado, listo para usar.",seller:"Vendedor de prueba",phone:"5493421234567",emoji:"📱"},
{title:"Bicicleta rodado 29",category:"Deportes",price:185000,description:"Bicicleta usada en buen estado.",seller:"Vendedor de prueba",phone:"5493421234567",emoji:"🚲"},
{title:"Mesa de madera",category:"Hogar",price:65000,description:"Mesa firme, ideal para comedor.",seller:"Vendedor de prueba",phone:"5493421234567",emoji:"🪑"},
{title:"Repuestos de auto",category:"Vehículos",price:30000,description:"Consultar disponibilidad y detalles.",seller:"Vendedor de prueba",phone:"5493421234567",emoji:"🚗"}
];
let ads=JSON.parse(localStorage.getItem("comprazo_ads")||"[]"),cat="Todos";
const products=document.getElementById("products"),search=document.getElementById("search"),sort=document.getElementById("sort"),empty=document.getElementById("empty");
function render(){let list=[...ads,...demo],q=search.value.toLowerCase();list=list.filter(x=>(cat==="Todos"||x.category===cat)&&(`${x.title} ${x.description} ${x.category}`).toLowerCase().includes(q));if(sort.value==="low")list.sort((a,b)=>a.price-b.price);if(sort.value==="high")list.sort((a,b)=>b.price-a.price);products.innerHTML=list.map(x=>`<article class="product"><div class="emoji">${x.emoji||"📦"}</div><h3>${esc(x.title)}</h3><div class="price">${money(x.price)}</div><p>${esc(x.description)}</p><p class="muted">${esc(x.category)} · ${esc(x.seller)}</p><a target="_blank" href="https://wa.me/${encodeURIComponent(x.phone)}?text=${encodeURIComponent("Hola, consulto por "+x.title+" publicado en CompraZo")}">Consultar por WhatsApp</a></article>`).join("");empty.hidden=list.length>0}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function money(n){return "$"+Number(n).toLocaleString("es-AR")}
document.querySelectorAll(".chips button").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;document.querySelectorAll(".chips button").forEach(x=>x.classList.toggle("active",x===b));render()});
search.oninput=render;document.getElementById("searchBtn").onclick=render;sort.onchange=render;
const dialog=document.getElementById("dialog");function open(){dialog.showModal()}document.getElementById("newAd").onclick=open;document.getElementById("newAd2").onclick=open;document.getElementById("close").onclick=()=>dialog.close();
document.getElementById("form").onsubmit=e=>{e.preventDefault();let x=Object.fromEntries(new FormData(e.target));x.price=Number(x.price);x.emoji="📦";ads.unshift(x);localStorage.setItem("comprazo_ads",JSON.stringify(ads));e.target.reset();dialog.close();render();alert("Anuncio guardado en este navegador. Todavía no se publica online.")};render();