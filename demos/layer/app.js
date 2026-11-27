import { calculate, decimal } from './calculator.js';

const $ = id => document.getElementById(id);
const money = new Intl.NumberFormat('ru-BY', { maximumFractionDigits: 2 });
const measure = new Intl.NumberFormat('ru-BY', { maximumFractionDigits: 4 });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const materialPlaceholder = 'assets/placeholders/material.svg';
const roomPlaceholder = 'assets/placeholders/room.svg';
const demoMessage = 'Это демонстрационный магазин OldTrueCompany. Реальный заказ недоступен.';
const icons = {
  right: '<path d="m10 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pause: '<path d="M9 6v12m6-12v12"/>',
  play: '<path d="m9 5 11 7-11 7z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  ruler: '<path d="m3 16 13-13 5 5L8 21l-5-5Zm6-6 2 2m2-6 2 2m-2 6 2 2"/>',
  plan: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 13h10v8m0-8V3m0 6h8"/>',
};
let products = [];
let productIndex = new Map();
let categories = new Map();

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = icons[name];
  return svg;
}

function button(label, className, onClick) {
  const element = node('button', className, label);
  element.type = 'button';
  if (onClick) element.addEventListener('click', onClick);
  return element;
}

function setImage(element, path, alt, fallback, onError) {
  element.alt = alt;
  element.onerror = () => {
    element.onerror = null;
    element.src = fallback;
    onError?.();
  };
  element.src = path;
}

function image(path, alt, lazy = true, fallback = materialPlaceholder) {
  const element = node('img');
  if (lazy) element.loading = 'lazy';
  element.decoding = 'async';
  setImage(element, path, alt, fallback);
  return element;
}

function displayPrice(product) {
  return `${money.format(product.priceBYN)} BYN / ${product.unitLabel}`;
}

function assetLabel(asset) {
  if (asset.status === 'missing') return 'Фото готовится';
  if (asset.status === 'illustrative') return 'Иллюстрация материала';
  return asset.label || '';
}

function productCover(product) {
  const { interior, texture } = product.images;
  if (interior.status !== 'missing') return interior;
  if (texture.status !== 'missing') return { ...texture, label: 'Образец материала' };
  return interior;
}

const menuToggle = $('menu-toggle');
function setMenu(open) {
  document.querySelector('.header').classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
$('main-nav').addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.querySelector('.header').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
$('search-trigger').addEventListener('click', () => {
  setMenu(false);
  $('catalog-search').focus({ preventScroll: true });
  $('catalog').scrollIntoView();
});

function initHero(slides) {
  const hero = document.querySelector('.hero');
  const dots = $('hero-dots');
  const photos = $('hero-photos');
  let current = 0;
  let requested = 0;
  let timer;
  let paused = false;
  let hovered = false;
  let touch;
  let ignoreClickUntil = 0;
  const pictures = slides.map((slide, index) => {
    const picture = node('picture');
    const source = node('source');
    source.media = '(max-width: 640px)';
    source.srcset = slide.mobileImage;
    const photo = node('img');
    photo.alt = '';
    photo.width = 2020;
    photo.height = 673;
    photo.fetchPriority = index === 0 ? 'high' : 'low';
    photo.decoding = 'async';
    photo.src = slide.image;
    picture.append(source, photo);
    if (index === 0) picture.classList.add('active');
    photos.append(picture);

    const dot = button('', 'hero-dot', () => show(index, true));
    dot.setAttribute('aria-label', `Слайд ${index + 1} из ${slides.length} · ${slide.label}`);
    dots.append(dot);
    return picture;
  });

  function schedule() {
    clearTimeout(timer);
    if (!paused && !hovered && !reducedMotion.matches && !document.hidden && !hero.contains(document.activeElement)) {
      timer = setTimeout(() => show(current + 1), 6200);
    }
  }

  function update(index) {
    current = index;
    const slide = slides[index];
    $('hero-label').textContent = slide.label;
    $('hero-title').textContent = slide.title;
    $('hero-description').textContent = slide.description;
    $('hero-cta').textContent = slide.cta;
    $('hero-cta').href = slide.target;
    pictures.forEach((picture, i) => picture.classList.toggle('active', i === index));
    Array.from(dots.children).forEach((dot, i) => dot.setAttribute('aria-current', i === index));
  }

  async function show(index, manual = false) {
    clearTimeout(timer);
    const next = (index + slides.length) % slides.length;
    requested = next;
    try {
      await pictures[next].querySelector('img').decode();
    } catch {
      // The text and action remain available if a slide image fails.
    }
    if (requested !== next) return;
    $('hero-copy').setAttribute('aria-live', manual ? 'polite' : 'off');
    update(next);
    schedule();
  }

  $('hero-prev').addEventListener('click', () => show(requested - 1, true));
  $('hero-next').addEventListener('click', () => show(requested + 1, true));
  const pause = $('hero-pause');
  pause.addEventListener('click', () => {
    paused = !paused;
    updatePause();
    schedule();
  });
  function updatePause() {
    pause.setAttribute('aria-pressed', paused || reducedMotion.matches);
    pause.setAttribute('aria-label', reducedMotion.matches ? 'Автопоказ отключён настройкой уменьшения движения'
      : paused ? 'Возобновить автопоказ' : 'Приостановить автопоказ');
    pause.disabled = reducedMotion.matches;
    pause.replaceChildren(icon(paused || reducedMotion.matches ? 'play' : 'pause'));
  }

  $('hero-cta').addEventListener('click', event => {
    if (performance.now() < ignoreClickUntil) {
      event.preventDefault();
      return;
    }
    if (!slides[current].categoryId) return;
    event.preventDefault();
    goToCategory(slides[current].categoryId);
  });
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  hero.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    schedule();
  });
  hero.addEventListener('focusin', schedule);
  hero.addEventListener('focusout', () => setTimeout(schedule, 0));
  hero.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return;
    touch = event.touches[0];
    clearTimeout(timer);
  }, { passive: true });
  hero.addEventListener('touchend', event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      ignoreClickUntil = performance.now() + 350;
      show(requested + (dx < 0 ? 1 : -1), true);
    } else {
      schedule();
    }
  }, { passive: true });
  hero.addEventListener('touchcancel', () => {
    touch = null;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => {
    updatePause();
    schedule();
  });
  update(0);
  updatePause();
  $('hero-tools').hidden = false;
  schedule();
}

const filterForm = $('filters');
const categoryFilter = $('filter-category');
const priceUnit = $('filter-unit');
const priceInput = $('filter-price');
const priceError = $('price-error');
const countFormat = new Intl.PluralRules('ru');
const productCounts = { one: 'покрытие', few: 'покрытия', many: 'покрытий', other: 'покрытия' };
const filterName = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
const units = new Map();
let previousUnit = '';

function appendOption(select, value, label = value) {
  const option = node('option', '', label);
  option.value = value;
  select.append(option);
}

function initCatalog(categoryList) {
  for (const category of categoryList) {
    appendOption(categoryFilter, category.id, category.name);
    const link = node('a', 'category');
    link.href = '#catalog';
    link.append(image(category.image, ''));
    const copy = node('span', 'category-copy', category.name);
    copy.append(icon('right'));
    link.append(copy);
    const label = assetLabel(category);
    if (label) link.append(node('span', 'image-status', label));
    link.addEventListener('click', event => {
      event.preventDefault();
      goToCategory(category.id);
    });
    $('category-grid').append(link);
  }

  const unique = values => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'ru'));
  unique(products.flatMap(product => product.colors.map(color => color.name))).forEach(name => appendOption($('filter-color'), name));
  unique(products.flatMap(product => product.usage)).forEach(name => appendOption($('filter-usage'), name));
  products.forEach(product => units.set(product.unit, product.unitLabel));
  units.forEach((label, unit) => appendOption(priceUnit, unit, `BYN / ${label}`));
  filterForm.addEventListener('submit', event => event.preventDefault());
  filterForm.addEventListener('input', renderCatalog);
  $('filter-reset').addEventListener('click', () => resetFilters(true));
  $('empty-reset').addEventListener('click', () => resetFilters(true));
  renderCatalog();
}

function resetFilters(focus = false) {
  filterForm.reset();
  previousUnit = '';
  renderCatalog();
  if (focus) $('catalog-search').focus({ preventScroll: true });
}

function goToCategory(id) {
  filterForm.reset();
  previousUnit = '';
  categoryFilter.value = id;
  renderCatalog();
  if (location.hash !== '#catalog') history.pushState(null, '', '#catalog');
  $('catalog').focus({ preventScroll: true });
  $('catalog').scrollIntoView();
}

function renderCatalog() {
  if (priceUnit.value !== previousUnit) {
    previousUnit = priceUnit.value;
    priceInput.value = '';
  }

  priceInput.disabled = !previousUnit;
  priceInput.placeholder = previousUnit ? `BYN / ${units.get(previousUnit)}` : 'Выберите единицу';
  const rawPrice = priceInput.value.trim();
  const limit = decimal(rawPrice);
  const invalid = Boolean(rawPrice && (!Number.isFinite(limit) || limit < 0));
  priceInput.setAttribute('aria-invalid', invalid);
  priceError.hidden = !invalid;
  priceError.textContent = invalid ? 'Укажите неотрицательную цену, например 90 или 89,90.' : '';

  const { query, category, color, usage, unit } = Object.fromEntries(new FormData(filterForm));
  const words = filterName(query).split(/\s+/).filter(Boolean);
  const results = products.filter(product => {
    if (category && product.categoryId !== category) return false;
    if (color && !product.colors.some(item => item.name === color)) return false;
    if (usage && !product.usage.includes(usage)) return false;
    if (unit && product.unit !== unit) return false;
    if (unit && rawPrice && !invalid && product.priceBYN > limit) return false;
    const searchable = filterName([product.name, product.description, categories.get(product.categoryId), ...product.colors.map(item => item.name), ...product.usage].join(' '));
    return words.every(word => searchable.includes(word));
  });

  $('catalog-count').textContent = `${results.length} ${productCounts[countFormat.select(results.length)]}`;
  $('filter-reset').hidden = ![query, category, color, usage, unit, rawPrice].some(Boolean);
  $('catalog-empty').hidden = results.length !== 0;
  $('product-grid').replaceChildren(...results.map(productCard));
}

function swatch(color) {
  const dot = node('span', 'swatch-dot');
  dot.style.setProperty('--swatch', color.hex);
  dot.setAttribute('aria-hidden', 'true');
  return dot;
}

function productCard(product) {
  const card = node('article', 'product-card');
  const media = button('', 'product-media', event => openProduct(product, event.currentTarget));
  media.setAttribute('aria-label', `Открыть ${product.name}`);
  const asset = productCover(product);
  const photo = image(asset.path, asset.alt);
  const status = node('span', 'image-status', assetLabel(asset));
  status.hidden = !status.textContent;
  photo.onerror = () => {
    photo.onerror = null;
    photo.src = materialPlaceholder;
    status.textContent = 'Фото готовится';
    status.hidden = false;
  };
  media.append(photo, status);
  const body = node('div', 'product-body');
  body.append(node('p', 'product-category', categories.get(product.categoryId)), node('h3', '', product.name));
  const colors = node('div', 'swatches');
  colors.setAttribute('role', 'img');
  colors.setAttribute('aria-label', `Оттенки · ${product.colors.map(color => color.name).join(', ')}`);
  product.colors.forEach(color => {
    const dot = swatch(color);
    dot.title = color.name;
    colors.append(dot);
  });
  const bottom = node('div', 'product-bottom');
  const details = button('Подробнее', 'button button-outline', event => openProduct(product, event.currentTarget));
  details.setAttribute('aria-label', `Подробнее о ${product.name}`);
  bottom.append(node('p', 'product-price', displayPrice(product)), details);
  body.append(colors, bottom);
  card.append(media, body);
  return card;
}

function selector(container, entries, onSelect) {
  const buttons = entries.map((entry, index) => {
    const control = button(entry.name, 'pill', () => choose(index));
    container.append(control);
    return control;
  });
  function choose(index) {
    buttons.forEach((control, i) => control.setAttribute('aria-pressed', i === index));
    onSelect(entries[index], index);
  }
  choose(0);
}

function initComparison(rooms) {
  const frame = $('compare-frame');
  const before = $('compare-before');
  const after = $('compare-after');
  const note = $('compare-note');
  const range = $('compare-range');
  const updateSplit = () => {
    const split = range.valueAsNumber;
    frame.style.setProperty('--split', `${split}%`);
    range.setAttribute('aria-valuetext', `${100 - split}% с отделкой`);
  };
  range.addEventListener('input', updateSplit);
  updateSplit();

  function dragTo(event) {
    const { left, width } = frame.getBoundingClientRect();
    range.valueAsNumber = Math.round((event.clientX - left) * 100 / width);
    updateSplit();
  }
  frame.addEventListener('pointerdown', event => {
    if (range.disabled || !event.isPrimary || event.button !== 0) return;
    frame.setPointerCapture(event.pointerId);
    dragTo(event);
  });
  frame.addEventListener('pointermove', event => {
    if (!range.disabled && frame.hasPointerCapture(event.pointerId)) dragTo(event);
  });

  let beforeFailed = false;
  let afterFailed = false;
  let sceneNote = '';
  function updateNote() {
    const unavailable = beforeFailed || afterFailed;
    frame.classList.toggle('compare-unavailable', unavailable);
    range.disabled = unavailable;
    note.textContent = unavailable ? 'Вид комнаты временно недоступен.' : sceneNote;
    note.hidden = !note.textContent;
  }

  before.addEventListener('load', () => {
    if (before.naturalWidth && before.naturalHeight) {
      frame.style.aspectRatio = `${before.naturalWidth} / ${before.naturalHeight}`;
    }
  });
  const finishes = $('compare-finishes');
  selector($('compare-rooms'), rooms, room => {
    beforeFailed = false;
    range.value = 50;
    updateSplit();
    setImage(before, room.before.path, `${room.name} до отделки`, roomPlaceholder, () => {
      beforeFailed = true;
      updateNote();
    });
    finishes.replaceChildren();
    selector(finishes, room.options, finish => {
      const isPhoto = room.before.status === 'ready' && finish.after.status === 'ready';
      sceneNote = isPhoto ? room.note || '' : 'Схематичная демонстрация, фото готовятся.';
      afterFailed = false;
      setImage(after, finish.after.path, `${room.name} · ${finish.name}`, roomPlaceholder, () => {
        afterFailed = true;
        updateNote();
      });
      updateNote();
    });
  });
}

function initInteriors(scenes) {
  const photo = $('interior-image');
  const frame = $('interior-frame');
  const points = $('interior-points');
  const list = $('interior-products');
  const note = $('interior-note');
  photo.addEventListener('load', () => {
    if (photo.naturalWidth && photo.naturalHeight) {
      frame.style.aspectRatio = `${photo.naturalWidth} / ${photo.naturalHeight}`;
    }
  });
  selector($('interior-rooms'), scenes, scene => {
    points.replaceChildren();
    list.replaceChildren();
    note.textContent = scene.image.status === 'ready' ? scene.note || '' : 'Схема интерьера, фото готовится.';
    note.hidden = !note.textContent;
    setImage(photo, scene.image.path, scene.name, roomPlaceholder, () => {
      points.hidden = true;
      note.hidden = false;
      note.textContent = 'Изображение комнаты временно недоступно. Материалы доступны в списке.';
    });
    points.hidden = false;

    scene.hotspots.forEach(dot => {
      const product = productIndex.get(dot.productId);
      const spot = button('', 'circle-button hotspot', event => openProduct(product, event.currentTarget));
      spot.style.left = `${dot.xPercent}%`;
      spot.style.top = `${dot.yPercent}%`;
      spot.title = `${product.name} · ${displayPrice(product)}`;
      spot.setAttribute('aria-label', `Открыть ${product.name}, ${displayPrice(product)}`);
      spot.append(icon('plus'));
      points.append(spot);

      const item = button('', 'interior-product', event => openProduct(product, event.currentTarget));
      const asset = productCover(product);
      const text = node('span');
      text.append(node('strong', '', product.name), node('small', '', displayPrice(product)));
      item.append(image(asset.path, ''), text, icon('right'));
      list.append(item);
    });
  });
}

function initServices(services) {
  for (const service of services) {
    const card = node('article', 'service-card');
    const action = button(service.cta, 'button button-outline', event => {
      openNotice('Демонстрационная услуга', demoMessage, event.currentTarget);
    });
    card.append(icon(service.icon), node('h3', '', service.title), node('p', '', service.description), action);
    $('service-grid').append(card);
  }
}

function initInstagram(posts) {
  const rail = $('instagram-rail');
  for (const post of posts) {
    const figure = node('figure');
    figure.append(image(post.image, ''), node('figcaption', '', post.caption));
    rail.append(figure);
  }
  const previous = $('ig-prev');
  const next = $('ig-next');
  const controls = previous.parentElement;
  function update() {
    const end = rail.scrollWidth - rail.clientWidth;
    controls.hidden = end <= 2;
    previous.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= end - 2;
  }
  function shift(direction) {
    const distance = rail.firstElementChild.offsetWidth + 12;
    rail.scrollBy({ left: direction * distance, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  previous.addEventListener('click', () => shift(-1));
  next.addEventListener('click', () => shift(1));
  rail.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(rail);
  update();
}

const dialog = $('dialog');
const dialogContent = $('dialog-content');
const closeDialog = $('dialog-close');
const dialogHistory = [];
let initialFocus = null;
let outsidePointer = false;

function showDialog(view, content, trigger) {
  if (dialog.open) {
    dialogHistory.push({ view: dialog.dataset.view, content: dialogContent.firstElementChild, trigger, scroll: dialogContent.scrollTop });
  } else {
    initialFocus = trigger;
  }
  dialog.dataset.view = view;
  dialogContent.replaceChildren(content);
  if (!dialog.open) {
    document.body.classList.add('dialog-open');
    dialog.showModal();
  }
  dialogContent.scrollTop = 0;
  $('dialog-title').focus({ preventScroll: true });
}

function backDialog() {
  const previous = dialogHistory.pop();
  if (!previous) {
    dismissDialog();
    return;
  }
  dialog.dataset.view = previous.view;
  dialogContent.replaceChildren(previous.content);
  dialogContent.scrollTop = previous.scroll;
  previous.trigger?.focus({ preventScroll: true });
}

function dismissDialog() {
  if (!dialog.open) return;
  dialog.close();
  document.body.classList.remove('dialog-open');
  dialogHistory.length = 0;
  dialogContent.replaceChildren();
  const restoreFocus = initialFocus;
  initialFocus = null;
  restoreFocus?.focus({ preventScroll: true });
}

closeDialog.addEventListener('click', dismissDialog);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  dismissDialog();
});

function outside(event) {
  if (event.target !== dialog) return false;
  const bounds = dialog.getBoundingClientRect();
  return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
}
dialog.addEventListener('pointerdown', event => { outsidePointer = outside(event); });
dialog.addEventListener('click', event => {
  if (outsidePointer && outside(event)) dismissDialog();
  outsidePointer = false;
});

dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const focusable = [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href]')]
    .filter(control => control.getClientRects().length);
  const first = focusable[0];
  const last = focusable.at(-1);
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === $('dialog-title'))) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first?.focus();
  }
});

function dialogTitle(label) {
  const title = node('h2', '', label);
  title.id = 'dialog-title';
  title.tabIndex = -1;
  return title;
}

function openNotice(title, message, trigger) {
  const content = node('div', 'notice-panel');
  content.append(dialogTitle(title), node('p', '', message), button('Понятно', 'button button-dark', backDialog));
  showDialog('notice', content, trigger);
}

function rows(entries) {
  const list = node('dl', 'specs');
  for (const [label, value] of entries) {
    const row = node('div');
    row.append(node('dt', '', label), node('dd', '', value));
    list.append(row);
  }
  return list;
}

function buildGallery(product) {
  const gallery = node('div', 'gallery');
  const featured = productCover(product);
  const { interior, texture, additional } = product.images;
  const candidates = [featured, { ...interior, purpose: 'Интерьер' }, { ...texture, purpose: 'Фактура' }, ...additional.map((asset, index) => {
    if (typeof asset === 'string') return { path: asset, alt: `${product.name} · интерьер ${index + 2}`, status: 'ready' };
    return asset;
  })];
  const uniqueAssets = new Map();
  candidates.forEach(asset => {
    const key = asset.status === 'missing' ? `${asset.path}:${asset.alt}` : asset.path;
    if (!uniqueAssets.has(key)) uniqueAssets.set(key, asset);
  });
  const assets = [...uniqueAssets.values()];
  const figure = node('figure', 'gallery-figure');
  const photo = node('img');
  const caption = node('figcaption', 'image-status');
  figure.append(photo, caption);
  gallery.append(figure);
  const thumbs = node('div', 'gallery-thumbs');
  thumbs.setAttribute('role', 'group');
  thumbs.setAttribute('aria-label', 'Галерея материала');
  const note = node('p', 'gallery-note');
  const choices = assets.map(asset => {
    const control = button('', '');
    control.setAttribute('aria-label', asset.purpose ? `${asset.purpose} · ${asset.alt}` : asset.alt);
    control.title = control.getAttribute('aria-label');
    control.append(image(asset.path, '', false));
    control.addEventListener('click', () => select(asset));
    thumbs.append(control);
    return control;
  });
  if (assets.length > 1) gallery.append(thumbs);
  gallery.append(note);
  function select(asset) {
    caption.textContent = assetLabel(asset);
    caption.hidden = !caption.textContent;
    note.textContent = asset.note || '';
    note.hidden = !note.textContent;
    setImage(photo, asset.path, asset.alt, materialPlaceholder, () => {
      caption.textContent = 'Фото готовится';
      caption.hidden = false;
    });
    choices.forEach((control, index) => control.setAttribute('aria-pressed', assets[index] === asset));
  }
  select(assets[0]);
  return gallery;
}

function openProduct(product, trigger) {
  const content = node('div', 'product-dialog');
  const details = node('div', 'product-details');
  const colorLabel = node('p', 'color-label');
  colorLabel.setAttribute('aria-live', 'polite');
  const colors = node('div', 'swatches');
  colors.setAttribute('role', 'group');
  colors.setAttribute('aria-label', 'Оттенки');
  const choices = product.colors.map(color => {
    const control = button('', 'swatch', () => selectColor(color));
    control.setAttribute('aria-label', color.name);
    control.title = color.name;
    control.append(swatch(color));
    colors.append(control);
    return control;
  });
  function selectColor(color) {
    colorLabel.textContent = `Оттенок · ${color.name}`;
    choices.forEach((control, index) => control.setAttribute('aria-pressed', product.colors[index] === color));
  }
  selectColor(product.colors[0]);
  const specs = rows([
    ...Object.entries(product.specifications),
    ['Единица продажи', product.unitLabel],
    ['Назначение', product.usage.join(', ')],
  ]);
  const actions = node('div', 'dialog-actions');
  actions.append(
    button('Рассчитать количество', 'button button-outline', event => openCalculator(product, event.currentTarget, true)),
    button('Купить', 'button button-dark', event => openNotice('Покупка в демомагазине', demoMessage, event.currentTarget)),
  );
  details.append(
    node('p', 'product-category', categories.get(product.categoryId)),
    dialogTitle(product.name),
    node('p', 'product-price', displayPrice(product)),
    node('p', '', product.description),
    colorLabel,
    colors,
    node('p', 'small-note', 'Свотчи показывают примерный цвет. При выборе оттенка фотография остаётся прежней.'),
    specs,
    node('p', 'small-note', product.priceNote),
    actions,
  );
  content.append(buildGallery(product), details);
  showDialog('product', content, trigger);
}

const modeLabels = {
  area: 'Площадь и упаковки',
  mass: 'Расход и фасовка',
  roll: 'Полосы и рулоны',
  linear: 'Длина и планки',
};
const modeNotes = {
  area: 'Закупочная площадь округляется до целых упаковок.',
  mass: 'Закупочная масса округляется до целых упаковок с учётом расхода на м².',
  roll: 'Одна стена и полные вертикальные полосы. Расчёт учитывает прямой раппорт и подрезку. Проёмы не вычитаются.',
  linear: 'Введите суммарную длину профилей. На сложный раскрой, углы и остатки могут понадобиться дополнительные планки.',
};

function calcRows(product, result, reserve) {
  const d = result.details;
  const fmt = (value, unit) => `${measure.format(value)} ${unit}`;
  const area = [['Площадь без проёмов', fmt(d.area, 'м²')], ['Площадь с запасом', fmt(d.areaWithReserve, 'м²')]];
  const specifics = {
    area: () => [...area, ['В одной упаковке', fmt(d.packAreaM2, 'м²')]],
    mass: () => [...area, ['Масса с запасом', fmt(d.mass, 'кг')], ['В одной упаковке', fmt(d.packKg, 'кг')]],
    roll: () => [
      ['Ширина стены', fmt(d.width, 'м')],
      ['Ширина с запасом', fmt(d.widthWithReserve, 'м')],
      ['Всего полос', measure.format(d.strips)],
      ['Длина полосы', fmt(d.stripLength, 'м')],
      ['Полос с рулона', measure.format(d.stripsPerRoll)],
    ],
    linear: () => [
      ['Исходная длина', fmt(d.length, 'м')],
      ['Длина с запасом', fmt(d.required, 'м')],
      ['Длина планки', fmt(d.pieceLengthM, 'м')],
    ],
  };
  const type = product.calculation.type;
  return [
    ['Запас', fmt(reserve, '%')],
    ...specifics[type](),
    [result.unitLabel, measure.format(result.units)],
    ...(type === 'roll' ? [] : [['Закупочный объём', fmt(result.quantity, product.unitLabel)]]),
  ];
}

function openCalculator(selected, trigger, canReturn = false) {
  const content = node('div', 'calc-panel');
  const grid = node('div', 'calc-grid');
  const form = node('form', 'calc-form');
  form.noValidate = true;
  const select = node('select');
  select.name = 'product';
  for (const product of products) appendOption(select, product.id, `${product.name} · ${displayPrice(product)}`);
  select.value = selected.id;
  const label = node('label', '', 'Материал');
  label.append(select);
  const fields = node('div', 'calc-fields');
  const mode = node('p', 'control-label');
  const hint = node('p', 'small-note');
  let values = {};
  let active = selected;
  function field(name, text, initial = '') {
    const label = node('label', '', text);
    const input = node('input');
    input.type = 'text';
    input.name = name;
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.maxLength = 32;
    input.value = values[name] ?? initial;
    label.append(input);
    return label;
  }
  function refreshFields() {
    const { type } = active.calculation;
    fields.replaceChildren();
    if (type === 'linear') {
      fields.append(field('length', 'Длина профилей, м'));
    } else {
      fields.append(field('width', 'Ширина стены, м'), field('height', 'Высота стены, м'));
      if (type !== 'roll') fields.append(field('openings', 'Площадь проёмов, м²', '0'));
    }
    fields.append(field('reserve', 'Запас, %', '10'));
    mode.textContent = modeLabels[type];
    hint.textContent = modeNotes[type];
  }

  const resultPanel = node('div', 'calc-result');
  const resultLive = node('div');
  resultLive.setAttribute('aria-live', 'polite');
  const buy = button('Купить', 'button button-dark', event => openNotice('Покупка в демомагазине', demoMessage, event.currentTarget));
  buy.hidden = true;
  resultPanel.append(node('h3', '', 'Расчёт материала'), resultLive, buy);
  function resultMessage(message, error = false) {
    resultLive.replaceChildren(node('p', error ? 'field-error' : 'small-note', message));
    buy.hidden = true;
  }
  function collect() {
    values = { ...values, ...Object.fromEntries(new FormData(form)) };
  }
  select.addEventListener('change', () => {
    collect();
    active = productIndex.get(select.value);
    refreshFields();
    resultMessage('Введите размеры и нажмите «Рассчитать».');
  });
  fields.addEventListener('input', () => {
    if (!buy.hidden || resultLive.querySelector('.field-error')) resultMessage('Нажмите «Рассчитать», чтобы обновить результат.');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    collect();
    const result = calculate(active, values);
    if (result.error) {
      resultMessage(result.error, true);
      return;
    }
    resultLive.replaceChildren(
      rows(calcRows(active, result, decimal(values.reserve))),
      node('p', 'calc-total', `${money.format(result.total)} BYN`),
      node('p', 'small-note', 'Предварительная стоимость материала. Монтаж, доставка и подготовка стен считаются отдельно.'),
    );
    buy.hidden = false;
  });
  const actions = node('div', 'dialog-actions');
  const submit = node('button', 'button button-dark', 'Рассчитать');
  submit.type = 'submit';
  actions.append(submit);
  if (canReturn) actions.append(button('К товару', 'button button-outline', backDialog));
  form.append(label, mode, fields, hint, actions);
  refreshFields();
  resultMessage('Введите размеры и нажмите «Рассчитать».');
  grid.append(form, resultPanel);
  content.append(dialogTitle('Калькулятор материалов'), grid);
  showDialog('calculator', content, trigger);
}

async function fetchData(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Не удалось загрузить ${path}`);
  return response.json();
}

async function start() {
  const [catalog, site] = await Promise.all([fetchData('products.json'), fetchData('site-content.json')]);
  products = catalog.products;
  productIndex = new Map(products.map(product => [product.id, product]));
  categories = new Map(site.categories.map(category => [category.id, category.name]));
  initCatalog(site.categories);
  initHero(site.hero);
  initComparison(site.comparison);
  initInteriors(site.interiors);
  initServices(site.services);
  initInstagram(site.instagram);
  $('open-calculator').addEventListener('click', event => {
    openCalculator(productIndex.get('nordic-oak') || products[0], event.currentTarget);
  });
}

start().catch(error => {
  console.error(error);
  const message = $('load-error');
  message.hidden = false;
  message.textContent = 'Каталог не загрузился. Откройте страницу через локальный HTTP-сервер и обновите её.';
});
