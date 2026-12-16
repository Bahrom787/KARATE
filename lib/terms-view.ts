import { resolveRef } from "@/lib/content";
import { termHref } from "@/lib/data";
import type { Term } from "@/types/content";
import type { TermView } from "@/components/terminology/TermList";

/** Готовит термины к выводу: названия связанных терминов и статей с адресами. */
export function toTermViews(terms: Term[], all: Term[]): TermView[] {
  const byId = new Map(all.map((t) => [t.id, t]));
  return terms.map((t) => ({
    ...t,
    relatedTitles: (t.related ?? [])
      .map((id) => byId.get(id))
      .filter((x): x is Term => !!x)
      .map((r) => ({ id: r.id, label: r.ru || r.romaji, href: termHref(r) })),
    linkTitles: (t.links ?? [])
      .map(resolveRef)
      .filter((x): x is NonNullable<typeof x> => !!x)
      .map((a) => ({ href: a.href, title: a.title })),
  }));
}
