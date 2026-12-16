import { ArrowUp } from "lucide-react";
import type { Source } from "@/types/content";
import { formatDateRu } from "@/lib/format";

export function SourceText({ s }: { s: Source }) {
  const head = [s.author, s.year ? `(${s.year})` : null].filter(Boolean).join(" ");
  return (
    <>
      {head ? <span className="text-ink-soft">{head}. </span> : null}
      {s.url ? (
        <a className="link" href={s.url} target="_blank" rel="noopener noreferrer">
          <cite className="not-italic">{s.title}</cite>
        </a>
      ) : (
        <cite className="italic text-ink">{s.title}</cite>
      )}
      {s.publisher ? <span>. {s.publisher}</span> : null}
      {s.pages ? <span>. С. {s.pages}</span> : null}
      {s.note ? <span>. {s.note}</span> : null}
      {s.url && s.accessed ? <span className="text-muted"> (дата обращения: {formatDateRu(s.accessed)})</span> : null}
      .
    </>
  );
}

/** Список источников; id="source-n" — цели для <Ref n>, стрелка ↑ ведёт к первой ссылке в тексте. */
export function SourcesList({ sources, cited }: { sources: Source[]; cited: Set<number> }) {
  if (!sources.length) return null;
  return (
    <section aria-labelledby="sources-heading" className="mt-16">
      <h2 id="sources-heading" className="serif mb-5 border-b border-line pb-2 text-xl font-semibold">
        Источники
      </h2>
      <ol className="sources-list space-y-2.5 text-[0.92rem] leading-relaxed text-muted">
        {sources.map((s, i) => {
          const n = i + 1;
          return (
            <li key={n} id={`source-${n}`} className="source-item -mx-2 flex gap-3 px-2 py-1">
              <span className="w-6 shrink-0 text-right font-medium tabular-nums text-ink-soft">{n}.</span>
              <span className="min-w-0 flex-1">
                <SourceText s={s} />
                {cited.has(n) ? (
                  <a href={`#ref-${n}`} className="no-print ml-1.5 inline-flex align-middle text-muted hover:text-accent-ink" aria-label={`Вернуться к ссылке ${n} в тексте`}>
                    <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
