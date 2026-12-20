import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import { dataSources } from "../../../lib/dataSources";
import AdSense from "../../../components/AdSense";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import { getMunicipalities } from "../../../lib/municipalities";
import { getTax, nationalIncomePerTaxpayer } from "../../../lib/taxableIncome";

import RankingCommentary from "@/components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";

export const metadata: Metadata = {
  alternates: { canonical: "/ranking/taxable-income" },
  title: "全国市区町村 所得ランキング(納税義務者1人あたり課税対象所得・令和7年度)",
  description:
    "全国の市区町村を、納税義務者1人あたりの課税対象所得でランキング。総務省「市町村税課税状況等の調」令和7年度のデータから、所得が高い街・低い街と、全国平均との差がわかります。",
};

export default function TaxableIncomeRankingPage() {
  const ranking = getMunicipalities()
    .filter((c) => c.population >= 3000)
    .map((c) => ({ c, t: getTax(c.code) }))
    .filter((r): r is { c: (typeof r)["c"]; t: NonNullable<(typeof r)["t"]> } => r.t != null)
    .sort((a, b) => b.t.incomePerTaxpayer - a.t.incomePerTaxpayer)
    .slice(0, 100);

  const national = nationalIncomePerTaxpayer();

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>💴 所得ランキング(納税義務者1人あたり課税対象所得)</h1>

      <a
        href="/articles/municipal-income-analysis"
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
        📖 所得が高い街・低い街と、暮らしとの関係を分析した記事を読む →
      </a>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          上位は東京都心の区が占め、1位の港区は1,810万円と、全国の
          納税義務者1人あたり平均387.5万円の4.7倍に達します。渋谷区
          1,394万円、千代田区1,291万円が続きますが、全国平均を超える
          自治体は147と全体の1割に満たず、中央値は311万円です。
          少数の高所得地域が平均を引っ張り上げる、右に裾の長い
          分布になっています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          読み違えやすいのは、これが「住民の平均年収」ではない点です。
          対象は住民税の所得割を納める人だけで、年金生活者や非課税の
          人は含まれません。さらに株式の売却益なども入るため、資産所得の
          多い地域では実感より高く出ます。給与だけの水準を見たいときは
          <a href="/ranking/income" style={{ color: "#2563eb" }}>
            平均年収ランキング
          </a>
          と見比べると、このランキングとの違いから所得の「中身」が
          見えてきます。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}このランキングの分母は「納税義務者」、つまり住民税の所得割を納めている人です。専業主婦・主夫や学生、年金のみで非課税の人は含まれません。そのため高齢化が進んだ自治体では、働く世代だけの平均として数字が出ますし、共働き世帯が多い地域では世帯の合算ではなく個人単位の平均になります。「世帯年収」や「住民の平均年収」と読み替えると実態とずれるため、あくまで課税対象となった所得の水準として捉えるのが正確です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}上位に港区・渋谷区・千代田区が並ぶ背景には、給与所得だけでなく、株式の譲渡益や配当といった資産所得が含まれている点があります。課税対象所得は所得控除前の金額で、分離課税の譲渡所得なども合算されます。資産を持つ層が集まる地域では、給与水準以上に数字が押し上げられます。逆に、農業や自営業の比率が高い地域では、必要経費を差し引いた後の所得として計上されるため、売上規模の割に低く出ることがあります。産業構成の違いが、そのまま順位の差として表れる指標です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}使い方としては、都道府県別の平均年収ランキングと見比べるのが有効です。年収は給与の水準、こちらは資産所得まで含めた課税所得の水準で、両者の開きが大きい地域は所得の「中身」が給与以外に寄っている可能性があります。出典は総務省「市町村税課税状況等の調」令和7年度で、令和6年中の所得に基づきます。対象は人口3,000人以上の市町村と東京23区で、政令指定都市は市全体の値です。人口の少ない町村が対象外であること、1月1日時点の住所地で課税されるため勤務地ではなく居住地の統計であることも、あわせて押さえておきたい点です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}所得水準の高い地域は、地価や家賃も高い傾向があるため、暮らしのゆとりは所得だけでは測れません。不動産価格ランキングと並べると、「所得は高いが住まいコストも高い地域」と「所得は中程度でも住まいが手頃な地域」の違いが見えてきます。子育て世帯にとっては、保育や教育にかかる費用、通勤時間といった要素も家計に効いてきます。このランキングは地域の所得構成を知るための物差しであり、個人の収入見込みとは別物です。転職や移住の判断では、自分の職種の求人水準を個別に確認してください。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}上位50自治体には東京都23のほか北海道6、神奈川県6が含まれ、芦屋市761万円のように東京以外の高所得地域も入ります。中央値は311万円、高い側10%の境目は383万円で、港区1,810万円は中央値のおよそ6倍です。分布は少数の突出した地域に引っ張られる形になっています。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v52-deepening */}判断の際は、所得の水準に加えて納税義務者が住民に占める割合の背景として年齢構成を確認し、住居費を重ねてください。高齢化が進んだ自治体では働く世代だけの平均として数字が出るため、住民全体の豊かさとはずれます。給与水準を見たい場合は平均年収ランキングとの違いから所得の中身を読み取るのが有効です。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="万円"
        definition="住民税(所得割)を納める人の、前年(令和6年)の所得の合計を、その人数で割った金額です。年収ではなく所得で、所得控除の前の金額です。住民全員の平均ではありません。"
        formula="課税対象所得 ÷ 所得割の納税義務者数"
        example={{
          name: ranking[0]?.c.name ?? "",
          value: `${Math.round(ranking[0]?.t.incomePerTaxpayer ?? 0).toLocaleString()}万円`,
        }}
        source={dataSources["taxable-income"]}
      />

      <p style={{ lineHeight: 1.9, color: "#374151" }}>
        全国の合計では、納税義務者1人あたりの課税対象所得は{national.toFixed(1)}万円です。人口3,000人以上の市区町村のうち、
        上位100自治体を表示しています。
      </p>

      <AdSense />

      <div style={{ marginTop: 20 }}>
        {ranking.map((r, index) => (
          <RankCard
            href={`/city/${r.c.code}`}
            key={r.c.code}
            rank={index + 1}
            name={r.c.name}
            value={Math.round(r.t.incomePerTaxpayer).toLocaleString()}
            unit="万円"
          />
        ))}
      </div>

      <RankingTools slug="taxable-income" />
      <RankingCommentary slug="taxable-income" />
    </main>
  );
}
