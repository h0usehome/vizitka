export function decimal(value) {
  const text = String(value ?? '').trim();
  return /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text)
    ? Number(text.replace(',', '.'))
    : NaN;
}

// Snap at integer boundaries within floating-point precision.
function snap(value) {
  const nearest = Math.round(value);
  const tolerance = Math.min(1e-8, Number.EPSILON * Math.max(1, Math.abs(value)) * 8);
  return nearest > 0 && Math.abs(value - nearest) <= tolerance ? nearest : value;
}

const up = value => Math.ceil(snap(value));
const positive = value => Number.isFinite(value) && value > 0;
const nonnegative = value => Number.isFinite(value) && value >= 0;

export function calculate(product, input) {
  const { type, packAreaM2, consumptionKgM2, packKg, rollWidthM, rollLengthM, repeatM, trimM, pieceLengthM } = product.calculation;
  const reserve = decimal(input.reserve);
  const error = message => ({ error: message });
  const configError = () => error('Для материала не заданы корректные параметры расчёта.');
  if (!nonnegative(reserve) || reserve > 30) return error('Укажите запас от 0 до 30%.');
  if (!positive(product.priceBYN)) return configError();

  const factor = 1 + reserve / 100;
  const finish = (quantity, details, units, unitLabel) => {
    const total = quantity * product.priceBYN;
    if (!positive(quantity) || !positive(total) || !Number.isSafeInteger(units)) {
      return error('Значения выходят за пределы расчёта. Проверьте размеры.');
    }
    return { details, quantity, units, unitLabel, total };
  };

  if (type === 'linear') {
    const length = decimal(input.length);
    if (!positive(length)) return error('Введите суммарную длину профилей больше нуля.');
    if (!positive(pieceLengthM)) return configError();
    const required = length * factor;
    const pieces = up(required / pieceLengthM);
    return finish(pieces * pieceLengthM, { length, required, pieceLengthM }, pieces, 'Планки');
  }

  const width = decimal(input.width);
  const height = decimal(input.height);
  if (!positive(width) || !positive(height)) return error('Введите ширину и высоту стены больше нуля.');

  if (type === 'roll') {
    if (!positive(rollWidthM) || !positive(rollLengthM) || !nonnegative(repeatM) || !nonnegative(trimM)) return configError();
    const widthWithReserve = width * factor;
    const strips = up(widthWithReserve / rollWidthM);
    const trimmed = height + trimM;
    const stripLength = repeatM > 0 ? up(trimmed / repeatM) * repeatM : trimmed;
    const stripsPerRoll = Math.floor(snap(rollLengthM / stripLength));
    if (stripsPerRoll < 1) return error('Из рулона не получается выкроить полосу такой высоты.');
    if (!Number.isSafeInteger(strips) || !Number.isSafeInteger(stripsPerRoll)) return error('Проверьте размеры стены.');
    const rolls = up(strips / stripsPerRoll);
    return finish(rolls, { width, widthWithReserve, strips, stripLength, stripsPerRoll }, rolls, 'Рулоны');
  }

  const openings = decimal(input.openings);
  const grossArea = width * height;
  if (!positive(grossArea)) return error('Проверьте размеры стены.');
  if (!nonnegative(openings) || openings >= grossArea) {
    return error('Площадь проёмов должна быть от нуля до площади стены, не включая её.');
  }

  const area = grossArea - openings;
  const areaWithReserve = area * factor;
  if (type === 'area') {
    if (!positive(packAreaM2)) return configError();
    const packs = up(areaWithReserve / packAreaM2);
    return finish(packs * packAreaM2, { area, areaWithReserve, packAreaM2 }, packs, 'Упаковки');
  }

  if (type === 'mass') {
    if (!positive(consumptionKgM2) || !positive(packKg)) return configError();
    const mass = areaWithReserve * consumptionKgM2;
    const packs = up(mass / packKg);
    return finish(packs * packKg, { area, areaWithReserve, mass, packKg }, packs, 'Упаковки');
  }

  return configError();
}
