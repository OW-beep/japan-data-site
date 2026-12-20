/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    // レポートPDF・プレビュー画像・画像は内容がほぼ変わらないため、
    // ブラウザ/CDNに長く持たせる。再取得のリクエストと転送量を減らす(表示内容は同じ)。
    // 差し替え時はファイル名を変える運用にすると、古いキャッシュを避けられる。
    const cache = "public, max-age=2592000, stale-while-revalidate=86400";
    return [
      { source: "/reports/:path*", headers: [{ key: "Cache-Control", value: cache }] },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: cache }] },
    ];
  },
  async redirects() {
    return [
      // 「人口密度が低い自治体ランキング」は、人口密度ランキングの後半に統合した
      {
        source: "/ranking/sparse-density",
        destination: "/ranking/density#low",
        permanent: true,
      },
      // 記事内の誤リンクで存在しないURLが知られてしまったため、正しいページへ転送する
      {
        source: "/ranking/young-inflow",
        destination: "/ranking/young-adult-migration",
        permanent: true,
      },
      {
        source: "/articles/youth-migration-ranking-analysis",
        destination: "/articles/young-adult-migration-analysis",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
