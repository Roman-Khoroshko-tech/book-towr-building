import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadProfile, saveProfile, owns, finish, getRecord } from '../docs/storage.js';

function mockStorage(t, initial = null) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = {
    value: initial,
    getItem() { return this.value; },
    setItem(key, value) { this.value = value; },
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  return storage;
}

test('Рекорди зберігаються окремо за режимами й датами початку партій', t => {
  mockStorage(t);
  const profile = loadProfile();
  const game = { score: 20, height: 2, mode: 'daily', date: '2026-12-16' };
  assert.equal(finish(profile, game).newRecord, true);
  assert.equal(finish(profile, game).newRecord, false);
  assert.equal(finish(profile, { ...game, score: 10 }).record, 20);
  finish(profile, { ...game, mode: 'endless', score: 15 });
  finish(profile, { ...game, mode: 'cozy', score: 40 });
  finish(profile, { ...game, date: '2026-12-17', score: 30 });
  assert.ok(saveProfile(profile));
  const restored = loadProfile();
  assert.equal(getRecord(restored, 'daily', game.date), 20);
  assert.equal(getRecord(restored, 'daily', '2026-12-17'), 30);
  assert.equal(getRecord(restored, 'daily', '2026-12-18'), 0);
  assert.equal(getRecord(restored, 'endless'), 15);
  assert.equal(getRecord(restored, 'cozy'), 40);
});

test('Колекція додає кожне відкриття один раз і пам’ятає вибір', t => {
  mockStorage(t);
  const profile = loadProfile();
  const play = height => finish(profile, { mode: 'cozy', height, score: 10 * height }).unlocks;
  assert.equal(owns(profile, 'book', 'antique'), false);
  assert.deepEqual(play(4), []);
  assert.deepEqual(play(1).map(item => item.id), ['antique']);
  assert.equal(owns(profile, 'book', 'antique'), true);
  assert.equal(play(85).length, 5);
  assert.deepEqual(play(1), []);
  assert.equal(owns(profile, 'hanger', 'web'), true);
  assert.equal(owns(profile, 'hanger', 'antique'), false);
  profile.styles = { book: 'antique', hanger: 'web' };
  profile.sound = profile.tutorial = false;
  saveProfile(profile);
  assert.deepEqual(loadProfile(), profile);
});

test('Некоректні дані відкидаються, дійсна частина поточної версії зберігається', t => {
  const storage = mockStorage(t);
  const defaults = loadProfile();
  for (const invalid of ['{', 'null', '{"version":2,"total":55}']) {
    storage.value = invalid;
    assert.deepEqual(loadProfile(), defaults);
  }
  storage.value = JSON.stringify({
    version: 1, total: 6, styles: { book: 'noir', hanger: 'unknown' },
    sound: 'no', tutorial: 0,
    records: { cozy: -1, endless: '7', daily: { bad: 12 } },
  });
  assert.deepEqual(loadProfile(), { ...defaults, total: 6 });
});

test('Коли сховище недоступне, гра зберігає прогрес у пам’яті', t => {
  const storage = mockStorage(t);
  storage.getItem = storage.setItem = () => { throw Error('Доступ заборонено'); };
  const profile = loadProfile();
  finish(profile, { mode: 'endless', score: 10, height: 1 });
  assert.equal(saveProfile(profile), false);
  assert.equal(profile.records.endless, 10);
});
