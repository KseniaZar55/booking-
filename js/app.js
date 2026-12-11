const KEY="lesnaya-buhta-bookings-v1";
const houses=[
{id:1,name:"Сосновый",description:"Уютный домик в глубине соснового леса. Утром слышно птиц, а вечером приятно сидеть на собственной террасе.",capacity:2,price:6500,x:19,y:27,features:["Терраса","Камин","Wi-Fi"],busy:false},
{id:2,name:"У озера",description:"Домик с видом на воду и собственной прогулочной тропой. Идеален для тихого отдыха вдвоём.",capacity:2,price:8200,x:70,y:31,features:["Вид на озеро","Терраса","Wi-Fi"],busy:false},
{id:3,name:"Семейный",description:"Просторный дом для небольшой семьи: отдельная спальня, большая гостиная и место для вечерних игр.",capacity:4,price:10500,x:38,y:73,features:["2 комнаты","Кухня","Парковка"],busy:true},
{id:4,name:"Лесной свет",description:"Светлый домик с панорамными окнами. Много дерева, мягкий плед и ощущение, что лес совсем рядом.",capacity:3,price:9000,x:51,y:23,features:["Панорамные окна","Камин","Wi-Fi"],busy:false},
{id:5,name:"Большая бухта",description:"Самый просторный дом посёлка. Подойдёт компании друзей или большой семье.",capacity:6,price:15000,x:79,y:72,features:["3 комнаты","Большая кухня","Терраса"],busy:false},
{id:6,name:"Маленький берег",description:"Компактный домик для короткого побега из города. До пирса всего несколько минут.",capacity:2,price:5800,x:61,y:56,features:["Рядом пирс","Мини-кухня","Wi-Fi"],busy:true},
{id:7,name:"Тихий угол",description:"Уединённый домик на краю посёлка. Здесь особенно хорошо читать и никуда не торопиться.",capacity:3,price:7800,x:28,y:52,features:["Уединённо","Камин","Терраса"],busy:false},
{id:8,name:"Северный",description:"Современный деревянный дом с просторной верандой и видом на хвойные кроны.",capacity:5,price:12800,x:88,y:43,features:["2 спальни","Веранда","Парковка"],busy:false}
];
const $=s=>document.querySelector(s), money=n=>new Intl.NumberFormat("ru-RU").format(n)+" ₽";
let bookings=[],selectedId=null,toastTimer;

function warn(message){const box=$("#storage-warning");box.textContent=message;box.hidden=false}
function load(){
 try{const raw=localStorage.getItem(KEY);if(!raw)return[];const data=JSON.parse(raw);if(!Array.isArray(data))throw Error();return data.filter(b=>b&&typeof b.id==="string"&&Number.isInteger(b.houseId)&&typeof b.houseName==="string"&&Number.isInteger(b.guests)&&Number.isInteger(b.nights)&&Number.isFinite(b.total))}
 catch{warn("Не удалось прочитать сохранённые брони: данные повреждены или хранилище недоступно.");return[]}
}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(bookings));$("#storage-warning").hidden=true;return true}
 catch{warn("Браузер не разрешил сохранить бронь. Проверь настройки хранения данных.");return false}
}
const booked=id=>bookings.some(b=>b.houseId===id);
const busy=h=>h.busy||booked(h.id);
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2700)}
function visibleHouses(){const capacity=Number($("#capacity-filter").value),price=Number($("#price-filter").value);return houses.filter(h=>h.capacity>=capacity&&h.price<=price)}
function renderMap(list){
 const root=$("#map-houses");root.replaceChildren();
 list.forEach(h=>{
  const taken=busy(h),b=document.createElement("button");b.type="button";
  b.className="map-house"+(selectedId===h.id?" is-selected":"")+(taken?" is-busy":"");
  b.style.left=h.x+"%";b.style.top=h.y+"%";b.disabled=taken;
  b.setAttribute("aria-label",`Домик ${h.id}, ${h.name}. ${taken?"Занят":selectedId===h.id?"Выбран":"Свободен"}. Вместимость ${h.capacity}, ${money(h.price)} за ночь.`);
  b.innerHTML=`<span class="house-shape"></span><span class="house-number">${h.id}</span><span class="map-status">${taken?"Занят":selectedId===h.id?"Выбран":"Свободен"}</span>`;
  if(!taken)b.addEventListener("click",()=>selectHouse(h.id));root.append(b);
 });
}
function renderList(list){
 const root=$("#house-list");root.replaceChildren();
 list.forEach(h=>{
  const taken=busy(h),b=document.createElement("button");b.type="button";
  b.className="house-list-item"+(selectedId===h.id?" is-selected":"")+(taken?" is-busy":"");b.disabled=taken;
  b.setAttribute("aria-label",`${h.name}. ${taken?"Занят":"Свободен"}. До ${h.capacity} гостей. ${money(h.price)} за ночь.`);
  b.innerHTML=`<span class="list-icon" aria-hidden="true">⌂</span><span class="list-copy"><b>${h.id}. ${h.name}</b><small>${taken?"Занят":"Свободен"} · до ${h.capacity} гостей</small></span><span class="list-price">${money(h.price)}</span>`;
  if(!taken)b.addEventListener("click",()=>selectHouse(h.id));root.append(b);
 });
 const n=list.length;$("#results-count").textContent=`${n} ${n===1?"вариант":n>1&&n<5?"варианта":"вариантов"}`;$("#empty-state").hidden=n!==0;
}
function renderDetail(){
 const h=houses.find(x=>x.id===selectedId),root=$("#detail-card");
 if(!h){root.innerHTML=`<div class="placeholder"><span class="placeholder-icon">⌂</span><p class="eyebrow">ТВОЙ БУДУЩИЙ УИКЕНД</p><h3>Выбери домик<br>на карте</h3><p>Здесь появится описание, условия и форма бронирования.</p></div>`;return}
 const taken=busy(h);
 root.innerHTML=`<div class="detail-cover"><span class="cover-label">ЛЕСНАЯ БУХТА · ДОМ №${h.id}</span><div class="mini-house"></div></div>
 <div class="detail-body"><div class="detail-kicker"><span>ДОМИК №${h.id}</span><span class="availability ${taken?"busy":""}">${taken?"● ЗАНЯТ":"● СВОБОДЕН"}</span></div>
 <div class="detail-title-row"><h3>${h.name}</h3><div class="detail-price">${money(h.price)}<small>за одну ночь</small></div></div>
 <p class="detail-description">${h.description}</p><div class="features">${h.features.map(f=>`<span class="feature-pill">${f}</span>`).join("")}<span class="feature-pill">До ${h.capacity} гостей</span></div>
 ${taken?'<p class="form-error">Этот домик уже занят. Выбери другой свободный вариант.</p>':`
 <form class="booking-form" id="booking-form" novalidate><div class="form-grid">
 <div class="form-field"><label for="guests-input">Количество гостей</label><input id="guests-input" type="number" min="1" max="${h.capacity}" step="1" value="2" required><span class="field-hint">От 1 до ${h.capacity}</span></div>
 <div class="form-field"><label for="nights-input">Количество ночей</label><input id="nights-input" type="number" min="1" max="30" step="1" value="2" required><span class="field-hint">От 1 до 30</span></div></div>
 <p class="form-error" id="form-error" aria-live="polite"></p><div class="total-row"><span>Итого за проживание</span><strong id="total-price">${money(h.price*2)}</strong></div>
 <button class="confirm-button" type="submit">Подтвердить бронь ↗</button></form>`}</div>`;
 const form=$("#booking-form");if(form){form.addEventListener("input",updateTotal);form.addEventListener("submit",confirm)}
}
function updateTotal(){
 const h=houses.find(x=>x.id===selectedId);if(!h)return;
 const guests=Number($("#guests-input").value),nights=Number($("#nights-input").value);
 const okG=Number.isInteger(guests)&&guests>=1&&guests<=h.capacity,okN=Number.isInteger(nights)&&nights>=1&&nights<=30;
 $("#total-price").textContent=money(okN?h.price*nights:0);$("#form-error").textContent=okG&&okN?"":"Проверь количество гостей и ночей.";
}
function plural(n,one,few,many){const x=n%10,y=n%100;return y>=11&&y<=14?many:x===1?one:x>=2&&x<=4?few:many}
function confirm(e){
 e.preventDefault();const h=houses.find(x=>x.id===selectedId);if(!h){toast("Сначала выбери домик.");return}
 if(busy(h)){toast("Этот домик уже занят. Выбери другой.");refresh();return}
 const guests=Number($("#guests-input").value),nights=Number($("#nights-input").value),error=$("#form-error");
 if(!Number.isInteger(guests)||guests<1||guests>h.capacity){error.textContent=`Количество гостей должно быть от 1 до ${h.capacity}.`;$("#guests-input").focus();return}
 if(!Number.isInteger(nights)||nights<1||nights>30){error.textContent="Количество ночей должно быть целым числом от 1 до 30.";$("#nights-input").focus();return}
 if(booked(h.id)){error.textContent="Для этого домика уже создана бронь.";return}
 const item={id:"LB-"+Date.now().toString(36).toUpperCase(),houseId:h.id,houseName:h.name,guests,nights,total:h.price*nights,createdAt:new Date().toISOString()};
 bookings.push(item);if(!save()){bookings=bookings.filter(b=>b.id!==item.id);error.textContent="Не удалось сохранить бронь. Проверь настройки браузера.";return}
 selectedId=null;refresh();toast(`Бронь ${item.id} подтверждена!`);$("#bookings").scrollIntoView({behavior:"smooth"});
}
function cancel(id){
 const item=bookings.find(b=>b.id===id);if(!item||!confirmCancel(item))return;
 const old=bookings;bookings=bookings.filter(b=>b.id!==id);if(!save()){bookings=old;return}
 refresh();toast(`Бронь ${id} отменена. Домик снова свободен.`);
}
function confirmCancel(item){return window.confirm(`Отменить бронь домика «${item.houseName}»?`)}
function renderBookings(){
 const root=$("#bookings-list");root.replaceChildren();
 bookings.forEach(b=>{
  const el=document.createElement("article"),date=new Date(b.createdAt),dateText=Number.isNaN(date.getTime())?"":date.toLocaleDateString("ru-RU");
  el.className="booking-item";el.innerHTML=`<div class="booking-main"><span class="booking-icon">⌂</span><div class="booking-info"><span class="booking-number">БРОНЬ ${b.id}</span><h3>${b.houseName}</h3><p>${b.guests} ${plural(b.guests,"гость","гостя","гостей")} · ${b.nights} ${plural(b.nights,"ночь","ночи","ночей")} · оформлено ${dateText}</p></div></div><div class="booking-side"><div class="booking-sum">${money(b.total)}<small>общая стоимость</small></div><button class="cancel-button" type="button" data-cancel="${b.id}">Отменить</button></div>`;
  root.append(el);
 });
 root.querySelectorAll("[data-cancel]").forEach(b=>b.addEventListener("click",()=>cancel(b.dataset.cancel)));
 $("#bookings-empty").hidden=bookings.length>0;$("#nav-count").textContent=bookings.length;$("#booking-count").textContent=bookings.length;
}
function selectHouse(id){const h=houses.find(x=>x.id===id);if(!h||busy(h))return;selectedId=id;refresh();$("#detail-card").scrollIntoView({behavior:"smooth",block:"nearest"})}
function refresh(){
 const list=visibleHouses();if(selectedId&&!list.some(h=>h.id===selectedId)){selectedId=null;toast("Выбранный домик скрыт фильтрами. Выбери другой вариант.")}
 renderMap(list);renderList(list);renderDetail();renderBookings();
}
function resetFilters(){$("#capacity-filter").value="1";$("#price-filter").value="15000";$("#price-output").textContent=money(15000);refresh()}
function init(){
 bookings=load();$("#capacity-filter").addEventListener("change",refresh);
 $("#price-filter").addEventListener("input",()=>{$("#price-output").textContent=money(Number($("#price-filter").value));refresh()});
 $("#reset-filters").addEventListener("click",resetFilters);refresh();
}
init();
