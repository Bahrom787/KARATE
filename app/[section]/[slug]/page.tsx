import type { Metadata } from "next";
import { getArticleParams } from "@/lib/content";
import { CONTENT_SECTION_IDS, DEDICATED_ROUTE_SECTIONS } from "@/lib/sections";
import { ArticleView, articleMetadata } from "@/components/article/ArticleView";

export const dynamicParams = false;

export function generateStaticParams() {
  const list = getArticleParams(CONTENT_SECTION_IDS.filter((s) => !DEDICATED_ROUTE_SECTIONS.has(s)));
  // Статический экспорт не принимает пустой список параметров (пока статей нет).
  return list.length ? list : [{ section: "history", slug: "_none" }];
}

type Params = { params: Promise<{ section: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { section, slug } = await params;
  return articleMetadata(section, slug);
}

export default async function ArticlePage({ params }: Params) {
  const { section, slug } = await params;
  return <ArticleView section={section} slug={slug} />;
}
