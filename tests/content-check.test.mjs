// Проверка scripts/check-content.mjs на фикстурах.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const run = (dir) =>
  spawnSync(process.execPath, [path.join(root, "scripts", "check-content.mjs")], {
    env: { ...process.env, CONTENT_DIR: path.join(root, "tests", "fixtures", dir) },
    encoding: "utf8",
  });

test("корректные фикстуры проходят проверку", () => {
  const r = run("content");
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /Ошибок: 0/);
});

test("ошибки в фикстуре находятся", () => {
  const r = run("invalid-content");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /updated должен быть YYYY-MM-DD/);
  assert.match(r.stderr, /status должен быть/);
  assert.match(r.stderr, /<Ref n=\{3\} \/> вне диапазона/);
  assert.match(r.stderr, /Callout type="unknown"/);
});
