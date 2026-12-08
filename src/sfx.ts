// Hiệu ứng âm thanh tạo bằng Web Audio (không cần file, không tốn dung lượng, chạy offline).
// Cách làm giống HT_Schedule: mỗi nốt = [tần số Hz, bắt đầu (s), độ dài (s), kiểu sóng, âm lượng, tần số cuối (trượt tần, tuỳ chọn)].
type Note = [number, number, number, OscillatorType, number, number?];
export type Sfx = 'tick' | 'flip' | 'ok' | 'bad' | 'again' | 'good' | 'easy' | 'finish' | 'levelup' | 'goal' | 'start' | 'swap';

const S: Record<Sfx, Note[]> = {
  tick:    [[1400, 0, .04, 'triangle', .12]],
  swap:    [[520, 0, .07, 'sine', .12, 760]],
  flip:    [[260, 0, .11, 'triangle', .14, 640], [900, .05, .06, 'sine', .05]],
  ok:      [[1047, 0, .16, 'triangle', .26], [1568, .11, .42, 'triangle', .26], [2093, .11, .35, 'sine', .07]],
  bad:     [[330, 0, .16, 'sine', .22], [247, .13, .34, 'sine', .22]],
  again:   [[520, 0, .12, 'sine', .2], [392, .09, .26, 'sine', .2]],
  good:    [[784, 0, .14, 'triangle', .24], [1175, .1, .34, 'triangle', .24]],
  easy:    [[784, 0, .12, 'triangle', .24], [1047, .09, .12, 'triangle', .24], [1568, .18, .4, 'triangle', .24]],
  start:   [[500, 0, .22, 'sine', .18, 1300]],
  finish:  [[523, 0, .16, 'triangle', .26], [659, .13, .16, 'triangle', .26], [784, .26, .16, 'triangle', .26], [1047, .39, .6, 'triangle', .28], [1568, .39, .5, 'sine', .08]],
  goal:    [[2093, 0, .08, 'square', .08], [2637, .07, .5, 'triangle', .26], [3136, .07, .5, 'sine', .09]],
  levelup: [[523, 0, .14, 'triangle', .25], [659, .11, .14, 'triangle', .25], [784, .22, .14, 'triangle', .25], [1047, .33, .14, 'triangle', .25], [1319, .44, .5, 'triangle', .28], [2093, .44, .5, 'sine', .08]],
};
const cfg = { on: true, volume: 0.7 };
export const setSfxConfig = (on: boolean, volume: number) => { cfg.on = on; cfg.volume = volume; };

let ctx: AudioContext | null = null;
const AC = typeof window !== 'undefined' ? (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext) : undefined;

// iPhone: chỉ bật được AudioContext trong lúc người dùng chạm, và công tắc im lặng chặn Web Audio.
// Ở cú chạm đầu tiên: tạo sẵn AudioContext và phát đoạn im lặng bằng thẻ audio để iOS coi là "phát nhạc".
function silentWav() {
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b);
  const w = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  new Uint8Array(b, 44).fill(128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
let unlocked = false;
function unlock() {
  if (unlocked) return; unlocked = true;
  try { if (AC) { ctx = ctx ?? new AC(); void ctx.resume(); } void new Audio(silentWav()).play().catch(() => {}); } catch { /* bỏ qua */ }
  for (const e of ['pointerdown', 'touchend', 'keydown']) window.removeEventListener(e, unlock);
}
if (typeof window !== 'undefined') for (const e of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(e, unlock, { passive: true });

export function play(name: Sfx, force = false) {
  if ((!cfg.on && !force) || !AC) return;
  try {
    ctx = ctx ?? new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime;
    for (const [f, d, dur, type, vol, end] of S[name]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), v = Math.max(0.0002, vol * cfg.volume);
      o.type = type; o.frequency.setValueAtTime(f, t0 + d);
      if (end) o.frequency.exponentialRampToValueAtTime(end, t0 + d + dur);
      g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(v, t0 + d + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + dur);
      o.connect(g).connect(ctx.destination); o.start(t0 + d); o.stop(t0 + d + dur + 0.05);
    }
  } catch { /* không phát được thì thôi */ }
}
