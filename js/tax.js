// Original Uo Automation Lab tax-inclusive / tax-exclusive rounding.
// Educational only — not tax advice. Rates can change.

export class TaxError extends Error {}

export const PRESETS = {
  jp: [
    { id: 'jp-10', rate: 0.10, en: 'Japan standard 10%', ja: '日本 標準税率 10%', de: 'Japan, Regelsteuersatz 10%', es: 'Japón, tipo general 10%', pt: 'Japão, alíquota padrão 10%' },
    { id: 'jp-8', rate: 0.08, en: 'Japan reduced 8%', ja: '日本 軽減税率 8%', de: 'Japan, ermäßigt 8%', es: 'Japón, tipo reducido 8%', pt: 'Japão, alíquota reduzida 8%' }
  ],
  de: [
    { id: 'de-19', rate: 0.19, en: 'Germany standard 19% (MwSt)', ja: 'ドイツ 標準税率 19%', de: 'Deutschland, Regelsteuersatz 19 % (MwSt)', es: 'Alemania, tipo general 19% (MwSt)', pt: 'Alemanha, alíquota padrão 19% (MwSt)' },
    { id: 'de-7', rate: 0.07, en: 'Germany reduced 7% (MwSt)', ja: 'ドイツ 軽減税率 7%', de: 'Deutschland, ermäßigt 7 % (MwSt)', es: 'Alemania, tipo reducido 7% (MwSt)', pt: 'Alemanha, alíquota reduzida 7% (MwSt)' }
  ],
  es: [
    { id: 'es-21', rate: 0.21, en: 'Spain standard 21% (IVA)', ja: 'スペイン 標準IVA 21%', de: 'Spanien, Regelsteuersatz 21 % (IVA)', es: 'España, IVA general 21%', pt: 'Espanha, IVA normal 21%' },
    { id: 'es-10', rate: 0.10, en: 'Spain reduced 10% (IVA)', ja: 'スペイン 軽減IVA 10%', de: 'Spanien, ermäßigt 10 % (IVA)', es: 'España, IVA reducido 10%', pt: 'Espanha, IVA reduzido 10%' },
    { id: 'es-4', rate: 0.04, en: 'Spain super-reduced 4% (IVA)', ja: 'スペイン 超軽減IVA 4%', de: 'Spanien, stark ermäßigt 4 % (IVA)', es: 'España, IVA superreducido 4%', pt: 'Espanha, IVA super-reduzido 4%' }
  ],
  pt: [
    { id: 'pt-23', rate: 0.23, en: 'Portugal standard 23% (IVA)', ja: 'ポルトガル 標準IVA 23%', de: 'Portugal, Regelsteuersatz 23 % (IVA)', es: 'Portugal, IVA general 23%', pt: 'Portugal, IVA normal 23%' },
    { id: 'pt-13', rate: 0.13, en: 'Portugal intermediate 13% (IVA)', ja: 'ポルトガル 中間IVA 13%', de: 'Portugal, Zwischensatz 13 % (IVA)', es: 'Portugal, IVA intermedio 13%', pt: 'Portugal, IVA intermédio 13%' },
    { id: 'pt-6', rate: 0.06, en: 'Portugal reduced 6% (IVA)', ja: 'ポルトガル 軽減IVA 6%', de: 'Portugal, ermäßigt 6 % (IVA)', es: 'Portugal, IVA reducido 6%', pt: 'Portugal, IVA reduzido 6%' }
  ]
};

export function allPresets() {
  return [...PRESETS.jp, ...PRESETS.de, ...PRESETS.es, ...PRESETS.pt];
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
