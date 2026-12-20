import Link from "next/link";
import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";

import { getMunicipalities } from "../../../lib/municipalities";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { AgeClusterNav } from "../ClusterNav";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/birth-rate" },
  // Bing実績(2026-11-22分析): キーワード「合計特殊出生率」180表示・CTR 1.67%。
  // 財政力指数ランキングと同様、タイトルに1位の実名・実数(徳之島町2.25)を入れた
  title: "合計特殊出生率ランキング【市町村別】1位は徳之島町2.25｜全自治体一覧",
  description:
    "全国自治体の合計特殊出生率をランキング形式で比較。出生率が高い自治体・低い自治体の傾向や地域差がわかります。",
};

export function generateMetadata() {
  return withTop1("birth-rate", baseMetadata);
}

export default function Page() {
  const ranking = getMunicipalities()
  .filter(
    (c) =>
      c.birthRate != null &&
      c.birthRate > 0
  )
  .sort(
    (a, b) =>
      (b.birthRate ?? 0) -
      (a.birthRate ?? 0)
  );

const top50 = ranking.slice(0, 50);

  const average =
    ranking.reduce(
      (sum, c) => sum + (c.birthRate ?? 0),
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
      <h1
        style={{
          fontSize: 38,
          fontWeight: 800,
          marginBottom: 10,
        }}
      >
        出生率ランキング
      </h1>

      <DataAsOf />

      <p
        style={{
          color: "#4b5563",
          lineHeight: 1.8,
          marginBottom: 12,
        }}
      >
        全国自治体の合計特殊出生率を比較しています。
        数値が高いほど、女性一人あたりが生涯に産む子どもの人数が多いことを示します。
      </p>

      <p
        style={{
          fontSize: 13,
          color: "#9ca3af",
          marginBottom: 20,
        }}
      >
        出典：厚生労働省「人口動態保健所・市区町村別統計」(平成30年〜令和4年)。
        市区町村別の出生率はこの統計が数年に1度公表するもので、
        毎年更新されるものではありません。人口の少ない自治体では、
        統計的な変動を抑えるためベイズ推定という手法で補正された値です。
      </p>

      <a
        href="/articles/birth-rate"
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
        📖 なぜ鹿児島・沖縄の島しょ部が上位なのか、分析記事を読む →
      </a>

      <MetricBox
        title="指標定義"
        definition="合計特殊出生率"
        unit=""
        formula="15〜49歳女性の年齢別出生率を合計した指標"
        example={{
          name: top50[0]?.name ?? "",
          value: Number(
            top50[0]?.birthRate?.toFixed(2) ?? 0
          ),
        }}
      source={dataSources["birth-rate"]}
      />


      <AdSense />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          出生率の上位は、鹿児島県の徳之島町(2.25)・天城町(2.24)、
          沖縄県の宜野座村(2.20)と、奄美・沖縄の離島が独占します。
          島ぐるみで子育てをする文化と、住宅にゆとりがあることが
          背景にあると見られます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          下位には豊島区・中野区といった大都市の区と並んで、
          大阪府豊能町(0.92)が入ります。豊能町は
          <Link prefetch={false} href="/ranking/retail-access" style={{ color: "#2563eb", textDecoration: "underline" }}>
            高齢者あたり小売店数
          </Link>
          でも数値が低い側でも目立つ水準で、「高齢化したニュータウン」の象徴的な
          存在です。なお人口の少ない自治体では年ごとの変動が
          大きいため、順位は単年ではなく傾向で見ることを
          おすすめします。子育て環境の多面的な見方は
          <Link prefetch={false} href="/articles/child-friendly-city-data-guide" style={{ color: "#2563eb", textDecoration: "underline" }}>
            子育てしやすい街の見方ガイド
          </Link>
          にまとめています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}合計特殊出生率は「1人の女性が一生の間に産む子どもの数の目安」で、人口を維持する水準はおおむね2.07程度とされます。1位の徳之島町2.25はその水準を超えていますが、全国の自治体の大半は1台前半から半ばに分布しており、上位の離島と中央値付近の自治体では、子どもの生まれ方に大きな開きがあります。ただし、これは「その年に生まれた子どもの数」をもとにした期間指標で、実際にその地域で育つ子どもの数とは別です。進学や就職で若者が転出する地域では、生まれた子どもの数と、将来その土地に残る人数は一致しません。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}上位に奄美・沖縄の島々が並ぶ一方で、下位には都心の区が並びます。都心では単身世帯や夫婦のみの世帯が多く、子どもを持つ世帯が郊外へ移る動きも重なるため、率が低く出ます。これは「子育てに不向き」という評価ではなく、世帯構成と住まい方の違いの表れです。子育て環境を考える読者は、出生率だけでなく、子ども人口割合や保育園あたりの子ども人口、学校の規模といった「実際に子どもが暮らしている姿」を映す指標と組み合わせることで、支援の手厚さや同世代の多さを立体的に把握できます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}このデータは厚生労働省「人口動態保健所・市区町村別統計」による2018〜2022年の5年計で、対象は全国1,741市区町村です。5年分を合算することで、小規模自治体の年ごとの振れをならしていますが、それでも人口の少ない自治体では数件の出生の増減で順位が動きます。また、5年計の値は直近単年の全国値とは算出方法が異なるため、ニュースで報じられる全国の合計特殊出生率と直接比べることはできません。順位の細かな上下よりも、1.5前後なのか、2に近いのかといった水準の違いとして読むのが、この指標の使い方として適切です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}子育て支援策との関係も、単純な因果では語れません。出生率の高い地域が必ずしも支援策に手厚いわけではなく、住宅事情や家族形態、働き方の地域差が大きく影響します。逆に、支援策を充実させた自治体では、子育て世代の転入が先に増え、子ども人口割合や婚姻の動きに表れることがあります。政策の効果を見たい場合は、出生率の順位よりも、転入超過や子ども人口の推移を数年単位で追う方が実態に近づきます。この指標は地域の家族形成の姿を映す鏡として、他の人口指標と組み合わせて読んでください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位50自治体の所在地は沖縄県21、鹿児島県12、熊本県5と南九州・沖縄に集中します。ただし南風原町2.10や宮古島市2.06のように人口4万〜5万人規模でも上位に入る例があり、すべてが小規模自治体の偶然の変動というわけではありません。単年の順位に加えて、子ども人口割合と転入の動きを重ねると、出生の多さが地域に残っているかどうかを判断できます。</p>
      </RankingEditorial>

      <div
        style={{
          marginTop: 35,
        }}
      >
        {top50.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={(city.birthRate ?? 0).toFixed(2)}
            unit=""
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
            gap: 14,
            flexWrap: "wrap",
            marginTop: 18,
          }}
        >
          <Link prefetch={false} href="/ranking/population">
            人口ランキング
          </Link>

          <Link prefetch={false} href="/ranking/child">
            子ども人口ランキング
          </Link>

          <Link prefetch={false} href="/ranking/aging">
            高齢化率ランキング
          </Link>

          <Link prefetch={false} href="/ranking/density">
            人口密度ランキング
          </Link>
        </div>
      </section>

      <AgeClusterNav current="/ranking/birth-rate" />
      <RankingTools slug="birth-rate" />
      <RankingCommentary slug="birth-rate" />

    </main>
  );
}