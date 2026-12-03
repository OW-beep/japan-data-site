import Link from "next/link";
import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import BirthRateSummary from "../../../components/ranking/BirthRateSummary";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";

import { getMunicipalities } from "../../../lib/municipalities";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/birth-rate" },
  // Bing実績(2026-11-22分析): キーワード「合計特殊出生率」180表示・CTR 1.67%。
  // 財政力指数ランキングと同様、タイトルに1位の実名・実数(徳之島町2.25)を入れた
  title: "出生率ランキング【合計特殊出生率】1位は徳之島町(2.25)｜全国自治体一覧",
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

      <BirthRateSummary
        average={average}
        cityCount={ranking.length}
        top3={top50.slice(0, 3).map((c) => ({
          name: c.name,
          rate: c.birthRate ?? 0,
        }))}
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
          でもワースト級で、「高齢化したニュータウン」の象徴的な
          存在です。なお人口の少ない自治体では年ごとの変動が
          大きいため、順位は単年ではなく傾向で見ることを
          おすすめします。子育て環境の多面的な見方は
          <Link prefetch={false} href="/articles/child-friendly-city-data-guide" style={{ color: "#2563eb", textDecoration: "underline" }}>
            子育てしやすい街の見方ガイド
          </Link>
          にまとめています。
        </p>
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

      <RankingCommentary slug="birth-rate" />

    </main>
  );
}