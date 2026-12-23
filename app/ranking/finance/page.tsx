import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { FiscalClusterNav } from "../ClusterNav";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import RankingJsonLd from "../../../components/RankingJsonLd";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/finance" },
  // Bing実績(2026-11-22分析): キーワード「財政力指数」550表示・CTR 0.91%(7.88位)。
  // タイトルに1位の実名・実数(飛島村2.02)を入れて、検索意図に直接答える形にした
  title: "財政力指数とは？ランキング1位は飛島村2.02、全国平均0.49｜1,718自治体一覧【最新】",
  description:
    "1位は愛知県飛島村(2.02)。全国自治体の財政力指数をランキング形式で一覧比較。1.0以上の自治体は全国で70だけです。財政力指数が高い「稼げる自治体」から低い自治体まで、1.0を超えるとどうなるか、指数の見方も解説します。",
};

export default function FinanceRankingPage() {
  const all = getMunicipalities()
    .filter(
      (c) =>
        c.financeIndex != null &&
        !Number.isNaN(c.financeIndex)
    )
    .sort(
      (a, b) =>
        (b.financeIndex ?? 0) -
        (a.financeIndex ?? 0)
    );

  const ranking = all.slice(0, 100);

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <RankingJsonLd
        path="/ranking/finance"
        title="財政力指数ランキング"
        items={ranking}
      />
      <h1
        style={{
          fontSize: 32,
          marginBottom: 20,
        }}
      >
        💰 財政力指数ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/finance-analysis"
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
        📖 なぜ小さな村が全国トップなのか、分析記事を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          1.0以上(自前の収入で需要を賄える水準)は70自治体だけで、
          全体の4%ほどです。上位は愛知県飛島村(2.02)、青森県六ヶ所村
          (1.62)、長野県軽井沢町(1.50)、北海道泊村(1.49)と、港湾・
          エネルギー施設・リゾートといった「税源が偏在する」小規模
          自治体が並び、都市部の自治体で上位に入るのは東京都武蔵野市
          (1.48)など少数です。自治体を並べた中央値は0.44で、
          「ふつうの自治体」は必要な経費の半分弱を自前の収入で
          賄っている計算になります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          人口10万人以上の市に限ると中央値は0.79まで上がり、1.0以上も
          28市あります。人口規模が大きいほど税源が厚くなる傾向は
          明確です。ただし財政力指数が低くても、地方交付税によって
          行政サービスの財源は確保される仕組みのため、指数の低さが
          そのままサービスの弱さにはつながりません。借金の重さや
          経常的な支出の硬直度まで含めた見方は
          <a href="/ranking/fiscal-health-composite" style={{ color: "#2563eb" }}>
            財政健全度スコア
          </a>
          、財政力と人口増減の関係は
          <a href="/articles/finance-population-cross-analysis" style={{ color: "#2563eb" }}>
            掛け合わせ分析
          </a>
          で扱っています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}財政力指数は「基準財政収入額÷基準財政需要額」で計算され、1.0が境目になります。1.0以上は、標準的な行政サービスに必要な経費を自前の税収などで賄える水準で、地方交付税の不交付団体になるのが原則です。ただし上位の顔ぶれを見ると、飛島村や六ヶ所村、泊村のように、港湾・エネルギー施設・発電所といった大きな税源を持つ小規模自治体が目立ちます。指数の高さは「住民が豊か」という意味ではなく、「自治体の税源が偏在している」姿を映している場合が多いのです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}中央値0.44という数字の読み方も重要です。半数の自治体は、必要な経費の半分弱しか自前の収入で賄えていない計算になりますが、それは制度の前提でもあります。地方交付税は、税収の少ない自治体でも標準的なサービスを提供できるよう財源を再配分する仕組みであり、指数が低い自治体のサービスがその分だけ薄い、という単純な関係にはなりません。財政の余裕を見たい場合は、経常収支比率（毎年の支出の硬直度）や実質公債費比率（借金返済の重さ）と組み合わせることで、稼ぐ力・余裕・負担の三面が見えてきます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}移住や住宅購入で自治体の財政を確認する読者には、単年の指数よりも推移を見ることをおすすめします。財政力指数は3か年平均で算出されるため、大きな工場の進出や撤退、災害復旧のような出来事は、数年かけてじわじわと表れます。出典は総務省「地方財政状況調査」で、このページの値は2022年度決算に基づく3か年平均です。対象は、全1,741市区町村から財政力指数が収録されていない東京23区を除いた1,718団体です（東京23区は都区財政調整制度のもとで扱いが異なります）。タイトルの「全国平均0.49」は、この1,718団体を自治体ごとに等しく数えた単純平均で、中央値は0.44です。指数は財政の「体力」の一面であり、将来の人口動向や施設の更新負担まで含めた判断材料の一つとして使ってください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}財政を確認する読者には、指数の水準に加えて「何で稼いでいる自治体か」を見ることをおすすめします。工場や発電所、港湾施設といった特定の税源に支えられた指数は、その施設の動向で大きく変わり得ます。住民の所得や地価に支えられた都市型の税源は比較的安定していますが、人口減少の影響を受けます。自主財源比率や産業構成と重ねると、税源の性格が見えてきます。指数は一時点の体力測定であり、将来の施設更新や人口動向まで含めた持続可能性は、自治体の財政計画や公共施設の管理計画で確認するのが確実です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断の際は、指数の次に経常収支比率と実質公債費比率を確認してください。収入の力があっても支出が硬直していれば新しい事業に回す余裕は限られます。財政健全度スコアはその四つの指標を合成した入口であり、気になる自治体では元指標の内訳まで戻って見ることが大切です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit=""
        definition="自治体が自前の税収でどれだけ行政サービスを賄えるかを表す指標です。"
        formula="基準財政収入額 ÷ 基準財政需要額"
        example={{
          name: ranking[0]?.name ?? "",
          value:
            ranking[0]?.financeIndex?.toFixed(2) ??
            "0.00",
        }}
      source={dataSources["finance"]}
      />


      <AdSense />

      <RankingInsightFAQ
        metricName="財政力指数"
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: `${(c.financeIndex ?? 0).toFixed(2)}`,
        }))}
        totalCount={all.length}
        topNote="港湾や工業用地などの大きな税源を持つ自治体です。財政力指数が1.0を超えると、地方交付税に頼らず自前の収入で運営できる水準とされます。"
      />

      <div
        style={{
          marginTop: 20,
        }}
      >
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={(city.financeIndex ?? 0).toFixed(2)}
            unit=""
          />
        ))}
      </div>

      <FiscalClusterNav current="/ranking/finance" />
      <RankingTools slug="finance" />
      <RankingCommentary slug="finance" />

    </main>
  );
}