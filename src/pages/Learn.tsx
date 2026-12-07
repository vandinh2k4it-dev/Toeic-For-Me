import { useMemo, useState } from 'react';
import { sortedParts, parts, partQs, drillQs, qById } from '../data';
import type { Lesson, Part, Notes, Q } from '../types';
import { useProgress, getState } from '../store';
import { wrongQs } from '../queue';
import Runner from '../components/Runner';
import QuestionView from '../components/QuestionView';
import Speak from '../components/Speak';
import Icon from '../components/Icon';
import { shuffle } from '../util';

export default function Learn({ parts: seg, query }: { parts: string[]; query: URLSearchParams }) {
  const [, a, b] = seg;
  if (a === 'wrong') return <Wrong />;
  const part = parts.find((p) => p.id === a);
  if (!part) return <PartList />;
  if (b === 'drill') return <DrillRun part={part} mode={query.get('mode') ?? 'all'} />;
  return <PartPage part={part} />;
}

function Wrong() {
  const items = useMemo(() => shuffle(wrongQs(getState())).map((q) => ({ kind: 'q' as const, id: q.id })), []);
  return <div className="page narrow"><Runner items={items} title="ôn câu sai" back="#/learn" emptyMsg="Tuyệt vời! Bạn chưa có câu sai nào cần ôn." /></div>;
}
function DrillRun({ part, mode }: { part: Part; mode: string }) {
  const items = useMemo(() => {
    const p = getState(); let qs: Q[] = drillQs[part.id];
    if (mode === 'wrong') qs = wrongQs(p, part.id); else if (mode === 'new') qs = partQs[part.id].filter((q) => !p.qs[q.id]); else if (mode === 'all') qs = [...drillQs[part.id]];
    return (mode === 'all' ? qs : shuffle(qs)).map((q) => ({ kind: 'q' as const, id: q.id }));
  }, []);
  return <div className="page narrow"><Runner items={items} title={`${part.name} · ${mode === 'wrong' ? 'ôn câu sai' : 'luyện theo Part'}`} back={`#/learn/${part.id}`} emptyMsg={mode === 'wrong' ? 'Bạn chưa có câu sai nào ở Part này.' : 'Bạn đã làm hết câu ở Part này.'} /></div>;
}

function PartList() {
  const p = useProgress(); const wrong = wrongQs(p).length;
  const groups = [['Listening', ['part1', 'part2', 'part3', 'part4']], ['Reading', ['part5', 'part6', 'part7']]] as const;
  return (
    <div className="page">
      <h1>Lý thuyết và luyện Part</h1>
      <a className={`cta ${wrong ? '' : 'quiet'}`} href="#/learn/wrong"><div><b>Ôn câu sai</b><span>{wrong ? `${wrong} câu bạn làm sai đang chờ làm lại` : 'Chưa có câu sai nào'}</span></div><Icon n="arrow" s={24} /></a>
      {groups.map(([name, ids]) => (
        <section key={name}><h2 className="sec">{name}</h2>
          <div className="grid2">{ids.map((id) => { const pt = sortedParts.find((x) => x.id === id)!; const qs = partQs[id]; const tried = qs.filter((q) => p.qs[q.id]).length; const ok = qs.filter((q) => p.qs[q.id] && !p.qs[q.id].wrong).length; const lessons = pt.groups.flatMap((g) => g.topics).filter((t) => t.kind === 'lesson').length;
            return <a key={id} className="panel" href={`#/learn/${id}`}><b>{pt.name}</b><span>{pt.title}</span><small className="muted">{lessons} bài · {qs.length} câu</small><div className="bar thin"><i style={{ width: `${(tried / qs.length) * 100}%` }} /></div><small className="muted">{tried}/{qs.length} đã làm · {ok} đúng</small></a>; })}</div>
        </section>
      ))}
    </div>
  );
}

function Table({ rows }: { rows: string[][] }) {
  return <div className="tscroll"><table><thead><tr>{rows[0].map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
}

function Steps({ part }: { part: Part }) {
  const [s, setS] = useState(0);
  return (
    <div className="steps" role="tablist" aria-label="Sơ đồ cách làm">
      <div className="step-tabs">{part.steps.map((st, i) => <button key={i} role="tab" aria-selected={s === i} className={s === i ? 'on' : i < s ? 'past' : ''} onClick={() => setS(i)}><i>{i + 1}</i>{st.t}</button>)}</div>
      <p className="step-d" role="tabpanel">{part.steps[s].d}</p>
      <div className="row"><button className="btn small" disabled={s === 0} onClick={() => setS(s - 1)}>Bước trước</button><button className="btn small" disabled={s === part.steps.length - 1} onClick={() => setS(s + 1)}>Bước tiếp</button></div>
    </div>
  );
}

function Lesson({ l, partId }: { l: Lesson; partId: string }) {
  const p = useProgress(); const [open, setOpen] = useState(false); const [i, setI] = useState(0); const [good, setGood] = useState(0);
  const qs = l.practice.map((_, k) => qById.get(`${l.id}-p${k}`)!);
  const done = qs.filter((q) => p.qs[q.id]).length;
  const listening = ['part1', 'part2', 'part3', 'part4'].includes(partId);
  return (
    <article className="lesson" id={l.id}>
      <h3>{l.title}{done === qs.length && <span className="chip ok" title="Đã làm cả hai ví dụ"><Icon n="check" s={14} /> đã luyện</span>}</h3>
      {l.rule && <code className="rule">{l.rule}</code>}
      {l.table && <Table rows={l.table} />}
      {l.example && <p className="ex"><Speak text={l.example} />{l.example}</p>}
      {l.exampleVi && <p className="vi">{l.exampleVi}</p>}
      {l.hint && <p className="hint"><b>Nhận biết</b> {l.hint}</p>}
      {!open ? <button className="btn primary" onClick={() => { setOpen(true); setI(0); setGood(0); }}>Làm ví dụ <small>({qs.length} câu A–D)</small></button> : (
        <div className="mini">
          {i < qs.length ? <QuestionView key={qs[i].id} q={qs[i]} compact autoplay={listening && i === 0 && false} onDone={(ok) => { if (ok) setGood(good + 1); setI(i + 1); }} nextLabel={i === qs.length - 1 ? 'Xong' : 'Câu tiếp'} />
            : <div className="mini-done"><b>{good}/{qs.length} câu đúng</b><div className="row"><button className="btn small" onClick={() => { setI(0); setGood(0); }}>Làm lại</button><button className="btn small ghost" onClick={() => setOpen(false)}>Đóng</button></div></div>}
        </div>
      )}
    </article>
  );
}

function PartPage({ part }: { part: Part }) {
  const p = useProgress();
  const wrong = wrongQs(p, part.id).length; const drill = drillQs[part.id]; const left = partQs[part.id].filter((q) => !p.qs[q.id]).length;
  return (
    <div className="page narrow">
      <a className="btn small ghost" href="#/learn"><Icon n="back" s={18} /> Tất cả Part</a>
      <h1>{part.name} <small className="muted">{part.title}</small></h1>
      <p className="muted">{part.intro}</p>
      <h2 className="sec">Sơ đồ cách làm</h2><Steps part={part} />
      <div className="drill-bar">
        <a className="btn primary" href={`#/learn/${part.id}/drill?mode=all`}>Luyện {drill.length} câu theo Part</a>
        <a className={`btn ${wrong ? '' : 'disabled'}`} href={wrong ? `#/learn/${part.id}/drill?mode=wrong` : undefined} aria-disabled={!wrong}>Ôn câu sai ({wrong})</a>
        <a className={`btn ${left ? '' : 'disabled'}`} href={left ? `#/learn/${part.id}/drill?mode=new` : undefined} aria-disabled={!left}>Câu chưa làm ({left})</a>
      </div>
      {part.groups.map((g) => (
        <section key={g.id}>
          <h2 className="sec">{g.title}</h2>{g.intro && <p className="muted">{g.intro}</p>}{g.table && <Table rows={g.table} />}
          {g.topics.filter((t) => t.kind === 'lesson').map((t) => <Lesson key={t.id} l={t as Lesson} partId={part.id} />)}
          {g.topics.filter((t) => t.kind === 'notes').map((t) => <div key={t.id} className="notes"><h3>Ghi chú và từ vựng</h3><ul>{(t as Notes).notes.map((n, i) => <li key={i}>{n}</li>)}</ul></div>)}
        </section>
      ))}
    </div>
  );
}
