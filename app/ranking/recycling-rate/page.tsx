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
  alternates: { canonical: "/ranking/recycling-rate" },
  // v52: 制度差が大きく単独意図が狭いためnoindex(follow維持)。順位表と道具は残す。
  robots: { index: false, follow: true },
  title: "全国自治体 ごみのリサイクル率ランキング｜大崎町など優等生自治体",
  description:
    "ごみのリサイクル率をランキング形式で比較。全国的に知られる鹿児島県大崎町など、住民参加型の分別収集で高い数値を出している自治体がわかります。",
};

export default function RecyclingRateRankingPage() {
  const ranking = getMunicipalities()
    .filter((c) => c.recyclingRate != null && c.recyclingRate > 0)
    .sort((a, b) => (b.recyclingRate ?? 0) - (a.recyclingRate ?? 0))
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
        ♻️ ごみのリサイクル率ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/recycling-rate-analysis"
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
        📖 分析記事「大崎町はなぜリサイクル率日本一なのか」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          リサイクル率の中央値は17.5%、平均は20.0%です。20%以上の自治体は655、30%以上は219あります。上位は日高市(99.7%)、中土佐町(99.6%)、美祢市(97.2%)と、排出されたごみのほぼ全量が資源化された計算になる自治体が並びます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          ただし、リサイクル率は対象とするごみの範囲や資源化の数え方が自治体で異なる場合があり、数字の単純な比較には注意が必要です。高い数値は「ごみがほとんど出ない」という意味ではなく、分別と資源化の仕組みが徹底している姿と読むのが正確です。地域の取り組みの本気度を測る目安としてご覧ください。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}上位は日高市99.7%、中土佐町99.6%、美祢市97.2%と、排出されたごみのほぼ全量が資源化された計算になる自治体が並びます。ただしリサイクル率は、対象とするごみの範囲や資源化の数え方が自治体で異なる場合があり、単純比較には注意が必要です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}地域の取り組みを見る読者には、率に加えて、分別品目の細かさや住民参加の仕組み、ごみの排出量そのものを確認することをおすすめします。率が高くても排出量が多ければ環境負荷は別問題です。出典は一般廃棄物処理事業実態調査（2024年度、e-Stat「社会・人口統計体系」経由）で、対象は1,716市区町村です(東京23区は個別値なし)。広域処理を行う自治体では、処理の担い手と数値の計上先がずれる場合があります。順位は取り組みの本気度を測る目安として使ってください。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="ごみ総排出量に占める、資源化された量の割合です。令和6年度(2024年度)「一般廃棄物処理事業実態調査」に基づきます。東京23区は共同のごみ処理組合で運営されているため、区単位のデータは対象外です。"
        formula="資源化量 ÷ ごみ総排出量 × 100"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.recyclingRate?.toFixed(1) ?? "0.0"}`,
        }}
      source={dataSources["recycling-rate"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={(city.recyclingRate ?? 0).toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <RankingTools slug="recycling-rate" />
      <RankingCommentary slug="recycling-rate" />

    </main>
  );
}
