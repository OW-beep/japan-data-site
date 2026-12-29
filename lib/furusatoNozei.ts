import { getMunicipalities2025 } from "@/lib/city2025";
import raw from "@/data/furusato-nozei-r7.json";

type FurusatoRow = {
  name: string;
  amountYen: number;
  count: number;
};

const RAW = raw as FurusatoRow[];

/**
 * ふるさと納税データ側の自治体名の表記ゆれを、cities.json 側の正式表記にそろえる。
 * 例: データ側「高知県 梼原町」は、正式表記(cities.json・コード39405)が
 * 「高知県 檮原町」のため、そのまま名前照合すると檮原町だけ一致せず、
 * 順位行が表示されなかった。ふるさと納税JSONには自治体コードがないため、
 * 判明している表記ゆれはここで正規化してから照合する。
 */
function normalizeName(name: string): string {
  return name.replace(/梼原町/g, "檮原町");
}

export type FurusatoNozeiCity = {
  name: string;
  amountYen: number;
  count: number;
  population: number | null;
  amountPerCapita: number | null;
};

/**
 * 総務省「ふるさと納税に関する現況調査結果」(令和8年度実施)の
 * 別紙データ(市区町村別受入額の推移)から、令和7年度(令和7年4月
 * 〜令和8年3月)の受入額・受入件数を取得し、人口データと結合する。
 *
 * 出典: 総務省 自治税務局市町村税課
 *       「ふるさと納税に関する現況調査結果(令和8年度実施)」
 */
export function getFurusatoNozeiRanking(): FurusatoNozeiCity[] {
  // 1人あたり受入額の分母は令和7年(2025年)国勢調査人口。
  // 令和7年度の受入額を2020年人口で割ると、人口が大きく動いた自治体で
  // 値・順位が実態とずれるため(週次ファクトチェック第6週#9)。
  const populationByName = new Map(
    getMunicipalities2025().map((c) => [c.name, c.population])
  );

  return RAW.map((r) => {
    const name = normalizeName(r.name);
    const population = populationByName.get(name) ?? null;
    return {
      name,
      amountYen: r.amountYen,
      count: r.count,
      population,
      amountPerCapita:
        population && population > 0 ? r.amountYen / population : null,
    };
  });
}

/** 全国計(令和7年度)。総務省公表値と一致することを確認済み。 */
export function getFurusatoNozeiNationalTotal() {
  const rows = RAW;
  return {
    amountYen: rows.reduce((s, r) => s + r.amountYen, 0),
    count: rows.reduce((s, r) => s + r.count, 0),
  };
}
