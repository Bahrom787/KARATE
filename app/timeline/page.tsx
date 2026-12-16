import type { Metadata } from "next";
import Link from "next/link";
import { getTimeline } from "@/lib/data";
import { resolveRef } from "@/lib/content";
import { getSectionInfo } from "@/lib/sections";
import { SectionHeader } from "@/components/section/SectionHeader";
import { CertaintyBadge } from "@/components/ui/CertaintyBadge";
import { formatDateRu } from "@/lib/format";
import { SourceText } from "@/components/article/SourcesList";

const info = getSectionInfo("timeline")!;

export const metadata: Metadata = {
  title: "Хронология · 年表",
  description: "Ключевые даты истории каратэ — от Рюкю до наших дней — с пометками: факт, легенда, спорные сведения.",
  alternates: { canonical: "/timeline" },
};

function era(year: number) {
  if (year < 1800) return "До XIX века";
  if (year < 1900) return "XIX век";
  if (year < 1945) return "1900–1945";
  if (year < 1970) return "1945–1969";
  if (year < 2000) return "1970–1999";
  return "XXI век";
}

export default function TimelinePage() {
  const events = getTimeline();
  const groups: { title: string; items: typeof events }[] = [];
  for (const e of events) {
    const t = era(e.year);
    const last = groups[groups.length - 1];
    if (last?.title === t) last.items.push(e);
    else groups.push({ title: t, items: [e] });
  }
  return (
    <main className="mx-auto max-w-[64rem] px-5 pb-10 pt-8 sm:px-8">
      <div data-pagefind-body="">
        <span className="hidden" data-pagefind-filter="section">{info.title}</span>
        <span className="hidden" data-pagefind-meta="section">{info.title}</span>
        <SectionHeader info={info} count={events.length}>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
            <CertaintyBadge c="fact" /> подтверждено источниками
            <CertaintyBadge c="legend" /> предание
            <CertaintyBadge c="disputed" /> источники расходятся
          </p>
        </SectionHeader>
        {events.length === 0 ? (
          <p className="card mt-10 px-6 py-8 text-ink-soft">Хронология готовится: даты проходят проверку по источникам.</p>
        ) : null}
        {groups.map((g) => (
          <section key={g.title} className="mt-14" aria-labelledby={`era-${g.title}`}>
            <h2 id={`era-${g.title}`} className="eyebrow mb-6">{g.title}</h2>
            <ol className="relative border-l border-line-strong pl-8">
              {g.items.map((e, i) => {
                const link = e.link ? resolveRef(e.link) : null;
                return (
                  <li key={`${e.year}-${i}`} id={`y${e.year}-${i}`} className="relative pb-10 last:pb-2">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[37px] top-2 h-[9px] w-[9px] rounded-full ring-4 ring-[var(--bg)] ${
                        e.certainty === "fact" ? "bg-[var(--ink)]" : e.certainty === "legend" ? "bg-gold" : "bg-accent"
                      }`}
                    />
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="serif text-2xl font-semibold tabular-nums text-ink">{e.year}</span>
                      {e.date ? <span className="text-sm text-muted">{formatDateRu(e.date)}</span> : null}
                      <CertaintyBadge c={e.certainty} />
                    </div>
                    <h3 className="serif mt-1.5 text-[1.15rem] font-semibold text-ink">{e.title}</h3>
                    <p className="mt-1.5 max-w-[68ch] leading-relaxed text-ink-soft">{e.text}</p>
                    {link ? (
                      <p className="mt-2 text-sm">
                        <Link className="link" href={link.href}>Статья: {link.title}</Link>
                      </p>
                    ) : null}
                    {e.sources.length ? (
                      <ul className="mt-2 space-y-0.5 text-xs text-muted">
                        {e.sources.map((s, k) => (
                          <li key={k}>
                            <SourceText s={s} />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}
