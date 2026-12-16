/* eslint-disable @next/next/no-img-element */
import type { ArticleMeta } from "@/types/content";
import { formatDateRu, sourceHost } from "@/lib/format";

const STYLE_LABEL: Record<string, string> = {
  shotokan: "Shotokan",
  kyokushin: "Kyokushin",
  general: "Общее",
  both: "Shotokan и Kyokushin",
};

function derivedRows(a: ArticleMeta): { label: string; value: React.ReactNode; key: string }[] {
  const rows: { label: string; value: React.ReactNode; key: string }[] = [];
  const add = (key: string, label: string, value: unknown) => {
    if (value === undefined || value === null || value === "") return;
    rows.push({ key, label, value: value as React.ReactNode });
  };
  if (a.nameJa) add("nameJa", "Имя по-японски", <span className="jp">{a.nameJa}</span>);
  if (a.kataStyle) add("kataStyle", "Стиль", STYLE_LABEL[a.kataStyle] ?? a.kataStyle);
  add("family", "Серия", a.family);
  add("movements", "Количество движений", a.movements);
  add("level", "Уровень", a.level);
  add("rank", "Аттестация", a.rank);
  add("born", "Родился", a.born ? formatDateRu(a.born) : undefined);
  add("birthplace", "Место рождения", a.birthplace);
  add("died", "Умер", a.died ? formatDateRu(a.died) : undefined);
  add("founded", "Основана", a.founded);
  add("founder", "Основатель", a.founder);
  if (a.section === "library") {
    add("author", "Автор", a.author);
    add("year", "Год издания", a.year);
    add("language", "Язык", a.language);
  }
  if (a.website)
    add(
      "website",
      "Официальный сайт",
      <a className="link break-all" href={a.website} target="_blank" rel="noopener noreferrer">
        {sourceHost(a.website)}
      </a>,
    );
  return rows;
}

export function Infobox({ article }: { article: ArticleMeta }) {
  const custom = (article.infobox ?? []).map((r, i) => ({ key: `c${i}`, label: r.label, value: r.value as React.ReactNode }));
  const seen = new Set(custom.map((r) => r.label.toLowerCase()));
  const derived = derivedRows(article).filter((r) => !seen.has(r.label.toLowerCase()));
  // «Количество движений» в infobox автора важнее производного поля.
  const rows = [...custom, ...derived];
  const img = article.image;
  if (!rows.length && !img && !article.titleJa) return null;

  return (
    <aside className="infobox card overflow-hidden text-sm" aria-label="Карточка статьи">
      {article.titleJa ? (
        <div className="border-b border-line bg-[color-mix(in_oklab,var(--ink)_4%,transparent)] px-5 py-5 text-center">
          <p className="jp text-[2rem] leading-tight tracking-[0.08em] text-ink">{article.titleJa}</p>
          {article.kana ? <p className="jp mt-1 text-xs text-muted">{article.kana}</p> : null}
          {article.romaji ? <p className="mt-1 text-xs italic text-muted">{article.romaji}</p> : null}
        </div>
      ) : null}
      {img ? (
        <figure className="border-b border-line">
          <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="block h-auto w-full" />
          <figcaption className="px-4 py-2.5 text-xs leading-relaxed text-muted">
            {img.caption ? <span className="block text-ink-soft">{img.caption}</span> : null}
            <span>
              {img.credit ? `${img.credit}. ` : ""}
              <a className="link" href={img.sourceUrl} target="_blank" rel="noopener noreferrer">
                {img.license}
              </a>
            </span>
          </figcaption>
        </figure>
      ) : null}
      {rows.length ? (
        <dl className="divide-y divide-line">
          {rows.map((r) => (
            <div key={r.key} className="grid grid-cols-[42%_1fr] gap-3 px-4 py-2.5">
              <dt className="text-muted">{r.label}</dt>
              <dd className="text-ink">{r.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </aside>
  );
}
