import type { NextConfig } from "next";

// Полностью статический сайт: `next build` пишет готовые HTML-страницы в out/.
// trailingSlash: false — страницы экспортируются как /kata/heian-shodan.html,
// ссылки везде без завершающего слэша. Pagefind индексирует out/ после сборки.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: false,
  images: { unoptimized: true },
  typedRoutes: false,
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
