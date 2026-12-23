import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getFiscalHealthScores } from "../../../lib/compositeScores";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { FiscalClusterNav } from "../ClusterNav";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/fiscal-health-composite" },
  title: "財政健全度スコア ランキング｜4指標統合の独自指数",
  description:
    "財政力指数・経常収支比率・自主財源比率・実質公債費比率を統合した、本サイト独自の「財政健全度スコア」の全自治体ランキングです。",
};

export default function FiscalHealthRankingPage() {
  const ranking = getFiscalHealthScores().slice(0, 100);

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🏅 財政健全度スコア ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/fiscal-health-composite"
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
        📖 財政健全度スコアの解説記事を読む →
      </a>

      <a
        href="/reports"
        style={{
          display: "inline-block",
          marginBottom: 20,
          marginLeft: 12,
          padding: "10px 16px",
          background: "#eff6ff",
          color: "#1d4ed8",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📋 気になる自治体の調査レポート(サンプル5件無料) →
      </a>

      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20, lineHeight: 1.8 }}>
        財政力指数・経常収支比率・自主財源比率・実質公債費比率の4指標をZスコア化して
        合算した、本サイト独自の複合指数です。公式な財政健全度の判定基準ではありません。
        対象は、2020年国勢調査人口3,000人以上の1,575自治体のうち、財政力指数が収録されていない東京23区を除き、4指標が揃う1,552自治体です。表示は上位100自治体です。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          スコアは「平均的な自治体が0前後」になるよう標準化した相対値で、
          対象1,552自治体の中央値は−0.34です。上位20自治体のうち17は
          財政力指数が1.0以上で、4指標の中でも「自前の税収の厚み」が
          スコアを大きく左右していることが分かります。上位には
          愛知県飛島村(14.68)のような税源の偏在する町村に加え、
          製造業の集積する愛知県豊田市(10.36)のような大規模都市も
          入っています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          注意したいのは両端の突出です。1位の飛島村14.68と値が最も低い側の
          北海道夕張市−23.80は、2位以下との差が大きく開いた外れ値で、
          スコアの差がそのまま財政の差の大きさを表すわけでは
          ありません。スコアはあくまで相対的な位置の目安として、
          元になった
          <a href="/ranking/finance" style={{ color: "#2563eb" }}>
            財政力指数
          </a>
          など4指標そのものとあわせてご覧ください。計算方法の詳細は
          <a href="/methodology" style={{ color: "#2563eb" }}>
            データの出典と算出方法
          </a>
          にまとめています。
        </p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}合成指数は、複数の指標を一度に見渡すための入口として使うのが適切です。気になる自治体があれば、元になった4指標を個別に確認し、稼ぐ力・余裕・自主財源・返済負担のどこに特徴があるかを見てください。財政を確認する読者にとって、単一指標の順位よりも、弱点の所在が分かることがこのスコアの価値です。計算方法の詳細はデータの出典と算出方法のページにまとめています。将来の人口動向や施設更新の負担は含まれないため、自治体の財政計画とあわせて判断してください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位50自治体のうち18を愛知県が占め、製造業の集積が財政の厚みに結びつく構造が見えます。豊田市10.36点のように大規模都市が上位に入る一方、刈羽村12.46点や広野町10.88点のようにエネルギー施設や復興関連の事情を持つ町村も並びます。対象全体の高い側10%の境目は3.55点です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順は、スコアの符号だけでなく内訳を見て候補を絞り、財政力指数が1以上かどうかを確認し、経常収支と公債費のどちらに弱点があるかを確かめることです。単年度の数字で作られているため、一時的な収入や支出の影響も受けます。移住や事業の判断では、複数年の決算資料とあわせて見ることが欠かせません。</p>
      </RankingEditorial>

      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.score.toFixed(2)}
            unit=""
          />
        ))}
      </div>

      <FiscalClusterNav current="/ranking/fiscal-health-composite" />
      <RankingTools slug="fiscal-health-composite" />
      <RankingCommentary slug="fiscal-health-composite" />

    </main>
  );
}
