import Link from "next/link";
import LazyGifts from "@/components/city/LazyGifts";
import { getAgriCity } from "@/lib/agriCity";
import { getCity } from "@/lib/getCity";
import { getCityInsight } from "@/lib/cityInsight";
import { getFurusatoNozeiRanking } from "@/lib/furusatoNozei";
import { shouldShowCityAgriRakuten } from "@/lib/cityAffiliatePolicy";

/**
 * 自治体ごとの「ふるさと納税 返礼品」楽天ブロック(その自治体自身の返礼品)。
 *
 * ・検索語は /api/city-gifts/[code] 側で「ふるさと納税 {市町村名}」に決め、
 *   その自治体の返礼品だけに絞って返す。0件なら何も表示しない。
 * ・農業の強みがある自治体では出さない。そちらは CityStrengths のブロックが
 *   「品目×市町村名」で出し、見つからなければ同じAPIが「ふるさと納税 {市町村名}」に
 *   広げて返すため、楽天ブロックが2つ並ぶことはない。
 * ・政令指定都市の区・集計行など、自治体そのものではないページでは出さない
 *   (ふるさと納税の寄付先は市町村単位のため)。
 * ・CityStrengths と同じく全自治体ページで表示する(index 対象かどうかは
 *   lib/indexPolicy.ts の人口基準のみで決まり、アフィリエイトの有無では変えない)。
 *   配置はページ最下部近く(RelatedArticles より後)、表示は3点まで(v49)。
 * ・返礼品ブロックの下に、その自治体の受入額と全国順位(総務省 令和7年度)を
 *   1行添え、受入額ランキングへの導線にする。順位表はモジュール読み込み時に
 *   1回だけ集計する(ビルド時のみ評価される)。
 */

type FurusatoRank = { amountYen: number; rank: number; total: number };

let rankMap: Map<string, FurusatoRank> | null = null;
function getRankMap(): Map<string, FurusatoRank> {
  if (rankMap) return rankMap;
  const sorted = [...getFurusatoNozeiRanking()].sort(
    (a, b) => b.amountYen - a.amountYen
  );
  rankMap = new Map();
  sorted.forEach((r, i) => {
    // 同点は同順位(週次ファクトチェック第6週#22)
    const rank =
      i > 0 && r.amountYen === sorted[i - 1].amountYen
        ? rankMap!.get(sorted[i - 1].name)!.rank
        : i + 1;
    rankMap!.set(r.name, { amountYen: r.amountYen, rank, total: sorted.length });
  });
  return rankMap;
}

function formatAmount(amountYen: number): string {
  if (amountYen >= 100_000_000) {
    return `約${(amountYen / 100_000_000).toLocaleString("ja-JP", {
      maximumFractionDigits: 1,
    })}億円`;
  }
  return `約${Math.round(amountYen / 10_000).toLocaleString("ja-JP")}万円`;
}

export default function CityFurusato({ code }: { code: string }) {
  if (shouldShowCityAgriRakuten(code)) return null; // CityStrengths の楽天ブロックと重ねない(v51: 農業品目1位のみ)

  if (!getCityInsight(code)) return null; // 区・集計行など

  const city = getCity(code);
  if (!city) return null;
  // name は「千葉県 船橋市」形式。見出しには自治体名(「船橋市」)だけを使う
  const short = city.name.split(" ").slice(1).join(" ") || city.name;

  const f = getRankMap().get(city.name);

  return (
    <>
      <LazyGifts code={code} heading={`${short}のふるさと納税 返礼品を楽天市場で見る`} />
      {f && (
        <p style={{ fontSize: 14, lineHeight: 1.8, margin: "8px 0 20px" }}>
          {short}の令和7年度のふるさと納税受入額は{formatAmount(f.amountYen)}で、
          全国{f.total.toLocaleString("ja-JP")}自治体の中で{f.rank}位です。
          他の自治体と比べた順位は
          <Link
            prefetch={false}
            href="/ranking/furusato-nozei"
            style={{ color: "#2563eb", textDecoration: "underline" }}
          >
            ふるさと納税 受入額ランキング
          </Link>
          で確認できます。
        </p>
      )}
    </>
  );
}
