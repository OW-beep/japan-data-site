import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import { getElderlySupportScores } from "../../../lib/compositeScores";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/elderly-support-composite" },
  title: "高齢者支援体制スコア ランキング｜医師数・老人ホーム・単独世帯割合を統合",
  description:
    "高齢化率TOP300自治体を対象に、医師数・老人ホーム施設数・単独世帯割合を統合した「高齢者支援体制スコア」でランキングしました。",
};

export default function ElderlySupportRankingPage() {
  const ranking = getElderlySupportScores();

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🏥 高齢者支援体制スコア ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/elderly-support-composite"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#f0fdf4",
          color: "#15803d",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 高齢者支援体制スコアの解説記事を読む →
      </a>

      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20, lineHeight: 1.8 }}>
        高齢化率TOP300の自治体を対象に、医師数・老人ホーム施設数・単独世帯割合を
        Zスコア化して合算した、本サイト独自の複合指数です。数値が高いほど支援体制が
        手厚いことを示します。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          高齢化率の高い300自治体を対象に、医師数、老人ホーム数、単身世帯率を合成したスコアでは、川場村が1位になりました。高齢化率45.0%でありながら、高齢者あたりの施設数や医師数が相対的に確保され、単身世帯率が低いことが評価されています。上位には松野町、鬼北町、増毛町、戸沢村と、小規模な町村が並びます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          このスコアは「高齢化が進んだ地域の中で、支える体制が相対的に整っているか」を見るもので、<a href="/ranking/aging" style={{ color: "#2563eb" }}>高齢化率</a>の順位とは顔ぶれが変わります。医師の多さで評価される自治体と、施設の近さや単身世帯率の低さで評価される自治体があり、支え方の違いが見える指標です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}このスコアは、高齢化率の高い300自治体を対象に、医師数・老人ホーム数・単身世帯率を合成した独自指標です。1位の川場村は高齢化率45.0%でありながら、高齢者あたりの施設数や医師数が相対的に確保され、単身世帯率が低いことが評価されています。上位には松野町、鬼北町、増毛町、戸沢村と小規模町村が並びます。高齢化率の順位とは顔ぶれが変わり、「高齢化が進んだ地域の中で、支える体制が相対的に整っているか」を見るための物差しです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}合成スコアの読み方として、どの要素で評価されているかを確認することが大切です。医師の多さで上位に来る自治体と、施設の近さや単身世帯率の低さで評価される自治体では、支え方の性格が異なります。老後の住まい選びでは、スコアの順位よりも、医療・介護の個別条件と家族との距離を優先してください。元データの時点は指標ごとに異なるため、計算方法の詳細はデータの出典と算出方法のページで確認できます。個別指標のランキングと往復して読むのがおすすめです。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}対象は高齢化率が高い上位300自治体に限られるため、これは全国順位ではなく、高齢化が進んだ地域の中での比較です。上位50自治体には山形県6、熊本県6、大分県5が含まれ、川場村5.78点、松野町4.56点、鬼北町4.55点、増毛町4.06点と小規模な町村が並びます。中央値はマイナス0.33点です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}支え方の違いが見える点がこのスコアの読みどころです。医師の多さで評価される自治体、施設の近さで評価される自治体、単独世帯の割合の低さで評価される自治体があり、同じ上位でも成り立ちが異なります。単独世帯の割合を引く設計は見守りの必要性の目安であり、1人暮らし自体を問題とする意味ではありません。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順は、スコアで候補を絞り、医師数、高齢者施設1つあたりの高齢者数、単独世帯割合の内訳を個別に確認することです。医師や施設の数だけで介護や医療の質は測れません。重みの付け方も便宜的であるため、老後の住まいを考える際は、通院先と施設の空き状況を現地の情報で確かめる必要があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地を比べる際は、高齢化率の順位とこのスコアの順位の差にも目を向けてください。高齢化が進んでいても支える体制が相対的に整っている地域と、高齢化率が中位でも体制が薄い地域では、老後の暮らしの条件が異なります。対象が上位300自治体に限られるため、対象外の都市部と比較する場合は医師数や施設数の個別ランキングを使ってください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の低い側10%の境目はマイナス1.81点、高い側10%の境目は1.39点です。高齢化が進んだ地域の中でも、支える体制の厚みには大きな開きがあります。老後の住まいや親の介護を考える際は、高齢化率の高さだけで候補を外さず、このスコアと内訳で体制を確認することが大切です。</p>
      </RankingEditorial>

      <AdSense />

      <RankingInsightFAQ
        metricName="高齢者支援体制スコア"
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: c.score.toFixed(2),
        }))}
        topNote="医師数・老人ホーム施設数・単独世帯割合の合成値が最も高い自治体です。医療・介護の質や施設の空き状況は含みません。"
      />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.score.toFixed(2)}
            unit=""
          />
        ))}
      </div>

      <RankingTools slug="elderly-support-composite" />
      <RankingCommentary slug="elderly-support-composite" />

    </main>
  );
}
