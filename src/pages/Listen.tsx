import { useMemo, useRef, useState } from 'react';
import { listenSets, listenQ, qById, sortedParts } from '../data';
import type { LGroup, LSet } from '../types';
import { actions, useProgress } from '../store';
import AudioBar from '../components/AudioBar';
import QuestionView from '../components/QuestionView';
import Icon from '../components/Icon';
import { go } from '../router';
import { pct } from '../util';
import { play } from '../sfx';
import { useEffect } from 'react';

const PN = (id: string) => sortedParts.find((p) => p.id === id)?.name ?? id;
const L = 'ABCD';

export default function Listen({ query }: { query: URLSearchParams }) {
  if (query.get('run') === '1') return <Run query={query} />;
  return <Menu />;
}

function Menu() {
  const p = useProgress(); const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const start = (s: LSet, parts: string[]) => go(`/listen?run=1&set=${s.id}&parts=${parts.join(',')}&mode=${mode}`);
  return (
    <div className="page narrow">
      <h1>Đề nghe <small className="muted">audio thật</small></h1>
      <p className="muted">Bộ đề Part 1–4 có file audio nhiều giọng (Mỹ, Anh, Úc/New Zealand, Canada). Đọc bằng giọng AI thần kinh, chạy offline sau lần tải đầu.</p>
      <section className="card-s">
        <h3>Chế độ</h3>
        <div className="seg">{([['practice', 'Luyện (nghe lại, có phản hồi)'], ['exam', 'Thi (nghe một lần)']] as const).map(([k, l]) => <button key={k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>)}</div>
        <p className="muted">{mode === 'practice' ? 'Chọn đáp án là thấy đúng sai, lời thoại và giải thích ngay. Có tua, đổi tốc độ 0,8×.' : 'Mỗi đoạn chỉ phát một lần, không tua, không phản hồi. Nộp bài mới chấm và đưa câu sai vào lịch ôn.'}</p>
      </section>
      {listenSets.map((s) => {
        const all = s.parts.flatMap((pt) => pt.groups.flatMap((g) => g.qs));
        const done = all.filter((q) => p.qs[listenQ(s.id, q.n)]).length;
        const ok = all.filter((q) => { const r = p.qs[listenQ(s.id, q.n)]; return r && !r.wrong; }).length;
        return (
          <section className="card-s" key={s.id}>
            <h3>{s.title}</h3><p className="muted">{s.desc}</p>
            <div className="bar thin"><i style={{ width: `${pct(done, all.length)}%` }} /></div><small className="muted">{done}/{all.length} đã làm · {ok} đang đúng</small>
            <div className="row">
              <button className="btn primary" onClick={() => start(s, s.parts.map((x) => x.part))}><Icon n="speaker" s={18} /> Làm cả đề ({all.length} câu)</button>
            </div>
            <div className="grid2">
              {s.parts.map((pt) => { const n = pt.groups.reduce((a, g) => a + g.qs.length, 0); return <button key={pt.part} className="panel btn-like" onClick={() => start(s, [pt.part])}><b>{PN(pt.part)}</b><span>{pt.title.split('·')[1]?.trim()}</span><small className="muted">{n} câu · {pt.groups.length} đoạn audio</small></button>; })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Run({ query }: { query: URLSearchParams }) {
  const set = listenSets.find((s) => s.id === query.get('set')) ?? listenSets[0];
  const partIds = (query.get('parts') ?? '').split(',').filter(Boolean); const exam = query.get('mode') === 'exam';
  const groups = useMemo(() => set.parts.filter((pt) => partIds.includes(pt.part)).flatMap((pt) => pt.groups.map((g) => ({ ...g, part: pt.part }))), []);
  const [gi, setGi] = useState(0); const [ans, setAns] = useState<Record<string, number>>({}); const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false); const [showTr, setShowTr] = useState(false); const saved = useRef(false); const t0 = useRef(Date.now());
  const g = groups[gi] as (LGroup & { part: string }) | undefined;
  useEffect(() => { if (done) play('finish'); }, [done]);
  const allQs = groups.flatMap((x) => x.qs.map((q) => ({ q, part: x.part })));
  if (!groups.length) return <div className="page"><div className="empty"><h2>Không có đoạn audio nào</h2><a className="btn primary" href="#/listen">Quay lại</a></div></div>;

  if (done) {
    const byPart: Record<string, [number, number]> = {}; let ok = 0;
    allQs.forEach(({ q, part }) => { const b = (byPart[part] ??= [0, 0]); b[1]++; const right = ans[listenQ(set.id, q.n)] === q.a; if (right) { b[0]++; ok++; } });
    if (exam && !saved.current) {
      saved.current = true;
      allQs.forEach(({ q }) => { const qq = qById.get(listenQ(set.id, q.n)); if (qq) actions.answer(qq, ans[listenQ(set.id, q.n)] === q.a); });
      actions.addTest({ t: Date.now(), score: pct(ok, allQs.length), total: allQs.length, secs: Math.round((Date.now() - t0.current) / 1000), byPart });
    }
    return (
      <div className="page narrow">
        <div className="summary"><div className="trophy"><Icon n="star" s={34} /></div><h2>Kết quả: {ok}/{allQs.length} ({pct(ok, allQs.length)}%)</h2>
          <div className="prows">{Object.entries(byPart).map(([k, [a, b]]) => <div className="prow" key={k}><span>{PN(k)}</span><div className="bar thin"><i style={{ width: `${pct(a, b)}%` }} /></div><span>{a}/{b}</span></div>)}</div>
          <div className="row"><a className="btn primary" href="#/listen">Về danh sách đề</a><a className="btn" href="#/learn/wrong">Ôn câu sai</a></div></div>
        <h2 className="sec">Xem lại từng đoạn</h2>
        {groups.map((x) => (
          <details key={x.id} className="review"><summary><b>{PN(x.part)}</b> · câu {x.qs[0].n}{x.qs.length > 1 ? `–${x.qs[x.qs.length - 1].n}` : ''}</summary>
            <AudioBar src={x.audio} />
            {x.script && <div className="passage script"><b>Lời thoại</b>{x.script.map(([sp, t]) => (sp ? (sp === 'M' ? 'Man: ' : 'Woman: ') : '') + t).join('\n')}</div>}
            {x.qs.map((q) => { const a = ans[listenQ(set.id, q.n)]; return <div key={q.n} className={`rv ${a === q.a ? 'ok' : 'bad'}`}><p><b>{q.n}.</b> {q.stem}</p><ul className="plain">{q.opts.map((o, j) => <li key={j} className={j === q.a ? 'right' : j === a ? 'wrongc' : ''}>{L[j]}. {o}</li>)}</ul><p className="muted">{a === undefined ? 'Bỏ trống. ' : ''}{q.why}</p></div>; })}
          </details>
        ))}
      </div>
    );
  }
  if (!g) return null;
  const ids = g.qs.map((q) => listenQ(set.id, q.n));
  const answered = ids.every((id) => (exam ? ans[id] !== undefined : picked[id]));
  const last = gi === groups.length - 1; const single = g.qs.length === 1;
  const label = g.qs.length > 1 ? `Câu ${g.qs[0].n}–${g.qs[g.qs.length - 1].n}` : `Câu ${g.qs[0].n}`;
  const next = () => { setShowTr(false); if (last) setDone(true); else { setGi(gi + 1); window.scrollTo(0, 0); } };
  return (
    <div className="page narrow">
      <div className="run-top"><button className="btn small ghost" onClick={() => { if (!exam || confirm('Thoát và bỏ bài làm?')) go('/listen'); }}><Icon n="back" s={18} /> Thoát</button><div className="bar"><i style={{ width: `${(gi / groups.length) * 100}%` }} /></div><span className="muted">{gi + 1}/{groups.length}</span></div>
      <div className="grp" key={g.id}>
        <div className="q-meta"><span className="chip">{PN(g.part)}</span><span className="qlab">{label}</span>{exam && <span className="chip ghost">Nghe một lần</span>}</div>
        <AudioBar src={g.audio} autoplay once={exam} />
        {g.script && !exam && <>{!answered && <button type="button" className="btn small" onClick={() => setShowTr(!showTr)}><Icon n="eye" s={16} /> {showTr ? 'Ẩn lời thoại' : 'Xem lời thoại'}</button>}{(showTr || answered) && <div className="passage script"><b>Lời thoại</b>{g.script.map(([sp, t]) => (sp ? (sp === 'M' ? 'Man: ' : 'Woman: ') : '') + t).join(String.fromCharCode(10))}</div>}</>}
        {g.qs.map((q) => {
          const qq = qById.get(listenQ(set.id, q.n))!; const id = listenQ(set.id, q.n);
          return <QuestionView key={id + (exam ? '' : '')} q={single ? qq : { ...qq, scene: undefined }} selected={exam ? ans[id] : undefined} exam={exam} compact noAudio noNext keys={single}
            onDone={(_, pk) => setAns((a) => ({ ...a, [id]: pk }))} onPick={() => setPicked((x) => ({ ...x, [id]: true }))} />;
        })}
        <div className="row between">
          <span className="muted">{exam ? (answered ? 'Đã chọn đủ đáp án' : 'Chọn đáp án cho tất cả câu') : (answered ? 'Xong đoạn này' : 'Chọn đáp án để xem phản hồi')}</span>
          <button className="btn primary" onClick={next} disabled={!exam && !answered}>{last ? (exam ? 'Nộp bài' : 'Xem kết quả') : 'Đoạn tiếp theo'} <Icon n="arrow" s={18} /></button>
        </div>
      </div>
    </div>
  );
}
