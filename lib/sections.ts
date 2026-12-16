import type { SectionInfo } from "@/types/content";

// Метаданные разделов: русские и японские названия, описания, иконки, порядок.
// icon — ключ из components/ui/SectionIcon.tsx.
const RAW: Omit<SectionInfo, "href" | "kind" | "order">[] = [
  { id: "history", title: "Общая история", titleJa: "歴史", description: "Окинава, Рюкю, тодэ и путь каратэ в Японию и мир.", icon: "landmark" },
  { id: "shotokan", title: "Shotokan", titleJa: "松濤館", description: "Стиль Гитина Фунакоси: история, школы, традиции и программа.", icon: "wave" },
  { id: "kyokushinkai", title: "Kyokushinkai", titleJa: "極真会", description: "Стиль Масутацу Оямы: полноконтактное каратэ и его организации.", icon: "circle" },
  { id: "kata", title: "Энциклопедия ката", titleJa: "型", description: "Формы Shotokan и Kyokushin: происхождение, названия, различия школ.", icon: "footprints" },
  { id: "bunkai", title: "Бункай", titleJa: "分解", description: "Толкование движений ката — справочно и в историческом контексте.", icon: "split" },
  { id: "kihon", title: "Кихон", titleJa: "基本", description: "Базовая техника: удары, блоки, перемещения.", icon: "hand" },
  { id: "kumite", title: "Кумитэ", titleJa: "組手", description: "Виды поединков — от гохон-кумитэ до нокдауна.", icon: "swords" },
  { id: "stances", title: "Стойки", titleJa: "立ち方", description: "Дачи: устройство стоек и их названия.", icon: "stance" },
  { id: "terminology", title: "Терминология", titleJa: "用語", description: "Словарь японских терминов с кандзи, чтением и переводом.", icon: "languages" },
  { id: "masters", title: "Великие мастера", titleJa: "師範", description: "Биографии основателей, учителей и чемпионов.", icon: "user" },
  { id: "belts", title: "Пояса и степени", titleJa: "段級", description: "Система кю и дан, цвета поясов, аттестация.", icon: "belt" },
  { id: "philosophy", title: "Философия", titleJa: "道", description: "Будо, додзё-кун, нидзю-кун и понятия пути.", icon: "brush" },
  { id: "organizations", title: "Организации и федерации", titleJa: "団体", description: "JKA, WKF, IKO и другие объединения.", icon: "building" },
  { id: "rules", title: "Правила соревнований", titleJa: "競技規則", description: "Регламенты WKF, JKA и нокдаун-каратэ с указанием редакций.", icon: "scale" },
  { id: "archive", title: "Исторический архив", titleJa: "資料", description: "Документы, ранние правила, интервью и публикации.", icon: "archive" },
  { id: "library", title: "Электронная библиотека", titleJa: "図書館", description: "Книги мастеров и исследователей с выходными данными.", icon: "book" },
  { id: "films", title: "Документальные фильмы", titleJa: "映像", description: "Документальное кино и хроника о каратэ.", icon: "film" },
  { id: "comparison", title: "Сравнение стилей", titleJa: "比較", description: "Shotokan и Kyokushinkai: общее и различия.", icon: "columns" },
  { id: "uzbekistan", title: "Каратэ в Узбекистане", titleJa: "ウズベキスタン", description: "История, федерации и спортсмены Узбекистана.", icon: "map" },
  { id: "sources", title: "Источники и литература", titleJa: "文献", description: "Сводная библиография всех статей энциклопедии.", icon: "library" },
  { id: "timeline", title: "Хронология", titleJa: "年表", description: "Ключевые даты истории каратэ с пометками о достоверности.", icon: "clock" },
];

/** Разделы, у которых есть отдельные страницы, а не MDX-индекс. */
export const SPECIAL_SECTIONS = new Set(["sources", "timeline"]);
/** Разделы с собственной папкой в app/, которые не генерируются через app/[section]. */
export const DEDICATED_ROUTE_SECTIONS = new Set(["terminology", "sources", "timeline"]);

export const SECTIONS: SectionInfo[] = RAW.map((s, i) => ({
  ...s,
  order: i,
  kind: SPECIAL_SECTIONS.has(s.id) ? "special" : "content",
  href: `/${s.id}`,
}));

const BY_ID = new Map(SECTIONS.map((s) => [s.id, s]));

export function getSectionInfo(id: string): SectionInfo | undefined {
  return BY_ID.get(id);
}

/** Разделы, статьи которых лежат в content/<id>. */
export const CONTENT_SECTION_IDS = SECTIONS.filter((s) => s.kind === "content").map((s) => s.id);

/** Пункты основной навигации в шапке. */
export const MAIN_NAV: { href: string; label: string }[] = [
  { href: "/", label: "Главная" },
  { href: "/history", label: "История" },
  { href: "/shotokan", label: "Shotokan" },
  { href: "/kyokushinkai", label: "Kyokushinkai" },
  { href: "/kata", label: "Ката" },
  { href: "/masters", label: "Мастера" },
  { href: "/philosophy", label: "Философия" },
  { href: "/terminology", label: "Термины" },
];
