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
import RankingJsonLd from "../../../components/RankingJsonLd";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/foreign-population" },
  title: "外国人比率が高い自治体ランキング｜10%以上の自治体一覧",
  description:
    "全国自治体の外国人人口比率(人口に占める外国人住民の割合)を高い順にランキング。外国人比率10%以上の自治体は全国で4件、そのすべてを掲載。農業・製造業の担い手として外国人労働者が多い町から、多国籍化が進む都心の区まで紹介します。",
};

export default function Page() {
  const all = getMunicipalities()
    .filter(
      (c) => c.foreignPopulation != null && c.population > 0
    )
    .map((c) => ({
      ...c,
      ratio: ((c.foreignPopulation ?? 0) / c.population) * 100,
    }))
    .sort((a, b) => b.ratio - a.ratio);
  const ranking = all.slice(0, 50);

  // 「外国人比率が10%以上の自治体」を探す人向けに、基準を超える自治体を、すべて示す
  const over10 = all.filter((c) => c.ratio >= 10);
  const over5 = all.filter((c) => c.ratio >= 5).length;
  const over3 = all.filter((c) => c.ratio >= 3).length;

  const average =
    ranking.reduce((s, c) => s + c.ratio, 0) / ranking.length;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <RankingJsonLd
        path="/ranking/foreign-population"
        title="外国人人口比率ランキング"
        items={ranking}
      />
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🌏 外国人人口比率ランキング
      </h1>

      <DataAsOf />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          外国人比率が高い自治体は、大きく2つのタイプに分かれます。
          一つは、自動車や電子部品などの工場が集まり、技能実習生や
          特定技能の働き手が多い製造業の街。もう一つは、大学や
          国際機関、観光地を抱える街です。比率の背景にある産業を
          見ると、その街の成り立ちが分かります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          なお「比率」と「人数」は別の話です。人数では大都市圏が
          圧倒的に多く、比率で上位の小規模な自治体とは顔ぶれが
          異なります。このページでは比率の順位とあわせて、
          10%以上の自治体をすべて掲載しています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          「10%以上の自治体はどこか」という探し方のために先に
          答えを書くと、このデータ（令和2年国勢調査ベース）で
          10%以上の自治体は全国で4つだけです。長野県川上村
          （19.0%）、群馬県大泉町（17.6%）、長野県南牧村
          （13.9%）、北海道占冠村（11.1%）で、5%以上まで広げても
          44自治体です。外国人比率が2桁に届く自治体は、
          全国的に見るとごく一部であることが分かります。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}外国人比率10%以上は全国で4自治体だけです。川上村19.0%、大泉町17.6%、南牧村13.9%、占冠村11.1%で、5%以上まで広げても44自治体にとどまります。川上村や南牧村は農業の担い手、大泉町は製造業の働き手、占冠村はリゾート関連というように、比率の高い自治体には産業側の理由があります。一方、人数で見れば大都市圏が圧倒的に多く、比率の順位と人数の順位では顔ぶれがまったく異なります。どちらの物差しで見るかで、「外国人住民が多い街」の答えは変わります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}この数字は、地域の産業と人の動きを映す指標として読むのが適切です。技能実習や特定技能の制度で働く人が多い地域では、住まいや生活支援、多言語対応といった行政・地域の取り組みが論点になります。大学や国際機関、観光地を抱える街では、留学生や専門職など構成が異なります。移住や就職で地域を選ぶ際は、比率そのものよりも、自分が関わる産業やコミュニティの実態を確認することが大切です。比率の高低で地域を評価するのではなく、その土地の成り立ちを理解する手がかりとして使ってください。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は統計センターSSDSE-市区町村で、令和2年国勢調査（2020年）に基づく値です。対象は全国1,741市区町村です。国勢調査の外国人人口は調査時点の居住実態に基づくため、住民基本台帳の外国人住民数とは数え方が異なります。また、2020年以降の入国制限の緩和や制度変更による変化は反映されていないため、現在の比率とはずれている可能性があります。人口の少ない自治体では、事業所の寮の有無などで比率が大きく動きます。順位は産業構成とセットで読み、最新の状況は自治体の公表資料で確認してください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}外国人住民の受け入れは、自治体の多言語対応や生活支援の体制にも表れます。比率の高い自治体では、ごみ出しや防災情報の多言語化、相談窓口の整備が進んでいる場合があります。比率が低くても、人数の多い大都市では対応の規模が大きくなります。地域の国際化の姿は、比率と人数の両方を見て初めて分かります。このランキングは産業と人の動きの関係を知る入口として使い、個別の自治体の取り組みは公表資料で確認してください。数字は地域を評価する物差しではなく、成り立ちを理解する手がかりです。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断の際は、比率と人数の両方を確認してください。豊島区8.5%のように人口の多い区でも比率が高い例があり、川上村19.0%のような農業の担い手が中心の村とは背景が異なります。3%以上の自治体は135あり、中央値は1.0%です。産業の顔ぶれとあわせて読むことで、その地域の働き手の構成が見えてきます。</p>
      </RankingEditorial>

      <a
        href="/articles/foreign-population"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#fefce8",
          color: "#a16207",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 外国人人口比率ランキング分析を読む →
      </a>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="人口に占める外国人住民の割合"
        formula="外国人人口比率 = 外国人人口 ÷ 総人口 × 100"
        example={{
          name: `例：${ranking[0].name}`,
          value: Number(ranking[0].ratio.toFixed(1)),
        }}
      source={dataSources["foreign-population"]}
      />


      <section id="over10" style={{ margin: "28px 0" }}>
        <h2 style={{ fontSize: 24, marginBottom: 10 }}>
          外国人人口の割合が10%以上の自治体は{over10.length}
        </h2>
        <p style={{ lineHeight: 1.9, color: "#374151" }}>
          全国{all.length.toLocaleString()}市区町村のうち、外国人人口の割合が10%以上の自治体は{over10.length}です。5%以上は{over5}、3%以上は{over3}です。
          割合の高い順に、すべて示します。人口が少ない自治体では、少数の人数で割合が大きく動くので、人口もあわせて見てください。
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 480, fontSize: 14 }}>
            <thead>
              <tr>
                {["順位", "市区町村", "外国人人口の割合", "外国人人口", "総人口"].map((h, i) => (
                  <th key={h} style={{ padding: "7px 10px", border: "1px solid #e5e7eb", background: "#f8fafc", textAlign: i < 2 ? "left" : "right" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {over10.map((c, i) => (
                <tr key={c.code}>
                  <td style={{ padding: "7px 10px", border: "1px solid #e5e7eb" }}>{i + 1}位</td>
                  <td style={{ padding: "7px 10px", border: "1px solid #e5e7eb", fontWeight: 700 }}>
                    <a href={`/city/${c.code}`} style={{ color: "#2563eb", textDecoration: "underline" }}>
                      {c.name.replace(/\s+/g, "")}
                    </a>
                  </td>
                  <td style={{ padding: "7px 10px", border: "1px solid #e5e7eb", textAlign: "right" }}>{c.ratio.toFixed(1)}%</td>
                  <td style={{ padding: "7px 10px", border: "1px solid #e5e7eb", textAlign: "right" }}>{(c.foreignPopulation ?? 0).toLocaleString()}人</td>
                  <td style={{ padding: "7px 10px", border: "1px solid #e5e7eb", textAlign: "right" }}>{c.population.toLocaleString()}人</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.ratio.toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <RankingTools slug="foreign-population" />
      <RankingCommentary slug="foreign-population" />

    </div>
  );
}
