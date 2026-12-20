import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalitiesForHouseholds } from "../../../lib/households2025";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { HouseholdClusterNav } from "../ClusterNav";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/household" },
  title: "全国自治体 単独世帯割合ランキング",
  description:
    "全国自治体の単独世帯割合(一人暮らし世帯の割合)をランキング形式で比較。都市部と震災復興地域、それぞれ異なる背景を解説します。",
};

export default function Page() {
  // 人口と世帯数は、必ず同じ年にそろえる。令和7年の世帯数が取得済みなら令和7年、未取得なら令和2年(lib/households2025.ts)
  const { list, label, use2025 } = getMunicipalitiesForHouseholds(true);
  const ranking = list
    .filter((c) => c.households != null && c.households > 0)
    .map((c) => ({
      ...c,
      ratio:
        ((c.singleHouseholds ?? 0) / (c.households ?? 1)) * 100,
      avgSize: c.population / (c.households ?? 1),
    }))
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 50);

  const average =
    ranking.reduce((s, c) => s + c.ratio, 0) / ranking.length;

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
        🏠 単独世帯割合ランキング
      </h1>

      <DataAsOf text={`${label}(総務省統計局)`} />

      <a
        href="/articles/household-analysis"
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
        📖 都心と被災地、単独世帯が多い2つの理由を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          単身世帯率の中央値は35.0%で、50%を超える自治体は92あります。上位には大熊町(84.6%)、占冠村(76.4%)、青ヶ島村(75.0%)のように、帰還の動きやリゾート、離島といった事情を持つ自治体と、新宿区(70.2%)のような都心が並びます。平均世帯人員で見ると、大熊町は1.23人です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          単身世帯率は、高齢者の一人暮らしだけでなく、若い単身者の流入や寮・社宅の存在でも上がります。最も低い川北町は13.7%で、家族世帯を中心とした構成です。「単身世帯が多い=高齢化が進んでいる」と決めつけず、年齢構成とあわせて読むことが大切です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}単独世帯割合の中央値は35.0%で、50%を超える自治体が92あります。上位の大熊町84.6%は帰還世帯の多くが単身・二人世帯である事情、占冠村76.4%はリゾート関連の単身者、青ヶ島村75.0%は離島の世帯構成、新宿区70.2%は都心の単身世帯の集積と、背景はそれぞれ異なります。最も低い川北町13.7%は家族世帯が中心の構成です。「単身世帯が多い＝高齢化が進んでいる」とは限らず、若い単身者の流入や寮・社宅の存在でも率は上がります。年齢構成とあわせて読むことが欠かせません。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}一人暮らしの街選びでは、この割合は「単身向けの住宅や店舗がどれくらいそろっているか」の手がかりになります。単独世帯が多い地域では、ワンルームの供給や一人で利用しやすい飲食店・サービスが発達しやすい面があります。一方、高齢者の単独世帯が多い地域では、見守りや買い物支援といった地域の支え合いの仕組みが論点になります。老後の住まいを考える場合は、単独世帯割合に加えて、高齢化率や老人ホームの施設数、買い物のしやすさを示す指標を重ねて確認するのが実践的です。平均世帯人員のランキングと見比べると、世帯構成の姿がより立体的に見えます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}このページは令和7年国勢調査に基づく世帯データをもとに、全国の市区町村を対象にしています。単独世帯には、学生や単身赴任者、高齢者の一人暮らしなど、年齢も事情も異なる世帯がすべて含まれます。施設に入所している人は世帯の数え方に含まれない場合があるため、介護施設の多い地域では実態とずれることがあります。また、国勢調査は5年に1度のため、大学の新設や大規模マンションの竣工といった変化は次の調査まで反映されません。割合は世帯構成の「今の姿」を示すもので、地域の将来像は年齢構成や人口の動きと組み合わせて読んでください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}世帯構成の変化は、住宅需要や地域サービスの形にも影響します。単独世帯が多い地域では、小規模な賃貸住宅や、一人で利用しやすい商業・サービスへの需要が高まります。高齢者の単独世帯が多い地域では、配食や見守り、移動支援といった生活支援の仕組みが論点になります。自治体の施策を考える上でも、単独世帯割合は年齢構成と組み合わせて読むことで、必要な支援の種類が見えてきます。順位は世帯の姿の記録であり、その背景にある年齢や事情まで含めて理解することが大切です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位の成り立ちは大きく分かれます。大熊町84.6%や双葉町80.6%は帰還世帯の構成、占冠村76.4%はリゾート関連の単身者、新宿区70.2%や渋谷区67.4%は都心の単身世帯の集積です。上位50自治体には東京都17、北海道9、沖縄県8が含まれ、都市型と特殊事情型が混在しています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}単身世帯の中身を見分ける手順は、この割合の次に高齢化率を確認し、20代の純移動を重ねることです。高齢化率が高ければ高齢の1人暮らし、20代の流入が多ければ若い単身者が中心と推測できます。中央値は35.0%、50%を超える自治体は92あり、最も低い川北町13.7%との開きは家族世帯中心の地域との対比を示しています。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地選びでは、単独世帯割合が高い地域ほど単身向け住宅や一人で利用しやすい店舗がそろいやすい面があります。反対に割合の低い地域は家族世帯が中心で、子育て世帯向けの環境が整いやすい傾向があります。どちらの暮らし方に合うかは世帯の形で異なるため、割合の大小を優劣ではなく街の性格として読んでください。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="全世帯のうち一人暮らし(単独)世帯が占める割合"
        formula="単独世帯割合 = 単独世帯数 ÷ 総世帯数 × 100"
        example={{
          name: `例：${ranking[0].name}`,
          value: ranking[0].ratio,
        }}
      source={{
        ...dataSources["household"],
        dataYear: label,
        ...(use2025 ? { sourceName: "e-Stat「令和7年国勢調査 人口等基本集計」(総務省統計局)" } : {}),
      }}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.ratio.toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <HouseholdClusterNav current="/ranking/household" />
      <RankingTools slug="household" />
      <RankingCommentary slug="household" />

    </div>
  );
}
