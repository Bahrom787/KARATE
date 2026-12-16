"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { NavSection } from "./MoreMenu";

export function MobileMenu({ main, sections }: { main: { href: string; label: string }[]; sections: NavSection[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dlg.current?.close();
  }, [pathname]);

  return (
    <>
      <button type="button" className="icon-btn lg:hidden" aria-label="Открыть меню" onClick={() => dlg.current?.showModal()}>
        <Menu aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
      </button>
      <dialog
        ref={dlg}
        aria-label="Меню"
        className="mobile-menu m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-3 backdrop:bg-black/40 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current?.close();
        }}
      >
        <div className="glass ml-auto flex h-full w-full max-w-sm flex-col overflow-y-auto rounded-2xl p-4 text-ink">
          <div className="mb-3 flex items-center justify-between">
            <span className="eyebrow">Разделы</span>
            <button type="button" className="icon-btn" aria-label="Закрыть меню" onClick={() => dlg.current?.close()}>
              <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>
          <nav aria-label="Мобильная навигация">
            <ul className="mb-4 grid grid-cols-2 gap-1">
              {main.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="block rounded-lg px-3 py-2 text-[0.95rem] font-medium hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)]">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hairline mb-3" />
            <ul className="space-y-0.5">
              {sections.map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    className="flex items-baseline justify-between rounded-lg px-3 py-2 text-sm hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)]"
                  >
                    <span>{s.title}</span>
                    {s.titleJa ? <span className="jp text-xs text-muted">{s.titleJa}</span> : null}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/favorites" className="block rounded-lg px-3 py-2 text-sm hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)]">
                  Избранное
                </Link>
              </li>
              <li>
                <Link href="/about" className="block rounded-lg px-3 py-2 text-sm hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)]">
                  О проекте
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
