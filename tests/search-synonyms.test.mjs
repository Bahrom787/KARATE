// Тесты расширения поискового запроса (lib/search-synonyms.ts импортируется
// напрямую: Node 22 умеет удалять аннотации типов из .ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { expandQuery, normalizeForMatch, SYNONYM_GROUPS } from "../lib/search-synonyms.ts";

const variantsOf = (q) => expandQuery(q, 50).queries.map((s) => s.toLowerCase());

test("пустой запрос", () => {
  assert.deepEqual(expandQuery("   "), { queries: [], groups: [] });
});

test("исходный запрос всегда первый", () => {
  assert.equal(expandQuery("Шотокан").queries[0], "Шотокан");
});

test("все написания Shotokan находят одну группу", () => {
  for (const q of ["Shotokan", "Шотокан", "Сётокан", "Шётокан", "松濤館", "shoto-kan", "Сетокан"]) {
    const { groups, queries } = expandQuery(q, 50);
    assert.deepEqual(groups, ["shotokan"], q);
    for (const must of ["сётокан", "shotokan", "松濤館"]) assert.ok(queries.map((x) => x.toLowerCase()).includes(must), `${q} → ${must}`);
  }
});

test("все написания Kyokushin находят одну группу", () => {
  for (const q of ["Kyokushin", "Kyokushinkai", "Кёкусин", "Киокушин", "Кекусинкай", "Киокусинкай", "極真", "極真会"]) {
    assert.deepEqual(expandQuery(q).groups, ["kyokushin"], q);
    assert.ok(variantsOf(q).includes("kyokushinkai"), q);
  }
});

test("имена и ката: Фунакоси, Ояма, Хэйан/Пинан, каратэ", () => {
  assert.ok(variantsOf("Funakoshi").includes("фунакоси"));
  assert.ok(variantsOf("船越").includes("funakoshi"));
  assert.ok(variantsOf("Oyama").includes("大山"));
  assert.ok(variantsOf("Пинан").includes("хэйан"));
  assert.ok(variantsOf("平安").includes("heian"));
  assert.ok(variantsOf("Хейан").includes("pinan"));
  assert.ok(variantsOf("карате").includes("каратэ"));
  assert.ok(variantsOf("空手").includes("karate"));
});

test("падежные окончания: «Сётокана», «Оямы»", () => {
  assert.deepEqual(expandQuery("история Сётокана").groups, ["shotokan"]);
  assert.deepEqual(expandQuery("школа Оямы").groups, ["oyama"]);
});

test("многословный запрос: заменяется только совпавшее слово", () => {
  const { queries } = expandQuery("Пинан сёдан", 50);
  assert.ok(queries.includes("Хэйан сёдан"));
  assert.ok(queries.includes("平安 сёдан"));
  assert.ok(queries.every((q) => q.endsWith("сёдан")));
});

test("биграмма «dojo kun» распознаётся целиком", () => {
  assert.deepEqual(expandQuery("dojo kun").groups, ["dojokun"]);
});

test("незнакомые слова не расширяются", () => {
  assert.deepEqual(expandQuery("энциклопедия").queries, ["энциклопедия"]);
});

test("ограничение количества запросов", () => {
  assert.ok(expandQuery("Киокушинкай Ояма", 5).queries.length <= 5);
});

test("нормализация: ё/э, макроны, дефисы", () => {
  assert.equal(normalizeForMatch("Сётокан"), normalizeForMatch("Сетокан"));
  assert.equal(normalizeForMatch("Shōtōkan"), "shotokan");
  assert.equal(normalizeForMatch("shoto-kan"), "shotokan");
});

test("в таблице нет смешения кириллицы и латиницы внутри слова", () => {
  for (const g of SYNONYM_GROUPS) for (const v of g.variants) assert.ok(!/[а-яё][a-z]|[a-z][а-яё]/i.test(v), `${g.id}: ${v}`);
});
