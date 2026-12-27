import Link from "next/link";

import { COMMENTARY } from "@/lib/rankingCommentary";
import { COMPARE, compareWith } from "@/lib/rankingCompare";
import { articleEntries } from "@/lib/articles";
import { isReleased } from "@/lib/release";
import {
  bandStats,
  bigCityStats,
  describeCorrelation,
  describeRelation,
  median,
  outliersVsPopulation,
  populationCorrelation,
  prefectureStats,
  quantile,
  topConcentration,
} from "@/lib/rankingAnalysis";

/**
 * ランキングページ用の「データで読む」解説ブロック。
 * 設定は lib/rankingCommentary.ts。数値・文章はすべて、全自治体のデータから
 * ビルド時に計算する(ページ固有の内容になり、データ更新にも自動で追従する)。
 *
 * 「どのページも同じ型」にならないよう、分析の節は、そのデータで値の傾向が強く出ているものだけを
 * 選び、強い順に並べる。弱い観点は省くか、1文で触れるだけにする。
 * (人口規模・都道府県・大都市・他の指標との相関・人口から見た外れ値)
 */
export default function RankingCommentary({ slug }: { slug: string }) {
  const cfg = COMMENTARY[slug];
  if (!cfg) return null;

  const rows = cfg.rows();
  if (rows.length < 20) return null;

  const fmt = (v: number) =>
    v.toLocaleString(undefined, {
      minimumFractionDigits: cfg.digits,
      maximumFractionDigits: cfg.digits,
    });
  const withUnit = (v: number) => `${fmt(v)}${cfg.unit}`;

  // 都道府県単位のランキングでは、人口規模別・都道府県別・大都市の分析は意味がないので出さない
  const isPref = cfg.level === "prefecture";
  const noun = isPref ? "都道府県" : "自治体";
  const values = rows.map((r) => r.value);
  const med = median(values);
  const p10 = quantile(values, 0.1);
  const p90 = quantile(values, 0.9);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const iqr = Math.max(p90 - p10, 1e-9);

  const side1 = cfg.direction === "high" ? "高い" : "低い";
  const side2 = cfg.direction === "high" ? "低い" : "高い";

  // 導入は言い回しの割当ではなく、分布の形そのものを分類して書く。
  // 右に長い分布・ゼロが多い分布・両端に寄る分布・均一な分布で主役が変わる。
  const scopeText = cfg.scope ? `(${cfg.scope})` : "";
  const N = rows.length.toLocaleString();
  const zeroCount = values.filter((v) => v === 0).length;
  // 倍率は分母・分子とも正のときだけ出す。中央値が0以下だと
  // 「約-2倍」「約0倍」のような粗い倍率になるため。
  const skew = med > 0 && max > 0 ? max / med : 0;
  const highSpread = p90 - med;
  const lowSpread = med - p10;
  const shape =
    zeroCount / rows.length >= 0.05
      ? `まず目立つのは、値が0の${noun}が${zeroCount.toLocaleString()}件（対象の${((zeroCount / rows.length) * 100).toFixed(1)}%）あることです。順位表の上位だけ見ると、この「0の多さ」は見えません。`
      : skew >= 5
        ? `分布は右に長く伸びています。最大${withUnit(max)}は中央値${withUnit(med)}の約${skew.toFixed(skew >= 10 ? 0 : 1)}倍で、少数の${noun}が平均を大きく引っ張る形です。真ん中の姿は中央値で読んでください。`
        : highSpread > lowSpread * 1.8 && lowSpread > 0
          ? `値の高い側に広がりが偏っています。中央値${withUnit(med)}から高い側10%の境目${withUnit(p90)}までの開きは、低い側の境目${withUnit(p10)}までの開きの約${(highSpread / lowSpread).toFixed(1)}倍です。`
          : lowSpread > highSpread * 1.8 && highSpread > 0
            ? `値の低い側に広がりが偏っています。中央値${withUnit(med)}から低い側10%の境目${withUnit(p10)}までの開きは、高い側の境目${withUnit(p90)}までの開きの約${(lowSpread / highSpread).toFixed(1)}倍です。`
            : highSpread > 0 && lowSpread === 0
              ? // 分母(低い側の開き)が0以下では倍率を出さず、同値であることだけを述べる
                `値の高い側に広がりが偏っています。低い側10%の境目${withUnit(p10)}は中央値${withUnit(med)}と同値で、高い側10%の境目は${withUnit(p90)}です。`
              : lowSpread > 0 && highSpread === 0
                ? `値の低い側に広がりが偏っています。高い側10%の境目${withUnit(p90)}は中央値${withUnit(med)}と同値で、低い側10%の境目は${withUnit(p10)}です。`
                : `分布は中央値${withUnit(med)}のまわりに比較的まとまっています。低い側10%の境目は${withUnit(p10)}、高い側10%の境目は${withUnit(p90)}で、最小${withUnit(min)}から最大${withUnit(max)}までの開きは、突出した外れ値よりも全体のばらつきとして読むのが合っています。`;
  const lead = `対象は${N}${noun}${scopeText}です。${shape}`;

  const facts = cfg.facts ? cfg.facts(rows) : [];

  // ── 分析の節。salience(強さ)の大きい順に並べ、弱いものは省く ──
  const blocks: { key: string; salience: number; node: React.ReactNode }[] = [];

  // 人口規模
  if (!cfg.hideSizeAnalysis && !isPref) {
    const bands = bandStats(rows, cfg.minPopulation);
    const corr = populationCorrelation(rows);
    if (bands.length >= 2 && corr != null) {
      const bandSorted = [...bands].sort((a, b) =>
        cfg.direction === "high" ? b.median - a.median : a.median - b.median
      );
      const strong = Math.abs(corr) >= 0.3;
      blocks.push({
        key: "size",
        salience: strong ? Math.abs(corr) : 0.12,
        node: strong ? (
          <>
            <h3 style={h3}>{bandSorted[0].label}の中央値が最も{side1}側に寄っています</h3>
            <p style={p}>
              人口規模別の中央値を比べると、値が{side1}のは
              <strong>{bandSorted[0].label}</strong>({withUnit(bandSorted[0].median)})、{side2}のは
              <strong>{bandSorted[bandSorted.length - 1].label}</strong>(
              {withUnit(bandSorted[bandSorted.length - 1].median)})でした。人口(対数)との相関係数は
              {corr.toFixed(2)}で、{describeCorrelation(corr)}。
            </p>
            <div style={{ overflowX: "auto" }}>
              <table style={table}>
                <thead>
                  <tr>
                    <th style={th}>人口規模</th>
                    <th style={thNum}>自治体数</th>
                    <th style={thNum}>中央値</th>
                  </tr>
                </thead>
                <tbody>
                  {bands.map((b) => (
                    <tr key={b.label}>
                      <td style={td}>{b.label}</td>
                      <td style={tdNum}>{b.count.toLocaleString()}</td>
                      <td style={tdNum}>{withUnit(b.median)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <h3 style={h3}>人口の多さでは説明できない指標です</h3>
            <p style={p}>
              人口(対数)との相関係数は{corr.toFixed(2)}で、{describeCorrelation(corr)}。この指標の高低は、
              人口の多い・少ないでは説明できません。
            </p>
          </>
        ),
      });
    }
  }

  // 都道府県
  if (!isPref) {
    const conc = topConcentration(rows, cfg.direction, 50);
    const prefStats = prefectureStats(rows, 5);
    if (conc.length > 0) {
      const prefSorted = [...prefStats].sort((a, b) =>
        cfg.direction === "high" ? b.median - a.median : a.median - b.median
      );
      const prefTop = prefSorted.slice(0, 3);
      const prefBottom = prefSorted.slice(-3).reverse();
      const topShare = conc[0].count / 50;
      const spread =
        prefStats.length >= 6
          ? (prefSorted[0].median - prefSorted[prefSorted.length - 1].median) / iqr
          : 0;
      const salience = Math.max(topShare * 2, Math.abs(spread));
      if (salience >= 1.0) {
        blocks.push({
          key: "pref",
          salience: salience * 0.8,
          node: (
            <>
              <h3 style={h3}>上位50のうち{conc[0].count}自治体が{conc[0].pref}に集まっています</h3>
              <p style={p}>
                ランキング上位50自治体(数値が{side1}側)は、{conc.length}都道府県に分かれています。最も多いのは
                {conc
                  .slice(0, 3)
                  .map((c) => `${c.pref}(${c.count}自治体)`)
                  .join("、")}
                です。
                {prefStats.length >= 6
                  ? `自治体が5つ以上ある都道府県ごとの中央値で見ると、値が${side1}側は${prefTop
                      .map((x) => `${x.pref}(${withUnit(x.median)})`)
                      .join("、")}、${side2}側は${prefBottom
                      .map((x) => `${x.pref}(${withUnit(x.median)})`)
                      .join("、")}でした。`
                  : ""}
              </p>
            </>
          ),
        });
      }
    }
  }

  // 大都市
  if (!isPref) {
    const big = bigCityStats(rows);
    const dDiff = big.designated ? Math.abs(big.designated.median - big.overallMedian) / iqr : 0;
    const wDiff = big.wards ? Math.abs(big.wards.median - big.overallMedian) / iqr : 0;
    const salience = Math.max(dDiff, wDiff);
    if ((big.designated || big.wards) && salience >= 0.4) {
      blocks.push({
        key: "big",
        salience: salience * 0.7,
        node: (
          <>
            <h3 style={h3}>大都市の中央値は全体と{big.designated && big.designated.median >= big.overallMedian ? "同じか高い" : "低い"}側です</h3>
            <p style={p}>
              対象全体の中央値は{withUnit(big.overallMedian)}です。
              {big.designated
                ? `政令指定都市(${big.designated.count}市)の中央値は${withUnit(
                    big.designated.median
                  )}で、全体の中央値と比べると${compare(big.designated.median, big.overallMedian, withUnit)}`
                : ""}
              {big.wards
                ? `東京都の特別区(${big.wards.count}区)の中央値は${withUnit(big.wards.median)}です。`
                : ""}
            </p>
          </>
        ),
      });
    }
  }

  // 他の指標との関係(ページごとに比較対象が違う)
  const compares = (COMPARE[slug] ?? [])
    .map((v) => ({ v, res: compareWith(rows, v) }))
    .filter((x): x is { v: (typeof x)["v"]; res: { r: number; n: number } } => x.res != null);
  if (compares.length > 0) {
    const maxR = Math.max(...compares.map((x) => Math.abs(x.res.r)));
    blocks.push({
      key: "compare",
      salience: Math.max(maxR, 0.15),
      node: (
        <>
          <h3 style={h3}>{compares[0].v.label}との重なりが最も強く出ています</h3>
          <ul style={ul}>
            {compares.map(({ v, res }) => (
              <li key={v.label}>
                {v.label}との相関係数は{res.r.toFixed(2)}(比較できた{res.n.toLocaleString()}自治体)で、
                {describeRelation(res.r, v.label)}。
              </li>
            ))}
          </ul>
          <p style={{ ...p, color: "#6b7280", fontSize: 14 }}>
            相関係数は、2つの値が一緒に動く傾向の強さを表すだけで、一方が他方の原因であることは意味しません。
          </p>
        </>
      ),
    });
  }

  // 人口規模から見た外れ値(人口との関係が強いときだけ)
  if (!cfg.hideSizeAnalysis && !isPref) {
    const corr = populationCorrelation(rows);
    if (corr != null && Math.abs(corr) >= 0.4) {
      const o = outliersVsPopulation(rows, 3);
      if (o) {
        const line = (xs: typeof o.above) =>
          xs.map((x) => `${x.name}(実際${withUnit(x.value)}、予想${withUnit(x.expected)})`).join("、");
        blocks.push({
          key: "outliers",
          salience: Math.abs(corr) * 0.9,
          node: (
            <>
              <h3 style={h3}>{o.above[0]?.name ?? ""}は人口規模からの予想を大きく上回っています</h3>
              <p style={p}>
                {`人口規模だけから予想される値と実際の値を比べると、予想を大きく上回っているのは${line(o.above)}です。反対に、予想を大きく下回っているのは${line(o.below)}でした。この差は人口規模では説明できない分で、産業・立地・制度のどれが効いているかは自治体ページと公式資料で確かめる材料になります。`}
              </p>
            </>
          ),
        });
      }
    }
  }

  blocks.sort((a, b) => b.salience - a.salience);

  const related = cfg.relatedArticles
    .map((s) => articleEntries.find((a) => a.slug === s))
    .filter((a): a is (typeof articleEntries)[number] => Boolean(a));

  return (
    <section style={wrap} aria-labelledby={`commentary-${slug}`}>
      <h2 id={`commentary-${slug}`} style={{ fontSize: 24, marginTop: 0 }}>
        {cfg.metricName}の分布: 中央値{withUnit(med)}
        {med > 0 && max > 0
          ? `、最大はその約${(max / med).toFixed(max / med >= 10 ? 0 : 1)}倍`
          : `、最小${withUnit(min)}〜最大${withUnit(max)}`}
      </h2>

      <p style={p}>{lead}</p>

      <DistributionChart
        values={values}
        median={med}
        metricName={cfg.metricName}
        noun={noun}
        fmt={withUnit}
        bins={rows.length < 100 ? 10 : 20}
      />

      {facts.length > 0 && (
        <ul style={ul}>
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}

      {blocks.map((b) => (
        <div key={b.key}>{b.node}</div>
      ))}

      <h3 style={h3}>{cfg.metricName}を読むときに外せない条件</h3>
      <ul style={ul}>
        {cfg.reading.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      {(related.length > 0 || cfg.relatedRankings.length > 0) && (
        <>
          <h3 style={h3}>{cfg.metricName}の次に開くページ</h3>
          <ul style={ul}>
            {related.map((a) => (
              <li key={a.slug}>
                <Link prefetch={false} href={`/articles/${a.slug}`} style={link}>
                  {a.title}
                </Link>
                <span style={{ color: "#6b7280" }}> — {a.desc}</span>
              </li>
            ))}
            {cfg.relatedRankings
              .filter((r) => isReleased(r.href))
              .map((r) => (
                <li key={r.href}>
                  <Link prefetch={false} href={r.href} style={link}>
                    {r.label}
                  </Link>
                </li>
              ))}
          </ul>
        </>
      )}
    </section>
  );
}

/**
 * 値の分布を表すヒストグラム(サーバー側で描くインラインSVG。外部ライブラリなし)。
 * 外れ値で全体が潰れないよう、両端1%を除いて描く。値の幅が50倍以上あるときは対数目盛にする。
 */
function DistributionChart({
  values,
  median: med,
  metricName,
  noun,
  fmt,
  bins,
}: {
  values: number[];
  median: number;
  metricName: string;
  noun: string;
  fmt: (v: number) => string;
  bins: number;
}) {
  const lo = quantile(values, 0.01);
  const hi = quantile(values, 0.99);
  if (!(hi > lo)) return null;

  const useLog = lo > 0 && hi / lo >= 50;
  const tf = (v: number) => (useLog ? Math.log10(v) : v);
  const a = tf(lo);
  const b = tf(hi);

  const counts = new Array<number>(bins).fill(0);
  let inRange = 0;
  for (const v of values) {
    if (v < lo || v > hi) continue;
    const k = Math.min(bins - 1, Math.floor(((tf(v) - a) / (b - a)) * bins));
    counts[k]++;
    inRange++;
  }
  const maxC = Math.max(...counts);
  if (maxC === 0) return null;

  const W = 640;
  const H = 210;
  const padL = 10;
  const padR = 10;
  const padT = 26;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const barW = plotW / bins;
  const medX = padL + Math.min(1, Math.max(0, (tf(med) - a) / (b - a))) * plotW;

  const summary = `${metricName}の分布。${noun}の値は${fmt(lo)}から${fmt(hi)}の範囲(両端1%を除く)に分布し、中央値は${fmt(med)}です。`;

  return (
    <figure style={{ margin: "18px 0 8px" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={summary}
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        <title>{summary}</title>
        {counts.map((c, i) => {
          const h = (c / maxC) * plotH;
          return (
            <rect
              key={i}
              x={padL + i * barW + 1}
              y={padT + plotH - h}
              width={Math.max(0, barW - 2)}
              height={h}
              fill="#93c5fd"
              rx={2}
            />
          );
        })}
        <line x1={padL} x2={W - padR} y1={padT + plotH} y2={padT + plotH} stroke="#9ca3af" strokeWidth={1} />
        <line x1={medX} x2={medX} y1={padT - 6} y2={padT + plotH} stroke="#1d4ed8" strokeWidth={2} strokeDasharray="5 3" />
        <text
          x={medX}
          y={padT - 10}
          textAnchor={medX > W * 0.7 ? "end" : medX < W * 0.3 ? "start" : "middle"}
          fontSize={13}
          fontWeight={700}
          fill="#1d4ed8"
        >
          {`中央値 ${fmt(med)}`}
        </text>
        <text x={padL} y={H - 24} textAnchor="start" fontSize={12} fill="#4b5563">
          {fmt(lo)}
        </text>
        <text x={W - padR} y={H - 24} textAnchor="end" fontSize={12} fill="#4b5563">
          {fmt(hi)}
        </text>
        <text x={W / 2} y={H - 6} textAnchor="middle" fontSize={11} fill="#6b7280">
          {`横軸: ${metricName}${useLog ? "(対数目盛)" : ""} / 縦軸: ${noun}の数`}
        </text>
      </svg>
      <figcaption style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7 }}>
        {metricName}の分布（両端1%ずつを除く{inRange.toLocaleString()}{noun}分
        {useLog ? "、横軸は対数目盛" : ""}）。最も高い棒の範囲に{maxC.toLocaleString()}{noun}が集まり、
        中央値は{fmt(med)}です。
      </figcaption>
    </figure>
  );
}

/** スラッグから決まる数値(ページごとに言い回しを固定で選ぶために使う) */
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const wrap: React.CSSProperties = {
  marginTop: 40,
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: "24px 26px",
};
/** 中央値どうしの比較を、差の大きさ付きで文章にする */
function compare(a: number, base: number, fmt?: (v: number) => string): string {
  if (base === 0) return "全体の中央値が0のため、倍率では比べられません。";
  const diff = (a - base) / Math.abs(base);
  if (Math.abs(diff) < 0.02) return "全体の中央値とほぼ同じ水準です。";
  const amount = fmt ? fmt(Math.abs(a - base)) : Math.abs(a - base).toFixed(2);
  return `全体の中央値より${amount}${a > base ? "大きく" : "小さく"}、割合では約${Math.abs(diff * 100).toFixed(0)}%の差です。`;
}

const p: React.CSSProperties = { lineHeight: 1.95, color: "#374151", margin: "10px 0" };
const ul: React.CSSProperties = { lineHeight: 1.95, color: "#374151", paddingLeft: 22, margin: "10px 0" };
const h3: React.CSSProperties = { fontSize: 18, margin: "24px 0 6px" };
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
const table: React.CSSProperties = {
  width: "100%",
  minWidth: 420,
  borderCollapse: "collapse",
  fontSize: 14,
  marginTop: 8,
};
const th: React.CSSProperties = {
  textAlign: "left",
  padding: "8px 10px",
  background: "#f3f4f6",
  borderBottom: "1px solid #e5e7eb",
  whiteSpace: "nowrap",
};
const thNum: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f1f5f9" };
const tdNum: React.CSSProperties = { ...td, textAlign: "right" };
