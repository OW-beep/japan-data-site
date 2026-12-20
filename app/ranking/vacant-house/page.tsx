import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import { getMunicipalities } from "../../../lib/municipalities";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/vacant-house" },
  title: "全国自治体 空き家率ランキング｜軽井沢町が全国1位の理由",
  description:
    "総住宅数に占める空き家の割合(空き家率)を全国の自治体でランキング形式で比較。別荘地の軽井沢町・那須町・熱海市と、旧産炭地の夕張市が上位に並ぶ理由を解説します。",
};

export function generateMetadata() {
  return withTop1("vacant-house", baseMetadata);
}

export default function VacantHouseRankingPage() {
  const ranking = getMunicipalities()
    .filter(
      (c) =>
        c.vacantHouseCount != null &&
        c.totalHousingCount != null &&
        c.totalHousingCount > 0
    )
    .map((c) => ({
      ...c,
      vacancyRate: ((c.vacantHouseCount ?? 0) / (c.totalHousingCount ?? 1)) * 100,
    }))
    .sort((a, b) => b.vacancyRate - a.vacancyRate)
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
        🏚️ 空き家率ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/vacant-house-analysis"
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
        📖 分析記事「別荘地と旧産炭地、2つの空き家率」もあわせて読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          上位の顔ぶれを見ると、このランキングは「人が去った街」の表では
          ないことが分かります。1位の軽井沢町は70.4%、2位の那須町は
          61.7%、3位の熱海市は53.4%と、上位には別荘地・保養地が並びます。
          ここでの「空き家」の多くは、普段は使われていない別荘や
          セカンドハウスです。一方で旧産炭地の夕張市も39.4%で10位に
          入っており、同じ「空き家率が高い」でも成り立ちは大きく異なります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          読み方のコツは、率の高さだけで判断しないことです。調査対象の
          1,059自治体の中央値は14.3%で、30%を超えるのは37自治体だけです。
          また
          <a href="/articles/vacant-land-price-analysis" style={{ color: "#2563eb" }}>
            空き家率と地価を掛け合わせた分析
          </a>
          では相関が−0.48と、「空き家が多い街ほど地価は低い」傾向がある
          一方、軽井沢町のように空き家率も地価も高い例外もあります。
          移住先を検討するときは、地価や人口の動きと並べて見るのが
          おすすめです。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}空き家率の上位は、成り立ちの異なる二つのタイプが混ざっています。軽井沢町70.4%、那須町61.7%、熱海市53.4%は別荘・保養地で、普段使われていないセカンドハウスが空き家として数えられています。一方、夕張市39.4%のように人口減少とともに住宅が余った地域もあります。同じ「率が高い」でも、前者は資産として保有される住宅、後者は活用先を探す住宅であり、地域課題としての意味は正反対に近いものがあります。順位表を見るときは、まずその自治体がどちらのタイプかを確認することが大切です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}移住や住宅購入を考える読者にとって、空き家率の高さは「安く住める可能性」と「地域の担い手の薄さ」の両面を持ちます。空き家バンクや移住支援が整った自治体では、率の高さが選択肢の多さにつながりますが、老朽化した空き家が放置されている地域では、景観や防災面の課題になります。地価との相関が−0.48という分析が示すように、空き家が多い地域ほど地価は低い傾向がありますが、軽井沢町のような例外もあります。物件の価格だけでなく、自治体の空き家対策や、実際に住む地区の人口動向をあわせて確認してください。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は総務省統計局「令和5年住宅・土地統計調査」（2023年）で、対象は市・区と人口1万5千人以上の町村、合計1,059自治体です。人口1万5千人未満の町村は調査の公表方針により対象外のため、小規模な村の空き家率はこのページには載っていません。中央値は14.3%で、30%を超えるのは37自治体だけです。空き家には別荘などの二次的住宅、賃貸・売却用の住宅、その他の住宅が含まれ、内訳によって意味が変わります。率の数字だけでなく、自治体が公表する空き家の内訳や対策の進み具合まで見ると、地域の住宅事情が立体的に分かります。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}空き家対策の進み具合は自治体で大きく異なります。空き家バンクの登録件数や成約実績、改修補助の有無、移住相談の体制は、率の数字には表れない「活用の仕組み」の部分です。率が高くても仕組みが整った自治体では、移住者にとって選択肢が広がります。逆に率が低くても、個別の物件の状態は千差万別です。住宅購入や移住を検討する場合は、順位表で地域の住宅事情の大づかみをつかみ、実際の物件と自治体の支援策を個別に確認する、という順序が現実的です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断手順としては、まず率の高さを見て、次に別荘地・保養地か人口減少地域かを確認し、地価と人口の動きを重ねてください。軽井沢町70.4%と夕張市39.4%では、同じ空き家でも資産として保有される住宅と活用先を探す住宅という違いがあります。対象は市・区と人口1万5千人以上の町村1,059自治体に限られ、小規模町村の姿はこの表には表れていません。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}分布の中央値は14.3%、高い側10%の境目は23.8%です。30%を超える自治体は限られており、上位の突出は別荘地という特殊な成り立ちを反映しています。移住先で空き家の活用を考える際は、率だけでなく空き家バンクの登録状況や改修支援の有無を自治体ごとに確かめる必要があります。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="%"
        definition="総住宅数に占める空き家の割合です。令和5年(2023年)住宅・土地統計調査に基づく、市・区および人口1万5千人以上の町村のデータです(それ未満の小規模な町村は調査の性質上、対象外です)。"
        formula="空き家数 ÷ 総住宅数 × 100"
        example={{
          name: ranking[0]?.name ?? "",
          value: `${ranking[0]?.vacancyRate?.toFixed(1) ?? "0.0"}`,
        }}
      source={dataSources["vacant-house"]}
      />


      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((city, index) => (
          <RankCard
            href={`/city/${city.code}`}
            key={city.code}
            rank={index + 1}
            name={city.name}
            value={city.vacancyRate.toFixed(1)}
            unit="%"
          />
        ))}
      </div>

      <RankingTools slug="vacant-house" />
      <RankingCommentary slug="vacant-house" />

    </main>
  );
}
