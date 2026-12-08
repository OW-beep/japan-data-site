import { getCityInsight } from "@/lib/cityInsight";
import { getCities } from "@/lib/getCities";

type Props = {
  city: {
    code: string;
    name: string;
    population: number;
    area?: number | null;
    populationDensity?: number | null;
    agingRate?: number | null;
    birthRate?: number | null;
  };
};

/**
 * 全国の自治体の中央値(出生率・人口密度)。導入文の比較に使う。
 * データ(data/cities.json)から計算するので、データ更新に自動で追従する。
 */
let mediansCache: { birth: number; density: number } | null = null;
function getMedians() {
  if (mediansCache) return mediansCache;
  const cities = getCities();
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  };
  mediansCache = {
    birth: median(
      cities.map((c) => c.birthRate).filter((v): v is number => v != null && Number.isFinite(v))
    ),
    density: median(
      cities
        .map((c) => c.populationDensity)
        .filter((v): v is number => v != null && Number.isFinite(v))
    ),
  };
  return mediansCache;
}

const pStyle = {
  marginTop: 18,
  lineHeight: 2,
  fontSize: 18,
  color: "#374151",
} as const;

/**
 * 自治体ページ冒頭の要約。
 *
 * 以前は「高齢化率は○%で、地域の人口構成を知る重要な指標です」のような、
 * 値が変わっても文が変わらない定型文が全ページに残っていた(v35で解消)。
 * 現在は、その自治体の値と全国平均・中央値との差から文を作るため、
 * ページごとに違う読みどころになる。
 */
export default function CitySummary({ city }: Props) {
  const pref = city.name.split(" ")[0];
  const cityName = city.name.replace(pref, "").trim();
  const ins = getCityInsight(city.code);
  const med = getMedians();

  // 人口密度と全国中央値の関係
  let densityNote: string | null = null;
  if (city.populationDensity != null && med.density > 0) {
    const ratio = city.populationDensity / med.density;
    if (ratio >= 1.05) {
      const r = ratio >= 10 ? Math.round(ratio).toString() : ratio.toFixed(1);
      densityNote = `全国の自治体の中央値(約${Math.round(med.density).toLocaleString()}人/㎢)の約${r}倍です`;
    } else if (ratio <= 0.95) {
      densityNote = `全国の自治体の中央値(約${Math.round(med.density).toLocaleString()}人/㎢)の約${Math.round(ratio * 100)}%の水準です`;
    } else {
      densityNote = `全国の自治体の中央値(約${Math.round(med.density).toLocaleString()}人/㎢)とほぼ同じ水準です`;
    }
  }

  // 高齢化率と全国平均の関係(insight がある場合のみ。順位も insight とそろえる)
  let agingNote: string | null = null;
  if (ins) {
    const diff = ins.elderlyRate - ins.elderlyNat;
    agingNote =
      Math.abs(diff) < 0.05
        ? `全国平均(${ins.elderlyNat.toFixed(1)}%)とほぼ同じ水準です(全国${ins.total.toLocaleString()}市区町村中${ins.elderlyRank.toLocaleString()}位)`
        : `全国平均(${ins.elderlyNat.toFixed(1)}%)より${Math.abs(diff).toFixed(1)}ポイント${diff > 0 ? "高い" : "低い"}水準です(全国${ins.total.toLocaleString()}市区町村中${ins.elderlyRank.toLocaleString()}位)`;
  }

  // 出生率(合計特殊出生率)と全国中央値の関係
  let birthNote: string | null = null;
  if (city.birthRate != null) {
    const diff = city.birthRate - med.birth;
    birthNote =
      Math.abs(diff) < 0.02
        ? `全国の自治体の中央値(${med.birth.toFixed(2)})とほぼ同じ水準です`
        : `全国の自治体の中央値(${med.birth.toFixed(2)})と比べると${diff > 0 ? "高い" : "低い"}水準です`;
  }

  // 「このページで分かること」は、そのページに実際に載っている項目だけを挙げる
  const contents: string[] = [];
  contents.push(ins ? "人口と、全国・都道府県での順位" : "人口");
  if (city.area != null && city.populationDensity != null) contents.push("面積・人口密度");
  else if (city.area != null) contents.push("面積");
  if (ins) contents.push("高齢化率・子ども割合");
  else if (city.agingRate != null) contents.push("高齢化率");
  if (city.birthRate != null) contents.push("出生率(合計特殊出生率)");
  contents.push("将来の人口推計");
  contents.push("課税所得");
  contents.push("同じ都道府県の自治体や、人口が近い自治体との比較");

  return (
    <section
      style={{
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: 18,
        padding: 34,
        marginBottom: 40,
      }}
    >
      <h2
        style={{
          fontSize: 30,
          fontWeight: 800,
          marginBottom: 22,
        }}
      >
        {cityName}とは？
      </h2>

      <p
        style={{
          lineHeight: 2,
          fontSize: 18,
          color: "#374151",
        }}
      >
        {cityName}は{pref}に位置する自治体です。
        人口は
        <strong>{city.population.toLocaleString()}人</strong>
        {ins ? (
          <>
            で、全国{ins.total.toLocaleString()}市区町村のうち{ins.popRank.toLocaleString()}位、
            {pref}内では{ins.prefCount}市区町村中{ins.popRankInPref}位です。
          </>
        ) : (
          <>です。</>
        )}
      </p>

      {city.area && (
        <p style={pStyle}>
          面積は
          <strong>{city.area.toLocaleString()}㎢</strong>
          です。
          {city.populationDensity && (
            <>
              人口密度は
              <strong>
                {city.populationDensity.toLocaleString()}人/㎢
              </strong>
              {densityNote ? <>で、{densityNote}。</> : <>となっています。</>}
            </>
          )}
        </p>
      )}

      {(ins || city.agingRate != null) && (
        <p style={pStyle}>
          高齢化率は
          <strong>{ins ? `${ins.elderlyRate.toFixed(1)}%` : `${city.agingRate}%`}</strong>
          {agingNote ? <>で、{agingNote}。</> : <>です。</>}
        </p>
      )}

      {city.birthRate != null && (
        <p style={pStyle}>
          出生率(合計特殊出生率)は
          <strong>{city.birthRate}</strong>
          {birthNote ? <>で、{birthNote}。</> : <>です。</>}
        </p>
      )}

      <div
        style={{
          marginTop: 26,
          background: "#f8fafc",
          borderRadius: 14,
          padding: 22,
        }}
      >
        <h3
          style={{
            fontSize: 22,
            marginBottom: 14,
          }}
        >
          このページで分かること
        </h3>

        <ul
          style={{
            lineHeight: 2,
            paddingLeft: 24,
          }}
        >
          {contents.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
