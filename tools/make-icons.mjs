// Генерирует PNG-иконки без зависимостей: node tools/make-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};

// Отрезки символа </> в нормированных координатах
const segs = [
  [0.36, 0.33, 0.21, 0.5], [0.21, 0.5, 0.36, 0.67],
  [0.64, 0.33, 0.79, 0.5], [0.79, 0.5, 0.64, 0.67],
  [0.555, 0.29, 0.445, 0.71],
];
const distSeg = (px, py, [x1, y1, x2, y2]) => {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
};

function png(size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const half = 0.034, aa = 1.2 / size;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size, v = (y + 0.5) / size;
      const t = (u + v) / 2; // градиент #4f46e5 → #7c3aed
      let r = 0x4f + (0x7c - 0x4f) * t, g = 0x46 + (0x3a - 0x46) * t, b = 0xe5 + (0xed - 0xe5) * t;
      const d = Math.min(...segs.map((s) => distSeg(u, v, s)));
      const cov = Math.max(0, Math.min(1, (half - d) / aa + 0.5));
      r += (255 - r) * cov; g += (255 - g) * cov; b += (255 - b) * cov;
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const out = new URL('../icons/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const s of [192, 512]) writeFileSync(new URL(`icon-${s}.png`, out), png(s));
writeFileSync(new URL('icon.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>
<rect width="100" height="100" rx="22" fill="url(#g)"/>
<g fill="none" stroke="#fff" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round">
<path d="M36 33 L21 50 L36 67"/><path d="M64 33 L79 50 L64 67"/><path d="M55.5 29 L44.5 71"/></g></svg>`);
console.log('icons ok');
