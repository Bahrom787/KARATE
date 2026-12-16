import Link from "next/link";
import type { ArticleMeta } from "@/types/content";
import { STATUS_LABEL } from "@/lib/format";

const STYLE_GROUP: Record<string, string> = {
  shotokan: "Shotokan",
  kyokushin: "Kyokushin",
  both: "обоих стилей",
  general: "Общие",
};

export interface Group {
  title: string;
  items: ArticleMeta[];
}

/** Группировка списка статей раздела (ката — по стилю и серии, мастера — по стилю). */
export function groupArticles(section: string, articles: ArticleMeta[]): Group[] {
  const by = (key: (a: ArticleMeta) => string, order?: string[]) => {
    const map = new Map<string, ArticleMeta[]>();
    for (const a of articles) {
      const k = key(a);
      map.set(k, [...(map.get(k) ?? []), a]);
    }
    const keys = [...map.keys()];
    if (order) keys.sort((x, y) => (order.indexOf(x) + 1 || 99) - (order.indexOf(y) + 1 || 99));
    return keys.map((k) => ({ title: k, items: map.get(k)! }));
  };
  if (section === "kata") {
    // Группы по стилю; серия (family) показывается в строке статьи.
    const styleOf = (a: ArticleMeta) => {
      const st =
        a.kataStyle ??
        (a.style?.includes("shotokan") && a.style?.includes("kyokushin")
          ? "both"
          : a.style?.includes("kyokushin")
            ? "kyokushin"
            : a.style?.includes("shotokan")
              ? "shotokan"
              : "general");
      return st === "general" ? "Общие статьи о ката" : `Ката ${STYLE_GROUP[st] ?? st}`;
    };
    return by(styleOf, ["Общие статьи о ката", "Ката Shotokan", "Ката Kyokushin", "Ката обоих стилей"]);
  }
  if (section === "masters") {
    return by(
      (a) =>
        a.style?.includes("shotokan") ? "Shotokan" : a.style?.includes("kyokushin") ? "Kyokushin" : "Окинава и другие школы",
      ["Shotokan", "Kyokushin", "Окинава и другие школы"],
    );
  }
  if (articles.some((a) => a.family)) return by((a) => a.family ?? "Другое");
  return [{ title: "", items: articles }];
}

function Row({ a }: { a: ArticleMeta }) {
  const meta = [a.romaji && a.romaji !== a.title ? a.romaji : null, a.family ? `серия ${a.family}` : null, a.movements ? `${a.movements}` : null, a.born ? `${String(a.born).slice(0, 4)}${a.died ? `–${String(a.died).slice(0, 4)}` : ""}` : null]
    .filter(Boolean)
    .join(" · ");
  return (
    <li>
      <Link href={a.href} className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-line py-4 transition-colors hover:border-line-strong">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <span className="serif text-[1.12rem] font-semibold text-ink group-hover:text-accent-ink">{a.title}</span>
          {a.titleJa ? <span lang="ja" className="jp text-[0.95rem] text-muted">{a.titleJa}</span> : null}
        </span>
        <span
          className={`mt-1 h-2 w-2 self-start rounded-full ${a.status === "verified" ? "bg-[var(--ink-soft)]" : a.status === "partial" ? "bg-gold" : "border border-line-strong"}`}
          title={STATUS_LABEL[a.status]}
          aria-label={STATUS_LABEL[a.status]}
          role="img"
        />
        {meta ? <span className="col-span-2 text-xs italic text-muted">{meta}</span> : null}
        {a.summary ? <span className="col-span-2 line-clamp-2 max-w-[70ch] text-[0.92rem] leading-relaxed text-ink-soft">{a.summary}</span> : null}
      </Link>
    </li>
  );
}

export function ArticleList({ section, articles }: { section: string; articles: ArticleMeta[] }) {
  const groups = groupArticles(section, articles);
  return (
    <div className="space-y-12">
      {groups.map((g) => (
        <section key={g.title || "all"} aria-label={g.title || "Статьи раздела"}>
          {g.title ? (
            <h2 className="eyebrow mb-1 flex items-center gap-3">
              <span>{g.title}</span>
              <span className="text-line-strong">{g.items.length}</span>
            </h2>
          ) : null}
          <ul>
            {g.items.map((a) => (
              <Row key={a.href} a={a} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
