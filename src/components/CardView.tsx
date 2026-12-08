import { useEffect, useState } from 'react';
import type { Vocab, Card } from '../types';
import Icon from './Icon';
import Speak from './Speak';
import { Blank } from './QuestionView';
import { gradeCard, type Grade } from '../srs';
import { actions, useProgress } from '../store';
import { fmtDue } from '../util';
import { speak, stop } from '../tts';
import { play } from '../sfx';

export default function CardView({ v, card, onGrade }: { v: Vocab; card?: Card; onGrade: (g: Grade) => void }) {
  const p = useProgress(); const dir = p.settings.dir;
  const [flip, setFlip] = useState(false);
  const auto = p.settings.autoSpeak;
  const sfxFlip = (f: boolean) => { play('flip'); setFlip(f); if (f && auto) speak(v.word, p.settings.rate); };
  const toggleAuto = () => { actions.setSettings({ autoSpeak: !auto }); if (!auto) speak(v.word, p.settings.rate); else stop(); };
  const grade = (g: Grade) => { play(g); onGrade(g); };
  useEffect(() => { setFlip(false); }, [v.id]);
  const prev = (g: Grade) => fmtDue(gradeCard(card, g).due);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); sfxFlip(!flip); }
      else if (flip && e.key === '1') grade('again'); else if (flip && e.key === '2') grade('good'); else if (flip && e.key === '3') grade('easy');
      else if (e.key.toLowerCase() === 'h') actions.toggleHard(v.id);
      else if (e.key.toLowerCase() === 'p') toggleAuto();
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [flip, v.id, onGrade, auto]);
  const hard = p.cards[v.id]?.hard;
  const front = dir === 'cloze'
    ? <><p className="cloze"><Blank text={v.q} /></p><p className="muted">Điền từ còn thiếu</p></>
    : dir === 'vi-en' ? <><p className="big">{v.meaning}</p><p className="muted">Nhớ lại từ tiếng Anh</p></>
    : <><p className="big word">{v.word}</p><div onClick={(e) => e.stopPropagation()}><Speak text={v.word} /></div><p className="muted">Tự nhớ nghĩa rồi bấm Lật thẻ</p></>;
  return (
    <div className="card-wrap">
      <div className="card-tools"><button type="button" className={`switch ${auto ? 'on' : ''}`} role="switch" aria-checked={auto} onClick={toggleAuto} title="Phím tắt: P"><i /><span>Phát âm khi lật thẻ</span></button></div>
      <div className={`flash ${flip ? 'flipped' : ''}`} onClick={() => sfxFlip(!flip)} role="button" tabIndex={0} aria-label="Lật thẻ">
        <div className="face front">{front}</div>
        <div className="face back" onClick={(e) => e.stopPropagation()} aria-hidden={!flip}>
          <p className="big word">{v.word} <Speak text={v.word} /></p>
          <p className="mean">{v.meaning}</p>
          <p className="phrase"><b>Cụm hay gặp</b> {v.phrase}<Speak text={v.phrase} /></p>
          <p className="ex"><Speak text={v.full} />{v.full}</p>
          <p className="vi">{v.vi}</p>
          {v.related.length > 0 && <p className="rel"><b>Từ liên quan</b> {v.related.map((r) => <a key={r} className="chip" href={`#/vocab/w/${encodeURIComponent(r)}`}>{r}</a>)}</p>}
          <button type="button" className={`btn small ${hard ? 'on' : ''}`} onClick={() => actions.toggleHard(v.id)} aria-pressed={!!hard}><Icon n="flame" s={16} /> {hard ? 'Đã đánh dấu khó' : 'Đánh dấu khó'}</button>
        </div>
      </div>
      {!flip ? (
        <button type="button" className="btn primary wide big-btn" onClick={() => sfxFlip(true)}><Icon n="flip" /> Lật thẻ <kbd>Space</kbd></button>
      ) : (
        <div className="grades">
          <button type="button" className="btn g-again" onClick={() => grade('again')}><b>Chưa nhớ</b><small>{prev('again')} <kbd>1</kbd></small></button>
          <button type="button" className="btn g-good" onClick={() => grade('good')}><b>Đã nhớ</b><small>{prev('good')} <kbd>2</kbd></small></button>
          <button type="button" className="btn g-easy" onClick={() => grade('easy')}><b>Rất dễ</b><small>{prev('easy')} <kbd>3</kbd></small></button>
        </div>
      )}
    </div>
  );
}
