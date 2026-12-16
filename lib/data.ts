import fs from "node:fs";
import path from "node:path";
import type { Certainty, Term, TimelineEvent } from "@/types/content";

// Справочные данные из data/: терминология и хронология. Отсутствие файлов — не ошибка.
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");

const collator = new Intl.Collator("ru", { sensitivity: "base", numeric: true });

function readJson(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") {
      console.warn(`[data] не удалось прочитать ${path.relative(process.cwd(), file)}: ${(e as Error).message}`);
    }
    return null;
  }
}

/** Русские названия категорий словаря (в JSON категории могут быть латинскими ключами). */
export const TERM_CATEGORY_LABELS: Record<string, string> = {
  body: "Части тела",
  commands: "Команды",
  dojo: "Додзё",
  elements: "Элементы техники",
  etiquette: "Этикет",
  kata: "Ката",
  kihon: "Кихон",
  kumite: "Кумитэ",
  numbers: "Счёт",
  philosophy: "Философия",
  referee: "Судейство",
  sport: "Спорт",
  stances: "Стойки",
  general: "Общие",
};

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

export function getTerms(): Term[] {
  const dir = path.join(DATA_DIR, "terminology");
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return [];
  }
  const byId = new Map<string, Term>();
  for (const f of files) {
    const data = readJson(path.join(dir, f));
    if (!Array.isArray(data)) continue;
    for (const raw of data as Record<string, unknown>[]) {
      if (!raw || typeof raw !== "object" || !raw.id || !raw.romaji) continue;
      const id = str(raw.id).trim();
      if (byId.has(id)) continue;
      byId.set(id, {
        id,
        kanji: str(raw.kanji),
        kana: raw.kana ? str(raw.kana) : undefined,
        romaji: str(raw.romaji),
        ru: str(raw.ru),
        literal: str(raw.literal),
        meaning: str(raw.meaning),
        category: TERM_CATEGORY_LABELS[str(raw.category)] ?? (str(raw.category) || "Прочее"),
        categoryKey: (str(raw.category) || path.basename(f, ".json")).toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        context: raw.context ? str(raw.context) : undefined,
        related: Array.isArray(raw.related) ? raw.related.map(str) : undefined,
        links: Array.isArray(raw.links) ? raw.links.map(str) : undefined,
        sources: Array.isArray(raw.sources) ? (raw.sources as Term["sources"]) : undefined,
      });
    }
  }
  return [...byId.values()].sort((a, b) => collator.compare(a.ru || a.romaji, b.ru || b.romaji));
}

/** Адрес термина: страница его категории с якорем. */
export function termHref(t: Pick<Term, "id" | "categoryKey">): string {
  return `/terminology/category/${t.categoryKey}#${t.id}`;
}

/** Категории словаря в порядке русских названий, с количеством терминов. */
export function getTermCategories(terms: Term[] = getTerms()) {
  const map = new Map<string, { key: string; label: string; count: number }>();
  for (const t of terms) {
    const c = map.get(t.categoryKey) ?? { key: t.categoryKey, label: t.category, count: 0 };
    c.count++;
    map.set(t.categoryKey, c);
  }
  return [...map.values()].sort((a, b) => collator.compare(a.label, b.label));
}

const CERTAINTIES: Certainty[] = ["fact", "legend", "disputed"];

export function getTimeline(): TimelineEvent[] {
  const data = readJson(path.join(DATA_DIR, "timeline.json"));
  if (!Array.isArray(data)) return [];
  return (data as Record<string, unknown>[])
    .filter((e) => e && typeof e.year === "number" && e.title)
    .map((e) => ({
      year: e.year as number,
      date: e.date ? str(e.date) : undefined,
      title: str(e.title),
      text: str(e.text),
      certainty: CERTAINTIES.includes(e.certainty as Certainty) ? (e.certainty as Certainty) : "disputed",
      link: e.link ? str(e.link) : undefined,
      sources: Array.isArray(e.sources) ? (e.sources as TimelineEvent["sources"]) : [],
    }))
    .sort((a, b) => a.year - b.year || (a.date ?? "").localeCompare(b.date ?? ""));
}
