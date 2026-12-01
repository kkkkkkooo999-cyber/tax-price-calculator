import { allPresets, parseRate, netToGross, grossToNet, TaxError } from './tax.js';

const $ = (id) => document.getElementById(id);
const locale = document.body.dataset.locale || 'en';

const I18N = {
  en: {
    custom: 'Custom rate…',
    net: 'Net (exclusive)',
    tax: 'Tax',
    gross: 'Gross (inclusive)',
    rate: 'Rate',
    money: (n) => new Intl.NumberFormat('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n),
    pct: (r) => (r * 100).toFixed(2).replace(/\.00$/, '') + '%',
    fail: 'Could not calculate that.',
    blank: 'Enter an amount.',
    badRate: 'Enter a tax rate between 0 and 100.'
  },
  ja: {
    custom: '任意の税率…',
    net: '税抜き（本体）',
    tax: '税額',
    gross: '税込み',
    rate: '税率',
    money: (n) => new Intl.NumberFormat('ja-JP', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n),
    pct: (r) => (r * 100).toFixed(2).replace(/\.00$/, '') + '%',
    fail: '計算できませんでした。',
    blank: '金額を入力してください。',
    badRate: '0〜100の税率を入力してください。'
  },
  de: {
    custom: 'Eigener Satz …',
    net: 'Netto',
    tax: 'Steuer',
    gross: 'Brutto',
    rate: 'Satz',
    money: (n) => new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n),
    pct: (r) => (r * 100).toFixed(2).replace(/\.00$/, '').replace('.', ',') + ' %',
    fail: 'Das ließ sich nicht berechnen.',
    blank: 'Bitte einen Betrag eingeben.',
    badRate: 'Bitte einen Steuersatz zwischen 0 und 100 eingeben.'
  },
  es: {
    custom: 'Tipo personalizado…',
    net: 'Neto (sin impuesto)',
    tax: 'Impuesto',
    gross: 'Bruto (con impuesto)',
    rate: 'Tipo',
    money: (n) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n),
    pct: (r) => (r * 100).toFixed(2).replace(/\.00$/, '').replace('.', ',') + '%',
    fail: 'No se ha podido calcular.',
    blank: 'Introduzca un importe.',
    badRate: 'Introduzca un tipo impositivo entre 0 y 100.'
  },
  pt: {
    custom: 'Alíquota personalizada…',
    net: 'Líquido (sem imposto)',
    tax: 'Imposto',
    gross: 'Bruto (com imposto)',
    rate: 'Alíquota',
    money: (n) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n),
    pct: (r) => (r * 100).toFixed(2).replace(/\.00$/, '').replace('.', ',') + '%',
    fail: 'Não foi possível calcular.',
    blank: 'Insira um valor.',
    badRate: 'Insira uma alíquota de imposto entre 0 e 100.'
  }
};

const t = I18N[locale] || I18N.en;
const rateKey = { en: 'en', ja: 'ja', de: 'de', es: 'es', pt: 'pt' }[locale] || 'en';

function fillRates() {
  const sel = $('rate');
  const defId = document.body.dataset.defaultId || '';
  const defRate = document.body.dataset.defaultRate || '0.10';
  const presets = allPresets();
  let selectedId = defId;
  if (!selectedId && defRate !== 'custom') {
    const match = presets.find((p) => String(p.rate) === String(Number(defRate)));
    if (match) selectedId = match.id;
  }
  const opts = presets.map((p) => {
    const selected = p.id === selectedId ? ' selected' : '';
    return `<option value="${p.id}"${selected}>${p[rateKey] || p.en}</option>`;
  });
  const customSelected = (!selectedId && defRate === 'custom') ? ' selected' : '';
  opts.push(`<option value="custom"${customSelected}>${t.custom}</option>`);
  sel.innerHTML = opts.join('');
  if (customSelected) {
    $('wrap-custom').hidden = false;
    const cr = document.body.dataset.customRate;
    if (cr) $('custom').value = cr;
  }
}

function currentRate() {
  const v = $('rate').value;
  $('wrap-custom').hidden = v !== 'custom';
  if (v === 'custom') return parseRate($('custom').value);
  const preset = allPresets().find((p) => p.id === v);
  if (!preset) throw new TaxError('Enter a valid tax rate.');
  return Number(preset.rate);
}

function render() {
  const err = $('error');
  const stats = $('stats');
  try {
    const rate = currentRate();
    const dir = $('direction').value;
    const r = dir === 'gross-to-net' ? grossToNet($('amount').value, rate) : netToGross($('amount').value, rate);
    err.hidden = true;
    const cards = [
      [t.net, t.money(r.net)],
      [t.tax, t.money(r.tax)],
      [t.gross, t.money(r.gross)],
      [t.rate, t.pct(r.rate)]
    ];
    stats.innerHTML = cards.map(([k, v]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
    stats.hidden = false;
  } catch (e) {
    stats.hidden = true;
    err.hidden = false;
    const msg = e && e.message ? e.message : '';
    if (/Enter a (net|gross)? ?amount/i.test(msg) || /Enter an amount/i.test(msg)) err.textContent = t.blank;
    else if (/rate/i.test(msg)) err.textContent = t.badRate;
    else err.textContent = msg || t.fail;
  }
}

fillRates();
['direction', 'rate', 'custom', 'amount'].forEach((id) => {
  $(id).addEventListener('input', render);
  $(id).addEventListener('change', render);
});
render();
