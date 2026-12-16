import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import type { Source } from "@/types/content";
import { Callout } from "./Callout";

/**
 * Компоненты, доступные в MDX без импорта: <Ref n={1} />, <Callout type="…">.
 * Фабрика создаётся заново для каждой статьи: счётчик ссылок нужен для
 * уникальных id (ref-1, ref-1-2 …) и обратных ссылок из списка источников.
 */
export function createMdxComponents(sources: Source[]) {
  const counts = new Map<number, number>();

  function Ref({ n }: { n: number | string }) {
    const num = Number(n);
    const k = (counts.get(num) ?? 0) + 1;
    counts.set(num, k);
    const src = sources[num - 1];
    const id = k === 1 ? `ref-${num}` : `ref-${num}-${k}`;
    const title = src ? [src.author, src.title, src.year].filter(Boolean).join(", ") : `Источник ${num}`;
    return (
      <sup className="ref" id={id}>
        <a href={`#source-${num}`} title={title} aria-label={`Источник ${num}: ${title}`} data-pagefind-ignore="">
          [{num}]
        </a>
      </sup>
    );
  }

  function A({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) {
    if (href.startsWith("/") && !href.startsWith("//")) {
      return (
        <Link href={href} {...rest}>
          {children}
        </Link>
      );
    }
    if (/^https?:\/\//.test(href)) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
          {children}
        </a>
      );
    }
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }

  function Table(props: ComponentPropsWithoutRef<"table">) {
    return (
      <div className="table-wrap" role="region" aria-label="Таблица" tabIndex={0}>
        <table {...props} />
      </div>
    );
  }

  function Img({ alt = "", ...props }: ComponentPropsWithoutRef<"img">) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt} loading="lazy" decoding="async" {...props} />;
  }

  return { Ref, Callout, a: A, table: Table, img: Img };
}
