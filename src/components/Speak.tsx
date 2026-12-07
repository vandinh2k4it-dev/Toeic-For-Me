import { useState } from 'react';
import Icon from './Icon';
import { speak, stop, ttsSupported, type Seg } from '../tts';
import { useProgress } from '../store';

export default function Speak({ text, segs, label, slow }: { text?: string; segs?: Seg[]; label?: string; slow?: boolean }) {
  const p = useProgress(); const [on, setOn] = useState(false);
  if (!ttsSupported) return null;
  const play = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (on) { stop(); setOn(false); return; }
    setOn(true); speak(segs ?? text ?? '', slow ? 0.8 : p.settings.rate, () => setOn(false));
  };
  return <button type="button" className={`btn icon-btn ${on ? 'on' : ''}`} onClick={play} aria-label={label ?? 'Nghe tiếng Anh'} title={label ?? 'Nghe tiếng Anh'}><Icon n="speaker" s={18} />{label && <span>{label}</span>}</button>;
}
