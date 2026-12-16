import Link from "next/link";
import type { ArticleMeta } from "@/types/content";
import { getSectionInfo } from "@/lib/sections";

export function RelatedArticles({ items }: { items: ArticleMeta[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="related-heading" className="no-print mt-14" data-pagefind-ignore="all">
      <h2 id="related-heading" className="serif mb-5 border-b border-line pb-2 text-xl font-semibold">
        Связанные статьи
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((a) => (
          <li key={a.href}>
            <Link href={a.href} className="card card-link block h-full px-4 py-3">
              <span className="eyebrow !text-[0.62rem]">{getSectionInfo(a.section)?.title}</span>
              <span className="serif mt-1 flex items-baseline gap-2 font-semibold text-ink">
                {a.title}
                {a.titleJa ? <span className="jp text-xs font-normal text-muted">{a.titleJa}</span> : null}
              </span>
              {a.summary ? <span className="mt-1 line-clamp-2 block text-sm text-muted">{a.summary}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
