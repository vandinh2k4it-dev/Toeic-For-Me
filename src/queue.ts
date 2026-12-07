import { vocab, partQs, qById, sortedParts } from './data';
import type { Progress, Q } from './types';
import { shuffle, dayKey } from './util';
import { mastery } from './srs';

export type VFilter = 'smart' | 'due' | 'new' | 'hard' | 'all' | `day-${number}`;
export const dueCards = (p: Progress, now = Date.now()) => vocab.filter((v) => { const c = p.cards[v.id]; return c && c.due <= now; }).sort((a, b) => p.cards[a.id].due - p.cards[b.id].due);
export const newCards = (p: Progress) => vocab.filter((v) => !p.cards[v.id]);
export const dueQs = (p: Progress, now = Date.now()) => Object.entries(p.qs).filter(([, r]) => r.due <= now).sort((a, b) => a[1].due - b[1].due).map(([id]) => qById.get(id)!).filter(Boolean);
export const wrongQs = (p: Progress, part?: string) => Object.entries(p.qs).filter(([, r]) => r.wrong).map(([id]) => qById.get(id)!).filter((q) => q && q.kind !== 'vocab' && (!part || q.part === part));

export function vocabQueue(p: Progress, f: VFilter, newLimit = Math.max(0, p.settings.newPerDay - (p.log[dayKey()]?.newCards ?? 0))) {
  const now = Date.now();
  if (f === 'due') return dueCards(p, now);
  if (f === 'new') return newCards(p).slice(0, 200);
  if (f === 'hard') return vocab.filter((v) => p.cards[v.id]?.hard);
  if (f === 'all') return vocab;
  if (f.startsWith('day-')) { const d = +f.slice(4); return vocab.filter((v) => v.day === d); }
  return [...dueCards(p, now), ...newCards(p).slice(0, newLimit)];
}

/** Điểm yếu theo Part: tỷ lệ đúng thấp + nhiều câu sai. */
export function weakParts(p: Progress) {
  return sortedParts.map((pt) => {
    const qs = partQs[pt.id]; let n = 0, ok = 0, wrong = 0;
    for (const q of qs) { const r = p.qs[q.id]; if (r) { n += r.n; ok += r.ok; if (r.wrong) wrong++; } }
    return { id: pt.id, name: pt.name, title: pt.title, n, ok, wrong, acc: n ? ok / n : null, total: qs.length, tried: qs.filter((q) => p.qs[q.id]).length };
  });
}

export interface Item { kind: 'card' | 'q'; id: string }
/** Phiên học thông minh hằng ngày: trộn xen kẽ thẻ đến hạn + từ mới + câu sai + câu của Part yếu. */
export function buildSession(p: Progress, size = 30): Item[] {
  const now = Date.now();
  const cards = dueCards(p, now).slice(0, Math.ceil(size * 0.55)).map((v) => ({ kind: 'card' as const, id: String(v.id) }));
  const budget = Math.max(0, p.settings.newPerDay - (p.log[dayKey()]?.newCards ?? 0));
  const fresh = newCards(p).slice(0, Math.min(budget, Math.ceil(size * 0.25))).map((v) => ({ kind: 'card' as const, id: String(v.id) }));
  const dq = dueQs(p, now).filter((q) => q.kind !== 'vocab');
  const wrongs = shuffle(wrongQs(p).filter((q) => !dq.includes(q)));
  const qItems: Q[] = [...dq, ...wrongs].slice(0, Math.ceil(size * 0.3));
  // bổ sung câu mới từ Part yếu nhất
  const need = Math.max(0, Math.ceil(size * 0.2) - qItems.length);
  if (need) {
    const wp = [...weakParts(p)].sort((a, b) => (a.acc ?? 0.5) - (b.acc ?? 0.5) || a.tried - b.tried);
    const pool: Q[] = [];
    for (const w of wp) { pool.push(...shuffle(partQs[w.id].filter((q) => !p.qs[q.id]))); if (pool.length >= need * 2) break; }
    qItems.push(...pool.slice(0, need));
  }
  const q = qItems.map((x) => ({ kind: 'q' as const, id: x.id }));
  // xen kẽ: thẻ ôn, từ mới, câu hỏi
  const out: Item[] = []; const a = [...cards], b = [...fresh], c = [...q];
  while (a.length || b.length || c.length) { for (const arr of [a, a, c, b]) { const x = arr.shift(); if (x) out.push(x); } }
  return out.slice(0, size + 6);
}
export const stats = (p: Progress) => {
  const m = { new: 0, learning: 0, young: 0, mature: 0 };
  for (const v of vocab) m[mastery(p.cards[v.id])]++;
  return m;
};
