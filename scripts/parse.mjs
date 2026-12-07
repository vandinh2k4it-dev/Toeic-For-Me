// Parse "TOEIC - Ghi chu on tap day du.md" -> src/data/{parts,vocab}.json
import fs from 'node:fs';
import path from 'node:path';
const src = process.argv[2];
const outDir = process.argv[3];
const lines = fs.readFileSync(src, 'utf8').replace(/\r/g, '').split('\n');

const NL = String.fromCharCode(10);
const clean = (s) => s.replace(/\*\*/g, '').trim();

// Parse a "question block": lines of prompt, options "- A. xxx", then "**Đáp án X.** rest", then extra lines
function parseQuestion(blk) {
  const prompt = [], opts = [];
  let i = 0;
  while (i < blk.length && !/^- [A-D]\. /.test(blk[i])) { if (blk[i].trim()) prompt.push(blk[i].trim()); i++; }
  while (i < blk.length && (/^- [A-D]\. /.test(blk[i]) || !blk[i].trim())) { if (blk[i].trim()) opts.push(blk[i].slice(5).trim()); i++; }
  const rest = blk.slice(i).filter((l) => l.trim());
  let answer = -1, restTxt = [], full = '', vi = '', hint = '', firstExpl = '';
  for (const l of rest) {
    const m = l.match(/^\*\*Đáp án ([A-D])\.\*\*\s*(.*)$/);
    if (m) { answer = 'ABCD'.indexOf(m[1]); firstExpl = m[2]; continue; }
    const d = l.match(/^\*\*Dịch\*\*\s*(.*)$/); if (d) { vi = d[1]; continue; }
    const n = l.match(/^\*\*Nhận biết\*\*\s*(.*)$/); if (n) { hint = n[1]; continue; }
    restTxt.push(l.trim());
  }
  return { prompt: prompt.join('\n'), opts, answer, firstExpl, full: restTxt.join(' '), vi, hint };
}

const parts = [];
const vocab = [];
let part = null, group = null, topic = null, inVocab = false, day = null;
let buf = []; // raw body lines of current topic/vocab word
let tableBuf = [];

function flush() {
  if (!topic && !vocabCur) return;
  if (vocabCur) { finishVocab(); return; }
  finishTopic();
}
let vocabCur = null;

function splitBlocks(body, re) {
  // split body at lines matching re (start of a block); returns {head, blocks[]}
  const head = [], blocks = [];
  let cur = null;
  for (const l of body) {
    if (re.test(l)) { cur = [l]; blocks.push(cur); }
    else if (cur) cur.push(l); else head.push(l);
  }
  return { head, blocks };
}

function finishTopic() {
  const t = topic; const body = buf; topic = null; buf = [];
  if (t.title === 'Ghi chú và từ vựng') {
    t.kind = 'notes';
    t.notes = body.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());
    group.topics.push(t); return;
  }
  if (t.title === 'Luyện theo Part') {
    t.kind = 'drill';
    const qs = []; let pass = []; let cur = null; let state = 'pass';
    for (const l of body) {
      if (!l.trim()) continue;
      let m;
      if ((m = l.match(/^\*\*Câu \d+\*\*\s*(.*)$/))) { cur = { stem: [m[1]], opts: [], a: -1, why: '', passage: [...pass] }; qs.push(cur); state = 'stem'; continue; }
      if (/^- [A-D]\. /.test(l)) { cur.opts.push(l.slice(5).trim()); state = 'opts'; continue; }
      if ((m = l.match(/^\*\*Đáp án ([A-D])\.\*\*\s*(.*)$/))) { cur.a = 'ABCD'.indexOf(m[1]); cur.why = m[2]; state = 'ans'; continue; }
      if (state === 'ans') { pass = []; state = 'pass'; }
      if (state === 'pass') pass.push(l.replace(/s+$/, ''));
      else if (state === 'stem') cur.stem.push(l.trim());
    }
    t.questions = qs.map((c) => {
      const q = { q: c.stem.join(' '), opts: c.opts, a: c.a, why: c.why };
      const P = c.passage;
      if (P.length) {
        const pid = part.id;
        if (pid === 'part3') {
          const sc = P.filter((x) => /^(Woman|Man|Speaker)[^:]*:/.test(x));
          const vis = P.filter((x) => !sc.includes(x));
          if (sc.length) q.script = sc.join(' ');
          if (vis.length) q.ctx = vis.join(NL);
        } else if (pid === 'part4') {
          let last = -1; P.forEach((x, i) => { if (x.includes(' — ')) last = i; });
          const cut = last >= 0 && last + 1 < P.length ? last + 1 : 0;
          if (cut) q.ctx = P.slice(0, cut).join(NL);
          q.script = P.slice(cut).join(' ');
        } else q.ctx = P.join(NL);
      }
      return q;
    });
    group.topics.push(t); return;
  }
  t.kind = 'lesson';
  const { head, blocks } = splitBlocks(body, /^\*\*Luyện công thức · Câu \d+\*\*/);
  const h = head.filter((l) => l.trim());
  const rule = h.find((l) => /^`.*`$/.test(l.trim()));
  t.rule = rule ? rule.trim().slice(1, -1) : '';
  const hint = h.find((l) => l.startsWith('**Nhận biết**'));
  t.hint = hint ? hint.replace('**Nhận biết**', '').trim() : '';
  const rest = h.filter((l) => l !== rule && l !== hint && !l.startsWith('|'));
  const tbl = h.filter((l) => l.startsWith('|'));
  t.example = rest[0] || ''; t.exampleVi = rest.slice(1).join(' ');
  if (tbl.length) t.table = tbl.filter((l) => !/^\|\s*-/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  t.practice = blocks.map((b) => {
    const q = parseQuestion(b.slice(1));
    return { q: q.prompt, opts: q.opts, a: q.answer, full: q.full, vi: q.vi, hint: q.hint };
  });
  group.topics.push(t);
}

function finishVocab() {
  const v = vocabCur; const body = buf; vocabCur = null; buf = [];
  const get = (lab) => { const l = body.find((x) => x.startsWith(`**${lab}**`)); return l ? l.replace(`**${lab}**`, '').trim() : ''; };
  const idx = body.findIndex((l) => l.startsWith('**Điền chỗ trống**'));
  const q = parseQuestion(body.slice(idx + 1));
  v.meaning = get('Nghĩa'); v.phrase = get('Cụm hay gặp');
  v.related = get('Từ liên quan').split(',').map((s) => s.trim()).filter(Boolean);
  v.q = q.prompt; v.opts = q.opts; v.a = q.answer; v.full = q.full; v.vi = q.vi; v.hint = q.hint;
  vocab.push(v);
}

for (let i = 0; i < lines.length; i++) {
  const l = lines[i]; if (l.startsWith('<a id')) continue;
  let m;
  if ((m = l.match(/^## (Part \d) — (.+)$/))) {
    flush(); inVocab = false;
    part = { id: m[1].toLowerCase().replace(' ', ''), name: m[1], title: m[2], intro: '', steps: [], groups: [] };
    parts.push(part); group = null; topic = null; buf = []; continue;
  }
  if (l.startsWith('## Từ vựng')) { flush(); inVocab = true; part = null; group = null; topic = null; continue; }
  if (inVocab) {
    if ((m = l.match(/^### (.+)$/))) { flush(); const d = m[1].match(/Ngày (\d+)/); day = d ? +d[1] : 0; continue; }
    if ((m = l.match(/^#### (.+)$/))) { flush(); vocabCur = { id: vocab.length, word: m[1].trim(), day }; buf = []; continue; }
    if (vocabCur) buf.push(l);
    continue;
  }
  if (!part) continue;
  if ((m = l.match(/^### (.+)$/))) {
    flush();
    if (m[1] === 'Sơ đồ cách làm') { group = { steps: true }; continue; }
    group = { id: `${part.id}-g${part.groups.length}`, title: m[1], topics: [], intro: [] };
    part.groups.push(group); topic = null; buf = []; continue;
  }
  if ((m = l.match(/^#### (.+)$/)) && group && !group.steps) {
    flush(); topic = { id: `${group.id}-t${group.topics.length}`, title: m[1].trim() }; buf = []; continue;
  }
  if (group && group.steps) {
    if ((m = l.match(/^\d+\. \*\*(.+?)\*\* — (.+)$/))) part.steps.push({ t: m[1], d: m[2] });
    continue;
  }
  if (!group) { if (l.trim() && !l.startsWith('<a')) part.intro += (part.intro ? ' ' : '') + l.trim(); continue; }
  if (!topic) { if (l.trim()) group.intro.push(l.trim()); continue; }
  buf.push(l);
}
flush();

// group intros: tables
for (const p of parts) for (const g of p.groups) {
  const tbl = g.intro.filter((x) => x.startsWith('|'));
  if (tbl.length) g.table = tbl.filter((l) => !/^\|\s*-/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  g.intro = g.intro.filter((x) => !x.startsWith('|')).join(' ');
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'parts.json'), JSON.stringify(parts));
fs.writeFileSync(path.join(outDir, 'vocab.json'), JSON.stringify(vocab));
// stats
let lessons = 0, practice = 0, drill = 0, bad = 0;
for (const p of parts) for (const g of p.groups) for (const t of g.topics) {
  if (t.kind === 'lesson') { lessons++; practice += t.practice.length; t.practice.forEach((q) => { if (q.a < 0 || q.opts.length < 3) bad++; }); }
  if (t.kind === 'drill') { drill += t.questions.length; t.questions.forEach((q) => { if (q.a < 0 || q.opts.length < 3) bad++; }); }
}
vocab.forEach((v) => { if (v.a < 0 || v.opts.length !== 4 || !v.meaning) bad++; });
console.log({ parts: parts.length, lessons, practice, drill, vocab: vocab.length, bad });
console.log(parts.map((p) => `${p.name}: ${p.groups.length}g steps=${p.steps.length}`).join(' | '));
