import type { Metadata } from "next";
import { DensityClusterNav } from "../ClusterNav";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import CompareCTA from "../../../components/CompareCTA";
import JsonLd from "../../../components/JsonLd";
import Link from "next/link";
import { getMunicipalities2025 } from "../../../lib/city2025";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingJsonLd from "../../../components/RankingJsonLd";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/density" },
  title: "市区町村 人口密度ランキング｜密度が高い・低い自治体は？",
  description:
    "全国自治体の人口密度(1平方キロメートルあたりの人口)を、高い順・低い順の両方でランキング。都市部の過密と、北海道の山間部など地方の過疎の差がわかります。",
};

export function generateMetadata() {
  return withTop1("density", baseMetadata);
}

export default function Page() {
  const fullRanking = getMunicipalities2025()
    .filter((c) => c.populationDensity != null)
    .sort(
      (a, b) =>
        (b.populationDensity ?? 0) -
        (a.populationDensity ?? 0)
    );

  const ranking = fullRanking.slice(0, 50);

  const lowest = fullRanking[fullRanking.length - 1];

  // 人口密度が低い側の下位50(旧「人口密度が低い自治体ランキング」を統合)
  const sparse = [...fullRanking]
    .filter((c) => (c.populationDensity ?? 0) > 0)
    .sort((a, b) => (a.populationDensity ?? 0) - (b.populationDensity ?? 0))
    .slice(0, 50);
  const hokkaidoInSparse = sparse.filter((c) => c.name.startsWith("北海道")).length;
  const average =
    fullRanking.reduce((s, c) => s + (c.populationDensity ?? 0), 0) /
    fullRanking.length;

  const faq = [
    {
      q: "人口密度が最も高い自治体はどこですか？",
      a: `${ranking[0]?.name}で、1平方キロメートルあたり${(
        ranking[0]?.populationDensity ?? 0
      ).toLocaleString()}人です。全国平均(${Math.round(
        average
      ).toLocaleString()}人/km²)を大きく上回っており、東京都特別区や近隣の都市部が上位を独占しています。`,
    },
    {
      q: "人口密度が最も低い自治体はどこですか？",
      a: `${lowest?.name}で、1平方キロメートルあたり${(
        lowest?.populationDensity ?? 0
      ).toLocaleString()}人です。北海道や山間部、離島の自治体が下位に多く並びます。`,
    },
    {
      q: "人口密度が低い自治体は、どこに多いですか？",
      a: `人口密度が低い順に並べた下位50自治体のうち、北海道の自治体は${hokkaidoInSparse}です。最も低いのは${sparse[0]?.name}で、1平方キロメートルあたり${(
        sparse[0]?.populationDensity ?? 0
      ).toFixed(1)}人です。広い面積に対して人口が少ない山間部・離島・北海道の町村が並びます。ランキングは、このページの後半に掲載しています。`,
    },
    {
      q: "人口密度ランキングは何自治体を対象にしていますか？",
      a: `全国${fullRanking.length.toLocaleString()}自治体(政令指定都市の区・東京都特別区部の集計行を除く)を対象に、人口密度が高い順にランキング化しています。`,
    },
  ];

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <RankingJsonLd
        path="/ranking/density"
        title="人口密度ランキング"
        items={ranking}
      />
      <h1
        style={{
          fontSize: 32,
          marginBottom: 20,
        }}
      >
        🏙️ 人口密度ランキング(高い順・低い順)
      </h1>

      <DataAsOf text="人口:令和7年国勢調査(確定値)、面積:国土地理院" />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          人口密度は、自治体の「面積」に強く左右される指標です。
          最も高い東京都豊島区は23,483人/km²の一方、人口10万人以上の
          市で最も低い北海道北見市は76人/km²と、約300倍の開きがあります。
          ただし北見市の市域には広大な山林・農地が含まれており、
          「密度が低い=まばらに暮らしている」とは限りません。合併で
          市域が広くなった市ほど、密度は低く出る構造があります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          実際に人が住める土地だけを分母にした
          <a href="/ranking/habitable-density" style={{ color: "#2563eb" }}>
            可住地人口密度ランキング
          </a>
          と比べると、順位の顔ぶれが大きく変わります。暮らしの密集感を
          知りたいときは、そちらが実態に近い指標です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}人口密度は人口を面積で割っただけの単純な指標ですが、その単純さゆえに自治体の「形」に強く左右されます。豊島区23,483人/km²のように市域のほぼ全体が市街地の区と、合併で広大な山林を抱えた市では、分母の性質がまったく違います。北見市のように人口10万人以上の市でも密度が76人/km²にとどまるのは、暮らしがまばらだからではなく、市域に農地や山林が広く含まれるためです。密度の順位は、暮らしの密集感というより、自治体の境界の切り方を映す面が大きい指標です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}それでも密度には使い道があります。低密度の地域では、上下水道や道路、公共交通といったインフラを1人あたりで維持するコストが大きくなりやすく、除雪や移動の負担も増えます。高密度の地域では、商業施設や医療機関への距離が短い一方で、住宅価格や騒音、災害時の避難といった論点が出てきます。移住先を比べる際は、密度そのものよりも、可住地人口密度で「実際に人が住む範囲の混み具合」を見て、さらに昼夜間人口比率で昼の姿を確認すると、暮らしの実感に近づきます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は令和7年国勢調査（確定値）の人口と国土地理院の面積データで、対象は全国1,741市区町村です。面積には湖沼や山地も含まれるため、水面の多い自治体や山がちな自治体は密度が低く出ます。また、政令指定都市は市全体の値であり、中心部と郊外・山間部を平均した数字です。区ごとの姿は各市のページで確認できます。密度は年々大きく変わる指標ではありませんが、合併や境界変更があると一夜で変わるため、過去の値と比べる際は自治体の範囲が同じかどうかを確認してください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}密度の読み方をもう一歩進めると、自治体の財政やインフラ維持との関係が見えてきます。低密度の地域では、道路や上下水道、公共交通を住民1人あたりで支える負担が大きくなりやすく、施設の集約や広域連携が論点になります。高密度の地域では、インフラの効率は良い一方、災害時の避難や、緑地・公園の確保といった課題が出てきます。どちらも一長一短であり、密度の高低で地域を評価することはできません。住みたい暮らしの形に合わせて、密度の水準を選ぶための物差しとして使ってください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra2 */}なお、密度の低い自治体の下位50はこのページにあわせて掲載しており、過密と過疎の両端を一度に見比べられる構成にしています。両端の顔ぶれの違い自体が、日本の自治体の多様さを物語っています。</p>
      </RankingEditorial>

      <a
        href="/articles/density-analysis"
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
        📖 なぜ東京都特別区が上位を独占するのか、分析記事を読む →
      </a>

      <p style={{ margin: "0 0 16px" }}>
        <a href="#low" style={{ color: "#0e7490", fontWeight: 700 }}>
          人口密度が低い順の下位50自治体は、このページの後半に掲載しています ↓
        </a>
      </p>

      <MetricBox
        title="指標定義"
        unit="人/km²"
        definition="人口密度は1平方キロメートルあたりの人口です。"
        formula="人口密度 = 人口 ÷ 面積"
        example={{
          name: ranking[0]?.name ?? "",
          value:
            ranking[0]?.populationDensity ?? 0,
        }}
      source={dataSources["density"]}
      />


      <div
        style={{
          background: "#fff",
          padding: 16,
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          marginTop: 20,
          marginBottom: 20,
        }}
      >
        <h2 style={{ fontSize: 20, marginBottom: 8 }}>
          人口密度ランキングの見方
        </h2>
        <p style={{ color: "#374151", lineHeight: 1.9 }}>
          人口密度は「人口 ÷ 面積」で算出されるため、面積の小さい
          都心部の自治体ほど上位に来やすい指標です。上位には
          {ranking[0]?.name}をはじめ東京都特別区・大阪市・
          川崎市など、面積が狭く高層マンションが集積するエリアが
          並びます。一方で下位には、面積が広大な割に人口が
          少ない北海道の町村や、山間部・離島の自治体が
          多く含まれています。同じ「人口密度」でも、都市部の
          過密と地方の過疎という、正反対の事情が背景にある点が
          このランキングの特徴です。
        </p>
      </div>

      <div
        style={{
          background: "#fff",
          padding: 16,
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          marginBottom: 20,
        }}
      >
        <h2 style={{ fontSize: 20, marginBottom: 8 }}>
          Q&amp;A：人口密度ランキングについてよくある質問
        </h2>

        {faq.map((item) => (
          <p key={item.q} style={{ lineHeight: 1.9 }}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}

        <p style={{ marginTop: 12 }}>
          <Link prefetch={false}
            href="/articles/density-analysis"
            style={{ color: "#2563eb", textDecoration: "underline" }}
          >
            人口密度の分析記事を読む →
          </Link>
        </p>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }}
      />

      <DensityClusterNav current="/ranking/density" />
      <CompareCTA />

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
            value={c.populationDensity ?? 0}
            unit="人/km²"
          />
        ))}
      </div>

      <section id="low" style={{ marginTop: 48, scrollMarginTop: 24 }}>
        <h2 style={{ fontSize: 26, marginBottom: 12 }}>🏞️ 人口密度が低い自治体 下位50</h2>
        <p style={{ lineHeight: 1.9, color: "#374151" }}>
          人口密度が低い順に並べた下位50自治体です。面積が広く、人口が少ない自治体ほど上位に来ます。
        </p>


        <div style={{ marginTop: 20 }}>
          {sparse.map((c, i) => (
            <RankCard
              href={`/city/${c.code}`}
              key={c.code}
              rank={i + 1}
              name={c.name}
              value={(c.populationDensity ?? 0).toFixed(1)}
              unit="人/km²"
            />
          ))}
        </div>
      </section>

      <RankingTools slug="density" />
      <RankingCommentary slug="density" />

    </div>
  );
}