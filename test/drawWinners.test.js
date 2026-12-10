'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { drawWinners, parseDurationMs } = require('../utils/drawWinners');

describe('drawWinners', () => {
  it('returns empty array for no entrants', () => {
    assert.deepEqual(drawWinners([], 3), []);
  });

  it('returns all entrants when count >= length', () => {
    const winners = drawWinners(['a', 'b'], 5);
    assert.equal(winners.length, 2);
    assert.ok(winners.includes('a') && winners.includes('b'));
  });

  it('deduplicates entrants', () => {
    const winners = drawWinners(['a', 'a', 'b'], 2);
    assert.equal(winners.length, 2);
    assert.equal(new Set(winners).size, 2);
  });

  it('respects injected RNG for determinism', () => {
    // Always pick index 0 of remaining pool => first N in original order after shuffle start
    const rng = () => 0;
    assert.deepEqual(drawWinners(['a', 'b', 'c', 'd'], 2, rng), ['a', 'b']);
  });

  it('throws on invalid count', () => {
    assert.throws(() => drawWinners(['a'], 0), RangeError);
  });
});

describe('parseDurationMs', () => {
  it('parses units', () => {
    assert.equal(parseDurationMs('45s'), 45_000);
    assert.equal(parseDurationMs('5m'), 300_000);
  });
});
