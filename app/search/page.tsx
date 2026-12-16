import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/article/Breadcrumbs";
import { SearchPanel } from "@/components/search/SearchPanel";
import { SearchPageClient } from "@/components/search/SearchPageClient";

export const metadata: Metadata = {
  title: "Поиск",
  description: "Полнотекстовый поиск по энциклопедии с учётом разных написаний японских названий.",
  alternates: { canonical: "/search" },
};

export default function SearchPage() {
  return (
    <main className="mx-auto max-w-[52rem] px-5 pb-10 pt-8 sm:px-8">
      <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Поиск" }]} />
      <h1 className="serif mb-3 mt-8 text-[2.4rem] font-semibold">Поиск</h1>
      <p className="mb-8 max-w-[62ch] text-ink-soft">
        Ищите по-русски, латиницей или иероглифами: «Шотокан», «Сётокан», «Shotokan» и «松濤館» дают одинаковый
        результат. Поиск работает в браузере, без серверов.
      </p>
      <Suspense fallback={<SearchPanel />}>
        <SearchPageClient />
      </Suspense>
    </main>
  );
}
