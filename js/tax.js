// Original Uo Automation Lab tax-inclusive / tax-exclusive rounding.
// Educational only — not tax advice. Rates can change.

export class TaxError extends Error {}

export const PRESETS = {
  jp: [
    { id: 'jp-10', rate: 0.10, en: 'Japan standard 10%', ja: '日本 標準税率 10%', de: 'Japan, Regelsteuersatz 10%' },
    { id: 'jp-8', rate: 0.08, en: 'Japan reduced 8%', ja: '日本 軽減税率 8%', de: 'Japan, ermäßigt 8%' }
  ],
  de: [
    { id: 'de-19', rate: 0.19, en: 'Germany standard 19% (MwSt)', ja: 'ドイツ 標準税率 19%', de: 'Deutschland, Regelsteuersatz 19 % (MwSt)' },
    { id: 'de-7', rate: 0.07, en: 'Germany reduced 7% (MwSt)', ja: 'ドイツ 軽減税率 7%', de: 'Deutschland, ermäßigt 7 % (MwSt)' }
  ]
};

export function allPresets() {
  return [...PRESETS.jp, ...PRESETS.de];
}

export function roundCents(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function amount(value, label) {
  if (value === '' || value == null) throw new TaxError(`Enter a ${label}.`);
  const n = Number(value);
  if (!Number.isFinite(n)) throw new TaxError(`${label} must be a number.`);
  if (n < 0) throw new TaxError(`${label} cannot be negative.`);
  return n;
}

export function parseRate(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100) throw new TaxError('Enter a tax rate between 0 and 100.');
  return n / 100;
}

export function netToGross(net, rate) {
  const n = roundCents(amount(net, 'net amount'));
  if (rate < 0 || rate > 1) throw new TaxError('Enter a valid tax rate.');
  const gross = roundCents(n * (1 + rate));
  const tax = roundCents(gross - n);
  return { net: n, tax, gross, rate };
}

export function grossToNet(gross, rate) {
  const g = roundCents(amount(gross, 'gross amount'));
  if (rate < 0 || rate >= 1) {
    if (rate === 1) throw new TaxError('A 100% rate cannot be inverted.');
    throw new TaxError('Enter a valid tax rate.');
  }
  const net = roundCents(g / (1 + rate));
  const tax = roundCents(g - net);
  return { net, tax, gross: g, rate };
}
