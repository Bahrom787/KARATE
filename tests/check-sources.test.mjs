// Проверка структуры источников (scripts/check-sources.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkAllSources, checkSource } from "../scripts/check-sources.mjs";

const today = "2026-12-29";
const check = (source, needAccessed = true) => checkSource(source, { needAccessed, today });

test("книга и страница по схеме проходят", () => {
  assert.deepEqual(check({ title: "Best Karate, Vol. 5", author: "Masatoshi Nakayama", year: 1979, publisher: "Kodansha" }), []);
  assert.deepEqual(check({ title: "Karate-dō Kyōhan", author: "Gichin Funakoshi", year: "1935/1973" }), []);
  assert.deepEqual(check({ title: "Kata list", url: "https://www.jka.or.jp/", accessed: "2026-12-16" }), []);
  assert.deepEqual(check({ title: "Kata list", url: "https://www.jka.or.jp/", accessed: new Date("2026-12-16") }), []);
});

test("ошибки в записи находятся", () => {
  const cases = [
    ["просто строка", /объектом/],
    [{ author: "Автор" }, /нет title/],
    [{ title: "Книга", autor: "Автор", publisher: "Издательство" }, /неизвестное поле «autor»/],
    [{ title: "Книга" }, /нужен author или publisher/],
    [{ title: "Книга", author: "Автор", year: "давно" }, /year без года/],
    [{ title: "Книга", author: "Автор", year: 2090 }, /year в будущем/],
    [{ title: "Сайт", url: "www.jka.or.jp", accessed: "2026-12-16" }, /url не разбирается/],
    [{ title: "Сайт", url: "ftp://jka.or.jp/", accessed: "2026-12-16" }, /начинаться с http/],
    [{ title: "Сайт", url: "https://example.org/article/.md", accessed: "2026-12-16" }, /\.md-версию/],
    [{ title: "Сайт", url: "https://example.org/" }, /дата обращения/],
    [{ title: "Сайт", url: "https://example.org/", accessed: "2026-02-30" }, /YYYY-MM-DD/],
    [{ title: "Сайт", url: "https://example.org/", accessed: "2027-01-01" }, /accessed в будущем/],
  ];
  for (const [source, expected] of cases) assert.match(check(source).join("; "), expected, JSON.stringify(source));
});

test("в хронологии и словаре дата обращения не обязательна", () => {
  assert.deepEqual(check({ title: "Сайт", url: "https://example.org/" }, false), []);
});

test("проверяются статьи, хронология и словарь", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sources-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const contentDir = path.join(dir, "content");
  const dataDir = path.join(dir, "data");
  fs.mkdirSync(path.join(contentDir, "kata"), { recursive: true });
  fs.mkdirSync(path.join(dataDir, "terminology"), { recursive: true });
  const url = "https://example.org/a";
  fs.writeFileSync(
    path.join(contentDir, "kata", "test.mdx"),
    `---\ntitle: "Тест"\nstatus: "verified"\nsources:\n  - title: "А"\n    url: "${url}"\n    accessed: "2026-12-16"\n  - title: "Б"\n    url: "${url}"\n    accessed: "2026-12-16"\n---\nТекст<Ref n={1} /><Ref n={5} /><Ref />\n`,
  );
  fs.writeFileSync(path.join(contentDir, "kata", "_index.mdx"), '---\ntitle: "Ката"\n---\nВступление\n');
  fs.writeFileSync(path.join(contentDir, "kata", "empty.mdx"), '---\ntitle: "Без источников"\n---\nТекст\n');
  fs.writeFileSync(path.join(dataDir, "timeline.json"), JSON.stringify([{ year: 1900, title: "Событие", sources: [] }]));
  fs.writeFileSync(path.join(dataDir, "terminology", "a.json"), JSON.stringify([{ id: "rei", sources: [{ title: "А", url }] }]));
  fs.writeFileSync(path.join(dataDir, "terminology", "b.json"), "[{");

  const { errors, warnings, counts } = checkAllSources({ contentDir, dataDir, today });
  const text = errors.map((e) => `${e.where}: ${e.message}`).join("\n");
  assert.deepEqual(counts, { articles: 3, events: 1, terms: 1, sources: 3 });
  assert.match(text, /content\/kata\/test\.mdx: источник №2 повторяет адрес источника №1/);
  assert.match(text, /<Ref n=\{5\} \/>: такого источника нет, всего 2/);
  assert.match(text, /ссылка без номера источника: <Ref \/>/);
  assert.match(text, /content\/kata\/empty\.mdx: нет источников/);
  assert.match(text, /data\/timeline\.json: Событие: нет источников/);
  assert.match(text, /data\/terminology\/b\.json: JSON не читается/);
  assert.equal(errors.length, 6, text);
  assert.deepEqual(warnings.map((w) => w.message), ["на источники 2 нет ссылок в тексте"]);
});
