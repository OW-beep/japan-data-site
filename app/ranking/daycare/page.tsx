import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities2025 } from "../../../lib/city2025";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/daycare" },
  title: "全国自治体 保育園あたり子ども人口ランキング｜保育の余裕度",
  description:
    "全国自治体の保育園1施設あたりの子ども人口をランキング形式で比較。数字が小さいほど、子どもの数に対して保育施設に余裕があることを意味します。データ上の注意点もあわせて解説します。",
};

export function generateMetadata() {
  return withTop1("daycare", baseMetadata);
}

export default function DaycareRankingPage() {
  const all = getMunicipalities2025()
    .filter(
      (c) =>
        c.daycareCount != null &&
        c.daycareCount > 0 &&
        c.childPopulation >= 500
    )
    .map((c) => ({
      ...c,
      childPerDaycare: c.childPopulation / (c.daycareCount ?? 1),
    }))
    .sort((a, b) => a.childPerDaycare - b.childPerDaycare);

  const ranking = all.slice(0, 100);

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
        🧸 保育園あたり子ども人口ランキング
      </h1>

      <DataAsOf text="保育所等数:2023年、子ども人口:令和7年国勢調査(確定値)" />

      <a
        href="/articles/daycare-access"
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
        📖 分析記事「東京23区と大阪の差」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          「数字が小さいほど保育に余裕がある」という読み方は、半分だけ
          正しいものです。上位の高知県室戸市(72人/施設)や山口県
          周防大島町(73人/施設)は、施設が多いというより子どもの絶対数が
          減っている地域で、「入りやすさ」と「子どもが少ないこと」の
          両方が混ざっています。対象1,305自治体の中央値は528人/施設、
          人口10万人以上の市では624人/施設です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          一方、下位には大阪府泉佐野市(9,751人/施設)のように、子育て
          世代が集まって子どもの数が多い都市が並びます。ただしこの指標は
          「子ども人口÷施設数」で、施設ごとの定員や、実際の待機児童数とは
          別の数字です。保育の入りやすさを最終的に判断するには、
          自治体が公表する待機児童数や申込倍率とあわせて確認して
          ください。子育て環境の見方全体は
          <a href="/articles/child-friendly-city-data-guide" style={{ color: "#2563eb" }}>
            子育てしやすい街の見方ガイド
          </a>
          にまとめています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}保育園1施設あたり子ども人口は、小さいほど余裕があるとは限りません。室戸市72人/施設、周防大島町73人/施設のような上位は、施設が多いというより子どもの絶対数が減っている地域です。中央値は528人/施設、人口10万人以上の市では624人/施設です。下位の泉佐野市9,751人/施設のように、子育て世代が集まる都市では数字が大きくなります。この指標は子ども人口を施設数で割った目安で、施設ごとの定員や実際の待機児童数とは別の数字です。定員の大きい園が多い地域では、施設数が少なくても受け皿は確保されている場合があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}子育て世帯の移住先選びでは、自治体が公表する待機児童数や申込倍率、保育料の水準とあわせて確認してください。入りやすさは年齢クラスによっても異なり、0〜2歳児の枠が特に論点になります。出典は保育所等数が2023年（社会福祉施設等調査）、子ども人口は令和7年国勢調査で、対象は全国の市区町村です。施設数には認可保育所などの区分が含まれ、認定こども園の扱いなど集計の範囲を意識して読む必要があります。子ども人口割合と組み合わせると、需要と受け皿のバランスが見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}対象は子ども人口500人以上で保育施設が1つ以上ある1,305自治体に限られます。中央値は施設1つあたり528人、低い側10%の境目は242人、高い側10%の境目は1,127人です。下位の泉佐野市9,751人や三木市6,639人は、子どもの数に対して施設数が少ない都市の姿を示しています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順は、この数値で候補を絞り、施設ごとの定員を確認し、待機児童数と申込倍率を自治体の公表資料で確かめることです。室戸市72人や周防大島町73人のような上位は、施設の多さというより子どもの絶対数の少なさを反映しています。入りやすさと子どもが少ないことの両方が混ざる指標である点を意識してください。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地選びでは、保育の入りやすさに加えて、子どもの同世代がどれくらいいるかも確認してください。施設に余裕があっても子どもの数が減っている地域では、小学校の規模や習い事の選択肢が限られる場合があります。子ども人口割合と出生率を重ねると、保育の受け皿と子育て世帯の集まりの両面が見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の低い側10%の境目は242人、高い側10%の境目は1,127人であり、自治体間で保育の受け皿の厚みに大きな開きがあります。子育て世帯の転入が続く郊外では、施設の整備が子どもの増加に追いつかない場合があります。候補地では待機児童数の推移もあわせて確認してください。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="人"
        definition="保育園(保育所)1施設あたりの子ども人口(15歳未満人口)です。施設1つで受け持つ子どもの人数の目安で、小さいほど余裕があるように見えますが、定員や待機児童数とは別の数字です。子ども人口500人未満の自治体は母数が小さく数値が不安定になるため対象から除外しています。"
        formula="子ども人口(15歳未満) ÷ 保育園数"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.childPerDaycare?.toFixed(0) ?? "0"}`,
        }}
      source={dataSources["daycare"]}
      />


      <AdSense />

      <RankingInsightFAQ
        metricName="保育園1施設あたり子ども人口"
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: `${c.childPerDaycare.toFixed(0)}人`,
        }))}
        totalCount={all.length}
        topNote="子どもの数に対して施設数に余裕があるとされる自治体です。ただし上位には子どもの絶対数が減っている地域も含まれます。"
      />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.childPerDaycare.toFixed(0)}
            unit="人/施設"
          />
        ))}
      </div>

      <RankingTools slug="daycare" />
      <RankingCommentary slug="daycare" />

    </main>
  );
}
