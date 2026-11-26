'use strict';
const q=(s,p=document)=>p.querySelector(s), qa=(s,p=document)=>[...p.querySelectorAll(s)];
const key='oldtrue-demo-v2-'+document.body.dataset.store;
let cart=[];try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))cart=saved.filter(i=>i&&typeof i.name==='string'&&Number.isFinite(i.price)&&i.price>=0&&Number.isInteger(i.qty)&&i.qty>0)}catch{}
const money=n=>new Intl.NumberFormat('ru-BY',{maximumFractionDigits:2}).format(n)+' р.';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const dialog=q('#cart');let timer;
function notify(text){const n=q('#announce');n.textContent=text;n.hidden=false;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,2500)}
function render(){try{localStorage.setItem(key,JSON.stringify(cart))}catch{}const count=cart.reduce((s,i)=>s+i.qty,0);qa('[data-count]').forEach(e=>e.textContent=count);q('#total').textContent=money(cart.reduce((s,i)=>s+i.price*i.qty,0));const list=q('#cart-items');list.replaceChildren();if(!count)list.append(el('p','Корзина пока пуста.'));cart.forEach((i,index)=>{const row=el('div',undefined,'cart-row'),info=el('div'),controls=el('div',undefined,'qty');info.append(el('b',i.name),el('small',[i.variant,i.note,money(i.price*i.qty)].filter(Boolean).join(' · ')));for(const delta of [-1,1]){const b=el('button',delta===-1?'−':'+');b.type='button';b.setAttribute('aria-label',(delta===-1?'Уменьшить ':'Увеличить ')+i.name);b.onclick=()=>{i.qty+=delta;if(i.qty<=0)cart.splice(index,1);render()};controls.append(b);if(delta===-1)controls.append(el('span',i.qty))}row.append(info,controls);list.append(row)});q('[data-clear]').disabled=!count}
function add(name,price,variant='',qty=1,note=''){const i=cart.find(x=>x.name===name&&x.price===price&&x.variant===variant&&x.note===note);if(i)i.qty+=qty;else cart.push({name,price,variant,qty,note});render();notify(name+' добавлено в корзину')}
qa('[data-add]').forEach(b=>b.onclick=()=>add(b.dataset.add,Number(b.dataset.price),b.dataset.variant||''));
qa('[data-cart]').forEach(b=>b.onclick=()=>{render();dialog.showModal()});q('.close',dialog).onclick=()=>dialog.close();q('[data-clear]').onclick=()=>{cart=[];render()};dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
qa('.filters').forEach(group => {
  const buttons = qa('button', group);
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));

    if (group.dataset.group === 'catalog') {
      let visible = 0;
      qa('[data-category]').forEach(item => {
        item.hidden = button.dataset.filter !== 'Все' && item.dataset.category !== button.dataset.filter;
        if (!item.hidden) visible++;
      });
      const empty = q('#empty');
      if (empty) empty.hidden = visible > 0;
    }

    if (group.dataset.group === 'nutrition') {
      const values = document.getElementById(button.getAttribute('aria-controls')) || q('.nutrition');
      if (!values) return;
      const multiplier = Number(button.dataset.mult);
      qa('[data-nutri]', values).forEach((field, index) => {
        const amount = Number(field.dataset.nutri) * multiplier;
        // Energy is rounded to 5 kcal and macros to whole grams.
        const step = index === 0 ? 5 : 1;
        field.textContent = amount > 0 && amount < 1 ? '<1' : Math.round(amount / step) * step;
      });
    }
  }));
});
const buy=q('[data-product]');if(buy){let unit=Number(buy.dataset.base),variant=buy.dataset.default,qty=1;const update=()=>{q('[data-price-output]',buy).textContent=money(unit*qty);if(q('[data-quantity]',buy))q('[data-quantity]',buy).textContent=qty};qa('[data-option]').forEach(b=>b.onclick=()=>{qa('[data-option]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));unit=Number(b.dataset.value);variant=b.dataset.option;if(q('#roses')&&b.dataset.roses)q('#roses').textContent=b.dataset.roses;update()});if(q('[data-minus]',buy)){q('[data-minus]',buy).onclick=()=>{qty=Math.max(1,qty-1);update()};q('[data-plus]',buy).onclick=()=>{qty=Math.min(99,qty+1);update()}}q('[data-buy]',buy).onclick=()=>add(buy.dataset.product,unit,variant,qty,q('#note')?.value.trim()||'');update()}
const board = q('#setboard');
if (board) {
  const choices = qa('[data-set-product]');
  const selected = [];
  const limit = 6;
  const minimum = 4;
  const buySet = q('#set-buy');
  const status = q('#set-info');

  const slots = Array.from({length: limit}, (_, index) => {
    const tile = el('button', undefined, 'set-slot');
    tile.type = 'button';
    tile.addEventListener('click', () => {
      selected.splice(index, 1);
      updateSet();
      (selected[index] ? tile : choices.find(choice => choice.dataset.name === tile.dataset.lastName))?.focus();
    });
    board.append(tile);
    return tile;
  });

  function setPrice() {
    const subtotal = selected.reduce((sum, product) => sum + product.price, 0);
    return Math.round(subtotal * (selected.length >= minimum ? .9 : 1) * 100) / 100;
  }

  function updateSet() {
    slots.forEach((tile, index) => {
      const product = selected[index];
      tile.replaceChildren();
      tile.disabled = !product;
      tile.setAttribute('aria-label', product ? 'Убрать ' + product.name : 'Свободное место');
      if (!product) return;
      tile.dataset.lastName = product.name;
      const image = el('img');
      image.src = product.image;
      image.alt = '';
      tile.append(image, el('span', '×', 'set-remove'));
    });

    const count = selected.length;
    choices.forEach(choice => choice.setAttribute('aria-disabled', String(count === limit)));
    buySet.disabled = count < minimum;
    buySet.textContent = count >= minimum ? 'В корзину · ' + money(setPrice()) : 'Добавить сет в корзину';
    status.textContent = count + ' из ' + limit + ' порций · ' + (
      count >= minimum ? 'скидка 10%' : 'до скидки осталось: ' + (minimum - count)
    );
  }

  choices.forEach(choice => choice.addEventListener('click', () => {
    if (selected.length === limit) return;
    const {name, price, image} = choice.dataset;
    selected.push({name, price: Number(price), image});
    updateSet();
  }));

  buySet.addEventListener('click', () => {
    if (selected.length < minimum) return;
    add('Свой сет', setPrice(), selected.map(product => product.name).join(', '));
  });
  updateSet();
}
const deliveryZone = q('#zone');
const deliverySubtotal = q('#delivery-subtotal');
if (deliveryZone && deliverySubtotal) {
  const updateDelivery = () => {
    const threshold = Number(deliveryZone.value);
    const subtotal = deliverySubtotal.valueAsNumber;
    const result = q('#delivery-result');
    if (!Number.isFinite(subtotal) || subtotal < 0) {
      result.textContent = 'Бесплатно от ' + money(threshold) + ' · до этой суммы — 10 р.';
      return;
    }
    if (subtotal >= threshold) {
      result.textContent = 'Доставка бесплатная · итого ' + money(subtotal);
    } else {
      result.textContent = 'Доставка 10 р. · итого ' + money(subtotal + 10) +
        ' · до бесплатной доставки ' + money(threshold - subtotal);
    }
  };
  deliveryZone.addEventListener('change', updateDelivery);
  deliverySubtotal.addEventListener('input', updateDelivery);
  updateDelivery();
}
render();
