"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/client-store";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useTheme();
  const dark = theme === "dark";
  const label = dark ? "Включить светлую тему" : "Включить тёмную тему";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={`icon-btn ${className}`}
      aria-label={label}
      title={label}
    >
      {/* До гидрации тема неизвестна — показываем обе иконки через CSS. */}
      <Sun aria-hidden="true" className="h-[18px] w-[18px] hidden dark:block" strokeWidth={1.6} />
      <Moon aria-hidden="true" className="h-[18px] w-[18px] block dark:hidden" strokeWidth={1.6} />
    </button>
  );
}
