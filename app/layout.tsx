import type { Metadata, Viewport } from "next";
import fs from "node:fs";
import path from "node:path";
import { preload } from "react-dom";
import { Inter } from "next/font/google";
import "./globals.css";
import "./fonts-jp.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { THEME_SCRIPT } from "@/lib/theme-script";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

// Inter — интерфейс и кириллица (next/font, self-hosted). Noto Serif JP (текст
// статей, заголовки, японский) и Noto Sans JP (японский в интерфейсе) — подмножества
// только использованных символов, см. scripts/build-fonts.mjs и app/fonts-jp.css:
// next/font для японских шрифтов давал ~200 КБ блокирующего CSS.
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });

function fontPreloads(): string[] {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "fonts", "manifest.json"), "utf8"));
    return Array.isArray(m.preload) ? m.preload : [];
  } catch {
    return [];
  }
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} · Энциклопедия Shotokan и Kyokushinkai`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: "Karate-do",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "空手道 — KARATE-DO" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EDE6D6" },
    { media: "(prefers-color-scheme: dark)", color: "#080808" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Шрифт текста статей (латиница + кириллица) нужен сразу — предзагружаем.
  for (const href of fontPreloads()) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html
      lang="ru"
      data-theme="light"
      suppressHydrationWarning
      className={inter.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />

      </head>
      <body className="min-h-dvh">
        <a href="#main" className="skip-link">
          Перейти к содержанию
        </a>
        <Header />
        <div id="main" tabIndex={-1} className="outline-none">
          {children}
        </div>
        <Footer />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
