import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ArticleMeta } from "@/types/content";

export function PrevNext({ prev, next }: { prev?: ArticleMeta; next?: ArticleMeta }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="Соседние статьи раздела" className="no-print mt-14 grid gap-3 sm:grid-cols-2" data-pagefind-ignore="all">
      {prev ? (
        <Link href={prev.href} rel="prev" className="card card-link flex items-center gap-3 px-4 py-3">
          <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
          <span className="min-w-0">
            <span className="eyebrow block !text-[0.62rem]">Предыдущая</span>
            <span className="serif block truncate font-semibold">{prev.title}</span>
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next ? (
        <Link href={next.href} rel="next" className="card card-link flex items-center justify-end gap-3 px-4 py-3 text-right">
          <span className="min-w-0">
            <span className="eyebrow block !text-[0.62rem]">Следующая</span>
            <span className="serif block truncate font-semibold">{next.title}</span>
          </span>
          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
        </Link>
      ) : null}
    </nav>
  );
}
