// Tạo mp3 (giọng thần kinh Edge) + src/data/listening.json từ scripts/listening/*.mjs
// Dùng: node scripts/build-audio.mjs [set1]    (cần Internet + ffmpeg)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const VOICES = {
  aria: 'en-US-AriaNeural', jenny: 'en-US-JennyNeural', guy: 'en-US-GuyNeural', davis: 'en-US-AndrewNeural',
  sonia: 'en-GB-SoniaNeural', ryan: 'en-GB-RyanNeural', natasha: 'en-AU-NatashaNeural', william: 'en-NZ-MitchellNeural',
  clara: 'en-CA-ClaraNeural', liam: 'en-CA-LiamNeural',
};
const root = path.resolve(import.meta.dirname, '..');
const cache = path.join(root, '.audio-cache'); fs.mkdirSync(cache, { recursive: true });
const only = process.argv[2];
const files = fs.readdirSync(path.join(root, 'scripts/listening')).filter((f) => f.endsWith('.mjs') && (!only || f.startsWith(only)));

async function synth(voice, text) {
  const key = crypto.createHash('sha1').update(voice + '|' + text).digest('hex');
  const out = path.join(cache, key + '.mp3');
  if (fs.existsSync(out)) return out;
  await new Promise((r) => setTimeout(r, 350));
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(VOICES[voice], OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = await tts.toStream(text);
      const chunks = [];
      await new Promise((res, rej) => { audioStream.on('data', (d) => chunks.push(d)); audioStream.on('end', res); audioStream.on('error', rej); });
      const buf = Buffer.concat(chunks); if (buf.length < 1000) throw new Error('empty audio');
      fs.writeFileSync(out, buf); return out;
    } catch (e) { if (attempt === 4) throw e; await new Promise((r) => setTimeout(r, 1500 * attempt)); }
  }
}
function silence(sec) {
  const out = path.join(cache, `sil-${sec}.mp3`);
  if (!fs.existsSync(out)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(sec), '-b:a', '48k', out]);
  return out;
}

const dataOut = [];
for (const f of files) {
  const set = (await import(new URL(`./listening/${f}`, import.meta.url))).default;
  const dir = path.join(root, 'public/audio', set.id); fs.mkdirSync(dir, { recursive: true });
  let n = 0;
  const out = { id: set.id, title: set.title, desc: set.desc, parts: [] };
  for (const part of set.parts) {
    const P = { part: part.part, title: part.title, groups: [] };
    for (const g of part.groups) {
      const list = [];
      for (const seg of g.audio) { list.push(await synth(seg.v, seg.t)); if (seg.gap) list.push(silence(seg.gap)); }
      list.push(silence(0.4));
      const listFile = path.join(cache, `${set.id}-${g.id}.txt`);
      fs.writeFileSync(listFile, list.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
      const mp3 = path.join(dir, `${g.id}.mp3`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-ar', '24000', '-ac', '1', '-b:a', '48k', mp3]);
      const { audio, ...rest } = g;
      P.groups.push({ ...rest, audio: `/audio/${set.id}/${g.id}.mp3`, qs: g.qs.map((q) => ({ ...q, n: ++n })) });
      console.log('ok', g.id, (fs.statSync(mp3).size / 1024).toFixed(0) + 'KB');
    }
    out.parts.push(P);
  }
  dataOut.push(out);
}
fs.writeFileSync(path.join(root, 'src/data/listening.json'), JSON.stringify(dataOut));
console.log('sets:', dataOut.length);
