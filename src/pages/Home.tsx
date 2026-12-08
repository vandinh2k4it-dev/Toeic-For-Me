import { useProgress, levelOf, streakOf, today } from '../store';
import { buildSession, dueCards, dueQs, newCards, wrongQs, weakParts } from '../queue';
import { vocab } from '../data';
import Icon from '../components/Icon';
import { pct } from '../util';
import { Num } from '../components/Fx';
import { play } from '../sfx';

export function Ring({ v, size = 96, label, sub }: { v: number; size?: number; label?: string; sub?: string }) {
  const r = size / 2 - 7, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${Math.round(v * 100)}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" /><circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, v))} style={{ ['--c' as string]: c }} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y={sub ? '47%' : '54%'} textAnchor="middle" className="ring-t">{label}</text>{sub && <text x="50%" y="66%" textAnchor="middle" className="ring-s">{sub}</text>}
    </svg>
  );
}
export default function Home() {
  const p = useProgress(); const t = today(p); const lv = levelOf(p.xp); const streak = streakOf(p.log);
  const done = t.cards + t.qs; const session = buildSession(p, 30);
  const due = dueCards(p).length, fresh = newCards(p).length, dq = dueQs(p).filter((q) => q.kind !== 'vocab').length, wrong = wrongQs(p).length;
  const weak = weakParts(p).filter((w) => w.tried >= 3 && w.acc !== null).sort((a, b) => a.acc! - b.acc!)[0];
  const learned = vocab.filter((v) => (p.cards[v.id]?.stage ?? 0) >= 1).length;
  const hour = new Date().getHours(); const hi = hour < 11 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  return (
    <div className="page">
      <header className="hero">
        <span className="hero-ghost" aria-hidden="true">TOEIC · LISTENING · READING · TOEIC · LISTENING · READING ·</span>
        <div>
          <p className="eyebrow">{hi}</p>
          <h1><span className="mask"><span>{done >= p.settings.goal ? <>Đã đạt <em>mục tiêu</em></> : done > 0 ? <>Tiếp tục <em>nào</em></> : <>Sẵn sàng <em>ôn TOEIC</em>?</>}</span></span></h1>
          <p className="muted">Cấp {lv.lv} · {p.xp} XP · cần {lv.need - lv.into} XP để lên cấp</p>
          <div className="bar thin"><i style={{ width: `${pct(lv.into, lv.need)}%` }} /></div>
        </div>
        <Ring v={done / p.settings.goal} label={`${done}/${p.settings.goal}`} sub="hôm nay" />
      </header>

      <a className="cta" href="#/session" onClick={() => play('start')}>
        <div><b>Phiên học thông minh</b><span>{session.length ? `${session.length} mục: thẻ đến hạn, từ mới, câu sai và Part yếu — trộn xen kẽ` : 'Hôm nay không còn gì đến hạn. Bạn có thể học thêm từ mới.'}</span></div>
        <Icon n="arrow" s={26} />
      </a>

      <div className="tiles">
        <a className="tile" href="#/vocab/flash/due"><b><Num n={due} /></b><span>từ đến hạn ôn</span></a>
        <a className="tile" href="#/vocab/flash/new"><b><Num n={fresh} /></b><span>từ chưa học</span></a>
        <a className="tile" href="#/learn/wrong"><b><Num n={wrong} /></b><span>câu sai cần ôn</span></a>
        <div className="tile"><b><Icon n="flame" s={22} /> <Num n={streak} /></b><span>ngày liên tiếp</span></div>
      </div>

      {(weak || dq > 0) && (
        <section className="note">
          <h3>Gợi ý hôm nay</h3>
          <ul>
            {dq > 0 && <li>{dq} câu luyện đến hạn ôn lại. <a href="#/session">Làm trong phiên học</a></li>}
            {weak && <li>{weak.name} đang yếu nhất ({Math.round(weak.acc! * 100)}% đúng). <a href={`#/learn/${weak.id}/drill?mode=new`}>Luyện thêm</a></li>}
          </ul>
        </section>
      )}

      <h2 className="sec">Học theo cách của bạn</h2>
      <div className="grid2">
        <a className="panel" href="#/vocab"><Icon n="cards" s={26} /><b>Từ vựng</b><span>{learned}/{vocab.length} từ đã vào lịch ôn. Thẻ, trắc nghiệm, gõ chính tả, nghe chép.</span></a>
        <a className="panel" href="#/learn"><Icon n="book" s={26} /><b>Lý thuyết và luyện Part</b><span>7 Part, công thức kèm ví dụ làm ngay, ôn câu sai.</span></a>
        <a className="panel" href="#/test"><Icon n="timer" s={26} /><b>Thi thử</b><span>Đề trộn có bấm giờ, chấm điểm theo Part.</span></a>
        <a className="panel" href="#/stats"><Icon n="chart" s={26} /><b>Thống kê</b><span>Dự báo lịch ôn, độ thuộc từ, điểm yếu.</span></a>
      </div>
    </div>
  );
}
