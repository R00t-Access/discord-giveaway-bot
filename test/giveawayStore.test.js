'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  createEmptyStore,
  createGiveaway,
  addEntrant,
  removeEntrant,
  markEnded,
  listActive,
} = require('../utils/giveawayStore');

describe('giveawayStore', () => {
  it('creates and tracks entrants', () => {
    const store = createEmptyStore();
    createGiveaway(store, {
      id: 'g1',
      channelId: 'c',
      messageId: 'm',
      guildId: 'guild',
      prize: 'Nitro',
      winnersCount: 1,
      endsAt: Date.now() + 60_000,
      hostId: 'host',
    });
    assert.equal(addEntrant(store, 'g1', 'u1').ok, true);
    assert.equal(addEntrant(store, 'g1', 'u1').ok, false);
    assert.equal(removeEntrant(store, 'g1', 'u1').ok, true);
  });

  it('marks ended and lists due giveaways', () => {
    const store = createEmptyStore();
    createGiveaway(store, {
      id: 'g1',
      channelId: 'c',
      messageId: 'm',
      guildId: 'guild',
      prize: 'Hat',
      winnersCount: 1,
      endsAt: Date.now() - 1000,
      hostId: 'host',
      entrants: ['u1', 'u2'],
    });
    assert.equal(listActive(store).length, 1);
    markEnded(store, 'g1', ['u1']);
    assert.equal(listActive(store).length, 0);
    assert.equal(store.giveaways.g1.ended, true);
  });
});
