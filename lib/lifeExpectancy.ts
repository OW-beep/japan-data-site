import raw from "@/data/life-expectancy-r2.json";

/**
 * 厚生労働省「令和2年市区町村別生命表」(2023年5月公表)の平均寿命データ。
 * 生成は scripts/build_life_expectancy.py(data/life-expectancy-r2.json)。
 *
 * - units は厚労省の対象1,887市区町村(政令指定都市の区を含む)に、
 *   政令指定都市の市全体(20市、isCityTotal=true)を加えたもの。
 *   東京都区部(集計行)は含まない。
 * - ランキングの母数は isCityTotal=false の1,887市区町村。
 * - 都道府県の値は市区町村との比較のための「参考値」で、
 *   都道府県別生命表の公表値とは算出方法が異なる。
 * - 値は公表ファイルの収録どおり小数第1位まで。
 */
export type LifeExpectancyUnit = {
  code: string;
  name: string;
  pref: string;
  male: number;
  female: number;
  isCityTotal: boolean;
};

type Raw = {
  source: string;
  publishedAt: string;
  national: { male: number; female: number };
  prefectures: { pref: string; male: number; female: number }[];
  units: LifeExpectancyUnit[];
};

const data = raw as Raw;

export function getLifeExpectancyNational(): { male: number; female: number } {
  return data.national;
}

export function getLifeExpectancyPrefectures(): {
  pref: string;
  male: number;
  female: number;
}[] {
  return data.prefectures;
}

/** ランキング対象の1,887市区町村(政令市の市全体を除く) */
export function getLifeExpectancyUnits(): LifeExpectancyUnit[] {
  return data.units.filter((u) => !u.isCityTotal);
}

/** 政令指定都市の市全体(20市)を含む全単位 */
export function getAllLifeExpectancyUnits(): LifeExpectancyUnit[] {
  return data.units;
}

const byCode = new Map(data.units.map((u) => [u.code, u]));

export function getLifeExpectancyByCode(
  code: string
): LifeExpectancyUnit | undefined {
  return byCode.get(code);
}

export type LifeExpectancyRank = { rank: number; total: number };

/** ランキング対象1,887市区町村の中での順位(同点は同順位)。市全体の単位には順位を付けない */
export function getLifeExpectancyRank(
  code: string,
  sex: "male" | "female"
): LifeExpectancyRank | null {
  const unit = byCode.get(code);
  if (!unit || unit.isCityTotal) return null;
  const units = getLifeExpectancyUnits();
  const value = unit[sex];
  const rank = units.filter((u) => u[sex] > value).length + 1;
  return { rank, total: units.length };
}
