import type { Metadata } from "next";

import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import CompareCTA from "../../../components/CompareCTA";
import JsonLd from "../../../components/JsonLd";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import Link from "next/link";
import { getCapitalElevationRanking } from "../../../lib/capitalElevation";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/capital-elevation" },
  // v52: 47都道府県のみの標高一覧のためnoindex(follow維持)。表と道具は残す。
  robots: { index: false, follow: true },
  title: "県庁所在地の標高一覧【47都道府県・高い順】1位長野市371.5m、最低は長崎市2.1m",
  description:
    "47都道府県庁所在地の標高を高い順に並べた一覧表です。国土地理院のデータをもとに、1位の長野市371.5mから最も低い長崎市2.1mまで全47件を掲載。上位に盆地の都市が並ぶ理由は分析記事で解説しています。",
};

export default function Page() {
  const ranking = getCapitalElevationRanking();
  const average =
    ranking.reduce((s, c) => s + c.elevationM, 0) / ranking.length;

  const faq = [
    {
      q: "都道府県庁所在地で最も標高が高いのはどこですか？",
      a: `${ranking[0].pref}${ranking[0].city}で、標高${ranking[0].elevationM}mです。`,
    },
    {
      q: "都道府県庁所在地で最も標高が低いのはどこですか？",
      a: `${ranking[ranking.length - 1].pref}${
        ranking[ranking.length - 1].city
      }で、標高${ranking[ranking.length - 1].elevationM}mです。`,
    },
    {
      q: "このデータの出典は何ですか？",
      a: "国土地理院「都道府県の庁舎及び東西南北端点の経緯度(世界測地系)」に基づく数値です。約5m四方間隔の航空レーザ測量によるもので、誤差は0.3m以内とされています。",
    },
  ];

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        ⛰️ 県庁所在地の標高一覧【47都道府県・高い順】
      </h1>

      <DataAsOf />

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          padding: "20px 24px",
          marginBottom: 20,
        }}
      >
        <p style={{ color: "var(--muted)", lineHeight: 1.9, margin: 0 }}>
          国土地理院のデータに基づく、47都道府県庁所在地の標高一覧です。
          平均は{average.toFixed(1)}mですが、内陸の盆地に位置する県庁と、
          海に面した県庁とで、大きな差があります。
        </p>
      </div>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          47都道府県庁所在地の標高の平均は41.6mです。最も高い長野市(371.5m)、甲府市(270.4m)、山形市(198.6m)と内陸の盆地にある都市が上位を占め、100m以上は6都市だけです。一方、10m未満は23都市とほぼ半数を占め、最も低い長崎市(2.1m)、横浜市(2.5m)、青森市(2.6m)はいずれも海に面した立地です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          県庁所在地の標高は、その土地の気候や地形の「顔」を映します。標高の高さは寒さや雪の多さと、低い立地は水への備えと結びつきやすいものです。移住や旅行で県庁所在地を訪れる際の、気候の目安として眺めると面白いランキングです。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}県庁所在地の標高は、都市の成り立ちを映します。長野市371.5m、甲府市270.4m、山形市198.6mと上位は内陸の盆地で、城下町や交通の要衝として発展した歴史があります。100m以上は6都市だけ、10m未満が23都市とほぼ半数で、長崎市2.1m、横浜市2.5m、青森市2.6mのように海に面した都市が下位に並びます。平均は41.6mです。標高は市役所付近の代表点の値であり、市域全体の高低差を示すものではありません。山地を抱える市では、住む地区によって標高は大きく変わります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}暮らしの観点では、標高は気候の目安になります。標高が高いほど気温は下がりやすく、冬の寒さや雪の条件に影響します。標高が低い沿岸部では、水害への備えや地盤の確認が論点になります。旅行や移住で県庁所在地を比べる際は、標高に加えて、実際の気温・降雪量やハザードマップを確認するのが実践的です。出典は国土地理院のデータで、対象は47都道府県庁所在地です。順位は地形の個性を知る入口として使ってください。</p>
      </RankingEditorial>

      <AdSense />

      <RankingInsightFAQ
        metricName="県庁所在地の標高"
        unitLabel="都道府県"
        items={ranking.map((c) => ({
          name: `${c.pref} ${c.city}`,
          displayValue: `${c.elevationM}m`,
        }))}
        topNote="内陸の盆地にあり、周囲を山に囲まれた立地が背景にあります。"
      />

      <div style={{ marginTop: 20 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>順位</th>
              <th style={th}>都道府県</th>
              <th style={th}>県庁所在地</th>
              <th style={th}>標高</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((c, i) => (
              <tr key={c.pref}>
                <td style={td}>{i + 1}</td>
                <td style={td}>{c.pref}</td>
                <td style={td}>{c.city}</td>
                <td style={td}>{c.elevationM}m</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          padding: "20px 24px",
          marginTop: 24,
        }}
      >
        <h2 style={{ fontSize: 20, marginBottom: 8 }}>
          Q&amp;A：県庁所在地の標高について
        </h2>

        {faq.map((item) => (
          <p key={item.q} style={{ lineHeight: 1.9 }}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}

        <p style={{ marginTop: 12 }}>
          <Link prefetch={false}
            href="/articles/capital-elevation-analysis"
            style={{ color: "var(--indigo)", textDecoration: "underline" }}
          >
            標高ランキングの分析記事を読む →
          </Link>
        </p>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }}
      />

      <CompareCTA />

      <RankingTools slug="capital-elevation" />
      <RankingCommentary slug="capital-elevation" />

    </main>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  borderBottom: "2px solid var(--line)",
  padding: "8px 6px",
  fontSize: 14,
};

const td: React.CSSProperties = {
  borderBottom: "1px solid var(--line)",
  padding: "8px 6px",
  fontSize: 14,
};
