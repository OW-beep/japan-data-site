import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { YoungFamilyClusterNav } from "../ClusterNav";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/young-adult-migration" },
  title: "全国自治体 20代純移動率ランキング｜若者に選ばれる街は？",
  description:
    "人口1,000人あたりの20代(20〜29歳)純移動数をランキング形式で比較。2025年の最新データで、進学・就職を機に若者がどこへ移動しているかがわかります。",
};

export default function YoungAdultMigrationRankingPage() {
  const base = getMunicipalities().filter(
    (c) => c.youngAdultNetMigration != null && c.population >= 3000
  );

  const positiveCount = base.filter(
    (c) => (c.youngAdultNetMigration ?? 0) > 0
  ).length;

  const ranking = base
    .map((c) => ({
      ...c,
      rate: ((c.youngAdultNetMigration ?? 0) / c.population) * 1000,
    }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 100);

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1
        style={{
          fontSize: 32,
          marginBottom: 20,
        }}
      >
        🎒 20代純移動率ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/young-adult-migration-analysis"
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
        📖 分析記事「若者に選ばれる街」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          20代の純移動がプラスなのは287自治体、全体の18.2%だけです。
          上位には墨田区(人口1,000人あたり+14.2)、中央区+13.4、
          品川区+12.7と都心の区が並び、進学・就職の受け皿になって
          いることが分かります。都心以外では、観光の働き口が多い
          竹富町が+16.0で1位に入りました。若者の移動は、進学・就職と
          いったライフイベントの節目に強く引っ張られる動きです。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          下位の大きなマイナスは、読み方に注意が要ります。岬町−63.7、
          白子町−60.4といった町では、高校卒業後の進学・就職で世代ごと
          出ていく動きが、人口の小ささゆえに率へ大きく跳ね返ります。
          人が去ること自体が問題なのではなく、進学先・就職先が町内に
          乏しい構造の表れと見るのが正確です。若者の流入がそのまま
          子育て世代の定着につながるかは、
          <a href="/ranking/child" style={{ color: "#2563eb" }}>
            子ども人口割合ランキング
          </a>
          と重ねると見えてきます。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}20代の純移動がプラスなのは287自治体（全体の18.2%）だけです。上位には墨田区（人口1,000人あたり+14.2）、中央区+13.4、品川区+12.7と都心の区が並び、進学・就職の受け皿になっていることが分かります。都心以外では観光の働き口が多い竹富町+16.0が1位に入りました。若者の移動は進学・就職といったライフイベントに強く引っ張られます。下位の岬町−63.7、白子町−60.4といった大きなマイナスは、高校卒業後の進学・就職で世代ごと出ていく動きが、人口の小ささゆえに率へ大きく跳ね返ったものです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}若者の流入が子育て世代の定着につながるかは、子ども人口割合ランキングと重ねると見えてきます。出典は総務省統計局「住民基本台帳人口移動報告」年齢階級別集計で、2025年（データが薄い場合は2024年で補完）の値です。対象は全国1,741市区町村です。単年の動きは大学や事業所の動向で振れるため、傾向として読んでください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位50自治体のうち22を東京都が占め、進学と就職の受け皿が首都圏に集中する構造が表れています。竹富町プラス16.0のような観光の働き口による例外もありますが、墨田区プラス14.2、中央区プラス13.4、品川区プラス12.7と都心の区が続く形が上位の中心です。20代の純移動がプラスなのは287自治体にとどまります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}定着を判断する手順は、20代の純移動で入口を見て、婚姻率で次のライフステージの動きを確かめ、子ども人口割合で子育て世帯として残っているかを確認することです。進学で入って卒業で出る自治体は最初の数字だけが良く見えます。下位の岬町マイナス63.7や白子町マイナス60.4は、高校卒業後の進学・就職先が町内に乏しい構造の表れであり、若者が去ること自体を地域の評価に直結させない読み方が必要です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分母は総人口である点も誤解の元になります。20代の人口そのものが少ない自治体では、同じ人数の転入でも率は大きく動きます。候補地を比べる際は、率のほかに20代の転入超過が何人規模なのかを、人口規模とあわせて見積もることが大切です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地選びでは、20代の流入が多い街ほど賃貸住宅や単身向けサービスの供給が厚い傾向があります。一方で、進学や就職の節目で入った人が次の節目で出ていく街では、地域との結びつきが育ちにくい面もあります。流入の多さと定着のしやすさは別の軸であり、子ども人口割合や単独世帯割合と重ねて初めて、若い世代が暮らし続ける街かどうかを判断できます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の中央値はマイナス2.3、高い側10%の境目はプラス1.3であり、20代が転入超過の自治体は全体の2割弱にとどまります。進学と就職の受け皿が大都市圏に集中する以上、多くの自治体で20代は流出する側です。流出の大きさよりも、30代以降に戻ってくる動きがあるかどうかが、地域の人口構成を決める次の論点になります。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit=""
        definition="人口1,000人あたりの20代(20〜24歳+25〜29歳)純移動数(転入者数-転出者数)です。2025年の住民基本台帳人口移動報告に基づきます。人口3,000人未満の自治体は母数が小さく数値が不安定になるため対象から除外しています。"
        formula="20代純移動数 ÷ 人口 × 1,000"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.rate?.toFixed(1) ?? "0.0"}`,
        }}
      source={dataSources["young-adult-migration"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.rate.toFixed(1)}
            unit=""
          />
        ))}
      </div>

      <YoungFamilyClusterNav current="/ranking/young-adult-migration" />
      <RankingTools slug="young-adult-migration" />
      <RankingCommentary slug="young-adult-migration" />

    </main>
  );
}
