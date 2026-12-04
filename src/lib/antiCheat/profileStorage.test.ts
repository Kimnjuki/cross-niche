import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { defaultAnswers } from './scoring';
import {
  clearDeviceProfile,
  isWatched,
  loadDeviceProfile,
  loadWatchlist,
  removeWatchlistEntry,
  saveDeviceProfile,
  upsertWatchlistEntry,
} from './profileStorage';

beforeEach(() => {
  // node:test has no browser localStorage — shim a minimal store
  const store = new Map<string, string>();
  // @ts-expect-error test shim
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  // @ts-expect-error test shim
  globalThis.window = globalThis;
  clearDeviceProfile();
  for (const e of loadWatchlist()) removeWatchlistEntry(e.gameId);
});

test('saves and loads a device profile', () => {
  const answers = defaultAnswers('windows_pc');
  answers.secureBoot = 'enabled';
  answers.tpm = '2.0';
  saveDeviceProfile(answers, 'main pc');
  const loaded = loadDeviceProfile();
  assert.ok(loaded);
  assert.equal(loaded.label, 'main pc');
  assert.equal(loaded.answers.secureBoot, 'enabled');
  assert.equal(loaded.answers.tpm, '2.0');
});

test('watchlist upsert and remove', () => {
  upsertWatchlistEntry({
    gameId: 'valorant',
    title: 'Valorant',
    lastUpdated: '2026-12-04',
    lastBand: 'ready',
    lastScore: 90,
  });
  assert.equal(isWatched('valorant'), true);
  assert.equal(loadWatchlist().length, 1);
  removeWatchlistEntry('valorant');
  assert.equal(isWatched('valorant'), false);
});
