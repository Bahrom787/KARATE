import type { ArticleMeta, SectionIntro as Intro } from "@/types/content";
import { compileMdx } from "@/lib/mdx";
import { resolveRef } from "@/lib/content";
import { formatDateRu } from "@/lib/format";
import { SourcesList } from "@/components/article/SourcesList";
import { RelatedArticles } from "@/components/article/RelatedArticles";
import { StatusBadge } from "@/components/article/StatusBadge";

/** Вступление раздела из content/<раздел>/_index.mdx — со своими источниками и связанными статьями. */
export async function SectionIntro({ intro, href }: { intro: Intro | null; href: string }) {
  if (!intro) return null;
  const sources = intro.meta?.sources ?? [];
  const compiled = intro.body.trim() ? await compileMdx(intro.body, sources) : null;
  const cited = new Set<number>([...intro.body.matchAll(/<Ref\s+n=\{(\d+)\}/g)].map((m) => Number(m[1])));
  const related = (intro.meta?.related ?? []).map(resolveRef).filter((x): x is ArticleMeta => !!x && x.href !== href);
  const meta = intro.meta;
  return (
    <div className="mt-10 max-w-[46rem]">
      {intro.summary ? <p className="serif text-[1.2rem] leading-relaxed text-ink">{intro.summary}</p> : null}
      {meta ? (
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted" data-pagefind-ignore="">
          <StatusBadge status={meta.status} />
          {meta.updated ? <span>Последнее обновление: {formatDateRu(meta.updated)}</span> : null}
        </p>
      ) : null}
      {compiled?.content ? <div className="prose prose-karate mt-8">{compiled.content}</div> : null}
      <SourcesList sources={sources} cited={cited} />
      <RelatedArticles items={related} />
    </div>
  );
}
