import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ClothingRailHero, { type RailSelection } from './product-rail-gallery';
import { ProductDialog } from './product-dialog';
import { labels, priceLabel, productPhoto, products, railItems, type Filter, type Gender, type Product } from './products';
import './style.css';

type OpenProduct = {
  product: Product;
  trigger: HTMLButtonElement | null;
  rail?: RailSelection;
};

const filters: Filter[] = ['all', 'men', 'women'];
const genderLinks: Gender[] = ['men', 'women'];
const railLabels = { front: 'Спереди', back: 'Сзади', close: 'Закрыть', show: 'Показать' };

function Shop() {
  const [filter, setFilter] = useState<Filter>('all');
  const [opened, setOpened] = useState<OpenProduct | null>(null);
  const [overHero, setOverHero] = useState(true);
  const hero = useRef<HTMLElement>(null);

  useEffect(() => {
    const heroElement = hero.current;
    if (!heroElement) return;

    const headerObserver = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting), {
      rootMargin: '-78px 0px 0px',
    });
    headerObserver.observe(heroElement);

    const revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('has-entered');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));

    return () => {
      headerObserver.disconnect();
      revealObserver.disconnect();
    };
  }, []);

  const close = useCallback(() => setOpened(null), []);
  const openFromRail = useCallback((id: string, rail: RailSelection) => {
    const product = products.find((item) => item.id === id);
    if (product) setOpened({ product, trigger: rail.trigger, rail });
  }, []);

  const visibleProducts = products.filter((product) => filter === 'all' || product.gender === filter);

  return (
    <>
      <header className="shop-header" data-over-hero={overHero}>
        <a className="wordmark" href="#top" aria-label="FORM. На главную">FORM<span>.</span></a>
        <nav aria-label="Коллекция">
          {genderLinks.map((gender) => (
            <a key={gender} href="#catalog" onClick={() => setFilter(gender)}>{labels[gender]}</a>
          ))}
        </nav>
      </header>

      <main id="top">
        <section className="hero" ref={hero} aria-labelledby="hero-title">
          <img className="hero__photo" src="./media/hero.webp" alt="Мужской и женский образы FORM. на фоне бетонной галереи" width="1536" height="1024" fetchPriority="high" />
          <div className="hero__shade" aria-hidden="true" />
          <div className="hero__content">
            <p className="eyebrow">FORM. COLLECTION / 01</p>
            <h1 id="hero-title">Одежда<br />вне времени</h1>
            <a className="hero__cta" href="#collection">Смотреть коллекцию</a>
          </div>
          <a className="hero__scroll" href="#collection" aria-label="Прокрутить к коллекции"><span /></a>
        </section>

        <section id="collection" className="collection" aria-labelledby="collection-title">
          <div className="collection__heading" data-reveal>
            <h2 className="display-title" id="collection-title">Коллекция 01</h2>
            <p>Рассмотрите каждую деталь</p>
          </div>
          <p className="collection__hint" id="rail-hint">
            <span className="collection__mouse">Перетаскивайте вещи по стойке. Нажмите на вещь, чтобы открыть карточку.</span>
            <span className="collection__touch">Листайте стойку. Коснитесь вещи, чтобы повернуть её, и коснитесь снова, чтобы открыть карточку.</span>
          </p>
          <ClothingRailHero
            className="form-rail"
            aria-describedby="rail-hint"
            stageLabel="Витрина коллекции"
            items={railItems}
            labels={railLabels}
            caption="Выберите вещь на стойке"
            autoplay
            interval={3800}
            hanger="hook"
            onProductSelect={openFromRail}
          />
        </section>

        <section className="catalog shell" id="catalog" aria-labelledby="catalog-title">
          <div className="catalog__head" data-reveal>
            <h2 className="display-title" id="catalog-title">Каталог</h2>
            <div className="filters" role="group" aria-label="Фильтр каталога">
              {filters.map((option) => (
                <button type="button" key={option} aria-pressed={filter === option} onClick={() => setFilter(option)}>
                  {labels[option]}
                </button>
              ))}
            </div>
          </div>
          <p className="sr-only" role="status">Товаров в каталоге: {visibleProducts.length}</p>
          <ul className="product-grid" data-reveal>
            {visibleProducts.map((product) => (
              <li className="product-card" key={product.id}>
                <button type="button" aria-haspopup="dialog" aria-label={`${product.name}, ${priceLabel(product.price)}`} onClick={(event) => setOpened({ product, trigger: event.currentTarget })}>
                  <span className="product-card__photo" data-backdrop={product.backdrop}>
                    <img src={productPhoto(product, 'front')} alt="" width="440" height="682" loading="lazy" decoding="async" />
                    <img src={productPhoto(product, 'back')} alt="" width="440" height="682" loading="lazy" decoding="async" className="product-card__reverse" />
                    <span className="product-card__plus" aria-hidden="true">+</span>
                  </span>
                  <span className="product-card__info">
                    <span className="product-card__name">{product.name}</span>
                    <span className="product-card__price">{priceLabel(product.price)}</span>
                  </span>
                </button>
                <ul className="product-card__colors" aria-label="Доступные цвета">
                  {product.colors.map((color) => (
                    <li key={color.name}><span className="swatch" title={color.name} style={{ backgroundColor: color.hex }} /><span className="sr-only">{color.name}</span></li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="footer">
        <div className="footer__content shell">
          <div>
            <a className="wordmark" href="#top" aria-label="FORM. В начало страницы">FORM<span>.</span></a>
            <p className="footer__line">Вещи на каждый день.</p>
          </div>
          <nav aria-label="Разделы каталога">
            {genderLinks.map((gender) => (
              <a key={gender} href="#catalog" onClick={() => setFilter(gender)}>{labels[gender]}</a>
            ))}
          </nav>
          <div className="footer__studio">
            <p>Демонстрационный проект OldTrueCompany</p>
            <a href="../../index.html#works">Вернуться на сайт OldTrueCompany</a>
          </div>
          <p className="footer__credit">Витрина <a href="https://dev.21st.dev/@dhxwhy/components/product-rail-gallery">Product Rail Gallery</a> от DHxWhy</p>
        </div>
      </footer>

      {opened && <ProductDialog key={opened.product.id} {...opened} onClose={close} />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Shop />);
