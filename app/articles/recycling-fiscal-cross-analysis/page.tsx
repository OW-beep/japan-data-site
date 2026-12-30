import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import { getMunicipalities } from "@/lib/municipalities";

const PATH = "/articles/recycling-fiscal-cross-analysis";
export const metadata = {
  alternates: { canonical: PATH },
  title: "財政に余裕がある街ほどリサイクル率は高いのか｜人口10万人以上でだけ見えた相関+0.37",
  description: "ごみのリサイクル率と財政力指数を1,716自治体で掛け合わせると、全体の順位相関は+0.06とほぼ無関係でした。ところが人口10万人以上の261自治体に限ると+0.37。財政の余裕とリサイクルの関係は、街の規模で姿が変わります。分別の手間と自治体財政、どちらで街を選ぶかの読み方をまとめます。",
};
const faq = [
  { q: "リサイクル率が高い街は、環境に熱心な街ですか？", a: "一概には言えません。率には分別品目の数、集団回収の扱い、焼却灰の資源化など、自治体ごとの集計の前提が入り込みます。率の高さだけで熱心さを比べるのではなく、分別区分の数と出し方の手間をあわせて見てください。" },
  { q: "財政力指数が高い街は、ごみ処理も手厚いのですか？", a: "人口10万人以上の自治体では、財政力指数が高い側ほどリサイクル率の中央値も高い傾向がありました（順位相関+0.37）。ただし全体では+0.06とほぼ無関係で、財政の余裕がそのまま処理の手厚さを保証するわけではありません。" },
  { q: "引っ越し先のごみ分別は、どこで確認できますか？", a: "候補地の自治体公式サイトの「ごみの出し方」ページで、分別区分の数、収集頻度、有料指定袋の有無を確認してください。リサイクル率は入口の指標にとどめ、実際の手間は公式情報で確かめるのが確実です。" },
];
const box = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 22px", margin: "18px 0", lineHeight: 1.9 } as const;
const link = { color: "#1d4ed8", textDecoration: "underline" } as const;
const tbl = { width: "100%", borderCollapse: "collapse", fontSize: 14 } as const;
const th = { borderBottom: "2px solid #e5e7eb", padding: "8px 6px", textAlign: "left" } as const;
const thR = { ...th, textAlign: "right" } as const;
const td = { borderBottom: "1px solid #f3f4f6", padding: "8px 6px" } as const;
const tdR = { ...td, textAlign: "right" } as const;

function median(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}

export default function Page() {
  const rows = getMunicipalities()
    .filter((c) => c.recyclingRate != null && c.recyclingRate > 0 && c.financeIndex != null)
    .map((c) => ({ ...c, rec: c.recyclingRate ?? 0, fin: c.financeIndex ?? 0 }));
  const big = rows.filter((c) => c.population >= 100000).sort((a, b) => a.fin - b.fin);
  const bands = [0, 1, 2, 3].map((i) => {
    const sel = big.slice(Math.floor((i * big.length) / 4), Math.floor(((i + 1) * big.length) / 4));
    return {
      label: ["財政力指数が低い側 4分の1", "低い側から2番目", "高い側から2番目", "財政力指数が高い側 4分の1"][i],
      n: sel.length,
      fin: median(sel.map((c) => c.fin)),
      rec: median(sel.map((c) => c.rec)),
    };
  });
  const exceptions = big
    .filter((c) => c.fin < 0.6)
    .sort((a, b) => b.rec - a.rec)
    .slice(0, 5);
  return (
    <ArticleLayout
      title="財政に余裕がある街ほどリサイクル率は高いのか｜人口10万人以上でだけ見えた相関+0.37"
      summary="リサイクル率と財政力指数を1,716自治体で掛け合わせると、全体の順位相関は+0.06とほぼ無関係でした。人口10万人以上の261自治体に限ると+0.37で、関係は街の規模で姿が変わります。"
      heroLabel="人口10万人以上のリサイクル率と財政力指数の順位相関(261自治体)"
      heroValue="+0.37"
      rankingLink="/ranking/recycling-rate"
      path={PATH}
      tags={["geography"]}
      publishedAt="2026-12-29"
      dataNote="リサイクル率は統計センターSSDSE-市区町村（環境省「一般廃棄物処理事業実態調査」に基づく2024年度の比率）、財政力指数は2022年度決算（3か年平均）に基づく当サイト収録値です。両方のデータがある1,716自治体が対象です。基準年がずれる横断面の相関で、因果関係を示すものではありません。"
      top3={[
        { rank: 1, name: "全体の順位相関（1,716自治体）", value: "+0.06" },
        { rank: 2, name: "人口10万人以上の順位相関（261自治体）", value: "+0.37" },
        { rank: 3, name: "リサイクル率の中央値（全体）", value: "17.5%" },
      ]}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <ArticleDataNote slug="recycling-fiscal-cross-analysis" />
      <div style={box}>
        <h2>困りごとへの結論：全体では無関係、大きな街でだけ関係が見えました</h2>
        <p>「財政に余裕がある街なら、ごみのリサイクルにもお金をかけられるのではないか」。分別の手間は引っ越し先選びの地味な決め手で、自治体財政はその裏側の条件に見えます。そこで、ごみのリサイクル率と財政力指数を、両方のデータがある<strong>1,716自治体</strong>で掛け合わせました。</p>
        <p>全体の順位相関は<strong>+0.06</strong>と、ほぼ無関係でした。ところが人口10万人以上の<strong>261自治体</strong>に限ると<strong>+0.37</strong>と、はっきりした関係が現れます。人口10万人未満では+0.01で、こちらは無関係のままです。同じ2つの指標でも、街の規模で読み方が変わる。これが今回の実測の結論です。</p>
      </div>
      <div style={box}>
        <h2>人口10万人以上を財政力で分けると、リサイクル率は階段になります</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>財政力指数（人口10万人以上）</th><th style={thR}>自治体数</th><th style={thR}>財政力指数中央値</th><th style={thR}>リサイクル率中央値</th></tr></thead>
        <tbody>{bands.map((b) => (<tr key={b.label}><td style={{ ...td, fontWeight: 600 }}>{b.label}</td><td style={tdR}>{b.n.toLocaleString()}</td><td style={tdR}>{b.fin.toFixed(2)}</td><td style={tdR}>{b.rec.toFixed(1)}%</td></tr>))}</tbody></table></div>
        <p style={{ fontSize: 13, color: "#6b7280" }}>※この記事の「中央値」は、値を小さい順に並べたときに真ん中より大きい側の値（上側中央値）です。対象数が偶数の場合は、真ん中2件の平均で出す通常の中央値とわずかに異なることがあります。</p>
        <p>財政力指数の中央値が0.56のグループではリサイクル率の中央値が15.5%、0.97のグループでは22.3%と、6.8ポイントの差があります。大きな街では、分別・収集・資源化の仕組みを維持する固定費が大きく、財政の土台が厚いほど仕組みを回しやすい、という読み方と数字は合います。ただしこれは推察で、財政が豊かだから率が上がるという因果まではこのデータでは言えません。</p>
        <p>小さな自治体で関係が消える理由も、運営者は同じ方向で考えています。人口が少ない自治体では、集団回収の比重や、焼却施設を広域で共同運営しているかどうかで率が大きく動き、財政力指数の差よりも処理方式の差が前面に出ます。苦手分野として読むなら、小さな自治体の伸びしろは「率を上げること」そのものより、広域連携や分別品目の設計の側にあります。</p>
      </div>
      <div style={box}>
        <h2>例外：財政の土台が薄い側でもリサイクル率が高い大きな街</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>自治体</th><th style={thR}>財政力指数</th><th style={thR}>リサイクル率</th><th style={thR}>人口</th></tr></thead>
        <tbody>{exceptions.map((c) => (<tr key={c.code}><td style={{ ...td, fontWeight: 600 }}><Link prefetch={false} href={`/city/${c.code}`} style={link}>{c.name}</Link></td><td style={tdR}>{c.fin.toFixed(2)}</td><td style={tdR}>{c.rec.toFixed(1)}%</td><td style={tdR}>{c.population.toLocaleString()}人</td></tr>))}</tbody></table></div>
        <p>人口10万人以上で財政力指数0.6未満、リサイクル率が高い順の5件です。福岡県大牟田市の56.5%のように、全体の中央値17.5%を大きく上回る街もあります。率には分別品目数や集計の前提が入り込むため、この高さの理由は自治体ごとの処理方式を確認しないと断定できません。逆に、財政力指数0.9以上でもリサイクル率が1割前後の大きな街もあり、財政の余裕が自動的に率へ変換されるわけではないことも分かります。</p>
      </div>
      <div style={box}>
        <h2>次の一手：街選びでリサイクル率を使うときの確認手順</h2>
        <p><strong>判断してよいこと：</strong>人口10万人以上の街同士を比べるとき、財政力指数とリサイクル率をセットで見ることです。仕組みを維持する土台と、その結果の1つが並んで見えます。</p>
        <p><strong>判断してはいけないこと：</strong>規模の違う自治体のリサイクル率を、そのまま「環境への熱心さ」の順位として比べることです。分別品目数・有料指定袋・集団回収の扱いで、率の意味が変わります。</p>
        <p>候補地では、①分別区分の数と収集頻度、②有料指定袋の有無と価格、③粗大ごみ・資源物の出し方、を自治体公式サイトで確認してください。率そのものの読み方は<Link prefetch={false} href="/articles/recycling-rate-analysis" style={link}>リサイクル率ランキング分析</Link>、財政の読み方は<Link prefetch={false} href="/articles/fiscal-birthrate-cross-analysis" style={link}>財政力指数と出生率の掛け合わせ</Link>、順位は<Link prefetch={false} href="/ranking/recycling-rate" style={link}>リサイクル率ランキング</Link>で確認できます。</p>
      </div>
      <div style={box}>
        <h2>よくある質問</h2>
        {faq.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
      </div>
    </ArticleLayout>
  );
}
