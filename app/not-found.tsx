import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Страница не найдена", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-[44rem] flex-col items-center px-5 py-24 text-center">
      <p lang="ja" aria-hidden="true" className="jp text-[5rem] leading-none text-[color-mix(in_oklab,var(--ink)_18%,transparent)]">
        無
      </p>
      <h1 className="serif mt-6 text-3xl font-semibold">Страница не найдена</h1>
      <p className="mt-3 text-ink-soft">
        Возможно, статья ещё готовится или адрес изменился. Попробуйте поиск или вернитесь на главную.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="chip">На главную</Link>
        <Link href="/search" className="chip">Поиск</Link>
      </div>
    </main>
  );
}
