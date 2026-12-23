import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import { getBedroomTownFinanceScores } from "../../../lib/compositeScores";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/bedroom-town-finance" },
  // v50: 並び順が昼夜間人口比率ランキングの下位(逆転)と上位100中97自治体まで
  // 重なり、財政力指数は表示のみのため、検索の入口は昼夜間人口比率と
  // 財政力指数に集約し、このページはnoindex(follow維持)とする。
  // 分析記事 /articles/bedroom-town-finance-analysis は入口として残る。
  robots: { index: false, follow: true },
  title: "ベッドタウン財政力ランキング｜昼夜間人口比率×財政力指数",
  description:
    "昼夜間人口比率が低い(ベッドタウン度が高い)順に、財政力指数とあわせて比較。雇用を生まなくても財政力の高い「豊かなベッドタウン」を見つけられます。",
};

export default function BedroomTownFinanceRankingPage() {
  const allScores = getBedroomTownFinanceScores();
  const ranking = allScores.slice(0, 100);

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🏘️ ベッドタウン財政力ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/bedroom-town-finance-analysis"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#f0fdf4",
          color: "#15803d",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 「豊かなベッドタウン」分析記事を読む →
      </a>

      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20, lineHeight: 1.8 }}>
        昼夜間人口比率が低い(ベッドタウン度が高い)順に並べ、あわせて財政力指数を
        表示しています。財政力指数が高いほど、雇用を生まなくても税収基盤が強い
        「豊かなベッドタウン」であることを示します。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          昼夜間人口比率が低い(=ベッドタウン度が高い)順では、七ヶ浜町(67.1)、舟橋村(70.7)、中山町(73.4)と、大都市近郊の町村が上位に並びます。ただしベッドタウン度が高い上位100自治体のうち、財政力指数が1.0以上なのは市川市(1.07)だけでした。「豊かなベッドタウン」は、実は少数派です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          上位100の中で財政力が比較的高いのは、市川市のほか知多市(0.94)、稲城市(0.94)、流山市(0.93)、茅ヶ崎市(0.92)と、都心へのアクセスが良く人口規模もある市です。ベッドタウンの財政は、住民の所得水準や人口規模に支えられる面が大きく、昼夜比の低さだけでは豊かさは決まりません。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}このページは昼夜間人口比率の低さ（ベッドタウン度）と財政力指数を重ねた独自の切り口です。七ヶ浜町67.1、舟橋村70.7、中山町73.4と比率の低い上位は大都市近郊の町村ですが、ベッドタウン度が高い上位100自治体で財政力指数1.0以上は市川市1.07だけでした。つまり「雇用は近隣市に頼りながら財政は豊か」という姿は例外で、多くのベッドタウンは住民の所得と人口規模に財政を支えられています。市川市、知多市0.94、稲城市0.94、流山市0.93、茅ヶ崎市0.92といった顔ぶれが、その条件を示しています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}移住先としてベッドタウンを考える読者は、通勤アクセスと住宅価格に加えて、自治体の財政の余裕も確認材料になります。財政力指数と経常収支比率をあわせて見ると、子育て支援や公共施設の維持に回せる余地の目安がつかめます。昼夜間人口比率は令和2年国勢調査、財政力指数は地方財政状況調査に基づく値で、時点が異なる点にご注意ください。比率の低さ自体は住宅地として選ばれている証しでもあり、評価は暮らし方との相性で決まります。</p>
      </RankingEditorial>

      <AdSense />

      <RankingInsightFAQ
        metricName="ベッドタウン財政力スコア"
        totalCount={allScores.length}
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: `昼夜比${c.dayNightRatio.toFixed(1)} / 財政力${c.score.toFixed(2)}`,
        }))}
        topNote="昼夜間人口比率が低い(通勤で人口が流出する)にもかかわらず、財政力指数が高いことを示します。"
      />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={`昼夜比${city.dayNightRatio.toFixed(1)} / 財政力${city.score.toFixed(2)}`}
            unit=""
          />
        ))}
      </div>

      <RankingTools slug="bedroom-town-finance" />
      <RankingCommentary slug="bedroom-town-finance" />

    </main>
  );
}
