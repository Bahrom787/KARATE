import type { Metadata } from "next";
import { getSectionArticles } from "@/lib/content";
import { ArticleView, articleMetadata } from "@/components/article/ArticleView";

// Статьи раздела «Терминология» (content/terminology/*.mdx). Папка app/terminology
// перекрывает общий маршрут app/[section], поэтому статьям нужен свой маршрут.
export const dynamicParams = false;

export function generateStaticParams() {
  const list = getSectionArticles("terminology").map((a) => ({ slug: a.slug }));
  // Статический экспорт не принимает пустой список параметров.
  return list.length ? list : [{ slug: "_none" }];
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return articleMetadata("terminology", slug);
}

export default async function TerminologyArticlePage({ params }: Params) {
  const { slug } = await params;
  return <ArticleView section="terminology" slug={slug} />;
}
