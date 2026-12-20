import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/unemployment" },
  title: "全国自治体 完全失業率ランキング",
  description:
    "全国自治体の完全失業率をランキング形式で比較。福岡県筑豊地方の旧産炭地がなぜ上位に並ぶのか、その背景を解説します。",
};

export default function Page() {
  const ranking = getMunicipalities()
    .filter(
      (c) =>
        c.unemployedCount != null &&
        c.laborForceCount != null
    )
    .map((c) => {
      const labor =
        (c.laborForceCount ?? 0) + (c.unemployedCount ?? 0);
      return {
        ...c,
        rate:
          labor > 0
            ? ((c.unemployedCount ?? 0) / labor) * 100
            : 0,
      };
    })
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 50);

  const average =
    ranking.reduce((s, c) => s + c.rate, 0) / ranking.length;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        💼 完全失業率ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/unemployment-analysis"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#fff7ed",
          color: "#c2410c",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 完全失業率ランキング分析を読む →
      </a>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="就業者数と完全失業者数の合計(労働力人口)に占める完全失業者数の割合"
        formula="完全失業率 = 完全失業者数 ÷ (就業者数 + 完全失業者数) × 100"
        example={{
          name: `例：${ranking[0].name}`,
          value: Number(ranking[0].rate.toFixed(1)),
        }}
      source={dataSources["unemployment"]}
      />


      <AdSense />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          完全失業率の上位には、北海道の上砂川町(11.9%)と、
          福岡県の福智町・水巻町・川崎町など筑豊地方の町が並びます。
          いずれも旧産炭地。炭鉱の閉山から半世紀以上がたっても、
          雇用構造の転換がいまだ終わっていないことが、統計に
          はっきり残っています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          一方で最も低いのは占冠村(0.6%)など小さな村が占めます。
          自営や家族経営が中心の村では「失業」という状態自体が
          統計に表れにくく、働き手が不足していても失業率は
          上がりません。高齢化が進んだ自治体では、仕事を辞めた人が
          労働力人口から抜けるため、失業率が低く見えることもあります。
          雇用の実態は、有効求人倍率など別の指標とあわせて
          判断してください。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}完全失業率の上位には上砂川町11.9%と、福智町・水巻町・川崎町など筑豊地方の町が並びます。いずれも旧産炭地で、炭鉱の閉山から半世紀以上たっても雇用構造の転換が終わっていないことが統計に残っています。一方、最も低いのは占冠村0.6%など小さな村が占めます。高齢化が進んだ自治体では、仕事を辞めた人が労働力人口から抜けるため、率が低く見えることもあります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}雇用の実態は、有効求人倍率や産業構成など別の指標とあわせて判断してください。完全失業率は労働力人口（働く意思のある人）を分母とするため、就業を諦めた人は含まれません。出典は令和2年国勢調査（就業状態等基本集計）で、対象は全国1,741市区町村です。2020年時点の値であり、その後の雇用情勢の変化は反映されていません。働く場を探す読者は、直近の求人動向を個別に確認するのが確実です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位50自治体の所在地は福岡県12、沖縄県8、青森県6と偏っており、旧産炭地と離島部の雇用構造が表れています。上砂川町10.6%、伊是名村9.8%、福智町9.6%が上位です。中央値は3.6%、5%以上の自治体は151あり、分布の裾に雇用課題の残る地域が集まっています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}誤解しやすいのは、失業率が低いことが雇用の豊かさを直接意味しない点です。自営や家族経営が中心の村では失業という状態が統計に表れにくく、高齢化が進んだ自治体では仕事を辞めた人が労働力人口から抜けるため率が低く見えます。双葉町0.0%のような例外は分母の小ささと特殊事情を反映した値です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順は、失業率で候補を絞り、労働力人口の規模と年齢構成を確認し、産業の顔ぶれと有効求人倍率を重ねることです。国勢調査による自治体別の失業率は、毎月公表される全国の失業率とは仕組みが異なります。単年の順位だけで地域の雇用を評価せず、産業転換の経緯とあわせて読むことが大切です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地の雇用を考える場合は、失業率に加えて働く場所の種類を確認してください。製造業の集積する地域、観光や農業が中心の地域、近隣市へ通勤するベッドタウンでは、失業率の意味が異なります。通勤で仕事を得ている地域は、自治体内に事業所が少なくても失業率は低く出ます。昼夜間人口比率と重ねると、住む場所と働く場所の関係が見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の高い側10%の境目は4.9%であり、上位の9%超は分布から大きく離れた地域です。旧産炭地のように産業転換の途上にある地域では、失業率の高さが長年の構造を映しています。候補地の雇用を判断する際は、現在の率に加えて新しい産業の立地や通勤圏の広がりを確認してください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}失業率の読み方では、労働力人口に占める高齢者の割合も意識してください。引退した人が多い地域では分母が小さくなり、働く世代の雇用の姿が率に表れにくくなります。若い世代の就業状況を見たい場合は、20代の純移動や産業の顔ぶれと重ねて確認することが有効です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}雇用は暮らしの基盤であり、率の背景にある産業の経緯まで読むことが大切です。</p>
      </RankingEditorial>

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.rate.toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <RankingTools slug="unemployment" />
      <RankingCommentary slug="unemployment" />

    </div>
  );
}
