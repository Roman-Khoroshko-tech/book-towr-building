const KEY = 'book-tower:v3';

// Пороги рахують усі вдалі посадки в завершених партіях.
export const items = [
  { kind: 'book', id: 'classic', name: 'Класика', threshold: 0 },
  { kind: 'book', id: 'antique', name: 'Стародрук', threshold: 5 },
  { kind: 'book', id: 'fantasy', name: 'Чари', threshold: 180, old: 25 },
  { kind: 'book', id: 'noir', name: 'Нуар', threshold: 710, old: 65 },
  { kind: 'hanger', id: 'rope', name: 'Мотузка', threshold: 0 },
  { kind: 'hanger', id: 'ribbon', name: 'Стрічка', threshold: 30, old: 10 },
  { kind: 'hanger', id: 'robot', name: 'Роборука', threshold: 260, old: 40 },
  { kind: 'hanger', id: 'web', name: 'Павутинка', threshold: 960, old: 90 },
  { kind: 'table', id: 'wood', name: 'Дубовий', threshold: 0 },
  { kind: 'table', id: 'marble', name: 'Мармуровий', threshold: 65 },
  { kind: 'table', id: 'mushroom', name: 'Грибочок', threshold: 375 },
  { kind: 'table', id: 'moon', name: 'Місячний', threshold: 1250 },
  { kind: 'effect', id: 'sparkles', name: 'Іскри', threshold: 0 },
  { kind: 'effect', id: 'leaves', name: 'Листочки', threshold: 110 },
  { kind: 'effect', id: 'snow', name: 'Сніжинки', threshold: 530 },
  { kind: 'effect', id: 'sakura', name: 'Цвіт сакури', threshold: 1550 },
];

export const wardrobe = [
  // Ці ідентифікатори зберігаються у профілях разом із покупками.
  { kind: 'reading', id: 'rose', name: 'Детектив про зниклу дівчину', price: 0 },
  { kind: 'reading', id: 'forest', name: 'Жахастик про клоуна', price: 50, old: 5 },
  { kind: 'reading', id: 'stars', name: 'Фантастика про постапокаліпсис', price: 140, old: 10 },
  { kind: 'reading', id: 'ocean', name: 'Фентезі про острів, де не старіють', price: 240, old: 15 },
  { kind: 'frames', id: 'pink', name: 'Рожева оправа', price: 0 },
  { kind: 'frames', id: 'blue', name: 'Синя оправа', price: 50, old: 5 },
  { kind: 'frames', id: 'round', name: 'Круглі окуляри', price: 140, old: 10 },
  { kind: 'frames', id: 'cat', name: 'Фіолетова оправа', price: 240, old: 15 },
  { kind: 'hat', id: 'none', name: 'Без головного убору', price: 0 },
  { kind: 'hat', id: 'beret', name: 'Берет', price: 50, old: 10 },
  { kind: 'hat', id: 'beanie', name: 'В’язана шапка', price: 140, old: 15 },
  { kind: 'hat', id: 'cap', name: 'Синя кепка', price: 240, old: 5 },
  { kind: 'bag', id: 'none', name: 'Без шопера', price: 0 },
  { kind: 'bag', id: 'flower', name: 'Книжковий клуб', price: 50, old: 5 },
  { kind: 'bag', id: 'moon', name: 'Тут є книжки', price: 140, old: 10 },
  { kind: 'bag', id: 'heart', name: 'Заради сюжету', price: 240, old: 15 },
];

function garment(kind, id) {
  return wardrobe.find(item => item.kind === kind && item.id === id);
}

export function owns(profile, kind, id) {
  const item = garment(kind, id);
  if (item) return item.price === 0 || profile.purchased.includes(`${kind}:${id}`);
  return items.some(item =>
    item.kind === kind && item.id === id &&
    (item.threshold <= profile.total || item.old <= profile.legacyTotal)
  );
}

export function selectStyle(profile, kind, id) {
  if (!Object.hasOwn(profile.styles, kind) || !owns(profile, kind, id)) return false;
  if (kind === 'book') {
    const books = profile.styles.book;
    if (!books.includes(id)) books.push(id);
    else if (books.length > 1) books.splice(books.indexOf(id), 1);
    else return false;
  } else {
    profile.styles[kind] = id;
  }
  return true;
}

export function equip(profile, kind, id) {
  if (!garment(kind, id) || !owns(profile, kind, id)) return false;
  profile.outfit[kind] = id;
  return true;
}

function purchase(profile, { kind, id, price }) {
  if (owns(profile, kind, id) || count(profile.coins) < price) return false;
  profile.coins -= price;
  profile.purchased.push(`${kind}:${id}`);
  return true;
}

export function buy(profile, kind, id) {
  const item = garment(kind, id);
  if (!item || !purchase(profile, item)) return false;
  profile.outfit[kind] = id;
  return true;
}

function count(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

export function loadProfile() {
  let data;
  try {
    data = {};
    for (const version of [3, 2, 1]) {
      const stored = localStorage.getItem(`book-tower:v${version}`);
      if (stored === null) continue;
      const parsed = JSON.parse(stored);
      if (parsed?.version === version) data = parsed;
      break;
    }
  } catch {
    // Пошкоджений запис або заборонений доступ до сховища.
    data = {};
  }

  const profile = {
    version: 3,
    sound: data.sound !== false,
    tutorial: data.tutorial !== false,
    total: count(data.total),
    coins: count(data.total),
    purchased: [],
    legacyTotal: Math.min(count(data.total), count(data.version === 3 ? data.legacyTotal : data.total)),
    legacyPurchases: [],
    outfit: { reading: 'rose', frames: 'pink', hat: 'none', bag: 'none' },
    record: count(data.version === 1 ? data.records?.endless : data.record),
    styles: { book: ['classic'], hanger: 'rope', table: 'wood', effect: 'sparkles' },
  };
  const saved = data.styles?.book;
  const books = Array.isArray(saved) ? saved : [saved];
  const valid = [...new Set(books.filter(id => owns(profile, 'book', id)))];
  if (valid.length) profile.styles.book = valid;
  for (const kind of ['hanger', 'table', 'effect']) {
    selectStyle(profile, kind, data.styles?.[kind]);
  }
  // Відновлюємо витрати за цінами на момент покупки. Нові монети
  // не можна витратити заднім числом за старими цінами.
  if (data.version >= 2) {
    const legacy = data.version === 2 ? data.purchased : data.legacyPurchases;
    if (Array.isArray(legacy)) {
      profile.coins = profile.legacyTotal;
      for (const key of legacy) {
        const item = wardrobe.find(entry => `${entry.kind}:${entry.id}` === key);
        if (item?.old && purchase(profile, { ...item, price: item.old })) profile.legacyPurchases.push(key);
      }
      profile.coins += profile.total - profile.legacyTotal;
    }
    if (Array.isArray(data.purchased)) {
      for (const key of data.purchased) {
        const item = wardrobe.find(entry => `${entry.kind}:${entry.id}` === key);
        if (item) purchase(profile, item);
      }
    }
    for (const kind of Object.keys(profile.outfit)) {
      equip(profile, kind, data.outfit?.[kind]);
    }
  }
  return profile;
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
    return true;
  } catch {
    // У приватному режимі прогрес залишається в пам’яті вкладки.
    return false;
  }
}

export function finish(profile, { score, height }) {
  const previous = profile.record;
  const record = Math.max(previous, count(score));
  profile.record = record;

  const before = profile.total;
  const earned = Math.min(Number.MAX_SAFE_INTEGER - before, count(height));
  profile.total += earned;
  profile.coins += earned;
  const unlocks = items.filter(({ threshold, old }) =>
    !(old <= profile.legacyTotal) && before < threshold && threshold <= profile.total);
  return { unlocks, record, newRecord: record > previous, earned };
}
