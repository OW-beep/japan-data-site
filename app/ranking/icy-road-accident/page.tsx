import type { Metadata } from "next";
import Link from "next/link";

import MetricBox from "../../../components/MetricBox";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import JsonLd from "../../../components/JsonLd";
import CompareCTA from "../../../components/CompareCTA";
import { dataSources } from "../../../lib/dataSources";
import { getMunicipalities } from "../../../lib/municipalities";
import {
  ACCIDENT_YEAR_LABEL,
  SOURCE_NOTE,
  getAllAccidentRows,
  isAccidentJoinHealthy,
  national,
} from "../../../lib/trafficAccident";
import { withTop1 } from "@/lib/rankingMeta";

/** データ更新を反映するため、24時間以内に自動で再生成されるようにする */
export const revalidate = 86400;

const MIN_ACCIDENTS = 50;

const healthy = () =>
  isAccidentJoinHealthy(getMunicipalities().map((c) => c.code));

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/icy-road-accident" },
  title:
    "凍結・積雪路面の事故が多い市区町村ランキング｜雪道・凍結路の人身事故の割合【令和7年】",
  description:
    "警察庁の交通事故統計オープンデータ(令和7年)をもとに、人身事故のうち路面が凍結・積雪していた事故の割合を市区町村別に比較。雪道・凍結路の事故が多い自治体がわかります。",
  // v52: 事故の入口は市区町村別ランキングに集約しnoindex(follow維持)。凍結・積雪割合の表と道具は残す。
  robots: { index: false, follow: true },
};

export function generateMetadata() {
  return withTop1("icy-road-accident", baseMetadata);
}

export default function IcyRoadAccidentRankingPage() {
  if (!healthy()) {
    return (
      <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
        <h1 style={{ fontSize: 28 }}>凍結・積雪路面の事故ランキング</h1>
        <p>データを準備中です。</p>
      </main>
    );
  }

  const nameByCode = new Map(getMunicipalities().map((c) => [c.code, c.name]));

  const all = getAllAccidentRows()
    .filter((r) => r.accidents >= MIN_ACCIDENTS && nameByCode.has(r.code))
    .map((r) => ({
      code: r.code,
      name: nameByCode.get(r.code) as string,
      accidents: r.accidents,
      icy: r.icySnowAccidents,
      share: (r.icySnowAccidents / r.accidents) * 100,
    }))
    .sort((a, b) => b.share - a.share || b.icy - a.icy);

  if (all.length < 20) return null;

  const top = all.slice(0, 100);
  const first = all[0];
  const nationalIcy = national.bySurface.icy.accidents + national.bySurface.snow.accidents;
  const nationalShare = (nationalIcy / national.totalAccidents) * 100;
  const withIcy = all.filter((r) => r.icy > 0).length;
  const hokkaido = top.slice(0, 50).filter((r) => r.name.startsWith("北海道")).length;

  const faq = [
    {
      q: "凍結・積雪路面の事故の割合が最も高い市区町村はどこですか？",
      a: `人身事故が${MIN_ACCIDENTS}件以上の自治体では${first.name}で、人身事故${first.accidents.toLocaleString()}件のうち${first.icy.toLocaleString()}件(${first.share.toFixed(1)}%)が凍結・積雪路面で起きています。全国の割合は${nationalShare.toFixed(1)}%です。`,
    },
    {
      q: "凍結・積雪路面の事故は、いつの時期に多いですか？",
      a: "冬に集中しています。令和7年のデータでは、凍結・積雪路面の事故の大半が12月から3月に起きています。詳しくは分析記事をご覧ください。",
    },
    {
      q: "「凍結」と「積雪」はどう違いますか？",
      a: "警察庁のコードでは、舗装された道路の表面が凍っている状態を「凍結」、雪が積もっている状態を「積雪」として区別しています。このランキングは、2つを合わせて数えています。",
    },
  ];

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        ❄️ 凍結・積雪路面の事故が多い市区町村ランキング
      </h1>

      <DataAsOf text={`警察庁の交通事故統計オープンデータ(${ACCIDENT_YEAR_LABEL})`} />

      <p style={{ lineHeight: 1.9, color: "#374151" }}>
        {ACCIDENT_YEAR_LABEL}の人身事故のうち、路面が凍結または積雪していた事故の
        割合を比べたランキングです。分析記事は
        <Link prefetch={false} href="/articles/icy-road-accident-analysis" style={link}>
          雪道・凍結路の事故の分析
        </Link>
        をご覧ください。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          全国の人身事故に占める凍結・積雪路面の事故の割合は1.5%ですが、対象751自治体のうち406自治体では、凍結・積雪路面の事故が1件もありませんでした。事故のある地域に限れば、黒石市(36.4%)、五所川原市(33.3%)、小樽市(30.3%)と、雪国では人身事故の約3件に1件が凍結・積雪路面で起きている計算です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          この割合は雪の多さだけでなく、冬の交通量や道路環境も映します。割合の高い地域は、冬の装備や運転への備えが日常の一部になっている地域でもあります。冬に訪れる際の心構えの目安として、また移住先の冬の暮らしを想像する材料としてご覧ください。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}凍結・積雪路面の事故割合は、雪の多さだけでなく冬の交通量や道路環境も映します。全国の人身事故に占める割合は1.5%ですが、黒石市36.4%、五所川原市33.3%、小樽市30.3%と、雪国では人身事故の約3件に1件が凍結・積雪路面で起きています。対象751自治体のうち406では凍結・積雪路面の事故が1件もありませんでした。件数そのものの多さとは別の物差しである点に注意してください。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}冬に訪れる際の心構えや、移住先の冬の暮らしを想像する材料として使ってください。割合が高い地域では、スタッドレスタイヤや除雪体制が前提の暮らしになります。出典は警察庁「交通事故統計情報のオープンデータ」令和7年で、人身事故が50件以上の市区町村が対象です。物損事故は含みません。人口あたりの事故件数は市区町村別交通事故ランキングで確認できます。単年の降雪状況で割合は振れるため、複数年の傾向として読むのが適切です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition={`人身事故のうち、路面状態が「舗装-凍結」または「舗装-積雪」だった事故の割合です。割合が不安定にならないよう、人身事故が${MIN_ACCIDENTS}件以上の自治体を対象にしています。政令指定都市の区は市に合算しています。`}
        formula="凍結・積雪路面の人身事故 ÷ 人身事故 × 100"
        example={{ name: first.name, value: `${first.share.toFixed(1)}%` }}
        source={dataSources["icy-road-accident"]}
      />

      <section style={summary}>
        <h2 style={{ marginTop: 0, fontSize: 22 }}>ランキングから見える傾向</h2>
        <p style={{ lineHeight: 1.9 }}>
          全国の人身事故{national.totalAccidents.toLocaleString()}件のうち、凍結・積雪路面の
          事故は{nationalIcy.toLocaleString()}件(約{nationalShare.toFixed(1)}%)でした。
          対象の{all.length.toLocaleString()}自治体のうち、凍結・積雪路面の事故が1件以上
          あったのは{withIcy.toLocaleString()}自治体です。割合が最も高いのは
          <strong>{first.name}</strong>({first.share.toFixed(1)}%)で、
          上位50のうち{hokkaido}自治体が北海道でした。
        </p>
        <p style={{ lineHeight: 1.9, marginBottom: 0 }}>
          人口あたりの事故件数は
          <Link prefetch={false} href="/ranking/traffic-accident-city" style={link}>
            市区町村別の交通事故ランキング
          </Link>
          でご覧いただけます。
        </p>
      </section>

      <AdSense />

      <h2 style={{ fontSize: 22, margin: "32px 0 12px" }}>
        凍結・積雪路面の事故の割合が高い自治体 上位100
      </h2>

      <div style={{ overflowX: "auto" }}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>順位</th>
              <th style={{ ...th, textAlign: "left" }}>自治体</th>
              <th style={thNum}>凍結・積雪路面の割合</th>
              <th style={thNum}>うち凍結・積雪(件)</th>
              <th style={thNum}>人身事故(件)</th>
            </tr>
          </thead>
          <tbody>
            {top.map((c, i) => (
              <tr key={c.code}>
                <td style={td}>{i + 1}</td>
                <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                  <Link prefetch={false} href={`/city/${c.code}`} style={link}>
                    {c.name}
                  </Link>
                </td>
                <td style={tdNum}>{c.share.toFixed(1)}%</td>
                <td style={tdNum}>{c.icy.toLocaleString()}</td>
                <td style={tdNum}>{c.accidents.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={note}>{SOURCE_NOTE}。</p>

      <section style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 22 }}>Q&amp;A：凍結・積雪路面の事故についてよくある質問</h2>
        {faq.map((item) => (
          <p key={item.q} style={{ lineHeight: 1.9 }}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />

      <CompareCTA />
          <RankingTools slug="icy-road-accident" />
      <RankingCommentary slug="icy-road-accident" />

    </main>
  );
}

const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
const summary: React.CSSProperties = {
  marginTop: 35,
  background: "#f8fafc",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 30,
};
const note: React.CSSProperties = {
  fontSize: 13,
  color: "#6b7280",
  lineHeight: 1.8,
  marginTop: 12,
};
const table: React.CSSProperties = {
  width: "100%",
  minWidth: 560,
  borderCollapse: "collapse",
  background: "#fff",
  border: "1px solid #e5e7eb",
  fontSize: 14,
};
const th: React.CSSProperties = {
  padding: "10px 8px",
  background: "#f3f4f6",
  borderBottom: "1px solid #e5e7eb",
  whiteSpace: "nowrap",
};
const thNum: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = {
  padding: "10px 8px",
  borderBottom: "1px solid #f1f5f9",
  textAlign: "center",
};
const tdNum: React.CSSProperties = { ...td, textAlign: "right" };
