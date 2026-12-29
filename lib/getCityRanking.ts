import { getCities2025, getMunicipalities2025 } from "./city2025";
import type { City } from "./City";

// 市町村ページの数字(人口・人口密度・子ども人口・高齢化率)は令和7年国勢調査にそろえている(lib/city2025.ts)。
// 順位も、同じ基準で計算する。
const allCities = getCities2025();

// ランキングページと同じ基準(区・東京都特別区部の集計行を除いた
// 実在する自治体だけ)で順位を計算する。政令指定都市の区自体の
// ページでは、全国・都道府県ランキングの対象外として "-" を表示する。
const cities = getMunicipalities2025();

type RankResult = { rank: number; total: number };

/**
 * 大きい順の順位と母数(データのある自治体数)。
 * ・順位付けは未丸め値で行う(人口密度は表示用の整数値ではなく人口÷面積の実数)。
 * ・同点は同順位にする(ファイル順の連番にしない)。
 * 週次ファクトチェック第6週#10・#22・#23。
 */
function rankDesc(
  rows: City[],
  code: string,
  value: (c: City) => number | null
): RankResult {
  const list = rows
    .map((c) => ({ code: c.code, v: value(c) }))
    .filter((x): x is { code: string; v: number } => x.v != null && Number.isFinite(x.v));
  const mine = list.find((x) => x.code === code);
  if (!mine) return { rank: 0, total: list.length };
  return {
    rank: list.filter((x) => x.v > mine.v).length + 1,
    total: list.length,
  };
}

const population = (c: City) => c.population;
const area = (c: City) => c.area ?? null;
// 人口密度は未丸めの人口÷面積で順位付けする(populationDensity は表示用の整数)
const density = (c: City) =>
  c.area != null && c.area > 0 ? c.population / c.area : null;
const childPopulation = (c: City) => c.childPopulation ?? null;
const birthRate = (c: City) => c.birthRate ?? null;
// 高齢化率は65歳以上人口÷人口の実数で決める(小数第1位に丸めた値ではない)
const agingRate = (c: City) =>
  c.elderlyPopulation != null && c.population > 0
    ? c.elderlyPopulation / c.population
    : null;
const financeIndex = (c: City) => c.financeIndex ?? null;

const METRICS: { label: string; value: (c: City) => number | null }[] = [
  { label: "人口", value: population },
  { label: "面積", value: area },
  { label: "人口密度", value: density },
  { label: "子ども人口（人数）", value: childPopulation },
  { label: "出生率", value: birthRate },
  { label: "高齢化率", value: agingRate },
  { label: "財政力指数", value: financeIndex },
];

export function getCityRanking(code: string) {
  const city = allCities.find((c) => c.code === code);

  if (!city) return null;

  const pref = city.name.split(" ")[0];
  const prefCities = cities.filter((c) => c.name.startsWith(pref + " "));

  const national = METRICS.map((m) => rankDesc(cities, code, m.value));
  const prefecture = METRICS.map((m) => rankDesc(prefCities, code, m.value));

  // 順位には指標ごとの実母数を添える(人口等1,741・出生率1,683・財政1,718など)
  const format = (r: RankResult) =>
    r.rank > 0 ? `${r.rank.toLocaleString("ja-JP")}位/${r.total.toLocaleString("ja-JP")}` : "-";

  return {
    national: METRICS.map((m, i) => ({ label: m.label, value: format(national[i]) })),
    prefecture: METRICS.map((m, i) => ({ label: m.label, value: format(prefecture[i]) })),

    summary: {
      national: {
        population: national[0].rank,
        area: national[1].rank,
        density: national[2].rank,
        child: national[3].rank,
        birthRate: national[4].rank,
        agingRate: national[5].rank,
        finance: national[6].rank,
      },

      prefecture: {
        population: prefecture[0].rank,
        area: prefecture[1].rank,
        density: prefecture[2].rank,
        child: prefecture[3].rank,
        birthRate: prefecture[4].rank,
        agingRate: prefecture[5].rank,
        finance: prefecture[6].rank,
      },
    },
  };
}
