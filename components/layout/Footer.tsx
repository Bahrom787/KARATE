import Link from "next/link";
import { SECTIONS } from "@/lib/sections";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer mt-24 border-t border-line" data-pagefind-ignore="all">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.1fr_2fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <div>
              <p className="jp text-lg font-semibold tracking-[0.12em]">空手道</p>
              <p className="text-xs tracking-[0.25em] text-muted">KARATE-DO</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Энциклопедия Shotokan и Kyokushinkai. Факты — со ссылками на источники, степень проверки указана у каждой статьи; легенды и спорные
            сведения отмечены отдельно.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li><Link className="link" href="/about">О проекте</Link></li>
            <li><Link className="link" href="/sources">Источники</Link></li>
            <li><Link className="link" href="/favorites">Избранное</Link></li>
            <li><Link className="link" href="/search">Поиск</Link></li>
          </ul>
        </div>
        <nav aria-label="Разделы энциклопедии">
          <p className="eyebrow mb-4">Разделы</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <Link href={s.href} className="text-ink-soft hover:text-accent-ink">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[84rem] flex-col gap-2 px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Тексты — оригинальные; изображения — с указанием лицензии.</p>
          <p>Справочный ресурс. Практика каратэ — только под руководством квалифицированного тренера.</p>
        </div>
      </div>
    </footer>
  );
}
