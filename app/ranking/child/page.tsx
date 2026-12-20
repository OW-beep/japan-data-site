import type { Metadata } from "next";
import { AgeClusterNav } from "../ClusterNav";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { getAgeRows, nationalRates } from "../../../lib/ageRates";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/child" },
  title: "子ども人口割合ランキング【2025年国勢調査】子供が多い市町村TOP100",
  description:
    "令和7年国勢調査(確定値)に基づく、子ども(15歳未満)の割合が高い市区町村のランキング。子供が多い市町村の上位100自治体と、2020年からの全国の変化をまとめました。",
};

export function generateMetadata() {
  return withTop1("child", baseMetadata);
}

export default function Page() {
  const { rows, label, use2025 } = getAgeRows();
  const nat = nationalRates(rows);
  // 上位100自治体を表示(以前は50)
  const ranking = rows
    .map((c) => ({ ...c, rate: c.childRate }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 100);

  return (
    <div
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
        👶 子ども人口割合ランキング
      </h1>

      <DataAsOf text={`${label}(総務省統計局)`} />

      {use2025 && (
        <p style={{ color: "#4b5563", lineHeight: 1.8 }}>
          全自治体を合わせた全国の子ども(15歳未満)の割合は{nat.child.toFixed(1)}%で、2020年の
          {nat.child2020.toFixed(1)}%から{Math.abs(nat.child - nat.child2020).toFixed(1)}ポイント
          {nat.child >= nat.child2020 ? "上昇" : "低下"}しました。
        </p>
      )}

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          全国の割合が10.8%まで下がるなか、上位には沖縄県と離島部が
          並びます。1位の三島村24.7%は全国の2倍超で、十島村20.1%、
          八重瀬町19.5%、南風原町18.7%と続きます。顔ぶれのもう一つの
          軸は、熊本市近郊の嘉島町18.7%のような、子育て世代が流入する
          大都市近郊の町で、「出生が多い地域」と「子育て世代が移り
          住む地域」の2タイプが上位を作っています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          ただし、この割合は年齢構成の結果であり、「子育て支援の
          手厚さ」そのものを測る指標ではありません。15%以上の自治体は
          48しかなく、半数の869自治体は10%を下回ります。また人口の
          小さな村では、子どもの数が数十人動くだけで順位が大きく
          変わります。割合だけでなく子どもの実数や保育の受け皿と
          合わせて見ることが大切で、見方は
          <a href="/articles/child-friendly-city-data-guide" style={{ color: "#2563eb" }}>
            子育てしやすい街のデータガイド
          </a>
          にまとめています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}子ども人口割合は、出生率とは似て非なる指標です。出生率は「生まれる子どもの多さ」、こちらは「今その土地に暮らす0〜14歳の割合」で、子育て世代の転入・転出が直接反映されます。三島村24.7%のような離島の上位は出生の多さが背景にある一方、嘉島町のように大都市近郊で割合が高い町は、住宅開発とともに子育て世代が移り住んだ結果です。同じ上位でも成り立ちが違うため、順位表の顔ぶれは「生まれる地域」と「選ばれる地域」の二つの物語が混ざっています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}子育て世帯の移住先選びでは、この割合は「同世代の子どもがどれくらいいるか」の目安になります。割合が高い地域では、保育園や小学校の存続、子ども向けの行事や習い事の選択肢が維持されやすい面があります。一方で、割合が高くても子どもの絶対数が少なければ、学校の統廃合や部活動の選択肢といった課題は残ります。保育園1施設あたりの子ども人口や小学校1校あたりの子ども人口とあわせて、「受け皿の余裕」と「規模」の両方を確認するのが実践的です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は令和7年国勢調査（確定値）で、対象は全国1,741市区町村、全国の割合は10.8%です。人口の小さな村では、1世帯の転入で割合が数ポイント動くこともあるため、上位の細かな順位差には意味を持たせすぎないことが大切です。また、15歳未満という区切りは中学生までを含むため、未就学児の多さを知りたい場合は保育関連の指標が別途必要です。割合は年齢構成の「結果」であり、子育て支援策の手厚さそのものを測るものではない点も、読み方の前提になります。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}子ども人口割合は、地域の将来像の先行指標でもあります。割合が高い地域は、数年後に小学校・中学校の児童生徒数が維持されやすく、地域行事やスポーツ少年団といった活動の担い手も確保しやすい面があります。割合が低い地域では、学校の統廃合や保育施設の定員見直しが議論されやすくなります。ただし、割合の変化は転入・転出で比較的速く起こるため、住宅開発の予定や自治体の子育て支援策とあわせて見ると、数年先の姿が想像しやすくなります。順位は現時点の年齢構成の記録として読んでください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位50自治体のうち22を沖縄県が占める一方、嘉島町や合志市のように大都市近郊で子育て世代が移り住む町も混ざっています。1位の三島村は人口361人の24.7%で、子どもの実数はおよそ90人です。割合の突出と子どもの人数の多さは別の話であり、学校や保育の規模を考える際は実数を必ず並べて確認してください。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}読み解く順序は、割合で候補を絞り、子どもの実数、保育施設1つあたりの子ども人口、出生率の順に重ねることです。出生率が高くても転出が多ければ割合は伸びず、逆に出生率が中位でも子育て世代の転入が続けば割合は高くなります。分布の中央値は10.0%、高い側10%の境目は13.0%で、15%を超える自治体は少数派です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="総人口に占める15歳未満人口の割合"
        formula="子ども人口 ÷ 総人口 ×100"
        example={{
          name:
            ranking[0]?.name ?? "",
          value: Number(
            ranking[0]?.rate.toFixed(2) ??
              0
          ),
        }}
      source={dataSources["child"]}
      />


      <AdSense />

      <div
        style={{
          marginTop: 20,
        }}
      >
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.rate.toFixed(2)}
            unit="%"
          />
        ))}
      </div>

      <RankingTools slug="child" />
      <RankingCommentary slug="child" />

      <AgeClusterNav current="/ranking/child" />
    </div>
  );
}