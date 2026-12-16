#!/usr/bin/env node
// Самостоятельный хостинг японских шрифтов (Noto Serif JP, Noto Sans JP; лицензия OFL)
// в виде подмножеств только тех символов, которые реально используются на сайте.
//
// Зачем: next/font/google для японских шрифтов вставляет в CSS сотни @font-face
// (по ~120 unicode-range-фрагментов на начертание) — это ~200 КБ блокирующего CSS.
// Здесь CSS — несколько правил, а файлы шрифтов — десятки килобайт.
//
// Скрипт собирает иероглифы и кану из content/, data/, app/, components/, lib/,
// запрашивает у Google Fonts подмножества (параметр text=) и пишет:
//   public/fonts/*.woff2  и  app/fonts-jp.css
// Без сети: оставляет прежние файлы, а если их нет — пишет CSS без @font-face
// (браузер возьмёт системные шрифты). Запускается автоматически в dev и build.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const outFonts = path.join(root, "public", "fonts");
const outCss = path.join(root, "app", "fonts-jp.css");
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const CJK = /[　-〿぀-ヿㇰ-ㇿ㐀-䶿一-鿿豈-﫿！-～]/gu;

function range(a, b) {
  let s = "";
  for (let c = a; c <= b; c++) s += String.fromCodePoint(c);
  return s;
}
// Латиница (с макронами для ромадзи), кириллица, типографика — для текста статей.
const TEXT_SET =
  range(0x20, 0x7e) +
  range(0xa0, 0xff) +
  "ĀāĒēĪīŌōŪūŌō" +
  range(0x400, 0x45f) +
  "‐–—‘’‚“”„…•′″‹›№™−×→←↑↓";

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, exts, out);
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

function collectCjk() {
  const dirs = [
    process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(root, "content"),
    process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(root, "data"),
    path.join(root, "app"),
    path.join(root, "components"),
    path.join(root, "lib"),
  ];
  const set = new Set("空手道型極真会松濤館大山船越義珍倍達");
  for (const d of dirs) {
    for (const f of walk(d, [".mdx", ".md", ".json", ".ts", ".tsx"])) {
      for (const ch of fs.readFileSync(f, "utf8").match(CJK) ?? []) set.add(ch);
    }
  }
  return [...set].sort();
}

async function get(url, binary = false) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url.slice(0, 80)}`);
  return binary ? Buffer.from(await res.arrayBuffer()) : res.text();
}

/** Запрашивает CSS подмножества и скачивает woff2. Возвращает готовые @font-face. */
async function subset(family, axis, text, prefix) {
  const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${axis}&text=${encodeURIComponent(text)}&display=swap`;
  const css = await get(url);
  const blocks = css.match(/@font-face\s*\{[^}]+\}/g) ?? [];
  const out = [];
  for (const b of blocks) {
    const src = /url\((https:[^)]+)\)/.exec(b)?.[1];
    if (!src) continue;
    const data = await get(src, true);
    const name = `${prefix}-${crypto.createHash("sha1").update(data).digest("hex").slice(0, 10)}.woff2`;
    fs.writeFileSync(path.join(outFonts, name), data);
    out.push({ css: b.replace(/src:[^;]+;/, `src: url(/fonts/${name}) format("woff2");`), file: name, bytes: data.length });
  }
  return out;
}

function chunks(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

async function main() {
  const cjk = collectCjk();
  fs.mkdirSync(outFonts, { recursive: true });
  const old = new Set(fs.readdirSync(outFonts).filter((f) => f.endsWith(".woff2")));
  try {
    const faces = [];
    // 1) Noto Serif JP — латиница и кириллица для текста статей и заголовков.
    const text = await subset("Noto Serif JP", "400..700", TEXT_SET, "noto-serif-jp-text");
    faces.push(...text);
    // 2) Noto Serif JP и Noto Sans JP — только использованные иероглифы и кана.
    for (const [i, part] of chunks(cjk, 280).entries()) {
      faces.push(...(await subset("Noto Serif JP", "400..700", part.join(""), `noto-serif-jp-cjk${i}`)));
      faces.push(...(await subset("Noto Sans JP", "400", part.join(""), `noto-sans-jp-cjk${i}`)));
    }
    const used = new Set(faces.map((f) => f.file));
    for (const f of old) if (!used.has(f)) fs.rmSync(path.join(outFonts, f));
    const header = `/* Сгенерировано scripts/build-fonts.mjs — не редактировать. Символов CJK: ${cjk.length}. */\n`;
    fs.writeFileSync(outCss, header + faces.map((f) => f.css).join("\n") + "\n");
    fs.writeFileSync(
      path.join(outFonts, "manifest.json"),
      JSON.stringify({ preload: text.map((f) => `/fonts/${f.file}`), files: faces.map((f) => f.file) }, null, 2),
    );
    const total = faces.reduce((n, f) => n + f.bytes, 0);
    console.log(`Шрифты: ${faces.length} файлов, ${(total / 1024).toFixed(0)} КБ, иероглифов и каны: ${cjk.length}.`);
  } catch (e) {
    if (fs.existsSync(outCss)) {
      console.warn(`[fonts] нет доступа к Google Fonts (${e.message}); используются ранее скачанные шрифты.`);
    } else {
      console.warn(`[fonts] нет доступа к Google Fonts (${e.message}); будут использованы системные шрифты.`);
      fs.writeFileSync(outCss, "/* Шрифты не загружены: нет сети при сборке. Используются системные шрифты. */\n");
      fs.writeFileSync(path.join(outFonts, "manifest.json"), JSON.stringify({ preload: [], files: [] }));
    }
  }
}

await main();
