import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/article/Breadcrumbs";
import { FavoritesList } from "@/components/FavoritesList";

export const metadata: Metadata = {
  title: "Избранное",
  description: "Статьи, сохранённые в этом браузере для чтения, в том числе без интернета.",
  alternates: { canonical: "/favorites" },
  robots: { index: false },
};

export default function FavoritesPage() {
  return (
    <main className="mx-auto max-w-[52rem] px-5 pb-10 pt-8 sm:px-8">
      <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: "Избранное" }]} />
      <h1 className="serif mt-8 text-[2.4rem] font-semibold">Избранное</h1>
      <p className="mt-3 max-w-[60ch] leading-relaxed text-ink-soft">
        Список хранится только в этом браузере (localStorage) и никуда не отправляется. Сохранённые статьи открываются
        без подключения к интернету.
      </p>
      <div className="mt-10">
        <FavoritesList />
      </div>
    </main>
  );
}
