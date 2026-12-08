import { useEffect, useMemo, useRef, useState } from 'react';
import type { Q } from '../types';
import Icon from './Icon';
import Speak from './Speak';
import { actions, useProgress } from '../store';
import { dialogueSegs, speak, stop, ttsSupported, type Seg } from '../tts';
import { vocabById } from '../data';
import AudioBar from './AudioBar';
import { play } from '../sfx';
import Scene from './Scene';

const L = 'ABCD';
export function Blank({ text, fill }: { text: string; fill?: string }) {
  const bits = text.split('___');
  return <>{bits.map((b, i) => <span key={i}>{b}{i < bits.length - 1 && (fill ? <mark className="fill">{fill}</mark> : <span className="blank" />)}</span>)}</>;
}
function listenSegs(q: Q): Seg[] {
  const opts: Seg[] = q.opts.map((o, i) => ({ text: `${L[i]}. ${o}`, pause: 1 }));
  if (q.part === 'part1') return opts;
  if (q.script) return [...(q.part === 'part3' ? dialogueSegs(q.script) : [{ text: q.script }]), { text: q.stem, pause: 1 }];
  const stem = q.part === 'part2' ? [{ text: q.stem, pause: 1 }] : dialogueSegs(q.stem);
  return q.part === 'part2' ? [...stem, ...opts] : stem;
}

interface Props { selected?: number; q: Q; onDone?: (ok: boolean, picked: number) => void; exam?: boolean; nextLabel?: string; compact?: boolean; autoplay?: boolean; keys?: boolean; noNext?: boolean; noAudio?: boolean; once?: boolean; onPick?: (ok: boolean, picked: number) => void }
export default function QuestionView({ selected, q, onDone, exam, nextLabel = 'Tiếp tục', compact, autoplay, keys = true, noNext, noAudio, once, onPick }: Props) {
  const p = useProgress();
  const [picked, setPicked] = useState<number | null>(selected ?? null);
  const [showText, setShowText] = useState(false);
  const [slow, setSlow] = useState(true);
  const t0 = useRef(Date.now());
  useEffect(() => { setPicked(selected ?? null); setShowText(false); t0.current = Date.now(); stop(); }, [q.id]);
  const done = picked !== null && !exam;
  const hideStem = q.audio ? q.part === 'part2' && !done : q.listening && q.part !== 'part1' && !q.script && !showText && !done;
  const blind = !!q.blind && !done && !exam;
  const showScript = !!q.script && !noAudio && (showText || done);

  const pick = (i: number) => {
    if (done) return;
    if (exam) { play('tick'); setPicked(i); onDone?.(i === q.a, i); return; }
    play(i === q.a ? 'ok' : 'bad');
    setPicked(i); actions.answer(q, i === q.a, Date.now() - t0.current); onPick?.(i === q.a, i);
  };
  const next = () => { onDone?.(picked === q.a, picked ?? -1); };
  useEffect(() => {
    if (!keys) return;
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      const k = e.key.toLowerCase(); const i = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k);
      if (i >= 0 && i < q.opts.length && !done) pick(i);
      else if ((e.key === 'Enter' || e.key === ' ') && done) { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });
  useEffect(() => { if (autoplay && q.listening && ttsSupported) { const t = setTimeout(() => speak(listenSegs(q), 0.8), 350); return () => clearTimeout(t); } }, [q.id, autoplay]);

  const v = q.vocabId !== undefined ? vocabById.get(q.vocabId) : undefined;
  const filled = useMemo(() => q.opts[q.a], [q]);
  return (
    <div className={`qv ${compact ? 'compact' : ''}`}>
      <div className="q-meta">
        {!noAudio && <><span className="chip">{q.partName}</span>{q.kind !== 'vocab' && <span className="chip ghost">{q.topic}</span>}</>}
        {q.audio && !noAudio && <div className="fullrow"><AudioBar src={q.audio} autoplay={autoplay} once={once} /></div>}
        {q.listening && !q.audio && ttsSupported && (
          <span className="listen">
            <button type="button" className="btn small primary" onClick={() => speak(listenSegs(q), slow ? 0.8 : 1)}><Icon n="speaker" s={16} /> Nghe tiếng Anh</button>
            <button type="button" className={`btn small ${slow ? 'on' : ''}`} onClick={() => setSlow(!slow)} aria-pressed={slow}>{slow ? '0,8×' : '1×'}</button>
            {q.part !== 'part1' && !done && <button type="button" className="btn small" onClick={() => setShowText(!showText)}><Icon n="eye" s={16} /> Lời thoại</button>}
          </span>
        )}
        {!q.listening && !exam && q.kind === 'vocab' && <Speak text={q.full ?? ''} />}
      </div>
      {q.scene && <Scene name={q.scene} />}
      {q.ctx && <div className={`passage ${q.listening ? 'visual' : ''}`} aria-label={q.listening ? 'Bảng thông tin' : 'Văn bản'}>{q.ctx}</div>}
      {q.audio && !noAudio && q.script && !done && !exam && <button type="button" className="btn small" onClick={() => setShowText(!showText)}><Icon n="eye" s={16} /> {showText ? 'Ẩn lời thoại' : 'Xem lời thoại'}</button>}
      {showScript && <div className="passage script"><b>Lời thoại</b>{q.script}</div>}
      {hideStem ? <p className="stem muted">{q.audio ? 'Nghe audio để biết câu hỏi. Văn bản sẽ hiện sau khi bạn trả lời.' : 'Bấm “Nghe tiếng Anh” để nghe. Lời thoại chỉ mở khi bạn cần.'}</p> : <p className="stem"><Blank text={q.stem} fill={done && !q.listening && q.stem.includes('___') ? filled : undefined} /></p>}
      <div className="opts" role="group" aria-label="Đáp án">
        {q.opts.map((o, i) => {
          const st = done ? (i === q.a ? 'right' : i === picked ? 'wrong' : 'dim') : exam && picked === i ? 'sel' : '';
          return <button type="button" key={i} className={`opt ${st}`} onClick={() => pick(i)} aria-pressed={picked === i}><b>{L[i]}</b><span>{blind ? <i className="muted">Nghe để chọn</i> : o}</span>{done && i === q.a && <Icon n="check" s={18} />}{done && i === picked && i !== q.a && <Icon n="x" s={18} />}</button>;
        })}
      </div>
      {done && (
        <div className={`fb ${picked === q.a ? 'ok' : 'bad'}`} role="status">
          <div className="fb-h">{picked === q.a ? 'Chính xác!' : <>Chưa đúng · Đáp án <b>{L[q.a]}. {filled}</b></>}</div>
          {q.full && <p className="fb-full"><Speak text={q.full} />{q.full}</p>}
          {q.listening && !q.audio && q.part !== 'part1' && !q.full && <p className="fb-full"><Speak segs={listenSegs(q)} slow />{q.stem}</p>}
          {q.vi && <p><b>Dịch</b> {q.vi}</p>}
          {q.hint && <p><b>Nhận biết</b> {q.hint}</p>}
          {q.why && <p>{q.why}</p>}
          {v && v.related.length > 0 && <p className="rel"><b>Từ liên quan</b> {v.related.map((r) => <a key={r} className="chip" href={`#/vocab/w/${encodeURIComponent(r)}`}>{r}</a>)}</p>}
          {!noNext && <button type="button" className="btn primary wide" onClick={next} autoFocus>{nextLabel} <Icon n="arrow" s={18} /></button>}
        </div>
      )}
    </div>
  );
}
