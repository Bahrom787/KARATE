import Link from "next/link";
import type { Term } from "@/types/content";

export interface TermView extends Term {
  linkTitles: { href: string; title: string }[];
  relatedTitles: { id: string; label: string; href: string }[];
}

export function firstLetter(t: Term) {
  return (t.ru || t.romaji).trim().charAt(0).toUpperCase();
}

/** Серверный список терминов: у каждого термина якорь id = term.id. */
export function TermList({ terms, id }: { terms: TermView[]; id: string }) {
  return (
    <div id={id}>
      {terms.map((t, i) => {
        const l = firstLetter(t);
        const letter = i === 0 || firstLetter(terms[i - 1]) !== l ? l : null;
        return (
          <div key={t.id}>
            {letter ? (
              <p id={`letter-${letter}`} data-letter="" className="serif mb-2 mt-10 border-b border-line pb-1 text-2xl font-semibold text-gold-ink" aria-hidden="true">
                {letter}
              </p>
            ) : null}
            <dl
              id={t.id}
              data-term=""
              data-cat={t.category}
              className="grid gap-x-8 gap-y-2 border-b border-line py-5 target:bg-[color-mix(in_oklab,var(--gold)_12%,transparent)] md:grid-cols-[13rem_1fr]"
            >
              <dt>
                <p lang="ja" className="jp text-[1.9rem] leading-tight text-ink">{t.kanji || "—"}</p>
                {t.kana ? <p lang="ja" className="jp mt-1 text-sm text-muted">{t.kana}</p> : null}
                <p className="mt-1 text-sm italic text-ink-soft">{t.romaji}</p>
                <p className="serif mt-0.5 text-[1.05rem] font-semibold text-ink">{t.ru}</p>
                <p className="mt-2">
                  <span className="badge">{t.category}</span>
                </p>
              </dt>
              <dd className="text-[0.98rem] leading-relaxed text-ink-soft">
                {t.literal ? (
                  <p>
                    <span className="text-muted">Дословно: </span>«{t.literal}»
                  </p>
                ) : null}
                <p className="mt-1.5 text-ink">{t.meaning}</p>
                {t.context ? <p className="mt-1.5 text-[0.92rem] text-muted">{t.context}</p> : null}
                {t.relatedTitles.length ? (
                  <p className="mt-2.5 text-sm">
                    <span className="text-muted">См. также: </span>
                    {t.relatedTitles.map((r, i) => (
                      <span key={r.id}>
                        {i > 0 ? ", " : ""}
                        <Link className="link" href={r.href}>{r.label}</Link>
                      </span>
                    ))}
                  </p>
                ) : null}
                {t.linkTitles.length ? (
                  <p className="mt-1.5 text-sm">
                    <span className="text-muted">Статьи: </span>
                    {t.linkTitles.map((a, i) => (
                      <span key={a.href}>
                        {i > 0 ? ", " : ""}
                        <Link className="link" href={a.href}>{a.title}</Link>
                      </span>
                    ))}
                  </p>
                ) : null}
                {t.sources?.length ? (
                  <p className="mt-1.5 text-xs text-muted">
                    Источник:{" "}
                    {t.sources.map((s, i) => (
                      <span key={i}>
                        {i > 0 ? "; " : ""}
                        {s.url ? (
                          <a className="link" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>
                        ) : (
                          <cite>{s.title}</cite>
                        )}
                        {s.author ? `, ${s.author}` : ""}
                        {s.year ? `, ${s.year}` : ""}
                      </span>
                    ))}
                  </p>
                ) : null}
              </dd>
            </dl>
          </div>
        );
      })}
    </div>
  );
}
