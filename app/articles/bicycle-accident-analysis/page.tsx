import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";
import { DENSITY_EDGES, densityLabel, getDerivedData } from "@/lib/accidentDerived";
import { ACCIDENT_YEAR_LABEL, SOURCE_NOTE } from "@/lib/trafficAccident";
import { describeCorrelation, median, pearson } from "@/lib/rankingAnalysis";

export const metadata = {
  alternates: { canonical: "/articles/bicycle-accident-analysis" },
  title:
    "自転車が関わる事故の割合が高い街はどこ？人身事故のうち自転車が絡む割合を、人口密度と合わせて調べた",
  description:
    "人身事故のうち、自転車が関わる事故の割合を市区町村別に計算しました。警察庁の事故データ(令和7年)と人口密度を組み合わせた独自の加工データで、自転車事故が多い街の特徴を調べます。",
};

const MIN_ACCIDENTS = 100;

const describeCorr = (r: number, what: string) =>
  describeCorrelation(r)
    .replace("人口が多い自治体ほど値が大きい", `${what}が高い自治体ほど割合が大きい`)
    .replace("人口が多い自治体ほど値が小さい", `${what}が高い自治体ほど割合が小さい`);

export default function Page() {
  const { rows: all } = getDerivedData();

  const rows = all
    .filter((r) => r.accidents >= MIN_ACCIDENTS)
    .map((r) => ({ ...r, share: (r.bicycleAccidents / r.accidents) * 100 }));
  if (rows.length < 50) return null;

  const totalAcc = all.reduce((s, r) => s + r.accidents, 0);
  const totalBike = all.reduce((s, r) => s + r.bicycleAccidents, 0);
  const nationalShare = totalAcc > 0 ? (totalBike / totalAcc) * 100 : 0;
  const medianShare = median(rows.map((r) => r.share));

  const withDensity = rows.filter((r) => r.density != null && r.density > 0);
  const withAging = rows.filter((r) => r.aging != null);

  const corrDensity = pearson(
    withDensity.map((r) => Math.log10(r.density as number)),
    withDensity.map((r) => r.share)
  );
  const corrAging = pearson(
    withAging.map((r) => r.aging as number),
    withAging.map((r) => r.share)
  );

  const bins = DENSITY_EDGES.slice(0, -1)
    .map((lo, i) => {
      const hi = DENSITY_EDGES[i + 1];
      const list = withDensity.filter((r) => (r.density as number) >= lo && (r.density as number) < hi);
      return {
        label: densityLabel(lo, hi),
        count: list.length,
        med: list.length ? median(list.map((r) => r.share)) : NaN,
      };
    })
    .filter((b) => b.count >= 5);
  const lowBin = bins[0];
  const highBin = bins[bins.length - 1];

  const sorted = [...rows].sort((a, b) => b.share - a.share);
  const top10 = sorted.slice(0, 10);
  const low5 = sorted.slice(-5).reverse();

  const faq = [
    {
      q: "自転車が関わる事故とは、どういう事故ですか？",
      a: "この記事では、事故の当事者(第1当事者または第2当事者)のどちらかが自転車(電動アシスト自転車を含む)だった人身事故を数えています。自転車が車にぶつけられた事故も、自転車が歩行者にぶつかった事故も含みます。",
    },
    {
      q: "全国では、人身事故の何%に自転車が関わっていますか？",
      a: `${ACCIDENT_YEAR_LABEL}は、人身事故${totalAcc.toLocaleString()}件のうち、自転車が関わった事故が${totalBike.toLocaleString()}件で、約${nationalShare.toFixed(1)}%です。`,
    },
    {
      q: "自転車が関わる事故の割合が最も高い自治体は、どこですか？",
      a: `人身事故が${MIN_ACCIDENTS}件以上の自治体では${top10[0].name}で、人身事故${top10[0].accidents.toLocaleString()}件のうち${top10[0].bicycleAccidents.toLocaleString()}件(${top10[0].share.toFixed(1)}%)に自転車が関わっています。`,
    },
    {
      q: "人口密度が高い街ほど、自転車の事故の割合も高いですか？",
      a:
        corrDensity != null
          ? `このデータでは、人口密度(対数)と、自転車が関わる事故の割合の相関係数は${corrDensity.toFixed(2)}で、${describeCorr(corrDensity, "人口密度")}。ただし、市区町村ごとの傾向であり、自転車の利用の多さなどの違いも影響していると考えられます。`
          : "相関を計算できませんでした。",
    },
  ];

  return (
    <ArticleLayout
      title="自転車が関わる事故の割合が高い街はどこ？人身事故のうち自転車が絡む割合を、人口密度と合わせて調べた"
      summary={`令和7年の人身事故のうち、自転車が関わった事故は約${nationalShare.toFixed(1)}%です。市区町村別では${top10[0].name}(${top10[0].share.toFixed(1)}%)が最も高く、人口密度との関係も調べました。`}
      heroLabel="人身事故のうち自転車が関わる割合(全国)"
      heroValue={`約${nationalShare.toFixed(1)}%`}
      rankingLink="/ranking/traffic-accident-city"
      path="/articles/bicycle-accident-analysis"
      tags={["geography"]}
      publishedAt="2026-10-05"
      dataNote="警察庁の交通事故統計オープンデータ(令和7年)×国勢調査の人口密度"
      top3={top10.slice(0, 3).map((r, i) => ({
        rank: i + 1,
        name: r.name,
        value: `${r.share.toFixed(1)}%`,
      }))}
    >
      <ArticleDataNote slug="bicycle-accident-analysis" />
      <p style={prNote}>
        ※本記事には広告(PR)が含まれます。広告を経由して購入された場合、
        当サイトが報酬を受け取ることがあります。データの分析内容は、広告主の
        意向とは関係ありません。
      </p>

      <div style={box}>
        <h2>結論:人身事故の約{nationalShare.toFixed(1)}%に、自転車が関わっている</h2>

        <p>
          {ACCIDENT_YEAR_LABEL}の人身事故{totalAcc.toLocaleString()}件のうち、当事者に自転車が
          含まれる事故は{totalBike.toLocaleString()}件(<strong>約{nationalShare.toFixed(1)}%</strong>)でした。
          人身事故が{MIN_ACCIDENTS}件以上の{rows.length.toLocaleString()}市区町村で見ると、
          割合の中央値は{medianShare.toFixed(1)}%で、最も高い{top10[0].name}は
          {top10[0].share.toFixed(1)}%です。
        </p>

        <p style={note}>
          自転車が関わる事故は、自転車が被害者になる事故と、加害側になる事故の両方を含みます。
          件数が少ない自治体では、数件の違いで割合が大きく動くため、人身事故が{MIN_ACCIDENTS}件
          未満の自治体は除いています。
        </p>
      </div>

      <div style={box}>
        <h2>人口密度で比べると</h2>

        {bins.length >= 2 && (
          <>
            <table style={table}>
              <thead>
                <tr>
                  <th style={th}>人口密度</th>
                  <th style={thNum}>自治体数</th>
                  <th style={thNum}>自転車が関わる事故の割合(中央値)</th>
                </tr>
              </thead>
              <tbody>
                {bins.map((b) => (
                  <tr key={b.label}>
                    <td style={td}>{b.label}</td>
                    <td style={tdNum}>{b.count.toLocaleString()}</td>
                    <td style={tdNum}>{b.med.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p style={{ marginTop: 14 }}>
              人口密度が{lowBin.label}の自治体では割合の中央値が{lowBin.med.toFixed(1)}%、
              {highBin.label}の自治体では{highBin.med.toFixed(1)}%でした。
              {corrDensity != null
                ? `人口密度(対数)との相関係数は${corrDensity.toFixed(2)}で、${describeCorr(corrDensity, "人口密度")}。`
                : ""}
            </p>
          </>
        )}

        <p style={note}>
          高齢化率との相関係数は
          {corrAging != null ? `${corrAging.toFixed(2)}(${describeCorr(corrAging, "高齢化率")})` : "計算できませんでした"}
          です。
        </p>
      </div>

      <div style={box}>
        <h2>自転車が関わる事故の割合が高い自治体 上位10(人身事故{MIN_ACCIDENTS}件以上)</h2>

        <div style={{ overflowX: "auto" }}>
          <table style={{ ...table, minWidth: 520 }}>
            <thead>
              <tr>
                <th style={th}>自治体</th>
                <th style={thNum}>割合</th>
                <th style={thNum}>自転車が関わる事故</th>
                <th style={thNum}>人身事故</th>
                <th style={thNum}>人口密度(人/km²)</th>
              </tr>
            </thead>
            <tbody>
              {top10.map((r) => (
                <tr key={r.code}>
                  <td style={{ ...td, fontWeight: 600 }}>{r.name}</td>
                  <td style={tdNum}>{r.share.toFixed(1)}%</td>
                  <td style={tdNum}>{r.bicycleAccidents.toLocaleString()}件</td>
                  <td style={tdNum}>{r.accidents.toLocaleString()}件</td>
                  <td style={tdNum}>{r.density != null ? Math.round(r.density).toLocaleString() : "―"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ marginTop: 14 }}>
          反対に、割合が低い自治体は、{low5.map((r) => `${r.name}(${r.share.toFixed(1)}%)`).join("、")}
          などです。
        </p>
      </div>

      <div style={box}>
        <h2>自転車に乗るときに:備えておきたいこと</h2>

        <ul>
          <li>
            <strong>ヘルメットをかぶる。</strong>
            2023年4月から、自転車に乗るすべての人に、ヘルメットの着用が努力義務になっています。
            万一の事故のときに、頭を守る備えになります。
          </li>
          <li>
            <strong>夜間はライトをつける。</strong>
            自分が見えるだけでなく、周囲から気づかれやすくなります。
          </li>
          <li>
            <strong>交差点では、一時停止と安全確認を。</strong>
            見通しの悪い交差点では、車と自転車が出会い頭に衝突する事故が起きやすいとされています。
          </li>
        </ul>
      </div>


      <div style={box}>
        <h2>自転車が関わる事故の割合が高い街はどこの集計の前提と出典</h2>

        <ul>
          <li>
            <strong>元データ。</strong>
            警察庁「交通事故統計情報のオープンデータ」(令和7年・本票)の人身事故件数と、
            自転車が関わった事故の件数、国勢調査の人口密度(令和2年)・高齢化率です。
          </li>
          <li>
            <strong>加工。</strong>
            当事者A・Bのどちらかが「軽車両-自転車」または「軽車両-駆動補助機付自転車」の
            事故を数え、自治体ごとに人身事故の件数で割って、割合を求めました。政令指定都市の区は
            市に合算しています。
          </li>
          <li>
            <strong>限界。</strong>
            事故は発生した場所の自治体で数えます。自転車の利用者の数は含まれていないため、
            「自転車に乗る人1人あたりの事故のしやすさ」ではありません。
          </li>
        </ul>

        <p style={note}>{SOURCE_NOTE}。</p>
      </div>

      <div style={box}>
        <h2>Q&amp;A：自転車の事故についてよくある質問</h2>

        {faq.map((item) => (
          <p key={item.q}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />

            <div style={box}>
        <h2>自転車事故の割合が高い街・低い街——人口密度と年齢構成で分ける読み方</h2>
        <p>人身事故のうち自転車が関わる事故の割合は、自治体ごとに大きく異なります。この割合には、自転車が被害者になる事故と加害側になる事故の両方が含まれます。割合が高い街は、自転車の利用そのものが多い街である可能性が高く、単純に「危険な街」と決めつけることはできません。学生の通学や駅へのアクセスに自転車が欠かせない地域では、利用の多さが割合を押し上げます。反対に割合が低い街は、自転車利用が少ないか、車同士の事故が多いために分母が大きくなっている場合があります。</p>
        <p>人口密度との関係を見る際も、密度が高い街ほど歩行者や自転車の交通量が多く、事故の当事者になりやすいという前提があります。高齢化率との関係も含め、地域の特徴と割合の結びつきは一つの要因では説明できません。人身事故の件数が少ない自治体では数件の違いで割合が大きく動くため、一定件数未満の自治体を除いて集計しています。順位の小さな差を危険度の優劣と受け取らないことが大切です。</p>
        <p>自転車に乗る側の備えとしては、ヘルメットの着用、交差点での一時停止と左右確認、夜間のライト点灯といった基本が、どの街でも共通して重要です。自治体全体の割合は街の交通の性格を知る手がかりであり、自分の通学・通勤経路の危険は、交差点の見通しや自転車通行空間の有無といった現場の条件で決まります。引っ越し先を考える場合は、割合だけでなく自転車事故の件数そのものと、日常の移動経路の条件をあわせて確認してください。</p>
        <p>自転車事故の割合を街の評価に使う際は、自転車の利用環境そのものもあわせて見てください。自転車通行空間が整備され、通学・通勤に自転車が広く使われている街では、利用の多さゆえに割合が高く出る場合があります。反対に自転車利用が少ない街の低さは、安全の証拠とは限りません。件数・割合・利用環境の三つを分けて読むことが、この指標の正しい使い方です。</p>
        <ol>
          <li>自転車事故の割合を見たら、人身事故の件数そのものも確認する</li>
          <li>人口密度と高齢化率を並べて、利用の多さによる割合かを見分ける</li>
          <li>通学・通勤経路の交差点と自転車通行空間の有無を現地で確かめる</li>
          <li>ヘルメット着用など個人の備えを、街の数字とは分けて考える</li>
        </ol>
        <p>事故データの原典は警察庁の交通事故統計情報のオープンデータです。当事者の種別が記録されているため、自転車が関わる事故を切り分けて集計できます。物損事故は含まれません。</p>
        <p>出典の確認先：<a href="https://www.npa.go.jp/publications/statistics/koutsuu/opendata/index_opendata.html" target="_blank" rel="noopener noreferrer" style={link}>警察庁 交通事故統計情報のオープンデータ</a></p>
      </div>

<div style={box}>
        <h2>自転車が関わる事故の割合が高い街はどこの要点を振り返る</h2>

        <p>
          令和7年の人身事故のうち、約{nationalShare.toFixed(1)}%に自転車が関わっていました。
          自治体ごとの割合は大きく異なり、人口密度などの地域の特徴と関係している可能性があります。
          自転車に乗るときは、ヘルメットの着用など、日ごろの備えを心がけましょう。
        </p>

        <p>
          <Link prefetch={false} href="/ranking/traffic-accident-city" style={link}>
            市区町村別 交通事故ランキング
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/traffic-accident-analysis" style={link}>
            事故の致死率の分析
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/traffic-accident-analysis" style={link}>
            昼間人口あたりの事故の分析
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/ranking/density" style={link}>
            人口密度ランキング
          </Link>
        </p>

        <CompareCTA />
      </div>
    </ArticleLayout>
  );
}

const prNote: React.CSSProperties = {
  fontSize: 13,
  color: "#6b7280",
  background: "#f9fafb",
  border: "1px solid #e5e7eb",
  borderRadius: 10,
  padding: "10px 14px",
  lineHeight: 1.8,
  marginBottom: 20,
};
const box: React.CSSProperties = {
  background: "#fff",
  padding: 16,
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  marginBottom: 20,
};
const table: React.CSSProperties = { width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 14 };
const th: React.CSSProperties = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "2px solid #e5e7eb",
  fontSize: 13,
  color: "#6b7280",
  whiteSpace: "nowrap",
};
const thNum: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f1f5f9" };
const tdNum: React.CSSProperties = { ...td, textAlign: "right" };
const note: React.CSSProperties = { fontSize: 13, color: "#6b7280", lineHeight: 1.8 };
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
