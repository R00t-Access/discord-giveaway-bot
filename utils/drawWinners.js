'use strict';

/**
 * Fair random winner selection for giveaways.
 * Pure function — no Discord dependency — so it can be unit-tested.
 */

/**
 * Pick `count` unique winners from `entrants` using Fisher–Yates shuffle.
 * @param {string[]} entrants - Discord user IDs
 * @param {number} count - number of winners desired
 * @param {() => number} [rng=Math.random] - injectable RNG for tests
 * @returns {string[]} selected winner IDs (length <= count and <= entrants.length)
 */
function drawWinners(entrants, count, rng = Math.random) {
  if (!Array.isArray(entrants)) throw new TypeError('entrants must be an array');
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError('count must be a positive integer');
  }

  const unique = [...new Set(entrants.filter(Boolean))];
  if (unique.length === 0) return [];

  const n = Math.min(count, unique.length);
  const pool = [...unique];

  // Fisher–Yates partial shuffle
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(rng() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, n);
}

/**
 * Parse a human duration like "10m", "2h", "1d" into milliseconds.
 */
function parseDurationMs(input) {
  if (!input || typeof input !== 'string') return null;
  const match = input.trim().match(/^(\d+)\s*(s|m|h|d)$/i);
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  const unit = match[2].toLowerCase();
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return n * multipliers[unit];
}

module.exports = { drawWinners, parseDurationMs };
