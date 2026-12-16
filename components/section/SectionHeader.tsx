import type { SectionInfo } from "@/types/content";
import { SectionIcon } from "@/components/ui/SectionIcon";
import { Breadcrumbs } from "@/components/article/Breadcrumbs";

export function SectionHeader({ info, count, children }: { info: SectionInfo; count?: number; children?: React.ReactNode }) {
  return (
    <header className="border-b border-line pb-10">
      <Breadcrumbs items={[{ href: "/", label: "Главная" }, { label: info.title }]} />
      <div className="mt-8 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <SectionIcon name={info.icon} className="h-3.5 w-3.5" />
            Раздел энциклопедии{typeof count === "number" ? ` · ${count}` : ""}
          </p>
          <h1 className="serif mt-3 text-[2.4rem] font-semibold leading-tight tracking-[-0.01em] sm:text-[3rem]" data-pagefind-meta="title">
            {info.title}
          </h1>
          <p className="mt-3 max-w-[60ch] text-[1.05rem] leading-relaxed text-ink-soft">{info.description}</p>
          {children}
        </div>
        {info.titleJa ? (
          <p lang="ja" aria-hidden="true" className="jp hidden select-none text-[4.5rem] leading-none text-[color-mix(in_oklab,var(--ink)_14%,transparent)] md:block [writing-mode:vertical-rl]">
            {info.titleJa}
          </p>
        ) : null}
      </div>
    </header>
  );
}
