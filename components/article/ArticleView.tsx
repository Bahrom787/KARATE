import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getArticle, getSectionArticles, resolveRef } from "@/lib/content";
import { compileMdx } from "@/lib/mdx";
import { getSectionInfo } from "@/lib/sections";
import { formatDateRu, truncate } from "@/lib/format";
import { absoluteUrl, OG_BASE, OG_IMAGE, SITE_NAME } from "@/lib/site";
import type { Article, ArticleMeta } from "@/types/content";
import { Breadcrumbs } from "./Breadcrumbs";
import { StatusBadge } from "./StatusBadge";
import { Infobox } from "./Infobox";
import { SourcesList } from "./SourcesList";
import { RelatedArticles } from "./RelatedArticles";
import { PrevNext } from "./PrevNext";
import { Toc } from "./Toc";
import { ReadingTools } from "./ReadingTools";
import { JsonLd } from "@/components/JsonLd";

export function articleMetadata(section: string, slug: string): Metadata {
  const a = getArticle(section, slug);
  if (!a) return {};
  const sec = getSectionInfo(section);
  const titleParts = [a.title, a.titleJa].filter(Boolean).join(" · ");
  const description = truncate(a.summary || `${a.title} — ${sec?.title ?? ""}`, 200);
  return {
    title: titleParts,
    description,
    keywords: [a.romaji, a.titleJa, ...(a.aliases ?? [])].filter((x): x is string => !!x),
    alternates: { canonical: a.href },
    openGraph: {
      ...OG_BASE,
      type: "article",
      title: `${titleParts} — ${sec?.title ?? SITE_NAME}`,
      description,
      url: a.href,
      modifiedTime: a.updated || undefined,
      section: sec?.title,
      images: a.image ? [{ url: a.image.src, alt: a.image.alt }] : [OG_IMAGE],
    },
  };
}

function jsonLd(a: Article, sectionTitle: string) {
  const url = absoluteUrl(a.href);
  const graph: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      alternativeHeadline: [a.titleJa, a.romaji].filter(Boolean).join(" / ") || undefined,
      description: a.summary,
      inLanguage: "ru",
      dateModified: a.updated || undefined,
      mainEntityOfPage: url,
      url,
      articleSection: sectionTitle,
      about: a.romaji || a.title,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
      citation: (a.sources ?? []).map((s) => ({
        "@type": "CreativeWork",
        name: s.title,
        author: s.author,
        datePublished: s.year ? String(s.year) : undefined,
        url: s.url,
      })),
      image: a.image ? absoluteUrl(a.image.src) : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: sectionTitle, item: absoluteUrl(`/${a.section}`) },
        { "@type": "ListItem", position: 3, name: a.title, item: url },
      ],
    },
  ];
  if (a.section === "masters") {
    graph.push({
      "@context": "https://schema.org",
      "@type": "Person",
      name: a.title,
      alternateName: [a.nameJa, a.titleJa, a.romaji, ...(a.aliases ?? [])].filter(Boolean),
      birthDate: a.born,
      deathDate: a.died,
      birthPlace: a.birthplace,
      description: a.summary,
      url,
    });
  }
  if (a.section === "organizations") {
    graph.push({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: a.title,
      alternateName: [a.titleJa, a.romaji, ...(a.aliases ?? [])].filter(Boolean),
      foundingDate: a.founded ? String(a.founded) : undefined,
      founder: a.founder ? { "@type": "Person", name: a.founder } : undefined,
      sameAs: a.website,
      description: a.summary,
      url,
    });
  }
  return graph;
}

export async function ArticleView({ section, slug }: { section: string; slug: string }) {
  const article = getArticle(section, slug);
  const sec = getSectionInfo(section);
  if (!article || !sec) notFound();

  const sources = article.sources ?? [];
  const { content, toc, error } = await compileMdx(article.body, sources);
  const cited = new Set<number>([...article.body.matchAll(/<Ref\s+n=\{(\d+)\}/g)].map((m) => Number(m[1])));
  const related = (article.related ?? [])
    .map(resolveRef)
    .filter((x): x is ArticleMeta => !!x && x.href !== article.href);
  const siblings = getSectionArticles(section);
  const idx = siblings.findIndex((s) => s.slug === slug);
  const prev = idx > 0 ? siblings[idx - 1] : undefined;
  const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : undefined;
  const searchAliases = [article.titleJa, article.kana, article.romaji, article.translation, article.nameJa, ...(article.aliases ?? [])]
    .filter(Boolean)
    .join(" · ");

  return (
    <main className="mx-auto max-w-[84rem] px-4 pb-10 pt-6 sm:px-8">
      <JsonLd data={jsonLd(article, sec.title)} />
      <div className="article-grid grid gap-x-10 gap-y-6 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] xl:grid-cols-[14.5rem_minmax(0,1fr)_18.5rem] xl:grid-rows-[auto_1fr]">
        {/* Заголовок */}
        <header className="article-main w-full max-w-[46rem] justify-self-center lg:col-start-2 lg:row-start-1">
          <Breadcrumbs items={[{ href: "/", label: "Главная" }, { href: sec.href, label: sec.title }, { label: article.title }]} />
          <ReadingTools href={article.href} title={article.title} section={section} sectionTitle={sec.title} summary={article.summary} />
          <p className="eyebrow mb-3 mt-8">
            <Link href={sec.href} className="hover:text-ink">
              {sec.title}
              {sec.titleJa ? <span className="jp ml-2 tracking-normal normal-case">{sec.titleJa}</span> : null}
            </Link>
          </p>
          <div data-pagefind-body="">
            <h1 className="serif text-balance text-[2.1rem] font-semibold leading-[1.15] tracking-[-0.01em] text-ink sm:text-[2.7rem]" data-pagefind-meta="title">
              {article.title}
            </h1>
            {article.titleJa || article.romaji || article.translation ? (
              <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[1.02rem] text-muted">
                {article.titleJa ? <span lang="ja" className="jp text-[1.35rem] text-ink-soft">{article.titleJa}</span> : null}
                {article.romaji ? <span className="italic">{article.romaji}</span> : null}
                {article.translation ? <span>«{article.translation}»</span> : null}
              </p>
            ) : null}
            <span className="hidden" data-pagefind-filter="section">{sec.title}</span>
            <span className="hidden" data-pagefind-meta="section">{sec.title}</span>
            {searchAliases ? (
              <p className="sr-only-block" aria-hidden="true" data-pagefind-weight="6">
                {searchAliases}
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted" data-pagefind-ignore="">
              <StatusBadge status={article.status} />
              {article.updated ? (
                <span>
                  Последнее обновление: <time dateTime={article.updated}>{formatDateRu(article.updated)}</time>
                </span>
              ) : null}
              {sources.length ? <a href="#sources-heading" className="hover:text-ink">Источников: {sources.length}</a> : null}
            </div>
            {article.summary ? (
              <p className="serif mt-6 text-[1.2rem] leading-relaxed text-ink" style={{ fontSize: "calc(1.2rem * var(--reading-scale))" }}>
                {article.summary}
              </p>
            ) : null}
          </div>
        </header>

        {/* Оглавление */}
        <aside className="chrome-hide lg:col-start-1 lg:row-span-3 lg:row-start-1 xl:row-span-2">
          <div className="hidden h-full lg:block">
            <Toc items={toc} variant="sidebar" />
          </div>
        </aside>

        {/* Карточка */}
        <div className="article-main w-full max-w-[46rem] justify-self-center lg:col-start-2 lg:row-start-2 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:max-w-none xl:pt-10">
          <Infobox article={article} />
          <div className="mt-6 lg:hidden">
            <Toc items={toc} variant="inline" />
          </div>
        </div>

        {/* Текст */}
        <div className="article-main w-full max-w-[46rem] justify-self-center lg:col-start-2 lg:row-start-3 xl:row-start-2">
          <article className="prose prose-karate" data-pagefind-body="">
            {error ? (
              <p className="callout callout-warning not-prose">
                Текст статьи временно недоступен: ошибка разметки. Проверьте файл командой <code>npm run content:check</code>.
              </p>
            ) : (
              content
            )}
          </article>
          <SourcesList sources={sources} cited={cited} />
          <RelatedArticles items={related} />
          <PrevNext prev={prev} next={next} />
          <p className="mt-10 text-xs text-muted" data-pagefind-ignore="">
            {article.updated ? <>Последнее обновление: {formatDateRu(article.updated)}. </> : null}
            Нашли неточность? Сверьтесь с источниками и сообщите редакции.
          </p>
        </div>
      </div>
    </main>
  );
}
