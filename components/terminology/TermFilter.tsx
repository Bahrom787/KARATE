"use client";

import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { normalizeForMatch } from "@/lib/search-synonyms";
import { plural } from "@/lib/format";

/**
 * Фильтр словаря. Сам список терминов отрисован на сервере (TermList), здесь
 * только скрываем/показываем строки — данные словаря не дублируются в JS.
 */
export function TermFilter({ total, categories, letters, listId }: { total: number; categories: string[]; letters: string[]; listId: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [count, setCount] = useState(total);
  const hay = useRef<Map<Element, string> | null>(null);

  const apply = (query: string, category: string) => {
    const root = document.getElementById(listId);
    if (!root) return;
    const rows = root.querySelectorAll<HTMLElement>("[data-term]");
    if (!hay.current) {
      hay.current = new Map();
      rows.forEach((el) => hay.current!.set(el, normalizeForMatch(el.textContent ?? "")));
    }
    const nq = normalizeForMatch(query);
    const raw = query.trim();
    let n = 0;
    rows.forEach((el) => {
      const ok = (!category || el.dataset.cat === category) && (!nq || hay.current!.get(el)!.includes(nq) || (raw && (el.textContent ?? "").includes(raw)));
      el.hidden = !ok;
      if (ok) n++;
    });
    const filtering = !!(nq || category);
    root.querySelectorAll<HTMLElement>("[data-letter]").forEach((el) => (el.hidden = filtering));
    setCount(n);
  };

  return (
    <div className="no-print glass sticky top-[4.4rem] z-20 -mx-2 mb-8 rounded-2xl px-2 py-3" data-pagefind-ignore="all">
      <div className="flex items-center gap-3 rounded-xl border border-line bg-[var(--surface)] px-3 py-2">
        <Search aria-hidden="true" className="h-4 w-4 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            apply(e.target.value, cat);
          }}
          placeholder="Фильтр: кандзи, ромадзи, русское написание или перевод"
          aria-label="Фильтр терминов"
          aria-controls={listId}
          className="min-w-0 flex-1 bg-transparent text-[0.98rem] outline-none placeholder:text-muted/80"
        />
        <span className="shrink-0 text-xs tabular-nums text-muted" aria-live="polite">
          {count} {plural(count, ["термин", "термина", "терминов"])}
        </span>
      </div>
      {categories.length > 1 ? (
        <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Категории">
          {["", ...categories].map((c) => (
            <button
              key={c || "all"}
              type="button"
              className="chip"
              aria-pressed={cat === c}
              onClick={() => {
                setCat(c);
                apply(q, c);
              }}
            >
              {c || "Все"}
            </button>
          ))}
        </div>
      ) : null}
      <nav aria-label="Алфавитный указатель" className="mt-2 flex flex-wrap gap-1 text-xs text-muted">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="inline-flex h-7 min-w-7 items-center justify-center rounded hover:text-accent-ink">
            {l}
          </a>
        ))}
      </nav>
      {count === 0 ? <p className="mt-3 text-center text-sm text-muted">Ничего не найдено.</p> : null}
    </div>
  );
}
