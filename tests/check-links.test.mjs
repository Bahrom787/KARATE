// scripts/check-links.mjs на маленьком искусственном сайте.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkLinks } from "../scripts/check-links.mjs";

function site(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "karate-links-"));
  for (const [p, html] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
    fs.writeFileSync(path.join(dir, p), html);
  }
  return dir;
}

test("находит битые страницы и якоря, пропускает внешние", () => {
  const dir = site({
    "index.html": `<html><body><a href="/kata/a">ok</a><a href="/kata/missing">bad</a><a href="https://example.org">ext</a><a href="/pagefind/x.js">pf</a></body></html>`,
    "kata/a.html": `<html><body><h2 id="история">x</h2><sup id="ref-1"><a href="#source-1">[1]</a></sup><a href="#source-2">[2]</a><li id="source-1"></li><a href="/kata/a#%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%8F">toc</a><a href="/og.png">img</a></body></html>`,
    "og.png": "x",
  });
  const { problems } = checkLinks(dir);
  const hrefs = problems.map((p) => p.href).sort();
  assert.deepEqual(hrefs, ["#source-2", "/kata/missing"]);
});

test("чистый сайт — без ошибок", () => {
  const dir = site({ "index.html": `<body><a href="/about">a</a></body>`, "about.html": `<body><a href="/">home</a></body>` });
  assert.equal(checkLinks(dir).problems.length, 0);
});
