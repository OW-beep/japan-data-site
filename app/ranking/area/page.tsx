import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";

import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";

import { getMunicipalities } from "../../../lib/municipalities";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import { DensityClusterNav } from "../ClusterNav";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import Link from "next/link";
export const metadata: Metadata = {
  alternates: { canonical: "/ranking/area" },
  title: "面積が広い自治体ランキング｜1位は高山市2,177.61km²・全国市区町村の面積を比較",
  description:
    "全国市区町村の面積ランキング（国土地理院公表値）。最も広い高山市（2,177.61km²）から最も狭い自治体まで、面積の広い・狭い自治体の特徴もあわせて掲載。",
};

export default function Page() {
  const ranking = getMunicipalities()
    .filter((c) => c.area)
    .sort(
      (a, b) =>
        (b.area ?? 0) - (a.area ?? 0)
    )
    .slice(0, 50);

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
          fontSize: 34,
          marginBottom: 24,
        }}
      >
        🗺️ 面積ランキング
      </h1>

      <DataAsOf />

      <a
        href="/articles/area-analysis"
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
        📖 なぜ北海道と山間部が上位に多いのか、分析記事を読む →
      </a>

      <MetricBox
        title="指標定義"
        unit="km²"
        definition="国土地理院が公表する自治体面積です。"
        formula="自治体面積（平方キロメートル）"
        example={{
          name: ranking[0].name,
          value: ranking[0].area ?? 0,
        }}
      source={dataSources["area"]}
      />


      <AdSense />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          最も面積が広いのは岐阜県高山市で2,177.61km²。東京都全体
          (約2,194km²)にほぼ匹敵する広さです。最も狭い富山県
          舟橋村(3.47km²)との差は約630倍。上位には浜松市・
          日光市など、平成の大合併で生まれた市が並び、この
          ランキングは実質的に「合併の歴史ランキング」でもあります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          ただし面積の広さは暮らしの広さとは別物です。広い自治体ほど
          山林の割合が高く、人が住める土地は限られます。実態に近い
          広さを見たいときは、可住地面積で割った
          <Link prefetch={false} href="/ranking/habitable-density" style={{ color: "#2563eb", textDecoration: "underline" }}>
            可住地人口密度ランキング
          </Link>
          とあわせてご覧ください。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}面積の順位は、地理の順位であると同時に、自治体再編の歴史の順位でもあります。高山市2,177.61km²、浜松市、日光市といった上位の多くは、平成の大合併で周辺町村を編入した市です。合併前の旧市町村の中心部が複数残るため、同じ市の中でも生活圏が分かれていることが少なくありません。面積が広い市への移住を考える場合は、市全体の情報だけでなく、住む地区がどの旧町村に当たるのか、中心部までどれくらいかかるのかを個別に確かめる必要があります。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}広さの意味は、土地利用の中身で大きく変わります。山林が大半を占める自治体では、人が住める可住地は谷筋や平野部に限られ、実質的な暮らしの広さは面積ほど大きくありません。逆に、面積が小さくても平坦な土地が広がる自治体では、農地や住宅地として使える土地の割合が高くなります。舟橋村3.47km²のような小さな村は、行政区域がコンパクトで住民と役場の距離が近い一方、公共施設や商業施設は近隣市に頼る形が前提になります。面積は人口密度や可住地人口密度と組み合わせて初めて、暮らしの条件として読める数字です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は国土地理院「全国都道府県市区町村別面積調」（令和8年）で、対象は全国1,741市区町村です。面積には湖沼の水面なども含まれるため、大きな湖を抱える自治体は陸地の広さ以上に数値が大きくなります。また、埋め立てや境界の確定によって面積は少しずつ変わるため、公表年によって値が異なることがあります。災害対応やインフラ維持の観点では、面積の広さは管理すべき道路・河川・山林の多さと結びつきます。自治体の財政や行政サービスを考えるとき、面積は「守るべき土地の広さ」という文脈でも読める指標です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}面積の広い自治体では、同じ市内でも気候や生活圏が大きく異なることがあります。標高差のある地域では、中心部と山間部で雪の量や気温が違い、通学や通院の条件も変わります。逆に面積の小さい自治体では、行政サービスは近隣市との広域連携でまかなわれることが多く、住む自治体と生活圏の中心が一致しない場合があります。移住や住宅購入では、自治体名だけでなく、実際に住む地区の位置関係を地図で確かめることが欠かせません。面積は、その確認が必要かどうかを教えてくれる最初の手がかりです。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra2 */}なお、面積の小さい自治体の顔ぶれもこのページで確認できます。広い自治体と狭い自治体の両端を見比べると、合併の歴史と地理的条件の両方が、現在の自治体の形を作ってきたことが分かります。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}例外的な組み合わせにも目を向けてください。足寄町は1,408.0平方キロメートルで人口5,600人、遠軽町は1,332.5平方キロメートルで人口17,031人と、広さに対して人口が少ない自治体です（人口は2025年国勢調査）。反対に浜松市は1,558.1平方キロメートルに人口約77万人（765,254人）が暮らします。同じ上位でも、行政区域の広さと暮らしの密度はまったく異なる姿をしています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断の順序は、面積で自治体の形をつかみ、人口密度と可住地人口密度で人が住む範囲の混み具合を確かめ、最後に中心部までの距離や旧町村ごとの生活圏を確認することです。上位50自治体のうち14を北海道が占めるように、広さの順位は地理と合併の歴史を映すものであり、土地の余裕や住みやすさの順位ではありません。</p>
      </RankingEditorial>

      <div style={{ marginTop: 20 }}>
        {ranking.map((c, i) => (
          <RankCard
            href={`/city/${c.code}`}
            key={c.code}
            rank={i + 1}
            name={c.name}
            value={c.area ?? 0}
            unit="km²"
          />
        ))}
      </div>

      <DensityClusterNav current="/ranking/area" />
      <RankingTools slug="area" />
      <RankingCommentary slug="area" />

    </main>
  );
}