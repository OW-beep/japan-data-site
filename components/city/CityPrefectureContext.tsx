import { getCityInsight } from "@/lib/cityInsight";
import { getPrefectureContext, getWardContext, type PrefMetric } from "@/lib/cityPrefecture";
import { prefWithin } from "@/lib/municipalities";

const n = (v: number) => v.toLocaleString("ja-JP");

/**
 * 「都道府県内での位置づけ」ブロック(v37で追加)。
 *
 * 自治体ページには全国順位の表示がすでに多い一方、同じ県の中での位置は
 * 課税所得・将来人口・ふるさと納税・昼夜間人口については出ていなかった。
 * 県内順位と県内中央値との差を、実データから文章化して補う。数値によって
 * 文面が変わるため、データの少ない自治体でもその自治体固有の内容になる。
 *
 * 政令指定都市の区は自治体単位の統計がないため、不動産価格と法人の
 * 新設・閉鎖(どちらも区単位のデータがある)で別のブロックを出す。
 */
export default function CityPrefectureContext({ code }: { code: string }) {
  const insight = getCityInsight(code);

  if (!insight) {
    const w = getWardContext(code);
    if (!w) return null;
    const facts = [w.land, w.condo, w.corpNetPer1000].filter(Boolean).length;
    if (facts < 2) return null;
    const man = (v: number) => (v / 10000).toFixed(1);
    return (
      <section style={card} aria-label="区の不動産価格と法人の動き">
        <h2 style={h2}>{w.short}の不動産価格と法人の動き</h2>
        <p style={p}>
          {w.land && (
            <>
              土地の取引価格は1m²あたり約{man(w.land.value)}万円で、{w.pref}内で価格データのある
              {n(w.land.total)}地域のうち{n(w.land.rank)}位です。
            </>
          )}
          {w.condo && (
            <>
              マンションの取引価格は1m²あたり約{man(w.condo.value)}万円で、{w.pref}内{n(w.condo.rank)}
              位となっています。
            </>
          )}
          {w.corpNetPer1000 && w.newCount != null && w.closeCount != null && (
            <>
              法人の新設は{n(w.newCount)}件、閉鎖は{n(w.closeCount)}件で、人口1,000人あたりの
              純増数は{w.corpNetPer1000.value.toFixed(2)}件、{w.pref}内{n(w.corpNetPer1000.rank)}位です。
            </>
          )}
        </p>
        <p style={note}>
          不動産価格は国土交通省「不動産情報ライブラリ」の取引価格情報、法人の新設・閉鎖は登記情報を
          もとに集計したものです。政令指定都市の区には自治体単位の人口・財政統計がないため、
          区単位で公表されているこの2つのデータで位置づけを示しています。
        </p>
      </section>
    );
  }

  const ctx = getPrefectureContext(code);
  if (!ctx) return null;
  const metrics = [ctx.tax, ctx.futureIndex, ctx.furusatoPerCapita, ctx.daytimeRatio].filter(Boolean);
  if (metrics.length < 2) return null;

  const within = prefWithin(ctx.pref);
  const vsMedian = (m: PrefMetric) => {
    const pctDiff = (m.value / m.median - 1) * 100;
    if (Math.abs(pctDiff) < 3) return `${within}中央値とほぼ同じ水準です`;
    return `${within}中央値(${n(Math.round(m.median))}万円)を約${Math.abs(pctDiff).toFixed(0)}%${
      pctDiff > 0 ? "上回っています" : "下回っています"
    }`;
  };

  // 県内で順位が際立つ指標があれば、導入文で触れる
  const notable: { label: string; m: PrefMetric }[] = [];
  if (ctx.tax) notable.push({ label: "課税所得", m: ctx.tax });
  if (ctx.futureIndex) notable.push({ label: "将来人口の見通し", m: ctx.futureIndex });
  if (ctx.furusatoPerCapita) notable.push({ label: "ふるさと納税の受け入れ", m: ctx.furusatoPerCapita });
  if (ctx.daytimeRatio) notable.push({ label: "昼夜間人口比率", m: ctx.daytimeRatio });
  const best = notable
    .filter((x) => x.m.rank <= 3)
    .sort((a, b) => a.m.rank - b.m.rank)[0];

  return (
    <section style={card} aria-label="都道府県内での位置づけ">
      <h2 style={h2}>
        {insight.short}の{ctx.pref}内での位置づけ
      </h2>
      {best && (
        <p style={p}>
          {ctx.pref}の{n(ctx.prefCount)}自治体の中では、{best.label}が{n(best.m.rank)}位と
          上位に位置します。全国順位だけでは見えにくい、{within}での立ち位置を指標ごとに見ていきます。
        </p>
      )}
      <p style={p}>
        {ctx.tax && (
          <>
            納税者1人あたりの課税対象所得は約{n(Math.round(ctx.tax.value))}万円で、{ctx.pref}内
            {n(ctx.tax.total)}自治体のうち{n(ctx.tax.rank)}位、{vsMedian(ctx.tax)}。
          </>
        )}
        {ctx.futureIndex && (
          <>
            将来推計では、2050年の人口は2020年の{ctx.futureIndex.value.toFixed(1)}%となる見通しで、
            {ctx.pref}内{n(ctx.futureIndex.total)}自治体のうち{n(ctx.futureIndex.rank)}位です。{within}中央値({ctx.futureIndex.median.toFixed(1)}%)
            と比べると、
            {ctx.futureIndex.value >= ctx.futureIndex.median + 2
              ? "人口が保たれる側にあります"
              : ctx.futureIndex.value <= ctx.futureIndex.median - 2
                ? "減少のペースが速い側にあります"
                : `${within}の標準的なペースです`}
            。
          </>
        )}
      </p>
      <p style={p}>
        {ctx.furusatoPerCapita && ctx.furusatoPerCapita.median > 0 && (
          <>
            ふるさと納税の受入額は住民1人あたり約{n(Math.round(ctx.furusatoPerCapita.value))}円（令和7年度の受入額を2025年国勢調査人口で割った値）で、
            {ctx.pref}内{n(ctx.furusatoPerCapita.total)}自治体のうち{n(ctx.furusatoPerCapita.rank)}位、{within}中央値の約
            {(ctx.furusatoPerCapita.value / ctx.furusatoPerCapita.median).toFixed(1)}倍にあたります。
          </>
        )}
        {ctx.daytimeRatio && (
          <>
            昼夜間人口比率は{ctx.daytimeRatio.value.toFixed(1)}%（2020年国勢調査）で{ctx.pref}内
            {n(ctx.daytimeRatio.total)}自治体のうち{n(ctx.daytimeRatio.rank)}位。
            {ctx.daytimeRatio.value >= 100
              ? "昼間の人口が夜間を上回っています(通勤・通学や仕事で流入する人が多い地域に出やすい数値です)。"
              : "夜間の人口が昼間を上回っています(住宅地としての性格が強い地域に出やすい数値です)。"}
          </>
        )}
      </p>
      {insight.pop < 5000 && (
        <p style={note}>
          ※人口が少ない自治体では、ふるさと納税の受入額や課税所得などの1人あたりの値は、
          少数の寄付・納税者の増減で大きく振れやすく、順位も年ごとに動きやすい点にご注意ください。
          順位は立ち位置を示す物差しとして読んでください。
        </p>
      )}
      <p style={note}>
        {within}の順位と中央値は当サイトの収録データから算出しています(課税所得は総務省「市町村税課税状況等の調」
        令和7年度、将来人口は国立社会保障・人口問題研究所の令和5年推計、ふるさと納税は総務省の現況調査・令和7年度受入額（1人あたり額の分母は2025年国勢調査人口）、
        昼夜間人口比率は2020年国勢調査・従業地・通学地集計の値で、新しい調査結果がないため2020年基準のままです)。
      </p>
    </section>
  );
}

const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 18,
  padding: 34,
  marginBottom: 40,
};
const h2: React.CSSProperties = { fontSize: 26, fontWeight: 800, marginBottom: 18 };
const p: React.CSSProperties = { lineHeight: 2, color: "#374151" };
const note: React.CSSProperties = { fontSize: 12, color: "#6b7280", lineHeight: 1.7, marginTop: 12 };
