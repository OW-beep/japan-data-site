import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities2025 } from "../../../lib/city2025";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/elderly-home" },
  title: "全国自治体 高齢者施設数ランキング｜旭川市が「福祉の街」の理由",
  description:
    "老人ホーム1施設あたりの高齢者人口をランキング形式で比較。介護老人福祉施設・養護老人ホーム・有料老人ホームを合算した、最新(2023年度)のデータです。",
};

export default function ElderlyHomeRankingPage() {
  const all = getMunicipalities2025().filter(
    (c) => c.elderlyHomeCount != null && c.elderlyPopulation > 0
  );

  const zeroCount = all.filter((c) => c.elderlyHomeCount === 0).length;

  const ranking = all
    .filter((c) => (c.elderlyHomeCount ?? 0) > 0)
    .map((c) => ({
      ...c,
      elderlyPerFacility: c.elderlyPopulation / (c.elderlyHomeCount ?? 1),
    }))
    .sort((a, b) => a.elderlyPerFacility - b.elderlyPerFacility)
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
        🏡 高齢者施設数ランキング
      </h1>

      <DataAsOf text="施設数:2023年度、高齢者人口:令和7年国勢調査(確定値)" />

      <a
        href="/articles/elderly-home-analysis"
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
        📖 分析記事「旭川市が福祉の街と呼ばれる理由」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          老人ホーム1施設あたりの高齢者人口の中央値は1,380人です。最も少ない西興部村は165人、粟国村は245人、階上町は252人と、小規模な自治体ほど「高齢者あたりの施設」が多くなります。小さな施設でも地域の中にあれば、この数字は小さくなります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          一方で、老人ホームが1施設もない自治体は94あります。近隣市町村と広域で施設をまかなう地域も多く、「ない」ことは福祉の弱さと同義ではありません。ただ、住み慣れた地域で介護を受けたいという希望との距離は、老後の住まいを考えるときに確認しておきたい点です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}老人ホーム1施設あたり高齢者人口の中央値は1,380人で、西興部村165人、粟国村245人、階上町252人と、小規模自治体ほど高齢者あたりの施設が多くなります。小さな施設でも地域の中にあれば数字は小さくなります。一方、老人ホームが1施設もない自治体は94あります。ただし、住み慣れた地域で介護を受けたいという希望との距離は、老後の住まいを考えるときに確認しておきたい点です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}施設の数だけでは、定員や入所のしやすさは分かりません。介護老人福祉施設・養護老人ホーム・有料老人ホームを合算した値であり、施設の種類によって入所条件や費用が異なります。出典は施設数が2023年度、高齢者人口は令和7年国勢調査です。親の介護や自分の老後を考える読者は、自治体の介護保険事業計画や施設の空き状況とあわせて確認してください。医師数や高齢化率と重ねると、支える体制の姿が見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の中央値は施設1つあたり高齢者1,380人、低い側10%の境目は663人、高い側10%の境目は2,701人です。下位には松伏町8,445人、城陽市8,069人、向日市7,481人のように都市部の自治体が並び、高齢者の人数に対して施設数が少ない姿が見えます。上位50自治体には北海道11、宮崎県6、青森県5が含まれます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}例外として、1位の双葉町54人は人口211人の自治体に施設があるという特殊な構成です。西興部村165人や粟国村245人も小規模自治体であり、施設が1つあるだけで数値が小さくなります。順位の良さが入所のしやすさを保証するわけではありません。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順は、この数値で候補を絞り、施設の定員と種類を確認し、入所待ちの状況と近隣自治体の施設利用の可否を確かめることです。施設が1つもない自治体は94ありますが、広域でまかなう地域も多く、ないこと自体が福祉の弱さと同義ではありません。老後の住まいを考える際は、住み慣れた地域で介護を受けられるかどうかを個別に確認してください。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}施設の種類の違いも確認が必要です。特別養護老人ホーム、介護老人保健施設、有料老人ホームでは入所条件や費用が異なり、数が多くても希望する種類がなければ選択肢にはなりません。このランキングは施設数の集計であり、定員やサービスの質を含んでいません。親の介護を考える場合は、候補地の施設一覧と空き状況、医療機関との連携まで個別に確かめることが欠かせません。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の上位と下位では、施設の成り立ちも異なります。小規模自治体の施設は地域の雇用と見守りの拠点としての役割も担い、都市部の施設は入所待ちの解消が課題になりがちです。数値の比較に加えて、自治体の介護保険事業計画で施設整備の方向を確認すると、将来の受け皿の姿も見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}施設あたりの高齢者数が少ない地域では、施設が地域の中心的な雇用先になっている場合もあります。介護の受け皿の厚みは、働く人の確保と一体の問題です。候補地では施設の数だけでなく、介護職員の充足や医療機関との連携といった担い手の面も確認してください。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="人"
        definition="老人ホーム(介護老人福祉施設・養護老人ホーム・有料老人ホームの合算)1施設あたりの高齢者人口です。数字が小さいほど、高齢者人口に対して施設に余裕があります。老人ホームが1施設もない自治体は対象から除外しています。"
        formula="高齢者人口 ÷ 老人ホーム数"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${Math.round(ranking[0]?.elderlyPerFacility ?? 0).toLocaleString()}`,
        }}
      source={dataSources["elderly-home"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={Math.round(city.elderlyPerFacility).toLocaleString()}
            unit="人/施設"
          />
        ))}
      </div>

      <RankingTools slug="elderly-home" />
      <RankingCommentary slug="elderly-home" />

    </main>
  );
}
