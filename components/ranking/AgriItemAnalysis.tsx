import { getMunicipalities2025 } from "@/lib/city2025";
import { oku, type AgriItem } from "@/lib/agriOutput";

/**
 * 農業産出額(品目別)ページ専用の集計解説(v37で追加)。
 *
 * 品目データは「上位100市町村+公表値のみ」という通常のランキングとは違う
 * 形をしているため、共通の RankingCommentary には乗せていない。ここでは
 * その範囲で計算できる固有の読み解き(人口1人あたりの顔ぶれ、上位に占める
 * 都道府県の分布、1位と10位の開き)と、部門ごとの按分の基礎を出す。
 * 数値はすべて item.top(公表値のある上位市町村)から計算する。
 */
const DEPT_NOTES: Record<string, string> = {
  農業産出額:
    "総合値は品目ごとの産出額を合算したものです。按分の基礎は品目ごとに異なり、価格の高いブランド産品の実力はそのままには反映されません。",
  米: "都道府県の産出額を、主に水田の作付面積などの統計で市町村に割り振っています。水田面積の大きい自治体が上位に来やすく、単収や品種の価格差は反映されません。",
  野菜: "作付面積や出荷量などの統計をもとに按分しています。施設園芸の割合や、出荷時期による価格差は反映されにくい推計です。",
  果実: "樹園地の面積などの統計をもとに按分しています。品種のブランド力や単価の差は反映されません。",
  肉用牛:
    "飼養頭数などの統計をもとに按分しています。大規模な肥育経営のある自治体に数値が集中しやすい推計です。",
  乳用牛:
    "飼養頭数などの統計をもとに按分しています。1戸あたりの飼養規模の大きい地域が上位に来やすい傾向があります。",
  豚: "飼養頭数などの統計をもとに按分しています。大規模経営の立地に左右されやすい推計です。",
  鶏: "飼養羽数などの統計をもとに按分しています。大規模経営のある自治体に数値が集中しやすい推計です。",
  花き: "作付面積などの統計をもとに按分しています。切り花・鉢物といった品目の違いや単価は反映されません。",
  いも類: "作付面積などの統計をもとに按分しています。加工用・青果用といった用途の違いは反映されません。",
  工芸農作物:
    "茶などの工芸農作物を対象とする区分で、茶園面積などの統計をもとに按分しています。製茶のブランドや単価の差は反映されません。",
};

export default function AgriItemAnalysis({ item }: { item: AgriItem }) {
  const published = item.top.filter((r) => r.v != null);
  if (published.length < 10) return null;

  const popByCode = new Map(getMunicipalities2025().map((c) => [c.code, c.population]));
  const perCapita = published
    .map((r) => {
      const pop = popByCode.get(r.code);
      if (!pop || pop <= 0) return null;
      // v は1,000万円単位。人口1人あたり(万円) = v * 1000 / pop
      return { city: r.city, pref: r.pref, rn: r.rn, man: (r.v! * 1000) / pop };
    })
    .filter((r): r is { city: string; pref: string; rn: number; man: number } => r != null)
    .sort((a, b) => b.man - a.man)
    .slice(0, 5);

  // 公表値の上位に占める都道府県の顔ぶれ
  const byPref = new Map<string, number>();
  for (const r of published) byPref.set(r.pref, (byPref.get(r.pref) ?? 0) + 1);
  const topPref = [...byPref.entries()].sort((a, b) => b[1] - a[1])[0];

  const first = published[0];
  const tenth = published[9];
  const deptNote = DEPT_NOTES[item.dept];

  return (
    <section style={{ marginTop: 36 }} aria-label="データで読む">
      <h2 style={{ fontSize: 22, marginBottom: 10 }}>データで読む：{item.label}の産出額</h2>
      {deptNote && <p style={p}>{deptNote}</p>}
      <p style={p}>
        数値が公表されている上位{published.length}市町村の顔ぶれを見ると、最も多いのは{topPref[0]}の
        {topPref[1]}市町村です。
        {tenth && first.v != null && tenth.v != null && tenth.v > 0 && (
          <>
            1位の{first.city}({oku(first.v!)}億円)と10位の{tenth.city}({oku(tenth.v!)}億円)では
            約{(first.v! / tenth.v!).toFixed(1)}倍の開きがあります。
          </>
        )}
      </p>
      {perCapita.length >= 3 && (
        <>
          <p style={p}>
            産出額の絶対額は規模の大きい自治体が上位に来ますが、住民1人あたりに直すと顔ぶれが
            変わります。公表値の上位{published.length}市町村の中で、人口1人あたりの産出額が
            大きいのは次の自治体です。
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={table}>
              <thead>
                <tr>
                  <th style={{ ...th, textAlign: "left" }}>市町村</th>
                  <th style={{ ...th, textAlign: "left" }}>都道府県</th>
                  <th style={thNum}>人口1人あたり産出額</th>
                  <th style={th}>産出額の全国順位</th>
                </tr>
              </thead>
              <tbody>
                {perCapita.map((r) => (
                  <tr key={r.city + r.pref}>
                    <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{r.city}</td>
                    <td style={{ ...td, textAlign: "left" }}>{r.pref}</td>
                    <td style={tdNum}>約{r.man.toFixed(1)}万円</td>
                    <td style={td}>{r.rn}位</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={note}>
            人口1人あたり産出額は、公表値のある上位{published.length}市町村だけを対象に、
            令和7年国勢調査の人口で割った参考値です。農業の比重が大きい小規模な自治体ほど
            大きくなります。
          </p>
        </>
      )}
    </section>
  );
}

const p: React.CSSProperties = { lineHeight: 1.9, color: "#374151" };
const note: React.CSSProperties = { fontSize: 12, color: "#6b7280", lineHeight: 1.7, marginTop: 8 };
const table: React.CSSProperties = { width: "100%", borderCollapse: "collapse", fontSize: 14 };
const th: React.CSSProperties = { padding: "8px 10px", borderBottom: "2px solid #e5e7eb", textAlign: "center", whiteSpace: "nowrap" };
const thNum: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f3f4f6", textAlign: "center" };
const tdNum: React.CSSProperties = { ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" };
