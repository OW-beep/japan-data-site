import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/daytime-ratio" },
  title: "昼夜間人口比率ランキング｜1位は千代田区1,355%・昼と夜で人口が入れ替わる自治体",
  description:
    "夜間人口(常住人口)に対する昼間人口の割合(昼夜間人口比率)をランキング形式で比較。通勤・通学による人口移動の実態がわかります。",
};

export default function DaytimeRatioRankingPage() {
  const ranking = getMunicipalities()
    .filter(
      (c) =>
        c.daytimePopulation != null &&
        c.nighttimePopulation != null &&
        c.nighttimePopulation > 0
    )
    .map((c) => ({
      ...c,
      daytimeRatio: ((c.daytimePopulation ?? 0) / (c.nighttimePopulation ?? 1)) * 100,
    }))
    .sort((a, b) => b.daytimeRatio - a.daytimeRatio)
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
        🌆 昼夜間人口比率ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/daytime-ratio-analysis"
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
        📖 分析記事「千代田区が1355%になる理由」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          この比率が100%を超える自治体は586と、全体の3分の1にとどまります。
          上位は千代田区の1,355.4%を筆頭に、中央区374.4%、港区373.4%と
          都心のオフィス街が並び、夜の人口の何倍もの人が昼間に集まる
          「働く場所」そのものです。顔ぶれは都心だけではなく、名古屋港の
          物流・工場が集まる飛島村282.5%や、復興作業の拠点となっている
          大熊町588.6%など、産業の集積が昼の人口を押し上げる例も目立ちます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          一方で、七ヶ浜町67.1%や舟橋村70.7%のように100%を大きく
          下回る自治体は、住民が昼間に市街地へ出ていくベッドタウンです。
          比率の低さは街の勢いの弱さを示すものではなく、「住む場所」として選ばれている
          ことの裏返しでもあります。昼の活気と夜の暮らしは別の顔なので、
          この比率は人口の多さと並べて見るのがおすすめです。昼間に人が
          集まる街では飲食店の集積も進みやすく、その関係は
          <a href="/articles/daytime-restaurant-density-analysis" style={{ color: "#2563eb" }}>
            昼間人口と飲食店密度の分析
          </a>
          で確かめています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}昼夜間人口比率は、夜間人口（常住人口）に対する昼間人口の割合です。100%を超える自治体は586で全体の3分の1にとどまり、残りの3分の2は昼間に人が出ていく側です。千代田区1,355.4%、中央区374.4%、港区373.4%という都心の数字は、住民の何倍もの人が働きに集まる姿を示します。一方、飛島村282.5%は港湾・工場の集積、大熊町588.6%は復興作業の拠点という事情が背景にあります。比率の高さは「働く場所・集まる場所」としての性格の強さであり、住む場所としての評価とは別の軸です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}下位の七ヶ浜町67.1%や舟橋村70.7%のようなベッドタウンは、住民が昼間に近隣市で働き・学ぶ構造です。比率の低さは街の勢いの弱さを示すものではなく、住宅地として選ばれていることの裏返しでもあります。ただし、昼間に人が少ない地域では、飲食店や小売店の集積が進みにくく、買い物や外食は近隣市に頼る形になりやすい面があります。移住先を比べる際は、通勤先までの距離とあわせて、昼の街の姿と夜の暮らしの両方を想像することが大切です。飲食店密度の分析では、昼間人口と店舗集積の関係も確かめています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は総務省統計局「令和2年国勢調査」従業地・通学地集計で、2020年時点の値です。対象は全国の市区町村です。テレワークの普及など、2020年以降の働き方の変化は反映されていないため、現在の昼の姿とはずれている可能性があります。また、観光客や買い物客は昼間人口に含まれないため、観光地の昼のにぎわいはこの数字以上である場合があります。比率は人口規模の小さい自治体ほど振れやすく、大規模事業所の立地一つで大きく変わります。街の性格を大づかみに知るための指標として、人口や産業構成と組み合わせて使ってください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}働く場所と住む場所の関係は、交通政策やまちづくりの前提にもなります。昼間人口の多い地域では、通勤交通の容量や昼の飲食・商業の集積が論点になり、夜間人口の多い地域では、住宅地としての静けさや子育て環境の維持が論点になります。テレワークの普及でこの関係は少しずつ変わりつつありますが、産業の集積そのものが短期間で移動することはありません。比率は街の性格を大づかみに示す指標として、産業構成や交通アクセスと組み合わせて読んでください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の中央値は96.9%で、100%を超える自治体は584、90%を下回る自治体は418あります。飛島村282.5%は港湾と工場の集積、大熊町588.5%は復興作業の拠点という事情であり、千代田区1,355.4%は夜間人口約6万7千人を分母にした値です。比率の大きさは分母の小ささにも左右されます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}住む場所として評価する場合は、比率の高低をそのまま良し悪しに読み替えないでください。七ヶ浜町67.1%や舟橋村70.7%のような低い値は、住民が近隣市で働き学ぶベッドタウンの姿です。比率で街の性格をつかみ、夜間人口の規模と産業の顔ぶれを重ねて判断するのが実践的な使い方です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="夜間人口(常住人口)に対する昼間人口の割合です。100%を超えるほど、通勤・通学で流入する人が流出する人より多いことを意味します。令和2年(2020年)国勢調査に基づきます。"
        formula="昼間人口 ÷ 夜間人口 × 100"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.daytimeRatio?.toFixed(1) ?? "0.0"}`,
        }}
      source={dataSources["daytime-ratio"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.daytimeRatio.toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <RankingTools slug="daytime-ratio" />
      <RankingCommentary slug="daytime-ratio" />

    </main>
  );
}
