/**
 * 記事末尾に、どのアフィリエイトのトピックを出すか(v52)。
 *
 * v50までは記事の「悩み」(lib/articleSolutionsData*.ts の problem)を
 * 正規表現で判定して自動で付けていたが、「住む街を選ぶ」程度の言及でも
 * 引っ越し広告が付くなど、結びつきの弱い組み合わせが混ざっていた
 * (自動判定で17件)。v51では自動判定をやめ、記事の悩みと広告の
 * サービス内容が直接一致する記事だけを明示の許可リストに載せる。
v52では1記事1トピックを徹底し、7記事・7枠に絞った
 * (municipal-income-analysis の2枠目 moving を外した。収入と生活費の
 * バランスという悩みは転職の文脈が中心で、引っ越し枠は二重だった)。
 * 新しい記事に広告を付けたい場合は、悩みとサービスの一致を1件ずつ
 * 確認してこのリストに追加すること(自動では増えない)。
 *
 * 許可の基準(トピックごと):
 *   - furusato: ふるさと納税・産地応援が記事の主題
 *   - realestate: 空き家・相続した家をどうするか(売却査定の対象)
 *   - care: 介護施設を探す悩みそのもの
 *   - career: 転職・就職・仕事探しが悩みの中心
 *   - moving: 引っ越し・移住先の決定が悩みの中心
 *   - car: 現在は許可なし。「免許返納」「車が必要か」は買取・乗り換え
 *     見積もりと結びつかないため、v50の2件(elderly-driver-accident-
 *     analysis、light-car-ownership-analysis)は外した
 *
 * v50の自動判定から外した主なもの(結びつきが弱い):
 *   - moving: marriage-rate-analysis(結婚率の統計が主)、
 *     daytime-ratio-analysis(通勤・ベッドタウンの分析が主)、
 *     habitable-density(密度の分析が主)、future-million-cities
 *     (30年先の将来推計が主)、prefecture-composite(総合比較・調べもの)、
 *     light-car-ownership-analysis(車の必要性の分析が主)
 *   - career: prefecture-income-analysis(都道府県の所得比較が主)
 *   - car: 上記の2件すべて
 *
 * すでに記事の本文に <AffiliateSlot topic="..."> がある記事は、
 * 同じトピックを末尾に重ねて出さない(EXISTING)。
 * 各トピックの枠は、ASPのコードを lib/affiliates.ts に貼るまで
 * 何も表示されない(現時点で表示されるのは furusato のみ)。
 */
import type { AffiliateTopic } from "./affiliates";

/** すでに記事の本文にA8の枠がある記事(重ねて出さない) */
const EXISTING: Record<string, AffiliateTopic[]> = {
  "big-city-migration": ["moving"],
  "designated-cities-comparison": ["moving"],
  "furusato-nozei-2026-guide": ["furusato"],
  "furusato-nozei-analysis": ["furusato"],
  "furusato-nozei-concentration": ["furusato"],
  "furusato-nozei-finance-analysis": ["furusato"],
  "vacant-house-furusato-nozei-analysis": ["furusato"],
  "real-estate-price-analysis": ["realestate"],
};

/**
 * 記事末尾のアフィリエイト許可リスト(slug → トピック)。
 * 悩みとサービスが直接一致するものだけ。1記事1トピック(v52)。
 */
const ALLOWED: Record<string, AffiliateTopic[]> = {
  // 産地の農産物を応援したい、が悩みに明記された農業記事
  "agri-output-per-capita": ["furusato"],
  // 相続した家が空き家になりそう、という売却・処分の悩み
  "vacant-house-analysis": ["realestate"],
  // 近くに入れる介護施設があるかを知りたい、という悩みそのもの
  "elderly-home-analysis": ["care"],
  // 転職・就職で仕事が見つかりやすい地域を知りたい
  "unemployment-analysis": ["career"],
  // 地元で働きたい・移住して仕事を探したい
  "industry-structure": ["career"],
  // 転職で収入と生活費のバランスを考えたい(v52で moving の2枠目を外した)
  "municipal-income-analysis": ["career"],
  // 子どもを預けられる保育園がある街に引っ越したい
  "daycare-access": ["moving"],
};

/** その記事の本文に、すでにそのトピックのA8枠があるか(末尾に重ねて出さないための判定) */
export function hasExistingAffiliate(slug: string, topic: AffiliateTopic): boolean {
  return (EXISTING[slug] ?? []).includes(topic);
}

export function affiliateTopicsFor(slug: string): AffiliateTopic[] {
  const have = EXISTING[slug] ?? [];
  return (ALLOWED[slug] ?? []).filter((t) => !have.includes(t));
}
