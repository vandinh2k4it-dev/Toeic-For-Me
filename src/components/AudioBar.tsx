import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** Trình phát mp3: tải thành blob (để cache offline và tua được trên mọi trình duyệt). once = chỉ nghe một lần như thi thật. */
export default function AudioBar({ src, autoplay, once }: { src: string; autoplay?: boolean; once?: boolean }) {
  const a = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState(''); const [err, setErr] = useState(false);
  const [playing, setPlaying] = useState(false); const [t, setT] = useState(0); const [dur, setDur] = useState(0); const [slow, setSlow] = useState(false); const [ended, setEnded] = useState(false);
  useEffect(() => {
    let alive = true, obj = '';
    setUrl(''); setErr(false); setT(0); setEnded(false); setPlaying(false);
    fetch(src).then((r) => { if (!r.ok) throw new Error('x'); return r.blob(); }).then((b) => { if (!alive) return; obj = URL.createObjectURL(b); setUrl(obj); }).catch(() => alive && setErr(true));
    return () => { alive = false; if (obj) URL.revokeObjectURL(obj); };
  }, [src]);
  useEffect(() => { if (url && autoplay) a.current?.play().catch(() => {}); }, [url]);
  useEffect(() => { if (a.current) a.current.playbackRate = slow ? 0.8 : 1; }, [slow, url]);
  const locked = !!once && ended;
  const toggle = () => { const el = a.current; if (!el || locked) return; if (el.paused) { if (el.ended) el.currentTime = 0; el.play(); } else el.pause(); };
  return (
    <div className="abar" role="group" aria-label="Trình phát audio">
      <audio ref={a} src={url || undefined} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setEnded(true); }} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} />
      <button type="button" className="btn primary play" onClick={toggle} disabled={!url || locked} aria-label={playing ? 'Tạm dừng' : 'Phát'}>
        {playing ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg> : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" /></svg>}
        <span>{err ? 'Lỗi tải' : !url ? 'Đang tải…' : locked ? 'Đã nghe' : playing ? 'Tạm dừng' : ended ? 'Nghe lại' : 'Phát'}</span>
      </button>
      <input type="range" min={0} max={dur || 1} step={0.1} value={t} disabled={!url || !!once} onChange={(e) => { if (a.current) a.current.currentTime = +e.target.value; }} aria-label="Tua audio" />
      <span className="muted tm">{fmt(t)}/{fmt(dur)}</span>
      {!once && <button type="button" className={`btn small ${slow ? 'on' : ''}`} onClick={() => setSlow(!slow)} aria-pressed={slow} title="Tốc độ phát">{slow ? '0,8×' : '1×'}</button>}
      {!once && <button type="button" className="btn small icon-btn" onClick={() => { if (a.current) { a.current.currentTime = 0; a.current.play(); } }} aria-label="Phát lại từ đầu" title="Phát lại từ đầu"><Icon n="flip" s={16} /></button>}
      {err && <span className="ok-t" style={{ color: 'var(--bad)' }}>Không tải được audio. Kiểm tra mạng.</span>}
    </div>
  );
}
