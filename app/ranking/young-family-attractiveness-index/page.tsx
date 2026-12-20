import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import { getYoungFamilyAttractivenessScores } from "../../../lib/compositeScores";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { YoungFamilyClusterNav } from "../ClusterNav";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/young-family-attractiveness-index" },
  title: "子育て世代吸引力指数 ランキング｜保育・移住・婚姻を統合",
  description:
    "保育施設数・20代純移動率・婚姻率を統合した「子育て世代吸引力指数」の全自治体ランキングです。",
  // v51: 構成指標の20代純移動率と上位100中63、婚姻率と60が重複するため、
  // 検索の入口は個別指標に集約し noindex(follow維持)とする。
  robots: { index: false, follow: true },
};

export default function YoungFamilyRankingPage() {
  const ranking = getYoungFamilyAttractivenessScores().slice(0, 100);

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        👨‍👩‍👧 子育て世代吸引力指数 ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/young-family-attractiveness-index"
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
        📖 子育て世代吸引力指数の解説記事を読む →
      </a>

      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20, lineHeight: 1.8 }}>
        保育施設数・20代純移動率・婚姻率をZスコア化して合算した、本サイト独自の
        複合指数です。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          保育の受け皿、20代の純移動、婚姻の動きを合成した子育て世代吸引力指数では、墨田区、中央区、台東区、千代田区、品川区と東京の区が上位を占めました。保育施設と若い世代の転入が重なる地域の合成値が高くなる設計で、都心部で若い世代の純移動がプラスに寄っている現状を映しています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          一方、下位には一宮町、白子町、岬町といった沿岸の町が並びます。この指数は相対的なスコアで、保育環境そのものは<a href="/ranking/daycare" style={{ color: "#2563eb" }}>保育所のランキング</a>など個別の指標でも確認できます。数字の背景にある「人の動き」とあわせて読むと、いまの人の動きの姿が見えてきます。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}子育て世代吸引力指数は、保育の受け皿、20代の純移動、婚姻の動きを合成した独自指数です。墨田区、中央区、台東区、千代田区、品川区と東京の区が上位を占めました。この指数は相対的なスコアであり、保育環境そのものは保育園あたり子ども人口など個別の指標でも確認できます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}子育て世帯の移住先選びでは、スコアの順位よりも、保育の入りやすさ、住宅価格、通勤アクセスといった個別条件を優先してください。都心の上位は若い世代の流入が評価を押し上げている面があり、住宅コストの高さは指数に含まれていません。元データの時点は指標ごとに異なります。計算方法はデータの出典と算出方法のページで確認できます。数字の背景にある人の動きとあわせて読むと、いまの人の動きの姿が見えてきます。</p>
      </RankingEditorial>

      <AdSense />

      <RankingInsightFAQ
        metricName="子育て世代吸引力指数"
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: `${c.score.toFixed(2)}`,
        }))}
        topNote="保育施設数・20代純移動・婚姻率の合成値が最も高い自治体です。住宅コストや保育の入りやすさは含みません。"
      />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.score.toFixed(2)}
            unit=""
          />
        ))}
      </div>

      <YoungFamilyClusterNav current="/ranking/young-family-attractiveness-index" />
      <RankingTools slug="young-family-attractiveness-index" />
      <RankingCommentary slug="young-family-attractiveness-index" />

    </main>
  );
}
