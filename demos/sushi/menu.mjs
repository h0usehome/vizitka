export const categories = [
  { id: 'rolls', name: 'Роллы' },
  { id: 'sets', name: 'Сеты' },
  { id: 'baked', name: 'Запечённые роллы' },
  { id: 'tempura', name: 'Темпура' },
  { id: 'sushi', name: 'Суши' },
  { id: 'drinks', name: 'Напитки' },
];

// Approximate nutrition per 100 g or 100 ml: kcal, protein, fat, carbohydrates.
export const products = [
  {
    id: 'philadelphia', category: 'rolls', name: 'Филадельфия', price: 32, weight: 240, pieces: 8,
    image: 'philadelphia-v2.webp', ingredients: 'Лосось, сливочный сыр, огурец',
    detail: 'Рис для суши, лосось, сливочный сыр, огурец, нори. Подаём холодным.',
    allergens: 'Рыба, молоко. В соевом соусе есть соя и пшеница.',
    nutrition: [180, 9, 8, 18], popular: true, builder: true,
  },
  {
    id: 'california', category: 'rolls', name: 'Калифорния', price: 25, weight: 230, pieces: 8,
    image: 'california-v2.webp', ingredients: 'Краб, авокадо, тобико',
    detail: 'Рис для суши, краб, авокадо, тобико, нори. Подаём холодным.',
    allergens: 'Ракообразные, рыба. В соевом соусе есть соя и пшеница.',
    nutrition: [155, 6, 5, 22], popular: true, builder: true,
  },
  {
    id: 'mango-tobiko', category: 'rolls', name: 'Манго-тобико', price: 34, weight: 250, pieces: 8,
    image: 'mango-tobiko-v2.webp', ingredients: 'Манго, лосось, чёрное тобико, унаги',
    detail: 'Рис, нори, лосось, сливочный сыр и огурец. Сверху спелое манго, чёрное тобико и соус унаги.',
    allergens: 'Рыба, молоко, соя и пшеница.',
    nutrition: [185, 7, 7, 24], popular: true, builder: true,
  },
  {
    id: 'weekly-set', category: 'sets', name: 'Сет недели', price: 48, weight: 480, pieces: 16,
    image: 'weekly-set-v2.webp', ingredients: 'Четыре вида роллов, по четыре штуки',
    detail: 'По четыре кусочка Филадельфии, Калифорнии, Манго-тобико и запечённого ролла.',
    allergens: 'Рыба, молоко, ракообразные. Соевый соус и унаги содержат сою и пшеницу.',
    nutrition: [180, 8, 7, 22], popular: true,
  },
  {
    id: 'baked-roll', category: 'baked', name: 'Запечённый ролл', price: 29, weight: 270, pieces: 8,
    image: 'baked-roll-v2.webp', ingredients: 'Лосось, сливочный сыр, запечённая сырная шапка',
    detail: 'Рис для суши, лосось, сливочный сыр, запечённый сыр, нори. Подаём тёплым.',
    allergens: 'Рыба, молоко. В соевом соусе есть соя и пшеница.',
    nutrition: [210, 10, 10, 20], popular: true, builder: true,
  },
  {
    id: 'salmon-nigiri', category: 'sushi', name: 'Нигири с лососем', price: 14, weight: 80, pieces: 2,
    image: 'nigiri-v2.webp', ingredients: 'Лосось, рис, рисовый уксус',
    detail: 'Ломтик лосося поверх заправленного риса. Подаём холодным.',
    allergens: 'Рыба. В соевом соусе есть соя и пшеница.',
    nutrition: [150, 10, 4, 19], popular: true, oldName: 'Нигири лосось',
  },
  {
    id: 'cucumber-maki', category: 'rolls', name: 'Каппа маки', price: 15, weight: 155, pieces: 8,
    ingredients: 'Огурец, рис, нори, кунжут', image: 'media/cucumber-maki.webp',
    nutrition: [120, 3, 1, 25],
  },
  {
    id: 'unagi-maki', category: 'rolls', name: 'Унаги маки', price: 28, weight: 220, pieces: 8,
    ingredients: 'Угорь, огурец, рис, нори, соус унаги', image: 'media/unagi-maki.webp',
    nutrition: [180, 8, 7, 21],
  },
  {
    id: 'classic-set', category: 'sets', name: 'Классика на двоих', price: 55, weight: 470, pieces: 16,
    ingredients: 'Филадельфия и Калифорния', image: 'media/classic-set.webp',
    nutrition: [170, 8, 6, 20],
  },
  {
    id: 'baked-set', category: 'sets', name: 'Тёплый сет', price: 76, weight: 770, pieces: 24,
    ingredients: 'Запечённые роллы с лососем, крабом и креветкой', image: 'media/baked-set.webp',
    nutrition: [200, 9, 9, 21],
  },
  {
    id: 'maki-set', category: 'sets', name: 'Большой MAKI.', price: 99, weight: 980, pieces: 32,
    ingredients: 'Филадельфия, Манго-тобико, Калифорния и креветка темпура', image: 'media/maki-set.webp',
    nutrition: [190, 8, 8, 22],
  },
  {
    id: 'baked-crab', category: 'baked', name: 'Запечённый краб', price: 27, weight: 255, pieces: 8,
    ingredients: 'Краб, огурец, рис, нори, сырный соус', image: 'media/baked-crab.webp',
    nutrition: [190, 8, 8, 21],
  },
  {
    id: 'baked-shrimp', category: 'baked', name: 'Запечённая креветка', price: 31, weight: 265, pieces: 8,
    ingredients: 'Креветка, авокадо, рис, нори, сырный соус', image: 'media/baked-shrimp.webp',
    nutrition: [205, 9, 9, 22],
  },
  {
    id: 'baked-mushroom', category: 'baked', name: 'Шиитаке под сыром', price: 23, weight: 245, pieces: 8,
    ingredients: 'Шиитаке, огурец, рис, нори, сырный соус', image: 'media/baked-mushroom.webp',
    nutrition: [175, 6, 7, 22],
  },
  {
    id: 'shrimp-tempura', category: 'tempura', name: 'Креветка темпура', price: 31, weight: 270, pieces: 8,
    ingredients: 'Креветка в темпуре, авокадо, рис, нори, спайси', image: 'media/shrimp-tempura.webp',
    nutrition: [220, 8, 11, 22],
  },
  {
    id: 'salmon-tempura', category: 'tempura', name: 'Лосось темпура', price: 33, weight: 280, pieces: 8,
    ingredients: 'Лосось, сливочный сыр, рис, нори, панировка', image: 'media/salmon-tempura.webp',
    nutrition: [230, 9, 12, 22],
  },
  {
    id: 'vegetable-tempura', category: 'tempura', name: 'Овощная темпура', price: 20, weight: 180, pieces: 6,
    ingredients: 'Батат, цукини, баклажан, кляр', image: 'media/vegetable-tempura.webp',
    nutrition: [195, 3, 10, 23],
  },
  {
    id: 'ebi-nigiri', category: 'sushi', name: 'Нигири с креветкой', price: 13, weight: 75, pieces: 2,
    ingredients: 'Креветка, рис, рисовый уксус', image: 'media/ebi-nigiri.webp',
    nutrition: [130, 8, 1, 22],
  },
  {
    id: 'unagi-nigiri', category: 'sushi', name: 'Нигири с угрём', price: 16, weight: 85, pieces: 2,
    ingredients: 'Угорь, рис, нори, кунжут, соус унаги', image: 'media/unagi-nigiri.webp',
    nutrition: [175, 8, 6, 22],
  },
  {
    id: 'yuzu-lemonade', category: 'drinks', name: 'Лимонад юдзу', price: 9, volume: 330, pieces: 1,
    ingredients: 'Юдзу, лимон, газированная вода', image: 'media/yuzu-lemonade.webp',
    nutrition: [40, 0, 0, 10],
  },
  {
    id: 'sencha', category: 'drinks', name: 'Зелёный чай сэнтя', price: 7, volume: 300, pieces: 1,
    ingredients: 'Листовой зелёный чай', image: 'media/sencha.webp',
    nutrition: [0, 0, 0, 0],
  },
  {
    id: 'plum-lemonade', category: 'drinks', name: 'Сливовый лимонад', price: 9, volume: 330, pieces: 1,
    ingredients: 'Слива, лайм, газированная вода', image: 'media/plum-lemonade.webp',
    nutrition: [45, 0, 0, 11],
  },
];
