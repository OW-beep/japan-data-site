import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

  // 学習専用クローラーは止める。検索・AI検索の引用用クローラー
  // (Googlebot / Bingbot / OAI-SearchBot / PerplexityBot 等)は止めないため、
  // 検索流入とAI検索での露出には影響しない。巡回リクエストだけを減らす。
  const TRAINING_CRAWLERS = [
    "GPTBot", "ClaudeBot", "anthropic-ai", "CCBot", "Bytespider",
    "Google-Extended", "Applebot-Extended", "cohere-ai", "Diffbot",
    "ImagesiftBot", "Omgilibot",
  ];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // APIと、クエリ違いの検索・比較ページは巡回不要。
        // /search と /compare 本体は巡回可のまま(noindex等の指示を読めるように)。
        // 利用者が共有リンクを開く動作には影響しない。
        disallow: ["/api/", "/search?*", "/compare?*"],
      },
      { userAgent: TRAINING_CRAWLERS, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
