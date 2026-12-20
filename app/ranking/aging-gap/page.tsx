import type { Metadata } from "next";
import Link from "next/link";

import MetricBox from "../../../components/MetricBox";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { AgeClusterNav } from "../ClusterNav";
import JsonLd from "../../../components/JsonLd";
import CompareCTA from "../../../components/CompareCTA";
import { dataSources } from "../../../lib/dataSources";
import { getMunicipalities2025 } from "../../../lib/city2025";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/aging-gap" },
  // v50: 高齢化率ランキングと上位100の92自治体が重なる派生指標のため、
  // 検索の入口は高齢化率・子ども人口割合に集約し、このページは
  // noindex(follow維持)とする。分析記事 /articles/aging-gap は入口として残る。
  robots: { index: false, follow: true },
  title: "少子高齢化ギャップランキング｜高齢化率と子ども人口割合の差が大きい自治体",
  description:
    "高齢化率から子ども人口割合(0〜14歳)を引いた「少子高齢化ギャップ」を全国の自治体で比較。差が大きい自治体と、子どもの割合が高齢者の割合を上回る自治体がわかります。",
};

export function generateMetadata() {
  return withTop1("aging-gap", baseMetadata);
}

export default function AgingGapRankingPage() {
  const all = getMunicipalities2025()
    .filter(
      (c) =>
        c.population > 0 && c.elderlyPopulation != null && c.childPopulation != null
    )
    .map((c) => {
      const aging = (c.elderlyPopulation / c.population) * 100;
      const child = (c.childPopulation / c.population) * 100;
      return {
        code: c.code,
        name: c.name,
        population: c.population,
        aging,
        child,
        gap: aging - child,
      };
    })
    .sort((a, b) => b.gap - a.gap);

  if (all.length < 20) return null;

  const top = all.slice(0, 100);
  const reversed = all.filter((c) => c.gap < 0).reverse(); // 子どもが多い順
  const average = all.reduce((s, c) => s + c.gap, 0) / all.length;
  const median = all[Math.floor(all.length / 2)].gap;
  const first = all[0];
  const mostChild = reversed[0] ?? all[all.length - 1];

  const faq = [
    {
      q: "少子高齢化ギャップとは何ですか？",
      a: "高齢化率(65歳以上の割合)から、子ども人口割合(0〜14歳の割合)を引いた値です。数字が大きいほど、高齢者の割合が子どもの割合を大きく上回っています。",
    },
    {
      q: "ギャップが最も大きい自治体はどこですか？",
      a: `${first.name}で、${first.gap.toFixed(1)}ポイントです(高齢化率${first.aging.toFixed(1)}%、子ども人口割合${first.child.toFixed(1)}%)。全国の中央値は${median.toFixed(1)}ポイントです。`,
    },
    {
      q: "子どもの割合が高齢者の割合を上回る自治体はありますか？",
      a:
        reversed.length > 0
          ? `あります。このデータでは${reversed.length}自治体で、ギャップがマイナスになっています。最も子どもの割合が高いのは${mostChild.name}(ギャップ${mostChild.gap.toFixed(1)}ポイント)です。`
          : "このデータでは、子どもの割合が高齢者の割合を上回る自治体はありません。",
    },
    {
      q: "高齢化率ランキングとの違いは何ですか？",
      a: "高齢化率ランキングは高齢者の割合だけを見ます。ギャップは子どもの割合も加味するため、高齢化率が同程度でも、子どもが少ない自治体ほど順位が上がります。",
    },
  ];

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        ⚖️ 少子高齢化ギャップランキング
      </h1>

      <DataAsOf text="令和7年国勢調査(確定値、総務省統計局)" />

      <Link prefetch={false} href="/articles/aging-gap" style={linkBtn}>
        📖 分析記事「少子高齢化ギャップ分析」もあわせて読む →
      </Link>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          高齢化率から子ども(0〜14歳)の割合を引いたギャップの中央値は26.5ポイントです。最も大きい南牧村は66.6ポイント(高齢化率68.9%、子ども2.3%)でした。そして2025年のデータでは、子どもの割合が高齢者の割合を上回る自治体は1つもありません。最もギャップの小さい中央区でも0.5ポイントと、高齢者の方が多い側にあります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          このギャップは、少子化と高齢化の進み方を1つの数字で見るための指標です。<a href="/ranking/aging" style={{ color: "#2563eb" }}>高齢化率</a>が同程度でも、子どもが多い自治体と少ない自治体では将来の姿が異なります。ギャップの小さい側には、中央区、長久手市、三島村のように、子育て世代の流入や若い年齢構成を持つ自治体が並びます。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}このギャップは、高齢化率と子ども割合という二つの率の差です。南牧村66.6ポイント（高齢化率68.9%、子ども2.3%）と中央値26.5ポイントでは、年齢構成の偏り方がまったく違います。ただし差だけでは、高齢者が多いのか子どもが少ないのかは分かりません。同じギャップでも、両方が中程度の自治体と、極端に偏った自治体では姿が異なります。高齢化率ランキングと子ども人口割合ランキングを個別に確認した上で、このページで「偏りの大きさ」を捉えるのが正しい順序です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}子どもの割合が高齢者を上回る自治体が2025年データで1つもないという事実は、日本の年齢構成の現在地を示しています。最もギャップの小さい中央区でも0.5ポイントと高齢者が多い側です。子育て世帯の移住先選びでは、ギャップの小ささは同世代の多さの手がかりになりますが、保育の受け皿や学校規模は別指標で確認が必要です。出典は令和7年国勢調査（確定値）、対象は全国1,741市区町村です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="ポイント"
        definition="高齢化率(65歳以上人口÷総人口)から、子ども人口割合(0〜14歳人口÷総人口)を引いた値です。令和7年国勢調査(確定値)に基づきます。"
        formula="高齢化率(%) − 子ども人口割合(%)"
        example={{ name: first.name, value: `${first.gap.toFixed(1)}ポイント` }}
        source={dataSources["aging-gap"]}
      />

      <section style={summary}>
        <h2 style={{ marginTop: 0, fontSize: 22 }}>ランキングから見える傾向</h2>
        <p style={{ lineHeight: 1.9 }}>
          対象は{all.length.toLocaleString()}自治体で、ギャップの平均は
          {average.toFixed(1)}ポイント、中央値は{median.toFixed(1)}ポイントです。
          最大は<strong>{first.name}</strong>({first.gap.toFixed(1)}ポイント)で、
          高齢化率は{first.aging.toFixed(1)}%、子ども人口割合は
          {first.child.toFixed(1)}%でした。
        </p>
        <p style={{ lineHeight: 1.9, marginBottom: 0 }}>
          子どもの割合が高齢者の割合を上回る(ギャップがマイナス)自治体は
          {reversed.length}あります。高齢化率だけの順位は
          <Link prefetch={false} href="/ranking/aging" style={link}>
            高齢化率ランキング
          </Link>
          、子どもの割合は
          <Link prefetch={false} href="/ranking/child" style={link}>
            子ども人口割合ランキング
          </Link>
          で確認できます。
        </p>
      </section>

      <AdSense />

      <h2 style={{ fontSize: 22, margin: "32px 0 12px" }}>
        ギャップが大きい自治体 上位100
      </h2>
      <GapTable rows={top} />

      {reversed.length > 0 && (
        <>
          <h2 style={{ fontSize: 22, margin: "32px 0 12px" }}>
            子どもの割合が高齢者の割合を上回る自治体({reversed.length})
          </h2>
          <GapTable rows={reversed} startRank={all.length} descending />
        </>
      )}

      <section style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 22 }}>Q&amp;A：少子高齢化ギャップについてよくある質問</h2>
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
          <AgeClusterNav current="/ranking/aging-gap" />
      <RankingTools slug="aging-gap" />
      <RankingCommentary slug="aging-gap" />

    </main>
  );
}

type Row = {
  code: string;
  name: string;
  population: number;
  aging: number;
  child: number;
  gap: number;
};

function GapTable({
  rows,
  startRank = 1,
  descending,
}: {
  rows: Row[];
  startRank?: number;
  descending?: boolean;
}) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={table}>
        <thead>
          <tr>
            <th style={th}>順位</th>
            <th style={{ ...th, textAlign: "left" }}>自治体</th>
            <th style={thNum}>ギャップ(pt)</th>
            <th style={thNum}>高齢化率</th>
            <th style={thNum}>子ども割合</th>
            <th style={thNum}>人口(人)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c, i) => (
            <tr key={c.code}>
              <td style={td}>{descending ? startRank - i : startRank + i}</td>
              <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                <Link prefetch={false} href={`/city/${c.code}`} style={link}>
                  {c.name}
                </Link>
              </td>
              <td style={tdNum}>{c.gap.toFixed(1)}</td>
              <td style={tdNum}>{c.aging.toFixed(1)}%</td>
              <td style={tdNum}>{c.child.toFixed(1)}%</td>
              <td style={tdNum}>{c.population.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const linkBtn: React.CSSProperties = {
  display: "inline-block",
  marginBottom: 20,
  padding: "10px 16px",
  background: "#eff6ff",
  color: "#1d4ed8",
  borderRadius: 10,
  fontWeight: 700,
  fontSize: 14,
  textDecoration: "none",
};
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
const summary: React.CSSProperties = {
  marginTop: 35,
  background: "#f8fafc",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 30,
};
const table: React.CSSProperties = {
  width: "100%",
  minWidth: 620,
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
