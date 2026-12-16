#!/usr/bin/env node
// Генерирует PNG-иконки (PWA, apple-touch) без внешних зависимостей: только node:zlib.
// Рисунок — знак энсо (красный круг кистью) на тушево-чёрном фоне с золотой точкой.
// Запуск: node scripts/generate-icons.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const outDir = path.join(root, "public", "icons");

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const BG = hex("#080808");
const RED = hex("#C8102E");
const GOLD = hex("#C9A86A");

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(td) >>> 0);
  return Buffer.concat([len, td, crc]);
}

export function encodePng(w, h, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // глубина
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Покрытие пикселя знаком: 0 — фон, 1 — красный энсо, 2 — золото. */
function sample(x, y, size, safe) {
  const c = size / 2;
  const R = size * 0.5 * safe * 0.78;
  const dx = x - c;
  const dy = y - c;
  const r = Math.hypot(dx, dy);
  // Угол от «начала мазка» по часовой стрелке, 0..2π.
  let a = Math.atan2(dy, dx) + Math.PI * 0.62;
  a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const t = a / (Math.PI * 2);
  if (t < 0.9) {
    // Толщина мазка: широкое начало, сужение к концу.
    const w = R * (0.2 - 0.12 * t) * (1 + 0.08 * Math.sin(t * 19));
    if (Math.abs(r - R) < w / 2) return 1;
  }
  if (r < R * 0.13) return 2;
  return 0;
}

function render(size, { safe = 1, rounded = 0 } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  const ss = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let red = 0;
      let gold = 0;
      let inside = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const px = x + (sx + 0.5) / ss;
          const py = y + (sy + 0.5) / ss;
          // Скруглённый квадрат фона.
          let inBg = true;
          if (rounded) {
            const rr = size * rounded;
            const cx = Math.min(Math.max(px, rr), size - rr);
            const cy = Math.min(Math.max(py, rr), size - rr);
            inBg = Math.hypot(px - cx, py - cy) <= rr;
          }
          if (!inBg) continue;
          inside++;
          const s = sample(px, py, size, safe);
          if (s === 1) red++;
          else if (s === 2) gold++;
        }
      }
      const n = ss * ss;
      const i = (y * size + x) * 4;
      const fr = red / n;
      const fg = gold / n;
      const fb = inside / n - fr - fg;
      const alpha = inside / n;
      if (alpha === 0) continue;
      for (let k = 0; k < 3; k++) buf[i + k] = Math.round((BG[k] * fb + RED[k] * fr + GOLD[k] * fg) / alpha);
      buf[i + 3] = Math.round(alpha * 255);
    }
  }
  return encodePng(size, size, buf);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  fs.mkdirSync(outDir, { recursive: true });
  const files = [
    ["icon-192.png", render(192, { rounded: 0.22 })],
    ["icon-512.png", render(512, { rounded: 0.22 })],
    ["icon-maskable-512.png", render(512, { safe: 0.8 })],
    ["apple-touch-icon.png", render(180)],
    ["favicon-32.png", render(32, { rounded: 0.2 })],
  ];
  for (const [name, data] of files) {
    fs.writeFileSync(path.join(outDir, name), data);
    console.log(`public/icons/${name} — ${data.length} байт`);
  }
}
