import { DAY, MIN } from './util';
import type { Card, QRec } from './types';

/** Khoảng cách ôn (ngày) theo bậc: bậc 1..5 = 1, 3, 7, 14, 30 ngày. Bậc 0 = ôn lại sau 10 phút. */
export const LADDER = [0, 1, 3, 7, 14, 30];
export const RELEARN = 10 * MIN;
export type Grade = 'again' | 'good' | 'easy';

const fuzz = (days: number) => (days < 7 ? days : days * (0.92 + Math.random() * 0.16)); // tránh dồn thẻ vào một ngày

export function gradeCard(c: Card | undefined, g: Grade, now = Date.now()): Card {
  const cur: Card = c ?? { stage: 0, due: 0, lapses: 0, reps: 0, last: 0 };
  if (g === 'again') {
    const lapses = cur.lapses + 1;
    return { ...cur, stage: 0, due: now + RELEARN, lapses, reps: cur.reps + 1, last: now, hard: cur.hard || lapses >= 3 };
  }
  const stage = Math.min(cur.stage + (g === 'easy' ? 2 : 1), 5);
  return { ...cur, stage, due: now + fuzz(LADDER[stage]) * DAY, reps: cur.reps + 1, last: now };
}
export function gradeQ(r: QRec | undefined, ok: boolean, now = Date.now()): QRec {
  const cur: QRec = r ?? { n: 0, ok: 0, box: 0, due: 0, wrong: false, last: 0 };
  if (!ok) return { n: cur.n + 1, ok: cur.ok, box: 0, due: now + RELEARN, wrong: true, last: now };
  const box = Math.min(cur.box + 1, 5);
  return { n: cur.n + 1, ok: cur.ok + 1, box, due: now + fuzz(LADDER[box]) * DAY, wrong: false, last: now };
}
export type Mastery = 'new' | 'learning' | 'young' | 'mature';
export const mastery = (c?: Card): Mastery => (!c ? 'new' : c.stage <= 1 ? 'learning' : c.stage <= 3 ? 'young' : 'mature');
export const masteryLabel: Record<Mastery, string> = { new: 'Chưa học', learning: 'Đang học', young: 'Khá chắc', mature: 'Thuộc' };
