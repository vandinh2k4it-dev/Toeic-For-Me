import { useEffect, useMemo, useRef, useState } from 'react';
import { partQs, sortedParts } from '../data';
import type { Q } from '../types';
import QuestionView from '../components/QuestionView';
import Icon from '../components/Icon';
import { actions, useProgress } from '../store';
import { pct, shuffle } from '../util';
import { stop } from '../tts';
import { play } from '../sfx';

const SCOPES: [string, string, string[]][] = [['all', 'Tổng hợp 7 Part', sortedParts.map((p) => p.id)], ['listen', 'Listening (Part 1–4)', ['part1', 'part2', 'part3', 'part4']], ['read', 'Reading (Part 5–7)', ['part5', 'part6', 'part7']], ['part5', 'Chỉ Part 5', ['part5']]];
const L = 'ABCD';

export default function Test() {
  const [run, setRun] = useState<null | { qs: Q[] }>(null); const [scope, setScope] = useState('all'); const [n, setN] = useState(20); const [focus, setFocus] = useState(true);
  const p = useProgress();
  const start = () => {
    const ids = SCOPES.find((s) => s[0] === scope)![2]; let pool = ids.flatMap((id) => partQs[id]);
    if (focus) { // ưu tiên câu chưa làm / làm sai
      const w = (q: Q) => (p.qs[q.id]?.wrong ? 0 : !p.qs[q.id] ? 1 : 2) + Math.random();
      pool = [...pool].sort((a, b) => w(a) - w(b)).slice(0, Math.max(n * 2, 40));
    }
    const qs = shuffle(pool).slice(0, n); const order = ['part1', 'part2', 'part3', 'part4', 'part5', 'part6', 'part7'];
    setRun({ qs: qs.sort((a, b) => order.indexOf(a.part) - order.indexOf(b.part)) });
  };
  if (run) return <Exam qs={run.qs} onExit={() => setRun(null)} />;
  return (
    <div className="page narrow">
      <h1>Thi thử</h1>
      <p className="muted">Làm bài không có phản hồi giữa chừng, như thi thật. Kết thúc mới chấm và đưa câu sai vào lịch ôn.</p>
      <section className="card-s"><h3>Phạm vi</h3><div className="seg scroll">{SCOPES.map(([k, l]) => <button key={k} className={scope === k ? 'on' : ''} onClick={() => setScope(k)}>{l}</button>)}</div>
        <h3>Số câu</h3><div className="seg">{[10, 20, 40].map((k) => <button key={k} className={n === k ? 'on' : ''} onClick={() => setN(k)}>{k} câu</button>)}</div>
        <label className="field"><span>Ưu tiên câu sai và câu chưa làm<small>Tận dụng đề để vá lỗ hổng</small></span><input type="checkbox" checked={focus} onChange={(e) => setFocus(e.target.checked)} /></label>
        <button className="btn primary wide big-btn" onClick={start}><Icon n="timer" /> Bắt đầu làm bài</button></section>
      {p.tests.length > 0 && <section className="card-s"><h3>Các lần gần đây</h3><ul className="plain">{[...p.tests].reverse().slice(0, 5).map((t) => <li key={t.t}>{new Date(t.t).toLocaleDateString('vi-VN')} · <b>{t.score}%</b> · {t.total} câu · {Math.round(t.secs / 60)} phút</li>)}</ul></section>}
    </div>
  );
}

function Exam({ qs, onExit }: { qs: Q[]; onExit: () => void }) {
  const [ans, setAns] = useState<Record<string, number>>({}); const [i, setI] = useState(0); const [done, setDone] = useState(false);
  const t0 = useRef(Date.now()); const [sec, setSec] = useState(0); const saved = useRef(false);
  useEffect(() => { if (done) return; const t = setInterval(() => setSec(Math.round((Date.now() - t0.current) / 1000)), 1000); return () => clearInterval(t); }, [done]);
  useEffect(() => { if (done) play('finish'); }, [done]);
  const answered = Object.keys(ans).length;
  const result = useMemo(() => {
    if (!done) return null; const byPart: Record<string, [number, number]> = {}; let ok = 0;
    qs.forEach((q) => { const b = (byPart[q.part] ??= [0, 0]); b[1]++; if (ans[q.id] === q.a) { b[0]++; ok++; } });
    return { ok, byPart };
  }, [done]);
  useEffect(() => {
    if (!done || saved.current || !result) return; saved.current = true;
    qs.forEach((q) => actions.answer(q, ans[q.id] === q.a));
    actions.addTest({ t: Date.now(), score: pct(result.ok, qs.length), total: qs.length, secs: sec, byPart: result.byPart });
  }, [done]);
  const mm = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  if (done && result) {
    return (
      <div className="page narrow">
        <div className="summary"><div className="trophy"><Icon n="star" s={34} /></div><h2>Kết quả: {result.ok}/{qs.length} ({pct(result.ok, qs.length)}%)</h2><p className="muted">Thời gian {mm}. Câu sai đã được thêm vào mục “Ôn câu sai”.</p>
          <div className="prows">{Object.entries(result.byPart).map(([k, [a, b]]) => <div className="prow" key={k}><span>{sortedParts.find((x) => x.id === k)?.name}</span><div className="bar thin"><i style={{ width: `${pct(a, b)}%` }} /></div><span>{a}/{b}</span></div>)}</div>
          <div className="row"><button className="btn primary" onClick={onExit}>Làm đề khác</button><a className="btn" href="#/learn/wrong">Ôn câu sai ngay</a></div></div>
        <h2 className="sec">Xem lại từng câu</h2>
        {qs.map((q, k) => { const ok = ans[q.id] === q.a; return (
          <details key={q.id} className={`review ${ok ? 'ok' : 'bad'}`}><summary><b>{k + 1}.</b> {q.partName} · {ok ? 'Đúng' : ans[q.id] === undefined ? 'Bỏ trống' : 'Sai'}</summary>
            <p className="stem">{q.stem}</p><ul className="plain">{q.opts.map((o, j) => <li key={j} className={j === q.a ? 'right' : j === ans[q.id] ? 'wrongc' : ''}>{L[j]}. {o}</li>)}</ul>
            {q.full && <p><b>Câu hoàn chỉnh</b> {q.full}</p>}{q.vi && <p><b>Dịch</b> {q.vi}</p>}{q.hint && <p><b>Nhận biết</b> {q.hint}</p>}{q.why && <p>{q.why}</p>}</details>); })}
      </div>
    );
  }
  const q = qs[i];
  return (
    <div className="page narrow">
      <div className="run-top"><button className="btn small ghost" onClick={() => { if (confirm('Thoát và bỏ bài làm?')) { stop(); onExit(); } }}><Icon n="back" s={18} /> Thoát</button><div className="bar"><i style={{ width: `${(answered / qs.length) * 100}%` }} /></div><span className="timer">{mm}</span></div>
      <div className="qnav" aria-label="Danh sách câu">{qs.map((x, k) => <button key={x.id} className={`${k === i ? 'cur' : ''} ${ans[x.id] !== undefined ? 'got' : ''}`} onClick={() => { stop(); setI(k); }} aria-label={`Câu ${k + 1}`}>{k + 1}</button>)}</div>
      <QuestionView key={q.id} selected={ans[q.id]} q={q} exam onDone={(_, pick) => setAns({ ...ans, [q.id]: pick })} />
      {ans[q.id] !== undefined && <p className="muted center">Đã chọn {L[ans[q.id]]}. Bạn có thể bấm đáp án khác để đổi.</p>}
      <div className="row between">
        <button className="btn" disabled={i === 0} onClick={() => { stop(); setI(i - 1); }}>Câu trước</button>
        {i < qs.length - 1 ? <button className="btn primary" onClick={() => { stop(); setI(i + 1); }}>Câu sau <Icon n="arrow" s={18} /></button>
          : <button className="btn primary" onClick={() => { if (answered === qs.length || confirm(`Còn ${qs.length - answered} câu chưa làm. Nộp bài?`)) { stop(); setDone(true); } }}>Nộp bài</button>}
      </div>
    </div>
  );
}
