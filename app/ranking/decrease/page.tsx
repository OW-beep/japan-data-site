import type { Metadata } from "next";
import { PopulationClusterNav } from "../ClusterNav";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import RankingJsonLd from "../../../components/RankingJsonLd";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities2025 } from "../../../lib/city2025";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
// 件数は実データから数える(母数の単一定義)。双葉町追加で
// 1,000人未満は45自治体、3,000人未満は193自治体になった。
const ALL = getMunicipalities2025();
const UNDER_1000 = ALL.filter((c) => c.population < 1000).length;
const UNDER_3000 = ALL.filter((c) => c.population < 3000).length;

export const metadata: Metadata = {
  alternates: { canonical: "/ranking/decrease" },
  title: `人口が少ない自治体ランキング｜最も少ない青ヶ島村168人・1,000人未満は${UNDER_1000}自治体【2025年】`,
  description: `2025年国勢調査で、全国${ALL.length.toLocaleString()}自治体を人口が少ない順にランキング。最も少ないのは青ヶ島村168人、次いで渡名喜村233人・野迫川村289人。1,000人未満は${UNDER_1000}自治体、3,000人未満は${UNDER_3000}自治体です。市だけでなく町村も含みます。`,
};

export default function Page() {
  const ranking = getMunicipalities2025()
    .filter((c) => c.population > 0)
    .sort((a, b) => a.population - b.population)
    .slice(0, 50);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <RankingJsonLd path="/ranking/decrease" title="人口が少ない自治体ランキング" items={ranking} />
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        📉 人口が少ない自治体ランキング
      </h1>

      <DataAsOf text="令和7年国勢調査(確定値、総務省統計局)" />

      <MetricBox
        title="指標定義"
        unit="人"
        definition="国勢調査による人口が少ない順に並べたランキング"
        formula="人口が少ない順にソート"
        example={{
          name: `例：${ranking[0].name}`,
          value: ranking[0].population,
        }}
      source={dataSources["decrease"]}
      />


      <AdSense />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-role */}このページの役割は、町村も含めた全自治体を人口の少ない順に並べることです。人口の多い側の一覧は人口ランキング、50万人以上の都市に限った比較は大都市ランキング、「市」という区分だけに絞った小さい順は人口が少ない市ランキングが担います。検索の入口としては、このページが「人口が少ない自治体」全般を受け持つ位置づけです。</p>

        <p style={{ margin: "0 0 10px" }}>
          日本で最も人口が少ない自治体は、東京都の青ヶ島村で168人
          (2025年国勢調査)。渡名喜村(沖縄・233人)、野迫川村
          (奈良・289人)と、離島と山村が並びます。人口1,000人未満の
          自治体は{UNDER_1000}、3,000人未満は{UNDER_3000}にのぼります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          「小さい=衰退」とは限りません。青ヶ島村の課題は人口の
          少なさそのものより、本土との交通アクセスです。本土では
          平成の大合併で自治体の大型化が進みましたが、離島には
          合併という選択肢自体がありません。一方で、職員体制や
          議会など自治体運営の固定費は人口に比例して下がらないため、
          小規模な自治体ほど財政は地方交付税への依存度で見る
          必要があります。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}青ヶ島村168人と、順位表の下の方に並ぶ数千人規模の町村では、暮らしの条件がまったく違います。離島では本土への移動が船や飛行機に限られ、医療や買い物の選択肢は島外との距離で決まります。山村では隣の市まで車で通える場合も多く、人口の少なさそのものより、中心市へのアクセスが生活の便利さを左右します。つまりこの順位は「不便さの順位」ではなく、地理的条件とセットで初めて意味を持つ数字です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}人口が少ない自治体には、行政運営の固定費という構造的な論点があります。議会や役場、上下水道や道路の維持は、人口が少なくても一定の費用がかかるため、1人あたりの行政コストは大きくなりがちです。その不足分を補うのが地方交付税の仕組みで、小規模自治体の財政は交付税への依存度とあわせて見るのが正確です。逆に、住民と行政の距離が近く、地域の行事や相互扶助が濃いことは、数字には表れない暮らしの側面です。移住を考える場合は、人口の絶対数よりも、仕事・医療・交通・冬の条件といった具体的な生活要素を個別に確かめることが大切です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は令和7年国勢調査（確定値）で、対象は全国1,741市区町村です。人口1,000人未満の自治体では、数十人の転出入で割合が大きく動くため、増減率の順位は割り引いて読む必要があります。また、国勢調査人口は調査時点の居住実態に基づくため、住民票を残したまま島外や都市部で暮らす人が多い地域では、台帳上の人口と実感がずれることがあります。このページは上位50自治体（少ない順）を掲載しており、市だけに絞った順位や、人口の多い側の順位は関連ページで確認できます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}小さな自治体への移住を検討する場合は、人口の少なさと引き換えに得られるものと、補う必要があるものを分けて考えるのが有効です。住まいの広さや自然の近さ、地域との関わりの濃さは魅力になる一方、仕事や医療、子どもの進学先は近隣市まで含めた生活圏で確保する設計が必要になります。自治体が公表する移住支援策や空き家バンク、地域おこし協力隊の受け入れ状況も、人口規模だけでは分からない「開かれ方」の手がかりです。順位は入口として、暮らしの具体像は現地の情報で確かめてください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断の手順としては、まず人口の規模帯を確認してください。1,000人未満は45自治体、5,000人未満は320自治体で、同じ「小さい」でも行政の担い手や施設の維持の条件は大きく異なります。次に、離島か山村か、合併を経た自治体かどうかを見ます。上位50自治体の所在地は長野県8、沖縄県7、奈良県6と偏っており、小規模町村が残りやすい地域の構造がそのまま表れています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}例外として、2位の福島県双葉町211人は避難指示の影響で人口が大きく減った自治体であり、長く小規模で推移してきた村と同列に読むことはできません。順位の近さだけで暮らしの条件が近いとは限らないため、交通アクセスと近隣の中心市までの距離を最後に確かめることが大切です。</p>
      </RankingEditorial>

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.population.toLocaleString()}
            unit="人"
          />
        ))}
      </div>

      <RankingTools slug="decrease" />
      <RankingCommentary slug="decrease" />

      <PopulationClusterNav current="/ranking/decrease" />
    </div>
  );
}
