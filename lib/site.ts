// Общие настройки сайта. Адрес задаётся переменной окружения NEXT_PUBLIC_SITE_URL.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://karate-encyclopedia.example").replace(/\/+$/, "");
export const SITE_NAME = "空手道 — KARATE-DO";
export const SITE_SHORT = "Karate-do";
export const SITE_DESCRIPTION =
  "Энциклопедия Shotokan и Kyokushinkai. История, традиции, философия и наследие японского каратэ.";

export function absoluteUrl(p: string): string {
  return `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`;
}

/** Общие поля Open Graph: при переопределении openGraph на странице Next.js не сливает их с корневыми. */
export const OG_BASE = { locale: "ru_RU", siteName: SITE_NAME } as const;
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "空手道 — KARATE-DO" } as const;
