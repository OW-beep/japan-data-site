import type { Metadata } from "next";

import DataAsOf from "../../../components/DataAsOf";
import AdSense from "../../../components/AdSense";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import {
  getPrefectureStats,
  hasPrefectureStatsData,
} from "../../../lib/prefectureStats";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/crime-rate" },
  title: "都道府県別 刑法犯認知件数ランキング｜人口千人あたり",
  description:
    "総務省「社会・人口統計体系」をもとにした、人口千人あたりの刑法犯認知件数の都道府県別ランキングです。",
  // v52: 47都道府県のみの順位のためnoindex(follow維持)。表と道具は残す。
  robots: { index: false, follow: true },
};

export default function CrimeRateRankingPage() {
  const ready = hasPrefectureStatsData();

  const ranking = getPrefectureStats()
    .filter((r) => r.stats.crimeRate != null)
    .sort((a, b) => (b.stats.crimeRate ?? 0) - (a.stats.crimeRate ?? 0));

  const year = ranking[0]?.stats.crimeRateYear?.slice(0, 4);

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🚨 都道府県別 刑法犯認知件数ランキング
      </h1>

      <DataAsOf />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          刑法犯の「認知件数」は、警察が把握した件数であって、
          実際に起きた犯罪の総数そのものではありません。届出の
          されやすさや、警察の取り締まりの重点によっても増減します。
          この数字だけで「治安の良し悪し」を断定することはできません。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          もう一つ、人口あたりで比べる際の落とし穴があります。
          繁華街や観光地を抱える都市部では、昼間に流入する人が
          多いため、住民の人口を分母にすると件数が高く出ます。
          住む街の安全性を考えるときは、件数の多い罪種(自転車盗や
          万引きが多いのか、凶悪犯なのか)まで含めて見ることが
          大切です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}刑法犯認知件数は人口千人あたりで、1位の大阪府9.15件から最も低い岩手県2.46件まで約3.7倍の開きがあります。中央値は4.53件です。ただし認知件数は警察が把握した件数であり、被害届が出されやすい罪種（自転車盗や万引きなど）の多寡や、警察の取り締まりの重点によっても増減します。繁華街や観光地を抱える都市部では、昼間に流入する人の分だけ件数が増える一方、分母は住民人口のため、率は高く出ます。順位は「治安の良し悪し」の断定ではなく、都市の集積と届出のされやすさを含んだ数字として読む必要があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}住む街の安全性を考えるときは、県全体の率よりも、住む地区の具体的な状況が重要です。同じ県の中でも、繁華街の近くか住宅地かで体感は大きく違いますし、罪種の内訳（凶悪犯が多いのか、窃盗が多いのか）でも意味が変わります。自治体が公表する防犯情報や、街灯・見通しといった環境面の確認が、順位表よりも実践的な判断材料になります。また、認知件数の多さは、警察や地域の見守り活動が活発で届出がされやすいことの裏返しでもあり得ます。数字の大小だけで地域を評価しないことが、この指標の使い方の前提です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は総務省「社会・人口統計体系（K 安全）」で、対象は47都道府県です。市区町村単位のデータは公表されていないため、このページは都道府県単位のみの掲載です。年度はデータに付随する年次（2023年度）に基づきます。人口千人あたりという換算は、人口規模の違いをならすためのものですが、昼間人口の多い県では住民人口を分母にすることの限界が残ります。昼夜間人口比率の高い地域ほど率が高く出やすい構造を意識して読んでください。交通事故の発生率など、他の安全関連指標と組み合わせることで、地域の安全の姿を多面的に捉えることができます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}安全対策の観点では、認知件数の内訳を知ることが役立ちます。自転車盗が多い地域では施錠や駐輪環境の改善、万引きが多い地域では店舗側の対策といったように、罪種ごとに有効な備えは異なります。自治体や警察が公表する地域安全情報では、罪種別の発生状況や防犯キャンペーンの案内が確認できます。順位表で県全体の水準感をつかみ、実際に住む地区の情報で具体的な備えを考える、という使い方が実践的です。数字の大小に一喜一憂せず、環境面の確認を優先してください。</p>
      </RankingEditorial>

      <a
        href="/articles/crime-rate-analysis"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#eef2ff",
          color: "#4338ca",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 刑法犯認知件数ランキング分析記事を読む →
      </a>

      {!ready || ranking.length === 0 ? (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: 12,
            padding: 20,
            color: "#92400e",
            fontSize: 14,
            lineHeight: 1.8,
          }}
        >
          準備中です。<code>npm run merge:safety-stats</code>{" "}
          を実行してデータを取得すると、このページに自動的にランキングが表示されます。
        </div>
      ) : (
        <>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20, lineHeight: 1.8 }}>
            総務省「社会・人口統計体系(K 安全)」({year}年度)をもとにした、
            人口千人あたりの刑法犯認知件数です。市区町村単位のデータは
            公表されていないため、都道府県単位のみの掲載です。
          </p>

          <AdSense />

          <RankingInsightFAQ
            metricName="刑法犯認知件数(人口千人あたり)"
            totalCount={ranking.length}
            unitLabel="都道府県"
            items={ranking.map((r) => ({
              name: r.pref,
              displayValue: `${r.stats.crimeRate?.toFixed(2)}件/千人`,
            }))}
            topNote="人口千人あたりの刑法犯認知件数が最も多く、治安面での注意が必要な水準であることを示します。"
          />

          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 20 }}>
            <thead>
              <tr>
                <th style={th}>順位</th>
                <th style={th}>都道府県</th>
                <th style={th}>刑法犯認知件数(人口千人あたり)</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((r, i) => (
                <tr key={r.pref}>
                  <td style={td}>{i + 1}</td>
                  <td style={td}>{r.pref}</td>
                  <td style={td}>{r.stats.crimeRate?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {ready && ranking.length > 0 && (
        <>
          <RankingTools slug="crime-rate" />
          <RankingCommentary slug="crime-rate" />
        </>
      )}

    </main>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "2px solid #e5e7eb",
  fontSize: 13,
  color: "#6b7280",
};

const td: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "1px solid #f1f5f9",
  fontSize: 14,
};
