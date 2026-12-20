import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/debt-service-ratio" },
  // v52: 財政健全度スコアの構成指標のため、検索の入口は合成スコアに集約しnoindex(follow維持)。
  robots: { index: false, follow: true },
  title: "全国自治体 実質公債費比率ランキング｜借金返済の負担度",
  description:
    "全国自治体の実質公債費比率をランキング形式で比較。過去の借金(地方債)の返済が財政をどれだけ圧迫しているかを示す指標で、18%超で起債に許可が必要、25%超で早期健全化団体に指定されます。",
};

export default function DebtServiceRatioRankingPage() {
  const ranking = getMunicipalities()
    .filter((c) => c.realDebtServiceRatio != null)
    .sort(
      (a, b) =>
        (b.realDebtServiceRatio ?? 0) - (a.realDebtServiceRatio ?? 0)
    )
    .slice(0, 100);

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1
        style={{
          fontSize: 32,
          marginBottom: 20,
        }}
      >
        💳 実質公債費比率ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/debt-service-ratio-analysis"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#fef2f2",
          color: "#b91c1c",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 実質公債費比率ランキング分析記事を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          実質公債費比率の中央値は7.3%です。早期健全化基準の25%を超えるのは夕張市(67.4%)だけで、2位の与謝野町(17.2%)とも大きく離れています。比率が0%以下の自治体も81あり、過去の借入の返済負担には自治体間で大きな差があります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          この比率は3か年の平均で算出され、「今どれだけ借りているか」よりも「過去の借入の返済が、現在の財政をどれだけ圧迫しているか」を示します。夕張市の突出した数字は、財政再生に取り組んできた歩みを映したものです。高い自治体は、借金そのものより返済の期間中である、と読むのが正確です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}実質公債費比率は、過去の借入（地方債）の返済が現在の財政をどれだけ圧迫しているかを示します。中央値は7.3%で、早期健全化基準の25%を超えるのは夕張市67.4%だけ、2位の与謝野町17.2%とも大きく離れています。0%以下の自治体も81あり、返済負担には大きな差があります。18%を超えると起債に許可が必要になるなど、制度上の境目がある指標です。ただし比率は3か年平均で算出され、「今どれだけ借りているか」ではなく「返済の重さ」を測るものです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}財政を確認する読者は、財政力指数（稼ぐ力）、経常収支比率（余裕）、この比率（返済負担）の三つを組み合わせると、財政の姿が立体的に見えます。比率が高い自治体は、借金そのものより返済期間中である、と読むのが正確です。出典は総務省「地方財政状況調査」2022年度決算（3か年平均）、対象は全国1,741市区町村です。将来の施設更新に伴う新たな借入は含まれないため、公共施設の管理計画とあわせて確認すると持続可能性の判断材料になります。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="標準的な財政規模に対して、地方債の返済(元利償還金等)がどれだけの割合を占めているかを示す指標です。3か年平均で算出され、18%以上で起債に都道府県知事の許可が必要、25%以上で早期健全化団体に指定されます。"
        formula="実質公債費比率 = (地方債の元利償還金等 − 特定財源等) ÷ 標準財政規模 × 100(3か年平均)"
        example={{
          name: ranking[0]?.name ?? "",
          value: ranking[0]?.realDebtServiceRatio?.toFixed(1) ?? "0.0",
        }}
      source={dataSources["debt-service-ratio"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={(city.realDebtServiceRatio ?? 0).toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <RankingTools slug="debt-service-ratio" />
      <RankingCommentary slug="debt-service-ratio" />

    </main>
  );
}
