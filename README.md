# 空手道 — KARATE-DO

Русскоязычная энциклопедия двух стилей японского каратэ — **Shotokan** (松濤館) и
**Kyokushinkai** (極真会): история, ката, бункай, кихон, кумитэ, стойки, мастера,
философия, терминология, организации, правила, библиотека, хронология.

Это библиотека для ежедневного чтения: без регистрации, рейтингов, тестов,
игр, ИИ и социальных функций. Главное — достоверность: каждое утверждение
сопровождается ссылкой на источник, легенды и спорные сведения помечены.

## Стек

- **Next.js 16** (App Router) со статическим экспортом (`output: "export"`), **React 19**, **TypeScript**.
- **Tailwind CSS v4** (`@tailwindcss/postcss`) и `@tailwindcss/typography` — оформление статей.
- **MDX** (`@mdx-js/mdx`, `remark-gfm`, `rehype-slug`) — статьи компилируются при сборке.
- **Pagefind** — полнотекстовый поиск в браузере, индекс строится после сборки.
- Шрифты: Inter (`next/font`), Noto Serif JP и Noto Sans JP (подмножества символов, `scripts/build-fonts.mjs`).
- Иконки — `lucide-react`. Тяжёлых клиентских библиотек нет; интерактивны только мелкие компоненты.

## Структура

```
app/            маршруты: главная, /[section], /[section]/[slug], /terminology,
                /timeline, /sources, /favorites, /search, /about, sitemap, robots
components/     компоненты интерфейса (шапка, статья, поиск, словарь, главная)
content/        статьи MDX: content/<раздел>/<slug>.mdx и _index.mdx — вступление раздела
  history/ shotokan/ kyokushinkai/ kata/ bunkai/ kihon/ kumite/ stances/
  terminology/ masters/ belts/ philosophy/ organizations/ rules/ archive/
  library/ films/ comparison/ uzbekistan/
data/           справочные данные: data/terminology/*.json, data/timeline.json
public/         статические файлы: иконки, og.png, manifest.webmanifest, sw.js
lib/            загрузка контента, MDX, разделы, синонимы поиска, утилиты
types/          типы TypeScript (схема frontmatter и данных)
scripts/        проверки и генераторы (контент, ссылки, реестр, шрифты, иконки)
tests/          тесты node:test и фикстуры (tests/fixtures/)
docs/           руководство по контенту, план slug-ов, реестр, лицензии библиотек
CLAUDE.md       постоянные инструкции по разработке
README.md       этот файл
package.json
```

## Команды

```bash
npm run dev            # разработка (сначала подготавливает шрифты)
npm run build          # проверка контента + шрифты + next build + индекс Pagefind → out/
npm run start          # раздача готового out/ (npx serve)
npm run content:check  # frontmatter, <Ref n>, <Callout>, компиляция MDX
npm run sources:check  # структура источников: статьи, хронология, словарь
npm run links:check    # битые внутренние ссылки и якоря (после сборки)
npm run registry       # реестр материалов docs/REGISTRY.md
npm run lint           # ESLint (eslint-config-next: core-web-vitals + typescript)
npm run typecheck      # tsc --noEmit
npm test               # тесты: синонимы поиска, проверка контента, реестр, ссылки
npm run fonts          # пересобрать подмножества японских шрифтов
npm run icons          # пересобрать PNG-иконки (только node:zlib)
```

Эти же проверки запускает GitHub Actions (`.github/workflows/ci.yml`) на каждый
pull request и push в `main`: lint, типы, тесты, источники, сборка, внутренние ссылки.

Поиск работает только после `npm run build`: индекс `/pagefind/` создаётся
по готовым HTML-страницам. В режиме `dev` поиск сообщает, что индекс не собран.

Переменные окружения:

- `NEXT_PUBLIC_SITE_URL` — адрес сайта для canonical, Open Graph, sitemap и
  JSON-LD (по умолчанию `https://karate-encyclopedia.example`). Пример:
  `NEXT_PUBLIC_SITE_URL=https://karate.example.org npm run build`.
- `CONTENT_DIR`, `DATA_DIR` — другие папки контента и данных (используются для
  проверки сборки на фикстурах: `CONTENT_DIR=tests/fixtures/content DATA_DIR=tests/fixtures/data npx next build`).

## Как добавить статью

1. Прочитайте [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md) — схема frontmatter,
   правила достоверности, компоненты `<Ref n={1} />` и `<Callout type="…">`.
2. Выберите slug из [`docs/SLUGS.md`](docs/SLUGS.md) и создайте
   `content/<раздел>/<slug>.mdx`.
3. Проверьте: `npm run content:check` и `npm run sources:check`, затем `npm run build` и `npm run links:check`.
4. Обновите реестр: `npm run registry` → `docs/REGISTRY.md`.

Термины словаря добавляются в `data/terminology/*.json`, события хронологии — в
`data/timeline.json` (формат — в `types/content.ts`). Варианты написания для
поиска (Шотокан / Сётокан / Shotokan / 松濤館 …) — в `lib/search-synonyms.ts`.

## Возможности

- Статья как страница книги: ширина строки ~68 знаков, крупный кегль, оглавление
  с подсветкой текущего раздела, карточка (infobox), сноски `[n]` с обратными
  ссылками, выноски «легенда», «спорные сведения», «требует проверки».
- Панель чтения: размер шрифта, шрифт с засечками / без, тема, режим чтения,
  избранное, печать (отдельные стили печати со ссылками источников).
- Светлая («бумага васи») и тёмная темы без мигания при загрузке.
- Поиск по Ctrl/⌘+K и на странице `/search` с учётом вариантов написания.
- Офлайн: service worker кэширует посещённые страницы; «В избранное» сохраняет
  статью для чтения без интернета.
- SEO: canonical, Open Graph, sitemap.xml, robots.txt, JSON-LD (WebSite с
  SearchAction, Article, Person, Organization, BreadcrumbList).

## Развёртывание

`npm run build` создаёт полностью статический сайт в `out/` — его можно
разместить на любом статическом хостинге (Netlify, Vercel, Cloudflare Pages,
GitHub Pages, nginx). Страницы экспортируются как `/<раздел>/<slug>.html`, а
ссылки ведут на адреса без `.html` (`trailingSlash: false`), поэтому хостинг
должен отдавать `x.html` по адресу `/x` (так делают перечисленные сервисы; для
nginx — `try_files $uri $uri.html $uri/ =404;`). Страница 404 — `out/404.html`.

## Лицензии и авторское право

- Тексты статей — оригинальные; цитаты — короткие, в кавычках, со ссылкой.
- Изображения — только в общественном достоянии или под свободными лицензиями,
  с автором, лицензией и ссылкой на страницу файла.
- Тексты книг, обложки и фото, защищённые авторским правом, не публикуются.
- Шрифты Inter, Noto Serif JP, Noto Sans JP — SIL OFL 1.1; иконки lucide — ISC.
- Проверка внешних библиотек (liquid-glass-js, shadergradient, liquid-logo,
  ruflo) — [`docs/EXTERNAL_LIBRARIES.md`](docs/EXTERNAL_LIBRARIES.md).
