import { BACKGROUNDS, PEOPLE, POOPS } from './config.js';

const KEY = 'unchi-chicken-race:v1';
const DEFAULTS = { background: 'plain', person: 'casual', poop: 'normal', muted: false };

export function browserStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // 保存を禁止している環境
  }
}

// 保存に失敗しても、開いている間はメモリ上の値で遊べる
export function createStore(backend) {
  let saved = {};
  try {
    saved = JSON.parse(backend?.getItem(KEY)) ?? {};
  } catch {
    saved = {};
  }

  const settings = { ...DEFAULTS };
  if (Object.hasOwn(BACKGROUNDS, saved.settings?.background ?? '')) settings.background = saved.settings.background;
  if (Object.hasOwn(PEOPLE, saved.settings?.person ?? '')) settings.person = saved.settings.person;
  if (Object.hasOwn(POOPS, saved.settings?.poop ?? '')) settings.poop = saved.settings.poop;
  settings.muted = saved.settings?.muted === true;

  const records = {};
  for (const [key, value] of Object.entries(saved.records ?? {})) {
    if (Number.isFinite(value) && value > 0) records[key] = value;
  }

  function persist() {
    try {
      backend?.setItem(KEY, JSON.stringify({ settings, records }));
    } catch {
      // 容量不足や保存禁止。遊べることを優先する
    }
  }

  const keyOf = (difficulty, poop) => `${difficulty}:${poop}`;
  const best = (difficulty, poop) => records[keyOf(difficulty, poop)] ?? null;

  return {
    settings,
    best,
    updateSettings(patch) {
      Object.assign(settings, patch);
      persist();
    },
    // 更新したら true
    submit(difficulty, poop, distance) {
      const previous = best(difficulty, poop);
      if (previous !== null && distance >= previous) return false;
      records[keyOf(difficulty, poop)] = distance;
      persist();
      return true;
    },
  };
}
