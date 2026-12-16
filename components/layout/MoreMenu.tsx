"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface NavSection {
  href: string;
  title: string;
  titleJa?: string;
}

export function MoreMenu({ sections }: { sections: NavSection[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[0.86rem] text-muted hover:text-ink"
        aria-expanded={open}
        aria-controls="more-menu"
        onClick={() => setOpen((v) => !v)}
      >
        Ещё
        <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <div
          id="more-menu"
          className="glass fade-in absolute right-0 top-[calc(100%+10px)] w-[min(92vw,560px)] rounded-2xl p-2"
        >
          <ul className="grid grid-cols-2 gap-0.5">
            {sections.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-sm hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)]"
                >
                  <span>{s.title}</span>
                  {s.titleJa ? <span className="jp text-xs text-muted">{s.titleJa}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
