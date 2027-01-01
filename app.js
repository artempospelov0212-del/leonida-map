const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }

const places = [
  {id:1,name:"Vice City Customs",category:"garage",label:"Гараж",icon:"⚙",x:31,y:47,description:"Тестовая точка гаража. Здесь позже появится подтверждённая информация о месте."},
  {id:2,name:"Ocean View Fuel",category:"gas",label:"Заправка",icon:"⛽",x:63,y:36,description:"Демонстрационная заправка — пример метки на карте."},
  {id:3,name:"Little Havana Market",category:"shop",label:"Магазин",icon:"▣",x:43,y:65,description:"Тестовая торговая точка. Название и расположение условные."},
  {id:4,name:"Секретная находка #01",category:"collectible",label:"Коллекция",icon:"◆",x:75,y:70,description:"Пример коллекционного предмета. Не является подтверждённым объектом GTA VI."},
  {id:5,name:"Пирс Вайс-Сити",category:"spot",label:"Интересное место",icon:"⌖",x:18,y:27,description:"Демонстрационная достопримечательность."},
  {id:6,name:"Downtown Garage",category:"garage",label:"Гараж",icon:"⚙",x:53,y:20,description:"Вторая тестовая точка гаража."}
];
const $ = id => document.getElementById(id);
let category = "all", selected = null, zoom = 1, tab = "map";
let favorites = JSON.parse(localStorage.getItem("lm_favorites") || "[]");
let found = JSON.parse(localStorage.getItem("lm_found") || "[]");

function save(){localStorage.setItem("lm_favorites",JSON.stringify(favorites));localStorage.setItem("lm_found",JSON.stringify(found));}
function visiblePlaces(){
 const q=$("searchInput").value.trim().toLowerCase();
 return places.filter(p=>(category==="all"||p.category===category)&&(!q||p.name.toLowerCase().includes(q))&&(tab!=="favorites"||favorites.includes(p.id))&&(tab!=="progress"||found.includes(p.id)));
}
function render(){
 const list=visiblePlaces();
 $("markers").innerHTML=list.map(p=>`<button class="marker ${found.includes(p.id)?"found":""}" style="left:${p.x}%;top:${p.y}%" data-id="${p.id}" aria-label="${p.name}"><span>${p.icon}</span></button>`).join("");
 $("placeList").innerHTML=list.length?list.map(p=>`<div class="place-card"><div class="place-icon">${p.icon}</div><div class="place-info"><strong>${p.name}</strong><small>${p.label}${found.includes(p.id)?" · Найдено":""}</small></div><button data-open="${p.id}">Открыть</button></div>`).join(""):`<div class="empty">Здесь пока ничего нет</div>`;
 $("progressCounter").textContent=`${found.length} / ${places.length} найдено`;
 document.querySelectorAll(".marker").forEach(b=>b.addEventListener("click",()=>openPlace(+b.dataset.id)));
 document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openPlace(+b.dataset.open)));
}
function openPlace(id){
 selected=places.find(p=>p.id===id);if(!selected)return;
 $("modalCategory").textContent=selected.label.toUpperCase();
 $("modalTitle").textContent=selected.name;
 $("modalDescription").textContent=selected.description;
 $("favoriteBtn").textContent=favorites.includes(id)?"♥ В избранном":"♡ В избранное";
 $("foundBtn").textContent=found.includes(id)?"Убрать отметку":"Отметить найденным";
 $("modalBackdrop").classList.add("open");
 if(tg?.BackButton){tg.BackButton.show();tg.BackButton.onClick(closeModal);}
}
function closeModal(){$("modalBackdrop").classList.remove("open");if(tg?.BackButton)tg.BackButton.hide();}
$("closeModal").onclick=closeModal;
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal();});
$("favoriteBtn").onclick=()=>{if(!selected)return;favorites=favorites.includes(selected.id)?favorites.filter(x=>x!==selected.id):[...favorites,selected.id];save();openPlace(selected.id);render();};
$("foundBtn").onclick=()=>{if(!selected)return;found=found.includes(selected.id)?found.filter(x=>x!==selected.id):[...found,selected.id];save();openPlace(selected.id);render();};
$("searchInput").addEventListener("input",render);
document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));b.classList.add("active");category=b.dataset.category;render();}));
$("zoomIn").onclick=()=>{zoom=Math.min(1.7,zoom+.15);$("markers").style.transform=`scale(${zoom})`};
$("zoomOut").onclick=()=>{zoom=Math.max(.7,zoom-.15);$("markers").style.transform=`scale(${zoom})`};
$("resetMap").onclick=()=>{zoom=1;$("markers").style.transform="scale(1)"};
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");tab=b.dataset.tab;render();}));
$("profileBtn").onclick=()=>{const name=tg?.initDataUnsafe?.user?.first_name||"Игрок";alert(`${name}\\nLEONIDA MAP\\nНайдено: ${found.length} из ${places.length}`);};
render();
