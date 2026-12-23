import JsonLd from "@/components/JsonLd";

type Item = {
  name: string;
  displayValue: string;
};

type Props = {
  /** ランキングの指標名。例:「人口密度」「財政力指数」 */
  metricName: string;
  /** 表示順(通常は上位)のランキング配列。最低1件必要。 */
  items: Item[];
  /** ランキング対象の総数(表示件数とは別に、母集団全体の数を伝えたい場合に指定) */
  totalCount?: number;
  /** 対象の単位。例:「都道府県」「自治体」 */
  unitLabel?: string;
  /** 1位についての追加の一言コメント(任意) */
  topNote?: string;
};

/**
 * 単体のテーブルだけで終わっているランキングページに、
 * 最低限の解説文とFAQ(+FAQPage構造化データ)を自動生成して
 * 追加するための共通コンポーネント。
 *
 * 各ページの `ranking` 配列(既に計算済みのもの)をそのまま渡すだけで、
 * 記事を1本ずつ書かなくても、ページ固有の実データに基づいた
 * 解説文・FAQを表示できる。
 */
export default function RankingInsightFAQ({
  metricName,
  items,
  totalCount,
  unitLabel = "自治体",
  topNote,
}: Props) {
  if (items.length === 0) return null;

  const top = items[0];
  const count = totalCount ?? items.length;

  // 固定3問(1位/最下位/対象数)をやめ、この指標の分布で目立つ事実から問いを選ぶ。
  const nums = items
    .map((it) => Number(String(it.displayValue).replace(/[^0-9.\-]/g, "")))
    .filter((v) => Number.isFinite(v));
  const sorted = [...nums].sort((a, b) => a - b);
  const median = sorted.length
    ? sorted.length % 2 === 1
      ? sorted[Math.floor(sorted.length / 2)]
      : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : null;
  // items が上位だけの切り取り(top100等)のとき、その中央値・0件割合は
  // 全対象の分布ではない(例: 財政健全度は全1,552の中央値-0.34に対し
  // 上位100の中央値は5.33)。母数全体が渡された場合だけ分布の問いを出す。
  const isFullPopulation = totalCount != null && items.length >= totalCount;
  const zeroCount = nums.filter((v) => v === 0).length;
  const prefOf = (name: string) => name.split(/[\s　]/)[0];
  const top50 = items.slice(0, 50);
  const prefCounts = new Map<string, number>();
  for (const it of top50) prefCounts.set(prefOf(it.name), (prefCounts.get(prefOf(it.name)) ?? 0) + 1);
  const [topPref, topPrefCount] = [...prefCounts.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
  const tenth = items[9];

  const candidates: { q: string; a: string; salience: number }[] = [
    {
      q: `${metricName}ランキングで1位はどこですか？`,
      a: `${top.name}です(${top.displayValue})。${topNote ?? ""}`.trim(),
      salience: 0.5,
    },
  ];
  if (isFullPopulation && median != null && nums.length >= 20) {
    candidates.push({
      q: `${metricName}の真ん中（中央値）はどれくらいですか？`,
      a: `対象${count.toLocaleString()}${unitLabel}全体の中央値は約${median.toLocaleString()}です。1位の${top.displayValue}と比べると、順位表の上位が全体からどれだけ離れているかが分かります。`,
      salience: 0.8,
    });
  }
  if (isFullPopulation && zeroCount >= 3) {
    candidates.push({
      q: `${metricName}が0の${unitLabel}はいくつありますか？`,
      a: `${zeroCount.toLocaleString()}${unitLabel}です（対象全体の${((zeroCount / items.length) * 100).toFixed(1)}%）。0が多い指標では、上位の順位よりも「0かどうか」が実態を分けます。`,
      salience: zeroCount / items.length + 0.6,
    });
  }
  if (top50.length >= 20 && topPrefCount >= 5) {
    candidates.push({
      q: `${metricName}の上位に多い都道府県はどこですか？`,
      a: `上位${top50.length}のうち${topPrefCount}${unitLabel}が${topPref}です。地域の偏りがある指標なので、全国順位と県内順位を分けて読むのが合っています。`,
      salience: topPrefCount / top50.length + 0.4,
    });
  }
  if (tenth) {
    candidates.push({
      q: `${metricName}で10位はどこですか？1位との差は？`,
      a: `10位は${tenth.name}(${tenth.displayValue})です。1位${top.name}(${top.displayValue})との開きが、上位の詰まり具合を示します。`,
      salience: 0.45,
    });
  }
  candidates.push({
    q: `このランキングは何${unitLabel}を対象にしていますか？`,
    a:
      count > items.length
        ? `対象は全国${count.toLocaleString()}${unitLabel}で、このページには上位${items.length.toLocaleString()}${unitLabel}を表示しています。`
        : `全国${count.toLocaleString()}${unitLabel}を対象に集計しています。`,
    salience: 0.3,
  });
  const faq = candidates.sort((a, b) => b.salience - a.salience).slice(0, 3);

  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 16,
        marginTop: 20,
        marginBottom: 20,
      }}
    >
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>
        {metricName}について、分布から答える3問
      </h2>

      {faq.map((item) => (
        <p key={item.q} style={{ lineHeight: 1.9 }}>
          <strong>Q. {item.q}</strong>
          <br />
          A. {item.a}
        </p>
      ))}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }}
      />
    </section>
  );
}
