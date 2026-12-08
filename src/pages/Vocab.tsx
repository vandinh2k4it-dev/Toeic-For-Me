import { useEffect, useMemo, useRef, useState } from 'react';
import { vocab, days, dayLabel, vocabByWord, vocabById } from '../data';
import { useProgress, actions, getState } from '../store';
import { vocabQueue, dueCards, newCards, type VFilter } from '../queue';
import Runner from '../components/Runner';
import Icon from '../components/Icon';
import Speak from '../components/Speak';
import { mastery, masteryLabel } from '../srs';
import { fmtDue, lev, norm, shuffle, dayKey } from '../util';
import { speak } from '../tts';
import { play } from '../sfx';
import type { Vocab as V } from '../types';
import { go } from '../router';
import { Blank } from '../components/QuestionView';

const filterName = (f: string) => f === 'smart' ? 'Thông minh' : f === 'due' ? 'Đến hạn ôn' : f === 'new' ? 'Từ mới' : f === 'hard' ? 'Từ đánh dấu khó' : f === 'all' ? 'Tất cả' : dayLabel(+f.slice(4));

export default function Vocab({ parts }: { parts: string[] }) {
  const [, mode, arg] = parts;
  if (mode === 'flash' || mode === 'quiz' || mode === 'type' || mode === 'dict') return <Study mode={mode} filter={(arg ?? 'smart') as VFilter} />;
  if (mode === 'w') return <Detail word={decodeURIComponent(arg ?? '')} />;
  return <Hub />;
}

function Hub() {
  const p = useProgress(); const [q, setQ] = useState(''); const [day, setDay] = useState<number | 'all'>('all'); const [tab, setTab] = useState<'all' | 'due' | 'hard' | 'new'>('all');
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); inp.current?.focus(); } }; window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);
  const now = Date.now();
  const list = useMemo(() => {
    const s = norm(q);
    return vocab.filter((v) => (day === 'all' || v.day === day) && (!s || norm(v.word).includes(s) || norm(v.meaning).includes(s) || norm(v.phrase).includes(s))
      && (tab === 'all' || (tab === 'due' && p.cards[v.id] && p.cards[v.id].due <= now) || (tab === 'hard' && p.cards[v.id]?.hard) || (tab === 'new' && !p.cards[v.id])));
  }, [q, day, tab, p.cards]);
  const dues = dueCards(p).length, fresh = Math.min(newCards(p).length, Math.max(0, p.settings.newPerDay - (p.log[dayKey()]?.newCards ?? 0)));
  const hardN = vocab.filter((v) => p.cards[v.id]?.hard).length;
  const f = day === 'all' ? 'smart' : `day-${day}`;
  return (
    <div className="page">
      <h1>Từ vựng <small className="muted">{vocab.length} thẻ</small></h1>
      <div className="grid2 modes">
        <a className="panel" href={`#/vocab/flash/${f}`}><Icon n="cards" s={24} /><b>Thẻ ghi nhớ</b><span>{day === 'all' ? `${dues} đến hạn + ${fresh} từ mới hôm nay` : `Học ${dayLabel(day as number)}`}</span></a>
        <a className="panel" href={`#/vocab/quiz/${f}`}><Icon n="check" s={24} /><b>Trắc nghiệm điền chỗ trống</b><span>Chọn A–D, có phản hồi tức thì</span></a>
        <a className="panel" href={`#/vocab/type/${f}`}><Icon n="bolt" s={24} /><b>Gõ lại từ</b><span>Nhớ chủ động: xem nghĩa, gõ từ tiếng Anh</span></a>
        <a className="panel" href={`#/vocab/dict/${f}`}><Icon n="speaker" s={24} /><b>Nghe và gõ</b><span>Nghe từ rồi viết đúng chính tả</span></a>
      </div>
      <div className="toolbar">
        <div className="search"><Icon n="search" s={18} /><input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm từ, nghĩa hoặc cụm (nhấn /)" aria-label="Tìm từ vựng" /></div>
        <select value={day} onChange={(e) => setDay(e.target.value === 'all' ? 'all' : +e.target.value)} aria-label="Chọn ngày"><option value="all">Mọi ngày</option>{days.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}</select>
      </div>
      <div className="seg scroll">
        {([['all', 'Tất cả'], ['due', `Đến hạn ôn lại (${dues})`], ['hard', `Từ đánh dấu khó (${hardN})`], ['new', 'Chưa học']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <ul className="wlist">
        {list.slice(0, 120).map((v) => { const c = p.cards[v.id]; const m = mastery(c); return (
          <li key={v.id}><a href={`#/vocab/w/${encodeURIComponent(v.word)}`}><i className={`dot s-${m}`} title={masteryLabel[m]} /><b>{v.word}</b><span>{v.meaning}</span>{c?.hard && <Icon n="flame" s={15} />}{c && <small>{c.due <= now ? 'đến hạn' : fmtDue(c.due)}</small>}</a></li>
        ); })}
      </ul>
      {list.length > 120 && <p className="muted">Hiển thị 120/{list.length}. Hãy lọc hoặc tìm để thu hẹp.</p>}
      {!list.length && <div className="empty"><h3>Không có từ phù hợp</h3><p className="muted">Thử bỏ bộ lọc hoặc đổi từ khóa.</p></div>}
    </div>
  );
}

function Detail({ word }: { word: string }) {
  const p = useProgress(); const v = vocabByWord.get(word.toLowerCase());
  if (!v) return <div className="page narrow"><a className="btn small ghost" href="#/vocab"><Icon n="back" s={18} /> Từ vựng</a><div className="empty"><h2>“{word}” chưa có thẻ riêng</h2><p className="muted">Từ này chỉ xuất hiện ở mục “Từ liên quan”.</p></div></div>;
  const c = p.cards[v.id]; const rel = v.related.map((r) => vocabByWord.get(r.toLowerCase())).filter(Boolean) as V[];
  return (
    <div className="page narrow">
      <button className="btn small ghost" onClick={() => history.back()}><Icon n="back" s={18} /> Quay lại</button>
      <article className="detail">
        <h1 className="word">{v.word} <Speak text={v.word} /></h1>
        <p className="mean">{v.meaning}</p>
        <p><b>Cụm hay gặp</b> {v.phrase} <Speak text={v.phrase} /></p>
        <p className="ex"><Speak text={v.full} />{v.full}</p><p className="vi">{v.vi}</p>
        <p className="muted">{v.hint}</p>
        <p className="muted">{dayLabel(v.day)} · {masteryLabel[mastery(c)]}{c ? ` · ôn lại sau ${fmtDue(c.due)}` : ''}</p>
        <div className="row"><button className={`btn ${c?.hard ? 'on' : ''}`} onClick={() => actions.toggleHard(v.id)}><Icon n="flame" s={16} /> {c?.hard ? 'Bỏ đánh dấu khó' : 'Đánh dấu khó'}</button>
          <button className="btn primary" onClick={() => go(`/vocab/quiz/day-${v.day}`)}>Luyện cả {dayLabel(v.day)}</button></div>
      </article>
      {rel.length > 0 && <><h2 className="sec">So sánh từ liên quan</h2><div className="grid2">{rel.map((r) => <a className="panel" key={r.id} href={`#/vocab/w/${encodeURIComponent(r.word)}`}><b>{r.word}</b><span>{r.meaning}</span><small className="muted">{r.phrase}</small></a>)}</div></>}
      {v.related.filter((r) => !vocabByWord.has(r.toLowerCase())).length > 0 && <p className="muted">Khác: {v.related.filter((r) => !vocabByWord.has(r.toLowerCase())).join(', ')}</p>}
    </div>
  );
}

function Study({ mode, filter }: { mode: 'flash' | 'quiz' | 'type' | 'dict'; filter: VFilter }) {
  const items = useMemo(() => {
    const list = vocabQueue(getState(), filter);
    const ordered = filter.startsWith('day-') || filter === 'smart' || filter === 'due' ? list : shuffle(list).slice(0, 40);
    const lim = mode === 'flash' ? ordered : (filter === 'all' ? ordered : ordered).slice(0, 40);
    if (mode === 'flash') return lim.map((v) => ({ kind: 'card' as const, id: String(v.id) }));
    if (mode === 'quiz') return shuffle(lim).map((v) => ({ kind: 'q' as const, id: `v${v.id}` }));
    return shuffle(lim).map((v) => ({ kind: 'card' as const, id: String(v.id) }));
  }, []);
  const title = `${mode === 'flash' ? 'thẻ ghi nhớ' : mode === 'quiz' ? 'trắc nghiệm' : mode === 'type' ? 'gõ lại từ' : 'nghe và gõ'} · ${filterName(filter)}`;
  if (mode === 'type' || mode === 'dict') return <div className="page narrow"><TypeRunner ids={items.map((i) => +i.id)} dict={mode === 'dict'} title={title} /></div>;
  return <div className="page narrow"><Runner items={items} title={title} back="#/vocab" emptyMsg={filter === 'due' ? 'Chưa có từ nào đến hạn. Hãy quay lại sau.' : filter === 'hard' ? 'Bạn chưa đánh dấu từ khó nào.' : 'Không có từ nào trong bộ lọc này.'} /></div>;
}

function TypeRunner({ ids, dict, title }: { ids: number[]; dict: boolean; title: string }) {
  const [i, setI] = useState(0); const [val, setVal] = useState(''); const [res, setRes] = useState<null | 'ok' | 'near' | 'bad'>(null); const [hint, setHint] = useState(false);
  const score = useRef({ ok: 0, n: 0 }); const p = useProgress();
  const v = vocabById.get(ids[i]); const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { setVal(''); setRes(null); setHint(false); inp.current?.focus(); if (dict && v) setTimeout(() => speak(v.word, 0.8), 300); }, [i]);
  if (!ids.length) return <div className="empty"><h2>Không có từ nào để luyện</h2><a className="btn primary" href="#/vocab">Quay lại</a></div>;
  if (!v) return <div className="summary"><div className="trophy"><Icon n="star" s={34} /></div><h2>Hoàn thành {title}</h2><div className="sum-grid"><div><b>{score.current.ok}/{score.current.n}</b><span>viết đúng</span></div></div><div className="row"><a className="btn primary" href="#/vocab">Về Từ vựng</a></div></div>;
  const check = () => {
    if (res) { setI(i + 1); return; }
    const a = norm(val), b = norm(v.word);
    const r = a === b ? 'ok' : a && lev(a, b) <= (b.length > 5 ? 2 : 1) && b.length > 3 ? 'near' : 'bad';
    setRes(r); play(r === 'ok' ? 'ok' : 'bad'); score.current.n++; if (r === 'ok') score.current.ok++;
    actions.review(v.id, r === 'ok' ? (hint ? 'good' : 'easy') : 'again');
    if (r !== 'ok') speak(v.word, 0.8);
  };
  return (
    <div className="runner">
      <div className="run-top"><a className="btn small ghost" href="#/vocab"><Icon n="back" s={18} /> Thoát</a><div className="bar"><i style={{ width: `${(i / ids.length) * 100}%` }} /></div><span className="muted">{i + 1}/{ids.length}</span></div>
      <div className="typecard">
        {dict ? <><p className="muted">Nghe và gõ lại từ</p><button className="btn primary big-btn" onClick={() => speak(v.word, 0.8)}><Icon n="speaker" /> Nghe lại</button></>
          : <><p className="big">{v.meaning}</p><p className="cloze"><Blank text={v.q} /></p></>}
        <input ref={inp} value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check()} className={`tinput ${res ?? ''}`} placeholder="Gõ từ tiếng Anh" autoCapitalize="none" autoCorrect="off" spellCheck={false} disabled={!!res} aria-label="Từ tiếng Anh" />
        {!res && hint && <p className="muted">Gợi ý: {v.word[0]}{'·'.repeat(v.word.length - 1)} ({v.word.length} chữ)</p>}
        {res && <div className={`fb ${res === 'ok' ? 'ok' : 'bad'}`} role="status"><div className="fb-h">{res === 'ok' ? 'Chính xác!' : res === 'near' ? 'Gần đúng, chú ý chính tả' : 'Chưa đúng'} · <b>{v.word}</b></div><p>{v.meaning}</p><p className="ex"><Speak text={v.full} />{v.full}</p></div>}
        <div className="row">
          {!res && !hint && <button className="btn" onClick={() => setHint(true)}>Gợi ý</button>}
          <button className="btn primary grow" onClick={check}>{res ? 'Tiếp tục' : 'Kiểm tra'}</button>
        </div>
      </div>
    </div>
  );
}
