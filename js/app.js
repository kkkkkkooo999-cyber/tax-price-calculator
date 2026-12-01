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
  }
};

const t = I18N[locale] || I18N.en;
const rateKey = { en: 'en', ja: 'ja', de: 'de' }[locale] || 'en';

function fillRates() {
  const sel = $('rate');
  const def = document.body.dataset.defaultRate || '0.10';
  const opts = allPresets().map((p) => {
    const selected = String(p.rate) === String(Number(def)) ? ' selected' : '';
    return `<option value="${p.rate}"${selected}>${p[rateKey]}</option>`;
  });
  opts.push(`<option value="custom">${t.custom}</option>`);
  sel.innerHTML = opts.join('');
}

function currentRate() {
  const v = $('rate').value;
  $('wrap-custom').hidden = v !== 'custom';
  if (v === 'custom') return parseRate($('custom').value);
  return Number(v);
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
