import { getCities2025, getMunicipalities2025 } from "./city2025";

// 市町村ページの数字(人口・人口密度・子ども人口・高齢化率)は令和7年国勢調査にそろえている(lib/city2025.ts)。
// 順位も、同じ基準で計算する。
const allCities = getCities2025();

// ランキングページと同じ基準(区・東京都特別区部の集計行を除いた
// 実在する自治体だけ)で順位を計算する。政令指定都市の区自体の
// ページでは、全国・都道府県ランキングの対象外として "-" を表示する。
const cities = getMunicipalities2025();

export function getCityRanking(code: string) {
  const city = allCities.find((c) => c.code === code);

  if (!city) return null;

  // =========================
  // 全国順位
  // =========================

  const populationRank =
    [...cities]
      .sort((a, b) => b.population - a.population)
      .findIndex((c) => c.code === code) + 1;

  const areaRank =
    [...cities]
      .sort((a, b) => (b.area ?? 0) - (a.area ?? 0))
      .findIndex((c) => c.code === code) + 1;

  const densityRank =
    [...cities]
      .sort(
        (a, b) =>
          (b.populationDensity ?? 0) -
          (a.populationDensity ?? 0)
      )
      .findIndex((c) => c.code === code) + 1;

  const childRank =
    [...cities]
      .sort(
        (a, b) =>
          (b.childPopulation ?? 0) -
          (a.childPopulation ?? 0)
      )
      .findIndex((c) => c.code === code) + 1;

  const birthRateRank =
    city.birthRate == null
      ? 0
      : [...cities]
          .filter((c) => c.birthRate != null)
          .sort(
            (a, b) =>
              (b.birthRate ?? 0) -
              (a.birthRate ?? 0)
          )
          .findIndex((c) => c.code === code) + 1;

  // 高齢化率の順位は小数第1位に丸めた値ではなく、65歳以上人口÷人口の
  // 実数で決める。丸めた値で並べると同点の並び順で順位が1つずれ、
  // ページ内の別の順位表記と食い違う(横浜市で1,578位/1,579位の分裂)。
  const preciseAging = (c: (typeof cities)[number]) =>
    c.elderlyPopulation != null && c.population > 0
      ? c.elderlyPopulation / c.population
      : null;
  const agingRateRank =
    preciseAging(city) == null
      ? 0
      : [...cities]
          .filter((c) => preciseAging(c) != null)
          .sort((a, b) => (preciseAging(b) ?? 0) - (preciseAging(a) ?? 0))
          .findIndex((c) => c.code === code) + 1;

  const financeRank =
    city.financeIndex == null
      ? 0
      : [...cities]
          .filter((c) => c.financeIndex != null)
          .sort(
            (a, b) =>
              (b.financeIndex ?? 0) -
              (a.financeIndex ?? 0)
          )
          .findIndex((c) => c.code === code) + 1;

  // =========================
  // 都道府県順位
  // =========================

  const pref = city.name.split(" ")[0];

  const prefCities = cities.filter((c) =>
    c.name.startsWith(pref + " ")
  );

  const prefPopulationRank =
    [...prefCities]
      .sort((a, b) => b.population - a.population)
      .findIndex((c) => c.code === code) + 1;

  const prefAreaRank =
    [...prefCities]
      .sort((a, b) => (b.area ?? 0) - (a.area ?? 0))
      .findIndex((c) => c.code === code) + 1;

  const prefDensityRank =
    [...prefCities]
      .sort(
        (a, b) =>
          (b.populationDensity ?? 0) -
          (a.populationDensity ?? 0)
      )
      .findIndex((c) => c.code === code) + 1;

  const prefChildRank =
    [...prefCities]
      .sort(
        (a, b) =>
          (b.childPopulation ?? 0) -
          (a.childPopulation ?? 0)
      )
      .findIndex((c) => c.code === code) + 1;

  const prefBirthRateRank =
    city.birthRate == null
      ? 0
      : [...prefCities]
          .filter((c) => c.birthRate != null)
          .sort(
            (a, b) =>
              (b.birthRate ?? 0) -
              (a.birthRate ?? 0)
          )
          .findIndex((c) => c.code === code) + 1;

  const prefAgingRateRank =
    preciseAging(city) == null
      ? 0
      : [...prefCities]
          .filter((c) => preciseAging(c) != null)
          .sort((a, b) => (preciseAging(b) ?? 0) - (preciseAging(a) ?? 0))
          .findIndex((c) => c.code === code) + 1;

  const prefFinanceRank =
    city.financeIndex == null
      ? 0
      : [...prefCities]
          .filter((c) => c.financeIndex != null)
          .sort(
            (a, b) =>
              (b.financeIndex ?? 0) -
              (a.financeIndex ?? 0)
          )
          .findIndex((c) => c.code === code) + 1;

  return {
    national: [
      {
        label: "人口",
        value: populationRank > 0 ? `${populationRank}位` : "-",
      },
      {
        label: "面積",
        value: areaRank > 0 ? `${areaRank}位` : "-",
      },
      {
        label: "人口密度",
        value: densityRank > 0 ? `${densityRank}位` : "-",
      },
      {
        label: "子ども人口（人数）",
        value: childRank > 0 ? `${childRank}位` : "-",
      },
      {
        label: "出生率",
        value: birthRateRank > 0 ? `${birthRateRank}位` : "-",
      },
      {
        label: "高齢化率",
        value: agingRateRank > 0 ? `${agingRateRank}位` : "-",
      },
      {
        label: "財政力指数",
        value: financeRank > 0 ? `${financeRank}位` : "-",
      },
    ],

    prefecture: [
      {
        label: "人口",
        value: prefPopulationRank > 0 ? `${prefPopulationRank}位` : "-",
      },
      {
        label: "面積",
        value: prefAreaRank > 0 ? `${prefAreaRank}位` : "-",
      },
      {
        label: "人口密度",
        value: prefDensityRank > 0 ? `${prefDensityRank}位` : "-",
      },
      {
        label: "子ども人口（人数）",
        value: prefChildRank > 0 ? `${prefChildRank}位` : "-",
      },
      {
        label: "出生率",
        value: prefBirthRateRank > 0 ? `${prefBirthRateRank}位` : "-",
      },
      {
        label: "高齢化率",
        value: prefAgingRateRank > 0 ? `${prefAgingRateRank}位` : "-",
      },
      {
        label: "財政力指数",
        value: prefFinanceRank > 0 ? `${prefFinanceRank}位` : "-",
      },
    ],

    summary: {
      national: {
        population: populationRank,
        area: areaRank,
        density: densityRank,
        child: childRank,
        birthRate: birthRateRank,
        agingRate: agingRateRank,
        finance: financeRank,
      },

      prefecture: {
        population: prefPopulationRank,
        area: prefAreaRank,
        density: prefDensityRank,
        child: prefChildRank,
        birthRate: prefBirthRateRank,
        agingRate: prefAgingRateRank,
        finance: prefFinanceRank,
      },
    },
  };
}