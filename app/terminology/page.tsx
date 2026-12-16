import type { Metadata } from "next";
import { getSection } from "@/lib/content";
import Link from "next/link";
import { getTermCategories, getTerms, termHref } from "@/lib/data";
import { getSectionInfo } from "@/lib/sections";
import { SectionHeader } from "@/components/section/SectionHeader";
import { ArticleList } from "@/components/section/ArticleList";
import { SectionIntro } from "@/components/section/SectionIntro";
import { firstLetter } from "@/components/terminology/TermList";
import { TermFilter } from "@/components/terminology/TermFilter";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";

const info = getSectionInfo("terminology")!;

export const metadata: Metadata = {
  title: "Терминология · 用語 — словарь японских терминов каратэ",
  description: "Словарь терминов каратэ: кандзи, кана, ромадзи, русская транскрипция, дословный перевод и значение.",
  alternates: { canonical: "/terminology" },
};

export default async function TerminologyPage() {
  const section = getSection("terminology");
  const terms = getTerms();
  const cats = getTermCategories(terms);
  const articles = section?.articles ?? [];

  return (
    <main className="mx-auto max-w-[72rem] px-5 pb-10 pt-8 sm:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: "Терминология каратэ",
          inLanguage: "ru",
          url: absoluteUrl("/terminology"),
        }}
      />
      <div data-pagefind-body="">
        <span className="hidden" data-pagefind-filter="section">{info.title}</span>
        <span className="hidden" data-pagefind-meta="section">{info.title}</span>
        <SectionHeader info={info} count={terms.length} />
        <SectionIntro intro={section?.intro ?? null} href="/terminology" />
        {articles.length ? (
          <div className="mt-12" data-pagefind-ignore="all">
            <h2 className="serif mb-4 text-xl font-semibold">Статьи о терминологии</h2>
            <ArticleList section="terminology" articles={articles} />
          </div>
        ) : null}
        <h2 className="serif mb-6 mt-14 text-2xl font-semibold">Разделы словаря</h2>
        {cats.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-pagefind-ignore="all">
            {cats.map((c) => (
              <li key={c.key}>
                <Link href={`/terminology/category/${c.key}`} className="card flex items-baseline justify-between px-5 py-4 hover:border-[var(--line-strong)]">
                  <span className="serif text-lg font-semibold text-ink">{c.label}</span>
                  <span className="text-sm tabular-nums text-muted">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="card px-6 py-8 text-ink-soft">Словарь готовится: термины проходят проверку по источникам.</p>
        )}
        {terms.length ? (
          <>
            <h2 className="serif mb-6 mt-14 text-2xl font-semibold">Алфавитный указатель</h2>
            <TermFilter total={terms.length} categories={cats.map((c) => c.label)} letters={[...new Set(terms.map(firstLetter))]} listId="term-index" />
            <div id="term-index" data-pagefind-ignore="all">
              {terms.map((t, i) => {
                const l = firstLetter(t);
                const letter = i === 0 || firstLetter(terms[i - 1]) !== l ? l : null;
                return (
                  <div key={t.id}>
                    {letter ? (
                      <p id={`letter-${letter}`} data-letter="" className="serif mb-1 mt-8 border-b border-line pb-1 text-xl font-semibold text-gold-ink" aria-hidden="true">
                        {letter}
                      </p>
                    ) : null}
                    <p data-term="" data-cat={t.category} className="flex flex-wrap items-baseline gap-x-3 border-b border-line/60 py-1.5 text-[0.95rem]">
                      <a href={termHref(t)} className="link font-medium">{t.ru || t.romaji}</a>
                      <span className="italic text-ink-soft">{t.romaji}</span>
                      <span lang="ja" className="jp text-ink">{t.kanji}</span>
                      <span className="text-muted">— {t.literal || t.meaning}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}
