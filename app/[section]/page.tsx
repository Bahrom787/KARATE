import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSection } from "@/lib/content";
import { CONTENT_SECTION_IDS, DEDICATED_ROUTE_SECTIONS, getSectionInfo } from "@/lib/sections";
import { SectionHeader } from "@/components/section/SectionHeader";
import { ArticleList } from "@/components/section/ArticleList";
import { SectionIntro } from "@/components/section/SectionIntro";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, OG_BASE, OG_IMAGE } from "@/lib/site";
import { plural } from "@/lib/format";

export const dynamicParams = false;

export function generateStaticParams() {
  return CONTENT_SECTION_IDS.filter((s) => !DEDICATED_ROUTE_SECTIONS.has(s)).map((section) => ({ section }));
}

type Params = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { section } = await params;
  const info = getSectionInfo(section);
  if (!info) return {};
  return {
    title: info.titleJa ? `${info.title} · ${info.titleJa}` : info.title,
    description: info.description,
    alternates: { canonical: info.href },
    openGraph: { ...OG_BASE, type: "website", title: info.title, description: info.description, url: info.href, images: [OG_IMAGE] },
  };
}

export default async function SectionPage({ params }: Params) {
  const { section } = await params;
  const data = getSection(section);
  if (!data) notFound();
  const { info, intro, articles } = data;

  return (
    <main className="mx-auto max-w-[72rem] px-5 pb-10 pt-8 sm:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: info.title,
          description: info.description,
          inLanguage: "ru",
          url: absoluteUrl(info.href),
          hasPart: articles.slice(0, 100).map((a) => ({ "@type": "Article", headline: a.title, url: absoluteUrl(a.href) })),
        }}
      />
      <div data-pagefind-body="">
        <span className="hidden" data-pagefind-filter="section">{info.title}</span>
        <span className="hidden" data-pagefind-meta="section">{info.title}</span>
        <SectionHeader info={info} count={articles.length} />
        <SectionIntro intro={intro} href={info.href} />
      </div>
      <div className="mt-12" data-pagefind-ignore="all">
        {articles.length ? (
          <>
            <p className="mb-6 text-sm text-muted">
              {articles.length} {plural(articles.length, ["статья", "статьи", "статей"])}
            </p>
            <ArticleList section={section} articles={articles} />
          </>
        ) : (
          <p className="card px-6 py-8 text-ink-soft">
            Раздел готовится: статьи проходят проверку по источникам и появятся здесь после неё.
          </p>
        )}
      </div>
    </main>
  );
}
