/**
 * 自治体ページ用の「都道府県内での位置づけ」の材料。
 *
 * 全国順位は CityRanking / CityIncome / CityFuture などが既に出しているため、
 * ここでは県内順位と県内中央値との差に絞る。使う指標は、県内比較がまだ
 * ページに出ていない4つ(課税所得・将来人口指数・ふるさと納税1人あたり・
 * 昼夜間人口比率)。すべて収録データから計算し、文章は数値に応じて変わる。
 *
 * 政令指定都市の区(自治体ではない)は getCityInsight が null になるため、
 * 区単位でデータがある不動産価格と法人の新設・閉鎖で別の材料を返す。
 */
import { allTax } from "./taxableIncome";
import { futureRows } from "./futurePopulation";
import { getFurusatoNozeiRanking } from "./furusatoNozei";
import { getCities } from "./getCities";
import { getMunicipalities2025 } from "./city2025";
import { getRealEstatePriceRanking } from "./realEstatePrice";
import { getCorporateGrowthRanking } from "./corporateRegistration";

export type PrefMetric = {
  value: number;
  /** 県内順位(1が最上位。値が大きい順) */
  rank: number;
  /** 県内でデータがある自治体数 */
  total: number;
  /** 県内中央値 */
  median: number;
};

export type PrefectureContext = {
  pref: string;
  /** 県内の自治体数(ランキング対象と同じ、区・集計行を除く) */
  prefCount: number;
  tax: PrefMetric | null;
  futureIndex: PrefMetric | null;
  furusatoPerCapita: PrefMetric | null;
  daytimeRatio: PrefMetric | null;
};

export type WardContext = {
  pref: string;
  short: string;
  land: PrefMetric | null;
  condo: PrefMetric | null;
  corpNetPer1000: PrefMetric | null;
  newCount: number | null;
  closeCount: number | null;
};

type Row = { code: string; pref: string; value: number };

function medianOf(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** 県ごとに順位と中央値を計算し、code → PrefMetric の Map を返す */
function prefMetrics(rows: Row[]): Map<string, PrefMetric> {
  const byPref = new Map<string, Row[]>();
  for (const r of rows) {
    if (!Number.isFinite(r.value)) continue;
    const g = byPref.get(r.pref) ?? [];
    g.push(r);
    byPref.set(r.pref, g);
  }
  const out = new Map<string, PrefMetric>();
  for (const g of byPref.values()) {
    const median = medianOf(g.map((r) => r.value));
    const sorted = [...g].sort((a, b) => b.value - a.value);
    sorted.forEach((r, i) => {
      // 同点は同順位(週次ファクトチェック第6週#22)
      const rank =
        i > 0 && r.value === sorted[i - 1].value ? out.get(sorted[i - 1].code)!.rank : i + 1;
      out.set(r.code, { value: r.value, rank, total: g.length, median });
    });
  }
  return out;
}

let muniCache: Map<string, PrefectureContext> | null = null;

function buildMunicipalities(): Map<string, PrefectureContext> {
  const munis = getMunicipalities2025();
  const codeSet = new Set(munis.map((c) => c.code));
  const prefOf = new Map(munis.map((c) => [c.code, c.name.split(" ")[0]]));
  const prefCount = new Map<string, number>();
  for (const c of munis) {
    const p = c.name.split(" ")[0];
    prefCount.set(p, (prefCount.get(p) ?? 0) + 1);
  }

  // 課税所得(納税義務者1人あたり)
  const tax = prefMetrics(
    allTax()
      .filter((r) => codeSet.has(r.code))
      .map((r) => ({ code: r.code, pref: prefOf.get(r.code)!, value: r.incomePerTaxpayer }))
  );

  // 将来人口指数(2050年人口 ÷ 2020年人口 × 100)
  const future = prefMetrics(
    futureRows()
      .filter((r) => codeSet.has(r.code) && r.pop[0] > 0)
      .map((r) => ({
        code: r.code,
        pref: r.name.split(" ")[0],
        value: (r.pop[6] / r.pop[0]) * 100,
      }))
  );

  // ふるさと納税(住民1人あたり受入額。分母は2025年国勢調査人口)。元データは自治体名キーのため名前で引く
  const nameToCode = new Map(munis.map((c) => [c.name, c.code]));
  const furusato = prefMetrics(
    getFurusatoNozeiRanking()
      .map((r) => {
        const code = nameToCode.get(r.name);
        return code ? { code, pref: r.name.split(" ")[0], value: r.amountPerCapita } : null;
      })
      .filter((r): r is Row => r != null)
  );

  // 昼夜間人口比率(昼間人口 ÷ 夜間人口 × 100)。2020年国勢調査(従業地・通学地集計)の値
  const daytime = prefMetrics(
    getCities()
      .filter(
        (c) =>
          codeSet.has(c.code) &&
          c.daytimePopulation != null &&
          c.nighttimePopulation != null &&
          c.nighttimePopulation > 0
      )
      .map((c) => ({
        code: c.code,
        pref: prefOf.get(c.code)!,
        value: ((c.daytimePopulation as number) / (c.nighttimePopulation as number)) * 100,
      }))
  );

  const out = new Map<string, PrefectureContext>();
  for (const c of munis) {
    const pref = c.name.split(" ")[0];
    out.set(c.code, {
      pref,
      prefCount: prefCount.get(pref) ?? 0,
      tax: tax.get(c.code) ?? null,
      futureIndex: future.get(c.code) ?? null,
      furusatoPerCapita: furusato.get(c.code) ?? null,
      daytimeRatio: daytime.get(c.code) ?? null,
    });
  }
  return out;
}

export function getPrefectureContext(code: string): PrefectureContext | null {
  if (!muniCache) muniCache = buildMunicipalities();
  return muniCache.get(code) ?? null;
}

let wardCache: Map<string, WardContext> | null = null;

function buildWards(): Map<string, WardContext> {
  const land = prefMetrics(
    getRealEstatePriceRanking()
      .filter((r) => r.landPricePerSqm != null)
      .map((r) => ({ code: r.code, pref: r.name.split(" ")[0], value: r.landPricePerSqm as number }))
  );
  const condo = prefMetrics(
    getRealEstatePriceRanking()
      .filter((r) => r.condoPricePerSqm != null)
      .map((r) => ({ code: r.code, pref: r.name.split(" ")[0], value: r.condoPricePerSqm as number }))
  );
  const corp = prefMetrics(
    getCorporateGrowthRanking()
      .filter((r) => r.netGrowthPer1000 != null)
      .map((r) => ({
        code: r.code,
        pref: r.name.split(" ")[0],
        value: r.netGrowthPer1000 as number,
      }))
  );
  const corpByCode = new Map(getCorporateGrowthRanking().map((r) => [r.code, r]));
  const nameByCode = new Map<string, string>();
  for (const r of getRealEstatePriceRanking()) nameByCode.set(r.code, r.name);
  for (const r of getCorporateGrowthRanking()) if (!nameByCode.has(r.code)) nameByCode.set(r.code, r.name);

  const codes = new Set<string>([...land.keys(), ...condo.keys(), ...corp.keys()]);
  const out = new Map<string, WardContext>();
  for (const code of codes) {
    const fullName = nameByCode.get(code);
    if (!fullName) continue;
    const any = { name: fullName };
    const c = corpByCode.get(code);
    out.set(code, {
      pref: any.name.split(" ")[0],
      short: any.name.split(" ").slice(1).join(" "),
      land: land.get(code) ?? null,
      condo: condo.get(code) ?? null,
      corpNetPer1000: corp.get(code) ?? null,
      newCount: c?.newCount ?? null,
      closeCount: c?.closeCount ?? null,
    });
  }
  return out;
}

export function getWardContext(code: string): WardContext | null {
  if (!wardCache) wardCache = buildWards();
  return wardCache.get(code) ?? null;
}
