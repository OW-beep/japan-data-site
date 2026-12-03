/** @type {import('next').NextConfig} */
const nextConfig = {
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
