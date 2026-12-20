import Link from "next/link";
import { PopulationClusterNav } from "../ClusterNav";
import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import CompareCTA from "../../../components/CompareCTA";

import { getMunicipalitiesPop } from "../../../lib/cityPopulation";
import { isReleased } from "../../../lib/release";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingJsonLd from "../../../components/RankingJsonLd";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/population" },
  // 「【最新版】」は、実際に最新(令和7年国勢調査)のデータでなければ名乗れない。
  // 先頭に検索語(市区町村 人口ランキング)、続けて「いつの調査か」を示す。
  title: "市区町村 人口ランキング【2025年国勢調査】全国TOP100",
  description:
    "令和7年国勢調査(確定値)に基づく、全国の市区町村の人口ランキング。上位100自治体を人口順に掲載し、2020年からの増減も確認できます。政令指定都市・県庁所在地から町村まで比較できます。",
};

export function generateMetadata() {
  return withTop1("population", baseMetadata);
}

export default function Page() {
  const { rows, label, use2025 } = getMunicipalitiesPop();
  const ranking = [...rows].sort((a, b) => b.population - a.population);

  // 上位100自治体を表示(以前は50。順位表が長いほど検索意図に応える)
  const top50 = ranking.slice(0, 100);

  const average =
    ranking.reduce((sum, c) => sum + c.population, 0) /
    ranking.length;

  return (
    <main
      style={{
        maxWidth: 980,
        margin: "0 auto",
        padding: "28px 24px",
      }}
    >
      <RankingJsonLd
        path="/ranking/population"
        title="市区町村 人口ランキング"
        items={top50}
      />
      <h1
        style={{
          fontSize: 38,
          fontWeight: 800,
          marginBottom: 10,
        }}
      >
        全国自治体 人口ランキング
      </h1>

      <DataAsOf text={`${label}(総務省統計局)`} />

      <p
        style={{
          color: "#4b5563",
          lineHeight: 1.8,
          marginBottom: 30,
        }}
      >
        全国の自治体人口をランキング形式で掲載しています。
        <br />
        東京都の特別区(千代田区など)は独立した自治体として個別に、
        政令指定都市の区(横浜市港北区など)は市の内訳として、各市のページに掲載しています。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-role */}このページの役割は、全国の市区町村を人口の多い順に一望することです。50万人以上の都市だけを比べたい場合は大都市ランキング、人口の少ない側を見たい場合は人口が少ない自治体ランキング、市の区分に限って小さい順に見る場合は人口が少ない市ランキングが対応します。同じ人口データでも、切り取る範囲で見える姿が変わります。</p>

        <p style={{ margin: "0 0 10px" }}>
          人口は、少数の大きな自治体に集中しています。上位10自治体だけで
          全国の人口の約16%を占め、人口10万人以上の自治体は277と
          全体の2割に満たない一方で、人口の大部分はその277自治体に
          住んでいます。100万人以上の市は11(東京都特別区部を1つと
          数えると12)で、その顔ぶれと増減は
          <a href="/articles/million-cities" style={{ color: "#2563eb" }}>
            人口100万人以上の都市の分析
          </a>
          で詳しく見ています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          もう一つ大切なのは、人口の大きさと「勢い」は別だということです。
          財政力指数と人口増減を掛け合わせた分析では、相関は強いものの、
          財政力の高い自治体の約7割は人口が減っていました。順位表の
          「大きさ」だけでなく、増減率のランキングとあわせて見ることで、
          街の現在地と方向性の両方が分かります。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}順位表の上と下では、自治体という単位の意味そのものが違います。横浜市や大阪市のような政令指定都市は、区役所を持つ大きな行政体であり、人口数百万人規模の予算と職員で運営されています。一方、順位表の下の方にある数千人規模の町村は、役場の職員が住民の顔を知っている距離感で行政が行われます。どちらが良いという話ではなく、人口の順位は「行政の規模の順位」でもあるため、サービスの中身や住民と行政の距離は規模に応じて変わる、という前提で読む必要があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}移住先を考える読者にとって、人口の多さは「選択肢の多さ」の目安にはなります。病院、学校、商業施設、公共交通は、一定の人口が集まる場所に集積しやすいからです。ただし、人口が多い市でも住む地区によって利便性は大きく異なりますし、人口が少なくても近隣の中心市と生活圏を共有している町は少なくありません。順位表で候補を絞ったら、次に人口密度や昼夜間人口比率、財政力指数を重ねて、その街が「住む場所」なのか「働く・集まる場所」なのかを確認するのが実践的な使い方です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}データの扱いにも注意点があります。このページは令和7年国勢調査（確定値）を出典とし、全国1,741市区町村を対象にしています。東京都の特別区は独立した自治体として個別に数え、政令指定都市の区は市に含めています。そのため、23区を合計した「特別区部」は順位に入っていません。国勢調査は5年に1度のため、直近の開発や転入による変化は次の調査まで反映されません。住民基本台帳の人口とは数え方が異なる点も、自治体公表値と比べる際には意識しておきたいところです。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}候補地を絞る段階では、順位そのものより「どの規模の街で暮らしたいか」を先に決めるのが近道です。数百万人規模の政令指定都市、30万〜50万人規模の県庁所在地・中核市、10万人前後の地方都市、数万人規模の市町村では、商業・医療・交通の集積の仕方が段階的に変わります。このページで規模の当たりを付け、関連ランキングで年齢構成や財政、密度を重ねていくと、候補の姿が具体化します。人口は街の「大きさ」を測る最初の物差しであり、最後の判断材料ではない、という位置づけで使ってください。</p>
      </RankingEditorial>

      <MetricBox
        title="人口とは？"
        unit="人"
        definition={`国勢調査による人口です(このページは${label})。住民基本台帳人口(役所への届出ベース)とは異なり、調査時点の実際の居住実態に基づいています。`}
        formula="人口 = 国勢調査人口"
        example={{
          name: top50[0].name,
          value: top50[0].population,
        }}
        source={dataSources.population}
      />


      <div
        style={{
          background: "#eff6ff",
          border: "1px solid #bfdbfe",
          borderRadius: 12,
          padding: "16px 20px",
          marginBottom: 24,
        }}
      >
        📊{" "}
        <Link prefetch={false} href="/articles/million-cities" style={{ color: "#2563eb", textDecoration: "underline" }}>
          人口100万人以上の都市は全国に何市あるか、詳しい分析記事はこちら →
        </Link>
        {isReleased("/articles/million-cities-population-change") && (
          <>
        <br />
        📈{" "}
        <Link prefetch={false} href="/articles/million-cities-population-change" style={{ color: "#2563eb", textDecoration: "underline" }}>
          100万人都市の人口は2020年から増えた?減った? →
        </Link>
        <br />
        {isReleased("/ranking/mid-cities") && <>🏙️{" "}
        <Link prefetch={false} href="/ranking/mid-cities" style={{ color: "#2563eb", textDecoration: "underline" }}>
          人口30万人以上の都市ランキング →
        </Link></>}
          </>
        )}
        <br />
        🌆{" "}
        <Link prefetch={false} href="/ranking/large-cities" style={{ color: "#2563eb", textDecoration: "underline" }}>
          人口50万人以上の都市(政令指定都市など)を人口順に一覧で見る →
        </Link>
      </div>

      <PopulationClusterNav current="/ranking/population" />
      <CompareCTA />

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
            value={city.population}
            unit="人"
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
          <Link prefetch={false} href="/ranking/birth-rate">
            出生率ランキング
          </Link>

          <Link prefetch={false} href="/ranking/aging">
            高齢化率ランキング
          </Link>

          <Link prefetch={false} href="/ranking/child">
            子ども人口ランキング
          </Link>

          <Link prefetch={false} href="/ranking/density">
            人口密度ランキング
          </Link>
        </div>
      </section>

      <RankingTools slug="population" />
      <RankingCommentary slug="population" />

    </main>
  );
}