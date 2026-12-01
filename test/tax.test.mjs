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
  it('exposes the four official presets', () => {
    assert.equal(PRESETS.jp[0].rate, 0.10);
    assert.equal(PRESETS.jp[1].rate, 0.08);
    assert.equal(PRESETS.de[0].rate, 0.19);
    assert.equal(PRESETS.de[1].rate, 0.07);
  });
});
