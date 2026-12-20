import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import { getLivingInfrastructureScores } from "../../../lib/compositeScores";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/living-infrastructure-index" },
  title: "生活基盤充実度指数 ランキング｜商業集積・公民館・空き家率を統合",
  description:
    "人口あたりの商業集積(小売・飲食店)、公民館数、空き家率を統合した「生活基盤充実度指数」の全自治体ランキングです。",
};

export default function LivingInfrastructureRankingPage() {
  const ranking = getLivingInfrastructureScores().slice(0, 100);

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🏘️ 生活基盤充実度指数 ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/living-infrastructure-index"
        style={{
          display: "inline-block",
          marginBottom: 20,
          padding: "10px 16px",
          background: "#eff6ff",
          color: "#1d4ed8",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 14,
          textDecoration: "none",
        }}
      >
        📖 生活基盤充実度指数の解説記事を読む →
      </a>

      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20, lineHeight: 1.8 }}>
        人口あたりの商業集積・公民館数・空き家率(逆指標)をZスコア化して合算した、
        本サイト独自の複合指数です。空き家率は別荘地などで高く出やすい点にご注意ください。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          商業施設や飲食店の集積、公民館の数、空き家率を合成した生活基盤充実度では、千代田区が突出した1位となり、2位には尾花沢市が入りました。人口あたりの施設の厚みを評価する設計のため、大きな施設がなくても地域の拠点が細かく置かれている市町村が上位に来る、顔ぶれの混ざったランキングです。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          この指数は施設の絶対数ではなく「人口あたりの厚み」を見るため、人口の少ない自治体ほど数字が動きやすい面があります。空き家率の高さはマイナスに働きます。買い物の場や集いの場への近さという、暮らしの実感に近い部分を切り取った指標としてご覧ください。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}生活基盤充実度指数は、商業集積・公民館数・空き家率を合成した独自指数です。千代田区が突出した1位、2位に尾花沢市が入るように、人口あたりの施設の厚みを評価する設計のため、大きな施設がなくても地域の拠点が細かく置かれた市町村が上位に来ます。施設の絶対数ではなく「人口あたりの厚み」を見るため、人口の少ない自治体ほど数字が動きやすい面があります。空き家率の高さはマイナスに働きます。買い物の場や集いの場への近さという、暮らしの実感に近い部分を切り取った指標です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}合成指数の読み方として、どの要素で評価されているかを確認することが大切です。商業集積で上位に来る自治体と、公民館の細かさで評価される自治体では、暮らしの性格が異なります。移住先選びでは、大型小売店や高齢者あたり小売店数、空き家率といった個別指標と往復して確認してください。元データの時点は指標ごとに異なります。計算方法はデータの出典と算出方法のページで確認できます。順位は入口として、実際の買い物環境や移動手段を個別に確かめるのが確実です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位の顔ぶれは千代田区17.15点、尾花沢市14.78点、大月市8.95点、内子町8.53点と性格が大きく異なります。都心の商業集積で高くなる自治体と、人口あたりの施設の厚みで高くなる地方都市が混在するのがこの指数の特徴です。対象は四つの指標がそろう1,058自治体に限られます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}誤解しやすいのは、暮らしやすさの総合評価として読むことです。店や公民館の数だけで距離や質は測れず、観光地や都心部では住民以外の利用者の分も数字に入ります。空き家率が高い別荘地は、生活の基盤が整っていてもスコアが下がる場合があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順としては、スコアで候補を絞り、商業施設、公民館、空き家率のどれが効いているかを内訳で確認し、実際に住む地区の施設までの距離を確かめてください。重みの付け方は便宜的であり、買い物のしやすさを重く見るか集いの場を重く見るかで順位は変わります。目安として使い、最終判断は個別の生活条件で行うのが適切です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地を比べる際は、スコアの内訳に加えて、車での移動が前提になる地域かどうかを確認してください。施設の数が多くても点在していれば日常の買い物は車頼みになり、数が少なくても中心部に集まっていれば徒歩で暮らせる場合があります。人口密度と昼夜間人口比率を重ねると、施設の厚みと暮らしの形の関係が見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の中央値はマイナス0.16点、高い側10%の境目は1.20点であり、上位の突出は都心と地方都市の両方に表れます。施設の厚みは人口規模に左右されるため、同じスコアでも暮らしの形は異なります。内訳の確認まで行うことで、自分の生活に必要な基盤がそろっているかを判断できます。</p>
      </RankingEditorial>

      <AdSense />

      <RankingInsightFAQ
        metricName="生活基盤充実度指数"
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: `${c.score.toFixed(2)}`,
        }))}
        topNote="商業集積・公民館数・空き家率の合成値が最も高い自治体です。人口あたりで数えるため、人口が減った自治体ほど大きく見える面があります。"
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

      <RankingTools slug="living-infrastructure-index" />
      <RankingCommentary slug="living-infrastructure-index" />

    </main>
  );
}
