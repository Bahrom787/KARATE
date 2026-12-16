"use client";

import Link from "next/link";
import { Search as SearchIcon, CornerDownLeft } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { getSectionFilters, loadPagefind, searchAll, type SearchHit } from "@/lib/pagefind-client";
import { plural } from "@/lib/format";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "unavailable" }
  | { kind: "done"; hits: SearchHit[]; variants: string[]; query: string };

interface Props {
  initialQuery?: string;
  autoFocus?: boolean;
  /** Компактный вид для диалога Ctrl+K. */
  compact?: boolean;
  onNavigate?: () => void;
  /** Синхронизировать запрос с адресной строкой (?q=) — для страницы /search. */
  syncUrl?: boolean;
}

export function SearchPanel({ initialQuery = "", autoFocus, compact, onNavigate, syncUrl }: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [section, setSection] = useState("");
  const [sections, setSections] = useState<string[]>([]);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [active, setActive] = useState(0);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const seq = useRef(0);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
    let alive = true;
    loadPagefind().then((pf) => {
      if (!alive) return;
      if (!pf) setState((s) => (s.kind === "idle" ? { kind: "unavailable" } : s));
      else if (!compact) getSectionFilters().then((f) => alive && setSections(f));
    });
    return () => {
      alive = false;
    };
  }, [autoFocus, compact]);

  useEffect(() => {
    const q = query.trim();
    if (syncUrl) {
      const url = new URL(window.location.href);
      if (q) url.searchParams.set("q", q);
      else url.searchParams.delete("q");
      window.history.replaceState(null, "", url);
    }
    const id = ++seq.current;
    if (q.length < 2) {
      const t = setTimeout(() => id === seq.current && setState((s) => (s.kind === "unavailable" ? s : { kind: "idle" })), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(async () => {
      setState((s) => (s.kind === "unavailable" ? s : { kind: "loading" }));
      const res = await searchAll(q, { section: section || undefined, limit: compact ? 10 : 30 });
      if (id !== seq.current) return;
      if (!res) setState({ kind: "unavailable" });
      else {
        setActive(0);
        setState({ kind: "done", hits: res.hits, variants: res.variants, query: q });
      }
    }, 180);
    return () => clearTimeout(t);
  }, [query, section, compact, syncUrl]);

  const hits = state.kind === "done" ? state.hits : [];

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!hits.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter") {
      const h = hits[active];
      if (h) {
        e.preventDefault();
        document.getElementById(`${listId}-${active}`)?.querySelector("a")?.click();
      }
    }
  };

  return (
    <div className="flex min-h-0 flex-col">
      <div className={`flex items-center gap-3 ${compact ? "border-b border-line px-4 py-3" : "card px-4 py-3"}`}>
        <SearchIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" strokeWidth={1.6} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ката, мастер, термин… например, Хэйан или 極真"
          aria-label="Поиск по энциклопедии"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls={listId}
          aria-activedescendant={hits.length ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-[1.05rem] outline-none placeholder:text-muted/80"
        />
        {compact ? <kbd className="kbd hidden sm:inline-flex">Esc</kbd> : null}
      </div>

      {!compact && sections.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Фильтр по разделу">
          {["", ...sections].map((s) => (
            <button
              key={s || "all"}
              type="button"
              onClick={() => setSection(s)}
              aria-pressed={section === s}
              className={`chip ${section === s ? "chip-on" : ""}`}
            >
              {s || "Все разделы"}
            </button>
          ))}
        </div>
      ) : null}

      <div className={compact ? "max-h-[60vh] overflow-y-auto px-2 py-2" : "mt-5"} aria-live="polite">
        {state.kind === "unavailable" ? (
          <p className="px-3 py-6 text-sm text-muted">
            Поисковый индекс ещё не собран. Он создаётся командой <code>npm run build</code> (Pagefind) и в режиме
            разработки недоступен.
          </p>
        ) : state.kind === "loading" ? (
          <p className="px-3 py-6 text-sm text-muted">Ищем…</p>
        ) : state.kind === "done" ? (
          <>
            <p className="px-3 pb-2 text-xs text-muted">
              {state.hits.length
                ? `${state.hits.length} ${plural(state.hits.length, ["результат", "результата", "результатов"])}`
                : "Ничего не найдено. Попробуйте другое написание или японское название."}
              {state.variants.length ? ` · учтены варианты: ${state.variants.slice(0, 4).join(", ")}${state.variants.length > 4 ? "…" : ""}` : ""}
            </p>
            <ul id={listId} role="listbox" aria-label="Результаты поиска" className="space-y-1">
              {state.hits.map((h, i) => (
                <li key={h.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                  <Link
                    href={h.url}
                    onClick={onNavigate}
                    onMouseEnter={() => setActive(i)}
                    className={`block rounded-xl px-3 py-2.5 transition-colors ${
                      i === active ? "bg-[color-mix(in_oklab,var(--ink)_7%,transparent)]" : ""
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="serif font-semibold text-ink">{h.title}</span>
                      {i === active && compact ? <CornerDownLeft aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted" /> : null}
                    </span>
                    {h.section ? <span className="eyebrow mt-0.5 block !text-[0.65rem]">{h.section}</span> : null}
                    <span
                      className="search-excerpt mt-1 line-clamp-2 block text-sm text-muted"
                      dangerouslySetInnerHTML={{ __html: h.excerpt }}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : compact ? (
          <p className="px-3 py-6 text-sm text-muted">
            Поиск понимает разные написания: Шотокан, Сётокан, Shotokan, 松濤館 — одно и то же.
          </p>
        ) : null}
      </div>
    </div>
  );
}
