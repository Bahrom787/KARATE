#!/usr/bin/env node
// Проверка структуры источников: статьи (content/**/*.mdx), хронология (data/timeline.json)
// и словарь (data/terminology/*.json). Схема источника — docs/CONTENT_GUIDE.md и types/content.ts.
// Сами сайты не открывает: проверяется только запись об источнике.
// Использование: node scripts/check-sources.mjs
// CONTENT_DIR, DATA_DIR — другие папки (например, для тестов).
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const FIELDS = new Set(["title", "author", "year", "publisher", "url", "accessed", "pages", "note"]);
const TEXT_FIELDS = ["title", "author", "publisher", "pages", "note"];

const isText = (v) => typeof v === "string" && v.trim() !== "";
const toDay = (v) => (v instanceof Date ? (isNaN(v.getTime()) ? "" : v.toISOString().slice(0, 10)) : v);

function isRealDay(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function urlProblem(url) {
  if (typeof url !== "string" || /\s/.test(url)) return "url должен быть адресом без пробелов";
  let u;
  try {
    u = new URL(url);
  } catch {
    return `url не разбирается: ${url}`;
  }
  if (!/^https?:$/.test(u.protocol)) return "url должен начинаться с http:// или https://";
  if (!u.hostname.includes(".")) return `в url нет домена: ${url}`;
  if (u.pathname.endsWith("/.md")) return `url ведёт на служебную .md-версию страницы: ${url}`;
  return "";
}

/** Проверяет одну запись. Возвращает список ошибок. needAccessed — для url обязательна дата обращения. */
export function checkSource(source, { needAccessed = false, today = new Date().toISOString().slice(0, 10) } = {}) {
  if (!source || typeof source !== "object" || Array.isArray(source)) return ["источник должен быть объектом с полем title"];
  const errors = [];
  for (const key of Object.keys(source)) if (!FIELDS.has(key)) errors.push(`неизвестное поле «${key}»`);
  if (!isText(source.title)) errors.push("нет title");
  for (const key of TEXT_FIELDS) {
    if (key !== "title" && source[key] != null && !isText(source[key]) && typeof source[key] !== "number") errors.push(`поле ${key} должно быть непустым текстом`);
  }
  if (source.year != null) {
    const years = String(source.year).match(/\d{4}/g);
    if (!years) errors.push(`year без года из четырёх цифр: ${source.year}`);
    else if (years.some((y) => Number(y) > Number(today.slice(0, 4)))) errors.push(`year в будущем: ${source.year}`);
  }
  if (source.url != null) {
    const problem = urlProblem(source.url);
    if (problem) errors.push(problem);
  } else if (!isText(source.author) && !isText(source.publisher)) {
    errors.push("без url нужен author или publisher, иначе источник не найти");
  }
  if (source.accessed != null) {
    const day = toDay(source.accessed);
    if (!isRealDay(day)) errors.push(`accessed должен быть датой YYYY-MM-DD: ${day}`);
    else if (day > today) errors.push(`accessed в будущем: ${day}`);
  } else if (needAccessed && source.url != null) {
    errors.push("для url нужна дата обращения accessed");
  }
  return errors;
}

function checkList(sources, where, options, errors) {
  const seen = new Map();
  sources.forEach((source, i) => {
    for (const m of checkSource(source, options)) errors.push({ where, message: `источник №${i + 1}: ${m}` });
    if (!isText(source?.url)) return;
    if (seen.has(source.url)) errors.push({ where, message: `источник №${i + 1} повторяет адрес источника №${seen.get(source.url)}` });
    else seen.set(source.url, i + 1);
  });
}

function walk(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : []));
}

/** Проверяет все источники сайта. Возвращает { errors, warnings, counts }. */
export function checkAllSources({ contentDir, dataDir, today } = {}) {
  const errors = [];
  const warnings = [];
  const counts = { articles: 0, events: 0, terms: 0, sources: 0 };
  const count = (list) => (counts.sources += list.length);

  for (const file of walk(contentDir, ".mdx")) {
    const where = path.relative(path.dirname(contentDir), file).split(path.sep).join("/");
    let data, body;
    try {
      ({ data, content: body } = matter(fs.readFileSync(file, "utf8")));
    } catch (e) {
      errors.push({ where, message: `frontmatter YAML: ${e.message.split("\n")[0]}` });
      continue;
    }
    counts.articles++;
    const intro = path.basename(file) === "_index.mdx";
    const list = Array.isArray(data.sources) ? data.sources : [];
    if (data.sources != null && !Array.isArray(data.sources)) errors.push({ where, message: "sources должен быть списком" });
    else if (!list.length && !intro) errors.push({ where, message: "нет источников" });
    count(list);
    checkList(list, where, { needAccessed: true, today }, errors);

    const cited = new Set();
    for (const [tag, n] of body.matchAll(/<Ref\b[^>]*?(?:n=\{(\d+)\}[^>]*)?>/g)) {
      if (!n) errors.push({ where, message: `ссылка без номера источника: ${tag}` });
      else if (Number(n) < 1 || Number(n) > list.length) errors.push({ where, message: `${tag}: такого источника нет, всего ${list.length}` });
      else cited.add(Number(n));
    }
    const unused = list.map((_, i) => i + 1).filter((n) => !cited.has(n));
    if (cited.size && unused.length) warnings.push({ where, message: `на источники ${unused.join(", ")} нет ссылок в тексте` });
    if (data.status === "verified" && /<Callout\s[^>]*type="todo"/.test(body)) {
      warnings.push({ where, message: 'статус verified, но в тексте есть блок «todo»: по CONTENT_GUIDE это partial' });
    }
  }

  const readList = (file) => {
    const where = path.relative(path.dirname(dataDir), file).split(path.sep).join("/");
    try {
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      if (Array.isArray(data)) return { where, data };
      errors.push({ where, message: "должен быть список JSON" });
    } catch (e) {
      errors.push({ where, message: `JSON не читается: ${e.message}` });
    }
    return { where, data: [] };
  };
  const checkRecords = (file, kind, name) => {
    const { where, data } = readList(file);
    data.forEach((record, i) => {
      const at = `${where}: ${name(record) || `запись №${i + 1}`}`;
      counts[kind]++;
      if (!Array.isArray(record?.sources) || !record.sources.length) return errors.push({ where: at, message: "нет источников" });
      count(record.sources);
      checkList(record.sources, at, { today }, errors);
    });
  };
  const timeline = path.join(dataDir, "timeline.json");
  if (fs.existsSync(timeline)) checkRecords(timeline, "events", (r) => r?.title);
  for (const file of walk(path.join(dataDir, "terminology"), ".json")) checkRecords(file, "terms", (r) => r?.id);

  return { errors, warnings, counts };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const contentDir = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(root, "content");
  const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(root, "data");
  const { errors, warnings, counts } = checkAllSources({ contentDir, dataDir });
  if (!counts.articles) errors.push({ where: contentDir, message: "статьи не найдены" });
  for (const w of warnings) console.warn(`! ${w.where}: ${w.message}`);
  for (const e of errors) console.error(`✗ ${e.where}: ${e.message}`);
  console.log(
    `\nСтатей: ${counts.articles}, событий: ${counts.events}, терминов: ${counts.terms}, источников: ${counts.sources}. Ошибок: ${errors.length}. Предупреждений: ${warnings.length}.`,
  );
  process.exit(errors.length ? 1 : 0);
}
