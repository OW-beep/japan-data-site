import type { Metadata } from "next";

import DataAsOf from "../../../components/DataAsOf";
import AdSense from "../../../components/AdSense";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import {
  getPrefectureStats,
  hasPrefectureStatsData,
} from "../../../lib/prefectureStats";

import { hasPrefectureStatsData as checkReady } from "../../../lib/prefectureStats";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/income" },
  title: "都道府県別 平均年収ランキング",
  description:
    "都道府県別の平均年収(賃金構造基本統計調査ベース)をランキング形式で比較します。",
  robots: checkReady() ? undefined : { index: false, follow: true },
};

export default function IncomeRankingPage() {
  const ready = hasPrefectureStatsData();

  const ranking = getPrefectureStats()
    .filter((r) => r.stats.income != null)
    .sort((a, b) => (b.stats.income ?? 0) - (a.stats.income ?? 0));

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        💰 都道府県別 平均年収ランキング
      </h1>

      <DataAsOf />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          都道府県の平均年収は、その地域の「産業の顔」を映します。
          本社機能や金融・ITが集まる地域は高く、一次産業や観光の
          比重が大きい地域は低く出る傾向があります。個人の稼ぎの
          多さというより、どんな仕事が多い地域かを示す数字です。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          読み方には2つ注意があります。第一に「平均」は高所得の
          一部の人に引っ張られるため、典型的な世帯の実感とは
          ずれます。第二に、年収は家賃や物価とセットで見るべき
          数字です。年収が高くても家賃の高い大都市では、可処分の
          余裕は地方と変わらないこともあります。移住の検討では、
          地価のランキングと並べて見るのが実践的です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}都道府県別の平均年収は、1位の東京都546.5万円から最も低い青森県357.4万円まで、約1.5倍の開きがあります。中央値は430.4万円です。上位には神奈川県530.5万円、大阪府510.3万円に加えて、栃木県496.3万円や愛知県490.0万円のように製造業の集積する県が並びます。これは個人の稼ぎの優劣というより、本社機能や金融・IT、自動車などの産業がどこに集まっているかを示す「産業の地図」として読むのが正確です。同じ職種でも、勤務先の産業や企業規模で年収は大きく変わります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}移住を考える読者にとって重要なのは、年収と生活コストのバランスです。年収の高い地域は家賃や住宅価格も高い傾向があり、可処分の余裕は単純な年収差ほど開かないことがあります。逆に、年収が低めの地域でも、住宅費が抑えられれば暮らしのゆとりは確保できます。不動産価格ランキングと並べて見ることで、「稼ぎ」と「住まいコスト」の両面から地域を比べられます。また、この平均は一般労働者の値で、パートタイム労働者は含まれていません。働き方の構成が違う地域同士の比較では、その点も割り引く必要があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は厚生労働省「賃金構造基本統計調査」（2023年、一般労働者・男女計・全年齢・企業規模計）で、所定内給与額の月額×12か月＋年間賞与その他特別給与額から算出した推計年収です。対象は47都道府県で、市区町村単位のデータは公表されていないため、このページは都道府県単位のみの掲載です。市区町村レベルの所得水準を知りたい場合は、納税義務者1人あたり課税対象所得のランキングが対応します。平均値は高所得層に引っ張られるため、典型的な世帯の実感とはずれます。順位は産業構造の違いを知る手がかりとして使い、自分の職種の求人水準は別途確認してください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}年収の地域差は、共働きのしやすさや雇用機会の多さとも関わります。大都市圏では職種の選択肢が広く、世帯で収入を組み立てやすい一方、通勤時間や住宅費の負担が大きくなります。地方では職種は限られても、住まいコストを抑え、家族との距離を保ちやすい面があります。世帯全体の暮らしのゆとりは、個人の平均年収だけでは決まりません。このランキングは産業と雇用の地図として読み、自分の仕事と暮らし方に合う地域を探す材料にしてください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位には東京都547万円、神奈川県531万円、大阪府510万円に加え、栃木県496万円や愛知県490万円のように製造業の集積する県が並びます。中央値は430万円、最も低い青森県357万円との差は190万円です。本社機能や金融、自動車産業といった産業の立地が順位の共通構造になっています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順としては、年収で稼ぎの水準を見て、不動産価格で住まいコストを確かめ、産業構成で仕事の種類を確認してください。この統計は勤務先の所在地で集計されるため、県外へ通勤する人が多い県では居住者の実感とずれます。平均は少数の高い給与に引き上げられる点も、典型的な世帯の水準として読む際の注意点です。</p>
      </RankingEditorial>

      {!ready || ranking.length === 0 ? (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: 12,
            padding: 20,
            color: "#92400e",
            fontSize: 14,
            lineHeight: 1.8,
          }}
        >
          準備中です。
          <code>npm run merge:prefecture-income</code>{" "}
          を実行してデータを取得すると、このページに自動的に
          ランキングが表示されます。
        </div>
      ) : (
        <>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20, lineHeight: 1.8 }}>
            厚生労働省「賃金構造基本統計調査」(2023年、一般労働者・
            男女計・全年齢・企業規模計)の所定内給与額(月額)×12か月＋
            年間賞与その他特別給与額から算出した推計年収です。
            市区町村単位のデータは公表されていないため、都道府県単位
            のみの掲載です。
          </p>

          <AdSense />

          <RankingInsightFAQ
            metricName="平均年収"
            totalCount={ranking.length}
            unitLabel="都道府県"
            items={ranking.map((r) => ({
              name: r.pref,
              displayValue: `${((r.stats.income ?? 0) / 10).toFixed(1)}万円`,
            }))}
            topNote="厚生労働省「賃金構造基本統計調査」ベースの推計年収が全国で最も高いことを示します。"
          />

          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 20 }}>
            <thead>
              <tr>
                <th style={th}>順位</th>
                <th style={th}>都道府県</th>
                <th style={th}>推計年収</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((r, i) => (
                <tr key={r.pref}>
                  <td style={td}>{i + 1}</td>
                  <td style={td}>{r.pref}</td>
                  <td style={td}>
                    {((r.stats.income ?? 0) / 10).toFixed(1)}万円
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {ready && ranking.length > 0 && (
        <>
          <RankingTools slug="income" />
          <RankingCommentary slug="income" />
        </>
      )}

    </main>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "2px solid #e5e7eb",
  fontSize: 13,
  color: "#6b7280",
};

const td: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "1px solid #f1f5f9",
  fontSize: 14,
};
