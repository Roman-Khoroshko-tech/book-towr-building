const KEY = 'book-tower:v1';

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

export function owns(profile, kind, id) {
  return items.some(item =>
    item.kind === kind && item.id === id && item.threshold <= profile.total
  );
}

function count(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

export function loadProfile() {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(KEY));
  } catch {
    // Пошкоджений запис або заборонений доступ до сховища.
  }
  if (data?.version !== 1) data = {};

  const daily = {};
  for (const [date, value] of Object.entries(data.records?.daily ?? {})) {
    if (/^\d{4}-\d\d-\d\d$/.test(date)) daily[date] = count(value);
  }
  const profile = {
    version: 1,
    sound: data.sound !== false,
    tutorial: data.tutorial !== false,
    total: count(data.total),
    records: {
      endless: count(data.records?.endless),
      cozy: count(data.records?.cozy),
      daily,
    },
    styles: { book: 'classic', hanger: 'rope' },
  };
  for (const kind of Object.keys(profile.styles)) {
    const id = data.styles?.[kind];
    if (owns(profile, kind, id)) profile.styles[kind] = id;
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

export function getRecord(profile, mode, date) {
  return mode === 'daily' ? profile.records.daily[date] ?? 0 : profile.records[mode];
}

export function finish(profile, game) {
  const { mode, date, score, height } = game;
  const previous = getRecord(profile, mode, date);
  const record = Math.max(previous, score);
  if (mode === 'daily') profile.records.daily[date] = record;
  else profile.records[mode] = record;

  const before = profile.total;
  profile.total = Math.min(Number.MAX_SAFE_INTEGER, before + height);
  const unlocks = items.filter(({ threshold }) => before < threshold && threshold <= profile.total);
  return { unlocks, record, newRecord: record > previous };
}
