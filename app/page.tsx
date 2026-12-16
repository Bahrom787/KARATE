/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getAllArticles, getArticle, getSectionArticles, resolveRef } from "@/lib/content";
import { getTimeline } from "@/lib/data";
import { SECTIONS } from "@/lib/sections";
import { formatDateRu } from "@/lib/format";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import type { ArticleMeta } from "@/types/content";
import { HeroGradient } from "@/components/home/HeroGradient";
import { FactOfDay, type Fact } from "@/components/home/FactOfDay";
import { dayNumber } from "@/lib/day";
import { SectionIcon } from "@/components/ui/SectionIcon";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} · Энциклопедия Shotokan и Kyokushinkai` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

/** Рекомендуемые: проверенные статьи, по одной-две из разных разделов, детерминированно. */
function pickRecommended(all: ArticleMeta[], n: number): ArticleMeta[] {
  const pool = all.filter((a) => a.status === "verified");
  const source = pool.length >= n ? pool : [...pool, ...all.filter((a) => a.status === "partial")];
  const bySection = new Map<string, ArticleMeta[]>();
  for (const a of source) {
    const list = bySection.get(a.section) ?? [];
    list.push(a);
    bySection.set(a.section, list);
  }
  for (const list of bySection.values()) list.sort((a, b) => (b.sources?.length ?? 0) - (a.sources?.length ?? 0) || (a.order ?? 999) - (b.order ?? 999));
  const out: ArticleMeta[] = [];
  const order = SECTIONS.map((s) => s.id).filter((id) => bySection.has(id));
  for (let round = 0; out.length < n && round < 10; round++) {
    for (const id of order) {
      const a = bySection.get(id)?.[round];
      if (a && out.length < n) out.push(a);
    }
  }
  return out;
}

function Founder({ slug, name, nameJa, mono, role, years }: { slug: string; name: string; nameJa: string; mono: string; role: string; years: string }) {
  const a = getArticle("masters", slug);
  const img = a?.image;
  const href = a ? a.href : "/masters";
  return (
    <Link href={href} className="card card-link group flex items-center gap-5 p-5">
      {img ? (
        <img src={img.src} alt={img.alt} loading="lazy" className="h-24 w-20 shrink-0 rounded-lg object-cover grayscale" />
      ) : (
        <span aria-hidden="true" className="seal h-24 w-20 shrink-0 text-[1.7rem] leading-tight [writing-mode:vertical-rl]">
          {mono}
        </span>
      )}
      <span className="min-w-0">
        <span className="eyebrow block !text-[0.62rem]">{role}</span>
        <span className="serif mt-1 block text-[1.3rem] font-semibold text-ink group-hover:text-accent-ink">{a?.title ?? name}</span>
        <span lang="ja" className="jp block text-sm text-muted">{nameJa}</span>
        <span className="mt-1 block text-xs text-muted">{years}</span>
      </span>
    </Link>
  );
}

function SectionTitle({ id, title, href, more }: { id: string; title: string; href?: string; more?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-line pb-3">
      <h2 id={id} className="serif text-[1.55rem] font-semibold tracking-[-0.005em]">{title}</h2>
      {href ? (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm text-muted hover:text-ink">
          {more ?? "Все"} <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

function ArticleCard({ a }: { a: ArticleMeta }) {
  const sec = SECTIONS.find((s) => s.id === a.section);
  return (
    <Link href={a.href} className="card card-link group flex h-full flex-col p-5">
      <span className="eyebrow !text-[0.62rem]">{sec?.title}</span>
      <span className="serif mt-2 text-[1.15rem] font-semibold leading-snug text-ink group-hover:text-accent-ink">{a.title}</span>
      {a.titleJa ? <span lang="ja" className="jp mt-0.5 text-sm text-muted">{a.titleJa}</span> : null}
      {a.summary ? <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{a.summary}</span> : null}
    </Link>
  );
}

export default function HomePage() {
  const all = getAllArticles();
  const counts = new Map<string, number>();
  for (const a of all) counts.set(a.section, (counts.get(a.section) ?? 0) + 1);

  const recommended = pickRecommended(all, 6);
  const recent = [...all]
    .filter((a) => a.updated)
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, "ru"))
    .slice(0, 6);
  const books = getSectionArticles("library")
    .slice()
    .sort((a, b) => (a.status === "verified" ? 0 : 1) - (b.status === "verified" ? 0 : 1) || (a.order ?? 999) - (b.order ?? 999))
    .slice(0, 4);
  const facts: Fact[] = getTimeline()
    .filter((e) => e.certainty === "fact")
    .map((e) => {
      const link = e.link ? resolveRef(e.link) : null;
      return { year: e.year, date: e.date, title: e.title, text: e.text, href: link?.href, linkTitle: link ? `Статья: ${link.title}` : undefined };
    });
  const buildDay = dayNumber(new Date());

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          alternateName: "Энциклопедия каратэ Shotokan и Kyokushinkai",
          url: absoluteUrl("/"),
          inLanguage: "ru",
          description: SITE_DESCRIPTION,
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}` },
            "query-input": "required name=search_term_string",
          },
        }}
      />

      {/* Hero */}
      <section className="relative isolate -mt-[4.5rem] overflow-hidden pb-20 pt-[9rem] sm:pt-[10.5rem]">
        <HeroGradient />
        <p
          aria-hidden="true"
          lang="ja"
          className="jp pointer-events-none absolute -right-6 top-24 hidden select-none text-[13rem] leading-none text-[color-mix(in_oklab,var(--ink)_5%,transparent)] lg:block [writing-mode:vertical-rl]"
        >
          空手道
        </p>
        <div className="relative mx-auto max-w-[64rem] px-5 sm:px-8">
          <p className="eyebrow fade-in">Энциклопедия · 百科事典</p>
          <h1 className="fade-in mt-5 text-balance">
            <span lang="ja" className="jp block text-[3.1rem] font-semibold leading-none tracking-[0.06em] text-ink sm:text-[4.6rem]">
              空手道
            </span>
            <span className="mt-3 block text-[1.15rem] font-semibold tracking-[0.42em] text-accent-ink sm:text-[1.35rem]">— KARATE-DO</span>
          </h1>
          <p className="serif fade-in mt-7 max-w-[38rem] text-[1.2rem] leading-relaxed text-ink-soft sm:text-[1.35rem]">
            Энциклопедия Shotokan и Kyokushinkai. История, традиции, философия и наследие японского каратэ.
          </p>
          <form action="/search" method="get" role="search" className="fade-in mt-10 max-w-[40rem]">
            <label htmlFor="home-q" className="sr-only">
              Поиск по энциклопедии
            </label>
            <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3.5">
              <Search aria-hidden="true" className="h-5 w-5 text-muted" strokeWidth={1.6} />
              <input
                id="home-q"
                name="q"
                type="search"
                placeholder="Хэйан, Фунакоси, 極真, додзё-кун…"
                className="min-w-0 flex-1 bg-transparent text-[1.08rem] outline-none placeholder:text-muted/80"
                autoComplete="off"
              />
              <button type="submit" className="rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-medium text-[var(--bg)] hover:opacity-90">
                Найти
              </button>
            </div>
          </form>
          <p className="mt-4 text-xs text-muted">
            {all.length > 0 ? `${all.length} статей · ` : ""}
            Факты — со ссылками на источники, степень проверки указана в каждой статье
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[72rem] space-y-20 px-5 sm:px-8">
        {/* Два стиля */}
        <section aria-label="Стили">
          <div className="grid gap-5 md:grid-cols-2">
            {[
              { href: "/shotokan", name: "Shotokan", ja: "松濤館", text: "Стиль Гитина Фунакоси: глубокие стойки, точность кихона, традиция Окинавы, перенесённая в Японию.", tone: "accent" },
              { href: "/kyokushinkai", name: "Kyokushinkai", ja: "極真会", text: "Стиль Масутацу Оямы: полноконтактный поединок, сила и выносливость, «высшая истина».", tone: "gold" },
            ].map((s) => (
              <Link key={s.href} href={s.href} className="card card-link group relative flex min-h-[15rem] flex-col justify-between overflow-hidden p-7">
                <span
                  aria-hidden="true"
                  lang="ja"
                  className={`jp pointer-events-none absolute -right-2 -top-3 text-[7.5rem] leading-none opacity-[0.12] ${s.tone === "accent" ? "text-accent" : "text-gold"}`}
                >
                  {s.ja.charAt(0)}
                </span>
                <span>
                  <span lang="ja" className="jp text-[1.6rem] tracking-[0.1em] text-ink-soft">{s.ja}</span>
                  <span className="serif mt-1 block text-[2.2rem] font-semibold text-ink">{s.name}</span>
                </span>
                <span className="mt-6 flex items-end justify-between gap-6">
                  <span className="max-w-[28rem] text-[0.98rem] leading-relaxed text-ink-soft">{s.text}</span>
                  <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Основатели */}
        <section aria-labelledby="founders">
          <SectionTitle id="founders" title="Основатели" href="/masters" more="Все мастера" />
          <div className="grid gap-5 md:grid-cols-2">
            <Founder slug="gichin-funakoshi" name="Гитин Фунакоси" nameJa="船越義珍" mono="船越" role="Основатель Shotokan" years="1868–1957" />
            <Founder slug="masutatsu-oyama" name="Масутацу Ояма" nameJa="大山倍達" mono="大山" role="Основатель Kyokushinkai" years="1923–1994" />
          </div>
        </section>

        {/* Разделы */}
        <section aria-labelledby="sections-h">
          <div className="mb-6 border-b border-line pb-3">
            <h2 id="sections-h" className="serif text-[1.55rem] font-semibold">Разделы энциклопедии</h2>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((s) => (
              <li key={s.id} className="bg-[var(--surface)]">
                <Link href={s.href} className="group flex h-full gap-4 p-5 transition-colors hover:bg-[var(--surface-2)]">
                  <SectionIcon name={s.icon} className="mt-0.5 h-5 w-5 shrink-0 text-gold-ink" />
                  <span className="min-w-0">
                    <span className="flex items-baseline gap-2">
                      <span className="font-semibold text-ink group-hover:text-accent-ink">{s.title}</span>
                      {s.titleJa ? <span lang="ja" className="jp text-xs text-muted">{s.titleJa}</span> : null}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">{s.description}</span>
                    {counts.get(s.id) ? <span className="mt-1.5 block text-xs text-muted">{counts.get(s.id)} ст.</span> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {recommended.length ? (
          <section aria-labelledby="rec-h">
            <div className="mb-6 border-b border-line pb-3">
              <h2 id="rec-h" className="serif text-[1.55rem] font-semibold">Рекомендуемые статьи</h2>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((a) => (
                <li key={a.href}>
                  <ArticleCard a={a} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          {facts.length ? (
            <section aria-labelledby="fact-h" className="card relative overflow-hidden p-7 sm:p-9">
              <span aria-hidden="true" className="absolute left-0 top-0 h-full w-[3px] bg-accent" />
              <h2 id="fact-h" className="eyebrow mb-6">Исторический факт дня</h2>
              <FactOfDay facts={facts} buildDay={buildDay} />
            </section>
          ) : null}

          {recent.length ? (
            <section aria-labelledby="recent-h">
              <div className="mb-4 border-b border-line pb-3">
                <h2 id="recent-h" className="serif text-[1.55rem] font-semibold">Недавно добавлено</h2>
              </div>
              <ul>
                {recent.map((a) => (
                  <li key={a.href} className="border-b border-line py-3">
                    <Link href={a.href} className="group flex items-baseline justify-between gap-4">
                      <span className="min-w-0">
                        <span className="serif font-semibold text-ink group-hover:text-accent-ink">{a.title}</span>
                        <span className="ml-2 text-xs text-muted">{SECTIONS.find((s) => s.id === a.section)?.title}</span>
                      </span>
                      <time dateTime={a.updated} className="shrink-0 text-xs tabular-nums text-muted">
                        {formatDateRu(a.updated)}
                      </time>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {books.length ? (
          <section aria-labelledby="books-h">
            <SectionTitle id="books-h" title="Рекомендуемые книги" href="/library" more="Вся библиотека" />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {books.map((b) => (
                <li key={b.href}>
                  <Link href={b.href} className="card card-link group flex h-full flex-col p-5">
                    <span aria-hidden="true" className="mb-4 block h-1 w-10 rounded-full bg-gold" />
                    <span className="serif text-[1.08rem] font-semibold leading-snug text-ink group-hover:text-accent-ink">{b.title}</span>
                    {b.author || b.year ? (
                      <span className="mt-1.5 text-sm text-muted">{[b.author, b.year].filter(Boolean).join(", ")}</span>
                    ) : null}
                    {b.summary ? <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{b.summary}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
