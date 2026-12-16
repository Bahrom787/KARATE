"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// Небольшие внешние хранилища для клиентских настроек (тема, размер шрифта,
// избранное). useSyncExternalStore избавляет от setState в эффектах и
// корректно работает со статическим HTML (серверный снимок — значение по умолчанию).

export const THEME_KEY = "karate:theme";
export const SCALE_KEY = "karate:scale";
export const FONT_KEY = "karate:font";
export const FAVORITES_KEY = "karate:favorites";

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* приватный режим и т. п. */
  }
}

/** Атрибут или стиль <html>, за которым следим через MutationObserver. */
function subscribeHtml(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style", "data-reading", "data-reading-font"] });
  return () => mo.disconnect();
}

export function useHtmlAttribute(name: string): string | null {
  return useSyncExternalStore(
    subscribeHtml,
    () => document.documentElement.getAttribute(name),
    () => null,
  );
}

export type Theme = "light" | "dark";

export function useTheme(): [Theme | null, (t: Theme) => void] {
  const theme = useHtmlAttribute("data-theme") as Theme | null;
  const setTheme = useCallback((t: Theme) => {
    document.documentElement.setAttribute("data-theme", t);
    safeSet(THEME_KEY, t);
  }, []);
  return [theme, setTheme];
}

export const SCALE_MIN = 0.85;
export const SCALE_MAX = 1.35;
export const SCALE_STEP = 0.075;

function readScale(): number {
  const v = parseFloat(document.documentElement.style.getPropertyValue("--reading-scale"));
  return Number.isFinite(v) ? v : 1;
}

export function useReadingScale(): [number, (n: number) => void] {
  const scale = useSyncExternalStore(subscribeHtml, readScale, () => 1);
  const set = useCallback((n: number) => {
    const v = Math.min(SCALE_MAX, Math.max(SCALE_MIN, Math.round(n * 1000) / 1000));
    document.documentElement.style.setProperty("--reading-scale", String(v));
    safeSet(SCALE_KEY, v === 1 ? null : String(v));
  }, []);
  return [scale, set];
}

export function useReadingFont(): ["serif" | "sans", (f: "serif" | "sans") => void] {
  const attr = useHtmlAttribute("data-reading-font");
  const set = useCallback((f: "serif" | "sans") => {
    if (f === "sans") document.documentElement.setAttribute("data-reading-font", "sans");
    else document.documentElement.removeAttribute("data-reading-font");
    safeSet(FONT_KEY, f === "sans" ? "sans" : null);
  }, []);
  return [attr === "sans" ? "sans" : "serif", set];
}

export function useReadingMode(): [boolean, (on: boolean) => void] {
  const attr = useHtmlAttribute("data-reading");
  const set = useCallback((on: boolean) => {
    if (on) document.documentElement.setAttribute("data-reading", "on");
    else document.documentElement.removeAttribute("data-reading");
  }, []);
  return [attr === "on", set];
}

// ───────────── Избранное ─────────────

export interface Favorite {
  href: string;
  title: string;
  section?: string;
  sectionTitle?: string;
  summary?: string;
  addedAt: string;
}

const FAV_EVENT = "karate:favorites-change";

function subscribeFavorites(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === FAVORITES_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(FAV_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(FAV_EVENT, cb);
  };
}

function parseFavorites(raw: string | null): Favorite[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((f) => f && typeof f.href === "string" && typeof f.title === "string") : [];
  } catch {
    return [];
  }
}

/** Сохраняет страницу в кэш service worker, чтобы она открывалась без сети. */
export async function cacheForOffline(href: string) {
  try {
    if (!("caches" in window)) return;
    const cache = await caches.open("karate-pages-v1");
    await cache.add(new Request(href, { credentials: "same-origin" }));
  } catch {
    /* офлайн-кэш — необязательная функция */
  }
}

export function useFavorites() {
  const raw = useSyncExternalStore(subscribeFavorites, () => safeGet(FAVORITES_KEY), () => null);
  const list = useMemo(() => parseFavorites(raw), [raw]);
  const write = useCallback((next: Favorite[]) => {
    safeSet(FAVORITES_KEY, next.length ? JSON.stringify(next) : null);
    window.dispatchEvent(new Event(FAV_EVENT));
  }, []);
  const has = useCallback((href: string) => list.some((f) => f.href === href), [list]);
  const toggle = useCallback(
    (fav: Omit<Favorite, "addedAt">) => {
      const current = parseFavorites(safeGet(FAVORITES_KEY));
      if (current.some((f) => f.href === fav.href)) {
        write(current.filter((f) => f.href !== fav.href));
        return false;
      }
      write([{ ...fav, addedAt: new Date().toISOString() }, ...current]);
      void cacheForOffline(fav.href);
      return true;
    },
    [write],
  );
  const remove = useCallback(
    (href: string) => write(parseFavorites(safeGet(FAVORITES_KEY)).filter((f) => f.href !== href)),
    [write],
  );
  return { list, has, toggle, remove };
}
