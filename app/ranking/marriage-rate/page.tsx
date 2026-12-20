import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { getMunicipalities2025 } from "../../../lib/city2025";
import { estatLatestYear } from "../../../lib/estatLatest";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/marriage-rate" },
  title: "全国自治体 婚姻率ランキング｜東京都心の区がなぜ上位に",
  description:
    "全国自治体の人口1,000人あたり婚姻件数(婚姻率)をランキング形式で比較。台東区・墨田区など東京都心の特別区が上位を占める理由を解説します。",
};

export function generateMetadata() {
  return withTop1("marriage-rate", baseMetadata);
}

export default function MarriageRateRankingPage() {
  const ranking = getMunicipalities2025()
    .filter(
      (c) =>
        c.marriages != null &&
        !Number.isNaN(c.marriages) &&
        c.population >= 3000
    )
    .map((c) => ({
      ...c,
      marriageRate: ((c.marriages ?? 0) / c.population) * 1000,
    }))
    .sort((a, b) => b.marriageRate - a.marriageRate)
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
        💍 婚姻率ランキング
      </h1>

      <DataAsOf text={`婚姻件数:${estatLatestYear("vital") ?? 2023}年(人口動態調査)、人口:令和7年国勢調査(確定値)`} />

      <a
        href="/articles/marriage-rate-analysis"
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
        📖 分析記事「都心と郊外でなぜ差が出るのか」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          上位は中央区9.97件、墨田区9.96件、台東区9.91件と、東京
          都心の区が並びます。全国の中央値2.85件の3倍以上で、人口
          1,000人あたり5件以上の自治体は64しかありません。都心の区は
          単身の若い世代が多く住むため、分母の総人口に対して結婚する
          年齢層の割合そのものが高く、その年齢構成が順位を押し上げて
          います。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          逆に、湯前町0.31件や吉野町0.57件のように低い町村は、
          「結婚しない人が多い街」ではありません。高齢化が進み、
          結婚適齢期の人口自体が少ないため、総人口で割ると小さく
          なります。このランキングは「結婚の多さ」より「年齢構成の
          若さ」を映す指標と捉えるのが正確です。結婚した夫婦がその
          土地で子どもを持つかは別の動きで、
          <a href="/articles/marriage-birthrate-analysis" style={{ color: "#2563eb" }}>
            婚姻率と出生率の掛け合わせ分析
          </a>
          で詳しく見ています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}婚姻率は人口1,000人あたりの婚姻件数で、中央区9.97件、墨田区9.96件、台東区9.91件と東京の区が上位に並びます。中央値2.85件の3倍以上で、5件以上の自治体は64だけです。都心の区は単身の若い世代が多く、分母の総人口に対して結婚する年齢層の割合そのものが高いため、年齢構成が順位を押し上げています。逆に湯前町0.31件、吉野町0.57件のように低い町村は、高齢化で結婚適齢期の人口自体が少ないためです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}結婚した夫婦がその土地で子どもを持つかは別の動きで、出生率や子ども人口割合と重ねると家族形成の流れが見えてきます。届出地と居住地の関係もあり、婚姻件数は住所地の自治体に計上されるとは限りません。出典は婚姻件数が2023年、人口は令和7年国勢調査です。人口の少ない自治体では数件の差で率が大きく動きます。順位の細かな差よりも、若い世代の集積を示す水準として読んでください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位50自治体のうち20を東京都が占め、中央区9.97件、墨田区9.96件、台東区9.91件と都心の区が並びます。例外として忍野村9.07件のように製造業の就業者が多い村が上位に入る例もあります。中央値は2.86件、人口1,000人あたり5件以上の自治体は64だけです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}この指標は結婚のしやすさそのものではなく、結婚する年代の人口の多さと届出地の選び方を映します。婚姻届は住所地以外の市区町村でも提出できるため、観光地や届出に人気のある自治体で高く出ることがあります。湯前町0.31件や吉野町0.57件のような低さは、高齢化で適齢期の人口自体が少ない構造の表れです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順としては、婚姻率で若い世代の集まりを見て、年齢構成を確認し、出生率と子ども人口割合で次の段階へつながっているかを確かめてください。都心で結婚した夫婦が郊外へ移る動きもあり、婚姻の多さと子育て世帯の定着は別の話です。三つの指標を重ねると、若い世代のライフステージの流れが見えてきます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地選びでは、婚姻率の高い都心の区が子育ての場として選ばれるとは限らない点にも注意してください。結婚の届出と新生活の場所、子育ての場所はライフステージごとに移っていきます。このランキングは若い世代が集まる場所を示す入口であり、定着の姿は子ども人口割合と保育の受け皿で確かめるのが実践的な読み方です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の高い側10%の境目は4.20件であり、上位の9件台は都心の区に限られた突出です。結婚する年代の人口が集まる場所と、子育て世帯が暮らす場所は大都市圏の中で分かれています。この分離を理解すると、婚姻率の順位を子育て環境の順位として読み替える誤りを避けられます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}婚姻件数は年ごとの変動も大きい指標です。届出日の選び方や住宅供給の時期で件数が動くため、単年の順位の細かな差に意味を持たせすぎないでください。複数年の傾向と年齢構成の変化をあわせて見ることで、若い世代が集まり続けている街かどうかを判断できます。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="件"
        definition="人口1,000人あたりの年間婚姻件数です。値が高いほど、人口に対して結婚した夫婦の数が多いことを意味します。人口3,000人未満の自治体は、母数が小さく数値が不安定になるため対象から除外しています。"
        formula="婚姻件数 ÷ 総人口 × 1,000"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.marriageRate?.toFixed(2) ?? "0.00"}`,
        }}
      source={dataSources["marriage-rate"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.marriageRate.toFixed(2)}
            unit="件"
          />
        ))}
      </div>

      <RankingTools slug="marriage-rate" />
      <RankingCommentary slug="marriage-rate" />

    </main>
  );
}
