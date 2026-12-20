import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities2025 } from "../../../lib/city2025";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/natural-change" },
  title: "全国自治体 自然増減率ランキング（出生数-死亡数）",
  description:
    "2024年の出生数から死亡数を引いた自然増減率(人口は令和7年国勢調査)を全国1,741自治体でランキング。自然増加なのはわずか16自治体だけという実態を、社会増減率(転入出)とあわせて紹介します。分析記事と同じ集計です。",
};

export default function Page() {
  const base = getMunicipalities2025()
    .filter(
      (c) => c.births != null && c.deaths != null && c.population > 0
    )
    .map((c) => ({
      ...c,
      naturalRate:
        (((c.births ?? 0) - (c.deaths ?? 0)) / c.population) * 1000,
    }));

  const ranking = [...base]
    .sort((a, b) => b.naturalRate - a.naturalRate)
    .slice(0, 50);

  const positiveCount = base.filter((c) => c.naturalRate > 0).length;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        👶 自然増減率ランキング（出生数-死亡数）
      </h1>

      <DataAsOf text="出生数・死亡数:2024年(人口動態調査)、人口:令和7年国勢調査(確定値)" />

      <a
        href="/articles/natural-change"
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
        📖 自然増減率ランキング分析を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          出生数が死亡数を上回る「自然増」の自治体は、全国
          {base.length.toLocaleString()}のうちわずか{positiveCount}しかありません。本ランキングと分析記事は、2024年の出生数・死亡数を令和7年国勢調査人口で割った同じ集計です。自治体を並べた中央値は−12.6‰(人口
          千人あたり)で、自然減が圧倒的な多数派です。プラスになった
          16自治体の顔ぶれは、沖縄県の若い年齢構成の自治体(座間味村、
          南風原町、中城村、豊見城市、宜野湾市)、東京都心の中央区・
          港区・千代田区、子育て世代が集まる郊外の栗東市・長久手市・
          日進市・粕屋町・野々市市という、性格の異なる3つのタイプに
          分かれます。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          人口10万人以上の自治体で自然増なのは、東京都中央区・
          港区と沖縄県宜野湾市の3自治体だけです。
          つまり、人口が増えている都市のほとんどは、自然減を
          <a href="/ranking/decline" style={{ color: "#2563eb" }}>
            社会増減(転入超過)
          </a>
          で補っている姿です。「子育てしやすい街」を探すときも、
          自然増減だけで判断せず、転入の動きとあわせて見ることが
          大切です。なお下位には、高齢化率の高い村に加え、避難指示の
          影響が残る福島県の町村が並んでおり、年齢構成と特殊事情の
          両方を割り引いて読む必要があります。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布を見ると、中央値はマイナス12.6、高い側10%の境目でもマイナス4.4と、自然減が標準的な姿になっています。プラスは16自治体だけです。上位50自治体の所在地は沖縄県13、東京都9、愛知県6で、年齢構成の若い沖縄、都心の区、子育て世代が集まる愛知県の郊外という三つの型が重なっています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}例外の扱いも重要です。値が最も低い側の双葉町マイナス436.0は人口211人を分母にした値で、浪江町マイナス93.2や飯舘村マイナス59.9とあわせて、避難の影響を受けた地域の特殊な姿です。反対に1位の御蔵島村プラス6.8は人口294人で出生と死亡の差がおよそ2人という規模であり、中央区プラス4.4のような大規模自治体のプラスとは重みが異なります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順としては、まず符号と大きさを見て、次に高齢化率で死亡の多さの背景を確認し、出生率で生まれる側の水準を確かめ、最後に社会増減と合計します。自然減が大きいことは出生が少ないことだけを意味せず、高齢者が多く亡くなる人が多い構造の表れでもあります。子育て環境の評価に使う場合は、出生率と子ども人口割合を主役にし、この指標は人口全体の向きを確かめる補助として使うのが適切です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}候補地の比較では、自然増減の符号だけで子育て環境を判断しないことが大切です。自然増の16自治体には都心の区も含まれており、若い単身者や共働き世帯の集積が出生を押し上げる一方で、子どもが育つ段階では郊外へ移る動きも重なります。反対に自然減の大きい地域でも、転入超過で人口を維持している都市は少なくありません。出生、死亡、転入、転出の四つを分けて見ることで、人口の動きの正体が見えてきます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の裾にも地域の姿が表れています。低い側10%の境目はマイナス23.3であり、高齢化率の高い山村や離島が集まっています。出生数を増やす施策と、死亡の多さを受け止める医療・介護の体制は別の課題です。この指標は人口の自然な向きを示すものであり、地域の努力や魅力の評価として読むものではありません。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}自治体ごとの出生数と死亡数の実数も、率とあわせて確認する価値があります。人口の多い市では自然減の実数が数千人規模でも率は中位にとどまり、小規模町村では数十人の差で率が大きく動きます。率で地域の構造を見て、実数で規模感を確かめる読み方が、順位の誤解を避ける基本になります。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="‰(人口千人あたり)"
        definition="出生数から死亡数を引いた自然増減数の、人口千人あたりの比率。転入出による社会増減とは別の指標"
        formula="自然増減率 = (出生数 - 死亡数) ÷ 人口 × 1,000"
        example={{
          name: `例：${ranking[0].name}`,
          value: Number(ranking[0].naturalRate.toFixed(1)),
        }}
      source={{
        ...dataSources["natural-change"],
        dataYear: "出生数・死亡数は2024年、人口は令和7年国勢調査(確定値)",
      }}
      />


      <AdSense />

      <RankingInsightFAQ
        metricName="自然増減率"
        items={ranking.map((c) => ({
          name: c.name,
          displayValue: `${c.naturalRate.toFixed(1)}‰`,
        }))}
        totalCount={base.length}
        topNote={`出生数が死亡数を最も大きく上回った自治体です。自然増の自治体は全国でも${positiveCount}しかありません。`}
      />

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.naturalRate.toFixed(1)}
            unit="‰"
          />
        ))}
      </div>

      <RankingTools slug="natural-change" />
      <RankingCommentary slug="natural-change" />

    </div>
  );
}
