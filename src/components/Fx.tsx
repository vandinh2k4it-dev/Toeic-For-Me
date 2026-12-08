import { useEffect, useRef, useState } from 'react';
import { useToasts } from '../ui';
import Icon from './Icon';

const B: [number, number, number, number, number][] = [[6, 70, 26, 0, 30], [14, 120, 34, -12, -40], [22, 46, 22, -6, 20], [31, 90, 30, -20, -25], [40, 60, 24, -3, 35], [49, 140, 38, -16, 30], [57, 50, 21, -9, -20], [65, 100, 32, -24, 40], [73, 66, 25, -14, -35], [81, 130, 36, -8, 25], [88, 54, 23, -18, -30], [94, 84, 29, -5, 20]];
/** Bong bóng trôi nhẹ ở nền (chỉ transform/opacity, không chặn thao tác). */
export function Bubbles() {
  return <div className="bubble-layer" aria-hidden="true">{B.map(([l, s, d, dl, dr], i) => <span key={i} className="bubble" style={{ left: `${l}%`, width: s, height: s, animationDuration: `${d}s`, animationDelay: `${dl}s`, ['--drift' as string]: `${dr}px` }} />)}</div>;
}
/** Vệt sáng đi theo con trỏ trên mọi phần tử .spot (bỏ qua màn cảm ứng). */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover:hover)').matches) return;
    const h = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.('.spot,.panel,a.tile,.cta,.lesson') as HTMLElement | null; if (!el) return;
      const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', h, { passive: true }); return () => document.removeEventListener('pointermove', h);
  }, []);
}
export function Toasts() {
  const t = useToasts();
  return <div className="toasts" aria-live="polite">{t.map((x) => <div key={x.id} className={`toast ${x.kind}`}><span className="ti"><Icon n={x.kind === 'level' ? 'star' : x.kind === 'ok' ? 'check' : 'bolt'} s={18} /></span><div><b>{x.msg}</b>{x.sub && <small>{x.sub}</small>}</div></div>)}</div>;
}
/** Số đếm lên mượt khi hiện. */
export function Num({ n, ms = 700 }: { n: number; ms?: number }) {
  const [v, setV] = useState(0); const from = useRef(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(n); return; }
    const a = from.current, t0 = performance.now(); let raf = 0;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); setV(Math.round(a + (n - a) * e)); if (k < 1) raf = requestAnimationFrame(f); else from.current = n; };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [n]);
  return <span className="tnum">{v}</span>;
}
