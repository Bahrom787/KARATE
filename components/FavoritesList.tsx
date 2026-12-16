"use client";

import Link from "next/link";
import { Trash2, WifiOff } from "lucide-react";
import { useFavorites } from "@/lib/client-store";
import { formatDateRu } from "@/lib/format";

export function FavoritesList() {
  const { list, remove } = useFavorites();
  if (!list.length) {
    return (
      <div className="card px-6 py-10 text-center">
        <p className="serif text-lg text-ink">Здесь пока пусто</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Откройте статью и нажмите значок закладки на панели чтения. Статья сохранится в этом браузере и будет
          доступна без интернета.
        </p>
      </div>
    );
  }
  return (
    <ul>
      {list.map((f) => (
        <li key={f.href} className="flex items-start gap-4 border-b border-line py-4">
          <Link href={f.href} className="group min-w-0 flex-1">
            {f.sectionTitle ? <span className="eyebrow !text-[0.62rem]">{f.sectionTitle}</span> : null}
            <span className="serif block text-[1.12rem] font-semibold text-ink group-hover:text-accent-ink">{f.title}</span>
            {f.summary ? <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{f.summary}</span> : null}
            <span className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <WifiOff aria-hidden="true" className="h-3 w-3" /> сохранено {formatDateRu(f.addedAt.slice(0, 10))}
            </span>
          </Link>
          <button type="button" className="icon-btn" onClick={() => remove(f.href)} aria-label={`Удалить «${f.title}» из избранного`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
