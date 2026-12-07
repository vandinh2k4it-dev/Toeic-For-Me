// Generates PNG icons (no deps) -> public/
import fs from 'node:fs'; import zlib from 'node:zlib';
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(S) {
  const raw = Buffer.alloc((S * 4 + 1) * S);
  const inRR = (x, y, r) => { const dx = Math.max(r - x, 0, x - (S - r)), dy = Math.max(r - y, 0, y - (S - r)); return dx * dx + dy * dy <= r * r; };
  for (let y = 0; y < S; y++) { raw[y * (S * 4 + 1)] = 0;
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S; let c = [31, 111, 92, 255];
      if (!inRR(x, y, S * 0.22)) c = [0, 0, 0, 0];
      else if ((u > .25 && u < .75 && v > .28 && v < .38) || (u > .45 && u < .55 && v > .28 && v < .76)) c = [255, 255, 255, 255];
      else if ((u - .74) ** 2 + (v - .7) ** 2 < .0049) c = [242, 182, 107, 255];
      raw.set(c, y * (S * 4 + 1) + 1 + x * 4);
    } }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(S, 0); ih.writeUInt32BE(S, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const [n, s] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) fs.writeFileSync('public/' + n, png(s));
