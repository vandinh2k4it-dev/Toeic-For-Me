import { useProgress, levelOf, streakOf } from '../store';
import { vocab, partQs } from '../data';
import { stats, weakParts } from '../queue';
import { DAY, dayKey, startOfDay, pct } from '../util';
import { masteryLabel } from '../srs';
import { Num } from '../components/Fx';

export default function Stats() {
  const p = useProgress(); const m = stats(p); const lv = levelOf(p.xp); const streak = streakOf(p.log);
  const sod = startOfDay();
  const fc = Array.from({ length: 7 }, (_, i) => { const a = sod + i * DAY, b = a + DAY; return vocab.filter((v) => { const c = p.cards[v.id]; return c && c.due < b && (i === 0 ? true : c.due >= a); }).length; });
  const maxF = Math.max(1, ...fc);
  const weeks = 14; const cells: { k: string; xp: number }[] = [];
  const end = new Date(); const dow = (end.getDay() + 6) % 7;
  for (let t = sod - ((weeks - 1) * 7 + dow) * DAY; t <= sod; t += DAY) cells.push({ k: dayKey(t), xp: p.log[dayKey(t)]?.xp ?? 0 });
  const maxX = Math.max(30, ...cells.map((c) => c.xp));
  const wp = weakParts(p);
  const totalQ = Object.values(p.qs).reduce((a, r) => a + r.n, 0), okQ = Object.values(p.qs).reduce((a, r) => a + r.ok, 0);
  const reviews = Object.values(p.log).reduce((a, d) => a + d.cards, 0);
  const badges = [
    { n: 'Khởi động', d: 'Ôn 10 thẻ', ok: reviews >= 10 }, { n: 'Chuỗi 3 ngày', d: 'Học 3 ngày liên tiếp', ok: streak >= 3 }, { n: 'Chuỗi 7 ngày', d: 'Học 7 ngày liên tiếp', ok: streak >= 7 },
    { n: '100 từ', d: '100 từ vào lịch ôn', ok: vocab.filter((v) => p.cards[v.id]).length >= 100 }, { n: 'Thuộc lòng', d: '50 từ ở mức Thuộc', ok: m.mature >= 50 },
    { n: 'Chính xác', d: '50 câu đúng', ok: okQ >= 50 }, { n: 'Thi thử đầu tiên', d: 'Hoàn thành 1 đề', ok: p.tests.length >= 1 }, { n: 'Cấp 5', d: 'Đạt cấp 5', ok: lv.lv >= 5 },
  ];
  const wk = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  return (
    <div className="page">
      <h1>Thống kê</h1>
      <div className="tiles">
        <div className="tile"><b><Num n={streak} /></b><span>ngày liên tiếp</span></div><div className="tile"><b><Num n={p.xp} /></b><span>XP · cấp {lv.lv}</span></div>
        <div className="tile"><b><Num n={reviews} /></b><span>lượt ôn thẻ</span></div><div className="tile"><b><Num n={pct(okQ, totalQ)} />%</b><span>câu đúng ({okQ}/{totalQ})</span></div>
      </div>
      <section className="card-s"><h3>Độ thuộc từ vựng</h3>
        <div className="stack" role="img" aria-label="Phân bố độ thuộc">{(['mature', 'young', 'learning', 'new'] as const).map((k) => <i key={k} className={`s-${k}`} style={{ flexGrow: m[k] }} title={`${masteryLabel[k]}: ${m[k]}`} />)}</div>
        <ul className="legend">{(['mature', 'young', 'learning', 'new'] as const).map((k) => <li key={k}><i className={`s-${k}`} />{masteryLabel[k]} <b>{m[k]}</b></li>)}</ul>
      </section>
      <section className="card-s"><h3>Dự báo ôn trong 7 ngày tới</h3>
        <div className="fcast">{fc.map((n, i) => <div key={i}><span className="fv">{n}</span><i style={{ height: `${(n / maxF) * 100}%` }} /><span className="fl">{i === 0 ? 'Nay' : wk[(new Date(sod + i * DAY).getDay() + 6) % 7]}</span></div>)}</div>
        <p className="muted">Cột “Nay” gồm cả thẻ đã quá hạn.</p>
      </section>
      <section className="card-s"><h3>Hoạt động 14 tuần</h3>
        <div className="heat" aria-label="Lịch hoạt động">{cells.map((c) => <i key={c.k} title={`${c.k}: ${c.xp} XP`} style={{ opacity: c.xp ? 0.25 + 0.75 * Math.min(1, c.xp / maxX) : 1 }} className={c.xp ? 'on' : ''} />)}</div>
      </section>
      <section className="card-s"><h3>Độ chính xác theo Part</h3>
        {wp.map((w) => <div className="prow" key={w.id}><a href={`#/learn/${w.id}`}>{w.name}</a><div className="bar thin"><i style={{ width: `${w.acc === null ? 0 : w.acc * 100}%` }} /></div><span>{w.acc === null ? 'chưa làm' : `${Math.round(w.acc * 100)}%`}<small> · {w.tried}/{partQs[w.id].length} câu</small></span></div>)}
      </section>
      <section className="card-s"><h3>Huy hiệu</h3><div className="badges">{badges.map((b) => <div key={b.n} className={`badge ${b.ok ? 'got' : ''}`}><b>{b.n}</b><span>{b.d}</span></div>)}</div></section>
      {p.tests.length > 0 && <section className="card-s"><h3>Lịch sử thi thử</h3><ul className="plain">{[...p.tests].reverse().slice(0, 8).map((t) => <li key={t.t}>{new Date(t.t).toLocaleDateString('vi-VN')} · <b>{t.score}%</b> ({t.total} câu, {Math.round(t.secs / 60)} phút)</li>)}</ul></section>}
    </div>
  );
}
