let voices: SpeechSynthesisVoice[] = [];
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
function load() { voices = synth?.getVoices() ?? []; }
if (synth) { load(); synth.addEventListener?.('voiceschanged', load); }
export const ttsSupported = !!synth;

function pick(gender: 'f' | 'm' | 'any') {
  const en = voices.filter((v) => /^en[-_](US|GB|AU)/i.test(v.lang) || v.lang.toLowerCase().startsWith('en'));
  const rx = gender === 'f' ? /(female|zira|samantha|aria|jenny|libby|google uk english female|karen|susan|emma)/i : gender === 'm' ? /(\bmale\b|david|mark|guy|ryan|daniel|alex|george|google uk english male)/i : null;
  return (rx && en.find((v) => rx.test(v.name))) || en.find((v) => /us/i.test(v.lang)) || en[0];
}
export function stop() { synth?.cancel(); }
export type Seg = { text: string; gender?: 'f' | 'm' | 'any'; pause?: number };

/** Đọc lần lượt các đoạn; resolve khi xong. */
export function speak(segs: Seg[] | string, rate = 0.9, onEnd?: () => void) {
  if (!synth) { onEnd?.(); return; }
  synth.cancel();
  const list: Seg[] = typeof segs === 'string' ? [{ text: segs }] : segs;
  list.forEach((s, i) => {
    const u = new SpeechSynthesisUtterance(s.text);
    u.lang = 'en-US'; u.rate = rate;
    const v = pick(s.gender ?? 'any'); if (v) u.voice = v;
    if (s.gender === 'f') u.pitch = 1.1; if (s.gender === 'm') u.pitch = 0.85;
    if (i === list.length - 1 && onEnd) { u.onend = onEnd; u.onerror = onEnd; }
    synth.speak(u);
    if (s.pause) { const p = new SpeechSynthesisUtterance(' '); p.volume = 0; p.rate = 0.5; synth.speak(p); }
  });
}
/** Tách hội thoại "Man: ... Woman: ..." thành các đoạn với giọng khác nhau. */
export function dialogueSegs(text: string): Seg[] {
  const re = /(Man|Woman|Speaker|Man 1|Man 2|Woman 1|Woman 2):\s*/g;
  const parts: Seg[] = []; let last = 0; let g: Seg['gender'] = 'any'; let m: RegExpExecArray | null;
  const push = (t: string, gg: Seg['gender']) => { const x = t.trim(); if (x) parts.push({ text: x, gender: gg }); };
  while ((m = re.exec(text))) { push(text.slice(last, m.index), g); g = /Woman/i.test(m[1]) ? 'f' : /Man/i.test(m[1]) ? 'm' : 'any'; last = re.lastIndex; }
  push(text.slice(last), g);
  return parts.length ? parts : [{ text }];
}
