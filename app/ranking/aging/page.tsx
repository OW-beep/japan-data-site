import Link from "next/link";
import { AgeClusterNav } from "../ClusterNav";
import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import RankingJsonLd from "../../../components/RankingJsonLd";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";

import { getAgeRows, nationalRates } from "../../../lib/ageRates";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/aging" },
  title: "高齢化率ランキング【2025年国勢調査】市町村別TOP100",
  description:
    "令和7年国勢調査(確定値)に基づく、全国の市区町村の高齢化率(65歳以上人口の割合)ランキング。上位100自治体を掲載し、2020年からの全国の変化も確認できます。",
};

export function generateMetadata() {
  return withTop1("aging", baseMetadata);
}

export default function Page() {
  const { rows, label, use2025 } = getAgeRows();
  const nat = nationalRates(rows);
  const ranking = rows
    .map((c) => ({ ...c, rate: c.elderlyRate }))
    .sort((a, b) => b.rate - a.rate);

  // 上位100自治体を表示(以前は50)
  const top50 = ranking.slice(0, 100);

  const average =
    ranking.reduce(
      (sum, c) => sum + c.rate,
      0
    ) / ranking.length;

  return (
    <main
      style={{
        maxWidth: 980,
        margin: "0 auto",
        padding: "28px 24px",
      }}
    >
      <RankingJsonLd path="/ranking/aging" title="高齢化率ランキング" items={top50} />
      <h1
        style={{
          fontSize: 38,
          fontWeight: 800,
          marginBottom: 10,
        }}
      >
        全国自治体 高齢化率ランキング
      </h1>

      <DataAsOf text={`${label}(総務省統計局)`} />

      <p
        style={{
          color: "#4b5563",
          lineHeight: 1.8,
          marginBottom: 30,
        }}
      >
        全国自治体の高齢化率を比較しています。
        高齢化率は65歳以上人口が総人口に占める割合です。
        {use2025 && (
          <>
            全自治体を合わせた全国の高齢化率は{nat.elderly.toFixed(1)}%で、2020年の
            {nat.elderly2020.toFixed(1)}%から{(nat.elderly - nat.elderly2020).toFixed(1)}ポイントの
            {nat.elderly >= nat.elderly2020 ? "上昇" : "低下"}です。
          </>
        )}
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          上位は小規模な町村が占めます。1位の群馬県南牧村は68.9%で、
          50%以上の自治体は111、40%以上は611と、全体の3分の1を
          超えます。ただし上位5自治体はいずれも人口2,000人未満の村で、
          人口10万人以上の277自治体では、40%を超えるのは北海道小樽市
          (42.2%)だけです。高齢化率の高さは、まず「規模の小さな自治体」
          の現象として表れています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          もう一つ知っておきたいのは、「全国平均」とのずれです。全国の
          高齢化率28.7%は人口の多い都市に引っ張られた加重平均で、
          自治体を1つずつ並べた中央値は36.4%あります。つまり「ふつうの
          自治体」はすでに36%台です。逆に20%を切るのは26自治体だけで、
          東京都中央区(14.2%)のような都心部が中心です。
          <a href="/articles/aging-doctors-mismatch-analysis" style={{ color: "#2563eb" }}>
            高齢化率と医師数を掛け合わせた分析
          </a>
          では相関が−0.14と弱く、高齢化が進んだ自治体ほど医師が少ない
          とは限らない点も、あわせて確認したいところです。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}高齢化率は「65歳以上人口÷総人口」で、分子と分母の両方が動きます。若い世代が転出すれば高齢者の数が変わらなくても率は上がり、逆に子育て世代が流入すれば下がります。南牧村68.9%のような上位の村では、高齢者の絶対数自体は数百人規模でも、若い世代の少なさが率を押し上げています。率の高さは「高齢者が多い」ことと「若い人が少ない」ことの合成であり、どちらの要因が大きいかで、地域の課題も対策も変わってきます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}老後の住まいや親の介護を考える読者にとって、高齢化率だけで判断するのは早計です。率が高い地域は、介護サービスや医療機関が高齢者向けに整っている場合もありますし、逆に担い手不足が課題になっている場合もあります。医師数や老人ホームの施設数、単独世帯割合と重ねて見ることで、「支える体制」の姿が見えてきます。また、人口10万人以上の市では高齢化率40%超は小樽市だけという事実は、都市部では高齢化が進んでも若い世代の流入が率を抑える構造を示しています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は令和7年国勢調査（確定値）で、対象は全国1,741市区町村です。全国の高齢化率28.7%は人口の多い都市に引っ張られた加重平均であり、自治体を1つずつ並べた中央値は36.4%あります。「平均的な自治体」の姿を知りたい場合は中央値、全国全体の姿を知りたい場合は加重平均と、目的に応じて使い分けてください。国勢調査は5年に1度のため、施設の新設や大規模な転入があった地域では、現在の年齢構成とずれている可能性があります。年齢構成の変化は、子ども人口割合や少子高齢化ギャップのページでも確認できます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}高齢化の進み方は、自治体の将来の姿を考える手がかりにもなります。高齢化率が高い地域では、介護・医療の需要が今後も続く一方、働き手や地域の担い手の確保が課題になります。率が低い地域でも、高齢者の絶対数が多ければ介護需要の規模は大きくなります。率と実数の両方を見ることで、需要の「濃さ」と「大きさ」を区別できます。親の介護や自分の老後を考える読者は、率の順位よりも、住む地区の医療・介護の受け皿と、家族との距離という具体的な条件を優先して確認してください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}例外的な顔ぶれにも注意が必要です。最も低い福島県大熊町14.0%は帰還する世帯の構成を反映した値で、東京都中央区14.2%や小笠原村14.6%とは成り立ちが異なります。自治体を並べた分布では、低い側10%の境目が25.5%、高い側10%の境目が47.6%であり、中央値36.4%を挟んで幅の広い分布になっています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}介護や老後の住まいを考える場合は、率の次に高齢者の実数を確認してください。1位の南牧村は人口1,260人の68.9%で高齢者はおよそ870人ですが、率が30%台でも人口の多い市では高齢者が数万人規模になります。率、実数、施設と医師の受け皿という順で見ると、順位だけでは分からない需要の大きさが見えてきます。</p>
      </RankingEditorial>

      <MetricBox
        title="高齢化率とは？"
        definition="総人口に占める65歳以上人口の割合"
        unit="%"
        formula="高齢化率 = 高齢者人口 ÷ 総人口 ×100"
        example={{
          name: top50[0].name,
          value: Number(
            top50[0].rate.toFixed(2)
          ),
        }}
      source={dataSources["aging"]}
      />


      <AdSense />

      <div
        style={{
          marginTop: 40,
        }}
      >
        {top50.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.rate.toFixed(2)}
            unit="%"
          />
        ))}
      </div>

      <section
        style={{
          marginTop: 60,
        }}
      >
        <h2>関連ランキング</h2>

        <div
          style={{
            display: "flex",
            gap: 15,
            flexWrap: "wrap",
            marginTop: 20,
          }}
        >
          <Link prefetch={false} href="/ranking/population">
            人口ランキング
          </Link>

          <Link prefetch={false} href="/ranking/birth-rate">
            出生率ランキング
          </Link>

          <Link prefetch={false} href="/ranking/child">
            子ども人口ランキング
          </Link>

          <Link prefetch={false} href="/ranking/density">
            人口密度ランキング
          </Link>
        </div>
      </section>

      <RankingTools slug="aging" />
      <RankingCommentary slug="aging" />

      <AgeClusterNav current="/ranking/aging" />
    </main>
  );
}