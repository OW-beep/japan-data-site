import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { IndustryClusterNav } from "../ClusterNav";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/manufacturing" },
  title: "全国自治体 第2次産業(製造業・建設業など)就業者比率ランキング",
  description:
    "全国自治体の就業者に占める第2次産業(製造業・建設業など)の割合をランキング形式で比較。ファナックやSUBARU、トヨタ系部品メーカーなど、特定企業が地域経済を支える「ものづくりの町」を紹介します。",
};

export default function Page() {
  const ranking = getMunicipalities()
    .filter(
      (c) =>
        c.primaryIndustryWorkers != null &&
        c.secondaryIndustryWorkers != null &&
        c.tertiaryIndustryWorkers != null
    )
    .map((c) => {
      const total =
        (c.primaryIndustryWorkers ?? 0) +
        (c.secondaryIndustryWorkers ?? 0) +
        (c.tertiaryIndustryWorkers ?? 0);
      return {
        ...c,
        share:
          total > 0
            ? ((c.secondaryIndustryWorkers ?? 0) / total) * 100
            : 0,
      };
    })
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share)
    .slice(0, 50);

  const average =
    ranking.reduce((s, c) => s + c.share, 0) / ranking.length;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🏭 第2次産業(製造業・建設業など)就業者比率ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/industry-structure"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#eef2ff",
          color: "#4338ca",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 産業構造分析の記事を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          第2次産業(製造業・建設業など)の就業者比率の中央値は25.1%です。50%を超えるのは忍野村(53.6%)、大泉町(51.6%)、高浜市(51.1%)など4自治体だけで、大規模な工場を抱える自治体が並びます。40%以上の自治体も74にとどまり、「ものづくりの街」は全国的には少数派です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          上位には浪江町(51.4%)のように、復興事業を含む建設業が比率を押し上げている例もあります。第2次産業は製造業と建設業を合わせた区分のため、顔ぶれを見るときは中身の違いを意識すると読み違えません。雇用の形の多様さは、<a href="/ranking/industry-diversity-index" style={{ color: "#2563eb" }}>産業の集中度</a>の指標でも確認できます。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}第2次産業（製造業・建設業など）の就業者比率の中央値は25.1%で、50%を超えるのは忍野村53.6%、大泉町51.6%、高浜市51.1%など4自治体だけです。40%以上も74自治体にとどまり、「ものづくりの街」は全国的には少数派です。上位には浪江町51.4%のように、復興事業を含む建設業が比率を押し上げている例もあります。特定企業の立地に支えられた地域では、その企業の動向が雇用全体に影響します。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}働く場を探す読者には、産業構成は求人の性格を知る手がかりになります。製造業の比率が高い地域では、工場の雇用が中心になり、外国人比率や昼夜間人口比率にもその姿が表れることがあります。産業の多様性指数とあわせて見ると、特定産業への集中度が分かります。出典は令和2年国勢調査の産業別就業者数です。就業地ベースか常住地ベースかで数字の意味が変わるため、集計の前提を確認して読んでください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位の顔ぶれには型があります。高浜市51.1%、湖西市48.4%、碧南市48.3%は自動車関連の集積、大泉町51.6%は製造業の働き手の多さと外国人人口比率17.6%が重なる街です。忍野村53.6%や東成瀬村47.6%のように小規模自治体で比率が高く出る例もあり、特定の事業所の立地が順位を決める場合があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}誤解しやすいのは、工場の所在地ではなく住んでいる場所で集計される点です。通勤で別の市の工場に通う人は居住地の数字に入るため、工場が多い自治体と工場の従業者が住む自治体は一致しないことがあります。第2次産業には建設業と鉱業も含まれ、浪江町51.4%のように復興事業が比率を押し上げる例もあります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順としては、比率で産業の偏りを見て、製造業と建設業の内訳を確認し、特定企業への依存の度合いを確かめてください。40%以上の自治体は74、中央値は25.0%であり、ものづくり中心の街は全国的には少数派です。雇用や税収が一つの産業に左右される面は、移住や事業の判断で意識しておく必要があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地を比べる際は、比率の高さが雇用の受け皿の厚みを示す一方で、景気や企業の再編の影響を受けやすい面もあわせて見てください。外国人人口比率が高い製造業の街では、働き手の構成が地域の産業を支えています。産業の多様性を確認したい場合は、個別指標の組み合わせとして製造業比率、外国人比率、財政力指数を重ねると、地域経済の姿が立体的に見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の高い側10%の境目は36.4%であり、上位の50%超は分布から離れた突出です。製造業の集積は財政力指数や外国人人口比率とも結びつきやすく、地域経済の強さと偏りの両面を持ちます。候補地を比べる際は、働く場所の多さと産業の偏りを分けて評価することが大切です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}第2次産業の比率が高い地域では、工場の立地が財政力指数や人口の動きにも表れます。忍野村は財政健全度スコアでも上位に入るなど、産業の集積と自治体財政の結びつきが見える例です。働く場所、税収、人口の三つを重ねると、ものづくりの街の強さと偏りの両面を判断できます。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="就業者(第1〜3次産業合計)に占める第2次産業(製造業・建設業・鉱業など)就業者の割合"
        formula="第2次産業就業者比率 = 第2次産業就業者数 ÷ 全産業就業者数 × 100"
        example={{
          name: `例：${ranking[0].name}`,
          value: Number(ranking[0].share.toFixed(1)),
        }}
      source={dataSources["manufacturing"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.share.toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <IndustryClusterNav current="/ranking/manufacturing" />
      <RankingTools slug="manufacturing" />
      <RankingCommentary slug="manufacturing" />

    </div>
  );
}
