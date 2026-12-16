// Генерация реестра docs/REGISTRY.md на фикстурах.
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { buildRegistry, collectEntries, readSectionTitles } from "../scripts/build-registry.mjs";

const fixtures = path.resolve(import.meta.dirname, "fixtures", "content");

test("собирает все статьи, кроме _index", () => {
  const entries = collectEntries(fixtures);
  assert.equal(entries.length, 7);
  assert.ok(!entries.some((e) => e.slug.startsWith("_")));
  const heian = entries.find((e) => e.path === "/kata/heian-shodan");
  assert.equal(heian.status, "verified");
  assert.equal(heian.sources, 2);
  assert.equal(heian.updated, "2026-12-16"); // дата без кавычек (Date в gray-matter)
});

test("Markdown содержит итоги по статусам и таблицы разделов", () => {
  const md = buildRegistry(fixtures, { date: "2026-12-16" });
  assert.match(md, /\| \*\*Всего\*\* \| \*\*7\*\* \| \*\*4\*\* \| \*\*2\*\* \| \*\*1\*\* \| \*\*8\*\* \|/);
  assert.match(md, /## Энциклопедия ката \(`kata`\)/);
  assert.match(md, /\| Хэйан Сёдан \(тест\) \| `\/kata\/heian-shodan` \| проверено \| 2 \| 2026-12-16 \|/);
  // Порядок разделов — как в lib/sections.ts: история раньше ката.
  assert.ok(md.indexOf("(`history`)") < md.indexOf("(`kata`)"));
});

test("пустая папка — корректный реестр", () => {
  const md = buildRegistry(path.join(fixtures, "нет-такой-папки"), { date: "2026-01-01" });
  assert.match(md, /Материалов пока нет/);
});

test("названия разделов читаются из lib/sections.ts", () => {
  const t = readSectionTitles();
  assert.equal(t.get("kata"), "Энциклопедия ката");
  assert.equal(t.size, 21);
});
