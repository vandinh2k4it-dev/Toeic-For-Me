import { useRef, useState } from 'react';
import { actions, useProgress } from '../store';
import { ttsSupported, speak } from '../tts';
import { play, type Sfx } from '../sfx';

export default function Settings() {
  const p = useProgress(); const s = p.settings; const file = useRef<HTMLInputElement>(null); const [msg, setMsg] = useState('');
  const exp = () => { const b = new Blob([actions.exportJSON()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `toeic-tien-do-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setMsg('Đã tải file sao lưu.'); };
  const imp = async (f?: File) => { if (!f) return; try { actions.importJSON(await f.text()); setMsg('Đã khôi phục tiến độ.'); } catch { setMsg('File không hợp lệ.'); } };
  const num = (label: string, k: 'goal' | 'newPerDay', min: number, max: number, step: number, note: string) => (
    <label className="field"><span>{label}<small>{note}</small></span><div className="stepper"><button className="btn small" onClick={() => actions.setSettings({ [k]: Math.max(min, s[k] - step) })} aria-label="Giảm">−</button><b>{s[k]}</b><button className="btn small" onClick={() => actions.setSettings({ [k]: Math.min(max, s[k] + step) })} aria-label="Tăng">+</button></div></label>
  );
  return (
    <div className="page narrow">
      <h1>Cài đặt</h1>
      <section className="card-s">
        <h3>Mục tiêu</h3>
        {num('Mục tiêu mỗi ngày', 'goal', 10, 200, 10, 'số thẻ + câu hỏi')}
        {num('Từ mới mỗi ngày', 'newPerDay', 0, 60, 3, 'giới hạn để không bị quá tải lịch ôn')}
      </section>
      <section className="card-s">
        <h3>Âm thanh</h3>
        <label className="field"><span>Hiệu ứng âm thanh<small>Tiếng lật thẻ, đúng/sai, hoàn thành, lên cấp</small></span><input type="checkbox" checked={s.sound} onChange={(e) => { actions.setSettings({ sound: e.target.checked }); if (e.target.checked) setTimeout(() => play('ok'), 50); }} /></label>
        <label className="field"><span>Âm lượng<small>{Math.round(s.volume * 100)}%</small></span><input type="range" min="0.1" max="1" step="0.1" value={s.volume} disabled={!s.sound} onChange={(e) => actions.setSettings({ volume: +e.target.value })} onPointerUp={() => play('good')} /></label>
        <div className="row">{([['flip', 'Lật thẻ'], ['ok', 'Đúng'], ['bad', 'Sai'], ['finish', 'Hoàn thành'], ['levelup', 'Lên cấp']] as [Sfx, string][]).map(([k, l]) => <button key={k} className="btn small" onClick={() => play(k, true)}>{l}</button>)}</div>
      </section>
      <section className="card-s">
        <h3>Thẻ ghi nhớ</h3>
        <div className="field"><span>Mặt trước của thẻ<small>Chọn cách tự kiểm tra</small></span>
          <div className="seg">{([['en-vi', 'Anh → nghĩa'], ['vi-en', 'Nghĩa → Anh'], ['cloze', 'Điền câu']] as const).map(([k, l]) => <button key={k} className={s.dir === k ? 'on' : ''} onClick={() => actions.setSettings({ dir: k })}>{l}</button>)}</div></div>
        <label className="field"><span>Tự phát âm khi lật thẻ<small>Cũng có công tắc ngay trên thẻ (phím P)</small></span><input type="checkbox" checked={s.speakFlip} onChange={(e) => actions.setSettings({ speakFlip: e.target.checked })} /></label>
        {ttsSupported && <label className="field"><span>Tốc độ đọc<small>{s.rate.toFixed(1)}×</small></span><input type="range" min="0.6" max="1.2" step="0.1" value={s.rate} onChange={(e) => actions.setSettings({ rate: +e.target.value })} onMouseUp={() => speak('Please review the invoice before Friday.', s.rate)} onTouchEnd={() => speak('Please review the invoice before Friday.', s.rate)} /></label>}
      </section>
      <section className="card-s">
        <h3>Giao diện</h3>
        <div className="seg">{([['auto', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']] as const).map(([k, l]) => <button key={k} className={s.theme === k ? 'on' : ''} onClick={() => actions.setSettings({ theme: k })}>{l}</button>)}</div>
      </section>
      <section className="card-s">
        <h3>Dữ liệu</h3>
        <p className="muted">Tiến độ lưu trong trình duyệt của thiết bị này. Hãy sao lưu để chuyển sang điện thoại hoặc laptop khác.</p>
        <div className="row"><button className="btn primary" onClick={exp}>Tải bản sao lưu</button><button className="btn" onClick={() => file.current?.click()}>Khôi phục từ file</button>
          <button className="btn danger" onClick={() => { if (confirm('Xóa toàn bộ tiến độ? Thao tác này không hoàn tác được.')) { actions.reset(); setMsg('Đã xóa tiến độ.'); } }}>Xóa tiến độ</button></div>
        <input ref={file} type="file" accept="application/json" hidden onChange={(e) => imp(e.target.files?.[0])} />
        {msg && <p role="status" className="ok-t">{msg}</p>}
      </section>
      <section className="card-s"><h3>Phím tắt (laptop)</h3><p className="muted"><kbd>Space</kbd> lật thẻ · <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> chấm thẻ · <kbd>A</kbd>–<kbd>D</kbd> hoặc <kbd>1</kbd>–<kbd>4</kbd> chọn đáp án · <kbd>Enter</kbd> câu tiếp · <kbd>H</kbd> đánh dấu từ khó · <kbd>/</kbd> tìm từ</p></section>
    </div>
  );
}
