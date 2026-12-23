import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { MedicalClusterNav } from "../ClusterNav";
import RankingEditorial from "@/components/ranking/RankingEditorial";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/doctors" },
  title: "全国自治体 医師数ランキング(人口10万人あたり)",
  description:
    "全国自治体の人口10万人あたり医師数をランキング形式で比較。医科大学の附属病院がある町が上位を独占する理由や、医師が1人もいない自治体の実態を解説します。",
};

export default function Page() {
  const ranking = getMunicipalities()
    .filter(
      (c) => c.doctorsCount != null && c.population > 0
    )
    .map((c) => ({
      ...c,
      per10k: ((c.doctorsCount ?? 0) / c.population) * 100000,
    }))
    .sort((a, b) => b.per10k - a.per10k)
    .slice(0, 50);

  const average =
    ranking.reduce((s, c) => s + c.per10k, 0) / ranking.length;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🩺 医師数ランキング(人口10万人あたり)
      </h1>

      <DataAsOf />

      <a
        href="/articles/doctors-analysis"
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
        📖 医師数ランキング分析を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          上位は、医科大学の附属病院がある自治体が占めます。1位の
          東京都千代田区は2,902人、2位の福井県永平寺町は2,215人、
          3位の岩手県矢巾町は2,010人と続きます。永平寺町には福井大学、
          矢巾町には岩手医科大学、6位の栃木県壬生町(1,705人)には
          獨協医科大学の附属病院があります。人口の少ない町に大病院が
          1つあるだけで値が跳ね上がるため、上位は「医療が充実した街」
          というより「拠点病院の所在地」の表になっています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          反対に、数字の低さも鵜呑みにできません。自治体の中央値は
          142人で、医師が1人もいない自治体は29、100人を下回る自治体は
          592と約3分の1にのぼります。ただ、受診は自治体の境界を越えて
          行われるため、この値だけで「医療が手薄な街」とは判断
          できません。
          <a href="/articles/aging-doctors-mismatch-analysis" style={{ color: "#2563eb" }}>
            高齢化率と医師数を掛け合わせた分析
          </a>
          でも相関は−0.14（人口3万人以上の731自治体、2025年基準のPearson相関）と弱く、高齢化が進んだ自治体ほど医師が
          少ないとは限らないことが分かっています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}医師数は「勤務地」で数えられています。千代田区2,902人（人口10万人あたり）という突出した数字は、住民の数に対して病院や診療所、大学病院が集中しているためで、住民がそれだけ手厚い医療を受けているという意味ではありません。永平寺町や矢巾町、壬生町のように、人口の少ない町に医科大学の附属病院があると値は跳ね上がります。上位の顔ぶれは「医療が充実した街」というより「拠点病院の所在地」を示しており、近隣自治体を含めた医療圏全体の受け皿として読むのが正確です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}下位の読み方も同様です。医師が0人の自治体が29、100人を下回る自治体が592ありますが、受診は自治体の境界を越えて行われるのが通常です。隣の市に中核病院があり、車で15分で通える地域と、山を越えなければ病院に着かない地域では、同じ「医師が少ない」でも意味が違います。老後や子育てで医療アクセスを考える場合は、医師数に加えて、病院・診療所の数、救急対応の有無、実際の移動時間を地図で確認することが欠かせません。高齢化率との相関が弱いという分析結果も、単一指標で判断しないことの裏付けです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は2022年の医師・歯科医師・薬剤師統計（e-Stat「社会・人口統計体系」経由）で、対象は全国1,740市区町村です（2020年国勢調査人口が0の双葉町を除く。分母の人口は2020年国勢調査）。自治体の中央値は142人です。勤務地ベースのため、常勤・非常勤の別や診療科の構成はこの数字からは分かりません。小児科や産科といった特定の診療科の有無は、子育て世帯にとって総数以上に重要です。また、医師数は年ごとに少しずつ変わり、病院の開設・閉鎖で一気に動くこともあります。順位は医療資源の「偏在の姿」を知るための入口として使い、実際の受診環境は医療機関の個別情報で確かめてください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}医療資源の偏在は、医師個人の選択だけでなく、研修制度や病院の立地、人口分布の結果として生じています。大学病院のある地域に医師が集まるのは、教育・研究の場がそこにあるためです。地域医療の将来を考える場合は、医師数の順位よりも、自治体や都道府県が進める医師確保策、病院の再編・連携の動きを見る方が実態に近づきます。受診する側としては、かかりつけ医を持ち、紹介の仕組みを理解しておくことが、医師数の多い少ないにかかわらず有効な備えになります。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の中央値は人口10万人あたり142.4人、高い側10%の境目は311.6人です。千代田区2,901.9人は中央値のおよそ20倍であり、東温市1,746.2人や中央市1,579.3人のように大学病院の立地が順位を決める例が続きます。上位は住民向けの医療の手厚さというより、医療圏全体の受け皿の所在地を示しています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順は、医師数で受け皿の規模を見て、病院数で施設の形を確かめ、隣接自治体を含めた医療圏で距離を確認することです。医師が0人の自治体は29ありますが、受診は境界を越えて行われます。診療科の偏りや休日・夜間の対応はこの数字に含まれないため、最終的には医療機関ごとの情報を確かめる必要があります。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="人"
        definition="人口10万人あたりの医師数（2022年医師・歯科医師・薬剤師統計、人口は2020年国勢調査）"
        formula="医師数(人口10万人あたり) = 医師数 ÷ 人口 × 100,000"
        example={{
          name: `例：${ranking[0].name}`,
          value: Number(ranking[0].per10k.toFixed(0)),
        }}
      source={dataSources["doctors"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.per10k.toFixed(0)}
            unit="人"
          />
        ))}
      </div>

      <MedicalClusterNav current="/ranking/doctors" />
      <RankingTools slug="doctors" />
      <RankingCommentary slug="doctors" />

    </div>
  );
}
