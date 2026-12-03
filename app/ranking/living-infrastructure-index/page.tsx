import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import { getLivingInfrastructureScores } from "../../../lib/compositeScores";

import RankingCommentary from "@/components/ranking/RankingCommentary";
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
      </RankingEditorial>

      <AdSense />

      <RankingInsightFAQ
        metricName="生活基盤充実度指数"
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: `${c.score.toFixed(2)}`,
        }))}
        topNote="商業集積・公民館数・空き家率などを統合したスコアが最も高く、生活インフラが充実していることを示します。"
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

      <RankingCommentary slug="living-infrastructure-index" />

    </main>
  );
}
