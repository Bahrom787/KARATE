"use client";

import { ListTree } from "lucide-react";
import { useEffect, useState } from "react";
import type { TocItem } from "@/types/content";

function TocList({ items, active }: { items: TocItem[]; active: string }) {
  return (
    <ol className="toc space-y-0.5 text-[0.84rem] leading-snug">
      {items.map((it) => (
        <li key={it.id}>
          <a
            href={`#${it.id}`}
            data-active={active === it.id}
            className={`block border-l-2 border-transparent py-1 text-muted transition-colors hover:text-ink ${
              it.depth === 3 ? "pl-6 text-[0.8rem]" : "pl-3"
            }`}
          >
            {it.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Оглавление: на десктопе — липкая колонка с подсветкой текущего раздела, на мобильных — раскрывающийся блок. */
export function Toc({ items, variant }: { items: TocItem[]; variant: "sidebar" | "inline" }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    if (variant !== "sidebar" || !items.length) return;
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const firstVisible = els.find((el) => visible.get(el.id));
        if (firstVisible) setActive(firstVisible.id);
        else {
          // Ни один заголовок не виден: берём последний, оставшийся выше экрана.
          const above = els.filter((el) => el.getBoundingClientRect().top < 120);
          if (above.length) setActive(above[above.length - 1].id);
        }
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items, variant]);

  if (!items.length) return null;

  if (variant === "inline") {
    return (
      <details className="card chrome-hide group px-4 py-3 lg:hidden" data-pagefind-ignore="all">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium">
          <ListTree aria-hidden="true" className="h-4 w-4 text-muted" />
          Содержание
          <span className="ml-auto text-xs text-muted group-open:hidden">показать</span>
          <span className="ml-auto hidden text-xs text-muted group-open:inline">скрыть</span>
        </summary>
        <nav aria-label="Содержание статьи" className="mt-3">
          <TocList items={items} active="" />
        </nav>
      </details>
    );
  }

  return (
    <nav aria-label="Содержание статьи" className="chrome-hide sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-8 pr-2" data-pagefind-ignore="all">
      <p className="eyebrow mb-3 flex items-center gap-2">
        <ListTree aria-hidden="true" className="h-3.5 w-3.5" />
        Содержание
      </p>
      <TocList items={items} active={active} />
    </nav>
  );
}
