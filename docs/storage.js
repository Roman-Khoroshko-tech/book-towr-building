const KEY = 'book-tower:v2';
const LEGACY_KEY = 'book-tower:v1';

// Пороги рахують усі вдалі посадки в завершених партіях.
export const items = [
  { kind: 'book', id: 'classic', name: 'Класика', threshold: 0 },
  { kind: 'book', id: 'antique', name: 'Стародрук', threshold: 5 },
  { kind: 'book', id: 'fantasy', name: 'Чари', threshold: 25 },
  { kind: 'book', id: 'noir', name: 'Нуар', threshold: 65 },
  { kind: 'hanger', id: 'rope', name: 'Мотузка', threshold: 0 },
  { kind: 'hanger', id: 'ribbon', name: 'Стрічка', threshold: 10 },
  { kind: 'hanger', id: 'robot', name: 'Роборука', threshold: 40 },
  { kind: 'hanger', id: 'web', name: 'Павутинка', threshold: 90 },
];

export const wardrobe = [
  { kind: 'reading', id: 'rose', name: 'Троянда', price: 0 },
  { kind: 'reading', id: 'forest', name: 'Лісові казки', price: 5 },
  { kind: 'reading', id: 'stars', name: 'Зоряний атлас', price: 10 },
  { kind: 'reading', id: 'ocean', name: 'За океаном', price: 15 },
  { kind: 'frames', id: 'pink', name: 'Рожева оправа', price: 0 },
  { kind: 'frames', id: 'blue', name: 'Синя оправа', price: 5 },
  { kind: 'frames', id: 'round', name: 'Круглі окуляри', price: 10 },
  { kind: 'frames', id: 'cat', name: 'Котяче око', price: 15 },
  { kind: 'hat', id: 'none', name: 'Без головного убору', price: 0 },
  { kind: 'hat', id: 'cap', name: 'Синя кепка', price: 5 },
  { kind: 'hat', id: 'beret', name: 'Берет', price: 10 },
  { kind: 'hat', id: 'beanie', name: 'Шапочка', price: 15 },
  { kind: 'bag', id: 'none', name: 'Без шопера', price: 0 },
  { kind: 'bag', id: 'flower', name: 'Квітка', price: 5 },
  { kind: 'bag', id: 'moon', name: 'Місяць', price: 10 },
  { kind: 'bag', id: 'heart', name: 'Серце', price: 15 },
];

function garment(kind, id) {
  return wardrobe.find(item => item.kind === kind && item.id === id);
}

export function owns(profile, kind, id) {
  const item = garment(kind, id);
  if (item) return item.price === 0 || profile.purchased.includes(`${kind}:${id}`);
  return items.some(item =>
    item.kind === kind && item.id === id && item.threshold <= profile.total
  );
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
    const current = localStorage.getItem(KEY);
    data = JSON.parse(current ?? localStorage.getItem(LEGACY_KEY));
    if (data?.version !== (current === null ? 1 : 2)) data = {};
  } catch {
    // Пошкоджений запис або заборонений доступ до сховища.
    data = {};
  }

  const profile = {
    version: 2,
    sound: data.sound !== false,
    tutorial: data.tutorial !== false,
    total: count(data.total),
    coins: count(data.total),
    purchased: [],
    outfit: { reading: 'rose', frames: 'pink', hat: 'none', bag: 'none' },
    record: count(data.version === 1 ? data.records?.endless : data.record),
    styles: { book: 'classic', hanger: 'rope' },
  };
  for (const kind of Object.keys(profile.styles)) {
    const id = data.styles?.[kind];
    if (owns(profile, kind, id)) profile.styles[kind] = id;
  }
  // Кожна складена книжка вже врахована в total, зокрема у старих збереженнях.
  // Віднімаємо лише дійсні покупки. Дублі й підроблений баланс ігноруємо.
  if (data.version === 2) {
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
  const unlocks = items.filter(({ threshold }) => before < threshold && threshold <= profile.total);
  return { unlocks, record, newRecord: record > previous, earned };
}
