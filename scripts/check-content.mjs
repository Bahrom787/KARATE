#!/usr/bin/env node
// Проверка контента: frontmatter, компиляция MDX, ссылки <Ref n>.
// Использование: node scripts/check-content.mjs [папка ...]
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
// CONTENT_DIR — корень контента (по умолчанию content/; для тестов — tests/fixtures/content).
const contentRoot = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(root, "content");
const targets = process.argv.slice(2).length ? process.argv.slice(2) : [contentRoot];
const SECTIONS = new Set(["history","shotokan","kyokushinkai","kata","bunkai","kihon","kumite","stances","masters","philosophy","terminology","organizations","belts","library","uzbekistan","rules","archive","films","comparison"]);
const STATUS = new Set(["verified","partial","draft"]);
const STYLE = new Set(["shotokan","kyokushin","general"]);
const CALLOUTS = new Set(["info","legend","disputed","warning","todo"]);

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith(".mdx")) out.push(p);
  }
  return out;
}

let errors = 0, warnings = 0, files = 0;
const err = (f, m) => { errors++; console.error(`✗ ${path.relative(root, f)}: ${m}`); };
const warn = (f, m) => { warnings++; console.warn(`! ${path.relative(root, f)}: ${m}`); };

for (const t of targets) {
  const abs = path.resolve(t);
  const list = fs.statSync(abs).isDirectory() ? walk(abs) : [abs];
  for (const f of list) {
    files++;
    const rel = path.relative(contentRoot, f).split(path.sep);
    const section = rel[0];
    const slug = path.basename(f, ".mdx");
    if (!SECTIONS.has(section)) err(f, `неизвестный раздел ${section}`);
    if (slug !== "_index" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err(f, `slug должен быть kebab-case латиницей`);
    const raw = fs.readFileSync(f, "utf8");
    let fm, body;
    try { const g = matter(raw); fm = g.data; body = g.content; } catch (e) { err(f, `frontmatter YAML: ${e.message}`); continue; }
    if (!fm.title || typeof fm.title !== "string") err(f, "нет title");
    if (!fm.summary || typeof fm.summary !== "string") err(f, "нет summary");
    else if (fm.summary.length > 320) warn(f, `summary длиннее 320 знаков (${fm.summary.length})`);
    const upd = fm.updated instanceof Date ? fm.updated.toISOString().slice(0,10) : fm.updated;
    if (!upd || !/^\d{4}-\d{2}-\d{2}$/.test(String(upd))) err(f, "updated должен быть YYYY-MM-DD");
    if (!STATUS.has(fm.status)) err(f, `status должен быть verified|partial|draft`);
    if (fm.style && (!Array.isArray(fm.style) || fm.style.some((s) => !STYLE.has(s)))) err(f, `style: массив из shotokan|kyokushin|general`);
    if (fm.aliases && !Array.isArray(fm.aliases)) err(f, "aliases должен быть массивом");
    if (fm.related && (!Array.isArray(fm.related) || fm.related.some((r) => typeof r !== "string" || r.startsWith("/")))) err(f, "related: массив строк вида section/slug без ведущего /");
    if (fm.infobox && (!Array.isArray(fm.infobox) || fm.infobox.some((i) => !i || i.label == null || i.value == null))) err(f, "infobox: массив {label, value}");
    const sources = fm.sources;
    if (slug !== "_index") {
      if (!Array.isArray(sources) || sources.length === 0) err(f, "нужен хотя бы один источник в sources");
    }
    if (Array.isArray(sources)) sources.forEach((s, i) => {
      if (!s || !s.title) err(f, `источник №${i + 1} без title`);
      if (s && s.url && !/^https?:\/\//.test(s.url)) err(f, `источник №${i + 1}: url должен начинаться с http`);
    });
    if (fm.image) {
      for (const k of ["src","alt","license","sourceUrl"]) if (!fm.image[k]) err(f, `image.${k} обязателен`);
    }
    // Ref n
    for (const m of body.matchAll(/<Ref\s+n=\{(\d+)\}\s*\/>/g)) {
      const n = Number(m[1]);
      if (!Array.isArray(sources) || n < 1 || n > sources.length) err(f, `<Ref n={${n}} /> вне диапазона источников`);
    }
    for (const m of body.matchAll(/<Callout\s+type="([^"]+)"/g)) if (!CALLOUTS.has(m[1])) err(f, `Callout type="${m[1]}" не поддерживается`);
    if (/^#\s/m.test(body)) warn(f, "заголовок первого уровня # в тексте — используйте ##");
    if (slug !== "_index" && fm.status !== "draft" && !/<Ref\s/.test(body) && body.trim().length > 400) warn(f, "в тексте нет ни одной <Ref />");
    try {
      await compile(body, { remarkPlugins: [remarkGfm], development: false });
    } catch (e) {
      err(f, `MDX не компилируется: ${e.message.split("\n")[0]}${e.line ? ` (строка ${e.line})` : ""}`);
    }
  }
}
console.log(`\nПроверено файлов: ${files}. Ошибок: ${errors}. Предупреждений: ${warnings}.`);
process.exit(errors ? 1 : 0);
