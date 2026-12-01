import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { netToGross, grossToNet, PRESETS, TaxError } from '../js/tax.js';

describe('netToGross / grossToNet', () => {
  it('Japan 10%: 100 net → 110 gross, and back', () => {
    const a = netToGross(100, 0.10);
    assert.deepEqual(a, { net: 100, tax: 10, gross: 110, rate: 0.10 });
    const b = grossToNet(110, 0.10);
    assert.equal(b.net, 100);
    assert.equal(b.tax, 10);
  });
  it('Japan 8%: 100 net → 108 gross', () => {
    assert.equal(netToGross(100, 0.08).gross, 108);
  });
  it('Germany 19%: 100 gross → 84.03 net and 15.97 tax', () => {
    const r = grossToNet(100, 0.19);
    assert.equal(r.net, 84.03);
    assert.equal(r.tax, 15.97);
    assert.equal(r.gross, 100);
  });
  it('Germany 7%: 100 gross → 93.46 net and 6.54 tax', () => {
    const r = grossToNet(100, 0.07);
    assert.equal(r.net, 93.46);
    assert.equal(r.tax, 6.54);
  });
  it('round-trips a 7% net amount', () => {
    const a = netToGross(19.99, 0.07);
    const b = grossToNet(a.gross, 0.07);
    assert.equal(b.net, a.net);
    assert.equal(b.tax, a.tax);
  });
  it('rejects blanks and bad rates', () => {
    assert.throws(() => netToGross('', 0.1), TaxError);
    assert.throws(() => grossToNet(100, 1), TaxError);
  });
  it('exposes the Japan and Germany presets', () => {
    assert.equal(PRESETS.jp[0].rate, 0.10);
    assert.equal(PRESETS.jp[1].rate, 0.08);
    assert.equal(PRESETS.de[0].rate, 0.19);
    assert.equal(PRESETS.de[1].rate, 0.07);
  });
  it('exposes Spain IVA and Portugal IVA presets', () => {
    assert.equal(PRESETS.es[0].rate, 0.21);
    assert.equal(PRESETS.es[1].rate, 0.10);
    assert.equal(PRESETS.es[2].rate, 0.04);
    assert.equal(PRESETS.pt[0].rate, 0.23);
    assert.equal(PRESETS.pt[1].rate, 0.13);
    assert.equal(PRESETS.pt[2].rate, 0.06);
  });
  it('labels every preset in en, ja, de, es and pt', () => {
    for (const p of [...PRESETS.jp, ...PRESETS.de, ...PRESETS.es, ...PRESETS.pt]) {
      for (const lang of ['en', 'ja', 'de', 'es', 'pt']) {
        assert.equal(typeof p[lang], 'string');
        assert.ok(p[lang].length > 3);
      }
    }
  });
  it('Spain 21%: 100 net → 121 gross; 100 gross → 82.64 net', () => {
    assert.deepEqual(netToGross(100, 0.21), { net: 100, tax: 21, gross: 121, rate: 0.21 });
    const r = grossToNet(100, 0.21);
    assert.equal(r.net, 82.64);
    assert.equal(r.tax, 17.36);
  });
  it('example 18% custom: 100 net → 118; 100 gross → 84.75 net', () => {
    assert.equal(netToGross(100, 0.18).gross, 118);
    const r = grossToNet(100, 0.18);
    assert.equal(r.net, 84.75);
    assert.equal(r.tax, 15.25);
  });
});
