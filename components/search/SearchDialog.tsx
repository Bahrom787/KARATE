"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

// Панель поиска (и словарь синонимов) загружается только при открытии диалога.
const SearchPanel = dynamic(() => import("./SearchPanel").then((m) => m.SearchPanel), {
  ssr: false,
  loading: () => <p className="px-4 py-6 text-sm text-muted">Загрузка поиска…</p>,
});

/** Кнопка поиска в шапке + диалог по Ctrl/⌘+K. */
export function SearchDialog() {
  const dlg = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = useCallback(() => {
    setOpen(true);
    dlg.current?.showModal();
  }, []);
  const hide = useCallback(() => dlg.current?.close(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dlg.current?.open) hide();
        else show();
      } else if (e.key === "/" && !dlg.current?.open) {
        const t = e.target as HTMLElement;
        if (!/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.isContentEditable) {
          e.preventDefault();
          show();
        }
      }
    };
    const onOpen = () => show();
    window.addEventListener("keydown", onKey);
    window.addEventListener("karate:open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("karate:open-search", onOpen);
    };
  }, [show, hide]);

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="flex h-9 items-center gap-2 rounded-xl border border-line bg-[color-mix(in_oklab,var(--surface)_55%,transparent)] px-2.5 text-sm text-muted transition-colors hover:text-ink sm:w-52 sm:px-3"
        aria-label="Поиск (Ctrl+K)"
        aria-haspopup="dialog"
      >
        <Search aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
        <span className="hidden sm:inline">Поиск</span>
        <kbd className="kbd ml-auto hidden sm:inline-flex">Ctrl K</kbd>
      </button>
      <dialog
        ref={dlg}
        aria-label="Поиск по энциклопедии"
        className="search-dialog m-0 mx-auto mt-[10vh] w-[min(94vw,680px)] max-w-none bg-transparent p-0 backdrop:bg-black/35 backdrop:backdrop-blur-[3px]"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dlg.current) hide();
        }}
      >
        <div className="glass overflow-hidden rounded-2xl text-ink">
          {open ? <SearchPanel compact autoFocus onNavigate={hide} /> : null}
        </div>
      </dialog>
    </>
  );
}
