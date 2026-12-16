import type { Metadata } from "next";
import { getAllArticles, getSectionIntro } from "@/lib/content";
import { CONTENT_SECTION_IDS, getSectionInfo } from "@/lib/sections";
import { SectionHeader } from "@/components/section/SectionHeader";
import { SourceText } from "@/components/article/SourcesList";
import { sourceHost, sourceKey, plural } from "@/lib/format";
import type { ArticleMeta, Source } from "@/types/content";

const info = getSectionInfo("sources")!;

export const metadata: Metadata = {
  title: "Источники и литература · 文献",
  description: "Сводная библиография энциклопедии: книги и веб-источники с указанием статей, которые на них ссылаются.",
  alternates: { canonical: "/sources" },
};

interface Entry {
  source: Source;
  articles: ArticleMeta[];
}

const collator = new Intl.Collator("ru", { sensitivity: "base" });

// Обычные <a> вместо next/link: на странице ~2700 ссылок, и гидратация
// клиентского компонента Link для каждой давала заметную блокировку потока.
function List({ items }: { items: Entry[] }) {
  return (
    <ol className="space-y-4">
      {items.map((e, i) => (
        <li key={i} className="cv-auto border-b border-line pb-4 text-[0.95rem] leading-relaxed text-muted">
          <SourceText s={e.source} />
          <p className="mt-1.5 text-xs">
            <span className="text-muted">Цитируется в: </span>
            {e.articles.map((a, k) => (
              <span key={a.href}>
                {k > 0 ? " · " : ""}
                <a className="link" href={a.href}>{a.title}</a>
              </span>
            ))}
          </p>
        </li>
      ))}
    </ol>
  );
}


export default function SourcesPage() {
  const map = new Map<string, Entry>();
  // Статьи и вступления разделов (_index.mdx) — у вступлений тоже есть источники.
  const intros: ArticleMeta[] = CONTENT_SECTION_IDS.flatMap((id) => {
    const meta = getSectionIntro(id)?.meta;
    const sec = getSectionInfo(id);
    return meta && sec ? [{ ...meta, title: sec.title, section: id, slug: "", href: sec.href }] : [];
  });
  for (const a of [...getAllArticles(), ...intros]) {
    for (const s of a.sources ?? []) {
      const k = sourceKey(s);
      if (!k) continue;
      const e = map.get(k);
      if (e) {
        if (!e.articles.some((x) => x.href === a.href)) e.articles.push(a);
        // Дополняем запись, если в другой статье указано больше выходных данных.
        e.source = { ...s, ...e.source, publisher: e.source.publisher ?? s.publisher, year: e.source.year ?? s.year };
      } else map.set(k, { source: s, articles: [a] });
    }
  }
  const entries = [...map.values()];
  const sortKey = (e: Entry) => `${e.source.author ?? ""} ${e.source.title}`.trim();
  const books = entries.filter((e) => !e.source.url).sort((a, b) => collator.compare(sortKey(a), sortKey(b)));
  const web = entries
    .filter((e) => e.source.url)
    .sort((a, b) => collator.compare(sourceHost(a.source.url!), sourceHost(b.source.url!)) || collator.compare(a.source.title, b.source.title));


  return (
    <main className="mx-auto max-w-[64rem] px-5 pb-10 pt-8 sm:px-8">
      <div data-pagefind-body="">
        <span className="hidden" data-pagefind-filter="section">{info.title}</span>
        <span className="hidden" data-pagefind-meta="section">{info.title}</span>
        <SectionHeader info={info} count={entries.length} />
        <p className="mt-8 max-w-[68ch] leading-relaxed text-ink-soft">
          Все источники, на которые ссылаются статьи энциклопедии. Список собирается автоматически из полей{" "}
          <code>sources</code>. Приоритет — книги основателей стилей, официальные документы федераций и научные
          исследования.
        </p>
        {entries.length === 0 ? <p className="card mt-10 px-6 py-8 text-ink-soft">Источники появятся вместе со статьями.</p> : null}
        {books.length ? (
          <section className="mt-12" aria-labelledby="books">
            <h2 id="books" className="serif mb-6 text-2xl font-semibold">
              Книги и печатные издания <span className="text-base font-normal text-muted">· {books.length}</span>
            </h2>
            <List items={books} />
          </section>
        ) : null}
        {web.length ? (
          <section className="mt-14" aria-labelledby="web">
            <h2 id="web" className="serif mb-6 text-2xl font-semibold">
              Веб-источники <span className="text-base font-normal text-muted">· {web.length} {plural(web.length, ["страница", "страницы", "страниц"])}</span>
            </h2>
            <List items={web} />
          </section>
        ) : null}
      </div>
    </main>
  );
}
