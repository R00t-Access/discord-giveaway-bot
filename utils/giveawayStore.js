'use strict';

const fs = require('fs');
const path = require('path');

function createEmptyStore() {
  return { giveaways: {} };
}

/**
 * Pure helpers for giveaway state mutations.
 */
function createGiveaway(store, {
  id,
  channelId,
  messageId,
  guildId,
  prize,
  winnersCount,
  endsAt,
  hostId,
  entrants = [],
  ended = false,
  drawnWinners = [],
}) {
  store.giveaways[id] = {
    id,
    channelId,
    messageId,
    guildId,
    prize,
    winnersCount,
    endsAt,
    hostId,
    entrants: [...entrants],
    ended,
    drawnWinners: [...drawnWinners],
  };
  return store.giveaways[id];
}

function addEntrant(store, giveawayId, userId) {
  const g = store.giveaways[giveawayId];
  if (!g || g.ended) return { ok: false, reason: 'Giveaway not active' };
  if (g.entrants.includes(userId)) return { ok: false, reason: 'Already entered' };
  g.entrants.push(userId);
  return { ok: true, entrants: g.entrants.length };
}

function removeEntrant(store, giveawayId, userId) {
  const g = store.giveaways[giveawayId];
  if (!g || g.ended) return { ok: false, reason: 'Giveaway not active' };
  const before = g.entrants.length;
  g.entrants = g.entrants.filter((id) => id !== userId);
  return { ok: g.entrants.length < before, entrants: g.entrants.length };
}

function markEnded(store, giveawayId, winners) {
  const g = store.giveaways[giveawayId];
  if (!g) return null;
  g.ended = true;
  g.drawnWinners = [...winners];
  return g;
}

function listActive(store, now = Date.now()) {
  return Object.values(store.giveaways).filter((g) => !g.ended && g.endsAt <= now);
}

function getGiveaway(store, id) {
  return store.giveaways[id] || null;
}

class GiveawayStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.store = createEmptyStore();
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        this.store = JSON.parse(raw);
        if (!this.store.giveaways) this.store = createEmptyStore();
      }
    } catch {
      this.store = createEmptyStore();
    }
  }

  save() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.store, null, 2), 'utf8');
  }

  create(meta) {
    const g = createGiveaway(this.store, meta);
    this.save();
    return g;
  }

  addEntrant(id, userId) {
    const result = addEntrant(this.store, id, userId);
    if (result.ok) this.save();
    return result;
  }

  removeEntrant(id, userId) {
    const result = removeEntrant(this.store, id, userId);
    if (result.ok) this.save();
    return result;
  }

  end(id, winners) {
    const g = markEnded(this.store, id, winners);
    if (g) this.save();
    return g;
  }

  get(id) {
    return getGiveaway(this.store, id);
  }

  due(now = Date.now()) {
    return listActive(this.store, now);
  }

  all() {
    return Object.values(this.store.giveaways);
  }
}

module.exports = {
  GiveawayStore,
  createEmptyStore,
  createGiveaway,
  addEntrant,
  removeEntrant,
  markEnded,
  listActive,
  getGiveaway,
};
