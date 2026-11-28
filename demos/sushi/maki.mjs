import { categories, products } from './menu.mjs';

const $ = (selector, root = document) => root.querySelector(selector);
const catalog = $('#menu');
const filters = $('#filters');
const productGrid = $('#products');
const productDialog = $('#product-dialog');
const cartDialog = $('#cart-dialog');
const productById = new Map(products.map(product => [product.id, product]));
const categoryById = new Map(categories.map(category => [category.id, category]));
const formatNumber = new Intl.NumberFormat('ru-BY', { maximumFractionDigits: 2 });
const money = value => formatNumber.format(value / 100) + ' BYN';
const minor = price => Math.round(price * 100);
const portion = product => product.pieces + ' шт. · ' + (product.volume ? product.volume + ' мл' : product.weight + ' г');
const storageKey = 'oldtrue-demo-v2-sushi';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, className, label) {
  const node = element('button', className, text);
  node.type = 'button';
  if (label) node.setAttribute('aria-label', label);
  return node;
}

function image(file, alt = '') {
  const node = element('img');
  const generated = file.startsWith('media/');
  node.src = generated ? file : '../../demo-assets/' + file;
  node.alt = alt;
  node.loading = 'lazy';
  node.decoding = 'async';
  node.width = node.height = generated ? 608 : 1040;
  return node;
}

function productCount(count) {
  const singular = count % 10 === 1 && count % 100 !== 11;
  const few = [2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100);
  return count + (singular ? ' позиция' : few ? ' позиции' : ' позиций');
}

const filterOptions = [{ id: 'popular', name: 'Популярное' }, ...categories, { id: 'all', name: 'Все блюда' }];
for (const { id, name } of filterOptions) {
  const control = button(name, 'filter');
  control.dataset.filter = id;
  control.setAttribute('aria-controls', 'products');
  control.addEventListener('click', () => renderCatalog(id));
  filters.append(control);
}

function renderCatalog(filter) {
  const visible = products.filter(product => filter === 'all' || filter === product.category || (filter === 'popular' && product.popular));
  for (const control of filters.children) control.setAttribute('aria-pressed', String(control.dataset.filter === filter));
  $('#catalog-count').textContent = productCount(visible.length);
  productGrid.replaceChildren(...visible.map(product => {
    const card = element('article', 'product-card');
    const photo = button('', 'product-photo', 'Подробнее о блюде «' + product.name + '»');
    photo.dataset.product = product.id;
    photo.append(image(product.image));
    photo.append(element('span', 'photo-detail', 'Подробнее'));
    const contents = element('div', 'product-copy');
    const name = button(product.name, 'product-name');
    name.dataset.product = product.id;
    const heading = element('h3');
    heading.append(name);
    const detail = element('p', 'product-ingredients', product.ingredients);
    const meta = element('div', 'product-meta');
    meta.append(element('span', 'portion', portion(product)));
    if (product.id === 'yuzu-lemonade') meta.append(element('span', 'product-note', 'Новинка'));
    const footer = element('div', 'product-foot');
    const add = button('+ В корзину', 'add-button', 'Добавить в корзину «' + product.name + '»');
    add.dataset.add = product.id;
    footer.append(element('strong', '', money(minor(product.price))), add);
    contents.append(meta, heading, detail, footer);
    card.append(photo, contents);
    return card;
  }));
}

function readCart() {
  try {
    const rows = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(rows)) return [];
    return rows.filter(row => row && typeof row.name === 'string' && Number.isFinite(row.price) &&
      row.price >= 0 && Number.isSafeInteger(row.qty) && row.qty > 0).map(row => {
      const product = productById.get(row.id) || products.find(item =>
        item.name === row.name || item.oldName === row.name);
      return {
        id: product?.id ?? (typeof row.id === 'string' ? row.id : ''),
        name: product?.name ?? row.name,
        price: row.price,
        qty: row.qty,
        variant: product ? portion(product) : (typeof row.variant === 'string' ? row.variant : ''),
        note: typeof row.note === 'string' ? row.note : '',
      };
    });
  } catch {
    return [];
  }
}

let cart = readCart();
let toastTimer;
function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3000);
  if (productDialog.open) $('#product-status').textContent = message;
}

function addToCart(item, qty = 1) {
  const existing = cart.find(row => row.id === item.id && row.name === item.name &&
    row.price === item.price && row.variant === item.variant && row.note === item.note);
  if (existing) existing.qty += qty;
  else cart.push({ ...item, qty });
  saveCart();
  notify('В корзине · ' + item.name + (qty > 1 ? ' × ' + qty : ''));
}

function addProduct(product, qty) {
  addToCart({ id: product.id, name: product.name, price: product.price, variant: portion(product), note: '' }, qty);
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    // The current cart remains available when browser storage is disabled.
  }
  $('#checkout-status').textContent = '';
  renderCart();
}

const zone = $('#delivery-zone');
const subtotalInput = $('#delivery-subtotal');
const threshold = () => minor(Number(zone.value));
const deliveryFee = minor(10);

function renderCart() {
  const total = cart.reduce((sum, row) => sum + minor(row.price) * row.qty, 0);
  const count = cart.reduce((sum, row) => sum + row.qty, 0);
  $('#cart-count').textContent = count;
  $('#cart-amount').textContent = money(total);
  $('#open-cart').setAttribute('aria-label', 'Корзина, ' + productCount(count) + ', ' + money(total));
  $('#cart-total').textContent = money(total);
  $('#cart-free').textContent = total >= threshold() ? 'Доставка в выбранную зону бесплатная' :
    'До бесплатной доставки в выбранную зону ' + money(threshold() - total);
  $('#checkout').disabled = !count;

  const list = $('#cart-items');
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  const buttons = ['minus', 'plus', 'remove'];
  const rows = cart.map((row, index) => {
    const item = element('article', 'cart-row');
    const counter = element('div', 'quantity');
    const minus = button('−', '', 'Уменьшить количество «' + row.name + '»');
    const plus = button('+', '', 'Увеличить количество «' + row.name + '»');
    const remove = button('Удалить', 'cart-remove', 'Удалить «' + row.name + '»');
    [minus, plus, remove].forEach((control, position) => {
      control.dataset.row = index;
      control.dataset.action = buttons[position];
    });
    minus.addEventListener('click', () => changeCart(index, -1));
    plus.addEventListener('click', () => changeCart(index, 1));
    remove.addEventListener('click', () => changeCart(index, -row.qty));
    counter.append(minus, element('span', '', row.qty), plus);
    const title = element('h3', '', row.name);
    const details = element('p', 'cart-variant', [row.variant, row.note].filter(Boolean).join(' · '));
    const actions = element('div', 'cart-row-actions');
    actions.append(counter, remove, element('strong', '', money(minor(row.price) * row.qty)));
    item.append(title, details, actions);
    return item;
  });
  list.replaceChildren(...(rows.length ? rows : [element('p', 'empty-cart', 'Корзина пока пуста.')]));
  if (focused) {
    const index = Math.min(Number(focused.dataset.row), cart.length - 1);
    const target = $('[data-row="' + index + '"][data-action="' + focused.dataset.action + '"]', list);
    (target || $('.close', cartDialog)).focus();
  }
}

function changeCart(index, delta) {
  cart[index].qty += delta;
  if (!cart[index].qty) cart.splice(index, 1);
  saveCart();
}

window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return;
  cart = readCart();
  renderCart();
});

function renderDelivery() {
  const value = subtotalInput.valueAsNumber;
  let result = 'Бесплатно от ' + money(threshold()) + '. При меньшей сумме доставка стоит ' + money(deliveryFee) + '.';
  if (Number.isFinite(value) && value >= 0) {
    const total = minor(value);
    result = total >= threshold() ? 'Доставка бесплатная · итого ' + money(total) :
      'Доставка ' + money(deliveryFee) + ' · итого ' + money(total + deliveryFee) +
      ' · до бесплатной доставки ' + money(threshold() - total);
  }
  $('#delivery-result').textContent = result;
}

zone.addEventListener('change', () => {
  renderDelivery();
  renderCart();
});
subtotalInput.addEventListener('input', renderDelivery);

$('#open-cart').addEventListener('click', () => {
  $('#checkout-status').textContent = '';
  cartDialog.showModal();
});
$('#checkout').addEventListener('click', () => {
  $('#checkout-status').textContent = 'Это демонстрационный магазин. Заказ не отправлен.';
});

let focusReturn;
function showProduct(product, trigger) {
  if (!productDialog.open) focusReturn = trigger;
  const contents = $('#product-detail');
  const preview = element('div', 'detail-photo');
  preview.append(image(product.image, product.name));
  const copy = element('div', 'detail-copy');
  const name = element('h2', '', product.name);
  name.id = 'product-title';
  copy.append(element('p', 'eyebrow', categoryById.get(product.category).name), name,
    element('p', 'portion detail-portion', portion(product)));

  const nutrition = element('section', 'nutrition');
  nutrition.setAttribute('aria-labelledby', 'nutrition-title');
  const nutritionHeader = element('div', 'nutrition-header');
  const nutritionTitle = element('h3', '', 'КБЖУ');
  nutritionTitle.id = 'nutrition-title';
  const seal = element('span', 'nutrition-seal', '食');
  seal.lang = 'zh-Hans';
  seal.setAttribute('aria-hidden', 'true');
  nutritionTitle.append(seal);
  nutritionHeader.append(nutritionTitle);
  nutrition.append(nutritionHeader);
  if (product.nutrition) {
    nutritionHeader.append(element('span', '', product.volume ? 'Примерно на 100 мл' : 'Примерно на 100 г'));
    const metrics = element('dl', 'nutrition-metrics');
    const labels = ['Калории', 'Белки', 'Жиры', 'Углеводы'];
    product.nutrition.forEach((value, index) => {
      const metric = element('div', 'nutrition-metric');
      const amount = element('dd');
      amount.append(element('strong', '', formatNumber.format(value)),
        element('span', 'nutrition-unit', index === 0 ? 'ккал' : 'г'));
      metric.append(element('dt', '', labels[index]), amount);
      metrics.append(metric);
    });
    nutrition.append(metrics);
  } else {
    nutrition.append(element('p', 'nutrition-empty', 'Данные для этой позиции пока не указаны.'));
  }

  const description = element('div', 'detail-description');
  description.append(element('h3', '', 'Состав'), element('p', '', product.detail || product.ingredients));
  if (product.allergens) description.append(element('h3', '', 'Аллергены'), element('p', '', product.allergens));
  copy.append(nutrition, description);

  const actions = element('div', 'detail-actions');
  const qty = element('div', 'quantity');
  const minus = button('−', '', 'Уменьшить количество');
  const plus = button('+', '', 'Увеличить количество');
  const count = element('span', '', 1);
  count.setAttribute('aria-live', 'polite');
  const add = button('', 'button primary');
  let amount = 1;
  function update() {
    minus.disabled = amount === 1;
    plus.disabled = amount === 99;
    count.textContent = amount;
    add.textContent = 'В корзину · ' + money(minor(product.price) * amount);
  }
  minus.addEventListener('click', () => { amount--; update(); });
  plus.addEventListener('click', () => { amount++; update(); });
  add.addEventListener('click', () => addProduct(product, amount));
  qty.append(minus, count, plus);
  actions.append(qty, add);
  copy.append(actions);
  contents.replaceChildren(preview, copy);
  $('#product-status').textContent = '';
  update();
  if (!productDialog.open) productDialog.showModal();
}

function syncProductLink() {
  const hash = location.hash;
  const product = hash.startsWith('#dish-') ? productById.get(hash.slice(6)) : null;
  if (product) {
    if (cartDialog.open) cartDialog.close();
    showProduct(product);
  } else if (productDialog.open) productDialog.close();
}

window.addEventListener('hashchange', syncProductLink);
productDialog.addEventListener('close', () => {
  if (productDialog.open) return;
  if (location.hash.startsWith('#dish-')) {
    history.replaceState(null, '', '#menu');
    catalog.scrollIntoView({ behavior: 'instant' });
    $('#catalog-title').focus({ preventScroll: true });
  } else if (focusReturn?.isConnected) {
    focusReturn.focus({ preventScroll: true });
  }
  focusReturn = null;
});

for (const dialog of [productDialog, cartDialog]) {
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  let pointerOnBackdrop = false;
  function outside(event) {
    const rect = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom);
  }
  dialog.addEventListener('pointerdown', event => { pointerOnBackdrop = outside(event); });
  dialog.addEventListener('click', event => {
    if (pointerOnBackdrop && outside(event)) dialog.close();
    pointerOnBackdrop = false;
  });
}

document.addEventListener('click', event => {
  const categoryLink = event.target.closest('[data-catalog]');
  if (categoryLink) {
    renderCatalog(categoryLink.dataset.catalog);
    $('#catalog-title').focus({ preventScroll: true });
  }
  const productTrigger = event.target.closest('[data-product]');
  if (productTrigger) showProduct(productById.get(productTrigger.dataset.product), productTrigger);
  const add = event.target.closest('[data-add]');
  if (add) addProduct(productById.get(add.dataset.add), 1);
});

const selected = [];
const limit = 6;
const minimum = 4;
const setButton = $('#set-buy');
const choices = new Map(products.filter(product => product.builder).map(product => {
  const choice = button('', 'set-choice', 'Добавить в сет «' + product.name + '», ' + money(minor(product.price)));
  const label = element('span');
  label.append(element('strong', '', product.name), element('small', '', money(minor(product.price)) + ' · ' + product.pieces + ' шт.'));
  choice.append(image(product.image), label, element('span', 'choice-plus', '+'));
  choice.addEventListener('click', () => {
    if (selected.length >= limit) return;
    selected.push(product);
    renderSet();
  });
  $('#set-choices').append(choice);
  return [product.id, choice];
}));

const slots = Array.from({ length: limit }, (_, index) => {
  const slot = button('', 'set-slot');
  slot.addEventListener('click', () => {
    const [removed] = selected.splice(index, 1);
    renderSet();
    (selected[index] ? slot : choices.get(removed.id)).focus();
  });
  $('#set-slots').append(slot);
  return slot;
});

function setPrice() {
  const subtotal = selected.reduce((sum, product) => sum + minor(product.price), 0);
  return selected.length >= minimum ? Math.round(subtotal * .9) : subtotal;
}

function renderSet() {
  slots.forEach((slot, index) => {
    const product = selected[index];
    slot.disabled = !product;
    slot.setAttribute('aria-label', product ? 'Убрать из сета «' + product.name + '»' : 'Свободное место');
    slot.replaceChildren(...(product ? [image(product.image), element('span', 'slot-remove', '×')] : []));
  });
  for (const choice of choices.values()) choice.setAttribute('aria-disabled', String(selected.length === limit));
  const pieces = selected.reduce((sum, product) => sum + product.pieces, 0);
  const progress = selected.length + ' из ' + limit + ' порций · ' + pieces + ' шт.';
  $('#set-info').textContent = progress + (selected.length >= minimum ? ' · скидка 10%' :
    ' · до готового сета: ' + (minimum - selected.length));
  $('#set-total').textContent = money(setPrice());
  if (setButton === document.activeElement && selected.length < minimum) choices.values().next().value.focus();
  setButton.disabled = selected.length < minimum;
}

setButton.addEventListener('click', () => {
  if (selected.length < minimum) return;
  const contents = new Map();
  for (const product of selected) contents.set(product, (contents.get(product) || 0) + 1);
  const ordered = [...contents].sort(([a], [b]) => a.id.localeCompare(b.id));
  const variant = ordered.map(([product, count]) => product.name + ' × ' + count).join(', ');
  const pieces = selected.reduce((sum, product) => sum + product.pieces, 0);
  addToCart({ id: 'custom-set', name: 'Свой сет', price: setPrice() / 100, variant, note: pieces + ' шт.' });
  selected.length = 0;
  renderSet();
});

renderCatalog('popular');
renderCart();
renderDelivery();
renderSet();
syncProductLink();
