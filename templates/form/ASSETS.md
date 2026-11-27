# Изображения FORM.

Обложка, превью для портфолио и товарные изображения сделаны встроенным ImageGen. Готовые WebP лежат в `demos/form/media/`. Товарные изображения собраны на общей прозрачной сетке 440 × 682. Для каждого из 12 товаров есть вид спереди, сзади и сбоку в основном цвете. По три дополнительных изображения есть у графитовой футболки, молочного джемпера и графитовой куртки из твила.

Для крупного просмотра в карточках есть 45 отдельных WebP размером 880 × 1364 в `demos/form/media/detail/`. Они подготовлены в ImageGen по тем же ракурсам. При замене снимка обновите файл с таким же именем в обеих папках.

Все 30 URL из исходного демо 21st.dev ответили HTTP 200. Для повторного использования медиа требуется разрешение по [условиям 21st.dev](https://21st.dev/terms). Код [Product Rail Gallery](https://dev.21st.dev/@dhxwhy/components/product-rail-gallery) указан отдельно с лицензией MIT.

## Какие снимки добавить

Для перечисленных цветов нужны три ракурса. Пока в карточке показывается изображение основного цвета с подписью.

| Товар | Цвета |
| --- | --- |
| Плотная футболка | Оливковый |
| Рубашка Oxford | Молочный |
| Худи из футера | Сланцевый |
| Шерстяной кардиган | Серо-коричневый, молочный |
| Свитшот из хлопка | Графитовый |
| Укороченная куртка | Оливковый |
| Прямые брюки | Сланцевый |
| Широкие брюки | Графитовый |
| Рубашка свободного кроя | Молочный |
| Футболка свободного кроя | Молочный |

Если FORM. получит реальные образцы одежды, для замены подготовлены имиджевый кадр `hero.webp`, его обрезка `portfolio.webp` и наборы `{товар}-{front,back,side}.webp`. Дополнительный комплект привязывается к цвету через поле `photos` в `src/products.ts`.

## Промпты ImageGen

<details>
<summary>Крупные снимки для карточек товара</summary>

Use case: high-resolution product-mockup for an existing online clothing catalog. Image 1 is the edit target. Reproduce this exact three-view photographic triptych at the highest available native landscape resolution, with clearer and finer natural fabric texture and clean edges. Keep exactly the same individual garment across all three images, with matching color, seam placement, buttons, pockets, collar, fit, fabric and proportions from the reference. Preserve the exact poses and angle order: front on the left, back in the center, side profile on the right. A single horizontal row of three separate full-garment cutouts, centered in three equal-width columns, using the same scale and top alignment, fitting each silhouette entirely within its own column. Make the garments large in their columns, with clear gutters between views and clear margins at the sides. Natural realistic studio catalog photography, with carefully resolved stitches, hems and textile grain while faithfully matching the reference. Transparent alpha background everywhere around the garment with no halos, cast shadows, text, props, models, labels, or hangers.

</details>

<details>
<summary>Обложка</summary>

Use case: photorealistic-natural. Asset type: wide full-bleed hero for FORM. premium casual fashion store. Photograph two adult models, a man in a muted olive cotton utility jacket over ivory tee and charcoal trousers, a woman in oatmeal wool knit and stone trousers, next to each other with understated expressive posture, leaning and standing naturally in a sunlit modern brutalist gallery with expansive warm gray concrete planes and one diagonal shadow. European fashion magazine editorial, spacious, realistic fabric texture, natural warm overcast light with gentle shadows, muted earthy neutrals, subtle film grain, clean and refined. Landscape 3:2 or wider. Keep both models grouped near center-right, faces at similar height with a modest natural height difference, center of the pair approximately 63% horizontally, visible from head to mid-shin. Leave the left 43% mostly empty medium-dark warm concrete wall for white headline overlay. Keep enough space above faces, elegant architectural lines. A beautiful composed photograph. No words, letters, logos, props or borders.

</details>

<details>
<summary>Футболка, джемпер и куртка</summary>

Use case: product-mockup. One contact sheet for FORM premium casual fashion catalog, photorealistic ghost mannequin packshots isolated on real transparent background. Make a strict 3 by 3 grid with 9 photo cutouts on a square canvas. The camera is fixed for all garments, professional soft balanced studio lighting and realistic detailed fabric. Each row presents one single item from 3 angles. Column 1 straight on front, column 2 straight on rear, column 3 right side profile showing its narrow depth. Row 1: warm ivory heavyweight crewneck short sleeve T-shirt, simple boxy masculine fit. Row 2: oatmeal heather fine-knit wool pullover with long sleeves, feminine fit. Row 3: dusty desaturated olive cotton twill chore jacket with three patch pockets, masculine fit. The three photos of each row depict the EXACT SAME cut and color; all necks or waistbands align horizontally in that row, all share the same scale. Geometrically centered in their own equal square grid cells with generous clear margins on all sides and no overlap. Make each cutout about 75% of cell height and at most 76% of cell width, keeping every entire garment visible. Front and back relaxed flat symmetric silhouette, side narrow and true profile. No model, no hanger, no hooks, no labels, no design accents or text; no floor, backgrounds, grid lines, visible mannequins or cast shadows. Materials should have organic fabric drape.

</details>

<details>
<summary>Оксфорд, худи и кардиган</summary>

Use case: product-mockup. One contact sheet for FORM premium casual fashion catalog, photorealistic ghost mannequin packshots isolated on real transparent background. Make a strict 3 by 3 grid with 9 photo cutouts on a square canvas. The camera is fixed for all garments, professional soft balanced studio lighting and realistic detailed fabric. Each row presents one single item from 3 angles. Column 1 straight on front, column 2 straight on rear, column 3 right side profile showing its narrow depth. Row 1: cool pale blue fine oxford cotton long sleeve shirt with one breast pocket, feminine relaxed fit. Row 2: washed graphite cotton fleece pullover hoodie with kangaroo pocket, masculine relaxed fit. Row 3: warm sand-beige textured wool V-neck button-front cardigan with long sleeves, feminine fit. The three photos of each row depict the EXACT SAME cut and color; all necks or waistbands align horizontally in that row, all share the same scale. Geometrically centered in their own equal square grid cells with generous clear margins on all sides and no overlap. Make each cutout about 75% of cell height and at most 76% of cell width, keeping every entire garment visible. Front and back relaxed flat symmetric silhouette, side narrow and true profile. No model, no hanger, no hooks, no labels, no design accents or text; no floor, backgrounds, grid lines, visible mannequins or cast shadows. Materials should have organic fabric drape.

</details>

<details>
<summary>Свитшот, короткая куртка и прямые брюки</summary>

Use case: product-mockup. One contact sheet for FORM premium casual fashion catalog, photorealistic ghost mannequin packshots isolated on real transparent background. Make a strict 3 by 3 grid with 9 photo cutouts on a square canvas. The camera is fixed for all garments, professional soft balanced studio lighting and realistic detailed fabric. Each row presents one single item from 3 angles. Column 1 straight on front, column 2 straight on rear, column 3 right side profile showing its narrow depth. Row 1: dark muted slate navy loopback cotton crewneck sweatshirt with long sleeves, masculine fit. Row 2: warm muted mushroom brown cropped cotton twill jacket with long sleeves and two pockets, feminine fit. Row 3: dark charcoal straight-leg tailored trousers, masculine fit. The three photos of each row depict the EXACT SAME cut and color; all necks or waistbands align horizontally in that row, all share the same scale. Geometrically centered in their own equal square grid cells with generous clear margins on all sides and no overlap. Make each cutout about 75% of cell height and at most 76% of cell width, keeping every entire garment visible. Front and back relaxed flat symmetric silhouette, side narrow and true profile. No model, no hanger, no hooks, no labels, no design accents or text; no floor, backgrounds, grid lines, visible mannequins or cast shadows. Materials should have organic fabric drape.

</details>

<details>
<summary>Широкие брюки, рубашка и футболка</summary>

Use case: product-mockup. One contact sheet for FORM premium casual fashion catalog, photorealistic ghost mannequin packshots isolated on real transparent background. Make a strict 3 by 3 grid with 9 photo cutouts on a square canvas. The camera is fixed for all garments, professional soft balanced studio lighting and realistic detailed fabric. Each row presents one single item from 3 angles. Column 1 straight on front, column 2 straight on rear, column 3 right side profile showing its narrow depth. Row 1: deep taupe wide-leg tailored trousers, feminine fit. Row 2: dusty blue gray long sleeve oxford cotton button-front shirt with one chest pocket, masculine fit. Row 3: dark desaturated olive heavyweight short sleeve crewneck T-shirt, feminine relaxed fit. The three photos of each row depict the EXACT SAME cut and color; all necks or waistbands align horizontally in that row, all share the same scale. Geometrically centered in their own equal square grid cells with generous clear margins on all sides and no overlap. Make each cutout about 75% of cell height and at most 76% of cell width, keeping every entire garment visible. Front and back relaxed flat symmetric silhouette, side narrow and true profile. No model, no hanger, no hooks, no labels, no design accents or text; no floor, backgrounds, grid lines, visible mannequins or cast shadows. Materials should have organic fabric drape.

</details>

<details>
<summary>Дополнительные цвета</summary>

Use case: product-mockup. The input is the edit target, a nine-pack transparent catalog contact sheet. Preserve the exact 3 by 3 arrangement, silhouette, cloth details and camera angles. Recolor only the fabric, using the same new color for all three images in each row: top row of three cotton T-shirts from ivory to deep muted graphite charcoal #3e403d, middle row of three oatmeal sweaters to light milk ivory #e1d9ca, bottom row of three olive chore jackets to deep charcoal graphite #3e403d. Preserve realistic highlights and fabric texture, subdued professional lighting. Keep actual transparent alpha around all objects, clean cutout edges. No shadows outside the garments, no text, no marks, no background.

</details>
