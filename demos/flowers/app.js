'use strict';

const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const $ = (id) => document.getElementById(id);
const money = amount => amount.toLocaleString('ru-BY') + ' BYN';
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const occasions = [
  ['all','Любой повод'], ['birthday','День рождения'], ['love','Любимой'], ['mom','Маме'], ['sorry','Извиниться'], ['colleague','Коллеге'], ['just','Просто так']
];
const budgets = [['all','Любой бюджет'],['low','До 80 BYN'],['mid','80–150 BYN'],['high','Более 150 BYN']];
const categories = [['all','Все букеты'],['season','Сезонные'],['roses','Розы'],['mono','Монобукеты'],['author','Авторские'],['ready','Готовые сегодня']];
const departments = [
  {id:'all',name:'Все товары',icon:'grid'},
  {id:'flowers',name:'Цветы',icon:'flower'},
  {id:'plants',name:'Комнатные растения',icon:'plant',heading:'Скоро здесь появятся растения',description:'Мы готовим подборку зелёных друзей для дома и офиса.'},
  {id:'gifts',name:'Подарочные наборы',icon:'gift',heading:'Скоро здесь появятся подарочные наборы',description:'Совсем скоро соберём уютные подарки для особенных моментов.'}
];
const colors = [['all','Любой оттенок'],['pink','Розовые'],['cream','Светлые'],['peach','Персиковые'],['yellow','Жёлтые'],['berry','Ягодные'],['green','Зелёные']];
const products = [
  {id:1,name:'Пломбир',price:95,image:'bouquet-1.webp',badge:'Хит',badgeColor:'rose',category:['roses','author','ready'],occasion:['birthday','love','mom','sorry'],color:'pink',composition:'Пионовидные и кустовые розы, эустома, эвкалипт.',description:'Мягкий воздушный букет в карамельно-розовых оттенках. Как самые тёплые слова, сказанные без повода.'},
  {id:2,name:'Солнечный день',price:69,image:'bouquet-mimosa.webp',badge:'Сезонный',badgeColor:'yellow',category:['season','author','ready'],occasion:['birthday','mom','colleague','just'],color:'yellow',composition:'Мимоза, белые ранункулюсы, эвкалипт.',description:'Ажурные веточки золотистой мимозы и нежные ранункулюсы. Маленькое солнце, которое можно подарить просто так.'},
  {id:3,name:'Жизель',price:115,image:'bouquet-3.webp',badge:'Нежная палитра',badgeColor:'peach',category:['roses','mono','ready'],occasion:['birthday','love','mom','sorry'],color:'peach',composition:'Пионовидные розы персиковых оттенков, зелень.',description:'Романтичные персиковые лепестки в мягкой, естественной композиции.'},
  {id:4,name:'Пудровый акцент',price:159,image:'bouquet-calliandra.webp',badge:'Необычный состав',badgeColor:'rose',category:['author','season'],occasion:['birthday','love','mom','colleague'],color:'berry',composition:'Каллиандра, акация вооружённая, декоративная зелень.',description:'Лёгкие пушистые соцветия каллиандры и золотые веточки акации. Букет с необычной фактурой и характером.'},
  {id:5,name:'Раннее утро',price:89,image:'bouquet-ranunculus.webp',badge:'Монобукет',badgeColor:'lilac',category:['season','mono','ready'],occasion:['mom','love','colleague','just','sorry'],color:'pink',composition:'Розовые, персиковые и белые ранункулюсы.',description:'Тонкие многослойные лепестки ранункулюсов, свободная форма и нежные оттенки.'},
  {id:6,name:'Облако сантини',price:59,image:'bouquet-santini.webp',badge:'На каждый день',badgeColor:'sage',category:['season','mono','ready'],occasion:['birthday','mom','colleague','just'],color:'green',composition:'Кустовая хризантема сантини, зелень.',description:'Небольшие кремовые и зелёные соцветия, живой силуэт и простота. Лёгкий букет на каждый день.'}
];
const sizes = [
  {id:'S',name:'Компактный',diameter:'≈ 25 см',factor:1},
  {id:'M',name:'Классический',diameter:'≈ 35 см',factor:1.35},
  {id:'L',name:'Пышный',diameter:'≈ 45 см',factor:1.75}
];
const cardPrice = 3;
const state = {department:'all',category:'all',occasion:'all',budget:'all',color:'all',sort:'default',favoritesOnly:false,pickerOccasion:'birthday',pickerBudget:'all'};
const favorites = new Set();
let cart = [];
let currentProduct = null, selectedSize = 'S', toastTimer;
const productDialog = $('product-dialog'), cartDialog = $('cart-dialog'), orderDialog = $('order-dialog');
const label = (list,id) => list.find(x => x[0] === id)?.[1] || id;
const itemPrice = (product,size) => Math.round(product.price * sizes.find(s=>s.id===size).factor);
const cartTotal = () => cart.reduce((sum,item) => sum + (itemPrice(item.product,item.size)+(item.card ? cardPrice : 0))*item.quantity,0);
const plural = n => n % 100 > 10 && n % 100 < 20 ? 'букетов' : n % 10 === 1 ? 'букет' : n % 10 >= 2 && n % 10 <= 4 ? 'букета' : 'букетов';

function makePills(container,list,selected,onClick,shortAll) {
  container.innerHTML = list.map(([id,title]) => '<button type="button" class="pill" data-value="'+id+'" aria-pressed="'+(id===selected)+'">'+(id==='all'&&shortAll?'Все':title)+'</button>').join('');
  container.addEventListener('click', event => {
    const button = event.target.closest('[data-value]'); if(!button) return;
    [...container.children].forEach(el=>el.setAttribute('aria-pressed', el===button));
    onClick(button.dataset.value);
  });
}
makePills($('occasion-pills'),occasions,state.pickerOccasion,id=>state.pickerOccasion=id,true);
makePills($('budget-pills'),budgets,state.pickerBudget,id=>state.pickerBudget=id,true);
function makeSelect(id,list){ $(id).innerHTML=list.map(([value,title])=>'<option value="'+value+'">'+title+'</option>').join(''); }
makeSelect('catalog-occasion',occasions);makeSelect('catalog-budget',budgets);makeSelect('catalog-color',colors);
// Custom catalogue dropdowns retain each select as the single source of selection.
const dropdowns = [];
const colorSwatches = {all:'conic-gradient(#efc5ce,#f6dfb9,#cfdcca,#e4d6ec,#efc5ce)',pink:'#db92a9',cream:'#f5ebe0',peach:'#efb59a',yellow:'#eac968',berry:'#a14d72',green:'#99b395'};
function createFilterDropdown(id,heading,iconName){
 const source=$(id), root=source.parentElement;
 const trigger=document.createElement('button');
 trigger.type='button';trigger.className='filter-trigger';trigger.id=id+'-trigger';
 trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
 trigger.setAttribute('aria-controls',id+'-listbox');
 trigger.innerHTML='<span class="filter-trigger-icon">'+icon(iconName)+'</span><span class="filter-trigger-copy"><span class="filter-trigger-label">'+heading+'</span><span class="filter-trigger-value"></span></span><span class="filter-chevron">'+icon('down')+'</span>';
 const panel=document.createElement('div');
 panel.className='filter-panel';panel.id=id+'-panel';panel.hidden=true;
 panel.innerHTML='<div class="filter-panel-title">'+heading+'</div><div class="filter-options" id="'+id+'-listbox" role="listbox" aria-labelledby="'+trigger.id+'"></div>';
 const list=panel.querySelector('.filter-options'), options=[...source.options];
 const optionButtons=options.map((option,index)=>{
  const button=document.createElement('button');
  button.type='button';button.className='filter-option';button.setAttribute('role','option');button.setAttribute('aria-selected','false');button.tabIndex=-1;
  button.id=id+'-option-'+index;button.dataset.value=option.value;
  const swatch=id==='catalog-color'?'<span class="filter-swatch" style="background:'+colorSwatches[option.value]+'"></span>':'';
  button.innerHTML=swatch+'<span class="filter-option-text">'+escapeHTML(option.textContent)+'</span><span class="filter-option-check">'+icon('check')+'</span>';
  list.append(button);return button;
 });
 source.hidden=true;source.tabIndex=-1;source.setAttribute('aria-hidden','true');root.append(trigger,panel);
 const sync=()=>{
  const selected=source.options[source.selectedIndex]||options[0];
  trigger.querySelector('.filter-trigger-value').textContent=selected.textContent;
  trigger.setAttribute('aria-label',heading+': '+selected.textContent);
  root.classList.toggle('has-selection',source.selectedIndex>0);
  optionButtons.forEach(button=>button.setAttribute('aria-selected',String(button.dataset.value===source.value)));
 };
 const close=(restoreFocus=false)=>{
  panel.hidden=true;root.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');
  if(restoreFocus)trigger.focus({preventScroll:true});
 };
 const open=()=>{
  dropdowns.forEach(other=>{if(other.root!==root)other.close();});
  panel.hidden=false;root.classList.add('is-open');trigger.setAttribute('aria-expanded','true');
  root.classList.remove('align-end','opens-up');panel.style.maxHeight='';
  const box=trigger.getBoundingClientRect();
  if(panel.getBoundingClientRect().right>window.innerWidth-8)root.classList.add('align-end');
  const below=window.innerHeight-box.bottom-12, above=box.top-12;
  const upwards=panel.scrollHeight>below&&above>below;
  root.classList.toggle('opens-up',upwards);panel.style.maxHeight=Math.max(100,Math.min(360,upwards?above:below))+'px';
  optionButtons[source.selectedIndex]?.focus({preventScroll:true});
  const selected=optionButtons[source.selectedIndex];
  if(selected){
   const optionBox=selected.getBoundingClientRect(),panelBox=panel.getBoundingClientRect();
   if(optionBox.top<panelBox.top)panel.scrollTop+=optionBox.top-panelBox.top-8;
   else if(optionBox.bottom>panelBox.bottom)panel.scrollTop+=optionBox.bottom-panelBox.bottom+8;
  }
 };
 trigger.addEventListener('click',()=>{panel.hidden?open():close(true);});
 trigger.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){event.preventDefault();panel.hidden?open():close(true);return;}
  if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();if(panel.hidden)open();
   if(event.key==='Home')optionButtons[0]?.focus();if(event.key==='End')optionButtons.at(-1)?.focus();}
 });
 list.addEventListener('click',event=>{
  const option=event.target.closest('.filter-option');if(!option)return;
  source.value=option.dataset.value;close(true);source.dispatchEvent(new Event('change',{bubbles:true}));
 });
 let search='', searchTimer;
 list.addEventListener('keydown',event=>{
  const current=optionButtons.indexOf(document.activeElement);
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);return;}
  if(event.key==='Tab'){close(true);return;}
  if(event.key==='Enter'||event.key===' '){event.preventDefault();optionButtons[current]?.click();return;}
  let next=current;
  if(event.key==='ArrowDown')next=Math.min(optionButtons.length-1,current+1);
  else if(event.key==='ArrowUp')next=Math.max(0,current-1);
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=optionButtons.length-1;
  else if(event.key.length===1&&event.key!==' '&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
   clearTimeout(searchTimer);search+=event.key.toLocaleLowerCase('ru');
   next=optionButtons.findIndex(b=>b.querySelector('.filter-option-text').textContent.toLocaleLowerCase('ru').startsWith(search));
   searchTimer=setTimeout(()=>search='',550);
  } else return;
  event.preventDefault();if(next>=0)optionButtons[next].focus();
 });
 root.addEventListener('focusout',event=>{if(!panel.hidden&&event.relatedTarget&&!root.contains(event.relatedTarget))close();});
 dropdowns.push({root,close,sync});sync();
}
createFilterDropdown('catalog-occasion','Повод','heart');
createFilterDropdown('catalog-budget','Бюджет','budget');
createFilterDropdown('catalog-color','Оттенок','palette');
createFilterDropdown('sort','Сортировка','sort');
document.addEventListener('pointerdown',event=>dropdowns.forEach(d=>{if(!d.root.contains(event.target))d.close();}));
window.addEventListener('resize',()=>dropdowns.forEach(d=>d.close()));

$('catalog-departments').innerHTML=departments.map(d=>'<button type="button" class="department-tab" data-department="'+d.id+'" aria-pressed="'+(d.id==='all')+'">'+icon(d.icon)+'<span>'+d.name+'</span></button>').join('');
$('menu-departments').innerHTML=departments.map(d=>'<button type="button" class="menu-department" data-department="'+d.id+'">'+icon(d.icon)+'<span>'+d.name+'</span></button>').join('');
$('category-tabs').innerHTML=categories.map(([id,title])=>'<button type="button" class="category-tab" data-category="'+id+'" aria-pressed="'+(id==='all')+'">'+title+'</button>').join('');
$('menu-links').innerHTML=categories.map(([id,title])=>'<button type="button" data-category="'+id+'">'+title+icon('right')+'</button>').join('');

function matchesBudget(price,budget){return budget==='all'||(budget==='low'&&price<80)||(budget==='mid'&&price>=80&&price<=150)||(budget==='high'&&price>150);}
function filteredProducts(){
 const found = products.filter(p=>(state.category==='all'||p.category.includes(state.category))&&(state.occasion==='all'||p.occasion.includes(state.occasion))&&matchesBudget(p.price,state.budget)&&(state.color==='all'||p.color===state.color)&&(!state.favoritesOnly||favorites.has(p.id)));
 if(state.sort==='asc') found.sort((a,b)=>a.price-b.price);
 if(state.sort==='desc') found.sort((a,b)=>b.price-a.price);
 return found;
}
function renderCatalog(){
 dropdowns.forEach(d=>d.close());
 const department=departments.find(d=>d.id===state.department);
 const unavailable=Boolean(department.heading);
 $('catalog-departments').querySelectorAll('[data-department]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.department===state.department));
 $('category-tabs').hidden=unavailable;
 $('catalog-toolbar').hidden=unavailable;
 $('department-placeholder').hidden=!unavailable;
 $('catalog-eyebrow').textContent=unavailable?'НОВЫЙ РАЗДЕЛ':'ВЫБЕРИТЕ СВОЁ НАСТРОЕНИЕ';
 $('catalog-title').innerHTML=unavailable?department.name:'Букеты <em>на сегодня</em>';
 $('catalog-subtitle').innerHTML=unavailable?'Скоро в нашем каталоге.':'Свежие цветы, собранные с вниманием<br class="desktop-only"> к каждой детали.';
 if(unavailable){
  $('placeholder-symbol').innerHTML=icon(department.icon);
  $('placeholder-heading').textContent=department.heading;
  $('placeholder-description').textContent=department.description;
  $('active-filters').hidden=true;$('product-grid').hidden=true;$('empty-state').hidden=true;
  $('favorites-toggle').setAttribute('aria-pressed','false');
  return;
 }
 const list=filteredProducts();
 $('product-grid').innerHTML=list.map(p=>
  '<article class="product-card" data-tone="'+p.badgeColor+'" data-product="'+p.id+'"><div class="product-photo"><button type="button" data-open-product="'+p.id+'" aria-label="Открыть букет '+p.name+'"><img src="assets/'+p.image+'" alt="Букет «'+p.name+'»" loading="lazy" width="512" height="512"></button><span class="badge '+p.badgeColor+'">'+p.badge+'</span><button type="button" class="icon-btn favorite-card" data-favorite="'+p.id+'" aria-pressed="'+favorites.has(p.id)+'" aria-label="'+(favorites.has(p.id)?'Удалить из избранного':'В избранное')+': '+p.name+'">'+icon('heart')+'</button></div><div class="product-info"><div class="product-status" data-ready="'+p.category.includes('ready')+'"><span class="status-dot"></span>'+(p.category.includes('ready')?'Готов к доставке':'Соберём под заказ')+'</div><h3 class="product-title"><button type="button" data-open-product="'+p.id+'">'+p.name+'</button></h3><p class="product-description">'+p.composition+'</p><div class="product-bottom"><strong class="price">от '+p.price+' <span>BYN</span></strong><button type="button" class="choose-btn" data-open-product="'+p.id+'">Выбрать '+icon('right')+'</button></div></div></article>'
 ).join('');
 $('empty-state').hidden=!!list.length;
 $('product-grid').hidden=!list.length;
 $('result-count').textContent=list.length+' '+plural(list.length);
 $('catalog-occasion').value=state.occasion;$('catalog-budget').value=state.budget;$('catalog-color').value=state.color;$('sort').value=state.sort;
 dropdowns.forEach(d=>d.sync());
 $('category-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===state.category));
 $('favorites-toggle').setAttribute('aria-pressed',state.favoritesOnly);
 $('favorite-count').textContent=favorites.size;$('favorite-count').hidden=favorites.size===0;
 const summary=[];
 if(state.favoritesOnly)summary.push('Избранное');
 if(state.category!=='all')summary.push(label(categories,state.category));
 if(state.occasion!=='all')summary.push(label(occasions,state.occasion));
 if(state.budget!=='all')summary.push(label(budgets,state.budget));
 if(state.color!=='all')summary.push(label(colors,state.color));
 $('active-filters').hidden=!summary.length;$('active-summary').textContent=summary.join(' · ');
}
function clearFilters(){
 Object.assign(state,{category:'all',occasion:'all',budget:'all',color:'all',sort:'default',favoritesOnly:false});
}
function resetFilters(){ clearFilters();renderCatalog(); }
function selectDepartment(id){
 state.department=id;clearFilters();renderCatalog();
}
function goCatalog(){ $('catalog').scrollIntoView({behavior:'smooth',block:'start'}); }
function closeMenu(){ $('category-menu').hidden=true;$('menu-trigger').setAttribute('aria-expanded','false'); }
$('menu-trigger').addEventListener('click',()=>{const open=$('category-menu').hidden;$('category-menu').hidden=!open;$('menu-trigger').setAttribute('aria-expanded',open);});
document.addEventListener('click',e=>{if(!$('category-menu').hidden&&!e.target.closest('.category-menu,.menu-trigger'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('category-menu').hidden){closeMenu();$('menu-trigger').focus();}});
$('menu-picker').addEventListener('click',()=>{closeMenu();$('picker').scrollIntoView({behavior:'smooth'});$('occasion-pills').querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});});
$('catalog-departments').addEventListener('click',e=>{const btn=e.target.closest('[data-department]');if(btn)selectDepartment(btn.dataset.department);});
$('menu-departments').addEventListener('click',e=>{const btn=e.target.closest('[data-department]');if(!btn)return;selectDepartment(btn.dataset.department);closeMenu();goCatalog();});
$('return-flowers').addEventListener('click',()=>{selectDepartment('flowers');goCatalog();$('catalog-departments').querySelector('[data-department="flowers"]').focus({preventScroll:true});});
$('menu-links').addEventListener('click',e=>{const btn=e.target.closest('[data-category]');if(!btn)return;state.department='flowers';clearFilters();state.category=btn.dataset.category;renderCatalog();closeMenu();goCatalog();});
$('category-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;state.category=b.dataset.category;renderCatalog();});
$('find-bouquets').addEventListener('click',()=>{state.department='flowers';clearFilters();state.occasion=state.pickerOccasion;state.budget=state.pickerBudget;renderCatalog();goCatalog();});
for(const [id,key] of [['catalog-occasion','occasion'],['catalog-budget','budget'],['catalog-color','color'],['sort','sort']]) $(id).addEventListener('change',e=>{state[key]=e.target.value;renderCatalog();});
$('reset-filters').addEventListener('click',resetFilters);$('empty-reset').addEventListener('click',resetFilters);
document.querySelectorAll('[data-promo]').forEach(b=>b.addEventListener('click',()=>{state.department='flowers';clearFilters();if(b.dataset.promo==='just')state.occasion='just';if(b.dataset.promo==='author')state.category='author';renderCatalog();goCatalog();}));
$('favorites-toggle').addEventListener('click',()=>{const active=!state.favoritesOnly;state.department='flowers';clearFilters();state.favoritesOnly=active;renderCatalog();goCatalog();});
$('product-grid').addEventListener('click',e=>{
 const favorite=e.target.closest('[data-favorite]'),open=e.target.closest('[data-open-product]');
 if(favorite){const id=Number(favorite.dataset.favorite);const added=!favorites.has(id);added?favorites.add(id):favorites.delete(id);renderCatalog();const next=$('product-grid').querySelector('[data-favorite="'+id+'"]');next?.focus({preventScroll:true});notify(added?'Букет добавлен в избранное':'Букет удалён из избранного');}
 else if(open) openProduct(Number(open.dataset.openProduct));
});

function openProduct(id){
 const p=products.find(item=>item.id===id);if(!p)return;
 currentProduct=p;selectedSize='S';
 $('product-modal-content').innerHTML=
 '<div class="modal-media"><div class="modal-photo" id="modal-photo" data-view="full"><img src="assets/'+p.image+'" alt="Букет «'+p.name+'»"></div><div class="thumbs"><button type="button" class="thumb" data-view="full" aria-pressed="true" aria-label="Букет целиком"><img src="assets/'+p.image+'" alt=""></button><button type="button" class="thumb" data-view="detail" aria-pressed="false" aria-label="Посмотреть детали букета"><img src="assets/'+p.image+'" alt=""></button><small>Общий вид · деталь</small></div></div>'+
 '<div class="modal-details"><p class="eyebrow">АВТОРСКИЕ БУКЕТЫ · '+p.badge.toUpperCase()+'</p><h2 id="product-name">'+p.name+'</h2><p class="modal-description">'+p.description+'</p><p class="modal-section-title">Выберите размер</p><div class="size-options" id="size-options">'+sizes.map(s=>'<button type="button" class="size-option" data-size="'+s.id+'" aria-pressed="'+(s.id==='S')+'"><strong>'+s.id+' · '+s.name+'</strong><span>'+s.diameter+' · '+itemPrice(p,s.id)+' BYN</span></button>').join('')+'</div><p class="modal-section-title">Состав</p><p class="composition">'+p.composition+' <br><small>Упаковка и лента включены.</small></p><label class="card-option"><input id="add-card" type="checkbox"> Добавить открытку (+ '+cardPrice+' BYN)</label><label id="postcard-field" hidden><span class="sr-only">Текст открытки</span><textarea class="postcard-text" id="postcard-text" maxlength="180" placeholder="Ваше тёплое пожелание…"></textarea></label><div class="modal-buy"><strong id="modal-price" class="price" aria-live="polite">'+money(p.price)+'</strong><button type="button" class="primary" id="add-to-cart">В корзину '+icon('bag')+'</button></div><p class="modal-note">Фото и цены демонстрационные. Размеры и состав могут отличаться в реальном магазине.</p></div>';
 $('size-options').addEventListener('click',e=>{const btn=e.target.closest('[data-size]');if(!btn)return;selectedSize=btn.dataset.size;[...$('size-options').children].forEach(b=>b.setAttribute('aria-pressed',b===btn));updateModalPrice();});
 $('add-card').addEventListener('change',()=>{$('postcard-field').hidden=!$('add-card').checked;updateModalPrice();});
 productDialog.querySelector('.thumbs').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(!b)return;$('modal-photo').dataset.view=b.dataset.view;productDialog.querySelectorAll('.thumb').forEach(el=>el.setAttribute('aria-pressed',el===b));});
 $('add-to-cart').addEventListener('click',()=>{
  const card=$('add-card').checked, message=card?$('postcard-text').value.trim():'';
  const same=cart.find(i=>i.product.id===currentProduct.id&&i.size===selectedSize&&i.card===card&&i.message===message);
  if(same)same.quantity++;else cart.push({product:currentProduct,size:selectedSize,card,message,quantity:1});
  updateCartCount();productDialog.close();openCart();notify('Букет в корзине');
 });
 productDialog.showModal();productDialog.scrollTop=0;
}
function updateModalPrice(){ $('modal-price').textContent=money(itemPrice(currentProduct,selectedSize)+($('add-card').checked?cardPrice:0)); }
function updateCartCount(){ $('cart-count').textContent=cart.reduce((sum,item)=>sum+item.quantity,0); }
function renderCart(){
 if(!cart.length){
  $('cart-body').innerHTML='<div class="empty-cart">'+icon('bag')+'<p>Корзина пока пуста. Найдите букет для особенного момента.</p><button class="primary" id="continue-shopping">К букетам '+icon('right')+'</button></div>';
  $('continue-shopping').addEventListener('click',()=>{cartDialog.close();selectDepartment('flowers');goCatalog();});return;
 }
 $('cart-body').innerHTML=cart.map((item,i)=>'<article class="cart-row"><img src="assets/'+item.product.image+'" alt=""><div><h3>'+item.product.name+'</h3><p>Размер '+item.size+(item.card?' · Открытка':'')+'</p>'+(item.message?'<p>«'+escapeHTML(item.message)+'»</p>':'')+'<div class="qty"><button type="button" data-qty="-1" data-index="'+i+'" aria-label="Уменьшить количество">−</button><span>'+item.quantity+'</span><button type="button" data-qty="1" data-index="'+i+'" aria-label="Увеличить количество">+</button></div></div><div><strong>'+money((itemPrice(item.product,item.size)+(item.card?cardPrice:0))*item.quantity)+'</strong><button type="button" class="remove" data-remove="'+i+'">Удалить</button></div></article>').join('')+
 '<div class="cart-total"><span>Итого</span><strong>'+money(cartTotal())+'</strong></div><button type="button" class="primary full-width" id="checkout">Оформить демозаказ '+icon('right')+'</button><p class="demo-note">Демонстрация: доставка и оплата не будут оформлены, данные никуда не отправляются.</p>';
 $('checkout').addEventListener('click',()=>{cartDialog.close();openOrder();});
}
$('cart-body').addEventListener('click',e=>{
 const b=e.target.closest('[data-qty],[data-remove]');if(!b)return;
 if(b.hasAttribute('data-remove'))cart.splice(Number(b.dataset.remove),1);
 else{const i=Number(b.dataset.index);cart[i].quantity+=Number(b.dataset.qty);if(cart[i].quantity<=0)cart.splice(i,1);}
 renderCart();updateCartCount();
});
function openCart(){renderCart();cartDialog.showModal();cartDialog.scrollTop=0;}
$('cart-open').addEventListener('click',openCart);

function openOrder(){
 const options=Array.from({length:5},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return '<option value="'+[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')+'">'+(i===0?'Сегодня, ':i===1?'Завтра, ':'')+d.toLocaleDateString('ru-BY',{day:'numeric',month:'long'})+'</option>';}).join('');
 $('order-body').innerHTML='<div class="dialog-top"><div><p class="eyebrow">ПОСЛЕДНИЙ ШАГ</p><h2 id="order-title">Демозаказ</h2></div><button class="icon-btn" type="button" data-close aria-label="Закрыть оформление">'+icon('close')+'</button></div><p class="demo-note">Только для демонстрации. Не вводите реальные личные данные: форма не отправляется и не сохраняется.</p><form id="order-form" class="order-form"><label class="form-field">Получение<select id="delivery-type"><option value="delivery">Курьер по Минску</option><option value="pickup">Самовывоз из студии</option></select></label><div class="form-row"><label class="form-field">Дата<select name="date">'+options+'</select></label><label class="form-field">Интервал<select name="time"><option>10:00–12:00</option><option>12:00–15:00</option><option>15:00–18:00</option><option>18:00–21:00</option></select></label></div><label class="form-field" id="address-field">Адрес (пример)<input id="address" placeholder="Например, ул. Цветочная, 1" value="ул. Цветочная, 1 (пример)" maxlength="100" required></label><label class="form-field">Имя получателя (пример)<input id="recipient" value="Анна (пример)" maxlength="60" required></label><div class="cart-total"><span>Товары</span><strong>'+money(cartTotal())+'</strong></div><button type="submit" class="primary full-width">Подтвердить демозаказ '+icon('check')+'</button><button type="button" class="text-link" id="back-cart">← Вернуться в корзину</button></form>';
 $('delivery-type').addEventListener('change',e=>{const pickup=e.target.value==='pickup';$('address-field').hidden=pickup;$('address').required=!pickup;});
 $('back-cart').addEventListener('click',()=>{orderDialog.close();openCart();});
 $('order-form').addEventListener('submit',e=>{
  e.preventDefault();const total=cartTotal();cart=[];updateCartCount();
  $('order-body').innerHTML='<div class="success"><div class="success-icon">'+icon('check')+'</div><p class="eyebrow">ДЕМОНСТРАЦИЯ ЗАВЕРШЕНА</p><h2 id="order-title">Букет выбран!</h2><p>Сумма товаров: <strong>'+money(total)+'</strong><br>Демозаказ успешно оформлен в прототипе. Реальной доставки, оплаты или отправки данных нет.</p><button type="button" class="primary full-width" data-close>Вернуться в магазин</button></div>';
  orderDialog.scrollTop=0;$('order-body').querySelector('[data-close]').focus();
 });
 orderDialog.showModal();orderDialog.scrollTop=0;
}
for(const dialog of [productDialog,cartDialog,orderDialog]){
 dialog.addEventListener('click',e=>{
  if(e.target.closest('[data-close]')){dialog.close();return;}
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}
 });
}
function notify(message){const toast=$('toast');toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2400);}
renderCatalog();updateCartCount();

// Deep links preserve the addresses of the former separate product pages.
const legacyProductLinks={'#bouquet-plombir':1,'#bouquet-giselle':3};
if(Object.hasOwn(legacyProductLinks,location.hash)){
 requestAnimationFrame(()=>{if(!productDialog.open){$('catalog').scrollIntoView({behavior:'instant',block:'start'});openProduct(legacyProductLinks[location.hash]);}});
}
