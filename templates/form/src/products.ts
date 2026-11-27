import type { RailGarment, GarmentKind } from './product-rail-gallery';

export type Gender = 'men' | 'women';
export type Filter = Gender | 'all';
export type Angle = 'front' | 'back' | 'side';

type Color = {
  name: string;
  hex: string;
  photos?: string;
};

export type Product = {
  id: string;
  name: string;
  gender: Gender;
  price: number;
  description: string;
  composition: string;
  sizes: readonly string[];
  colors: readonly [Color, ...Color[]];
  backdrop: 'cream' | 'stone' | 'fog' | 'olive';
  railKind?: GarmentKind;
};

const ivory = { name: 'Молочный', hex: '#e1d9ca' };
const oat = { name: 'Овсяный', hex: '#b5a28b' };
const olive = { name: 'Оливковый', hex: '#686a52' };
const sky = { name: 'Дымчато-голубой', hex: '#a0aeb4' };
const graphite = { name: 'Графитовый', hex: '#3e403d' };
const sand = { name: 'Песочный', hex: '#c0aa89' };
const slate = { name: 'Сланцевый', hex: '#444e5a' };
const taupe = { name: 'Серо-коричневый', hex: '#807264' };
const blue = { name: 'Серо-синий', hex: '#6e8593' };
const menSizes = ['S', 'M', 'L', 'XL'];
const womenSizes = ['XS', 'S', 'M', 'L'];
const trouserSizes = ['42', '44', '46', '48', '50'];

export const products: readonly Product[] = [
  {
    id: 'heavy-tee', name: 'Плотная футболка', gender: 'men', price: 89,
    description: 'Прямой крой, мягкий ворот и плотный хлопковый трикотаж. Футболка держит форму и свободно ложится по фигуре.',
    composition: '100% хлопок', sizes: menSizes, colors: [ivory, { ...graphite, photos: 'heavy-tee-graphite' }, olive], backdrop: 'stone', railKind: 'tee',
  },
  {
    id: 'merino-knit', name: 'Джемпер из мериноса', gender: 'women', price: 249,
    description: 'Тонкий меланжевый трикотаж из мериносовой шерсти. Мягкая линия плеча и эластичные манжеты.',
    composition: '100% шерсть мериноса', sizes: womenSizes, colors: [oat, { ...ivory, photos: 'merino-knit-ivory' }], backdrop: 'cream', railKind: 'knit',
  },
  {
    id: 'utility-jacket', name: 'Куртка из твила', gender: 'men', price: 329,
    description: 'Хлопковая куртка прямого силуэта с накладными карманами. Свободная посадка позволяет надеть её поверх джемпера.',
    composition: '100% хлопок', sizes: menSizes, colors: [olive, { ...graphite, photos: 'utility-jacket-graphite' }], backdrop: 'olive', railKind: 'jacket',
  },
  {
    id: 'oxford-shirt', name: 'Рубашка Oxford', gender: 'women', price: 159,
    description: 'Свободная рубашка из фактурного оксфорда с нагрудным карманом и мягким отложным воротником.',
    composition: '100% хлопок', sizes: womenSizes, colors: [sky, ivory], backdrop: 'fog', railKind: 'shirt',
  },
  {
    id: 'fleece-hoodie', name: 'Худи из футера', gender: 'men', price: 189,
    description: 'Плотный футер с мягкой изнанкой, объёмным капюшоном и карманом-кенгуру.',
    composition: '85% хлопок, 15% полиэстер', sizes: menSizes, colors: [graphite, slate], backdrop: 'fog', railKind: 'hoodie',
  },
  {
    id: 'wool-cardigan', name: 'Шерстяной кардиган', gender: 'women', price: 269,
    description: 'Фактурная вязка, V-образный вырез и пуговицы в тон. Кардиган мягко держит форму благодаря плотной резинке.',
    composition: '80% шерсть, 20% полиамид', sizes: womenSizes, colors: [sand, taupe, ivory], backdrop: 'stone', railKind: 'knit',
  },
  {
    id: 'loop-sweat', name: 'Свитшот из хлопка', gender: 'men', price: 149,
    description: 'Прямой силуэт с круглым вырезом. Хлопковый футер с петельчатой изнанкой приятно прилегает к телу.',
    composition: '100% хлопок', sizes: menSizes, colors: [slate, graphite], backdrop: 'cream', railKind: 'knit',
  },
  {
    id: 'crop-jacket', name: 'Укороченная куртка', gender: 'women', price: 299,
    description: 'Короткая куртка из матового твила с двумя карманами. Длина хорошо сочетается с брюками с высокой посадкой.',
    composition: '98% хлопок, 2% эластан', sizes: womenSizes, colors: [taupe, olive], backdrop: 'olive', railKind: 'jacket',
  },
  {
    id: 'straight-trousers', name: 'Прямые брюки', gender: 'men', price: 219,
    description: 'Прямые брюки средней посадки с аккуратной стрелкой. Шерстяная ткань сохраняет чёткую линию силуэта.',
    composition: '55% шерсть, 43% полиэстер, 2% эластан', sizes: trouserSizes, colors: [graphite, slate], backdrop: 'stone',
  },
  {
    id: 'wide-trousers', name: 'Широкие брюки', gender: 'women', price: 229,
    description: 'Широкие брюки с высокой талией и защипами спереди. Мягкая ткань свободно движется при ходьбе.',
    composition: '60% шерсть, 38% вискоза, 2% эластан', sizes: trouserSizes, colors: [taupe, graphite], backdrop: 'cream',
  },
  {
    id: 'relaxed-shirt', name: 'Рубашка свободного кроя', gender: 'men', price: 169,
    description: 'Спущенное плечо, воротник на пуговицах и мягкий хлопковый оксфорд. Можно носить поверх футболки.',
    composition: '100% хлопок', sizes: menSizes, colors: [blue, ivory], backdrop: 'fog',
  },
  {
    id: 'relaxed-tee', name: 'Футболка свободного кроя', gender: 'women', price: 79,
    description: 'Свободная футболка из мягкого плотного трикотажа со слегка удлинённым рукавом.',
    composition: '100% хлопок', sizes: womenSizes, colors: [olive, ivory], backdrop: 'olive',
  },
];

export const labels: Record<Filter, string> = { all: 'Все', men: 'Мужское', women: 'Женское' };
export const angleLabels: Record<Angle, string> = { front: 'Спереди', back: 'Сзади', side: 'Сбоку' };
export const angles: Angle[] = ['front', 'back', 'side'];

export function priceLabel(price: number) {
  return `${price}\u00a0BYN`;
}

export function productPhoto(product: Product, angle: Angle, color: Color = product.colors[0], format: 'compact' | 'detail' = 'compact') {
  const directory = format === 'detail' ? './media/detail/' : './media/';
  return `${directory}${color.photos ?? product.id}-${angle}.webp`;
}

export const railItems: RailGarment[] = products
  .filter((product) => product.railKind)
  .map((product) => ({
    id: product.id,
    name: product.name,
    kind: product.railKind,
    color: product.colors[0].hex,
    image: productPhoto(product, 'front'),
    backImage: productPhoto(product, 'back'),
    sideImage: productPhoto(product, 'side'),
  }));
