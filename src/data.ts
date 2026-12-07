import partsJson from './data/parts.json';
import vocabJson from './data/vocab.json';
import type { Part, Vocab, Q, Lesson } from './types';

export const parts = partsJson as unknown as Part[];
export const vocab = vocabJson as unknown as Vocab[];
export const partOrder = ['part1', 'part2', 'part3', 'part4', 'part5', 'part6', 'part7'];
export const sortedParts = [...parts].sort((a, b) => partOrder.indexOf(a.id) - partOrder.indexOf(b.id));
const NL = String.fromCharCode(10);
const LISTEN = new Set(['part1', 'part2', 'part3', 'part4']);

export const qById = new Map<string, Q>();
export const partQs: Record<string, Q[]> = {};
export const drillQs: Record<string, Q[]> = {};
export const lessonOf = new Map<string, { part: Part; lesson: Lesson }>();

for (const p of parts) {
  partQs[p.id] = [];
  drillQs[p.id] = [];
  for (const g of p.groups) for (const t of g.topics) {
    if (t.kind === 'lesson') {
      lessonOf.set(t.id, { part: p, lesson: t });
      t.practice.forEach((r, i) => {
        const q: Q = { id: `${t.id}-p${i}`, part: p.id, partName: p.name, topic: t.title, kind: 'practice', stem: r.q, opts: r.opts, a: r.a, full: r.full, vi: r.vi, hint: r.hint, listening: LISTEN.has(p.id) };
        qById.set(q.id, q); partQs[p.id].push(q);
      });
    } else if (t.kind === 'drill') {
      t.questions.forEach((r, i) => {
        const q: Q = { id: `${t.id}-d${i}`, part: p.id, partName: p.name, topic: 'Luyện theo Part', kind: 'drill', stem: r.q, ctx: r.ctx?.split(NL).map((x) => x.trimEnd()).join(NL), script: r.script, opts: r.opts, a: r.a, why: r.why, listening: LISTEN.has(p.id) };
        qById.set(q.id, q); partQs[p.id].push(q); drillQs[p.id].push(q);
      });
    }
  }
}
export const vocabById = new Map(vocab.map((v) => [v.id, v]));
export const vocabByWord = new Map(vocab.map((v) => [v.word.toLowerCase(), v]));
for (const v of vocab) {
  const q: Q = { id: `v${v.id}`, part: 'vocab', partName: 'Từ vựng', topic: v.word, kind: 'vocab', stem: v.q, opts: v.opts, a: v.a, full: v.full, vi: v.vi, hint: v.hint, listening: false, vocabId: v.id };
  qById.set(q.id, q);
}
export const days = [...new Set(vocab.map((v) => v.day))].sort((a, b) => (a || 99) - (b || 99));
export const dayLabel = (d: number) => (d === 0 ? 'Trang rời 25–39' : `Ngày ${d}`);
export const partTitle = (id: string) => { const p = parts.find((x) => x.id === id); return p ? `${p.name} · ${p.title}` : id; };

// ---- Đề nghe có audio thật ----
import listenJson from './data/listening.json';
import type { LSet } from './types';
export const listenSets = listenJson as unknown as LSet[];
export const listenQ = (setId: string, n: number) => `lt-${setId}-${n}`;
for (const s of listenSets) for (const pt of s.parts) {
  const name = parts.find((x) => x.id === pt.part)?.name ?? pt.part;
  for (const g of pt.groups) for (const q of g.qs) {
    const script = pt.part === 'part3' || pt.part === 'part4'
      ? (g.script ?? []).map(([sp, t]) => (sp === 'M' ? 'Man: ' : sp === 'W' ? 'Woman: ' : '') + t).join(NL) : undefined;
    qById.set(listenQ(s.id, q.n), { id: listenQ(s.id, q.n), part: pt.part, partName: name, topic: s.title, kind: 'drill', stem: q.stem, opts: q.opts, a: q.a, why: q.why, listening: true, audio: g.audio, scene: g.scene, blind: pt.part === 'part1' || pt.part === 'part2', script });
  }
}
