"use client";

import { expandQuery } from "./search-synonyms";

// Обёртка над JS API Pagefind. Индекс (/pagefind/pagefind.js) появляется только
// после `npm run build`, поэтому в режиме разработки поиск сообщает об этом.

interface PagefindSubResult {
  title: string;
  url: string;
  excerpt: string;
}
interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: Record<string, string>;
  filters?: Record<string, string[]>;
  sub_results?: PagefindSubResult[];
}
interface PagefindRawResult {
  id: string;
  score: number;
  data: () => Promise<PagefindResultData>;
}
interface PagefindSearch {
  results: PagefindRawResult[];
}
interface PagefindApi {
  init?: () => Promise<void>;
  options?: (o: Record<string, unknown>) => Promise<void>;
  search: (q: string, opts?: { filters?: Record<string, string | string[]> }) => Promise<PagefindSearch | null>;
  filters?: () => Promise<Record<string, Record<string, number>>>;
}

export interface SearchHit {
  id: string;
  url: string;
  title: string;
  section: string;
  excerpt: string;
  score: number;
}

let loading: Promise<PagefindApi | null> | null = null;

export function loadPagefind(): Promise<PagefindApi | null> {
  if (!loading) {
    loading = (async () => {
      try {
        // Импорт по URL в обход сборщика: файл создаётся Pagefind после next build.
        const importer = new Function("u", "return import(u)") as (u: string) => Promise<PagefindApi>;
        const pf = await importer("/pagefind/pagefind.js");
        await pf.options?.({ excerptLength: 26 });
        await pf.init?.();
        return pf;
      } catch {
        loading = null;
        return null;
      }
    })();
  }
  return loading;
}

/** URL из индекса Pagefind → путь сайта (без .html, как во внутренних ссылках). */
export function cleanUrl(url: string): string {
  const u = url.replace(/(\/index)?\.html(?=$|[?#])/, "");
  return u === "" ? "/" : u;
}

/**
 * Поиск с расширением запроса вариантами написания: для каждого варианта
 * выполняется отдельный поиск, результаты объединяются по странице (лучший балл).
 */
export async function searchAll(query: string, opts: { section?: string; limit?: number } = {}): Promise<{ hits: SearchHit[]; variants: string[] } | null> {
  const pf = await loadPagefind();
  if (!pf) return null;
  const { queries } = expandQuery(query);
  if (!queries.length) return { hits: [], variants: [] };
  const filters = opts.section ? { section: opts.section } : undefined;
  const searches = await Promise.all(queries.map((q) => pf.search(q, filters ? { filters } : undefined).catch(() => null)));
  const best = new Map<string, { r: PagefindRawResult; score: number }>();
  searches.forEach((s, i) => {
    // Исходный запрос чуть важнее вариантов.
    const weight = i === 0 ? 1 : 0.9;
    for (const r of s?.results ?? []) {
      const score = (r.score ?? 0) * weight;
      const prev = best.get(r.id);
      if (!prev || score > prev.score) best.set(r.id, { r, score });
    }
  });
  const top = [...best.values()].sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 20);
  const hits = await Promise.all(
    top.map(async ({ r, score }) => {
      const d = await r.data();
      return {
        id: r.id,
        url: cleanUrl(d.url),
        title: d.meta?.title ?? d.url,
        section: d.meta?.section ?? d.filters?.section?.[0] ?? "",
        excerpt: d.excerpt,
        score,
      } satisfies SearchHit;
    }),
  );
  return { hits, variants: queries.slice(1) };
}

export async function getSectionFilters(): Promise<string[]> {
  const pf = await loadPagefind();
  if (!pf?.filters) return [];
  const f = await pf.filters();
  return Object.keys(f.section ?? {}).sort((a, b) => a.localeCompare(b, "ru"));
}
