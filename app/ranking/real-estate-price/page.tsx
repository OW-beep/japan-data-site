import type { Metadata } from "next";

import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import CompareCTA from "../../../components/CompareCTA";
import AffiliateSlot from "../../../components/AffiliateSlot";
import JsonLd from "../../../components/JsonLd";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import Link from "next/link";
import { getRealEstatePriceRanking } from "../../../lib/realEstatePrice";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/real-estate-price" },
  title: "不動産価格ランキング｜市区町村別の実勢価格(土地・中古マンション)",
  description:
    "国土交通省「不動産情報ライブラリ」の実際の取引データをもとにした、市区町村別の不動産価格ランキング。宅地(土地)と中古マンションの平米単価を掲載しています。",
};

// サンプル数が少なすぎるランキングはノイズが大きいため、
// 最低限の取引件数がある自治体のみをランキング対象にする。
const MIN_SAMPLE = 10;

export default function Page() {
  const all = getRealEstatePriceRanking();

  const landRanking = all
    .filter((c) => c.landPricePerSqm != null && c.landSampleSize >= MIN_SAMPLE)
    .sort((a, b) => (b.landPricePerSqm ?? 0) - (a.landPricePerSqm ?? 0))
    .slice(0, 50);

  const condoRanking = all
    .filter(
      (c) => c.condoPricePerSqm != null && c.condoSampleSize >= MIN_SAMPLE
    )
    .sort((a, b) => (b.condoPricePerSqm ?? 0) - (a.condoPricePerSqm ?? 0))
    .slice(0, 50);

  const faq = [
    {
      q: "土地の価格が最も高い自治体はどこですか？",
      a: `${landRanking[0].name}で、平米単価は約${Math.round(
        (landRanking[0].landPricePerSqm ?? 0) / 10000
      ).toLocaleString()}万円/m²です。`,
    },
    {
      q: "中古マンションの価格が最も高い自治体はどこですか？",
      a: `${condoRanking[0].name}で、平米単価は約${Math.round(
        (condoRanking[0].condoPricePerSqm ?? 0) / 10000
      ).toLocaleString()}万円/m²です。`,
    },
    {
      q: "このデータの出典と算出方法は何ですか？",
      a: `国土交通省「不動産情報ライブラリ」が公開する、実際の不動産取引価格情報(直近1年分)をもとに、市区町村ごとの平米単価を平均して算出しています。取引件数が${MIN_SAMPLE}件未満の自治体は、数値が不安定になるためランキングから除外しています。`,
    },
  ];

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🏠 不動産価格ランキング(市区町村別)
      </h1>

      <DataAsOf />

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          padding: "20px 24px",
          marginBottom: 20,
        }}
      >
        <p style={{ color: "var(--muted)", lineHeight: 1.9, margin: 0 }}>
          国土交通省「不動産情報ライブラリ」の実際の取引データをもとにした、
          市区町村別の不動産価格(平米単価)です。宅地(土地)と中古マンションの
          2種類を掲載しています。
        </p>
      </div>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          宅地の価格は、ごく一部の都心にだけ山があります。1位の東京都
          港区は447万円/m²で、100万円/m²を超える自治体は対象1,241の
          うち18だけ、上位はほぼ東京23区が占めます。一方で中央値は
          3.2万円/m²と、1位の約140分の1の水準です。50位の大阪市東成区
          でも44万円/m²で、「高い土地」は全国的に見れば例外的な存在だ
          と言えます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          中古マンションは分布の形が違います。1位は同じく港区の
          227万円/m²ですが、中央値は29.6万円/m²で、差は約8倍まで
          縮みます。マンションの取引自体が都市部に限られるためです。
          なお数値は取引価格の平均で、件数の少ない自治体は対象から
          外しています。
          <a href="/articles/vacant-land-price-analysis" style={{ color: "#2563eb" }}>
            空き家率と地価を掛け合わせた分析
          </a>
          では相関が−0.48という結果も出ており、価格は「住む人の動き」
          とあわせて読むと理解しやすくなります。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}このページの価格は、公示地価のような公的な評価額ではなく、実際に取引された価格の平均です。宅地の1位・港区447万円/m²に対し中央値は3.2万円/m²で、100万円/m²を超えるのは対象1,241自治体のうち18だけです。つまり「土地が高い」のは東京23区を中心としたごく一部の例外で、全国の典型的な自治体では坪単価に直して10万円前後が目安になります。中古マンションは中央値29.6万円/m²、1位の港区227万円/m²と差が約8倍まで縮みますが、これはマンション取引自体が都市部に限られるためです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}住宅購入や移住の予算を考える際、この数字は「その自治体で取引された物件の平均」であって、希望する条件の物件価格ではありません。駅近と郊外、築年数や広さによって価格は大きく変わりますし、取引件数が少ない自治体では高額な取引1件で平均が跳ね上がります。そのため件数の少ない自治体は対象から外していますが、それでも年ごとの振れはあります。価格の水準感をつかむ入口として使い、実際の物件探しでは個別の条件で比較するのが現実的です。空き家率や人口の動きと重ねると、価格が「住む人の動き」を映していることも見えてきます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は国土交通省「不動産情報ライブラリ」の取引データで、宅地（土地）と中古マンションの平米単価を市区町村別に集計しています。取引価格は届出に基づくもので、すべての取引が網羅されているわけではありません。また、政令指定都市は区ごとの値が掲載されるため、市全体の平均とは異なる姿が見えます。価格は金利や景気、再開発の動向で変わるため、このページの値は集計時点の姿として読んでください。年収ランキングと組み合わせると、地域ごとの「収入に対する住宅価格の重さ」という、暮らしの実感に近い比較もできます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}価格の地域差は、住宅ローンの負担や資産形成の前提を大きく変えます。都心部では価格の高さが購入のハードルになる一方、賃貸の選択肢や売却のしやすさは確保しやすい面があります。地方では購入価格は抑えられますが、将来の売却や賃貸化の見通しは人口動向に左右されます。どちらが有利かは、住む期間や働き方、家族構成で変わります。このランキングで価格水準の当たりを付け、人口の増減や空き家率と重ねることで、住まい選びの前提条件を整理できます。</p>
      </RankingEditorial>

      <AdSense />

      <h2 style={{ fontSize: 22, marginTop: 24, marginBottom: 12 }}>
        宅地(土地)の平米単価 TOP50
      </h2>

      <RankingInsightFAQ
        metricName="宅地(土地)の平米単価"
        items={landRanking.slice(0, 10).map((c) => ({
          name: c.name,
          displayValue: `${Math.round(
            (c.landPricePerSqm ?? 0) / 10000
          ).toLocaleString()}万円/m²`,
        }))}
        totalCount={landRanking.length}
      />

      <div style={{ marginTop: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>順位</th>
              <th style={th}>自治体</th>
              <th style={th}>平米単価</th>
              <th style={th}>取引件数</th>
            </tr>
          </thead>
          <tbody>
            {landRanking.map((c, i) => (
              <tr key={c.code}>
                <td style={td}>{i + 1}</td>
                <td style={td}>{c.name}</td>
                <td style={td}>
                  {Math.round((c.landPricePerSqm ?? 0) / 10000).toLocaleString()}
                  万円
                </td>
                <td style={td}>{c.landSampleSize}件</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 22, marginTop: 32, marginBottom: 12 }}>
        中古マンションの平米単価 TOP50
      </h2>

      <div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>順位</th>
              <th style={th}>自治体</th>
              <th style={th}>平米単価</th>
              <th style={th}>取引件数</th>
            </tr>
          </thead>
          <tbody>
            {condoRanking.map((c, i) => (
              <tr key={c.code}>
                <td style={td}>{i + 1}</td>
                <td style={td}>{c.name}</td>
                <td style={td}>
                  {Math.round(
                    (c.condoPricePerSqm ?? 0) / 10000
                  ).toLocaleString()}
                  万円
                </td>
                <td style={td}>{c.condoSampleSize}件</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          padding: "20px 24px",
          marginTop: 24,
        }}
      >
        <h2 style={{ fontSize: 20, marginBottom: 8 }}>
          Q&amp;A：不動産価格ランキングについて
        </h2>

        {faq.map((item) => (
          <p key={item.q} style={{ lineHeight: 1.9 }}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}

        <p style={{ marginTop: 12 }}>
          <Link prefetch={false}
            href="/articles/real-estate-price-analysis"
            style={{ color: "var(--indigo)", textDecoration: "underline" }}
          >
            不動産価格の分析記事を読む →
          </Link>
        </p>
      </div>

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

      <AffiliateSlot topic="realestate" />

      <CompareCTA />

      <RankingTools slug="real-estate-price" />
      <RankingCommentary slug="real-estate-price" />

    </main>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  borderBottom: "2px solid var(--line)",
  padding: "8px 6px",
  fontSize: 14,
};

const td: React.CSSProperties = {
  borderBottom: "1px solid var(--line)",
  padding: "8px 6px",
  fontSize: 14,
};
