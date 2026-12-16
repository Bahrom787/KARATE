/* Service worker энциклопедии: офлайн-чтение посещённых и избранных статей.
 * - Оболочка (главная, избранное, манифест, иконки) кэшируется при установке.
 * - Страницы (HTML и RSC-данные .txt): сначала сеть, при отсутствии сети — кэш.
 * - Статические ресурсы (/_next/static, шрифты, /pagefind, изображения):
 *   stale-while-revalidate — мгновенно из кэша, обновление в фоне.
 * Имя кэша страниц совпадает с lib/client-store.ts (кнопка «В избранное»). */
const VERSION = "v1";
const SHELL = `karate-shell-${VERSION}`;
const PAGES = `karate-pages-${VERSION}`;
const ASSETS = `karate-assets-${VERSION}`;
const SHELL_URLS = ["/", "/favorites", "/manifest.webmanifest", "/favicon.svg", "/icons/icon-192.png"];
const NETWORK_TIMEOUT = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => c.addAll(SHELL_URLS))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("karate-") && !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/pagefind/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/images/") ||
    /\.(?:woff2?|png|jpe?g|webp|avif|svg|ico|css|js)$/.test(url.pathname)
  );
}

function pageKey(url) {
  // Ключ без query-параметров (?_rsc=… и т. п.), но RSC-запросы отделяем от HTML.
  const u = new URL(url.pathname, url.origin);
  return u.href;
}

async function networkFirst(request, cacheName, key) {
  const cache = await caches.open(cacheName);
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), NETWORK_TIMEOUT)),
    ]);
    if (response && response.ok) cache.put(key, response.clone());
    return response;
  } catch (e) {
    const cached = (await cache.match(key)) || (await caches.match(key, { ignoreSearch: true }));
    if (cached) return cached;
    throw e;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => cached);
  return cached || network;
}

function offlinePage() {
  const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Нет соединения</title><body style="font-family:system-ui,sans-serif;background:#EDE6D6;color:#1b1814;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:2rem"><div><p style="font-size:4rem;margin:0;color:#c8102e">空</p><h1 style="font-weight:600">Нет соединения</h1><p>Эта страница не сохранена для чтения офлайн.<br>Сохранённые статьи — в разделе <a href="/favorites" style="color:#a30d25">«Избранное»</a>.</p></div></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      networkFirst(request, PAGES, pageKey(url)).catch(async () => (url.pathname === "/" && (await caches.match("/"))) || offlinePage()),
    );
    return;
  }
  // RSC-данные для клиентских переходов (статический экспорт: *.txt или ?_rsc=).
  if (url.pathname.endsWith(".txt") || url.searchParams.has("_rsc") || request.headers.get("RSC") === "1") {
    event.respondWith(networkFirst(request, PAGES, `${pageKey(url)}#rsc`));
    return;
  }
  if (isAsset(url)) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
