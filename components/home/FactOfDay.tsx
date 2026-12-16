"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { formatDateRu } from "@/lib/format";
import { dayNumber } from "@/lib/day";

export interface Fact {
  year: number;
  date?: string;
  title: string;
  text: string;
  href?: string;
  linkTitle?: string;
}


const noop = () => () => {};

/** «Исторический факт дня»: при сборке выбирается по дате сборки, в браузере — по сегодняшней дате. */
export function FactOfDay({ facts, buildDay }: { facts: Fact[]; buildDay: number }) {
  const today = useSyncExternalStore(noop, () => dayNumber(new Date()), () => buildDay);
  if (!facts.length) return null;
  const f = facts[today % facts.length];
  return (
    <figure key={today} className="fade-in">
      <p className="flex items-baseline gap-3">
        <span className="serif text-[3.2rem] font-semibold leading-none tabular-nums text-ink">{f.year}</span>
        {f.date ? <span className="text-sm text-muted">{formatDateRu(f.date)}</span> : null}
      </p>
      <blockquote className="mt-4">
        <p className="serif text-[1.25rem] font-semibold leading-snug text-ink">{f.title}</p>
        <p className="mt-2 leading-relaxed text-ink-soft">{f.text}</p>
      </blockquote>
      <figcaption className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {f.href ? (
          <Link className="link" href={f.href}>
            {f.linkTitle ?? "Подробнее"}
          </Link>
        ) : null}
        <Link className="link" href="/timeline">
          Вся хронология
        </Link>
      </figcaption>
    </figure>
  );
}
