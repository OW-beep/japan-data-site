import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { MedicalClusterNav } from "../ClusterNav";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/dentist" },
  // v52: 医療の入口は医師数ランキングに集約しnoindex(follow維持)。順位表と道具は残す。
  robots: { index: false, follow: true },
  title: "全国自治体 歯科医師数ランキング｜人口10万人あたりで比較",
  description:
    "人口10万人あたりの歯科医師数をランキング形式で比較。医師数ランキングと同様、都市部や大学病院を抱える自治体が上位に入る一方、歯科医師が1人もいない自治体もあります。",
};

export default function DentistRankingPage() {
  const base = getMunicipalities().filter(
    (c) => c.dentistsCount != null && c.population >= 3000
  );

  const zeroCount = base.filter((c) => c.dentistsCount === 0).length;

  const ranking = base
    .filter((c) => (c.dentistsCount ?? 0) > 0)
    .map((c) => ({
      ...c,
      dentistsPer100k: ((c.dentistsCount ?? 0) / c.population) * 100000,
    }))
    .sort((a, b) => b.dentistsPer100k - a.dentistsPer100k)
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
        🦷 歯科医師数ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/dentist-access-analysis"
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
        📖 歯科医師数ランキング分析記事を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          人口10万人あたりの歯科医師数の中央値は59.3人です。1位の千代田区は2,539.0人と中央値の40倍以上で、文京区(386.6人)など大学病院や歯科大学が集まる自治体が上位に並びます。勤務地ベースの集計のため、診療の場が集まる場所ほど数字が大きくなる指標です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          一方で、対象1,575自治体のうち歯科医師が1人もいない自治体が20あります。ただし、近隣の市町村へ通う前提の地域も多く、「0人」は歯科医療が届かないことと同義ではありません。住民の通いやすさは、<a href="/ranking/doctors" style={{ color: "#2563eb" }}>医師数ランキング</a>などとあわせて見る必要があります。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}歯科医師数は勤務地ベースで数えられています。中央値は人口10万人あたり59.3人、1位の千代田区2,539.0人は中央値の40倍以上で、文京区386.6人のように大学病院や歯科大学が集まる自治体が上位に並びます。診療の場が集まる場所ほど数字が大きくなる指標であり、住民の通いやすさを直接示すものではありません。対象1,575自治体のうち歯科医師が0人の自治体は20ありますが、近隣市町村へ通う前提の地域も多く、「0人」は歯科医療が届かないことと同義ではありません。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}医療アクセスを考える読者は、医師数や病院数とあわせて、実際の移動時間を確認してください。歯科は定期的な通院が前提になるため、自宅や職場からの距離が実感に直結します。出典は2022年の医師・歯科医師・薬剤師統計（e-Stat「社会・人口統計体系」経由）です。常勤・非常勤の別や診療所の規模はこの数字からは分かりません。順位は歯科医療資源の偏在を知る入口として使い、受診環境は個別の医療機関情報で確かめるのが確実です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="人"
        definition="人口10万人あたりの歯科医師数です。人口3,000人未満の自治体は母数が小さく数値が不安定になるため対象から除外しています。歯科医師が0人の自治体は0人/10万人と計算できますが、上位100件の表示には入らないため一覧からは外し、件数を別に示しています。"
        formula="歯科医師数 ÷ 人口 × 100,000"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.dentistsPer100k?.toFixed(1) ?? "0.0"}`,
        }}
      source={dataSources["dentist"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.dentistsPer100k.toFixed(1)}
            unit="人"
          />
        ))}
      </div>

      <MedicalClusterNav current="/ranking/dentist" />
      <RankingTools slug="dentist" />
      <RankingCommentary slug="dentist" />

    </main>
  );
}
