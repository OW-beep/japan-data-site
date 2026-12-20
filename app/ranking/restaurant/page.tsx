import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/restaurant" },
  // v52: 生活基盤充実度指数の構成要素のため、検索の入口は合成指数に集約しnoindex(follow維持)。
  robots: { index: false, follow: true },
  title: "全国自治体 飲食店密度ランキング｜オフィス街と温泉地が上位に",
  description:
    "全国自治体の人口1,000人あたり飲食店数をランキング形式で比較。東京都心のオフィス街と、箱根町・白馬村など観光地・温泉地が上位を占める理由を解説します。",
};

export default function RestaurantRankingPage() {
  const ranking = getMunicipalities()
    .filter(
      (c) =>
        c.restaurantCount != null &&
        c.restaurantCount > 0 &&
        c.population >= 3000
    )
    .map((c) => ({
      ...c,
      restaurantPer1000: ((c.restaurantCount ?? 0) / c.population) * 1000,
    }))
    .sort((a, b) => b.restaurantPer1000 - a.restaurantPer1000)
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
        🍜 飲食店密度ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/restaurant-density"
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
        📖 分析記事「オフィス街と温泉地が上位」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          飲食店の人口1,000人あたり店舗数の中央値は3.38店です。千代田区(45.40店)、中央区(24.34店)と都心が突出し、箱根町(19.48店)、竹富町(18.01店)といった観光地が続きます。住民の数ではなく、昼間人口と観光客の需要の大きさを映した順位です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          このため、この指標は「地元の人が外食に困らないか」よりも「商圏・観光地としての集客力」に近い性格を持ちます。暮らしの利便性を見たい場合は、<a href="/ranking/retail-store" style={{ color: "#2563eb" }}>大型小売店のランキング</a>など、日常の買い物に近い指標とあわせて見るのがおすすめです。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}飲食店の人口1,000人あたり店舗数の中央値は3.38店で、千代田区45.40店、中央区24.34店と都心が突出し、箱根町19.48店、竹富町18.01店といった観光地が続きます。この指標は「地元の人が外食に困らないか」よりも「商圏・観光地としての集客力」に近い性格を持ちます。昼夜間人口比率の高い地域ほど店舗が集積しやすく、両者を重ねると街の性格が見えてきます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}暮らしの利便性を見たい場合は、大型小売店や高齢者あたり小売店数など、日常の買い物に近い指標とあわせて確認してください。出典は飲食店数が2021年経済センサス、人口は令和2年国勢調査です。店舗数は事業所の数であり、規模や営業形態は含まれません。観光地では季節によって営業状況が変わる店もあります。順位は集客力の物差しとして読み、実際の外食環境は個別に確かめるのが確実です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="店"
        definition="人口1,000人あたりの飲食店数です。オフィス街や観光地では、住民登録人口に対して昼間人口や来訪者数がはるかに多いため、値が高くなる傾向があります。人口3,000人未満の自治体は母数が小さく数値が不安定になるため対象から除外しています。"
        formula="飲食店数 ÷ 総人口 × 1,000"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.restaurantPer1000?.toFixed(1) ?? "0.0"}`,
        }}
      source={dataSources["restaurant"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.restaurantPer1000.toFixed(1)}
            unit="店"
          />
        ))}
      </div>

      <RankingTools slug="restaurant" />
      <RankingCommentary slug="restaurant" />

    </main>
  );
}
