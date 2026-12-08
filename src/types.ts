export interface RawQ { ctx?: string; script?: string; q: string; opts: string[]; a: number; full?: string; vi?: string; hint?: string; why?: string }
export interface Lesson { id: string; title: string; kind: 'lesson'; rule: string; hint: string; example: string; exampleVi: string; table?: string[][]; practice: RawQ[] }
export interface Notes { id: string; title: string; kind: 'notes'; notes: string[] }
export interface Drill { id: string; title: string; kind: 'drill'; questions: RawQ[] }
export type Topic = Lesson | Notes | Drill;
export interface Group { id: string; title: string; intro: string; table?: string[][]; topics: Topic[] }
export interface Part { id: string; name: string; title: string; intro: string; steps: { t: string; d: string }[]; groups: Group[] }
export interface Vocab { id: number; word: string; day: number; meaning: string; phrase: string; related: string[]; q: string; opts: string[]; a: number; full: string; vi: string; hint: string }

export interface Q {
  id: string; part: string; partName: string; topic: string; kind: 'vocab' | 'practice' | 'drill';
  stem: string; ctx?: string; script?: string; opts: string[]; a: number; full?: string; vi?: string; hint?: string; why?: string; listening: boolean; vocabId?: number; audio?: string; scene?: string; blind?: boolean;
}
export interface Card { stage: number; due: number; lapses: number; reps: number; hard?: boolean; last: number }
export interface QRec { n: number; ok: number; box: number; due: number; wrong: boolean; last: number }
export interface DayLog { xp: number; cards: number; qs: number; ok: number; newCards: number; ms: number }
export interface Settings {
  goal: number; newPerDay: number; dir: 'en-vi' | 'vi-en' | 'cloze'; rate: number; theme: 'auto' | 'light' | 'dark'; speakFlip: boolean; sound: boolean; volume: number;
}
export interface TestRec { t: number; score: number; total: number; secs: number; byPart: Record<string, [number, number]> }
export interface Progress { v: 1; cards: Record<number, Card>; qs: Record<string, QRec>; log: Record<string, DayLog>; settings: Settings; xp: number; tests: TestRec[] }

export interface LQ { n: number; stem: string; opts: string[]; a: number; why: string }
export interface LGroup { id: string; scene?: string; gist: string; audio: string; script?: [string, string][]; qs: LQ[] }
export interface LSet { id: string; title: string; desc: string; parts: { part: string; title: string; groups: LGroup[] }[] }
