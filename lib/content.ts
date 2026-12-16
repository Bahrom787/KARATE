import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Article, ArticleMeta, ArticleStatus, Frontmatter, SectionInfo, SectionIntro, Source } from "@/types/content";
import { CONTENT_SECTION_IDS, SECTIONS, getSectionInfo } from "./sections";

// Чтение статей из content/<раздел>/*.mdx при сборке (только на сервере).
// CONTENT_DIR позволяет указать другую папку (например, tests/fixtures/content).

export const CONTENT_DIR = process.env.CONTENT_DIR
  ? path.resolve(process.env.CONTENT_DIR)
  : path.join(process.cwd(), "content");

const STATUSES: ArticleStatus[] = ["verified", "partial", "draft"];
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const collator = new Intl.Collator("ru", { sensitivity: "base", numeric: true });

/** gray-matter превращает даты без кавычек в Date — приводим к YYYY-MM-DD. */
function normalizeDates<T>(value: T): T {
  if (value instanceof Date) {
    return (isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10)) as unknown as T;
  }
  if (Array.isArray(value)) return value.map(normalizeDates) as unknown as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = normalizeDates(v);
    return out as T;
  }
  return value;
}

function asStringArray(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined;
  return v.filter((x) => typeof x === "string" || typeof x === "number").map(String);
}

function sanitize(data: Record<string, unknown>): Frontmatter | null {
  const d = normalizeDates(data);
  if (typeof d.title !== "string" || !d.title.trim()) return null;
  const status = STATUSES.includes(d.status as ArticleStatus) ? (d.status as ArticleStatus) : "draft";
  const sources = Array.isArray(d.sources)
    ? (d.sources as Source[]).filter((s) => s && typeof s === "object" && typeof s.title === "string")
    : [];
  const infobox = Array.isArray(d.infobox)
    ? (d.infobox as { label: unknown; value: unknown }[])
        .filter((r) => r && r.label != null && r.value != null)
        .map((r) => ({ label: String(r.label), value: String(r.value) }))
    : undefined;
  return {
    ...(d as unknown as Frontmatter),
    title: d.title.trim(),
    summary: typeof d.summary === "string" ? d.summary : "",
    updated: typeof d.updated === "string" ? d.updated : String(d.updated ?? ""),
    status,
    sources,
    infobox,
    aliases: asStringArray(d.aliases),
    related: asStringArray(d.related),
    style: asStringArray(d.style) as Frontmatter["style"],
    order: typeof d.order === "number" ? d.order : undefined,
  };
}

interface Parsed {
  fm: Frontmatter;
  body: string;
}

const cache = new Map<string, { mtime: number; parsed: Parsed | null }>();

function readFile(file: string): Parsed | null {
  let stat: fs.Stats;
  try {
    stat = fs.statSync(file);
  } catch {
    return null;
  }
  const hit = cache.get(file);
  if (hit && hit.mtime === stat.mtimeMs) return hit.parsed;
  let parsed: Parsed | null = null;
  try {
    const raw = fs.readFileSync(file, "utf8");
    const g = matter(raw);
    const fm = sanitize(g.data as Record<string, unknown>);
    if (fm) parsed = { fm, body: g.content };
    else console.warn(`[content] пропущен ${path.relative(process.cwd(), file)}: нет title`);
  } catch (e) {
    console.warn(`[content] пропущен ${path.relative(process.cwd(), file)}: ${(e as Error).message.split("\n")[0]}`);
  }
  cache.set(file, { mtime: stat.mtimeMs, parsed });
  return parsed;
}

function listSlugs(section: string): string[] {
  const dir = path.join(CONTENT_DIR, section);
  let entries: string[];
  try {
    entries = fs.readdirSync(dir);
  } catch {
    return [];
  }
  return entries
    .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
    .map((f) => f.slice(0, -4))
    .filter((s) => SLUG_RE.test(s));
}

function toMeta(section: string, slug: string, fm: Frontmatter): ArticleMeta {
  return { ...fm, section, slug, href: `/${section}/${slug}` };
}

export function compareArticles(a: ArticleMeta, b: ArticleMeta): number {
  const oa = a.order ?? Number.POSITIVE_INFINITY;
  const ob = b.order ?? Number.POSITIVE_INFINITY;
  if (oa !== ob) return oa - ob;
  return collator.compare(a.title, b.title);
}

export function getSections(): SectionInfo[] {
  return SECTIONS;
}

export function getSectionArticles(section: string): ArticleMeta[] {
  return listSlugs(section)
    .map((slug) => {
      const p = readFile(path.join(CONTENT_DIR, section, `${slug}.mdx`));
      return p ? toMeta(section, slug, p.fm) : null;
    })
    .filter((x): x is ArticleMeta => x !== null)
    .sort(compareArticles);
}

export function getSectionIntro(section: string): SectionIntro | null {
  const p = readFile(path.join(CONTENT_DIR, section, "_index.mdx"));
  if (!p) {
    // _index без title тоже допустим — читаем только тело.
    try {
      const raw = fs.readFileSync(path.join(CONTENT_DIR, section, "_index.mdx"), "utf8");
      const g = matter(raw);
      return { body: g.content, summary: typeof g.data.summary === "string" ? g.data.summary : undefined };
    } catch {
      return null;
    }
  }
  return { title: p.fm.title, summary: p.fm.summary, body: p.body, meta: p.fm };
}

export function getSection(section: string) {
  const info = getSectionInfo(section);
  if (!info) return null;
  return { info, intro: getSectionIntro(section), articles: getSectionArticles(section) };
}

export function getArticle(section: string, slug: string): Article | null {
  if (!SLUG_RE.test(slug) || !getSectionInfo(section)) return null;
  const p = readFile(path.join(CONTENT_DIR, section, `${slug}.mdx`));
  if (!p) return null;
  return { ...toMeta(section, slug, p.fm), body: p.body };
}

export function getAllArticles(): ArticleMeta[] {
  return CONTENT_SECTION_IDS.flatMap((s) => getSectionArticles(s));
}

/** Поиск статьи по ссылке вида "section/slug" (как в related и links). */
export function resolveRef(ref: string): ArticleMeta | null {
  const clean = ref.replace(/^\/+|\/+$/g, "").split("#")[0];
  const [section, slug] = clean.split("/");
  if (!section || !slug) return null;
  const a = getArticle(section, slug);
  if (!a) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { body, ...meta } = a;
  return meta;
}

export function articleExists(section: string, slug: string): boolean {
  return fs.existsSync(path.join(CONTENT_DIR, section, `${slug}.mdx`));
}

/** Статические параметры для app/[section]/[slug]. */
export function getArticleParams(sections: string[]): { section: string; slug: string }[] {
  return sections.flatMap((section) => getSectionArticles(section).map((a) => ({ section, slug: a.slug })));
}
