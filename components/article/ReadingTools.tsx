"use client";

import { Bookmark, BookmarkCheck, Glasses, Minus, Moon, Plus, Printer, Sun, Type } from "lucide-react";
import { useState } from "react";
import {
  SCALE_MAX,
  SCALE_MIN,
  SCALE_STEP,
  useFavorites,
  useReadingFont,
  useReadingMode,
  useReadingScale,
  useTheme,
} from "@/lib/client-store";

interface Props {
  href: string;
  title: string;
  section: string;
  sectionTitle: string;
  summary?: string;
}

/** Панель чтения: размер шрифта, гарнитура, тема, режим чтения, избранное/офлайн, печать. */
export function ReadingTools({ href, title, section, sectionTitle, summary }: Props) {
  const [scale, setScale] = useReadingScale();
  const [font, setFont] = useReadingFont();
  const [theme, setTheme] = useTheme();
  const [reading, setReading] = useReadingMode();
  const fav = useFavorites();
  const saved = fav.has(href);
  const [note, setNote] = useState("");

  const toggleFav = () => {
    const added = fav.toggle({ href, title, section, sectionTitle, summary });
    setNote(added ? "Добавлено в избранное и сохранено для чтения офлайн" : "Удалено из избранного");
  };

  return (
    <div
      className="reading-tools no-print fixed bottom-4 left-1/2 z-30 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0"
      data-pagefind-ignore="all"
    >
      <div role="toolbar" aria-label="Инструменты чтения" className="glass flex items-center gap-0.5 rounded-xl px-1 py-1">
        <button
          type="button"
          className="icon-btn"
          onClick={() => setScale(scale - SCALE_STEP)}
          disabled={scale <= SCALE_MIN + 0.001}
          aria-label="Уменьшить шрифт"
          title="Уменьшить шрифт"
        >
          <Minus aria-hidden="true" className="h-4 w-4" />
          <span className="sr-only">A−</span>
        </button>
        <span className="min-w-[2.6rem] text-center text-xs tabular-nums text-muted" aria-live="polite">
          {Math.round(scale * 100)}%
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setScale(scale + SCALE_STEP)}
          disabled={scale >= SCALE_MAX - 0.001}
          aria-label="Увеличить шрифт"
          title="Увеличить шрифт"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
        </button>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-line-strong" />
        <button
          type="button"
          className="icon-btn"
          onClick={() => setFont(font === "serif" ? "sans" : "serif")}
          aria-pressed={font === "sans"}
          aria-label={font === "serif" ? "Шрифт без засечек" : "Шрифт с засечками"}
          title={font === "serif" ? "Шрифт без засечек" : "Шрифт с засечками"}
        >
          <Type aria-hidden="true" className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
        >
          <Sun aria-hidden="true" className="hidden h-4 w-4 dark:block" />
          <Moon aria-hidden="true" className="block h-4 w-4 dark:hidden" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setReading(!reading);
            window.scrollTo({ top: 0 });
          }}
          aria-pressed={reading}
          aria-label={reading ? "Выйти из режима чтения" : "Режим чтения"}
          title={reading ? "Выйти из режима чтения" : "Режим чтения"}
        >
          <Glasses aria-hidden="true" className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleFav}
          aria-pressed={saved}
          aria-label={saved ? "Убрать из избранного" : "В избранное и офлайн"}
          title={saved ? "Убрать из избранного" : "В избранное — статья сохранится для чтения без интернета"}
        >
          {saved ? <BookmarkCheck aria-hidden="true" className="h-4 w-4" /> : <Bookmark aria-hidden="true" className="h-4 w-4" />}
        </button>
        <button type="button" className="icon-btn" onClick={() => window.print()} aria-label="Печать" title="Печать">
          <Printer aria-hidden="true" className="h-4 w-4" />
        </button>
        <span className="sr-only" role="status">
          {note}
        </span>
      </div>
    </div>
  );
}
