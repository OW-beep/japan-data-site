import type { MetadataRoute } from "next";
import cities from "@/data/cities.json";
import { getPrefectures } from "@/lib/getPrefecture";
import { SITE_URL } from "@/lib/site";
import { articleEntries, NOINDEX_ARTICLE_SLUGS } from "@/lib/articles";
import { isCityIndexable } from "@/lib/indexPolicy";
import { AGRI_INDEX_SLUGS, RANKING_INDEX_SLUGS } from "@/lib/rankingData";
import { isReleased } from "@/lib/release";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;

  const staticPages = [
    "",
    "/en",
    "/en/akiya",
    "/en/shrinking-towns",
    "/en/foreign-residents",
    "/en/income-and-population",
    "/en/furusato-hometown-tax",
    "/en/tokyo-wards",
    "/en/water-bills",
    "/en/healthcare-access",
    "/en/life-expectancy-income",
    "/en/birth-rate-future-population",
    "/ranking",
    // v52: ランキングは lib/rankingData.ts の index 対象一覧から生成する
    // (非農業32種＋農業親＋代表品目8種。noindex補助ページは載せない)
    ...RANKING_INDEX_SLUGS.map((slug) => `/ranking/${slug}`),
    "/ranking/agri",
    ...AGRI_INDEX_SLUGS.map((slug) => `/ranking/agri/${slug}`),
    "/articles",
    "/about",
    "/editorial-policy",
    "/methodology",
    "/tools/match",
    "/discoveries",
    "/privacy",
    "/terms",
    "/contact",
    "/guides",
    "/guides/child-rearing-migration",
    "/guides/elderly-healthcare",
    "/guides/stable-finance-towns",
    "/guides/relocation-costs",
    "/guides/medical-access",
    "/guides/vacant-houses-land-prices",
    "/guides/business-location-sales",
    "/guides/disaster-risk-check",
    "/guides/education-childcare-systems",
    "/guides/transport-car-dependence",
    "/guides/corrections",
    "/data",
    "/data/indicators",
  ];

  // /prefecture・/search・/compare は sitemap に載せない(/compare と
  // /prefecture/[pref] は noindex、/search は検索用ユーティリティページのため。
  // getPrefectures は復元用に import を残す)。
  // index対象の自治体ページだけを載せる(lib/indexPolicy.ts。人口15万人以上の市・特別区)。
  // noindex のページを sitemap に載せると、Search Console に「除外」エラーが並ぶため。
  const cityPages: MetadataRoute.Sitemap = (cities as { code: string }[])
    .filter((c) => isCityIndexable(c.code))
    .map((c) => ({
      url: `${baseUrl}/city/${c.code}`,
      lastModified: new Date("2026-10-15T00:00:00+09:00"),
    }));
  const prefecturePages: MetadataRoute.Sitemap = [];
  void getPrefectures;

  // 記事は lib/articles.ts を単一の情報源にする。
  // lastModified には公開日を使う(ビルドのたびに「全ページ更新」と
  // 申告すると、Googleが lastmod を信頼しなくなるため)。
  // noindexにした重複記事はsitemapに載せない(Search Consoleの除外エラーを避ける)
  const NOINDEX_ARTICLES = NOINDEX_ARTICLE_SLUGS;
  const articlePages: MetadataRoute.Sitemap = articleEntries
    .filter((a) => !NOINDEX_ARTICLES.has(a.slug))
    .map((a) => ({
    url: `${baseUrl}/articles/${a.slug}`,
    lastModified: new Date(`${a.date}T00:00:00+09:00`),
  }));

  return [
    ...staticPages
      .filter((p) => isReleased(p)) // 予約公開の日付が来ていないページは載せない
      .map((p) => ({
      url: `${baseUrl}${p}`,
      // デプロイのたびに「全ページ更新」と申告すると、クローラーが全ページを
      // 巡回し直す。最新記事の公開日を上限として申告する。
      lastModified: new Date(
        `${articleEntries.reduce((m, a) => (a.date > m ? a.date : m), "2026-01-01")}T00:00:00+09:00`
      ),
    })),
    ...articlePages,
    ...prefecturePages,
    ...cityPages,
  ];
}