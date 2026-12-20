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
  alternates: { canonical: "/ranking/pharmacist" },
  // v52: 医師数と上位100中52重複するため、医療の入口は医師数に集約しnoindex(follow維持)。
  robots: { index: false, follow: true },
  title: "全国自治体 薬剤師数ランキング｜人口10万人あたりで比較",
  description:
    "人口10万人あたりの薬剤師数をランキング形式で比較。東京都心区に加え、国立長寿医療研究センター(愛知県大府市)のような大規模医療研究機関を抱える自治体が上位に入っています。",
};

export default function PharmacistRankingPage() {
  const base = getMunicipalities().filter(
    (c) => c.pharmacistsCount != null && c.population >= 3000
  );

  const zeroCount = base.filter((c) => c.pharmacistsCount === 0).length;

  const ranking = base
    .filter((c) => (c.pharmacistsCount ?? 0) > 0)
    .map((c) => ({
      ...c,
      per100k: ((c.pharmacistsCount ?? 0) / c.population) * 100000,
    }))
    .sort((a, b) => b.per100k - a.per100k)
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
        💊 薬剤師数ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/pharmacist-access-analysis"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#f0fdf4",
          color: "#15803d",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 薬剤師数ランキング分析記事を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          人口10万人あたりの薬剤師数の中央値は、対象1,575自治体全体で168.9人です(薬剤師が0人の21自治体を除くと169.9人)。1位の千代田区は7,828.4人と突出していますが、これは調剤薬局だけでなく、医薬品メーカーや卸売業、大学病院で働く薬剤師も含んだ「勤務地ベース」の数字です。2位の中央区(2,905.2人)、3位の港区(1,467.3人)と、都心への集中が際立ちます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          薬剤師が1人もいない自治体は21あります。もっとも、薬局の有無と薬剤師数は別の話で、小さな自治体では近隣市の薬局を使う前提の地域も少なくありません。数字の大きさよりも、中央値(約170人)からどれだけ離れているかで、その地域の医療・医薬品産業の集まり方を読む指標です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}薬剤師数は勤務地ベースで、中央値は人口10万人あたり168.9人です。1位の千代田区7,828.4人は突出していますが、調剤薬局だけでなく医薬品メーカーや卸売業、大学病院で働く薬剤師も含んだ数字です。中央区2,905.2人、港区1,467.3人と都心への集中が際立ちます。薬剤師が0人の自治体は21ありますが、薬局の有無と薬剤師数は別の話で、小さな自治体では近隣市の薬局を使う前提の地域も少なくありません。数字の大きさよりも、中央値からどれだけ離れているかで、医療・医薬品産業の集まり方を読む指標です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}医療アクセスを考える読者は、医師数や病院数とあわせて、実際の移動時間を確認してください。かかりつけ薬局の有無は、日常の服薬管理のしやすさに直結します。出典は2022年の医師・歯科医師・薬剤師統計（e-Stat「社会・人口統計体系」経由）です。常勤・非常勤の別や勤務先の種類はこの数字からは分かりません。順位は医薬品関連の集積を知る入口として使ってください。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="人"
        definition="人口10万人あたりの薬剤師数です。勤務地ベースの集計のため、大規模な病院・薬局チェーンの本部・研究機関がある自治体に数値が集中する傾向があります。"
        formula="薬剤師数 ÷ 人口 × 100,000"
        example={{
          name: ranking[0]?.name ?? "",
          value: Number(ranking[0]?.per100k?.toFixed(1) ?? 0),
        }}
        source={dataSources.pharmacist}
      />


      <AdSense />

      <p
        style={{
          marginTop: 20,
          fontSize: 13,
          color: "#9ca3af",
        }}
      >
        薬剤師数が0人として登録されている自治体が{zeroCount}
        町村あります。
      </p>

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.per100k.toFixed(1)}
            unit="人"
          />
        ))}
      </div>

      <MedicalClusterNav current="/ranking/pharmacist" />
      <RankingTools slug="pharmacist" />
      <RankingCommentary slug="pharmacist" />

    </main>
  );
}
