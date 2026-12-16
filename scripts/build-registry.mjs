#!/usr/bin/env node
// Реестр готовых и проверенных материалов: docs/REGISTRY.md.
// Таблица по каждому разделу (название, путь, статус, число источников, дата
// обновления) и итоги по статусам. Использование:
//   node scripts/build-registry.mjs            — записать docs/REGISTRY.md
//   node scripts/build-registry.mjs --stdout   — вывести в консоль
// CONTENT_DIR — другая папка контента (например, для тестов).
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const STATUSES = ["verified", "partial", "draft"];
const STATUS_RU = { verified: "проверено", partial: "частично", draft: "черновик" };

/** Порядок и русские названия разделов берём из lib/sections.ts (без импорта TS). */
export function readSectionTitles(file = path.join(root, "lib", "sections.ts")) {
  const out = new Map();
  try {
    const src = fs.readFileSync(file, "utf8");
    for (const m of src.matchAll(/\{\s*id:\s*"([a-z0-9-]+)",\s*title:\s*"([^"]+)"/g)) out.set(m[1], m[2]);
  } catch {
    /* нет файла — используем имена папок */
  }
  return out;
}

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");

function toDate(v) {
  if (v instanceof Date) return isNaN(v.getTime()) ? "" : v.toISOString().slice(0, 10);
  return v ? String(v) : "";
}

/** Собирает записи реестра из папки контента. */
export function collectEntries(contentDir) {
  const entries = [];
  if (!fs.existsSync(contentDir)) return entries;
  for (const section of fs.readdirSync(contentDir).sort()) {
    const dir = path.join(contentDir, section);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir).sort()) {
      if (!file.endsWith(".mdx") || file.startsWith("_")) continue;
      const slug = file.slice(0, -4);
      let data = {};
      let error = "";
      try {
        data = matter(fs.readFileSync(path.join(dir, file), "utf8")).data;
      } catch (e) {
        error = e.message.split("\n")[0];
      }
      entries.push({
        section,
        slug,
        path: `/${section}/${slug}`,
        title: typeof data.title === "string" ? data.title : slug,
        status: STATUSES.includes(data.status) ? data.status : error ? "error" : "draft",
        sources: Array.isArray(data.sources) ? data.sources.length : 0,
        updated: toDate(data.updated),
        error,
      });
    }
  }
  return entries;
}

/** Формирует Markdown реестра. */
export function buildRegistry(contentDir, { date = new Date().toISOString().slice(0, 10), titles = readSectionTitles() } = {}) {
  const entries = collectEntries(contentDir);
  const count = (list, st) => list.filter((e) => e.status === st).length;
  const sections = [...new Set(entries.map((e) => e.section))].sort((a, b) => {
    const order = [...titles.keys()];
    return (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999) || a.localeCompare(b);
  });
  const totalSources = entries.reduce((n, e) => n + e.sources, 0);
  const lines = [
    "# Реестр материалов энциклопедии",
    "",
    `Сгенерировано: ${date} командой \`npm run registry\`. Не редактируйте вручную.`,
    "",
    "Статусы: **проверено** (verified) — каждое утверждение со ссылкой на источник; " +
      "**частично** (partial) — есть места, отмеченные для проверки; **черновик** (draft).",
    "",
    "## Итого",
    "",
    "| Раздел | Статей | Проверено | Частично | Черновик | Источников |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const s of sections) {
    const list = entries.filter((e) => e.section === s);
    lines.push(
      `| ${esc(titles.get(s) ?? s)} | ${list.length} | ${count(list, "verified")} | ${count(list, "partial")} | ${count(list, "draft")} | ${list.reduce((n, e) => n + e.sources, 0)} |`,
    );
  }
  lines.push(
    `| **Всего** | **${entries.length}** | **${count(entries, "verified")}** | **${count(entries, "partial")}** | **${count(entries, "draft")}** | **${totalSources}** |`,
    "",
  );
  if (!entries.length) lines.push("_Материалов пока нет._", "");
  for (const s of sections) {
    const list = entries.filter((e) => e.section === s);
    lines.push(`## ${esc(titles.get(s) ?? s)} (\`${s}\`)`, "", "| Статья | Путь | Статус | Источников | Обновлено |", "| --- | --- | --- | ---: | --- |");
    for (const e of list) {
      const status = e.status === "error" ? `ошибка: ${esc(e.error)}` : STATUS_RU[e.status];
      lines.push(`| ${esc(e.title)} | \`${e.path}\` | ${status} | ${e.sources} | ${e.updated || "—"} |`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const contentDir = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(root, "content");
  const md = buildRegistry(contentDir);
  if (process.argv.includes("--stdout")) console.log(md);
  else {
    const out = path.join(root, "docs", "REGISTRY.md");
    fs.writeFileSync(out, md + "\n");
    const n = collectEntries(contentDir).length;
    console.log(`docs/REGISTRY.md обновлён: ${n} материалов.`);
  }
}
