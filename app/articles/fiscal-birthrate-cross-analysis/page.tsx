import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import { getMunicipalities } from "@/lib/municipalities";

const PATH = "/articles/fiscal-birthrate-cross-analysis";
export const metadata = {
  alternates: { canonical: PATH },
  title: "財政に余裕がある街ほど子どもが生まれるのか｜財政力指数と合計特殊出生率、相関-0.10の読み方",
  description: "財政力指数と合計特殊出生率を両方のデータがある1,660自治体で掛け合わせると、相関は-0.10とほぼ無関係でした。財政力指数1.0以上の68自治体の出生率中央値は1.43、0.3未満の489自治体も1.42。自治体の財布の余裕と、子どもが生まれるかどうかは別の話でした。",
};
const faq = [
  { q: "財政力指数が高い自治体ほど、出生率は高いのですか？", a: "いいえ。両方のデータがある1,660自治体で比べると相関は-0.10で、ほぼ無関係でした。財政力指数1.0以上の68自治体の出生率中央値は1.43、0.3未満の489自治体は1.42と、差は0.01しかありません。" },
  { q: "財政力指数とは何ですか？", a: "自治体が標準的な行政サービスを行うのに必要な経費に対して、自前の税収などでどれだけ賄えるかを示す指標です。1.0以上は普通交付税を受けずに賄える水準とされます。ただし税源の立地（発電所・工場・空港など）に強く左右されるため、住民の暮らしの豊かさそのものではありません。" },
  { q: "子育て支援が手厚い街は、どう見分ければよいですか？", a: "財政力指数だけでは分かりません。保育料や医療費助成の対象年齢、待機児童の状況、子育て世帯の転入実績を、自治体の公式ページで個別に確認してください。当サイトの子育てガイドもあわせてご覧ください。" },
];
const box = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 22px", margin: "18px 0", lineHeight: 1.9 } as const;
const link = { color: "#1d4ed8", textDecoration: "underline" } as const;
const tbl = { width: "100%", borderCollapse: "collapse", fontSize: 14 } as const;
const th = { borderBottom: "2px solid #e5e7eb", padding: "8px 6px", textAlign: "left" } as const;
const thR = { ...th, textAlign: "right" } as const;
const td = { borderBottom: "1px solid #f3f4f6", padding: "8px 6px" } as const;
const tdR = { ...td, textAlign: "right" } as const;

export default function Page() {
  const rows = getMunicipalities().filter((c) => c.financeIndex != null && c.birthRate != null);
  const bands = [
    { label: "財政力指数 1.0以上", sel: rows.filter((c) => (c.financeIndex ?? 0) >= 1) },
    { label: "0.7以上1.0未満", sel: rows.filter((c) => (c.financeIndex ?? 0) >= 0.7 && (c.financeIndex ?? 0) < 1) },
    { label: "0.4以上0.7未満", sel: rows.filter((c) => (c.financeIndex ?? 0) >= 0.4 && (c.financeIndex ?? 0) < 0.7) },
    { label: "0.3以上0.4未満", sel: rows.filter((c) => (c.financeIndex ?? 0) >= 0.3 && (c.financeIndex ?? 0) < 0.4) },
    { label: "0.3未満", sel: rows.filter((c) => (c.financeIndex ?? 0) < 0.3) },
  ].map((b) => {
    const v = b.sel.map((c) => c.birthRate ?? 0).sort((a, z) => a - z);
    return { label: b.label, n: b.sel.length, median: v.length ? v[Math.floor(v.length / 2)] : 0 };
  });
  const bothHigh = rows.filter((c) => (c.financeIndex ?? 0) >= 0.7 && (c.birthRate ?? 0) >= 1.6).sort((a, z) => (z.birthRate ?? 0) - (a.birthRate ?? 0)).slice(0, 5);
  return (
    <ArticleLayout
      title="財政に余裕がある街ほど子どもが生まれるのか｜財政力指数と合計特殊出生率、相関-0.10の読み方"
      summary="財政力指数と合計特殊出生率を1,660自治体で掛け合わせると、相関は-0.10とほぼ無関係でした。財政に余裕のある自治体でも出生率の中央値は1.43、財政力指数が低い自治体でも1.42。自治体の財布と、子どもが生まれるかどうかは別の話でした。"
      heroLabel="財政力指数と出生率の相関(1,660自治体)"
      heroValue="-0.10"
      rankingLink="/ranking/finance"
      path={PATH}
      tags={["population"]}
      publishedAt="2026-12-23"
      dataNote="財政力指数は総務省の地方財政状況調査2022年度決算（3か年平均）に基づく当サイト収録値、合計特殊出生率は厚生労働省「人口動態保健所・市区町村別統計」2018〜2022年の5年計です。両方のデータがある1,660自治体が対象で、時期がずれるため同時点の因果関係を示すものではありません。"
      top3={[
        { rank: 1, name: "財政力指数1.0以上の自治体の出生率(中央値)", value: "1.43" },
        { rank: 2, name: "財政力指数0.3未満の自治体の出生率(中央値)", value: "1.42" },
        { rank: 3, name: "両方のデータがある自治体", value: "1,660自治体" },
      ]}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <ArticleDataNote slug="fiscal-birthrate-cross-analysis" />
      <div style={box}>
        <h2>結論：自治体の財布の余裕と、出生率はほぼ無関係でした</h2>
        <p>「財政に余裕がある街なら、子育て支援も手厚く、子どもも生まれやすいのではないか」。移住先や子育て環境を考えるとき、自然に浮かぶ仮説です。そこで、自治体の財政の余裕を示す<strong>財政力指数</strong>（2022年度決算・3か年平均）と、<strong>合計特殊出生率</strong>（2018〜2022年の5年計）を、両方のデータがある<strong>1,660自治体</strong>で掛け合わせました。</p>
        <p>結果は、相関<strong>-0.10</strong>。ほぼ無関係で、符号はわずかにマイナスです。財政力指数が1.0以上の68自治体では出生率の中央値が<strong>1.43</strong>、0.3未満の489自治体では<strong>1.42</strong>。差は0.01しかありません。「財布に余裕がある街ほど子どもが生まれる」という姿は、全国の数字からは見えませんでした。</p>
        <p>当サイトでは以前、<Link prefetch={false} href="/articles/birth-rate-income-analysis" style={link}>出生率と住民の課税所得の掛け合わせ（相関-0.18）</Link>でも、所得の高さと出生率がほぼ無関係であることを確認しています。住民の財布でも、自治体の財布でも、結論は同じ方向でした。</p>
      </div>
      <div style={box}>
        <h2>財政力指数の段階ごとに分けても、出生率は横ばいです</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>財政力指数の段階</th><th style={thR}>自治体数</th><th style={thR}>出生率の中央値</th></tr></thead>
        <tbody>{bands.map((b) => (<tr key={b.label}><td style={{ ...td, fontWeight: 600 }}>{b.label}</td><td style={tdR}>{b.n.toLocaleString()}</td><td style={tdR}>{b.median.toFixed(2)}</td></tr>))}</tbody></table></div>
        <p style={{ fontSize: 13, color: "#6b7280" }}>※この記事の「中央値」は、値を小さい順に並べたときに真ん中より大きい側の値（上側中央値）です。対象数が偶数の場合は、真ん中2件の平均で出す通常の中央値とわずかに異なることがあります（財政力指数1.0以上の68自治体では上側中央値1.43、通常の中央値は1.425です）。</p>
        <p>段階を細かく分けても、出生率の中央値は1.4前後で横ばいです。財政力指数は、発電所や大規模工場、空港といった税源が立地しているかどうかで大きく跳ね上がります。全国1位の愛知県飛島村（2.02）の出生率は1.46、2位の青森県六ヶ所村（1.62）は1.54と、どちらも全国の真ん中あたりです。逆に、出生率が全国で最も高い鹿児島県徳之島町（2.25）の財政力指数は0.23、沖縄県宜野座村（2.20）は0.29です。出生率の高い自治体は沖縄・鹿児島の島しょ部に集中しており、財政の余裕とは別の条件——家族や地域のつながり、住居費の水準など——が重なっていると考えられます。</p>
      </div>
      <div style={box}>
        <h2>財政も出生率も高い街はあります。共通点は「子育て世帯が集まる場所」</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>自治体</th><th style={thR}>財政力指数</th><th style={thR}>合計特殊出生率</th></tr></thead>
        <tbody>{bothHigh.map((c) => (<tr key={c.code}><td style={{ ...td, fontWeight: 600 }}><Link prefetch={false} href={`/city/${c.code}`} style={link}>{c.name}</Link></td><td style={tdR}>{(c.financeIndex ?? 0).toFixed(2)}</td><td style={tdR}>{(c.birthRate ?? 0).toFixed(2)}</td></tr>))}</tbody></table></div>
        <p>財政力指数0.7以上で出生率1.6以上の自治体も存在します。こうした街に共通しやすいのは、大都市近郊や産業集積地で、子育て世代そのものが流入していることです。つまり「財政に余裕があるから子どもが生まれる」のではなく、「働く世代と子育て世代が集まる場所では、税収も出生数も厚くなりやすい」という、向きの違う説明のほうが数字に合います。</p>
      </div>
      <div style={box}>
        <h2>この数字から判断してよいこと、いけないこと</h2>
        <p><strong>判断してよいこと：</strong>財政力指数の順位だけで、子育て環境の良し悪しを決めないことです。財政力指数は税源の立地に左右される指標で、保育料や医療費助成の手厚さとは別に決まります。</p>
        <p><strong>判断してはいけないこと：</strong>「財政が弱い街は子育て支援が薄い」と決めつけることです。財政力指数が低い自治体でも、交付税や補助金を活用して独自の支援を行っている例は少なくありません。逆に財政に余裕があっても、支援の対象年齢や所得制限は自治体ごとに違います。</p>
        <p>子育て環境を見るときは、財政力指数を入口の1指標にとどめ、保育の入りやすさ、医療費助成、子育て世帯の転入実績を合わせて確認してください。手順は<Link prefetch={false} href="/guides/child-rearing-migration" style={link}>子育て移住ガイド</Link>と<Link prefetch={false} href="/articles/child-friendly-city-data-guide" style={link}>子育てしやすい街の見方</Link>にまとめています。財政そのものの読み方は<Link prefetch={false} href="/ranking/finance" style={link}>財政力指数ランキング</Link>、出生率の地域差は<Link prefetch={false} href="/ranking/birth-rate" style={link}>合計特殊出生率ランキング</Link>で確認できます。</p>
      </div>
      <div style={box}>
        <h2>よくある質問</h2>
        {faq.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
      </div>
    </ArticleLayout>
  );
}
