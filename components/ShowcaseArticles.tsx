import Link from "next/link";

/**
 * 代表的な独自分析10本のショーケース。
 * トップページとAboutの両方から誘導し、「公的統計の転載ではなく、
 * 指標を掛け合わせて読み解くサイト」であることが一目で分かるようにする。
 * 選定基準: 2つ以上の指標の掛け合わせで、結論が直感とずれるもの、
 * 方法と限界を明記しているもの。
 */
export const SHOWCASE_ARTICLES = [
  {
    href: "/articles/doctors-life-expectancy-analysis",
    title: "医師が多い街ほど長生きなのか",
    point: "平均寿命×医師数を1,732自治体で掛け合わせ。相関は0.20と弱く、行政境界と医療圏のずれが読み方を分ける",
  },
  {
    href: "/articles/birth-rate-future-population-analysis",
    title: "子どもが多い街は、2050年も人が残るのか",
    point: "出生率×2050年人口維持率。出生率単独より年齢構成と人の出入りが将来を映していた",
  },
  {
    href: "/articles/life-expectancy-vacant-house-analysis",
    title: "空き家が多い街は短命なのか",
    point: "平均寿命×空き家率。別荘・賃貸用を含む「空き家」の中身が街ごとに違うことを例外から示す",
  },
  {
    href: "/articles/life-expectancy-income-analysis",
    title: "所得が高い街ほど長生きなのか",
    point: "平均寿命×課税所得。関係は男性の寿命のばらつきに表れ、女性はほぼ横ばいだった",
  },
  {
    href: "/articles/income-population-analysis",
    title: "平均所得が高い街は人口が増えるのか",
    point: "課税所得×人口増減。増えた自治体の72.8%が所得上位25%だが、例外も多い",
  },
  {
    href: "/articles/foreign-population-cross-analysis",
    title: "外国人が多い街は人口が減りにくいのか",
    point: "外国人比率×人口増減。効いていたのは転入ではなく年齢構成だった",
  },
  {
    href: "/articles/fund-per-capita-analysis",
    title: "自治体の貯金、1人あたり日本一は双葉町",
    point: "財政調整基金×人口・財政力。貯金の多さは豊かさではなく小ささと備えの表れ",
  },
  {
    href: "/articles/fiscal-birthrate-cross-analysis",
    title: "財政に余裕がある街ほど子どもが生まれるのか",
    point: "財政力指数×合計特殊出生率を1,660自治体で掛け合わせ。相関-0.10とほぼ無関係で、税源の立地と子育て環境は別物だった",
  },
  {
    href: "/articles/single-household-crime-analysis",
    title: "単独世帯が多い街と犯罪・空き家の関係",
    point: "単独世帯割合×昼夜間人口比率など。都市の姿を世帯構成から読み直す",
  },
  {
    href: "/articles/vacant-house-migration-cross-analysis",
    title: "空き家が多い街に人は戻ってくるのか",
    point: "空き家率×転入超過を1,059自治体で掛け合わせ。順位相関-0.54で、別荘地の例外が空き家の中身の見分け方を示す",
  },
];

export default function ShowcaseArticles({ heading = "代表的な独自分析" }: { heading?: string }) {
  return (
    <section style={{ marginBottom: 40 }}>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginBottom: 6,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>🔎 {heading}</h2>
        <Link
          prefetch={false}
          href="/methodology"
          style={{ fontSize: 13, fontWeight: 700, color: "var(--indigo)", textDecoration: "none" }}
        >
          算出方法と限界を見る →
        </Link>
      </div>
      <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.8, margin: "0 0 14px" }}>
        公的統計をそのまま並べるのではなく、2つ以上の指標を自治体ごとに突き合わせ、
        相関・例外・第三の要因まで含めて読み解いた記事です。各記事に方法と限界を明記しています。
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 10,
        }}
      >
        {SHOWCASE_ARTICLES.map((x) => (
          <Link
            prefetch={false}
            key={x.href}
            href={x.href}
            style={{
              display: "block",
              padding: "12px 16px",
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderLeft: "4px solid var(--ochre)",
              color: "var(--ink)",
              textDecoration: "none",
              lineHeight: 1.6,
            }}
          >
            <span style={{ display: "block", fontSize: 14, fontWeight: 700 }}>{x.title}</span>
            <span style={{ display: "block", fontSize: 12.5, color: "#6b7280", marginTop: 4 }}>
              {x.point}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
