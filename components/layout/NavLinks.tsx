"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname() ?? "/";
  return (
    <ul className="flex items-center gap-0.5">
      {items.map((it) => {
        const active = isActive(pathname, it.href);
        return (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={active ? "page" : undefined}
              className={`relative rounded-lg px-2.5 py-1.5 text-[0.86rem] transition-colors ${
                active ? "text-ink font-medium" : "text-muted hover:text-ink"
              }`}
            >
              {it.label}
              {active ? <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-[3px] h-[2px] rounded-full bg-accent" /> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
