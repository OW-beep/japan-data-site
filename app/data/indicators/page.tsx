import type { Metadata } from "next";
import Link from "next/link";
import {
  INDICATOR_DEFINITIONS,
  INDICATOR_CATEGORIES,
} from "@/lib/indicatorDefinitions";
import {
  wrap, h1, h2, h3, p, ul, link, card, GuideNav,
} from "../../guides/shared";

export const metadata: Metadata = {
  alternates: { canonical: "/data/indicators" },
  title: "指標の定義一覧｜計算式・出典・対象年・読み方の注意点",
  description:
    "当サイトで使う人口・高齢化率・財政力指数・平均寿命などの指標と、財政健全度スコアなど独自指標の定義・計算式・出典・対象年・誤解しやすいポイントを一覧化しています。",
};

export default function Page() {
  return (
    <main style={wrap}>
      <h1 style={h1}>指標の定義一覧</h1>
      <p style={p}>
        ランキングの数字は、定義を知らないと読み違えます。
        たとえば「医師数」は勤務地ベースなので大学病院のある街に集中しますし、
        「老人ホーム数」は施設数であって受け入れ人数(定員)ではありません。
        このページでは、当サイトで使う指標と独自指標について、
        定義・計算式・出典・対象年・読み方の注意点を一覧にまとめます。
      </p>
      <p style={p}>
        数字そのものを自分の条件で並べ替えたい場合は
        <Link prefetch={false} href="/data" style={link}>
          CSVダウンロード
        </Link>
        を、データセット全体の前提と限界は
        <Link prefetch={false} href="/methodology" style={link}>
          データの出典と算出方法
        </Link>
        をご覧ください。独自指標の重みを変えた場合の順位変動(感度分析)も
        算出方法ページで公開しています。
      </p>

      <nav style={card} aria-label="指標の分類">
        <div style={{ fontWeight: 800, marginBottom: 6 }}>分類</div>
        <ul style={{ ...ul, marginBottom: 0 }}>
          {INDICATOR_CATEGORIES.map((cat) => (
            <li key={cat}>
              <a href={`#cat-${cat}`} style={link}>
                {cat}
              </a>
              (
              {INDICATOR_DEFINITIONS.filter((d) => d.category === cat).length}指標)
            </li>
          ))}
        </ul>
      </nav>

      {INDICATOR_CATEGORIES.map((cat) => (
        <section key={cat} id={`cat-${cat}`}>
          <h2 style={h2}>{cat}</h2>
          {INDICATOR_DEFINITIONS.filter((d) => d.category === cat).map((d) => (
            <article key={d.name} style={card}>
              <h3 style={{ ...h3, marginTop: 0 }}>
                {d.href ? (
                  <Link prefetch={false} href={d.href} style={link}>
                    {d.name}
                  </Link>
                ) : (
                  d.name
                )}
              </h3>
              <p style={p}>{d.definition}</p>
              <dl
                style={{
                  margin: 0,
                  display: "grid",
                  gridTemplateColumns: "72px 1fr",
                  rowGap: 4,
                  fontSize: 14,
                }}
              >
                <dt style={{ fontWeight: 700, color: "#6b7280" }}>計算式</dt>
                <dd style={{ margin: 0, color: "#374151" }}>{d.formula}</dd>
                <dt style={{ fontWeight: 700, color: "#6b7280" }}>出典</dt>
                <dd style={{ margin: 0, color: "#374151" }}>{d.source}</dd>
                <dt style={{ fontWeight: 700, color: "#6b7280" }}>対象年</dt>
                <dd style={{ margin: 0, color: "#374151" }}>{d.year}</dd>
                <dt style={{ fontWeight: 700, color: "#6b7280" }}>注意点</dt>
                <dd style={{ margin: 0, color: "#374151" }}>{d.caution}</dd>
              </dl>
            </article>
          ))}
        </section>
      ))}

      <h2 style={h2}>共通の読み方</h2>
      <ul style={ul}>
        <li>
          <strong>順位は立ち位置の物差しです。</strong>
          自治体の評価や優劣ではなく、その指標における位置を示します。
          数値の低い分野は、その街の伸びしろとして読んでください。
        </li>
        <li>
          <strong>人口の少ない自治体では率が振れます。</strong>
          1件の増減で割合が大きく動くため、率のランキングでは対象人口の下限を
          設けるなどの配慮をしています。実数とあわせて見てください。
        </li>
        <li>
          <strong>指標ごとに調査年が違います。</strong>
          人口は2025年、財政は2022年度決算、医師数は2022年というように、
          ページの数字は「同じ時点の写真」ではありません。対象年は各指標に明記しています。
        </li>
        <li>
          <strong>独自指標の重みは便宜的な選択です。</strong>
          等しい重みで合算していますが、唯一の正解ではありません。
          元の指標とあわせて確認してください。
        </li>
      </ul>

      <GuideNav current="/data/indicators" />
    </main>
  );
}
