import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { type RailSelection } from './product-rail-gallery';
import { angleLabels, angles, labels, priceLabel, productPhoto, type Angle, type Product } from './products';

const demoNotice = 'Это демонстрационный макет интернет-магазина, разработанный веб-студией OldTrueCompany. Оформление заказа недоступно';

type ProductDialogProps = {
  product: Product;
  trigger: HTMLButtonElement | null;
  rail?: RailSelection;
  onClose: () => void;
};

export function ProductDialog({ product, trigger, rail, onClose }: ProductDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const buyNotice = useRef<HTMLDivElement>(null);
  const outsidePress = useRef(false);
  const [angle, setAngle] = useState<Angle>('front');
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState<string>();
  const [notice, setNotice] = useState(false);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;

    node.showModal();
    close.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const source = rail?.source;
    const image = figure.current;
    let lift: Animation | undefined;
    if (rail && source?.width && image && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const destination = image.getBoundingClientRect();
      const scale = source.height / destination.height;
      const dx = source.left + source.width / 2 - (destination.left + destination.width / 2);
      const dy = source.top - destination.top;
      const rise = Math.min(90, Math.abs(dy) * 0.25 + 30);
      rail.setLifted(true);
      lift = image.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        {
          transform: `translate(${dx * 0.4}px, ${dy * 0.4 - rise}px) scale(${(scale + 1) / 2 * 1.03}) rotate(${dx > 0 ? -2.5 : 2.5}deg)`,
          offset: 0.5,
        },
        { transform: 'none' },
      ], { duration: 760, easing: 'cubic-bezier(.25,.72,.3,1)' });
    }

    return () => {
      lift?.cancel();
      if (lift) rail?.setLifted(false);
      document.body.style.overflow = previousOverflow;
      node.close();
      // The rail updates the hidden hanger in the same commit as dialog cleanup.
      requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
    };
  }, [rail, trigger]);

  useLayoutEffect(() => {
    if (notice) buyNotice.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [notice]);

  function stepPhoto(direction: -1 | 1) {
    setAngle((current) => angles[(angles.indexOf(current) + angles.length + direction) % angles.length]);
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
      return;
    }

    if (event.key !== 'Tab') return;
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const boundary = event.shiftKey ? first : last;
    if (document.activeElement === boundary) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  const preview = productPhoto(product, angle, color, 'detail');

  return (
    <dialog
      ref={dialog}
      className="product-dialog"
      aria-labelledby="product-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={handleKey}
      onPointerDown={(event) => { outsidePress.current = event.target === event.currentTarget; }}
      onClick={(event) => { if (outsidePress.current && event.target === event.currentTarget) onClose(); }}
    >
      <div className="product-dialog__layout">
        <button type="button" className="dialog-close" aria-label="Закрыть" ref={close} onClick={onClose}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>

        <div className="product-gallery" role="group" aria-label="Фотографии товара" data-backdrop={product.backdrop}>
          <div className="product-gallery__main">
            <div className="product-gallery__figure" ref={figure}>
              <img key={preview} src={preview} width="880" height="1364" alt={`${product.name} — ${angleLabels[angle].toLowerCase()}`} />
            </div>
            <button type="button" className="gallery-step gallery-step--prev" aria-label="Предыдущий ракурс" onClick={() => stepPhoto(-1)}>
              <span aria-hidden="true" />
            </button>
            <button type="button" className="gallery-step gallery-step--next" aria-label="Следующий ракурс" onClick={() => stepPhoto(1)}>
              <span aria-hidden="true" />
            </button>
          </div>
          <p className="sr-only" aria-live="polite">{angleLabels[angle]}, {angles.indexOf(angle) + 1} из {angles.length}</p>
          <div className="product-gallery__thumbs" role="group" aria-label="Ракурс фотографии">
            {angles.map((view) => (
              <button type="button" key={view} aria-label={angleLabels[view]} aria-pressed={angle === view} onClick={() => setAngle(view)}>
                <img src={productPhoto(product, view, color)} alt="" width="440" height="682" />
              </button>
            ))}
          </div>
        </div>

        <div className="product-detail">
          <p className="eyebrow">{labels[product.gender]} / COLLECTION 01</p>
          <h2 className="display-title" id="product-title">{product.name}</h2>
          <p className="product-detail__price">{priceLabel(product.price)}</p>
          <p className="product-detail__description">{product.description}</p>

          <fieldset>
            <legend>Цвет <span>{color.name}</span></legend>
            <div className="color-options">
              {product.colors.map((option) => (
                <button type="button" key={option.name} aria-label={option.name} aria-pressed={color === option} title={option.name} onClick={() => setColor(option)}>
                  <span className="swatch" style={{ backgroundColor: option.hex }} />
                </button>
              ))}
            </div>
            {color !== product.colors[0] && !color.photos && <p className="color-note">На фото — {product.colors[0].name.toLowerCase()} цвет.</p>}
          </fieldset>

          <fieldset>
            <legend>Размер</legend>
            <div className="size-options">
              {product.sizes.map((option) => (
                <button type="button" key={option} aria-pressed={size === option} onClick={() => setSize(option)}>{option}</button>
              ))}
            </div>
          </fieldset>

          <div className="product-detail__material">
            <h3>Состав</h3>
            <p>{product.composition}</p>
          </div>

          <button type="button" className="buy-button" onClick={() => setNotice(true)}>Купить</button>
          <div className="buy-notice" ref={buyNotice} role="status">{notice && <p>{demoNotice}</p>}</div>
        </div>
      </div>
    </dialog>
  );
}
