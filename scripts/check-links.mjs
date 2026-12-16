#!/usr/bin/env node
// Проверка внутренних ссылок в собранном сайте (out/). Запускать после `next build`.
// Ищет ссылки <a href="/..."> на несуществующие страницы и якоря (#source-n, #ref-n,
// заголовки оглавления), которых нет на целевой странице. Код выхода 1 — есть ошибки.
// Использование: node scripts/check-links.mjs [папка-сайта]
import fs from "node:fs";
import path from "node:path";

const IGNORE_PREFIXES = ["/pagefind/", "/_next/"];
const SKIP_PAGES = new Set(["/404", "/_not-found"]);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "_next" || e.name === "pagefind") continue;
      walk(p, out);
    } else out.push(p);
  }
  return out;
}

const decodeEntities = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Путь страницы по файлу: out/kata/x.html → /kata/x, out/index.html → /. */
function routeOf(root, file) {
  let r = "/" + path.relative(root, file).split(path.sep).join("/");
  r = r.replace(/\.html$/, "").replace(/\/index$/, "");
  return r === "" ? "/" : r;
}

/** Проверяет ссылки в папке собранного сайта. Возвращает список проблем. */
export function checkLinks(root) {
  const files = walk(root);
  const pages = new Map(); // route → Set(id)
  const assets = new Set();
  const html = [];
  for (const f of files) {
    const rel = "/" + path.relative(root, f).split(path.sep).join("/");
    assets.add(rel);
    if (f.endsWith(".html")) {
      const src = fs.readFileSync(f, "utf8");
      const ids = new Set([...src.matchAll(/\sid="([^"]+)"/g)].map((m) => safeDecode(decodeEntities(m[1]))));
      const route = routeOf(root, f);
      pages.set(route, ids);
      html.push({ route, src });
    }
  }
  const problems = [];
  let checked = 0;
  for (const { route, src } of html) {
    if (SKIP_PAGES.has(route) || route.endsWith("/_none")) continue;
    // Только содержимое <body>: в <head> нет пользовательских ссылок.
    const body = src.slice(src.indexOf("<body"));
    for (const m of body.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      const href = decodeEntities(m[1]);
      if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue; // внешние, mailto:, tel:
      if (IGNORE_PREFIXES.some((p) => href.startsWith(p))) continue;
      checked++;
      const [pathPart, hash = ""] = href.split("#");
      const cleanPath = safeDecode(pathPart.split("?")[0]);
      let targetRoute = route;
      if (cleanPath) {
        const resolved = cleanPath.startsWith("/") ? cleanPath : path.posix.join(path.posix.dirname(route), cleanPath);
        targetRoute = resolved.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
        if (!pages.has(targetRoute)) {
          if (!assets.has(resolved)) problems.push({ page: route, href, reason: "страница не найдена" });
          continue;
        }
      }
      if (hash) {
        const id = safeDecode(hash);
        if (!pages.get(targetRoute)?.has(id)) problems.push({ page: route, href, reason: `нет якоря #${id}` });
      }
    }
  }
  return { problems, pages: pages.size, checked };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(new URL(import.meta.url).pathname), "..", "out"));
  if (!fs.existsSync(root)) {
    console.error(`Папка ${root} не найдена. Сначала выполните сборку: npm run build`);
    process.exit(1);
  }
  const { problems, pages, checked } = checkLinks(root);
  const byPage = new Map();
  for (const p of problems) byPage.set(p.page, [...(byPage.get(p.page) ?? []), p]);
  for (const [page, list] of byPage) {
    console.error(`✗ ${page}`);
    for (const p of list) console.error(`    ${p.href} — ${p.reason}`);
  }
  console.log(`\nСтраниц: ${pages}. Проверено ссылок: ${checked}. Битых: ${problems.length}.`);
  process.exit(problems.length ? 1 : 0);
}
