import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadProfile, saveProfile, owns, finish, buy, equip, wardrobe, selectStyle, items } from '../docs/storage.js';
import { bookStyle } from '../docs/render.js';

function mockStorage(t, initial = null) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = {
    records: new Map([['book-tower:v2', initial]]),
    getItem(key) { return this.records.get(key) ?? null; },
    setItem(key, value) { this.records.set(key, value); },
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  return storage;
}

test('Новий рекорд зараховується лише за вищий результат і зберігається між партіями', t => {
  mockStorage(t);
  const profile = loadProfile();
  const game = { score: 20, height: 2 };
  assert.equal(finish(profile, game).newRecord, true);
  assert.equal(finish(profile, game).newRecord, false);
  assert.equal(finish(profile, { ...game, score: 10 }).record, 20);
  assert.equal(finish(profile, { ...game, score: 40 }).newRecord, true);
  assert.ok(saveProfile(profile));
  assert.equal(loadProfile().record, 40);
});

test('Колекція додає кожне відкриття один раз і пам’ятає вибір', t => {
  mockStorage(t);
  const profile = loadProfile();
  const play = height => finish(profile, { height, score: 10 * height }).unlocks;
  assert.equal(owns(profile, 'book', 'antique'), false);
  assert.deepEqual(play(4), []);
  assert.deepEqual(play(1).map(item => item.id), ['antique']);
  assert.equal(owns(profile, 'book', 'antique'), true);
  assert.equal(play(1545).length, 11);
  assert.deepEqual(play(1), []);
  assert.equal(owns(profile, 'hanger', 'web'), true);
  assert.equal(owns(profile, 'hanger', 'antique'), false);
  for (const [kind, id] of [['book', 'antique'], ['hanger', 'web'], ['table', 'moon'], ['effect', 'sakura']]) {
    assert.ok(selectStyle(profile, kind, id));
  }
  profile.sound = profile.tutorial = false;
  saveProfile(profile);
  assert.deepEqual(loadProfile(), profile);
});

test('Палітурки чергуються, вимикаються окремо й завжди лишається хоча б одна', t => {
  mockStorage(t);
  const profile = loadProfile();
  const toggle = id => selectStyle(profile, 'book', id);
  assert.equal(toggle('antique'), false);
  assert.equal(selectStyle(profile, 'table', 'moon'), false);
  assert.equal(selectStyle(profile, 'effect', 'snow'), false);
  finish(profile, {height: 710, score: 7100});
  for (const id of ['antique', 'fantasy', 'noir']) assert.ok(toggle(id));
  const sequence = () => Array.from({length: 5}, (_, i) => bookStyle(profile.styles.book, i));
  assert.deepEqual(sequence(), ['classic','antique','fantasy','noir','classic']);
  assert.ok(toggle('classic'));
  assert.ok(toggle('fantasy'));
  assert.deepEqual(sequence(), ['antique','noir','antique','noir','antique']);
  assert.ok(toggle('noir'));
  assert.equal(toggle('antique'), false);
  assert.deepEqual(profile.styles.book, ['antique']);
  assert.equal(selectStyle(profile, 'book', 'web'), false);
  assert.equal(selectStyle(profile, '__proto__', 'moon'), false);
});

test('Старі покупки, ціни й відкриття зберігаються після нових покупок без повторної нагороди', t => {
  mockStorage(t, JSON.stringify({
    version: 2, total: 95, purchased: ['hat:cap', 'bag:flower'], outfit: {hat:'cap'},
    styles: {book:'noir', hanger:'web'},
  }));
  const profile = loadProfile();
  assert.equal(profile.coins, 85);
  assert.equal(profile.outfit.hat, 'cap');
  assert.deepEqual(profile.styles.book, ['noir']);
  assert.equal(profile.styles.hanger, 'web');
  assert.ok(owns(profile, 'book', 'fantasy'));
  assert.ok(buy(profile, 'hat', 'beret'));
  assert.equal(profile.coins, 35);
  const {unlocks} = finish(profile, {height: 900, score: 5000});
  assert.deepEqual(unlocks.map(item => item.id).sort(), ['leaves', 'mushroom', 'snow']);
  assert.ok(saveProfile(profile));
  assert.deepEqual(loadProfile(), profile);
});

test('Некоректні дані відкидаються, дійсна частина поточної версії зберігається', t => {
  const storage = mockStorage(t);
  const defaults = loadProfile();
  for (const invalid of ['{', 'null', '{"version":3,"total":55}']) {
    storage.setItem('book-tower:v2', invalid);
    assert.deepEqual(loadProfile(), defaults);
  }
  storage.setItem('book-tower:v2', JSON.stringify({
    version: 2, total: 6, styles: { book: 'noir', hanger: 'unknown' },
    sound: 'no', tutorial: 0,
    record: '7',
  }));
  assert.deepEqual(loadProfile(), { ...defaults, total: 6, coins: 6, legacyTotal: 6 });
  storage.setItem('book-tower:v3', JSON.stringify({version:3, total:6, coins:999,
    styles:{book:['antique','antique','noir',null],table:'moon',effect:'incorrect'}}));
  const current = loadProfile();
  assert.deepEqual(current.styles, {...defaults.styles,book:['antique']});
  assert.equal(current.coins,6);
});

test('Коли сховище недоступне, гра зберігає прогрес у пам’яті', t => {
  const storage = mockStorage(t);
  storage.getItem = storage.setItem = () => { throw Error('Доступ заборонено'); };
  const profile = loadProfile();
  finish(profile, { score: 10, height: 1 });
  assert.equal(saveProfile(profile), false);
  assert.equal(profile.record, 10);
  assert.equal(profile.coins, 1);
});

test('Старий профіль зберігає основний рекорд і відкриття, монети нараховуються лише раз', t => {
  const storage = mockStorage(t);
  const legacy = {
    version: 1, total: 50, sound: false, tutorial: false,
    records: { endless: 70, other: 130 },
    styles: { book: 'fantasy', hanger: 'robot' },
  };
  storage.setItem('book-tower:v1', JSON.stringify(legacy));
  const profile = loadProfile();
  assert.equal(profile.version, 3);
  assert.equal(profile.coins, legacy.total);
  assert.deepEqual(profile.styles, {book:['fantasy'],hanger:'robot',table:'wood',effect:'sparkles'});
  assert.equal(profile.record, 70);
  assert.equal(profile.sound, false);
  assert.equal(profile.tutorial, false);
  assert.ok(buy(profile, 'hat', 'beret'));
  assert.equal(profile.coins, 0);
  assert.equal(profile.total, 50);
  assert.ok(saveProfile(profile));
  assert.deepEqual(loadProfile(), profile);
  assert.equal(loadProfile().coins, 0);
});

test('Одна монета за посадку незалежно від рахунку, доступність стилів не зменшується після купівлі', t => {
  mockStorage(t);
  const profile = loadProfile();
  const play = height => finish(profile, { score: height * 20, height });
  assert.equal(play(0).earned, 0);
  assert.equal(play(4).earned, 4);
  assert.equal(profile.coins, 4);
  assert.equal(owns(profile, 'hat', 'cap'), false);
  assert.equal(equip(profile, 'hat', 'cap'), false);
  assert.equal(buy(profile, 'hat', 'cap'), false);
  assert.equal(profile.coins, 4);
  assert.equal(profile.outfit.hat, 'none');
  assert.equal(play(236).earned, 236);
  assert.ok(buy(profile, 'hat', 'cap'));
  assert.equal(profile.coins, 0);
  assert.equal(profile.outfit.hat, 'cap');
  assert.ok(owns(profile, 'book', 'antique'));
  play(10);
  assert.ok(equip(profile, 'hat', 'none'));
  assert.equal(buy(profile, 'hat', 'cap'), false);
  assert.equal(profile.outfit.hat, 'none');
  assert.equal(profile.coins, 10);
  assert.ok(equip(profile, 'hat', 'cap'));
  for (const [kind, id] of [['hat', 'none'], ['book', 'classic'], ['bag', 'cap'], ['__proto__', 'bogus']]) {
    assert.equal(buy(profile, kind, id), false);
  }
  assert.equal(equip(profile, 'book', 'antique'), false);
  assert.equal(profile.coins, 10);
  assert.deepEqual(profile.purchased, ['hat:cap']);
});

test('Придбані речі з усіх чотирьох категорій зберігаються окремо від активного образу', t => {
  mockStorage(t);
  const profile = loadProfile();
  const defaults = { reading: 'rose', frames: 'pink', hat: 'none', bag: 'none' };
  assert.deepEqual(profile.outfit, defaults);
  finish(profile, { score: 17200, height: 1720 });
  assert.equal(items.length, 16);
  assert.ok(items.every(item => owns(profile, item.kind, item.id)));
  for (const [kind, initial] of Object.entries(defaults)) {
    const group = wardrobe.filter(item => item.kind === kind);
    assert.deepEqual(group.map(item => item.price), [0, 50, 140, 240]);
    assert.ok(owns(profile, kind, initial));
    for (const { id } of group.slice(1)) {
      assert.ok(buy(profile, kind, id));
      assert.ok(owns(profile, kind, id));
      assert.equal(profile.outfit[kind], id);
    }
  }
  assert.equal(profile.coins, 0);
  assert.ok(equip(profile, 'hat', 'none'));
  assert.ok(equip(profile, 'frames', 'blue'));
  assert.ok(saveProfile(profile));
  assert.deepEqual(loadProfile(), profile);
});

test('Пошкоджені покупки та помилковий баланс не дають зайвих речей і монет', t => {
  mockStorage(t, JSON.stringify({
    version: 2, total: 9, coins: 500,
    purchased: [null, 'hat:cap', 'hat:cap', 'reading:stars', 'bag:cap', 'unknown'],
    outfit: { hat: 'cap', bag: 'cap', frames: 'cat', reading: 'stars' },
  }));
  const profile = loadProfile();
  assert.equal(profile.coins, 4);
  assert.deepEqual(profile.purchased, ['hat:cap']);
  assert.deepEqual(profile.outfit, { hat: 'cap', bag: 'none', frames: 'pink', reading: 'rose' });
});
