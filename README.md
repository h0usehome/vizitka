Вот ссылка:
(https://h0usehome.github.io/vizitka/)

## Структура сайта

- `index.html` — главная визитка.
- `blog/` и `blog.html` — блог.
- `demos/cheese/` — «Сырная карта» и карточки товаров.
- `demos/flowers/` — TopCvetok и карточки букетов.
- `demos/sushi/` — Sushi Bar и меню.
- `demos/form/` — демо-магазин FORM. и его готовая статическая сборка.
- `demo-assets/`, `demo.css`, `demo.js` — общие ресурсы демо.

Команда `python3 build.py` собирает блог и создаёт перенаправления со старых адресов демо. Эти файлы исключены из Git и публикуются существующим процессом GitHub Pages.

## Локальный запуск FORM.

В корне репозитория запустите `python3 -m http.server 8027 --bind 127.0.0.1`. Магазин доступен по адресу [127.0.0.1:8027/demos/form/](http://127.0.0.1:8027/demos/form/) и из раздела «Примеры» на главной.

После изменений в [исходниках FORM.](templates/form/) пересоберите готовые файлы с Node.js 24 и pnpm 11.

```sh
pnpm --dir templates/form install --frozen-lockfile
pnpm --dir templates/form run build
```

Vite записывает сборку в `demos/form/`, а существующий процесс GitHub Pages включает эту папку при подготовке сайта. Источники изображений и список дополнительных ракурсов указаны в [ASSETS.md](templates/form/ASSETS.md).
