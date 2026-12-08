import { useMemo, useRef, useState } from 'react';
import { actions, getState, useProgress } from '../store';
import { qById, vocabById } from '../data';
import type { Item } from '../queue';
import CardView from './CardView';
import QuestionView from './QuestionView';
import Icon from './Icon';
import type { Grade } from '../srs';
import { pct } from '../util';
import { stop } from '../tts';
import { play } from '../sfx';
import { useEffect } from 'react';

export default function Runner({ items, title, back = '#/', emptyMsg }: { items: Item[]; title: string; back?: string; emptyMsg?: string }) {
  const p = useProgress();
  const [queue, setQueue] = useState<Item[]>(items);
  const [i, setI] = useState(0);
  const total = useRef(items.length);
  const stat = useRef({ cards: 0, again: 0, qs: 0, ok: 0, xp0: getState().xp, t0: Date.now() });
  const cur = queue[i];
  const itemKey = cur ? `${cur.kind}-${cur.id}-${i}` : 'end';

  const gradeCard = (g: Grade) => {
    if (!cur) return; stop();
    actions.review(+cur.id, g); stat.current.cards++;
    if (g === 'again') { stat.current.again++; const q = [...queue]; q.splice(Math.min(i + 4, q.length), 0, cur); setQueue(q); }
    setI(i + 1);
  };
  const answered = (ok: boolean) => { stop(); stat.current.qs++; if (ok) stat.current.ok++; setI(i + 1); };

  const sum = useMemo(() => ({ ...stat.current }), [i >= queue.length]);
  const finished = queue.length > 0 && i >= queue.length;
  useEffect(() => { if (finished) play('finish'); }, [finished]);
  if (!queue.length) return <div className="empty"><h2>{emptyMsg ?? 'Chưa có mục nào để học'}</h2><a className="btn primary" href={back}>Quay lại</a></div>;
  if (i >= queue.length) {
    const xp = p.xp - sum.xp0; const mins = Math.max(1, Math.round((Date.now() - sum.t0) / 60000));
    return (
      <div className="summary">
        <div className="trophy"><Icon n="star" s={34} /></div>
        <h2>Hoàn thành {title}</h2>
        <div className="sum-grid">
          <div><b>{sum.cards}</b><span>lượt ôn thẻ</span></div>
          <div><b>{sum.qs ? `${pct(sum.ok, sum.qs)}%` : '—'}</b><span>câu đúng ({sum.ok}/{sum.qs})</span></div>
          <div><b>+{xp}</b><span>XP</span></div>
          <div><b>{mins}′</b><span>thời gian</span></div>
        </div>
        {sum.again > 0 && <p className="muted">{sum.again} thẻ bấm “Chưa nhớ” sẽ quay lại sau 10 phút.</p>}
        <div className="row"><a className="btn primary" href="#/">Về trang chủ</a><a className="btn" href={back}>Học tiếp</a></div>
      </div>
    );
  }
  return (
    <div className="runner">
      <div className="run-top">
        <a className="btn small ghost" href={back} aria-label="Thoát"><Icon n="back" s={18} /> Thoát</a>
        <div className="bar" role="progressbar" aria-valuenow={Math.min(i, total.current)} aria-valuemax={queue.length}><i style={{ width: `${(i / queue.length) * 100}%` }} /></div>
        <span className="muted">{i + 1}/{queue.length}</span>
      </div>
      {cur.kind === 'card'
        ? <CardView key={itemKey} v={vocabById.get(+cur.id)!} card={p.cards[+cur.id]} onGrade={gradeCard} />
        : <QuestionView key={itemKey} q={qById.get(cur.id)!} onDone={answered} nextLabel={i === queue.length - 1 ? 'Hoàn thành' : 'Tiếp tục'} />}
    </div>
  );
}
