import { useSyncExternalStore } from 'react';
import type { Progress, Settings, DayLog, Q, TestRec } from './types';
import { gradeCard, gradeQ, type Grade } from './srs';
import { dayKey, DAY } from './util';
import { play, setSfxConfig } from './sfx';
import { toast } from './ui';

const KEY = 'toeic.v1';
export const defaultSettings: Settings = { goal: 40, newPerDay: 12, dir: 'en-vi', rate: 0.9, theme: 'auto', autoSpeak: false, sound: true, volume: 0.7 };
const blank = (): Progress => ({ v: 1, cards: {}, qs: {}, log: {}, settings: { ...defaultSettings }, xp: 0, tests: [] });

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const p = JSON.parse(raw);
    return { ...blank(), ...p, settings: { ...defaultSettings, ...(p.settings ?? {}) } };
  } catch { return blank(); }
}
let state: Progress = load();
const subs = new Set<() => void>();
function commit(next: Progress) {
  const prev = state;
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ }
  applyTheme(); subs.forEach((f) => f());
  celebrate(prev, next);
}
export const getState = () => state;
function celebrate(a: Progress, b: Progress) {
  if (b.xp <= a.xp) return;
  const l0 = levelOf(a.xp).lv, l1 = levelOf(b.xp).lv; const k = dayKey();
  const d = (p: Progress) => (p.log[k]?.cards ?? 0) + (p.log[k]?.qs ?? 0);
  if (l1 > l0) setTimeout(() => { play('levelup'); toast('Lên cấp ' + l1 + '!', 'level', 'Tiếp tục phát huy nhé'); }, 450);
  else if (d(a) < b.settings.goal && d(b) >= b.settings.goal) setTimeout(() => { play('goal'); toast('Đạt mục tiêu hôm nay', 'ok', d(b) + '/' + b.settings.goal + ' lượt ôn'); }, 450);
}
export function useProgress(): Progress { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state); }

export function applyTheme() {
  setSfxConfig(state.settings.sound, state.settings.volume);
  const t = state.settings.theme;
  if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
}

function bump(log: Progress['log'], patch: Partial<DayLog>, now = Date.now()) {
  const k = dayKey(now); const cur = log[k] ?? { xp: 0, cards: 0, qs: 0, ok: 0, newCards: 0, ms: 0 };
  const next = { ...cur };
  for (const [a, b] of Object.entries(patch)) (next as Record<string, number>)[a] += b as number;
  return { ...log, [k]: next };
}

export const actions = {
  review(id: number, g: Grade) {
    const was = state.cards[id];
    const xp = g === 'again' ? 2 : g === 'good' ? 5 : 6;
    commit({ ...state, xp: state.xp + xp, cards: { ...state.cards, [id]: gradeCard(was, g) }, log: bump(state.log, { xp, cards: 1, newCards: was ? 0 : 1 }) });
  },
  answer(q: Q, ok: boolean, ms = 0) {
    const xp = ok ? 10 : 2;
    const next: Progress = { ...state, xp: state.xp + xp, qs: { ...state.qs, [q.id]: gradeQ(state.qs[q.id], ok) }, log: bump(state.log, { xp, qs: 1, ok: ok ? 1 : 0, ms }) };
    // Câu từ vựng cũng cập nhật thẻ tương ứng
    if (q.vocabId !== undefined) {
      const c = state.cards[q.vocabId];
      if (!ok) next.cards = { ...state.cards, [q.vocabId]: gradeCard(c, 'again') };
      else if (!c) next.cards = { ...state.cards, [q.vocabId]: gradeCard(c, 'good') };
    }
    commit(next);
  },
  toggleHard(id: number) {
    const c = state.cards[id] ?? { stage: 0, due: 0, lapses: 0, reps: 0, last: 0 };
    commit({ ...state, cards: { ...state.cards, [id]: { ...c, hard: !c.hard } } });
  },
  setSettings(p: Partial<Settings>) { commit({ ...state, settings: { ...state.settings, ...p } }); },
  addTest(t: TestRec) { commit({ ...state, tests: [...state.tests, t], xp: state.xp + Math.round(t.score / 2) }); },
  exportJSON() { return JSON.stringify(state); },
  importJSON(s: string) { const p = JSON.parse(s); if (p?.v !== 1) throw new Error('bad'); commit({ ...blank(), ...p, settings: { ...defaultSettings, ...p.settings } }); },
  reset() { commit(blank()); },
};

export const levelOf = (xp: number) => { const lv = Math.floor(Math.sqrt(xp / 40)) + 1; const base = 40 * (lv - 1) ** 2, nxt = 40 * lv ** 2; return { lv, into: xp - base, need: nxt - base }; };
export function streakOf(log: Progress['log']) {
  let n = 0; let t = Date.now();
  if (!(log[dayKey(t)]?.xp > 0)) t -= DAY; // hôm nay chưa học vẫn giữ chuỗi đến hết ngày
  while (log[dayKey(t)]?.xp > 0) { n++; t -= DAY; }
  return n;
}
export const today = (p: Progress): DayLog => p.log[dayKey()] ?? { xp: 0, cards: 0, qs: 0, ok: 0, newCards: 0, ms: 0 };
