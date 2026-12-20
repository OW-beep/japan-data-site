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
  alternates: { canonical: "/ranking/retail-store" },
  // v52: 生活基盤充実度指数の構成要素のため、検索の入口は合成指数に集約しnoindex(follow維持)。
  robots: { index: false, follow: true },
  title: "全国自治体 大型小売店数ランキング｜人口1万人あたりで比較",
  description:
    "人口1万人あたりの大型小売店数をランキング形式で比較。1店舗の有無で数値が大きく動く小規模自治体と、買い物難民ランキングとの関係を解説します。",
};

export default function RetailStoreRankingPage() {
  const base = getMunicipalities().filter(
    (c) => c.largeRetailStoreCount != null && c.population >= 3000
  );

  const zeroCount = base.filter((c) => c.largeRetailStoreCount === 0).length;

  const ranking = base
    .filter((c) => (c.largeRetailStoreCount ?? 0) > 0)
    .map((c) => ({
      ...c,
      storesPer10k: ((c.largeRetailStoreCount ?? 0) / c.population) * 10000,
    }))
    .sort((a, b) => b.storesPer10k - a.storesPer10k)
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
        🏬 大型小売店数ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/shopping-access"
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
        📖 買い物難民ランキング分析記事もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          大型小売店の人口1万人あたり店舗数の中央値は1.36店です。1位は千代田区の14.55店で、住民人口に対して商業集積が大きい都心型の数字です。一方で奈半利町(6.59店)、日吉津村(5.71店)のように、大型商業施設を抱える小さな町村も上位に入り、「商圏の中心かどうか」を映した順位になっています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          対象1,575自治体のうち大型小売店が0の自治体は329(約2割)あります。買い物は隣接市町村の店舗で済ませる前提の地域も多く、0は不便さの断定には使えません。住む場所の買い物環境を見るときは、この指標に加えて、日常の買い物を担う小規模な店や移動手段の状況もあわせて確認したいところです。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}大型小売店の人口1万人あたり店舗数の中央値は1.36店、1位は千代田区14.55店で、住民人口に対して商業集積が大きい都心型の数字です。奈半利町6.59店、日吉津村5.71店のように、大型商業施設を抱える小さな町村も上位に入り、「商圏の中心かどうか」を映した順位になっています。対象1,575自治体のうち大型小売店が0の自治体は329（約2割）あります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}住む場所の買い物環境を見るときは、日常の買い物を担う小規模な店や移動手段の状況もあわせて確認してください。出典は小売店数が2021年経済センサス、人口は令和2年国勢調査で、売場面積1,000平方メートル以上の大型店のみが対象です。店舗の開店・閉店で数字は変わるため、直近の状況は個別に確かめる必要があります。高齢者あたり小売店数と組み合わせると、買い物環境の姿がより立体的に見えます。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="店"
        definition="人口1万人あたりの大型小売店数です。人口3,000人未満の自治体は母数が小さく数値が不安定になるため対象から除外しています。大型小売店が0店の自治体は0店/万人と計算できますが、上位100件の表示には入らないため一覧からは外し、件数を別に示しています。"
        formula="大型小売店数 ÷ 人口 × 10,000"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.storesPer10k?.toFixed(2) ?? "0.00"}`,
        }}
      source={dataSources["retail-store"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.storesPer10k.toFixed(2)}
            unit="店"
          />
        ))}
      </div>

      <RankingTools slug="retail-store" />
      <RankingCommentary slug="retail-store" />

    </main>
  );
}
