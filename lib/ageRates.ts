/**
 * 高齢化率・子ども人口割合を、令和7年国勢調査(確定値)で計算した一覧。
 * 2025年の年齢別人口が9割以上の自治体でそろっていないときは、令和2年に自動で戻る。
 * (個別の自治体だけ2025年で、他が2020年、という混在は作らない)
 */
import { getMunicipalities } from "./municipalities";
import { getAgeGroups2025, getPopulationBasis } from "./population2025";
import type { City } from "./City";

export type AgeRow = City & {
  /** この基準年の人口・65歳以上・15歳未満 */
  pop: number;
  elderly: number;
  child: number;
  elderlyRate: number;
  childRate: number;
  /** 令和2年国勢調査の値(比較用) */
  /** 令和2年の人口が0の自治体(双葉町)は比較値がないため null */
  elderlyRate2020: number | null;
  childRate2020: number | null;
};

export function getAgeRows(): { rows: AgeRow[]; label: string; use2025: boolean } {
  const cities = getMunicipalities();
  const basis = getPopulationBasis(cities.map((c) => c.code));
  const have = cities.filter((c) => getAgeGroups2025(c.code)).length;
  const use2025 = basis.use2025 && have / cities.length >= 0.9;

  const rows: AgeRow[] = [];
  for (const c of cities) {
    const g = use2025 ? getAgeGroups2025(c.code) : null;
    if (use2025 && !g) continue;
    // 令和2年の人口が0でも、令和7年の年齢別人口があれば母数・順位に含める
    // (福島県双葉町。除外すると母数が全国1,741市区町村・財政1,718団体から1つずれる)。
    // 2020年との比較値だけ null にする。
    if (!g && (!(c.population > 0) || c.elderlyPopulation == null || c.childPopulation == null)) continue;
    const pop = g ? g.population : c.population;
    const elderly = g ? g.elderly : (c.elderlyPopulation ?? 0);
    const child = g ? g.child : (c.childPopulation ?? 0);
    if (!(pop > 0)) continue;
    rows.push({
      ...c,
      pop,
      elderly,
      child,
      elderlyRate: (elderly / pop) * 100,
      childRate: (child / pop) * 100,
      elderlyRate2020:
        c.population > 0 && c.elderlyPopulation != null
          ? (c.elderlyPopulation / c.population) * 100
          : null,
      childRate2020:
        c.population > 0 && c.childPopulation != null
          ? (c.childPopulation / c.population) * 100
          : null,
    });
  }
  return { rows, label: use2025 ? "令和7年国勢調査" : "令和2年国勢調査", use2025 };
}

/** 全自治体を合算した全国の割合(%)。2025と2020 */
export function nationalRates(rows: AgeRow[]) {
  const sum = (f: (r: AgeRow) => number) => rows.reduce((s, r) => s + f(r), 0);
  const pop = sum((r) => r.pop);
  const pop20 = sum((r) => r.population);
  return {
    elderly: (sum((r) => r.elderly) / pop) * 100,
    child: (sum((r) => r.child) / pop) * 100,
    elderly2020: (sum((r) => r.elderlyPopulation ?? 0) / pop20) * 100,
    child2020: (sum((r) => r.childPopulation ?? 0) / pop20) * 100,
  };
}
