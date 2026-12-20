import type { Metadata } from "next";

import RankCard from "../../../components/RankCard";
import MetricBox from "../../../components/MetricBox";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import CompareCTA from "../../../components/CompareCTA";
import AffiliateSlot from "../../../components/AffiliateSlot";
import JsonLd from "../../../components/JsonLd";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import Link from "next/link";
import { getFurusatoNozeiRanking } from "../../../lib/furusatoNozei";
import { getMunicipalities } from "../../../lib/municipalities";

export const metadata: Metadata = {
  alternates: { canonical: "/ranking/furusato-nozei" },
  title: "ふるさと納税 受入額ランキング｜市区町村別(令和7年度)",
  description:
    "総務省「ふるさと納税に関する現況調査結果」をもとにした、市区町村別のふるさと納税受入額ランキング(令和7年度)。人口1人あたりの受入額もあわせて掲載しています。",
};

export default function Page() {
  const all = getFurusatoNozeiRanking();

  // ふるさと納税データは自治体名しか持たないため、データページへの導線用に名前→コードを引く
  const codeByName = new Map(getMunicipalities().map((c) => [c.name, c.code]));

  const ranking = [...all]
    .sort((a, b) => b.amountYen - a.amountYen)
    .slice(0, 100);

  const perCapitaRanking = all
    .filter((c) => c.population != null && c.population >= 1000)
    .sort((a, b) => (b.amountPerCapita ?? 0) - (a.amountPerCapita ?? 0))
    .slice(0, 20);

  const total = all.reduce((s, c) => s + c.amountYen, 0);

  const faq = [
    {
      q: "ふるさと納税の受入額が最も多い市区町村はどこですか？",
      a: `${ranking[0].name}で、令和7年度の受入額は約${(
        ranking[0].amountYen / 100000000
      ).toFixed(1)}億円です。`,
    },
    {
      q: "人口1人あたりの受入額で見ると、どこが1位ですか？",
      a: `${perCapitaRanking[0].name}です。1人あたり約${Math.round(
        perCapitaRanking[0].amountPerCapita ?? 0
      ).toLocaleString()}円のふるさと納税を受け入れており、総額ベースの順位とは大きく異なる顔ぶれになります。`,
    },
    {
      q: "このデータの出典は何ですか？",
      a: "総務省 自治税務局市町村税課「ふるさと納税に関する現況調査結果」(令和8年度実施)の公表資料です。令和7年度(令和7年4月〜令和8年3月)の受入額決算見込みの数値を使用しています。",
    },
    {
      q: "ふるさと納税の寄附の期限は、いつまでですか？",
      a: "その年の税金の控除に含めるには、その年の12月31日までに寄附の決済が完了している必要があります。年末は申込みが集中し、決済の処理に時間がかかることもあるため、余裕を持った手続きが安全です。ワンストップ特例を利用する場合は、申請書と必要書類が、寄附した年の翌年1月10日必着で自治体に届いている必要があります。手続きの流れは「ふるさと納税2026年ガイド」の記事で解説しています。",
    },
  ];

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🎁 ふるさと納税 受入額ランキング(市区町村別)
      </h1>

      <DataAsOf />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          総額の上位には、返礼品の強い自治体が並びます。1位の大阪府
          泉佐野市は230億円、2位の北海道白糠町は223億円、3位の宮崎県
          都城市は217億円です。ただ、全国の受入総額1兆3,088億円に
          対して1位のシェアは1.8%、上位10自治体を合わせても13.1%に
          とどまります。100億円を超えるのは14自治体だけで、中央値は
          2.6億円です。「一部の自治体に極端に集中」というより、
          「突出したトップ層と、薄く広い裾野」という形をしています。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          人口1人あたりに直すと、順位は大きく入れ替わります。白糠町は
          1人あたり306万円で、総額と1人あたりの両方に顔を出す数少ない
          自治体ですが、総額トップ10と1人あたりトップ20に重なるのは
          北海道の4自治体だけです。総額は自治体の「規模」、1人あたりは
          「住民1人にとっての存在感」を映す指標と言えます。なお
          <a href="/articles/furusato-nozei-finance-analysis" style={{ color: "#2563eb" }}>
            受入額と財政力指数を掛け合わせた分析
          </a>
          では相関が−0.44で、財政力の弱い自治体ほど受け入れている
          傾向も確認されています。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}受入額の順位は、返礼品の魅力と自治体の取り組みの両方を映します。泉佐野市230億円、白糠町223億円、都城市217億円と上位は100億円を超えますが、全国総額1兆3,088億円に対する1位のシェアは1.8%で、上位10自治体でも13.1%にとどまります。中央値は2.6億円ですから、分布は「突出したトップ層と、薄く広い裾野」という形をしています。多くの自治体にとってふるさと納税は、財政を左右するほどの規模ではなく、特産品のPRや関係人口づくりの手段としての性格が強いと言えます。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}人口1人あたりに直すと、白糠町306万円のように小規模自治体が上位に来ます。総額は自治体の規模や返礼品の品揃え、1人あたりは住民にとっての存在感を示します。財政力指数との相関が−0.44という分析は、税収の厚くない自治体ほど受け入れが多い傾向を示しており、制度が財源の再配分として働いている面も見えます。ただし受入額はそのまま使える財源ではなく、返礼品の調達や送料、ポータルサイトの手数料などの経費が差し引かれます。自治体の財政への寄与を考える場合は、経費を除いた実質額や、寄付金の使い道の公表内容まで確認するのが正確です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は総務省「ふるさと納税に関する現況調査結果」で、このページは令和7年度の受入額を市区町村別に掲載しています。制度のルール変更（返礼品の基準や経費率の上限など）によって、年ごとに順位が大きく動くことがあるため、単年の順位だけで自治体の取り組みを評価するのは早計です。また、寄付件数と受入額では顔ぶれが異なり、少額の寄付を多く集める自治体と、高額返礼品で額を伸ばす自治体では性格が違います。寄付先を選ぶ読者は、返礼品だけでなく、寄付金の使い道や自治体の公表する実績報告をあわせて見ることで、制度の本来の趣旨に沿った選択ができます。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}寄付する側の視点では、受入額の多い自治体は返礼品の品揃えや発送体制が整っていることが多く、初めての寄付先として選びやすい面があります。一方、受入額の小さい自治体には、数量の限られた特産品や、寄付金の使い道を具体的に示す取り組みが見られることがあります。どちらを選ぶかは、返礼品への関心と、応援したい地域・使い道への共感のバランスです。順位表は自治体の取り組みの規模を知る入口として使い、寄付の判断は返礼品と使い道の両方を確認してから行うのがおすすめです。</p>
      </RankingEditorial>

      <MetricBox
        title="ふるさと納税 受入額"
        unit="円"
        definition="住民や企業が、応援したい自治体に寄附をする「ふるさと納税」制度における、各市区町村が実際に受け取った寄附金の総額です。"
        example={{
          name: ranking[0].name,
          value: `${(ranking[0].amountYen / 100000000).toFixed(1)}億円`,
        }}
        source={{
          sourceName:
            "総務省「ふるさと納税に関する現況調査結果(令和8年度実施)」",
          dataYear: "令和7年度(令和7年4月〜令和8年3月)決算見込み",
          scope: "全国1,741市区町村",
          notes:
            "受入額には返礼品の調達・送付費用等が含まれており、自治体の実質的な収入額とは異なります。",
        }}
      />

      <AdSense />

      <RankingInsightFAQ
        metricName="ふるさと納税受入額"
        items={ranking.slice(0, 10).map((c) => ({
          name: c.name,
          displayValue: `${(c.amountYen / 100000000).toFixed(1)}億円`,
        }))}
        totalCount={all.length}
        topNote="返礼品の魅力と寄附額の大きさで全国トップに立っています。"
      />

      <div
        style={{
          marginTop: 20,
        }}
      >
        {ranking.map((c, i) => (
          <RankCard
            key={c.name}
            href={codeByName.get(c.name) ? `/city/${codeByName.get(c.name)}` : undefined}
            rank={i + 1}
            name={c.name}
            value={Math.round(c.amountYen / 10000)}
            unit="万円"
          />
        ))}
      </div>

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          padding: "20px 24px",
          marginTop: 24,
        }}
      >
        <h2 style={{ fontSize: 20, marginBottom: 12 }}>
          人口1人あたりの受入額ランキング(人口1,000人以上)
        </h2>

        <p style={{ color: "var(--muted)", marginBottom: 16 }}>
          総額ランキングは人口の多い自治体が有利になりがちです。
          住民1人あたりで見ると、人口の少ない町村がどれだけ
          「稼いでいる」かが分かります。
        </p>

        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>順位</th>
              <th style={th}>自治体</th>
              <th style={th}>1人あたり</th>
              <th style={th}>総額</th>
            </tr>
          </thead>
          <tbody>
            {perCapitaRanking.map((c, i) => (
              <tr key={c.name}>
                <td style={td}>{i + 1}</td>
                <td style={td}>{c.name}</td>
                <td style={td}>
                  {Math.round(c.amountPerCapita ?? 0).toLocaleString()}円
                </td>
                <td style={td}>
                  {(c.amountYen / 100000000).toFixed(1)}億円
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          padding: "20px 24px",
          marginTop: 24,
        }}
      >
        <h2 style={{ fontSize: 20, marginBottom: 8 }}>
          Q&amp;A：ふるさと納税ランキングについて
        </h2>

        {faq.map((item) => (
          <p key={item.q} style={{ lineHeight: 1.9 }}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}

        <p style={{ marginTop: 12 }}>
          <Link prefetch={false}
            href="/articles/furusato-nozei-analysis"
            style={{ color: "var(--indigo)", textDecoration: "underline" }}
          >
            ふるさと納税の分析記事を読む →
          </Link>
        </p>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }}
      />

      <p style={{ marginTop: 24, lineHeight: 1.9 }}>
        📅{" "}
        <Link prefetch={false} href="/articles/furusato-nozei-2026-guide" style={{ color: "#2563eb", textDecoration: "underline" }}>
          2026年分の寄付の期限(12月31日)とワンストップ特例、10月の制度変更はこちら →
        </Link>
      </p>

      <AffiliateSlot topic="furusato" />

      <CompareCTA />
          <RankingTools slug="furusato-nozei" />
      <RankingCommentary slug="furusato-nozei" />

    </main>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  borderBottom: "2px solid var(--line)",
  padding: "8px 6px",
  fontSize: 14,
};

const td: React.CSSProperties = {
  borderBottom: "1px solid var(--line)",
  padding: "8px 6px",
  fontSize: 14,
};
