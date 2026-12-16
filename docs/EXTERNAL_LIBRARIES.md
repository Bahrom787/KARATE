# Внешние библиотеки: проверка лицензий и решение об использовании

Проверено 2026-12-16 по страницам репозиториев на GitHub (README и файл LICENSE).
Критерии: лицензия допускает использование в проекте **и** библиотека не мешает
цели Lighthouse Performance ≥ 95 (статический сайт, минимум JavaScript).

| Репозиторий | Лицензия | Технология / зависимости | Используется? | Причина |
| --- | --- | --- | --- | --- |
| [dashersw/liquid-glass-js](https://github.com/dashersw/liquid-glass-js) | MIT (файл LICENSE) | WebGL 2.0 + html2canvas 1.4.1 (подгружается с CDN) для снимка страницы под «стеклом» | **Нет** | Снимок страницы через html2canvas и WebGL на каждом кадре — тяжело для мобильных и бьёт по INP/TBT; загрузка с CDN противоречит офлайн-режиму. Эффект «жидкого стекла» реализован на CSS: `backdrop-filter: blur() saturate()`, полупрозрачный фон, светлая внутренняя кромка и блик (`.glass` в `app/globals.css`). |
| [ruucm/shadergradient](https://github.com/ruucm/shadergradient) | MIT («MIT © ruucm, stone-skipper») | three.js, @react-three/fiber, three-stdlib, camera-controls | **Нет** | three.js + R3F — сотни килобайт JS и WebGL-контекст ради фона; несовместимо с целью 95+. Вместо него — собственный градиент на canvas 2D (`components/home/HeroGradient.tsx`): холст 96×54 px, растянутый и размытый CSS, запуск в idle-время, пауза вне экрана и на скрытой вкладке, статичный кадр при `prefers-reduced-motion`. |
| [collidingScopes/liquid-logo](https://github.com/collidingScopes/liquid-logo) | MIT (файл LICENSE.txt; README прямо разрешает коммерческое использование) | WebGL + GLSL-шейдеры, canvas | **Нет** | Шейдерный «жидкий» логотип — лишний WebGL-контекст в шапке каждой страницы. Логотип — собственный SVG-знак (энсо + 空) с лёгким CSS-эффектом при наведении (`components/layout/Logo.tsx`). |
| [ruvnet/ruflo](https://github.com/ruvnet/ruflo) | MIT (файл LICENSE, «MIT — RuvNet») | Не UI-библиотека: «agent meta-harness» — оркестрация ИИ-агентов для Claude Code и Codex | **Нет** | Не относится к интерфейсу сайта; кроме того, проект по требованиям владельца не содержит функций ИИ. |

Итог: ни одна из четырёх библиотек не включена в зависимости. Лицензии всех
четырёх (MIT) позволили бы их использовать с сохранением уведомления об авторском
праве, но каждая противоречит требованиям производительности или назначению сайта.

## Шрифты

- Inter — SIL Open Font License 1.1, подключается через `next/font/google`
  (файлы хранятся вместе с сайтом).
- Noto Serif JP, Noto Sans JP — SIL Open Font License 1.1. Подмножества
  символов скачиваются скриптом `scripts/build-fonts.mjs` и хостятся вместе с
  сайтом (`public/fonts/`). OFL разрешает распространять подмножества шрифтов.

## Иконки

- lucide-react — ISC License (уже в зависимостях проекта).
