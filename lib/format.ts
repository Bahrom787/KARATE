import type { ArticleStatus, Source } from "@/types/content";

const MONTHS_NOM = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

/** "2026-12-16" → "16 декабря 2026 г."; "1868" → "1868"; неизвестное — как есть. */
export function formatDateRu(value?: string | number | null): string {
  if (value == null || value === "") return "";
  const s = String(value);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ""} ${m[1]} г.`;
  const ym = /^(\d{4})-(\d{2})$/.exec(s);
  if (ym) return `${MONTHS_NOM[Number(ym[2]) - 1] ?? ""} ${ym[1]} г.`.trim();
  return s;
}

/** Склонение: plural(5, ["статья", "статьи", "статей"]). */
export function plural(n: number, forms: [string, string, string]): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

export const STATUS_LABEL: Record<ArticleStatus, string> = {
  verified: "Проверено",
  partial: "Частично проверено",
  draft: "Черновик",
};

export const STATUS_HINT: Record<ArticleStatus, string> = {
  verified: "Каждое фактическое утверждение статьи подтверждено ссылкой на источник.",
  partial: "Основная часть подтверждена источниками; отдельные места ещё проверяются и отмечены в тексте.",
  draft: "Черновик: материал не прошёл проверку, используйте с осторожностью.",
};

/** Ключ для сравнения источников в сводной библиографии. */
export function sourceKey(s: Source): string {
  if (s.url) return s.url.replace(/^https?:\/\/(www\.)?/, "").replace(/[#?].*$/, "").replace(/\/+$/, "").toLowerCase();
  return [s.title, s.author, s.year].filter(Boolean).join("|").toLowerCase().replace(/\s+/g, " ").trim();
}

export function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function truncate(s: string, n: number): string {
  if (s.length <= n) return s;
  return s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
}
