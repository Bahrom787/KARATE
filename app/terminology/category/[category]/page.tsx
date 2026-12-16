import type { Metadata } from "next";
import Link from "next/link";
import { getTermCategories, getTerms } from "@/lib/data";
import { toTermViews } from "@/lib/terms-view";
import { TermList, firstLetter } from "@/components/terminology/TermList";
import { TermFilter } from "@/components/terminology/TermFilter";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { plural } from "@/lib/format";

export const dynamicParams = false;

export function generateStaticParams() {
  const cats = getTermCategories();
  return cats.length ? cats.map((c) => ({ category: c.key })) : [{ category: "_none" }];
}

type Params = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const cat = getTermCategories().find((c) => c.key === category);
  const label = cat?.label ?? "Термины";
  return {
    title: `${label} — словарь японских терминов каратэ`,
    description: `Раздел словаря «${label}»: кандзи, кана, ромадзи, русская транскрипция, дословный перевод и значение терминов каратэ.`,
    alternates: { canonical: `/terminology/category/${category}` },
  };
}

export default async function TermCategoryPage({ params }: Params) {
  const { category } = await params;
  const all = getTerms();
  const cats = getTermCategories(all);
  const cat = cats.find((c) => c.key === category);
  const terms = all.filter((t) => t.categoryKey === category);
  const views = toTermViews(terms, all);
  const label = cat?.label ?? "Термины";

  return (
    <main className="mx-auto max-w-[72rem] px-5 pb-10 pt-8 sm:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: `Терминология каратэ: ${label}`,
          inLanguage: "ru",
          url: absoluteUrl(`/terminology/category/${category}`),
          hasDefinedTerm: terms.map((t) => ({
            "@type": "DefinedTerm",
            name: t.ru || t.romaji,
            alternateName: [t.kanji, t.romaji, t.kana].filter(Boolean),
            description: t.meaning,
            url: absoluteUrl(`/terminology/category/${category}#${t.id}`),
          })),
        }}
      />
      <nav aria-label="Хлебные крошки" className="mb-6 text-sm text-muted" data-pagefind-ignore="all">
        <Link href="/" className="hover:text-ink">Главная</Link>
        <span className="mx-2">/</span>
        <Link href="/terminology" className="hover:text-ink">Терминология</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{label}</span>
      </nav>
      <div data-pagefind-body="">
        <span className="hidden" data-pagefind-filter="section">Терминология</span>
        <span className="hidden" data-pagefind-meta="section">Терминология</span>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Терминология · 用語</p>
        <h1 className="serif mt-2 text-4xl font-semibold text-ink sm:text-5xl">{label}</h1>
        <p className="mt-3 text-ink-soft">
          {terms.length} {plural(terms.length, ["термин", "термина", "терминов"])} в этом разделе словаря.
        </p>
        <nav aria-label="Разделы словаря" className="mt-6 flex flex-wrap gap-1.5" data-pagefind-ignore="all">
          {cats.map((c) => (
            <Link key={c.key} href={`/terminology/category/${c.key}`} className="chip" aria-current={c.key === category ? "page" : undefined}>
              {c.label} <span className="text-muted">{c.count}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-8">
          <TermFilter total={terms.length} categories={[]} letters={[...new Set(terms.map(firstLetter))]} listId="term-list" />
          <TermList terms={views} id="term-list" />
        </div>
      </div>
    </main>
  );
}
