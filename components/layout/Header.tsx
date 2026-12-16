import { MAIN_NAV, SECTIONS } from "@/lib/sections";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { MoreMenu, type NavSection } from "./MoreMenu";
import { MobileMenu } from "./MobileMenu";
import { SearchDialog } from "@/components/search/SearchDialog";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Header() {
  const sections: NavSection[] = SECTIONS.map((s) => ({ href: s.href, title: s.title, titleJa: s.titleJa }));
  return (
    <header className="site-header sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3" data-pagefind-ignore="all">
      <div className="glass mx-auto flex max-w-[84rem] items-center gap-2 rounded-2xl px-2.5 py-1.5 sm:px-3">
        <Logo />
        <nav aria-label="Основная навигация" className="ml-3 hidden items-center lg:flex">
          <NavLinks items={MAIN_NAV} />
          <MoreMenu sections={sections} />
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <SearchDialog />
          <ThemeToggle />
          <MobileMenu main={MAIN_NAV} sections={sections} />
        </div>
      </div>
    </header>
  );
}
