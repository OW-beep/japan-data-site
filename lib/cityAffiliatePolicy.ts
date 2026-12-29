/**
 * 自治体ページ(/city/[code])のアフィリエイト表示基準(v52)。
 *
 * 楽天返礼品ブロックは「文脈が最も強い自治体」だけに出す。
 * v51では受入額50位以内+農業品目3位以内で134自治体(全1,741の7.7%)に
 * 表示していたが、AdSense審査期間中はさらに絞り、v52で
 * 「ふるさと納税受入額20位以内」または「農業品目で全国1位」の
 * 自治体だけにした。基準は実データで機械的に判定する。
 *
 * 1. ふるさと納税返礼品ブロック(components/city/CityFurusato):
 *    総務省「ふるさと納税に関する現況調査」令和7年度の受入額が
 *    全国上位 FURUSATO_RAKUTEN_MAX_RANK(=20)位以内の自治体だけ。
 *    20位の受入額は約69.0億円(v51の50位は約43.6億円)。
 * 2. 農業の強みブロック内の楽天リンク(components/city/CityStrengths の
 *    LazyGifts): 農林水産省「市町村別農業産出額(推計)」令和6年で
 *    品目別全国順位が AGRI_RAKUTEN_MAX_ITEM_RANK(=1)位の品目が
 *    ある自治体だけ(36自治体)。v51の「3位以内」97自治体は、
 *    産地としての顔ぶれとしては妥当でも、商品リンクの文脈としては
 *    まだ広かった。分析本文(強みの説明)は従来どおり30位以内の
 *    594自治体に表示し、絞るのは楽天リンクだけとする。
 *
 * 結果として楽天ブロックが出る自治体は、ふるさと納税上位20件と
 * 農業品目1位36件の和集合で52自治体(全1,741の約3.0%、重なり4件)。
 * v51の134件から約61%減る(実測: data/furusato-nozei-r7.json と
 * data/agri-city-r6.json で再計算し、v51基準の134件も再現確認済み)。
 *
 * 配線は v51 で完了済み(CityFurusato / CityStrengths が本ファイルの
 * 判定関数を使う)ため、定数の変更だけで即時有効になる。
 * 引っ越し広告は自治体ページからは外したまま。
 * index基準(lib/indexPolicy.ts)はこの変更では変えない。
 */
import { getAgriCity} from "./agriCity";
import { getCity} from "./getCity";
import { getFurusatoNozeiRanking} from "./furusatoNozei";

/** 楽天ふるさと納税ブロックを出す受入額の全国順位の上限(v52: 50→20) */
export const FURUSATO_RAKUTEN_MAX_RANK = 20;

/** 農業の強みブロック内に楽天リンクを出す品目別全国順位の上限(v52: 3→1) */
export const AGRI_RAKUTEN_MAX_ITEM_RANK = 1;

let rankByName: Map<string, number> | null = null;

function getRankByName(): Map<string, number> {
if (rankByName) return rankByName;
const sorted = [...getFurusatoNozeiRanking()].sort(
(a, b) => b.amountYen - a.amountYen
);
rankByName = new Map();
sorted.forEach((r, i) => {
  // 同点は同順位(週次ファクトチェック第6週#22)
  rankByName!.set(
    r.name,
    i > 0 && r.amountYen === sorted[i - 1].amountYen
      ? rankByName!.get(sorted[i - 1].name)!
      : i + 1
  );
});
return rankByName;
}

/** その自治体のふるさと納税受入額の全国順位(令和7年度)。データがなければ null */
export function getCityFurusatoRank(code: string): number | null {
const city = getCity(code);
if (!city) return null;
return getRankByName().get(city.name)?? null;
}

/**
* 自治体ページに楽天ふるさと納税返礼品ブロック(CityFurusato)を出すか。
* 農業ブロックとの重複回避は CityFurusato 側でも行われる
* (shouldShowCityAgriRakuten が真の自治体では出さない)。
*/
export function shouldShowCityFurusato(code: string): boolean {
const rank = getCityFurusatoRank(code);
return rank!= null && rank <= FURUSATO_RAKUTEN_MAX_RANK;
}

/** その自治体の農業品目の最上位の全国順位(令和6年)。強みがなければ null */
export function getCityAgriBestRank(code: string): number | null {
const a = getAgriCity(code);
if (!a || a.strengths.length === 0) return null;
return Math.min(...a.strengths.map((s) => s.rn));
}

/**
* 農業の強みブロック(CityStrengths)の中に楽天リンクを出すか。
* 品目別全国1位の品目がある自治体だけ。分析本文の表示基準
* (30位以内)とは別で、本文はこの判定では消えない。
*/
export function shouldShowCityAgriRakuten(code: string): boolean {
const best = getCityAgriBestRank(code);
return best!= null && best <= AGRI_RAKUTEN_MAX_ITEM_RANK;
}

/** その自治体ページに楽天ブロック(どちらか一方)が出るか */
export function shouldShowCityRakuten(code: string): boolean {
return shouldShowCityFurusato(code) || shouldShowCityAgriRakuten(code);
}
