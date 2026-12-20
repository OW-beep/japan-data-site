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
  alternates: { canonical: "/ranking/education-expense" },
  // v52: 歳出の内訳指標のため、財政の入口は財政力指数・財政健全度スコアに集約しnoindex(follow維持)。
  robots: { index: false, follow: true },
  title: "全国自治体 教育費ランキング｜住民一人あたりで比較",
  description:
    "住民一人あたりの教育費(小中学校の運営・整備等にかかる支出)をランキング形式で比較。学校の統廃合コストや施設更新の負担が大きい自治体ほど、一人あたりの金額が高くなる傾向があります。",
};

export default function EducationExpenseRankingPage() {
  const ranking = getMunicipalities()
    .filter(
      (c) =>
        c.educationExpense != null &&
        c.population > 0 &&
        c.population >= 3000
    )
    .map((c) => ({
      ...c,
      perCapita: ((c.educationExpense ?? 0) * 1000) / c.population,
    }))
    .sort((a, b) => b.perCapita - a.perCapita)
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
        🏫 教育費ランキング(住民一人あたり)
      </h1>

      <DataAsOf />

      <a
        href="/articles/education-expense-analysis"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#eff6ff",
          color: "#1d4ed8",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 教育費ランキング分析記事を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          住民1人あたりの教育費の中央値は59,052円です。1位は豊頃町の691,045円で中央値の11倍を超え、上位には小規模な自治体が並びます。人口の少ない自治体では、校舎の建て替えや学校の整備といった単年度の大きな支出が、1人あたりの数字を大きく押し上げます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          教育費の多さは、そのまま教育の手厚さとは限りません。建設費のような一時的な支出と、毎年かかる運営の支出が合算されているためです。子育て環境を見るときは、<a href="/ranking/school-crowding" style={{ color: "#2563eb" }}>小学校あたりの子ども数</a>など、日常の姿を映す指標とあわせて確認することをおすすめします。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}住民1人あたり教育費の中央値は59,052円、1位の豊頃町691,045円は中央値の11倍を超えます。上位に小規模自治体が並ぶのは、校舎の建て替えや学校整備といった単年度の大きな支出が、少ない人口で割られるためです。教育費には建設費のような一時的な支出と、毎年かかる運営費が合算されています。そのため金額の多さは、そのまま教育の手厚さとは限りません。逆に、施設更新が一段落した自治体では金額が下がりますが、教育環境が悪化したわけではありません。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}子育て環境を見る読者は、小学校1校あたり子ども人口や保育の受け皿など、日常の姿を映す指標と組み合わせてください。教育費の推移を自治体の決算資料で複数年追うと、投資の波が見えてきます。出典は総務省「地方財政状況調査」2022年度決算で、対象は人口3,000人以上の市区町村です。人口の少ない自治体は数値が不安定なため対象外です。単年の順位よりも、支出の中身（建設か運営か）を確認することが、この指標の正しい使い方です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="円"
        definition="小中学校の運営・施設整備等にかかる教育費の決算額を、住民一人あたりに換算した金額です。人口3,000人未満の自治体は数値が不安定になるため対象から除外しています。"
        formula="教育費(千円) × 1,000 ÷ 人口"
        example={{
          name: ranking[0]?.name ?? "",
          value: Math.round(ranking[0]?.perCapita ?? 0),
        }}
      source={dataSources["education-expense"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={Math.round(city.perCapita).toLocaleString()}
            unit="円"
          />
        ))}
      </div>

      <RankingTools slug="education-expense" />
      <RankingCommentary slug="education-expense" />

    </main>
  );
}
